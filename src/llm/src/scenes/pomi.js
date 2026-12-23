import { Color, Place, SubjectId, CLASSMATE_NAMES } from "../constants.js";

export async function showAlgebraPomiIntro({ screen, helpers }) {
    screen.full.clear();
    screen.full.setColor(Color.LIGHT_RED);
    [
        "Маленький кабинет в ПОМИ заполнен людьми.",
        "И, как ни странно, почти все они хотят одного и того же.",
        "Похоже, ты тоже хочешь именно этого -",
        "РАЗДЕЛАТЬСЯ НАКОНЕЦ С ЗАЧЕТОМ ПО АЛГЕБРЕ!",
        "...",
    ].forEach((line) => screen.full.writeln(line));

    await helpers.waitForKey(screen.full);
    screen.clearAll();
}

async function showGitPomiIntro({ screen }) {
    screen.full.clear();
    [
        "В небольшом ПОМИшном кабинете собралось человек 10 студентов.",
        "Кроме них, в комнате ты видишь Подкорытова-младшего,",
        "а также - полного седоволосого лысеющего господина,",
        "издающего характерные пыхтящие звуки.",
        "Ты надеешься, что все это скоро кончится...",
        "...",
    ].forEach((line) => screen.full.writeln(line));

    await screen.readKey();
    screen.clearAll();
}

async function selectProfessorPomi(ctx) {
    const { screen, state, rng, helpers } = ctx;

    screen.clearAll();
    helpers.showHeaderStats();
    screen.main.setColor(Color.LIGHT_GRAY);
    screen.main.writeln("Ты сейчас в ПОМИ. К кому идти?");

    const profMenu = screen.createMenu(screen.menu);
    state.subjects.forEach((subj, idx) => {
        if (helpers.isProfessorHere(idx)) {
            profMenu.add(subj.professor.name, idx);
        }
    });
    profMenu.add("Ни к кому", SubjectId.NONE);

    state.currentSubject = await profMenu.run();

    if (rng.random(2) === 0) {
        if (state.currentSubject === SubjectId.ALGEBRA) {
            await showAlgebraPomiIntro(ctx);
        } else if (state.currentSubject === SubjectId.GIT) {
            await showGitPomiIntro(ctx);
        }
    }
}

async function pomiCafe({ screen, state, rng, helpers }) {
    const { hero } = state;

    screen.clearAll();
    helpers.showHeaderStats();
    screen.main.writeln("Что брать будем?");
    helpers.showShortTodayTimesheet();

    const cafeMenu = screen.createMenu(screen.menu);
    if (hero.money >= 2) {
        cafeMenu.add("Кофе за 2 р.", { cost: 2, bonus: 3 });
    }
    if (hero.money >= 4) {
        cafeMenu.add("Корж за 4 р.", { cost: 4, bonus: 6 });
    }
    if (hero.money >= 6) {
        cafeMenu.add("Кофе и выпечку, 6 р.", { cost: 6, bonus: 10 });
    }

    cafeMenu
        .add("Ничего, просто просидеть здесь часок.", { cost: 0, bonus: 0 })
        .add("Совсем ничего. Бывает.", null);

    const choice = await cafeMenu.run();
    if (!choice) {
        return;
    }

    hero.money -= choice.cost;
    hero.health += rng.random(hero.charizma) + choice.bonus;
    await helpers.hourPass();
}

async function goPomiToPunk({ screen, state, rng, helpers }) {
    const { hero } = state;

    if (!hero.hasTicket && hero.money >= 5) {
        screen.clearAll();
        helpers.showHeaderStats();
        helpers.showShortTodayTimesheet();
        screen.main.writeColoredLn(
            Color.YELLOW,
            "Едем в ПУНК, билета нет. Будем покупать билет (5 рублей)?"
        );

        const buy = await screen
            .createMenu(screen.menu)
            .add("Да, будем", true)
            .add("Нет, не будем", false)
            .run();

        if (buy) {
            hero.money -= 5;
            hero.hasTicket = 1;
        }
    }

    helpers.decreaseHealth(rng.random(10), "В электричке нашли бездыханное тело.");
    state.currentPlace = Place.PUNK;

    if (!hero.hasTicket) {
        screen.footer.write("Едем зайцем... ");
        if (hero.charizma < rng.random(10)) {
            screen.footer.writeln("Контролеры поймали! Высадили в Красных Зорях!");
            helpers.decreaseHealth(10, "Контролеры жизни лишили.");
            await helpers.hourPass();
        }
        await helpers.waitForKey(screen.footer);
    }

    await helpers.hourPass();
    hero.hasTicket = 0;
}

export async function scenePomi(ctx) {
    const { screen, state, helpers } = ctx;

    screen.clearAll();
    helpers.showHeaderStats();
    screen.main.setColor(Color.LIGHT_GRAY);
    screen.main.writeln("Ты в ПОМИ. Что делать?");
    helpers.showShortTodayTimesheet();

    const actionMenu = screen
        .createMenu(screen.menu)
        .add("Идти к преподу", { type: "prof" })
        .add("Посмотреть на доску объявлений", { type: "board" })
        .add("Пойти в кафе", { type: "cafe" })
        .add("Поехать в ПУНК", { type: "punk" });

    state.classmates.forEach((mate, idx) => {
        if (mate.place === Place.POMI && mate.currentSubject === SubjectId.NONE) {
            actionMenu.add(CLASSMATE_NAMES[idx], { type: "talk", classmateId: idx }, Color.YELLOW);
        }
    });

    actionMenu.add("С меня хватит!", { type: "exit" }, Color.LIGHT_BLUE);

    const action = await actionMenu.run();

    switch (action.type) {
    case "prof":
        await selectProfessorPomi(ctx);
        break;
    case "board":
        await helpers.showTopGamers();
        break;
    case "cafe":
        await pomiCafe(ctx);
        break;
    case "punk":
        await goPomiToPunk(ctx);
        break;
    case "exit":
        await helpers.requestExit();
        break;
    case "talk":
        await helpers.talkToClassmate(action.classmateId);
        break;
    }
}
