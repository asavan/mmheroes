const Screen = [];
let current_color = 0x07;
let PositionR = 0;
let PositionC = 0;
let pending_key = null;

function __CrtInit() {
    Screen.length = 0;
    for (let i = 0; i < 25; ++i) {
        Screen.push([]);
    }
}

function ClrScr() {
    PositionC = 0;
    PositionR = 0;
    for (let i = 0; i < 25; ++i) {
        Screen[i] = [];
    }
}

function write(str) {
    if (str === undefined) return;
    if (PositionR >= 25) {
        if (typeof alyarme === "function") {
            alyarme("write at pos " + PositionR + "," + PositionC);
        }
        return;
    }
    
    str = "" + str;
    if (str.length === 0) return;

    const line = Screen[PositionR];
    const newCol = PositionC;
    const newEnd = newCol + str.length;

    let updatedLine = [];
    for (const span of line) {
        const spanEnd = span.col + span.text.length;
        if (spanEnd <= newCol || span.col >= newEnd) {
            updatedLine.push(span);
        } else {
            if (span.col < newCol) {
                updatedLine.push({
                    col: span.col,
                    text: span.text.substring(0, newCol - span.col),
                    color: span.color
                });
            }
            if (spanEnd > newEnd) {
                updatedLine.push({
                    col: newEnd,
                    text: span.text.substring(newEnd - span.col),
                    color: span.color
                });
            }
        }
    }

    updatedLine.push({
        col: newCol,
        text: str,
        color: current_color
    });

    updatedLine.sort((a, b) => a.col - b.col);
    Screen[PositionR] = updatedLine;

    PositionC += str.length;
}

function _escapeHtml(text) {
    return text
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#039;");
}

function _update_screen() {
    let headerHtml = "";
    let bodyHtml = "";
    let controlsHtml = "";

    for (let r = 0; r < 25; ++r) {
        const lineSpans = Screen[r] || [];
        let lineHtml = "";
        let isSelectedOption = false;

        if (lineSpans.length === 0) {
            lineHtml = '<div class="game-line">&nbsp;</div>';
        } else {
            let renderedLine = "";
            let lastCol = 0;

            for (const span of lineSpans) {
                if (span.col > lastCol) {
                    renderedLine += " ".repeat(span.col - lastCol);
                }

                const fg = span.color & 0xF;
                const bg = span.color >> 4;

                if (bg === 7 && fg === 0) {
                    isSelectedOption = true;
                }

                renderedLine += `<span class="fg${fg} bg${bg}">${_escapeHtml(span.text)}</span>`;
                lastCol = span.col + span.text.length;
            }

            if (r >= 18 && isSelectedOption) {
                lineHtml = `<div class="dialog-option dialog-selected" onclick="handleOptionTap(${r})">${renderedLine}</div>`;
            } else if (r >= 18 && renderedLine.trim().length > 0) {
                lineHtml = `<div class="dialog-option" onclick="handleOptionTap(${r})">${renderedLine}</div>`;
            } else {
                lineHtml = `<div class="game-line">${renderedLine}</div>`;
            }
        }

        if (r < 4) {
            headerHtml += lineHtml;
        } else if (r < 18) {
            bodyHtml += lineHtml;
        } else {
            controlsHtml += lineHtml;
        }
    }

    let content = "";
    if (headerHtml.replace(/&nbsp;|<div[^>]*><\/div>/g, "").trim().length > 0) {
        content += `<div class="game-header">${headerHtml}</div>`;
    }
    content += `<div class="game-body">${bodyHtml}</div>`;
    if (controlsHtml.replace(/&nbsp;|<div[^>]*><\/div>/g, "").trim().length > 0) {
        content += `<div class="game-controls">${controlsHtml}</div>`;
    }

    const container = document.getElementById("content");
    if (container) {
        container.innerHTML = content;
    }
}

function handleOptionTap(row) {
    if (window._current_dialog) {
        const optionIndex = row - window._current_dialog.startY;
        if (optionIndex >= 0 && optionIndex < window._current_dialog.count) {
            window._current_dialog.select(optionIndex);
            sendVirtualKey("Enter");
        }
    }
}

function sendVirtualKey(keyName) {
    pending_key = keyName;
    window.dispatchEvent(new Event('virtualkeydown'));
}

function ReadKey_on() {
    return new Promise((resolve) => {
        const keyHandler = (e) => {
            const ignoredMeta = ["Control", "Alt", "Meta", "Tab", "Shift"];
            const ignoredKeys = ["KeyC", "KeyS"];
            if (!ignoredMeta.includes(e.key) && !ignoredKeys.includes(e.code)) {
                cleanup();
                resolve(e.key);
            }
        };

        const virtualHandler = () => {
            if (pending_key) {
                const k = pending_key;
                pending_key = null;
                cleanup();
                resolve(k);
            }
        };

        function cleanup() {
            document.removeEventListener('keydown', keyHandler);
            window.removeEventListener('virtualkeydown', virtualHandler);
        }

        document.addEventListener('keydown', keyHandler);
        window.addEventListener('virtualkeydown', virtualHandler);
    });
}

function ReadKey() {
    _update_screen();
    return ReadKey_on();
}

async function dialog_run(x, y) {
    if (typeof Replay !== "undefined" && Replay.is_on()) {
        let result = false;
        if (Replay.dialogs_remains()) {
            result = Replay.next_dialog();
        }
        if (Replay.last()) {
            Replay.turn_off();
        }
        if (result !== false) {
            return result;
        }
    }
    if (typeof Replay !== "undefined") {
        Replay.wait_dialog(true);
    }

    let current_selection = 0;
    dialog_show(x, y);

    window._current_dialog = {
        startY: y - 1,
        count: dialog_case_count,
        select: (idx) => { current_selection = idx; }
    };

    try {
        for (;;) {
            current_color = 0x70;
            GotoXY(x, y + current_selection);
            write(dialog[current_selection].str);
            const key = await ReadKey();

            current_color = dialog[current_selection].color;
            GotoXY(x, y + current_selection);
            write(dialog[current_selection].str);
            switch (key) {
            case "ArrowDown":
                if (current_selection === dialog_case_count - 1) {
                    current_selection = 0;
                } else {
                    ++current_selection;
                }
                break;
            case "ArrowUp":
                if (current_selection === 0) {
                    current_selection = dialog_case_count - 1;
                } else {
                    --current_selection;
                }
                break;
            case "Enter":
            case " ": {
                current_color = 7;
                const result = dialog[current_selection].num;
                if (typeof Replay !== "undefined") {
                    Replay.record_dialog(result);
                    Replay.wait_dialog(false);
                }
                return result;
            }
            }
        }
    } finally {
        window._current_dialog = null;
    }
}