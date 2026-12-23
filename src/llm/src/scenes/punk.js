import { Color, Place, SubjectId, CLASSMATE_NAMES } from "../constants.js";
import { showExamIntro } from "./examIntros.js";
import { gotoPunkToMausoleum, gotoPunkToKompy, goToTerkom } from "./terkom.js";
import { travelToPomi } from "../actions/travel.js";

async function selectProfessorPunk(ctx) {
    const { screen, state, rng, helpers } = ctx;

    screen.clearAll();
    helpers.showHeaderStats(screen.header);
    screen.main.setColor(Color.LIGHT_GRAY);
    screen.main.writeln("Ты сейчас на факультете. К кому идти?");

    const profMenu = screen.createMenu(screen.menu);
    state.subjects.forEach((subj, idx) => {
        if (helpers.isProfessorHere(idx)) {
            profMenu.add(subj.professor.name, idx);
        }
    });
    profMenu.add("Ни к кому", SubjectId.NONE);

    state.currentSubject = await profMenu.run();

    if (rng.random(2) === 0) {
        await showExamIntro(ctx, state.currentSubject);
    }
}

async function goToCafe({ screen, state, rng, helpers }) {
    const { hero } = state;

    screen.clearAll();
    helpers.showHeaderStats(screen.header);
    screen.main.writeln("Что брать будем?");
    helpers.showShortTodayTimesheet(screen.sidebar);

    const cafeMenu = screen.createMenu(screen.menu);
    if (hero.money >= 2) {
        cafeMenu.add("Чай за 2 р.", { cost: 2, bonus: 2 });
    }
    if (hero.money >= 4) {
        cafeMenu.add("Кекс за 4 р.", { cost: 4, bonus: 4 });
    }
    if (hero.money >= 6) {
        cafeMenu.add("Чай и выпечку, 6 р.", { cost: 6, bonus: 7 });
    }

    cafeMenu
        .add("Просто посижу с приятелями.", { cost: 0, bonus: 0 })
        .add("Я вообще зря сюда зашел.", null);

    const choice = await cafeMenu.run();
    if (!choice) {
        return;
    }

    hero.money -= choice.cost;
    hero.health += rng.random(hero.charizma) + choice.bonus;

    await helpers.hourPass();
}

export async function scenePunk(ctx) {
    const { screen, state, helpers } = ctx;
    const { hero } = state;

    screen.clearAll();
    helpers.showHeaderStats(screen.header);
    screen.main.setColor(Color.LIGHT_GRAY);
    screen.main.writeln("Ты на факультете. Что делать?");

    helpers.showShortTodayTimesheet(screen.sidebar);

    const actionMenu = screen
        .createMenu(screen.menu)
        .add("Идти к преподу", { type: "prof" })
        .add("Посмотреть на баобаб", { type: "baobab" })
        .add("Пойти в общагу", { type: "obshaga" })
        .add("Поехать в ПОМИ", { type: "pomi" })
        .add("Пойти в мавзолей", { type: "mausoleum" });

    if (state.timeOfDay < 20) {
        actionMenu.add("Пойти в компьютерный класс", { type: "kompy" });
    }

    if (state.timeOfDay >= 10 && state.timeOfDay <= 18) {
        actionMenu.add("Сходить в кафе", { type: "cafe" });
    }

    state.classmates.forEach((mate, idx) => {
        if (mate.place === Place.PUNK && mate.currentSubject === SubjectId.NONE) {
            actionMenu.add(CLASSMATE_NAMES[idx], { type: "talk", classmateId: idx }, Color.YELLOW);
        }
    });

    if (hero.isWorkingInTerkom && state.timeOfDay <= 18) {
        actionMenu.add("Пойти в ТЕРКОМ, поработать", { type: "terkom" });
    }

    actionMenu.add("С меня хватит!", { type: "exit" }, Color.LIGHT_BLUE);

    const action = await actionMenu.run();

    switch (action.type) {
    case "prof":
        await selectProfessorPunk(ctx);
        break;
    case "baobab":
        await helpers.showTopGamers();
        break;
    case "obshaga":
        state.currentSubject = SubjectId.NONE;
        state.currentPlace = Place.OBSHAGA;
        break;
    case "pomi":
        await travelToPomi(ctx);
        break;
    case "mausoleum":
        gotoPunkToMausoleum(ctx);
        break;
    case "kompy":
        gotoPunkToKompy(ctx);
        break;
    case "cafe":
        await goToCafe(ctx);
        break;
    case "terkom":
        await goToTerkom(ctx);
        break;
    case "exit":
        await helpers.requestExit();
        break;
    case "talk":
        await helpers.talkToClassmate(action.classmateId);
        break;
    }
}
