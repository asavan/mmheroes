import { Color } from "./constants.js";

const HTML_ESCAPE_MAP = {
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    "\"": "&quot;",
    "'": "&#39;",
};

const escapeHtml = (str) => str.replace(/[&<>"']/g, (ch) => HTML_ESCAPE_MAP[ch]);

function createHtmlRegion(elementId, ctx) {
    let currentColor = Color.LIGHT_GRAY;
    let lines = [[]];

    const getEl = () => document.getElementById(elementId);

    const render = () => {
        const el = getEl();
        if (!el) {
            return;
        }

        el.innerHTML = lines
            .map((segments) => {
                const inner = segments
                    .map(({ text, color }) => {
                        const fg = color & 0x0F;
                        const bg = color >> 4;
                        return `<span class="fg${fg} bg${bg}">${escapeHtml(text)}</span>`;
                    })
                    .join("");
                return `<div class="term-line">${inner}</div>`;
            })
            .join("");
    };

    const clear = () => {
        lines = [[]];
        currentColor = Color.LIGHT_GRAY;
        const el = getEl();
        if (el) {
            el.innerHTML = "";
        }
        render();
    };

    const setColor = (fg) => {
        currentColor = (currentColor & 0xF0) | fg;
    };

    const setRawColor = (color) => {
        currentColor = color;
    };

    const write = (text) => {
        if (text === undefined || text === null) {
            return;
        }
        const str = String(text);
        if (!str) {
            return;
        }

        const currentLine = lines[lines.length - 1];
        currentLine.push({ text: str, color: currentColor });
        render();
    };

    const writeln = (text = "") => {
        if (text !== "") {
            write(text);
        }
        lines.push([]);
        render();
    };

    const writeColored = (color, text) => {
        const prev = currentColor;
        setRawColor(color);
        write(text);
        setRawColor(prev);
    };

    const writeColoredLn = (color, text) => {
        writeColored(color, text);
        writeln();
    };

    const createColumns = (gridClassName, count = 2) => {
        const el = getEl();
        if (!el) {
            return Array.from({ length: count }, () => createHtmlRegion("", ctx));
        }

        const wrapper = document.createElement("div");
        wrapper.className = gridClassName;

        const colRegions = Array.from({ length: count }, (_, idx) => {
            const colId = `${elementId}-col-${idx}-${Math.random().toString(36).slice(2, 6)}`;
            const colEl = document.createElement("div");
            colEl.id = colId;
            colEl.className = `${gridClassName}-col-${idx}`;
            wrapper.appendChild(colEl);
            return createHtmlRegion(colId, ctx);
        });

        el.appendChild(wrapper);
        return colRegions;
    };

    const renderMenu = async (items, replay = null, recordToReplay = true) => {
        if (recordToReplay && replay?.isActive()) {
            const replayed = replay.nextDialog();
            if (replayed !== null) {
                return replayed;
            }
        }

        const el = getEl();
        if (!el) {
            return items[0]?.value;
        }

        const menuContainer = document.createElement("div");
        menuContainer.className = "term-menu";

        items.forEach((item, idx) => {
            const fg = item.color & 0x0F;
            const bg = item.color >> 4;
            const span = document.createElement("span");
            span.className = `fg${fg} bg${bg} menu-item${idx === 0 ? " active" : ""}`;
            span.dataset.menuIndex = String(idx);
            span.textContent = item.label;
            menuContainer.appendChild(span);
        });

        el.appendChild(menuContainer);

        const selectedIndex = await ctx.selectMenuIndex(menuContainer, items.length);

        menuContainer.remove();
        items.forEach((item, idx) => {
            const finalColor = idx === selectedIndex ? Color.SELECTED : item.color;
            writeColoredLn(finalColor, item.label);
        });

        const chosen = items[selectedIndex];
        if (recordToReplay && replay) {
            replay.recordDialog(chosen.value);
        }
        return chosen.value;
    };

    return {
        clear,
        setColor,
        setRawColor,
        write,
        writeln,
        writeColored,
        writeColoredLn,
        createColumns,
        renderMenu,
    };
}

export function createScreen(replay = null) {
    const selectMenuIndex = (menuContainer, itemCount) => {
        const menuEls = Array.from(menuContainer.querySelectorAll("[data-menu-index]"));
        let selected = 0;

        const setActive = (nextIndex) => {
            if (nextIndex === selected) {
                return;
            }
            menuEls[selected]?.classList.remove("active");
            selected = nextIndex;
            menuEls[selected]?.classList.add("active");
        };

        return new Promise((resolve) => {
            const controller = new AbortController();
            const { signal } = controller;

            const finish = (index) => {
                controller.abort();
                resolve(index);
            };

            document.addEventListener(
                "keydown",
                (e) => {
                    if (e.key === "ArrowDown") {
                        e.preventDefault();
                        setActive((selected + 1) % itemCount);
                    } else if (e.key === "ArrowUp") {
                        e.preventDefault();
                        setActive((selected - 1 + itemCount) % itemCount);
                    } else if (e.key === "Enter" || e.key === " ") {
                        e.preventDefault();
                        finish(selected);
                    }
                },
                { signal }
            );

            menuContainer.addEventListener(
                "mouseover",
                (e) => {
                    const itemEl = e.target.closest("[data-menu-index]");
                    if (itemEl) {
                        setActive(Number(itemEl.dataset.menuIndex));
                    }
                },
                { signal }
            );

            menuContainer.addEventListener(
                "click",
                (e) => {
                    const itemEl = e.target.closest("[data-menu-index]");
                    if (itemEl) {
                        e.stopPropagation();
                        const idx = Number(itemEl.dataset.menuIndex);
                        setActive(idx);
                        finish(idx);
                    }
                },
                { signal }
            );
        });
    };

    const readKey = () => {
        const appEl = document.getElementById("app");

        return new Promise((resolve) => {
            const controller = new AbortController();
            const { signal } = controller;
            const ignoredKeys = new Set(["Control", "Alt", "Meta", "Tab", "Shift"]);
            const ignoredCodes = new Set(["KeyC", "KeyS"]);

            const finish = (key) => {
                controller.abort();
                resolve(key);
            };

            document.addEventListener(
                "keydown",
                (e) => {
                    if (!ignoredKeys.has(e.key) && !ignoredCodes.has(e.code)) {
                        finish(e.key);
                    }
                },
                { signal }
            );

            if (appEl) {
                setTimeout(() => {
                    if (!signal.aborted) {
                        appEl.addEventListener("click", () => finish("Click"), { signal });
                    }
                }, 0);
            }
        });
    };

    const delay = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

    const promptText = async (message = "Enter string:", defaultValue = "") => {
        await new Promise((r) => setTimeout(r, 100));
        return window.prompt(message, defaultValue);
    };

    const ctx = { selectMenuIndex };

    const full = createHtmlRegion("region-full", ctx);
    const header = createHtmlRegion("region-header", ctx);
    const main = createHtmlRegion("region-main", ctx);
    const menu = createHtmlRegion("region-menu", ctx);
    const sidebar = createHtmlRegion("region-sidebar", ctx);
    const footer = createHtmlRegion("region-footer", ctx);

    const setFullScreenMode = (isFull) => {
        document.getElementById("region-full")?.classList.toggle("hidden", !isFull);
        ["region-header", "region-main", "region-menu", "region-sidebar", "region-footer"].forEach(
            (id) => document.getElementById(id)?.classList.toggle("hidden", isFull)
        );
    };

    const wrapFullRegion = (region) => ({
        ...region,
        clear: () => {
            setFullScreenMode(true);
            region.clear();
        },
        write: (text) => {
            setFullScreenMode(true);
            region.write(text);
        },
        writeln: (text = "") => {
            setFullScreenMode(true);
            region.writeln(text);
        },
        writeColored: (color, text) => {
            setFullScreenMode(true);
            region.writeColored(color, text);
        },
        writeColoredLn: (color, text) => {
            setFullScreenMode(true);
            region.writeColoredLn(color, text);
        },
    });

    const clearAll = () => {
        setFullScreenMode(false);
        full.clear();
        header.clear();
        main.clear();
        menu.clear();
        sidebar.clear();
        footer.clear();
    };

    const createMenu = (targetRegion = menu) => {
        const items = [];
        const api = {
            add: (label, value, color = Color.LIGHT_CYAN) => {
                items.push({ label, value, color });
                return api;
            },
            run: (recordToReplay = true) => targetRegion.renderMenu(items, replay, recordToReplay),
        };
        return api;
    };

    return {
        full: wrapFullRegion(full),
        header,
        main,
        menu,
        sidebar,
        footer,
        clearAll,
        delay,
        readKey,
        promptText,
        createMenu,
    };
}
