import { Place, SubjectId, Color, GOD_MODE_FLAG } from "./constants.js";
import { createGameState } from "./state.js";
import { createReplayManager } from "./replay.js";
import { createScreen } from "./screen.js";
import { createHud } from "./hud.js";
import { createMechanics } from "./mechanics.js";
import {
    showIntroScreen,
    showDzinAndTimesheet,
    promptForNewGame,
    showDisclaimer,
} from "./scenes/introScreens.js";
import { sceneObschaga } from "./scenes/obschaga.js";
import { scenePunk } from "./scenes/punk.js";
import { sceneKompy } from "./scenes/kompy.js";
import { sceneMausoleum } from "./scenes/mausoleum.js";
import { scenePomi } from "./scenes/pomi.js";
import { sceneExam } from "./scenes/exam.js";
import { talkToClassmate } from "./scenes/classmates.js";
import { requestHelp } from "./scenes/help.js";

async function renderGameEndAlive({ screen, state, helpers }) {
    const { hero } = state;

    if (hero.examsLeft > 0) {
        screen.full.writeColored(Color.LIGHT_MAGENTA, "Уффффф! Во всяком случае, ты еще живой.");
    } else {
        screen.full.writeColored(Color.WHITE, "********* Yes! Ты сделал это! *********");
    }
    screen.full.writeln();
    screen.full.writeln();

    if (hero.examsLeft >= 3) {
        screen.full.writeColored(Color.LIGHT_RED, "У тебя нет целых ");
        screen.full.writeColored(Color.WHITE, hero.examsLeft);
        screen.full.writeColored(Color.LIGHT_RED, " зачетов!");
        screen.full.writeln();
        screen.full.writeColoredLn(Color.LIGHT_MAGENTA, "ТЫ ОТЧИСЛЕН!");
        await helpers.waitForKey();
        return;
    }

    if (hero.examsLeft === 2) {
        screen.full.writeColoredLn(Color.YELLOW, "Нет двух зачетов - плохо.");
        screen.full.writeColoredLn(Color.YELLOW, "Говорят, у механиков жизнь проще...");
        screen.full.writeColoredLn(Color.YELLOW, "- Зря говорят, ХАЛЯВЫ НЕ БУДЕТ!");
    } else if (hero.examsLeft === 1) {
        screen.full.writeColoredLn(Color.LIGHT_GREEN, "Нет одного зачета.");
        screen.full.writeColoredLn(Color.LIGHT_GREEN, "Ничего, от этого еще никто не помирал.");
    } else if (hero.examsLeft === 0) {
        screen.full.writeColoredLn(Color.WHITE, "Поздравляю: ты можешь считать себя настоящим героем Мат-Меха!");
        screen.full.writeColoredLn(Color.WHITE, "Успешной тебе сессии !");
    }

    let score = 0;
    for (let subj = 0; subj <= 5; subj++) {
        const heroSubj = hero.subjects[subj];
        const spec = state.subjects[subj];
        if (heroSubj.passDay !== -1) {
            score += Math.floor(((6 - heroSubj.passDay) * (spec.tasks + spec.knowledgeDrop) * 2) / 3);
        }
    }

    if (!hero.subjects[SubjectId.ALGEBRA].passed) {
        screen.full.setColor(Color.LIGHT_RED);
        screen.full.writeln();
        screen.full.writeln("У тебя нет зачета по алгебре!");
        screen.full.writeln("Всемирнов доканал тебя на сессии.");
        screen.full.writeln("Естественно, это повлияло на твои оценки.");
        screen.full.setColor(Color.LIGHT_GRAY);
        const missingTasks = state.subjects[SubjectId.ALGEBRA].tasks - hero.subjects[SubjectId.ALGEBRA].tasksDone;
        score = Math.max(0, score - missingTasks * 4);
    }

    if (!hero.subjects[SubjectId.MATAN].passed) {
        screen.full.writeln();
        screen.full.writeColoredLn(Color.LIGHT_RED, "У тебя нет допуска по матану!");
        score = Math.floor((score * 2) / 3);
    }

    if (!hero.subjects[SubjectId.GIT].passed) {
        screen.full.writeln();
        screen.full.writeColoredLn(Color.LIGHT_RED, "У тебя нет зачета по геометрии!");
        screen.full.writeColoredLn(Color.LIGHT_RED, "Как тебя угораздило?");
        score = Math.floor((score * 2) / 3);
    }

    if (hero.isWorkingInTerkom) {
        screen.full.writeln();
        screen.full.writeColoredLn(Color.LIGHT_RED, "К сессии ты \"готовился\", \"работая\" в ТЕРКОМе.");
        screen.full.writeColoredLn(Color.LIGHT_RED, "Ты решил больше никогда так не делать.");
        score = Math.floor((score * 2) / 3);
    }

    screen.full.writeln();
    if (score <= 0) {
        screen.full.writeln("Тебя оставили без стипухи.");
    } else {
        screen.full.write("Твоя стипуха - ");
        screen.full.writeColored(Color.WHITE, score);
        screen.full.writeln(" руб.");
        screen.full.write("В заначке ");
        screen.full.writeColored(Color.WHITE, hero.money);
        screen.full.writeln(" руб.");
        screen.full.writeln();

        if (state.isGodMode) {
            hero.money = 0;
            screen.full.writeln("Да ты еще и GOD! Нет, тебе в таблицу рекордов нельзя.");
        } else {
            await helpers.updateTopGamers(score + hero.money);
        }
    }

    await helpers.waitForKey();
}

async function renderGameEnd(ctx) {
    const { screen, state, helpers } = ctx;
    screen.clearAll();

    if (state.hero.health <= 0) {
        screen.full.writeColoredLn(Color.LIGHT_RED, "Легче лбом колоть орехи,");
        screen.full.writeColoredLn(Color.LIGHT_RED, "чем учиться на МАТ-МЕХе.");
        screen.full.writeColoredLn(Color.LIGHT_MAGENTA, state.deathCause);
        await helpers.waitForKey();
    } else {
        await renderGameEndAlive(ctx);
    }
}

async function routeScene(ctx) {
    const { state, helpers } = ctx;

    if (state.currentPlace === Place.POMI) {
        if (state.currentSubject === SubjectId.NONE) {
            await scenePomi(ctx);
        } else {
            await sceneExam(ctx);
        }
    } else if (state.currentPlace === Place.PUNK) {
        if (state.currentSubject === SubjectId.NONE) {
            await scenePunk(ctx);
        } else {
            await sceneExam(ctx);
        }
    } else if (state.currentPlace === Place.MAVZOLEY) {
        await sceneMausoleum(ctx);
    } else if (state.currentPlace === Place.OBSHAGA) {
        await sceneObschaga(ctx);
    } else if (state.currentPlace === Place.KOMPY) {
        if (state.currentSubject === SubjectId.NONE) {
            await sceneKompy(ctx);
        } else {
            await sceneExam(ctx);
        }
    } else if (state.currentPlace === Place.NOWHERE) {
        await helpers.bugReport("nowhere_at_turn");
    }
}

export async function startGame() {
    const replay = createReplayManager((msg) => alert(msg));
    const screen = createScreen(replay);
    const ctx = { screen, state: null, rng: replay, helpers: null };

    const hud = createHud(ctx);
    const mechanics = createMechanics(ctx);

    ctx.helpers = {
        ...hud,
        ...mechanics,
        requestHelp: (page) => requestHelp(ctx, page),
        talkToClassmate: (id) => talkToClassmate(ctx, id),
    };

    const urlParams = new URLSearchParams(window.location.search);
    const hasAnyParam = urlParams.toString().length > 0;
    const hasGodFlag = urlParams.has(GOD_MODE_FLAG);

    let firstRun = true;
    do {
        ctx.state = createGameState();
        if (hasGodFlag) {
            ctx.state.isGodModeAvailable = true;
        }

        if (!replay.isActive()) {
            ctx.helpers.readTopGamers();
            replay.reset();
        }

        if (firstRun) {
            await showIntroScreen(ctx);
            firstRun = false;
        }

        await ctx.helpers.initGame(hasAnyParam);
        await showDzinAndTimesheet(ctx);

        do {
            await routeScene(ctx);
            await ctx.helpers.checkExamsLeftCount();
        } while (!ctx.state.isEnd);

        await renderGameEnd(ctx);
    } while (await promptForNewGame(ctx));

    await showDisclaimer(ctx);
    ctx.helpers.writeTopGamers();
}

export default startGame;

window.addEventListener("DOMContentLoaded", () => {
    startGame().catch((err) => {
        console.error(err);
        alert(`${err}\n${err.stack}`);
    });
});
