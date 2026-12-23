import { Color, Place, SubjectId } from "../constants.js";

export function gotoPunkToMausoleum({ state, helpers }) {
    state.currentSubject = SubjectId.NONE;
    state.currentPlace = Place.MAVZOLEY;
    helpers.decreaseHealth(3, "Умер по пути в мавзолей.");
}

export function gotoPunkToKompy({ state, helpers }) {
    state.currentPlace = Place.KOMPY;
    state.currentSubject = SubjectId.NONE;
    helpers.decreaseHealth(2, "Упал с лестницы у главного входа.");
}

export function formatIkString(str, timeOfDay, rng) {
    const thresholds = [10, 14, 16, 18];
    const passedCount = thresholds.filter((t) => t <= timeOfDay).length;
    let ikChance = 5 - passedCount;

    return str
        .split("")
        .map((ch) => {
            if (ch === " " && rng.random(ikChance) === 0) {
                ikChance = ikChance - 1 < 1 ? 2 : ikChance - 1;
                return " <йк> ";
            }
            return ch;
        })
        .join("");
}

function calcTerkomEarnings(hero, rng) {
    let salary = rng.random(rng.random(hero.charizma + hero.brain)) + 1;
    while (salary > 4) {
        salary = rng.random(salary - 3) + 2;
    }
    return salary;
}

export async function goToTerkom({ screen, state, rng, helpers }) {
    const { hero } = state;

    const writeIkLine = (region, text) => {
        region.writeln(formatIkString(text, state.timeOfDay, rng));
    };

    if (!state.terkomHasPlaces) {
        screen.clearAll();
        helpers.showHeaderStats(screen.header);
        screen.main.setColor(Color.LIGHT_CYAN);
        writeIkLine(screen.main, "\"Сказано же, нет свободных компов!\"");
        await helpers.waitForKey();
        screen.clearAll();
        return;
    }

    if (rng.random(3) > 0) {
        screen.clearAll();
        helpers.showHeaderStats(screen.header);
        screen.main.setColor(Color.LIGHT_GREEN);
        writeIkLine(screen.main, "\"Извини, парень, свободных кумпутеров нет.");
        writeIkLine(screen.main, "Пойди поучись пока.\"");
        state.terkomHasPlaces = false;
        await helpers.waitForKey();
        screen.clearAll();
        return;
    }

    do {
        screen.clearAll();
        helpers.showHeaderStats(screen.header);

        screen.main.setColor(Color.LIGHT_GRAY);
        screen.main.writeln("Ты сидишь за свободным компом");
        screen.main.writeln("в тереховской \"конторе\".");
        screen.main.writeln("Что делать будем?");

        helpers.showShortTodayTimesheet(screen.sidebar);

        const terkomMenu = screen
            .createMenu(screen.menu)
            .add("Сидеть и зарабатывать деньги", "work");

        if (hero.hasMmheroesDisk) {
            terkomMenu.add("Поиграть в MMHEROES", "mmheroes");
        }
        if (hero.hasInet) {
            terkomMenu.add("Посидеть часок в Inet'e", "inet");
        }
        terkomMenu.add("Выйти отсюда на \"свежий воздух\"", "exit");

        const action = await terkomMenu.run();

        if (action === "work") {
            const salary = calcTerkomEarnings(hero, rng);
            screen.footer.setColor(Color.LIGHT_GRAY);
            screen.footer.write(formatIkString("Тебе накапало ", state.timeOfDay, rng));
            screen.footer.writeColored(Color.WHITE, salary);
            screen.footer.writeln(" руб.");

            hero.money += salary;
            helpers.decreaseHealth(rng.random(salary * 2), "Сгорел на работе.");
            await helpers.waitForKey();
            await helpers.hourPass();
        } else if (action === "exit") {
            writeIkLine(screen.footer, "Уходим ...");
            await helpers.waitForKey();
            screen.clearAll();
            return;
        } else if (action === "mmheroes") {
            screen.clearAll();
            screen.full.setColor(Color.LIGHT_CYAN);
            writeIkLine(screen.full, "По неизвестной причине, в помещении ТЕРКОМА");
            writeIkLine(screen.full, "MMHEROES не оказывают никакого метафизического воздействия");
            writeIkLine(screen.full, "на окружающий мир...");
            await screen.readKey();

            writeIkLine(screen.full, "Оглядевшись вокруг, ты обнаруживаешь,");
            writeIkLine(screen.full, "что все товарищи, здесь собравшиеся,");
            screen.full.writeln("РУБЯТСЯ В MMHEROES!");
            writeIkLine(screen.full, "Возможно, они все пытаются халявить,");
            writeIkLine(screen.full, "пытаются играть по \"тривиальному\" алгоритму,");
            writeIkLine(screen.full, "который срабатывает, увы, далеко, не всегда...");
            screen.full.writeln();
            await helpers.waitForKey();
            screen.clearAll();
        } else if (action === "inet") {
            screen.footer.writeln("Вот здорово - мы сидим, а денежки-то идут!");
            const salary = calcTerkomEarnings(hero, rng);

            screen.footer.setColor(Color.LIGHT_GRAY);
            screen.footer.write(formatIkString("Тебе накапало ", state.timeOfDay, rng));
            screen.footer.writeColored(Color.WHITE, salary);
            screen.footer.writeln(" руб.");

            hero.money += salary;
            await helpers.waitForKey();
            await helpers.hourPass();
        }
    } while (state.timeOfDay <= 18);

    writeIkLine(screen.footer, "Рабочий день закончился, все по домам.");
    await helpers.waitForKey();
}
