import { Color } from "../constants.js";
import { studySubjects } from "../actions/study.js";
import {
    gotoObschagaToPunk,
    gotoObschagaToPomi,
    gotoObschagaToMausoleum,
    viewFullTimesheet,
    trySleep,
    inviteFromNeighbor,
} from "../actions/dormEvents.js";

export async function sceneObschaga(ctx) {
    const { screen, state, rng, helpers } = ctx;
    const { hero } = state;

    screen.clearAll();
    helpers.showHeaderStats(screen.header);
    screen.main.setColor(Color.LIGHT_GRAY);

    const sleepThreshold = 23 - Math.floor(Math.max(0, 50 - hero.health) / 12);
    if (sleepThreshold < state.timeOfDay || state.timeOfDay < 4) {
        screen.main.writeln("Тебя неумолимо клонит ко сну ...");
        await helpers.waitForKey();
        await helpers.gotoSleep();
        return;
    }

    if (state.timeOfDay > 17 && rng.random(10) < 3 && !hero.isInvited) {
        hero.isInvited = true;
        await inviteFromNeighbor(ctx);
        return;
    }

    screen.main.writeln("Ты в общаге. Что делать?");
    helpers.showShortTodayTimesheet(screen.sidebar);

    const action = await screen
        .createMenu(screen.menu)
        .add("Готовиться", "study")
        .add("Посмотреть расписание", "timesheet")
        .add("Отдыхать", "rest")
        .add("Лечь спать", "sleep")
        .add("Пойти на факультет", "punk")
        .add("Поехать в ПОМИ", "pomi")
        .add("Пойти в мавзолей", "mausoleum")
        .add("С меня хватит!", "exit", Color.LIGHT_BLUE)
        .add("ЧТО ДЕЛАТЬ ???", "help", Color.LIGHT_BLUE)
        .run();

    switch (action) {
    case "study":
        await studySubjects(ctx);
        break;
    case "timesheet":
        await viewFullTimesheet(ctx);
        break;
    case "rest":
        await helpers.restInObschaga();
        break;
    case "sleep":
        await trySleep(ctx);
        break;
    case "punk":
        gotoObschagaToPunk(ctx);
        break;
    case "pomi":
        await gotoObschagaToPomi(ctx);
        break;
    case "mausoleum":
        gotoObschagaToMausoleum(ctx);
        break;
    case "exit":
        await helpers.requestExit();
        break;
    case "help":
        await helpers.requestHelp(1);
        break;
    }
}
