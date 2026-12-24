import {
    Color,
    Place,
    SubjectId,
    Gender,
    ClassmateId,
    CLASSMATE_NAMES,
} from "../constants.js";
import { formatTaskWord } from "../hud.js";

function writeRandomColorLine(region, rng, text) {
    region.setColor(rng.random(6) + 9);
    region.writeln(text);
    region.setColor(Color.LIGHT_GRAY);
}

async function handleBothers(ctx, studentId) {
    const { screen, state, helpers } = ctx;
    const mate = state.classmates[studentId];

    if (studentId === ClassmateId.RAI && state.currentPlace === Place.KOMPY) {
        return false;
    }

    screen.main.writeln();
    screen.main.write("К тебе пристает ");
    screen.main.write(CLASSMATE_NAMES[studentId]);
    screen.main.writeln(". Что будешь делать?");

    helpers.showShortTodayTimesheet(screen.sidebar);

    const choice = await screen
        .createMenu(screen.menu)
        .add("Пытаться игнорировать", "ignore")
        .add(CLASSMATE_NAMES[studentId], "talk")
        .run();

    if (choice === "ignore") {
        if (mate.bothersPenalty > 0) {
            screen.footer.writeln("Тебе как-то нехорошо ...");
            helpers.decreaseHealth(
                mate.bothersPenalty,
                `${CLASSMATE_NAMES[studentId]} лучше игнорировать не надо.`
            );
        }
        await helpers.waitForKey();
        screen.clearAll();
        return false;
    }

    await helpers.talkToClassmate(studentId);
    return true;
}

async function handleStationChoice({ screen, state, rng, helpers }) {
    let targetPlace;

    screen.clearAll();
    if (state.timeOfDay > 20) {
        screen.full.setColor(Color.YELLOW);
        screen.full.writeln("Увы, ПОМИ уже закрыто, поэтому придется ехать домой...");
        targetPlace = Place.OBSHAGA;
    } else {
        helpers.showHeaderStats(screen.header);
        state.currentSubject = SubjectId.NONE;
        screen.main.setColor(Color.LIGHT_CYAN);
        screen.main.writeln("Ты в Питере, на Балтийском вокзале.");
        screen.main.writeln("Куда направляемся?");
        helpers.showShortTodayTimesheet(screen.sidebar);

        targetPlace = await screen
            .createMenu(screen.menu)
            .add("Домой, в ПУНК!", Place.PUNK)
            .add("Хочу в ПОМИ!", Place.POMI)
            .run();
    }

    if (targetPlace === Place.PUNK) {
        if (state.hero.hasTicket) {
            screen.footer.writeln("Хорошо, билет есть...");
        } else if (state.hero.charizma < rng.random(10)) {
            screen.footer.writeln("Тебя заловили контролеры!");
            screen.footer.writeln("Высадили в Красных зорях, гады!");
            helpers.decreaseHealth(10, "Контролеры жизни лишили.");
            await helpers.hourPass();
            await helpers.waitForKey();
            screen.clearAll();
        } else {
            screen.footer.writeln("Уф, доехал...");
        }
        await helpers.hourPass();
    }

    state.currentPlace = targetPlace;
}

async function solveAlgebraInTrain(ctx) {
    const { screen, state, rng, helpers } = ctx;
    const { hero } = state;
    const spec = state.subjects[state.currentSubject];
    const heroSubj = hero.subjects[state.currentSubject];

    screen.clearAll();
    helpers.showHeaderStats(screen.header);
    screen.main.writeln("Всемирнов принимает зачет даже в электричке!");
    screen.main.setColor(Color.LIGHT_MAGENTA);
    screen.main.writeln("Мучаешься ...");
    screen.main.setColor(Color.LIGHT_GRAY);
    screen.main.writeln();

    const smart = heroSubj.knowledge - spec.knowledgeDrop + rng.random(hero.brain);
    let tasksSolved = Math.floor((smart * 3) / 4);

    if (hero.health <= 5) {
        tasksSolved -= rng.random(5 - hero.health);
    }

    tasksSolved = tasksSolved > 0
        ? Math.round(Math.sqrt(tasksSolved) / spec.difficulty)
        : 0;

    if (heroSubj.tasksDone + tasksSolved > spec.tasks) {
        tasksSolved = spec.tasks - heroSubj.tasksDone;
    }

    const knowledgeDrop = Math.min(0, rng.random(hero.stamina) - rng.random(spec.knowledgeDrop));
    heroSubj.knowledge = Math.max(0, heroSubj.knowledge + knowledgeDrop);

    const healthDrop = Math.min(0, rng.random(Math.floor((hero.stamina * 2) / 3)) - spec.healthDrop);
    hero.health += healthDrop;

    if (hero.health <= 0) {
        state.isEnd = true;
        const suffix = spec.professor.sex === Gender.FEMALE ? " замучила." : " замучил.";
        state.deathCause = spec.professor.name + suffix;
    } else {
        if (tasksSolved === 0) {
            screen.footer.writeColored(Color.LIGHT_RED, "Твои мучения были напрасны.");
        } else {
            screen.footer.writeColored(Color.LIGHT_GREEN, "Тебе зачли еще ");
            screen.footer.writeColored(Color.WHITE, tasksSolved);
            screen.footer.writeColored(Color.LIGHT_GREEN, `${formatTaskWord(tasksSolved)}!`);
        }

        heroSubj.tasksDone += tasksSolved;
        await helpers.waitForKey();
        await helpers.hourPass();
    }

    await handleStationChoice(ctx);
}

async function chaseVsemirnovToTrain(ctx) {
    const { screen, state, rng, helpers } = ctx;
    const { hero } = state;

    screen.clearAll();
    helpers.showHeaderStats(screen.header);

    if (state.timeOfDay > 20) {
        screen.main.setColor(Color.LIGHT_GRAY);
        screen.main.write("М.А. Всемирнов :");
        screen.main.setColor(Color.WHITE);
        screen.main.writeln("\"Нет, сегодня я больше никому ничего не засчитаю...\"");
        screen.main.setColor(Color.YELLOW);
        screen.main.writeln("Услышав эту фразу, ты осознаешь беспочвенность своих мечтаний");
        screen.main.writeln("о сдаче зачета по алгебре в электричке.");
        await helpers.waitForKey();
        state.currentSubject = SubjectId.NONE;
        return;
    }

    screen.main.setColor(Color.LIGHT_GRAY);
    screen.main.writeln("Есть надежда, что в электричке удастся что-то еще решить.");
    screen.main.writeln("Правда, зачетной ведомости с собой туда не взять...");

    if (hero.money < 10) {
        screen.main.setColor(Color.LIGHT_RED);
        screen.main.writeln("Денег у тебя нет, пришлось ехать зайцем...");

        if (hero.charizma < rng.random(10)) {
            screen.main.setColor(Color.LIGHT_MAGENTA);
            screen.main.writeln("Тебя заловили контролеры!");
            screen.main.writeln("Высадили в Красных зорях, гады!");
            helpers.decreaseHealth(10, "Контролеры жизни лишили.");
            state.currentPlace = Place.PUNK;
            await helpers.waitForKey();
            screen.clearAll();
        }
    } else {
        const choice = await screen
            .createMenu(screen.main)
            .add("Ехать зайцем", "dodge")
            .add("Честно заплатить 10 руб. за билет в оба конца", "pay")
            .run();

        if (choice === "dodge") {
            hero.hasTicket = 0;
            if (hero.charizma < rng.random(10)) {
                screen.footer.setColor(Color.LIGHT_MAGENTA);
                screen.footer.writeln("Тебя заловили контролеры!");
                helpers.decreaseHealth(10, "Контроллеры, контроллеры, контроллеры...");
                screen.footer.writeln("И со Всемирновым ты ничего не успел...");
                await helpers.waitForKey();
                screen.clearAll();
            }
        } else {
            hero.money -= 10;
            hero.hasTicket = 1;
        }
    }

    await helpers.waitForKey();
    await solveAlgebraInTrain(ctx);
}

async function handleExamEnds(ctx) {
    const { screen, state, rng, helpers } = ctx;
    const { hero } = state;
    const subj = state.currentSubject;

    if (subj === SubjectId.ALGEBRA) {
        screen.clearAll();
        helpers.showHeaderStats(screen.header);
        screen.main.setColor(Color.LIGHT_RED);
        screen.main.writeln("Всеминов М.А. уходит.");

        if (state.currentPlace !== Place.PUNK
            || hero.subjects[SubjectId.ALGEBRA].tasksDone >= state.subjects[SubjectId.ALGEBRA].tasks) {
            state.currentSubject = SubjectId.NONE;
            await helpers.waitForKey();
        } else {
            screen.main.writeln("Пойти за ним на электричку?");
            helpers.showShortTodayTimesheet(screen.sidebar);

            const choice = await screen
                .createMenu(screen.menu)
                .add("Да, я хочу еще помучаться", "chase")
                .add("Ну уж нет, спасибо!", "leave")
                .run();

            if (choice === "leave") {
                state.currentPlace = Place.PUNK;
                state.currentSubject = SubjectId.NONE;
            } else {
                await chaseVsemirnovToTrain(ctx);
            }
        }
        return;
    }

    if (hero.health <= 0) {
        return;
    }

    screen.clearAll();
    helpers.showHeaderStats(screen.header);
    screen.footer.setColor(Color.LIGHT_RED);

    const spec = state.subjects[subj];
    if (spec.knowledgeDrop * 5 + state.timeOfDay * 6 < hero.charizma * 3 + rng.random(60) + 20) {
        screen.footer.write(spec.professor.name);
        screen.footer.writeln(" задерживается еще на час.");
        state.timesheet[state.dayOfWeek][subj].to = state.timeOfDay + 1;
    } else {
        screen.footer.write(spec.professor.name);
        screen.footer.writeln(" уходит.");
        state.currentSubject = SubjectId.NONE;
    }

    await helpers.waitForKey();
}

async function handleEnglishDone({ screen, state, rng, helpers }) {
    const { hero } = state;

    screen.main.writeColored(Color.LIGHT_GRAY, "Влащенко Н.П.:");
    screen.main.writeColoredLn(Color.WHITE, "\"Закройте глаза ...\"");
    screen.main.writeln("Ты послушно закрываешь глаза.");
    await screen.delay(1000);

    screen.main.writeColoredLn(Color.WHITE, "\"Октройте глаза ...\"");
    writeRandomColorLine(screen.main, rng, "Ты видишь Влащенко Н.П. в костюме сказочной феи.");
    writeRandomColorLine(screen.main, rng, "Влащенко Н.П. касается тебя указкой (она же - волшебная палочка ...)");
    writeRandomColorLine(screen.main, rng, "Ты чувствуешь, что с тобой происходит что-то сверхъестественное.");

    const roll = rng.random(15);

    if (roll === 0) {
        writeRandomColorLine(screen.main, rng, "Тебе сильно поплохело.");
        helpers.decreaseHealth(30, "Фея была явно не в настроении.");
    } else if (roll === 1) {
        writeRandomColorLine(screen.main, rng, "Ты почувствовал себя где-то в другом месте.");
        state.currentPlace = Place.POMI;
        state.currentSubject = SubjectId.NONE;
    } else if (roll === 2) {
        hero.subjects[SubjectId.ALGEBRA].knowledge = Math.floor(hero.subjects[SubjectId.ALGEBRA].knowledge / 2);
        writeRandomColorLine(screen.main, rng, "Ты чувствуешь, что подзабыл алгебру...");
    } else if (roll === 3) {
        hero.subjects[SubjectId.MATAN].knowledge = Math.floor(hero.subjects[SubjectId.MATAN].knowledge / 2);
        writeRandomColorLine(screen.main, rng, "Ты чувствуешь, что анализ придется учить заново.");
    } else if (roll === 4) {
        hero.brain -= rng.random(2) + 1;
        writeRandomColorLine(screen.main, rng, "В голову постоянно лезут мысли о всяких феях...");
    } else if (roll === 5) {
        hero.charizma -= rng.random(2) + 1;
        writeRandomColorLine(screen.main, rng, "Ты чувствуешь, что все вокруг жаждут твоей смерти.");
    } else if (roll === 6) {
        hero.stamina -= rng.random(2) + 1;
        writeRandomColorLine(screen.main, rng, "Куда-то подевалась твоя уверенность в себе.");
    } else if (roll === 7) {
        hero.brain += rng.random(3) + 1;
        writeRandomColorLine(screen.main, rng, "Голова стала работать заметно лучше.");
    } else if (roll === 8) {
        hero.charizma += rng.random(3) + 1;
        writeRandomColorLine(screen.main, rng, "Ты проникся любовью к окружающему миру.");
    } else if (roll === 9) {
        hero.stamina += rng.random(3) + 1;
        writeRandomColorLine(screen.main, rng, "Ты готов к любым испытаниям.");
    } else if (roll === 10) {
        if (hero.money > 0) {
            hero.money = 0;
            writeRandomColorLine(screen.main, rng, "Пока твои глаза были закрыты, кто-то утащил твои деньги!!!");
        } else {
            hero.money = 20;
            writeRandomColorLine(screen.main, rng, "Ты нашел в своем кармане какие-то деньги!");
        }
    } else if (roll >= 11 && roll <= 13) {
        writeRandomColorLine(screen.main, rng, "Ты чувствуешь, что от тебя сильно несет чесноком.");
        writeRandomColorLine(screen.main, rng, "Не знаю, выветрится ли такой сильный запах...");
        hero.garlic = rng.random(4) + 1;
        hero.charizma -= Math.floor(hero.garlic / 2);
    } else if (roll === 14) {
        writeRandomColorLine(screen.main, rng, "Странное чувство быстро прошло.");
    }

    await helpers.waitForKey();
    screen.clearAll();
    helpers.showHeaderStats(screen.header);
}

async function handleAlgebraDone({ screen, rng, helpers }) {
    screen.clearAll();
    helpers.showHeaderStats(screen.header);

    screen.main.writeln("Всемирнов медленно рисует минус ...");
    await screen.delay(1000);
    screen.main.writeln("И так же медленно пририсовывает к нему вертикальную палочку!");
    screen.main.writeln("Уф! Ну и шуточки у него!");
    screen.main.writeln("Хорошо хоть, зачет поставил...");

    helpers.decreaseHealth(rng.random(6), "Всемирнов М.А. изничтожил.");
    await helpers.waitForKey();
    screen.clearAll();
    helpers.showHeaderStats(screen.header);
}

async function handleExamDone(ctx) {
    const { screen, state, helpers } = ctx;
    const subj = state.currentSubject;

    if (subj === SubjectId.ENGLISH) {
        await handleEnglishDone(ctx);
    } else if (subj === SubjectId.ALGEBRA) {
        await handleAlgebraDone(ctx);
    } else {
        screen.main.writeln();
        screen.main.writeColoredLn(Color.LIGHT_GREEN, "Твоя зачетка пополнилась еще одной записью.");
        await helpers.waitForKey();
        screen.clearAll();
        helpers.showHeaderStats(screen.header);
    }
}

async function continueExam({ screen, state, rng, helpers }) {
    const { hero } = state;
    const subj = state.currentSubject;
    const spec = state.subjects[subj];
    const heroSubj = hero.subjects[subj];

    screen.footer.setColor(Color.LIGHT_MAGENTA);
    screen.footer.writeln("Мучаешься ...");
    screen.footer.setColor(Color.LIGHT_GRAY);

    let tasksSolved = heroSubj.knowledge - spec.knowledgeDrop + rng.random(hero.brain);
    if (hero.health <= 5) {
        tasksSolved -= rng.random(5 - hero.health);
    }

    tasksSolved = tasksSolved > 0
        ? Math.round(Math.sqrt(tasksSolved) / spec.difficulty)
        : 0;

    if (heroSubj.tasksDone + tasksSolved > spec.tasks) {
        tasksSolved = spec.tasks - heroSubj.tasksDone;
    }

    const knowledgeDrop = Math.min(0, rng.random(hero.stamina) - rng.random(spec.knowledgeDrop));
    heroSubj.knowledge = Math.max(0, heroSubj.knowledge + knowledgeDrop);

    if (subj === SubjectId.GIT && hero.charizma * 2 + 26 < heroSubj.knowledge) {
        screen.footer.clear();
        screen.footer.writeColored(Color.LIGHT_GRAY, "Подкорытов:");
        screen.footer.writeColoredLn(Color.WHITE, "\"Чего-то я не понимаю... Похоже, Вы меня лечите...\"");
        tasksSolved = 0;
    }

    if (tasksSolved === 0) {
        screen.footer.writeColoredLn(Color.LIGHT_RED, "Твои мучения были напрасны.");
    } else {
        screen.footer.writeColored(Color.LIGHT_GREEN, "Тебе зачли еще ");
        screen.footer.writeColored(Color.WHITE, tasksSolved);
        screen.footer.writeColoredLn(Color.LIGHT_GREEN, `${formatTaskWord(tasksSolved)}!`);
    }

    heroSubj.tasksDone += tasksSolved;
    const healthDrop = Math.min(0, rng.random(hero.stamina) - spec.healthDrop);
    hero.health += healthDrop;

    if (hero.health <= 0) {
        state.isEnd = true;
        const suffix = spec.professor.sex === Gender.FEMALE ? " замучила." : " замучил.";
        state.deathCause = spec.professor.name + suffix;
    }

    await helpers.hourPass();
    await helpers.waitForKey();
}

export async function sceneExam(ctx) {
    const { screen, state, rng, helpers } = ctx;
    const { hero } = state;

    state.lastSubject = state.currentSubject;

    if (state.currentSubject === SubjectId.NONE || hero.health <= 0 || state.isEnd) {
        return;
    }

    const subj = state.currentSubject;
    const spec = state.subjects[subj];
    const heroSubj = hero.subjects[subj];

    screen.clearAll();
    helpers.showHeaderStats(screen.header);

    if (heroSubj.tasksDone >= spec.tasks) {
        screen.main.writeln();
        screen.main.writeColoredLn(Color.LIGHT_GREEN, "У вас все зачтено, можете быть свободны.");

        if (!heroSubj.passed) {
            heroSubj.passDay = state.dayOfWeek;
            heroSubj.passed = true;
            hero.examsLeft--;

            screen.main.writeln();
            await handleExamDone(ctx);

            if (state.currentSubject === SubjectId.NONE || state.isEnd) {
                return;
            }
        }
    }

    if (state.timesheet[state.dayOfWeek][subj].to <= state.timeOfDay) {
        await handleExamEnds(ctx);
        return;
    }

    screen.main.setColor(Color.YELLOW);
    screen.main.writeln(`Сейчас тебя истязает ${spec.professor.name}.`);

    const presentClassmates = [];
    state.classmates.forEach((mate, idx) => {
        const isSameSubjOrKompy = mate.currentSubject === subj || state.currentPlace === Place.KOMPY;
        if (isSameSubjOrKompy && mate.place === state.currentPlace) {
            presentClassmates.push(idx);
        }
    });

    if (presentClassmates.length > 0) {
        screen.main.setColor(Color.LIGHT_GRAY);
        screen.main.write("Кроме тебя, здесь еще сид");
        screen.main.write(presentClassmates.length === 1 ? "ит " : "ят ");

        const names = presentClassmates.map((id) => CLASSMATE_NAMES[id]);
        if (names.length === 1) {
            screen.main.writeln(`${names[0]}.`);
        } else {
            const last = names.pop();
            screen.main.writeln(`${names.join(", ")} и ${last}.`);
        }
    }

    // Однокурсники могут отвлекать (приставать) во время сдачи зачета
    const botheredFlags = Array(12).fill(false);
    let botherCount = 0;

    do {
        if (Math.floor(hero.charizma / 2) <= botherCount || botherCount > 3) {
            break;
        }

        for (const studentId of presentClassmates) {
            if (botheredFlags[studentId]) {
                continue;
            }

            const mate = state.classmates[studentId];
            const threshold = mate.bothersActivity - Math.floor(botherCount / 2) - hero.garlic;
            if (threshold > rng.random(10) && Math.floor(hero.charizma / 2) > botherCount) {
                botheredFlags[studentId] = true;
                botherCount++;

                await handleBothers(ctx, studentId);

                if (state.timesheet[state.dayOfWeek][subj].to <= state.timeOfDay) {
                    await handleExamEnds(ctx);
                    return;
                }

                await helpers.checkExamsLeftCount();
                if (state.isEnd) {
                    return;
                }

                screen.clearAll();
                helpers.showHeaderStats(screen.header);
            }
        }
    } while (rng.random(2) === 0);

    if (heroSubj.tasksDone === 0) {
        screen.main.writeColoredLn(Color.LIGHT_GRAY, "У тебя еще ничего не зачтено.");
    } else if (heroSubj.tasksDone < spec.tasks) {
        screen.main.writeColored(Color.LIGHT_GRAY, "Зачтено ");
        screen.main.writeColored(Color.WHITE, heroSubj.tasksDone);
        screen.main.writeColored(Color.LIGHT_GRAY, " задач из ");
        screen.main.writeColoredLn(Color.WHITE, spec.tasks);
    } else {
        screen.main.writeColoredLn(Color.LIGHT_GREEN, "У тебя уже все зачтено.");
    }

    const actionMenu = screen.createMenu(screen.menu);
    if (!heroSubj.passed) {
        actionMenu.add("Мучаться дальше", { type: "continue" });
    }

    presentClassmates.forEach((studentId) => {
        actionMenu.add(CLASSMATE_NAMES[studentId], { type: "talk", studentId }, Color.YELLOW);
    });

    actionMenu.add("Бросить это дело", { type: "leave" });

    helpers.showShortTodayTimesheet(screen.sidebar);
    const choice = await actionMenu.run();

    if (choice.type === "continue") {
        await continueExam(ctx);
    } else if (choice.type === "leave") {
        state.currentSubject = SubjectId.NONE;
    } else if (choice.type === "talk") {
        await helpers.talkToClassmate(choice.studentId);
    }
}
