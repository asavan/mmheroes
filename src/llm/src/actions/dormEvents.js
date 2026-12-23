import { Place, SubjectId } from "../constants.js";
import { travelToPomi } from "./travel.js";

export function gotoObschagaToPunk({ state, helpers }) {
    state.currentPlace = Place.PUNK;
    state.currentSubject = SubjectId.NONE;
    helpers.decreaseHealth(3, "Умер по пути на факультет.");
}

export function gotoObschagaToMausoleum({ state, helpers }) {
    state.currentPlace = Place.MAVZOLEY;
    state.currentSubject = SubjectId.NONE;
    helpers.decreaseHealth(3, "Умер по пути в мавзолей.");
}

export const gotoObschagaToPomi = travelToPomi;

export async function viewFullTimesheet({ screen, helpers }) {
    screen.clearAll();
    helpers.showTimesheet(screen.full);
    await helpers.waitForKey();
    screen.clearAll();
}

export async function trySleep({ screen, state, helpers }) {
    if (state.timeOfDay > 3 && state.timeOfDay < 20) {
        screen.footer.writeln("Тебя чего-то не тянет по-спать...");
        await helpers.waitForKey();
    } else {
        await helpers.gotoSleep();
    }
}

export async function inviteFromNeighbor({ screen, state, rng, helpers }) {
    const { hero } = state;
    const events = [
        "на свой День Рожденья.",
        "на дискотеку в \"Шайбе\".",
        "поиграть в мафию.",
        "по-Quakать.",
    ];

    screen.main.write("К тебе ломится сосед и приглашает тебя ");
    screen.main.writeln(rng.randomPhrase(events));

    const choice = await screen
        .createMenu(screen.main)
        .add("\"Угу, я сейчас!!!\"", "accept")
        .add("\"Не, извини, мне готовиться надо...\"", "decline")
        .run();

    if (choice === "accept") {
        screen.main.writeln("\"Пошли оттягиваться!\"");

        const hours = rng.random(3) + 4;
        for (let i = 0; i < hours - 1; i++) {
            await helpers.hourPass();
            const subjIdx = helpers.randomFromTo(0, 5);
            const currentKnowledge = hero.subjects[subjIdx].knowledge;
            const drop = rng.random(Math.round(Math.sqrt(currentKnowledge * 2.0)));
            hero.subjects[subjIdx].knowledge = Math.max(0, currentKnowledge - drop);

            if (hero.charizma > rng.random(25)) {
                hero.health += rng.random(5) + 1;
            }
        }

        hero.charizma++;
        if (hero.brain < 2) {
            hero.brain = rng.random(3) + 2;
        }
    } else {
        screen.main.writeln("\"Ну и зря!\"");
        hero.charizma -= rng.random(2) + 1;
    }

    await helpers.waitForKey();
    screen.clearAll();
}
