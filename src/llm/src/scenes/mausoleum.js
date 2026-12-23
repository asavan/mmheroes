import { Color, Place, SubjectId, CLASSMATE_NAMES } from "../constants.js";
import { travelToPomi } from "../actions/travel.js";

async function restInMausoleum({ screen, state, rng, helpers }) {
    const { hero } = state;

    screen.clearAll();
    helpers.showHeaderStats(screen.header);
    screen.main.writeln("Выбери себе способ \"культурного отдыха\".");
    helpers.showShortTodayTimesheet(screen.sidebar);

    const drinkMenu = screen.createMenu(screen.menu);
    if (hero.money >= 4) {
        drinkMenu.add("Стакан колы за 4 р.", "cola");
    }
    if (hero.money >= 6) {
        drinkMenu.add("Суп, 6 р. все удовольствие", "soup");
    }
    if (hero.money >= 8) {
        drinkMenu.add("0,5 пива за 8 р.", "beer");
    }

    drinkMenu
        .add("Расслабляться будем своими силами.", "self")
        .add("Нет, отдыхать - это я зря сказал.", "cancel");

    const choice = await drinkMenu.run();
    if (choice === "cancel") {
        return;
    }

    if (choice === "beer") {
        hero.money -= 8;
        if (rng.random(3) === 0) {
            hero.brain--;
        }
        if (rng.random(3) === 0) {
            hero.charizma++;
        }
        if (rng.random(2) === 0) {
            hero.stamina++;
        }
        hero.health += rng.random(hero.charizma);
        helpers.checkBrainDead("Пивной алкоголизм, батенька...");
    } else if (choice === "cola") {
        hero.money -= 4;
        hero.health += rng.random(hero.charizma) + 3;
    } else if (choice === "soup") {
        hero.money -= 6;
        hero.health += rng.random(hero.charizma) + 5;
    } else if (choice === "self") {
        hero.health += rng.random(hero.charizma);
    }

    await helpers.hourPass();
}

export async function sceneMausoleum(ctx) {
    const { screen, state, helpers } = ctx;

    screen.clearAll();
    helpers.showHeaderStats(screen.header);
    screen.main.setColor(Color.LIGHT_GRAY);
    screen.main.writeln("Ты в мавзолее. Что делать?");

    helpers.showShortTodayTimesheet(screen.sidebar);

    const actionMenu = screen
        .createMenu(screen.menu)
        .add("Идти в ПУНК", { type: "punk" })
        .add("Поехать в ПОМИ", { type: "pomi" })
        .add("Идти в общагу", { type: "obshaga" })
        .add("Отдыхать", { type: "rest" });

    state.classmates.forEach((mate, idx) => {
        if (mate.place === Place.MAVZOLEY) {
            actionMenu.add(CLASSMATE_NAMES[idx], { type: "talk", classmateId: idx }, Color.YELLOW);
        }
    });

    actionMenu.add("С меня хватит!", { type: "exit" }, Color.LIGHT_BLUE);

    const action = await actionMenu.run();

    switch (action.type) {
    case "punk":
        helpers.decreaseHealth(3, "Умер по пути на факультет.");
        state.currentSubject = SubjectId.NONE;
        state.currentPlace = Place.PUNK;
        break;
    case "obshaga":
        state.currentSubject = SubjectId.NONE;
        state.currentPlace = Place.OBSHAGA;
        break;
    case "rest":
        await restInMausoleum(ctx);
        break;
    case "pomi":
        await travelToPomi(ctx);
        break;
    case "exit":
        await helpers.requestExit();
        break;
    case "talk":
        await helpers.talkToClassmate(action.classmateId);
        break;
    }
}
