import { Color, Place, SubjectId, CLASSMATE_NAMES } from "../constants.js";
import { travelToPomi } from "../actions/travel.js";
import { playAlarmAnimation } from "./introScreens.js";

function moveFromKompy({ state, helpers }, targetPlace) {
    state.currentSubject = SubjectId.NONE;
    state.currentPlace = targetPlace;

    if (targetPlace === Place.PUNK) {
        helpers.decreaseHealth(2, "Не смог расстаться с компьютером.");
    } else if (targetPlace === Place.MAVZOLEY) {
        helpers.decreaseHealth(2, "Умер по пути в мавзолей.");
    }
}

async function gotoKlimov({ screen, state, rng }) {
    if (rng.random(2) === 0) {
        screen.clearAll();
        screen.full.setColor(Color.LIGHT_GRAY);
        screen.full.writeln("Климов А.А. сидит и тоскует по халявному Inet'у.");
        screen.full.writeln("...");
        await screen.readKey();
        screen.clearAll();
    }
    state.currentSubject = SubjectId.INFA;
}

async function surfInet({ screen, state, rng, helpers }) {
    const infa = state.hero.subjects[SubjectId.INFA];
    const infaSpec = state.subjects[SubjectId.INFA];

    if (state.isGodMode || (rng.random(state.hero.brain) > 6 && infa.tasksDone < infaSpec.tasks)) {
        screen.footer.writeColoredLn(Color.LIGHT_CYAN, "Ух ты! Ты нашел програмку, которая нужна для Климова!");
        infa.tasksDone++;
    } else if (rng.random(3) === 0 && state.hero.brain < 5) {
        state.hero.brain++;
    }

    await helpers.waitForKey();
    await helpers.hourPass();
}

async function playMmheroes(ctx) {
    const { screen, state, helpers } = ctx;
    const { hero } = state;

    hero.inception++;
    await playAlarmAnimation(ctx);

    screen.clearAll();
    screen.full.setColor(Color.WHITE);
    screen.full.writeln("!!!!!! СТОП! !!!!!!");
    screen.full.writeln();
    screen.full.writeln("ЧТО-ТО ТАКОЕ ТЫ УЖЕ ВИДЕЛ!!!");
    screen.full.writeln("Оглядевшись вокруг, ты осознаешь, что, вроде бы,");
    screen.full.writeln("экстраординарного не произошло. Ты просто играешь в компьютерную");
    screen.full.writeln("игру не самого лучшего качества, в которой тебе вдруг предложили...");
    screen.full.writeln("СЫГРАТЬ В ЭТУ САМУЮ ИГРУ! [...]");
    await screen.readKey();

    if (hero.stamina + hero.brain - hero.inception * 5 < 8) {
        helpers.decreaseHealth(100, "Раздвоение ложной личности.");
    }

    await helpers.hourPass();
    if (hero.health <= 0) {
        return;
    }

    screen.full.writeln();
    screen.full.setColor(Color.YELLOW);
    screen.full.writeln("Не каждый способен пережить такое потрясение.");
    screen.full.writeln("Постепенно к тебе приходит осознание того, что");
    screen.full.writeln("на самом деле, все это - компьютерная игра, и, следовательно,");
    screen.full.writeln("эти события происходят только в твоем воображении.");
    screen.full.writeln("Вовремя выйдя из странного трансцендентального состояния,");
    screen.full.writeln("ты обнаруживаешь себя в компьютерном классе Мат-Меха.");
    screen.full.writeln("Правда, мир вокруг тебя, похоже, несколько иной,");
    screen.full.writeln("нежели он был час минут назад...");

    helpers.inceptionReinitTimesheet();
    await helpers.waitForKey();
}

export async function sceneKompy(ctx) {
    const { screen, state, rng, helpers } = ctx;
    const { hero } = state;

    screen.clearAll();
    helpers.showHeaderStats(screen.header);
    screen.main.setColor(Color.LIGHT_GRAY);

    if (state.timeOfDay > 20) {
        screen.main.writeln("Класс закрывается. Пошли домой!");
        await helpers.waitForKey();
        state.currentSubject = SubjectId.NONE;
        state.currentPlace = Place.OBSHAGA;
        helpers.decreaseHealth(rng.random(5), "Умер по пути домой. Бывает.");
        return;
    }

    screen.main.writeln("Ты в компьютерном классе. Что делать?");
    helpers.showShortTodayTimesheet(screen.sidebar);

    const actionMenu = screen.createMenu(screen.menu);

    if (helpers.isProfessorHere(SubjectId.INFA)) {
        actionMenu.add("Климов А.А.", { type: "klimov" }, Color.YELLOW);
    }

    actionMenu
        .add("Пойти в общагу", { type: "move", to: Place.OBSHAGA })
        .add("Покинуть класс", { type: "move", to: Place.PUNK })
        .add("Поехать в ПОМИ", { type: "pomi" })
        .add("Пойти в мавзолей", { type: "move", to: Place.MAVZOLEY });

    if (hero.hasInet) {
        actionMenu.add("Провести 1 час в Inet'е", { type: "inet" });
    }

    state.classmates.forEach((mate, idx) => {
        if (mate.place === Place.KOMPY) {
            actionMenu.add(CLASSMATE_NAMES[idx], { type: "talk", classmateId: idx }, Color.YELLOW);
        }
    });

    if (hero.hasMmheroesDisk) {
        actionMenu.add("Поиграть в MMHEROES", { type: "mmheroes" });
    }

    actionMenu.add("С меня хватит!", { type: "exit" }, Color.LIGHT_BLUE);

    const action = await actionMenu.run();

    switch (action.type) {
    case "klimov":
        await gotoKlimov(ctx);
        break;
    case "move":
        moveFromKompy(ctx, action.to);
        break;
    case "pomi":
        await travelToPomi(ctx);
        break;
    case "inet":
        await surfInet(ctx);
        break;
    case "mmheroes":
        await playMmheroes(ctx);
        break;
    case "exit":
        await helpers.requestExit();
        break;
    case "talk":
        await helpers.talkToClassmate(action.classmateId);
        break;
    }
}
