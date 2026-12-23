import { Place } from "../constants.js";

export async function travelToPomi({ screen, state, rng, helpers }) {
    const { hero } = state;

    screen.clearAll();
    helpers.showHeaderStats(screen.header);

    if (state.timeOfDay > 20) {
        screen.main.writeln("Здравый смысл подсказывает тебе, что в такое время");
        screen.main.writeln("ты там никого уже не найдешь.");
        screen.main.writeln("Не будем зря тратить здоровье на поездку в ПОМИ.");
        await helpers.waitForKey();
        return;
    }

    helpers.decreaseHealth(rng.random(10), "В электричке нашли бездыханное тело.");
    state.currentPlace = Place.POMI;

    const checkControllers = async () => {
        if (hero.charizma < rng.random(10)) {
            screen.main.writeln("Тебя заловили контролеры!");
            screen.main.writeln("Высадили в Красных зорях, гады!");
            helpers.decreaseHealth(10, "Контролеры жизни лишили.");
            await helpers.hourPass();
        } else {
            screen.main.writeln("Уф, доехал!");
        }
    };

    if (hero.money < 10) {
        screen.main.writeln("Денег у тебя нет, пришлось ехать зайцем...");
        await checkControllers();
    } else {
        const choice = await screen
            .createMenu(screen.main)
            .add("Ехать зайцем", "dodge")
            .add("Честно заплатить 10 руб. за билет в оба конца", "pay")
            .run();

        if (choice === "dodge") {
            await checkControllers();
        } else {
            hero.money -= 10;
            hero.hasTicket = 1;
        }
    }

    await helpers.waitForKey();
    await helpers.hourPass();
}
