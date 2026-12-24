import {
    Color,
    DAYS,
    PLACE_TITLES,
    SUBJECT_SHORT_TITLES,
    GAME_VERSION,
} from "./constants.js";

export function declOfNum(number, titles) {
    const cases = [2, 0, 1, 1, 1, 2];
    const idx = number % 100 > 4 && number % 100 < 20
        ? 2
        : cases[number % 10 < 5 ? number % 10 : 5];
    return titles[idx];
}

export function formatTaskWord(number) {
    return declOfNum(number, [" задание", " задания", " заданий"]);
}

function getLevelInfo(thresholds, value, labels, colors) {
    let idx = thresholds.findIndex((limit) => limit > value);
    if (idx === -1) {
        idx = thresholds.length;
    }
    return {
        text: labels[idx],
        color: colors[idx],
    };
}

function writeHighlightedNumber(region, baseColor, before, numColor, number, after) {
    region.writeColored(baseColor, before);
    region.writeColored(numColor, number);
    region.writeColored(baseColor, after);
}

export function createHud(ctx) {
    const { screen } = ctx;

    const showHeaderStats = (targetRegion = screen.header) => {
        const state = ctx.state;
        const { hero } = state;
        targetRegion.clear();

        const [statsCol, skillsCol] = targetRegion.createColumns("header-columns", 2);

        // --- ЛЕВАЯ КОЛОНКА: Статус героя ---
        writeHighlightedNumber(statsCol, Color.LIGHT_GRAY, "Сегодня ", Color.WHITE, state.dayOfWeek + 22, "е мая; ");
        writeHighlightedNumber(statsCol, Color.WHITE, "", Color.WHITE, state.timeOfDay, ":00");
        statsCol.write("  ");
        statsCol.writeColoredLn(Color.LIGHT_MAGENTA, `Версия ${GAME_VERSION}`);

        const healthInfo = getLevelInfo(
            [1, 9, 17, 25, 33, 41],
            hero.health,
            ["живой труп", "пора помирать ...", "плохое", "так себе", "среднее", "хорошее", "отличное"],
            [Color.MAGENTA, Color.RED, Color.RED, Color.YELLOW, Color.YELLOW, Color.LIGHT_GREEN, Color.LIGHT_GREEN]
        );
        statsCol.writeColored(Color.LIGHT_GRAY, "Самочувствие: ");
        statsCol.writeColoredLn(healthInfo.color, healthInfo.text);

        statsCol.writeColored(Color.LIGHT_GRAY, "Финансы: ");
        if (hero.money > 0) {
            statsCol.writeColored(Color.WHITE, hero.money);
            statsCol.writeColoredLn(Color.LIGHT_GRAY, " руб.");
        } else if (!hero.gotStipend) {
            statsCol.writeColoredLn(Color.LIGHT_RED, "Надо получить деньги за май...");
        } else {
            statsCol.writeColoredLn(Color.LIGHT_GRAY, "Ты успел потратить все деньги.");
        }

        const brainInfo = getLevelInfo(
            [0, 1, 2, 3, 4, 5, 6, 101],
            hero.brain,
            [
                "Клиническая смерть мозга",
                "Голова просто никакая",
                "Думать практически невозможно",
                "Думать трудно",
                "Голова почти в норме",
                "Голова в норме",
                "Голова свежая",
                "Легкость в мыслях необыкновенная",
                "Обратитесь к разработчику ;)",
            ],
            [
                Color.MAGENTA, Color.MAGENTA, Color.LIGHT_RED, Color.LIGHT_RED,
                Color.YELLOW, Color.YELLOW, Color.LIGHT_GREEN, Color.LIGHT_GREEN, Color.LIGHT_CYAN,
            ]
        );
        statsCol.writeColoredLn(brainInfo.color, brainInfo.text);

        const staminaInfo = getLevelInfo(
            [0, 1, 2, 3, 4, 5, 6],
            hero.stamina,
            [
                "Мама, роди меня обратно!",
                "Окончательно заучился",
                "Я так больше немогууу!",
                "Скорее бы все это кончилось...",
                "Еще немного и пора отдыхать",
                "Немного устал",
                "Готов к труду и обороне",
                "Нас ждут великие дела",
            ],
            [
                Color.MAGENTA, Color.MAGENTA, Color.LIGHT_RED, Color.LIGHT_RED,
                Color.YELLOW, Color.YELLOW, Color.LIGHT_GREEN, Color.LIGHT_GREEN,
            ]
        );
        statsCol.writeColoredLn(staminaInfo.color, staminaInfo.text);

        const charizmaInfo = getLevelInfo(
            [1, 2, 3, 4, 5, 6],
            hero.charizma,
            [
                "Очень замкнутый товарищ",
                "Предпочитаешь одиночество",
                "Тебе трудно общаться с людьми",
                "Тебе непросто общаться с людьми",
                "Ты нормально относишься к окружающим",
                "У тебя много друзей",
                "У тебя очень много друзей",
            ],
            [
                Color.MAGENTA, Color.MAGENTA, Color.LIGHT_RED, Color.LIGHT_RED,
                Color.YELLOW, Color.LIGHT_GREEN, Color.LIGHT_GREEN,
            ]
        );
        statsCol.writeColoredLn(charizmaInfo.color, charizmaInfo.text);

        // --- ПРАВАЯ КОЛОНКА: Навыки по предметам (выравнивание чисел справа через CSS) ---
        const globalKnowledgeColors = [Color.CYAN, Color.LIGHT_GRAY, Color.WHITE, Color.LIGHT_GREEN, Color.YELLOW];
        const subjectGradeThresholds = [
            [11, 21, 51],
            [9, 19, 41],
            [6, 11, 31],
            [10, 16, 31],
            [5, 9, 16],
            [5, 9, 16],
        ];
        const gradeLabels = ["Плохо", "Удовл.", "Хорошо", "Отлично"];
        const gradeColors = [Color.CYAN, Color.LIGHT_GRAY, Color.WHITE, Color.YELLOW];

        state.subjects.forEach((spec, idx) => {
            const knowledge = hero.subjects[idx].knowledge;
            const globalCol = getLevelInfo([6, 13, 21, 31], knowledge, [], globalKnowledgeColors).color;
            const gradeInfo = getLevelInfo(subjectGradeThresholds[idx], knowledge, gradeLabels, gradeColors);

            const [nameCol, valCol] = skillsCol.createColumns("skill-row", 2);
            nameCol.writeColored(Color.LIGHT_CYAN, spec.title);
            valCol.writeColored(globalCol, `${knowledge} `);
            valCol.writeColored(gradeInfo.color, gradeInfo.text);
        });
    };

    const showShortTodayTimesheet = (targetRegion = screen.sidebar) => {
        const state = ctx.state;
        const { hero } = state;
        targetRegion.clear();

        for (let subj = 0; subj <= 5; subj++) {
            const ts = state.timesheet[state.dayOfWeek][subj];
            const heroSubj = hero.subjects[subj];
            const spec = state.subjects[subj];

            const titleCol = heroSubj.passed ? Color.BLUE : Color.LIGHT_CYAN;
            const placeCol = heroSubj.passed ? Color.MAGENTA : Color.LIGHT_RED;
            const timeCol = heroSubj.passed ? Color.DARK_GRAY : Color.WHITE;

            let tasksCol = Color.LIGHT_GRAY;
            if (heroSubj.tasksDone >= spec.tasks) {
                tasksCol = Color.YELLOW;
            } else if (heroSubj.tasksDone > 0) {
                tasksCol = Color.LIGHT_GREEN;
            }

            const shortName = SUBJECT_SHORT_TITLES[subj].padEnd(7, " ");
            const placeName = PLACE_TITLES[ts.where].padEnd(6, " ");
            const timeRange = ts.where !== 0 ? `${ts.from}-${ts.to}`.padEnd(6, " ") : "      ";

            targetRegion.writeColored(titleCol, shortName);
            targetRegion.writeColored(placeCol, placeName);
            targetRegion.writeColored(timeCol, timeRange);
            targetRegion.writeColoredLn(tasksCol, `${heroSubj.tasksDone}/${spec.tasks}`);
        }
    };

    const showTimesheet = (targetRegion = screen.full) => {
        const state = ctx.state;
        const { hero } = state;
        targetRegion.clear();

        targetRegion.write(" ".repeat(23));
        DAYS.forEach((dayStr) => {
            targetRegion.writeColored(Color.LIGHT_CYAN, dayStr.padEnd(7, " "));
        });
        targetRegion.writeln();

        state.subjects.forEach((spec, subj) => {
            const heroSubj = hero.subjects[subj];

            targetRegion.writeColored(Color.LIGHT_GREEN, spec.professor.name.padEnd(23, " "));
            for (let day = 0; day <= 5; day++) {
                const ts = state.timesheet[day][subj];
                const dayColor = day === state.dayOfWeek ? Color.YELLOW : Color.LIGHT_GRAY;
                if (ts.where !== 0) {
                    const col = heroSubj.passed ? Color.BLUE : dayColor;
                    targetRegion.writeColored(col, PLACE_TITLES[ts.where].padEnd(7, " "));
                } else {
                    const emptyCol = dayColor > 8 ? Color.BROWN : Color.DARK_GRAY;
                    targetRegion.writeColored(emptyCol, "██████ ");
                }
            }

            if (heroSubj.passed) {
                targetRegion.writeColoredLn(Color.WHITE, "ЗАЧЕТ");
            } else if (spec.tasks > heroSubj.tasksDone) {
                targetRegion.writeColoredLn(Color.LIGHT_GRAY, "Осталось");
            } else {
                targetRegion.writeColoredLn(Color.LIGHT_GRAY, "Подойти с");
            }

            targetRegion.writeColored(Color.LIGHT_CYAN, spec.title.padEnd(23, " "));
            for (let day = 0; day <= 5; day++) {
                const ts = state.timesheet[day][subj];
                const dayColor = day === state.dayOfWeek ? Color.YELLOW : Color.LIGHT_GRAY;
                if (ts.where !== 0) {
                    const col = heroSubj.passed ? Color.BLUE : dayColor;
                    targetRegion.writeColored(col, `${ts.from}-${ts.to}`.padEnd(7, " "));
                } else {
                    const emptyCol = dayColor > 8 ? Color.BROWN : Color.DARK_GRAY;
                    targetRegion.writeColored(emptyCol, "██████ ");
                }
            }

            if (heroSubj.passed) {
                targetRegion.writeColoredLn(Color.WHITE, `${heroSubj.passDay + 22}.05`);
            } else if (spec.tasks > heroSubj.tasksDone) {
                const left = spec.tasks - heroSubj.tasksDone;
                targetRegion.writeColored(Color.WHITE, left);
                targetRegion.writeColoredLn(Color.LIGHT_GRAY, formatTaskWord(left));
            } else {
                targetRegion.writeColoredLn(Color.LIGHT_GRAY, "зачеткой");
            }

            targetRegion.writeln();
        });

        if (hero.examsLeft === 0) {
            targetRegion.writeColoredLn(Color.WHITE, "Все уже сдано!");
        } else if (hero.examsLeft === 1) {
            writeHighlightedNumber(targetRegion, Color.LIGHT_GRAY,
                "Остался ", Color.LIGHT_MAGENTA, 1, " зачет!");
            targetRegion.writeln();
        } else if (hero.examsLeft < 5) {
            writeHighlightedNumber(targetRegion, Color.LIGHT_GRAY,
                "Осталось ", Color.YELLOW, hero.examsLeft, " зачета.");
            targetRegion.writeln();
        } else {
            writeHighlightedNumber(targetRegion, Color.LIGHT_GRAY,
                "Осталось ", Color.YELLOW, hero.examsLeft, " зачетов.");
            targetRegion.writeln();
        }
    };

    return {
        showHeaderStats,
        showShortTodayTimesheet,
        showTimesheet,
    };
}
