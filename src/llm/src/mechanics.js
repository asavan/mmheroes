import {
    Color,
    Place,
    SubjectId,
    ClassmateId,
} from "./constants.js";

function getUserName() {
    if (window.localStorage && window.localStorage.nick) {
        return window.localStorage.nick;
    }
    return "";
}

function setUserName(name) {
    if (window.localStorage) {
        window.localStorage.nick = name;
    }
}

export function createMechanics(ctx) {
    const { screen, rng } = ctx;

    const randomFromTo = (from, to) => from + rng.random(to - from + 1);

    const waitForKey = async () => {
        const isFullVisible = !document.getElementById("region-full")?.classList.contains("hidden");
        const targetRegion = isFullVisible ? screen.full : screen.footer;

        targetRegion.writeln();
        targetRegion.writeColoredLn(Color.YELLOW, "Нажми любую клавишу ...");
        await screen.readKey();
        screen.footer.clear();
    };

    const bugReport = async (bugStr) => {
        const state = ctx.state;
        screen.clearAll();
        screen.full.setRawColor(0x8F);
        screen.full.write("В программе буга! Код : ");
        screen.full.writeln(bugStr);
        screen.full.writeln("Срочно обратитесь к разработчику ;)");
        screen.full.setColor(Color.LIGHT_GRAY);

        state.isEnd = true;
        state.hero.health = -100;
        state.deathCause = "Раздавлен безжалостной ошибкой в программе.";
        await waitForKey();
    };

    const decreaseHealth = (amount, deathCauseStr) => {
        const state = ctx.state;
        state.hero.health -= amount;

        if (state.hero.health <= 0) {
            state.hero.health = 0;
            state.isEnd = true;
            state.deathCause = deathCauseStr;
        }
    };

    const checkBrainDead = (deathCauseStr) => {
        const state = ctx.state;
        if (state.hero.brain <= 0) {
            state.hero.health = 0;
            state.isEnd = true;
            state.deathCause = deathCauseStr;
        }
    };

    const isProfessorHere = (subj) => {
        const state = ctx.state;
        if (state.dayOfWeek >= 0 && state.dayOfWeek <= 5) {
            const ts = state.timesheet[state.dayOfWeek][subj];
            return (
                state.timeOfDay >= ts.from &&
                state.timeOfDay < ts.to &&
                ts.where === state.currentPlace
            );
        }
        return false;
    };

    const isProfessorHereToday = (subj) => {
        const state = ctx.state;
        if (state.dayOfWeek >= 0 && state.dayOfWeek <= 5) {
            return state.timesheet[state.dayOfWeek][subj].where === state.currentPlace;
        }
        return false;
    };

    const initClassmates = () => {
        const state = ctx.state;
        const isDaytime = state.timeOfDay > 8 && state.timeOfDay < 20;

        const assignExamPlace = (studentId, fromSubj, toSubj, excludeSubj = null, descending = false) => {
            let someProfessorHere = false;
            let goToExam = false;

            do {
                const start = descending ? toSubj : fromSubj;
                const end = descending ? fromSubj : toSubj;
                const step = descending ? -1 : 1;

                for (let subj = start; descending ? subj >= end : subj <= end; subj += step) {
                    if (subj === excludeSubj) {
                        continue;
                    }
                    if (isProfessorHereToday(subj)) {
                        someProfessorHere = true;
                        if (rng.random(10) > 5) {
                            goToExam = true;
                            state.classmates[studentId].place = state.timesheet[state.dayOfWeek][subj].where;
                            state.classmates[studentId].currentSubject = subj;
                        }
                    }
                }
            } while (!goToExam && someProfessorHere);
        };

        // Коля
        state.classmates[ClassmateId.KOLYA].place = isDaytime ? Place.MAVZOLEY : Place.NOWHERE;
        state.classmates[ClassmateId.KOLYA].currentSubject = SubjectId.NONE;

        // Diamond
        state.classmates[ClassmateId.DIAMOND].place = isDaytime ? Place.KOMPY : Place.NOWHERE;
        state.classmates[ClassmateId.DIAMOND].currentSubject = SubjectId.NONE;
        for (let subj = 5; subj >= 0; subj--) {
            if (isProfessorHereToday(subj) && rng.random(10) > 5) {
                state.classmates[ClassmateId.DIAMOND].place = state.timesheet[state.dayOfWeek][subj].where;
                state.classmates[ClassmateId.DIAMOND].currentSubject = subj;
            }
        }

        // Паша
        state.classmates[ClassmateId.PASHA].place = isDaytime ? Place.PUNK : Place.NOWHERE;
        state.classmates[ClassmateId.PASHA].currentSubject = SubjectId.NONE;
        assignExamPlace(ClassmateId.PASHA, SubjectId.ALGEBRA, SubjectId.GIT);

        // RAI
        if (isProfessorHere(SubjectId.ALGEBRA)) {
            state.classmates[ClassmateId.RAI].place = state.timesheet[state.dayOfWeek][SubjectId.ALGEBRA].where;
            state.classmates[ClassmateId.RAI].currentSubject = SubjectId.ALGEBRA;
        } else if (isProfessorHere(SubjectId.MATAN)) {
            state.classmates[ClassmateId.RAI].place = state.timesheet[state.dayOfWeek][SubjectId.MATAN].where;
            state.classmates[ClassmateId.RAI].currentSubject = SubjectId.MATAN;
        } else {
            state.classmates[ClassmateId.RAI].place = isDaytime ? Place.KOMPY : Place.NOWHERE;
            state.classmates[ClassmateId.RAI].currentSubject = SubjectId.NONE;
        }

        // Миша
        state.classmates[ClassmateId.MISHA].place = isDaytime ? Place.PUNK : Place.NOWHERE;
        state.classmates[ClassmateId.MISHA].currentSubject = SubjectId.NONE;
        assignExamPlace(ClassmateId.MISHA, SubjectId.ALGEBRA, SubjectId.ENGLISH, SubjectId.INFA, true);

        // Серж
        state.classmates[ClassmateId.SERZG].place = isDaytime ? Place.PUNK : Place.NOWHERE;
        state.classmates[ClassmateId.SERZG].currentSubject = SubjectId.NONE;
        assignExamPlace(ClassmateId.SERZG, SubjectId.ALGEBRA, SubjectId.FIZRA, null, true);

        // Саша
        state.classmates[ClassmateId.SASHA].currentSubject = SubjectId.NONE;
        state.classmates[ClassmateId.SASHA].place = isDaytime && rng.random(4) === 0 ? Place.PUNK : Place.NOWHERE;

        // NiL
        state.classmates[ClassmateId.NIL].place = Place.NOWHERE;
        state.classmates[ClassmateId.NIL].currentSubject = SubjectId.NONE;
        assignExamPlace(ClassmateId.NIL, SubjectId.ALGEBRA, SubjectId.GIT);

        // Кузьменко В.Г.
        state.classmates[ClassmateId.KUZMENKO].place = isDaytime && rng.random(4) === 0 ? Place.KOMPY : Place.NOWHERE;
        state.classmates[ClassmateId.KUZMENKO].currentSubject = SubjectId.NONE;

        // DJuG
        state.classmates[ClassmateId.DJUG].place = Place.POMI;
        state.classmates[ClassmateId.DJUG].currentSubject = SubjectId.GIT;

        // Эндрю
        state.classmates[ClassmateId.ENDRYU].place = Place.PUNK;
        state.classmates[ClassmateId.ENDRYU].currentSubject = SubjectId.MATAN;
        for (let subj = SubjectId.ALGEBRA; subj <= SubjectId.GIT; subj++) {
            if (isProfessorHereToday(subj) && rng.random(10) > 5) {
                state.classmates[ClassmateId.ENDRYU].place = state.timesheet[state.dayOfWeek][subj].where;
                state.classmates[ClassmateId.ENDRYU].currentSubject = subj;
            }
        }

        // Гриша
        state.classmates[ClassmateId.GRISHA].currentSubject = SubjectId.NONE;
        state.classmates[ClassmateId.GRISHA].place = rng.random(3) === 0 ? Place.MAVZOLEY : Place.NOWHERE;
    };

    const playWeekBrainDream = async () => {
        const state = ctx.state;
        screen.clearAll();
        screen.full.setColor(Color.LIGHT_MAGENTA);

        const who = [
            "Розовые слоники с блестящими крылышками",
            "Зеленые человечки с длинными антеннами",
            "Овечки с ослепительно-белой шерстью",
        ];
        screen.full.writeln(rng.randomPhrase(who));
        screen.full.writeln("сидят с окосевшими глазами в Мавзолее");

        const doing = [
            "и считают определитель матрицы 10 на 10",
            "и ищут Жорданову форму матрицы",
            "и возводят матрицы в 239-ю степень",
            "и решают линейную систему уравнений с параметрами",
            "и доказывают неприводимость многочлена 10-й степени над Z",
            "и доказывают сходимость неопределенного интеграла с параметрами",
            "и считают сумму ряда с параметрами",
            "и дифференцируют, дифференцируют, дифференцируют",
            "и берут интергалы не отдают их",
            "и решают задачи по математической болтологии",
        ];
        screen.full.writeln(rng.randomPhrase(doing));
        screen.full.writeln("...");
        await screen.readKey();

        screen.full.writeln();
        screen.full.writeln("Господи! Ну и присниться же такое!");
        screen.full.writeln("За то теперь ты точно знаешь,");
        screen.full.writeln("что снится студентам-математикам,");
        screen.full.writeln("когда они вне кондиции");
        screen.full.writeln("...");
        await screen.readKey();

        state.hero.health = rng.random(10) + 10;
    };

    const playZauchilsyaDream = async () => {
        const state = ctx.state;
        screen.clearAll();
        screen.full.setColor(Color.LIGHT_MAGENTA);

        const dreamsBySubject = {
            [SubjectId.ALGEBRA]: [
                "Ты слышишь мягкий, ненавязчивый голос:",
                "\"А Вы действительно правильно выбрали",
                " себе специальность?\"",
            ],
            [SubjectId.MATAN]: [
                "\"Интеграл...\"",
                "\"Какой интеграл?\"",
                "\"Да вот же он, мы его только что стерли!\"",
            ],
            [SubjectId.GIT]: [
                "\"Вы, конечно, великий парильщик.",
                " Но эту задачу я Вам засчитаю.\"",
            ],
            [SubjectId.INFA]: [
                "\"А что, у нас сегодня разве аудиторное занятие?\"",
            ],
            [SubjectId.ENGLISH]: [
                "\"Well, last time I found a pencil left by one of you.",
                " I will return it to the owner, if he or she",
                " can tell me some nice and pleasant words.",
                " I am a lady, not your computer!\"",
            ],
            [SubjectId.FIZRA]: [
                "\"В следующем семестре вы должны будете написать реферат",
                " на тему \"Бег в мировой литературе\". В качестве первоисточника",
                " можете взять одноименный роман Булгакова.\"",
            ],
        };

        const lines = dreamsBySubject[state.lastSubject] || [];
        lines.forEach((line) => screen.full.writeln(line));

        screen.full.writeln();
        screen.full.writeln("Ну все, похоже, заучился - если преподы по ночам снятся...");
        await screen.readKey();
    };

    const playKnowsDjugDream = async () => {
        const state = ctx.state;
        screen.clearAll();
        screen.full.setColor(Color.LIGHT_MAGENTA);

        screen.full.writeln("\"Здравствуйте!\" ...");
        await screen.readKey();
        screen.full.writeln("Оно большое ...");
        await screen.readKey();
        screen.full.writeln("Оно пыхтит! ...");
        await screen.readKey();
        screen.full.writeln("Оно медленно ползет прямо на тебя!!! ...");
        await screen.readKey();
        screen.full.writeln("Оно говорит человеческим голосом:");

        screen.full.setColor(Color.LIGHT_GRAY);
        const variant = rng.random(3);
        if (variant === 0) {
            screen.full.writeln("\"Молодой человек. Когда-нибудь Вы вырастете");
            screen.full.writeln("и будете работать на большой машине.");
            screen.full.writeln("Вам надо будет нажать кнопку жизни,");
            screen.full.writeln("а Вы нажмете кнопку смерти ...\"");
        } else if (variant === 1) {
            screen.full.writeln("\"Это в средневековье ученые спорили,");
            screen.full.writeln("сколько чертей может поместиться");
            screen.full.writeln("на кончике иглы...\"");
        } else {
            screen.full.writeln("\"Задачи можно решать по-разному.");
            screen.full.writeln("Можно устно, можно на бумажке,");
            screen.full.writeln("можно - играя в крестики-нолики...");
            screen.full.writeln("А можно - просто списать ответ в конце задачника!\"");
        }

        screen.full.setColor(Color.LIGHT_MAGENTA);
        screen.full.writeln("...");
        await screen.readKey();

        screen.full.writeln();
        screen.full.writeln("Уффф... Что-то сегодня опять какие-то гадости снятся.");
        screen.full.writeln("Все, пора завязывать с этим. Нельзя так много учиться.");
        await screen.readKey();

        state.hero.health = rng.random(10) + 10;
    };

    const handleHeroDream = async () => {
        const state = ctx.state;
        const { hero } = state;
        let dreamScenario = 0;

        for (let i = 0; i < 3; i++) {
            state.synopsis[i].sashaHas = true;
        }

        hero.isInvited = false;
        if (hero.brain <= 2) {
            hero.brain = 2;
            dreamScenario = 1;
        }

        if (hero.stamina <= 0) {
            state.isEnd = true;
            hero.health = 0;
            state.deathCause = "Превратился в овощ.";
        }

        if (hero.knowsDjug) {
            dreamScenario = 2;
        }

        if (rng.random(2) === 0) {
            if (dreamScenario === 1) {
                await playWeekBrainDream();
            } else if (dreamScenario === 2) {
                await playKnowsDjugDream();
            } else if (rng.random(3) === 0) {
                await playZauchilsyaDream();
            }
        }

        hero.knowsDjug = false;
    };

    const gotoSleep = async () => {
        const state = ctx.state;
        const { hero } = state;

        state.currentSubject = SubjectId.NONE;
        state.currentPlace = Place.OBSHAGA;

        if (state.dayOfWeek > 5) {
            state.isEnd = true;
            state.deathCause = "Время вышло.";
            return;
        }

        if (hero.health > 40) {
            hero.health = 40;
        }

        let targetHealth = hero.health + 15 + rng.random(20);
        if (targetHealth > 50) {
            targetHealth = 50;
        }

        const healthGain = targetHealth - hero.health;
        hero.health += healthGain;

        const sleepHours = rng.random(Math.floor(healthGain / 4)) + 7;
        state.timeOfDay += sleepHours;

        if (state.timeOfDay > 23) {
            state.timeOfDay %= 24;
            state.dayOfWeek++;

            if (state.dayOfWeek > 5) {
                state.isEnd = true;
                state.deathCause = "Время вышло.";
            }
        }

        await handleHeroDream();

        if (state.timeOfDay <= 4) {
            state.timeOfDay = 5;
        }

        if (hero.garlic > 0) {
            hero.garlic--;
            hero.charizma += rng.random(2);
        }
    };

    const handleMidnight = async () => {
        const state = ctx.state;

        if (state.currentPlace === Place.POMI) {
            screen.clearAll();
            screen.full.setColor(Color.LIGHT_GRAY);
            screen.full.writeln("Ты глядишь на часы и видишь: уже полночь!");
            screen.full.writeln("На последней электричке ты едешь домой, в общагу.");
            decreaseHealth(4, "Заснул в электричке и не проснулся.");
            state.currentPlace = Place.OBSHAGA;
            state.currentSubject = SubjectId.NONE;
            await waitForKey();
            screen.clearAll();
        } else if (state.currentPlace === Place.PUNK) {
            screen.clearAll();
            screen.full.setColor(Color.LIGHT_GRAY);
            screen.full.writeln("Вахтерша глядит на тебя странными глазами:");
            screen.full.writeln("что может делать бедный студент в университете в полночь?");
            screen.full.writeln("Не зная ответ на этот вопрос, ты спешишь в общагу.");
            state.currentPlace = Place.OBSHAGA;
            state.currentSubject = SubjectId.NONE;
            await waitForKey();
            screen.clearAll();
        } else if (state.currentPlace === Place.MAVZOLEY) {
            screen.clearAll();
            screen.full.setColor(Color.LIGHT_GRAY);
            screen.full.writeln("Мавзолей закрывается.");
            screen.full.writeln("Пора домой!");
            state.currentPlace = Place.OBSHAGA;
            state.currentSubject = SubjectId.NONE;
            await waitForKey();
            screen.clearAll();
        } else if (state.currentPlace === Place.OBSHAGA) {
            await gotoSleep();
        }
    };

    const hourPass = async () => {
        const state = ctx.state;
        state.terkomHasPlaces = true;
        state.timeOfDay++;

        if (state.currentSubject === SubjectId.GIT && state.currentPlace === Place.POMI) {
            decreaseHealth(6, "DJuG - это смертельно!");
            state.hero.knowsDjug = true;
        }

        if (state.hero.charizma <= 0) {
            state.hero.health = 0;
            state.isEnd = true;
            state.deathCause = "Бурно прогрессирующая паранойя.";
        }

        if (state.timeOfDay === 24) {
            state.dayOfWeek++;
            state.timeOfDay = 0;
            await handleMidnight();
        }

        initClassmates();
    };

    const restInObschaga = async () => {
        ctx.state.hero.health += 7 + rng.random(8);
        await hourPass();
    };

    const requestExit = async () => {
        const state = ctx.state;
        screen.clearAll();
        screen.full.writeln("Ну, может не надо так резко...");
        screen.full.writeln("Ты что, серьезно хочешь закончить игру?");

        const choice = await screen
            .createMenu(screen.full)
            .add("Нет, не хочу!", false)
            .add("Я же сказал: с меня хватит!", true)
            .run();

        if (choice) {
            state.isEnd = true;
            state.deathCause = "Вышел сам.";
        }
        screen.clearAll();
    };

    const initTimesheet = () => {
        const state = ctx.state;

        for (let subj = 0; subj <= 5; subj++) {
            for (let day = 0; day <= 5; day++) {
                state.timesheet[day][subj] = { from: 0, to: 0, where: Place.NOWHERE };
            }
        }

        for (let subj = 0; subj <= 5; subj++) {
            const spec = state.subjects[subj];
            const dayUsed = [false, false, false, false, false, false];

            for (let i = 0; i < spec.examDays; i++) {
                let day;
                do {
                    day = randomFromTo(0, 5);
                } while (dayUsed[day]);

                const from = randomFromTo(9, 18 - spec.examMaxTime);
                const duration = randomFromTo(spec.examMinTime, spec.examMaxTime);

                state.timesheet[day][subj] = {
                    from,
                    to: from + duration,
                    where: spec.examPlaces[rng.random(3)],
                };
                dayUsed[day] = true;
            }
        }
    };

    const inceptionReinitTimesheet = () => {
        const state = ctx.state;
        const oldTimesheet = state.timesheet.map((dayRow) =>
            dayRow.map((slot) => ({ ...slot }))
        );

        initTimesheet();

        for (let day = 0; day <= state.dayOfWeek; day++) {
            state.timesheet[day] = oldTimesheet[day];
        }
    };

    const initHeroInteractive = async () => {
        const state = ctx.state;
        const { hero } = state;

        screen.clearAll();
        screen.full.writeln("Выбери начальные параметры своего \"героя\":");

        const profileMenu = screen
            .createMenu(screen.full)
            .add("Случайный студент", "random")
            .add("Шибко умный", "smart")
            .add("Шибко наглый", "tough")
            .add("Шибко общительный", "social");

        if (state.isGodModeAvailable) {
            profileMenu.add("GOD-режим", "god");
        }

        state.isGodMode = false;
        const profile = await profileMenu.run();

        if (profile === "random") {
            hero.brain = rng.random(3) + 4;
            hero.stamina = rng.random(3) + 4;
            hero.charizma = rng.random(3) + 4;
        } else if (profile === "smart") {
            hero.brain = rng.random(5) + 5;
            hero.stamina = rng.random(3) + 2;
            hero.charizma = rng.random(3) + 2;
        } else if (profile === "tough") {
            hero.brain = rng.random(3) + 2;
            hero.stamina = rng.random(5) + 5;
            hero.charizma = rng.random(3) + 2;
        } else if (profile === "social") {
            hero.brain = rng.random(3) + 2;
            hero.stamina = rng.random(3) + 2;
            hero.charizma = rng.random(5) + 5;
        } else if (profile === "god") {
            state.isGodMode = true;
            hero.brain = 30;
            hero.stamina = 30;
            hero.charizma = 30;
        }

        screen.clearAll();
    };

    const initGame = async (interactiveProfile = false) => {
        const state = ctx.state;
        const { hero } = state;

        hero.garlic = 0;
        hero.money = 0;
        hero.inception = 0;
        hero.gotStipend = false;
        hero.knowsDjug = false;
        hero.hasMmheroesDisk = false;
        hero.isWorkingInTerkom = false;
        hero.hasTicket = 0;
        hero.isInvited = false;
        hero.hasInet = false;

        if (interactiveProfile) {
            await initHeroInteractive();
        } else {
            hero.brain = rng.random(3) + 4;
            hero.stamina = rng.random(3) + 4;
            hero.charizma = rng.random(3) + 4;
        }

        state.dayOfWeek = 0;
        state.timeOfDay = 8;
        state.currentPlace = Place.OBSHAGA;
        state.currentSubject = SubjectId.NONE;

        hero.health = rng.random(hero.stamina * 2) + 40;
        hero.examsLeft = 6;

        state.isEnd = false;
        state.deathCause = "";
        state.klimovTimesheetModified = 0;

        initTimesheet();

        for (let subj = 0; subj <= 5; subj++) {
            hero.subjects[subj] = {
                tasksDone: 0,
                passDay: -1,
                knowledge: rng.random(hero.brain),
                passed: false,
            };
        }

        for (let subj = 0; subj <= 2; subj++) {
            state.synopsis[subj].sashaHas = true;
            state.synopsis[subj].heroHas = false;
        }

        for (let i = 0; i <= 11; i++) {
            state.classmates[i].currentSubject = SubjectId.NONE;
        }

        initClassmates();
    };

    const checkExamsLeftCount = async () => {
        const state = ctx.state;
        let left = 6;
        for (let i = 0; i < 6; i++) {
            if (state.hero.subjects[i].passed) {
                left--;
            }
        }
        if (left !== state.hero.examsLeft) {
            await bugReport("bad_cred_count");
        }
    };

    const readTopGamers = () => {
        // В оригинальной версии чтение mmheroes.hi закомментировано
    };

    const writeTopGamers = () => {
        // В оригинальной версии запись mmheroes.hi закомментирована
    };

    const showTopGamers = async () => {
        const state = ctx.state;
        screen.clearAll();
        screen.full.setColor(Color.WHITE);
        screen.full.writeln("******                                           ******");
        screen.full.writeln("      *********                         *********");
        screen.full.writeln("               *************************");

        screen.full.setColor(Color.YELLOW);
        screen.full.writeln("Вот имена тех, кто прошел это наводящее ужас испытание:");
        screen.full.writeln();
        screen.full.writeln("    ГЕРОЙ            ЗАРАБОТАЛ");

        state.topGamers.forEach((entry) => {
            screen.full.setColor(Color.WHITE);
            screen.full.write("   ");
            screen.full.write(entry.name.padEnd(21, " "));
            screen.full.writeln(`${entry.score} руб.`);
        });

        screen.full.setColor(Color.LIGHT_GRAY);
        await waitForKey();
    };

    const updateTopGamers = async (score) => {
        screen.full.setColor(Color.WHITE);
        screen.full.writeln("********************** ПОЗДРАВЛЯЮ! ***************************");
        screen.full.writeln("Ты попал в скрижали Мат-Меха! Сейчас тебя будут увековечивать!");
        screen.full.writeln("Не бойся, это не больно.");
        screen.full.writeln();
        screen.full.write("Как тебя зовут, герой? ");

        screen.full.setColor(Color.LIGHT_GREEN);
        const playerName = await screen.promptText("Как тебя зовут, герой?", getUserName());

        if (!playerName) {
            screen.full.setColor(Color.WHITE);
            screen.full.writeln();
            screen.full.writeln("Не хочешь увековечиваться - не надо!");
            return;
        }

        setUserName(playerName);
        ctx.state.topGamers.push({ name: playerName, score });

        screen.full.writeln();
        screen.full.setColor(Color.WHITE);
        screen.full.writeln("Ну, вот и все.");
        screen.full.writeln();
    };

    return {
        randomFromTo,
        waitForKey,
        bugReport,
        decreaseHealth,
        checkBrainDead,
        isProfessorHere,
        isProfessorHereToday,
        initClassmates,
        gotoSleep,
        hourPass,
        restInObschaga,
        requestExit,
        initTimesheet,
        inceptionReinitTimesheet,
        initGame,
        checkExamsLeftCount,
        readTopGamers,
        writeTopGamers,
        showTopGamers,
        updateTopGamers,
    };
}
