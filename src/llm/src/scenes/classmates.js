import {
    Color,
    Place,
    SubjectId,
    ClassmateId,
} from "../constants.js";
import { formatTaskWord } from "../hud.js";

function writeHighlightedNum(region, baseColor, before, numColor, number, after) {
    region.writeColored(baseColor, before);
    region.writeColored(numColor, number);
    region.writeColored(baseColor, after);
}

async function talkKolya({ screen, state, rng, helpers }) {
    const { hero } = state;
    const algebraSpec = state.subjects[SubjectId.ALGEBRA];
    const algebraHero = hero.subjects[SubjectId.ALGEBRA];

    screen.clearAll();
    helpers.showHeaderStats(screen.header);
    screen.main.writeln("Коля смотрит на тебя немного окосевшими глазами.");

    if (hero.charizma > rng.random(10) && algebraSpec.tasks - 2 >= algebraHero.tasksDone) {
        screen.main.writeColoredLn(Color.WHITE,
            "\"У тебя остались нерешенные задачи по Всемирнову? Давай сюда!\"");
        algebraHero.tasksDone += 2;
        writeHighlightedNum(screen.main, Color.LIGHT_GRAY,
            "Коля решил тебе еще ", Color.WHITE, 2, " задачи по алгебре!");
        screen.main.writeln();
        await helpers.waitForKey();
        screen.clearAll();
        await helpers.hourPass();
        return;
    }

    screen.main.writeColoredLn(Color.WHITE,
        "\"Знаешь, пиво, конечно, хорошо, но настойка овса - лучше!\"");

    if (hero.money <= 15) {
        screen.footer.writeColoredLn(Color.LIGHT_MAGENTA,
            "Коля достает тормозную жидкость, и вы распиваете еще по стакану.");
        hero.brain--;
        helpers.checkBrainDead("Спился.");
    } else {
        screen.main.writeColoredLn(Color.LIGHT_GRAY, "Заказать Коле настойку овса?");
        helpers.showShortTodayTimesheet(screen.sidebar);

        const choice = await screen
            .createMenu(screen.menu)
            .add("Да", "yes")
            .add("Нет", "no")
            .run();

        if (choice === "yes") {
            hero.money -= 15;
            if (hero.charizma > rng.random(10) && algebraHero.tasksDone + 1 < algebraSpec.tasks) {
                screen.footer.writeColoredLn(Color.WHITE,
                    "\"У тебя остались нерешенные задачи по Всемирнову? Давай сюда!\"");
                algebraHero.tasksDone += 2;
                writeHighlightedNum(screen.footer, Color.LIGHT_GRAY,
                    "Коля решил тебе еще ", Color.WHITE, 2, " задачи по алгебре!");
                screen.footer.writeln();
                await helpers.waitForKey();
                screen.clearAll();
                await helpers.hourPass();
                return;
            }
            screen.footer.writeColoredLn(Color.LIGHT_GRAY,
                "Твой альтруизм навсегда останется в памяти потомков.");
        } else {
            screen.footer.writeColoredLn(Color.WHITE, "\"Зря, ой, зря ...\"");
            screen.footer.writeColoredLn(Color.LIGHT_MAGENTA,
                "Коля достает тормозную жидкость, и вы распиваете еще по стакану.");
            hero.brain--;
            await helpers.waitForKey();
            screen.clearAll();
            return;
        }
    }

    await helpers.waitForKey();
    screen.clearAll();
}

async function talkDiamond({ screen, state, rng, helpers }) {
    const { hero } = state;

    screen.clearAll();
    helpers.showHeaderStats(screen.header);
    screen.main.setColor(Color.YELLOW);
    screen.main.writeln("Wow! Ты только что встретил автора !");
    screen.main.writeln();
    screen.main.write("Diamond:");

    if (!hero.hasMmheroesDisk && state.currentPlace === Place.KOMPY && rng.random(8) === 0) {
        screen.main.writeln("\"Хочешь по-тестить новую версию Heroes of MAT-MEX?\"");
        helpers.showShortTodayTimesheet(screen.sidebar);

        const choice = await screen
            .createMenu(screen.menu)
            .add("ДА, КОНЕЧНО, ОЧЕНЬ ХОЧУ!", "yes")
            .add("Нет, у меня нет на это времени...", "no")
            .run();

        if (choice === "yes") {
            screen.footer.setColor(Color.YELLOW);
            screen.footer.writeln("\"Ну и ладушки! Вот тебе дискетка...\"");
            hero.hasMmheroesDisk = true;
        } else {
            screen.footer.setColor(Color.YELLOW);
            screen.footer.writeln("\"Извини, что побеспокоил.\"");
        }
        await helpers.waitForKey();
        return;
    }

    const phrases = [
        "\"Коля поможет с алгеброй.\"",
        "\"Миша расскажет всем, какой ты хороший.\"",
        "\"Паша - твой староста.\"",
        "\"С DJuGом лучше не сталкиваться.\"",
        "\"RAI не отстанет, лучше решить ему чего-нибудь.\"",
        "\"Коля все время сидит в мавзолее и оттягивается.\"",
        "\"Следи за своим здоровьем!!!\"",
        "\"Если встретишь Сашу - ОБЯЗАТЕЛЬНО заговори с ним.\"",
        "\"Если плохо думается, попробуй поговорить с RAI.\"",
        "\"Идя к Коле, будь уверен, что можешь пить с ним.\"",
        "\"Получая зачет по английскому, будь готов к неожиданностям.\"",
        "\"Иногда разговоры с Сержем приносят ощутимую пользу.\"",
        "\"Эндрю может помочь, но не всегда...\"",
        "\"Кузьменко иногда знает о Климове больше, чем сам Климов.\"",
        "\"Не спеши слать гневные письма о багах:\nзагляни на mmheroes.chat.ru,\nможет быть, все уже в порядке!\"",
        "\"Серж тоже иногда забегает в мавзолей.\"",
        "\"Не переучи топологию, а то Подкорытов-младший не поймет.\"",
        "\"Можешь устроиться в ТЕРКОМ по знакомству.\"",
        "\"Гриша работает ( ;*) ) в ТЕРКОМе.\"",
        "\"В ТЕРКОМЕ можно заработать какие-то деньги.\"",
        "\"Гриша иногда бывает в Мавзолее.\"",
        "\"Не нравится расписание? Подумай о чем-нибудь парадоксальном.\"",
        "\"NiL дает деньги за помощь, но...\"",
        "\"Честно, не знаю, когда будет готов порт под Linux...\"",
        "\"Срочно! Нужны новые фишки для \"Зачетной недели\" !\"",
        "\"Пожелания, идеи, bug report'ы шлите на mmheroes@chat.ru !\"",
        "\"Встретишь Костю Буленкова - передай ему большой привет!\"",
        "\"Большое спасибо Ване Павлику за mmheroes.chat.ru !\"",
    ];

    screen.main.writeColoredLn(Color.WHITE, rng.randomPhrase(phrases));

    if (state.currentSubject === SubjectId.NONE && rng.random(2) === 0) {
        screen.main.writeColoredLn(Color.LIGHT_GRAY, "Diamond убегает по своим делам ...");
        state.classmates[ClassmateId.DIAMOND].place = Place.NOWHERE;
        state.classmates[ClassmateId.DIAMOND].currentSubject = SubjectId.NONE;
    }

    await helpers.waitForKey();
}

async function talkRai({ screen, state, rng, helpers }) {
    const { hero } = state;
    const subj = state.currentSubject;

    screen.clearAll();
    helpers.showHeaderStats(screen.header);

    if (subj >= SubjectId.INFA || subj === SubjectId.NONE) {
        screen.main.writeln("RAI не реагирует на твои позывы.");
        await helpers.waitForKey();
        screen.clearAll();
        return;
    }

    screen.main.writeColored(Color.LIGHT_GRAY, "RAI:");
    screen.main.writeColoredLn(Color.WHITE, "\"Ты мне поможешь?\"");
    helpers.showShortTodayTimesheet(screen.sidebar);

    const choice = await screen
        .createMenu(screen.menu)
        .add("\"Да, конечно\"", "yes")
        .add("\"Нет, извини...\"", "no")
        .run();

    if (choice === "yes") {
        if (rng.random(hero.subjects[subj].knowledge) > rng.random(state.subjects[subj].knowledgeDrop)) {
            screen.footer.writeColoredLn(Color.LIGHT_GREEN, "Ты помог RAI.");
            hero.brain++;
        } else {
            screen.footer.writeColoredLn(Color.LIGHT_GRAY, "Ничего не вышло.");
        }
        await helpers.hourPass();
    } else {
        screen.footer.writeColoredLn(Color.LIGHT_MAGENTA, "\"Ах, так! Получай! Получай!\"");
        screen.footer.writeColoredLn(Color.LIGHT_GRAY, "RAI делает тебе больно ...");
        helpers.decreaseHealth(10, "RAI замочил.");
    }

    await helpers.waitForKey();
    screen.clearAll();
}

async function talkMisha({ screen, state, rng, helpers }) {
    const { hero } = state;

    screen.clearAll();
    helpers.showHeaderStats(screen.header);

    if (state.currentPlace !== Place.KOMPY && state.currentSubject !== SubjectId.NONE) {
        screen.main.writeColored(Color.LIGHT_GRAY, "Миша : ");
        screen.main.writeColoredLn(Color.WHITE, "\"Слушай, хватит мучаться! Прервись!");
        screen.main.writeColoredLn(Color.WHITE, "Давай в клоподавку сыграем!\"");

        const choice = await screen
            .createMenu(screen.menu)
            .add("\"Давай!\"", "yes")
            .add("\"Нет, не буду я в клоподавку ...\"", "no")
            .run();

        if (choice === "yes") {
            screen.footer.writeColoredLn(Color.LIGHT_GREEN, "Ты сыграл с Мишей партию в клоподавку.");
            hero.charizma++;
            await helpers.waitForKey();
            screen.clearAll();
            await helpers.hourPass();
        } else {
            screen.footer.writeColoredLn(Color.WHITE, "\"Зря, очень зря!\"");
            hero.charizma -= rng.random(2);
            await helpers.waitForKey();
            screen.clearAll();
        }
        return;
    }

    if (
        state.currentPlace === Place.PUNK &&
        state.currentSubject === SubjectId.NONE &&
        hero.isWorkingInTerkom &&
        hero.charizma > rng.random(8)
    ) {
        screen.main.writeColored(Color.LIGHT_GRAY, "Миша : ");
        screen.main.writeColoredLn(Color.WHITE, "\"Слушай, а ведь в ТЕРКОМе есть столик для тенниса. Сыграем?\"");

        const choice = await screen
            .createMenu(screen.menu)
            .add("\"Обязательно!\"", "yes")
            .add("\"Извини, потом.\"", "no")
            .run();

        if (choice === "yes") {
            screen.footer.writeColoredLn(Color.LIGHT_GREEN, "Ты сыграл с Мишей в теннис.");
            hero.charizma++;

            if (hero.charizma < rng.random(10)) {
                helpers.decreaseHealth(rng.random(3) + 3, "Загонял тебя Миша.");
            } else {
                await helpers.waitForKey();
                screen.clearAll();
                await helpers.hourPass();
            }
        } else {
            screen.footer.writeColoredLn(Color.WHITE, "\"Ничего, я на тебя не в обиде.\"");
            await helpers.waitForKey();
            screen.clearAll();
        }
        return;
    }

    const tips = [
        "\"Эх, жаль, негде сыграть в клоподавку!\"",
        "\"Всегда следи за здоровьем!\"",
        "\"Мозги влияют на подготовку и сдачу зачетов.\"",
        "\"Чем больше выносливость, тем меньше здоровья ты тратишь.\"",
        "\"Чем больше твоя харизма, тем лучше у тебя отношения с людьми.\"",
        "\"Важность конкретного качества сильно зависит от стиля игры.\"",
        "\"Харизма помогает получить что угодно от кого угодно.\"",
        "\"Чем больше харизма, тем чаще к тебе пристают.\"",
        "\"Чем меньше выносливость, тем больнее учиться.\"",
        "\"Чем больше мозги, тем легче готовиться.\"",
        "\"Сидение в Inet'e иногда развивает мозги.\"",
        "\"Если тебе надоело умирать - попробуй другую стратегию.\"",
        "\"Хочешь халявы - набирай харизму.\"",
        "\"Хочешь добиться всего сам - развивай мозги.\"",
        "\"В \"Мавзолее\" важно знать меру...\"",
        "\"От раздвоения личности спасают харизма и выносливость.\"",
        "\"От любого общения с NiL ты тупеешь!\"",
        "\"Гриша может помочь с трудоустройством.\"",
        "\"Перемещения студентов предсказуемы.\"",
    ];

    screen.main.writeColored(Color.LIGHT_GRAY, "Миша:");
    screen.main.writeColoredLn(Color.WHITE, rng.randomPhrase(tips));
    await helpers.waitForKey();
    screen.clearAll();
}

async function talkSerg({ screen, state, rng, helpers }) {
    const { hero } = state;

    screen.clearAll();
    helpers.showHeaderStats(screen.header);
    screen.main.writeColored(Color.LIGHT_GRAY, "Серж: ");

    if (rng.random(hero.charizma) > rng.random(3) + 2 && hero.charizma * 2 + 20 > hero.health) {
        screen.main.writeColoredLn(Color.WHITE, "\"На, глотни кефирчику.\"");
        hero.health += hero.charizma + rng.random(hero.charizma);

        if (state.currentSubject !== SubjectId.NONE && hero.subjects[state.currentSubject].knowledge > 3) {
            hero.subjects[state.currentSubject].knowledge -= rng.random(3);
        }
    } else if (rng.random(hero.charizma) > rng.random(6) + 2 && hero.subjects[SubjectId.FIZRA].knowledge < 10) {
        screen.main.writeColoredLn(Color.WHITE, "\"Я знаю, где срезать в парке на физ-ре!\"");
        hero.subjects[SubjectId.FIZRA].knowledge += 30;
    } else {
        const phrases = [
            "\"Помнится, когда-то была еще графическая версия mmHeroes...\"",
            "\"Я был бета-тестером первой версии mmHeroes (тогда еще CRWMM19)!\"",
            "\"Как здорово, что Diamond написал новую версию!\"",
            "\"Ты уже получил деньги у Паши?\"",
            "\"Попробуй для начала легкие зачеты.\"",
            "\"Ты еще не получил зачет по английскому?\"",
            "\"Хочешь отдыхать, где угодно? Заимей деньги!\"",
            "\"Не в деньгах счастье. Но они действуют успокаивающе.\"",
            "\"На Всемирнове всегда толпа народу.\"",
            "\"Влащенко - дама весьма оригинальная.\"",
            "\"Интересно, когда будет готова следующая версия?\"",
            "\"Здоровье в кафе повышается в зависимости от наличия денег.\"",
            "\"Если бы я знал адрес хорошего proxy...\"",
            "\"STAR временно накрылся. Хорошо бы узнать адрес другого proxy...\"",
            "\"Я подозреваю, что Гриша знает адресок теркомовского proxy.\"",
            "\"А Diamond все свободное время дописывает свою игрушку!\"",
            "\"В следующем семестре информатику будет вести Терехов-младший.\"",
            "\"Diamond хочет переписать это все на Java.\"",
            "\"Миша проконсультирует тебя о стратегии.\"",
            "\"Поговори с Diamond'ом, он много ценного скажет.\"",
            "\"Борись до конца!\"",
            "\"У Дубцова иногда бывает халява.\"",
        ];
        screen.main.writeColoredLn(Color.WHITE, rng.randomPhrase(phrases));
    }

    if (hero.charizma < rng.random(9)) {
        screen.main.writeColoredLn(Color.LIGHT_GRAY, "Серж уходит куда-то по своим делам ...");
        const serg = state.classmates[ClassmateId.SERZG];
        serg.currentSubject = SubjectId.NONE;
        serg.place = serg.place === Place.MAVZOLEY ? Place.NOWHERE : Place.MAVZOLEY;
    }

    await helpers.waitForKey();
    screen.clearAll();
}

async function talkPasha({ screen, state, rng, helpers }) {
    const { hero } = state;

    screen.clearAll();
    helpers.showHeaderStats(screen.header);

    if (!hero.gotStipend) {
        hero.gotStipend = true;
        writeHighlightedNum(screen.main, Color.LIGHT_GRAY,
            "Паша вручает тебе твою стипуху за май: ", Color.WHITE, 50, " руб.");
        screen.main.writeln();
        hero.money += 50;
    } else {
        screen.main.writeColoredLn(Color.LIGHT_GREEN, "Паша воодушевляет тебя на великие дела.");
        screen.main.writeColoredLn(Color.LIGHT_RED, "Вместе с этим он немного достает тебя.");
        hero.stamina++;

        for (let subj = 0; subj <= 5; subj++) {
            if (hero.subjects[subj].knowledge > 3) {
                hero.subjects[subj].knowledge -= rng.random(3);
            }
        }
    }

    await helpers.waitForKey();
    screen.clearAll();
}

async function talkSasha({ screen, state, rng, helpers }) {
    screen.clearAll();
    helpers.showHeaderStats(screen.header);
    screen.main.setColor(Color.YELLOW);
    screen.main.writeln("Ты встретил Сашу! Говорят, у него классные конспекты ...");
    screen.main.writeln("Чего тебе надо от Саши?");

    const synMenu = screen.createMenu(screen.menu);
    for (let subj = 0; subj <= 2; subj++) {
        if (!state.synopsis[subj].heroHas) {
            synMenu.add(state.subjects[subj].title, subj);
        }
    }
    synMenu.add("Ничего не надо", -1);

    const chosen = await synMenu.run();

    if (chosen === -1) {
        screen.footer.writeln("Как знаешь...");
    } else if (state.hero.charizma > rng.random(18) && state.synopsis[chosen].sashaHas) {
        screen.footer.writeColored(Color.LIGHT_GRAY, "Саша:");
        screen.footer.writeColoredLn(Color.WHITE, "\"Да, у меня с собой этот конспект ...\"");
        state.synopsis[chosen].heroHas = true;
    } else {
        screen.footer.writeColored(Color.LIGHT_GRAY, "Саша:");
        screen.footer.writeColoredLn(Color.WHITE, "\"Ох, извини, кто-то другой уже позаимствовал ...\"");
        state.synopsis[chosen].sashaHas = false;
    }

    await helpers.waitForKey();
    screen.clearAll();
}

async function talkNil({ screen, state, rng, helpers }) {
    const { hero } = state;
    const subj = state.currentSubject;

    screen.clearAll();
    helpers.showHeaderStats(screen.header);

    if (subj === SubjectId.NONE) {
        screen.main.writeColoredLn(Color.LIGHT_GRAY, "Ты заводишь с NiL светскую беседу.");
        screen.main.writeColoredLn(Color.LIGHT_MAGENTA, "Тебе поплохело.");
        helpers.decreaseHealth(10, "Общение с NiL оказалось выше человеческих сил.");
    } else {
        screen.main.setColor(Color.LIGHT_CYAN);
        screen.main.writeln("\"Маладой чилавек, вы мне не паможите решить задачу?");
        screen.main.writeln("А то я сигодня ни в зуб нагой ...\"");

        const choice = await screen
            .createMenu(screen.menu)
            .add("\"Да, конечно\"", "yes")
            .add("\"Извини, в другой раз\"", "no")
            .run();

        if (choice === "yes") {
            const spec = state.subjects[subj];
            const heroSubj = hero.subjects[subj];

            if (heroSubj.knowledge > spec.knowledgeDrop) {
                screen.footer.setColor(Color.YELLOW);
                screen.footer.write("\"Ой, спасибо! Вот вам ");
                screen.footer.write(heroSubj.knowledge);
                screen.footer.writeln(" руб. за это...\"");

                hero.money += heroSubj.knowledge;
                heroSubj.knowledge -= spec.difficulty + rng.random(spec.healthDrop);

                helpers.decreaseHealth(spec.healthDrop, "Альтруизм не довел до добра.");
                await helpers.hourPass();
            } else {
                screen.footer.writeColoredLn(Color.LIGHT_MAGENTA, "У тебя ничего не вышло.");
                helpers.decreaseHealth(spec.healthDrop, "Альтруизм не довел до добра.");
                await helpers.hourPass();
            }
        } else {
            hero.brain -= rng.random(2);
            hero.charizma -= rng.random(2);
            hero.stamina -= rng.random(2);
        }
    }

    await helpers.waitForKey();
    screen.clearAll();
}

async function talkKuzmenko({ screen, state, rng, helpers }) {
    screen.clearAll();
    helpers.showHeaderStats(screen.header);

    let scheduledDay = 0;
    let wasScheduled = false;

    if (state.klimovTimesheetModified < 2) {
        const tomorrow = state.dayOfWeek + 1;
        for (let day = 5; day >= tomorrow; day--) {
            if (state.hero.charizma > rng.random(18) && state.timesheet[day][SubjectId.INFA].where === Place.NOWHERE) {
                wasScheduled = true;
                scheduledDay = day;
                const ts = state.timesheet[day][SubjectId.INFA];
                ts.where = Place.KOMPY;
                ts.from = rng.random(5) + 10;
                ts.to = ts.from + 1 + rng.random(2);
                break;
            }
        }
    }

    if (wasScheduled) {
        state.klimovTimesheetModified++;
        const ts = state.timesheet[scheduledDay][SubjectId.INFA];
        screen.main.writeColored(Color.LIGHT_GRAY, "Кузьменко:");
        screen.main.writeColoredLn(Color.WHITE, "\"Вы знаете, Климова можно найти в компьютерном классе");
        screen.main.writeColoredLn(Color.WHITE, `${scheduledDay + 22}-го мая с ${ts.from} по ${ts.to}ч.."`);
    } else {
        const speeches = [
            "\"... отформатировать дискету так, чтобы 1ый сектор был 5ым ...\"",
            "\"А Вы нигде не видели литературы по фильтрам в Windows?\"",
            "\"... написать визуализацию байта на ассемблере за 11 байт ...\"",
            "\"У вас Олег Плисс ведет какие-нибудь занятия?\"",
            "\"Bill Gates = must die = кабысдох (рус.).\"",
            "\"Вы читали журнал \"Монитор\"? Хотя вряд ли...\"",
            "\"Я слышал, что mmHeroes написана на BP 7.0.\"",
            "\"Записывайтесь на мой семинар по языку Си!\"",
            "\"На третьем курсе я буду вести у вас спецвычпрактикум.\"",
            "\"Интересно, когда они снова наладят STAR?\"",
            "\"Получите себе ящик rambler'e или на mail.ru !\"",
            "\"А разве Терехов-старший ничего не рассказывает про IBM PC?\"",
        ];
        screen.main.writeColored(Color.LIGHT_GRAY, "Кузьменко:");
        screen.main.writeColoredLn(Color.WHITE, rng.randomPhrase(speeches));
    }

    await helpers.waitForKey();
    screen.clearAll();
}

async function talkDjug({ screen, state, rng, helpers }) {
    screen.clearAll();
    helpers.showHeaderStats(screen.header);

    screen.main.writeColoredLn(Color.LIGHT_GRAY, "DJuG:");
    screen.main.writeColoredLn(Color.WHITE, "\"У Вас какой-то школьный метод решения задач...\"");

    if (state.hero.subjects[SubjectId.GIT].knowledge > 5) {
        state.hero.subjects[SubjectId.GIT].knowledge -= rng.random(5);
    }

    helpers.decreaseHealth(15, "Не общайся с тормозами!");
    await helpers.waitForKey();
    screen.clearAll();
}

function writeAndrewSpeech({ screen, state, rng, helpers }, subjectId) {
    const { hero } = state;

    screen.main.writeColored(Color.LIGHT_GRAY, "Эндрю: ");
    screen.main.setColor(Color.WHITE);

    if (rng.random(3) > 0) {
        const phrases = [
            "\"Скажи Diamond'у, что маловато описалова!\"",
            "\"А еще Diamond думал переписать это на JavaScript.\"",
            "\"А я знаю выигрышную стратегию! Если только не замочат...\"",
            "\"Вообще-то, все это происходит в мае 1998 г.\"",
            "\"Я видел надпись на парте: ЗАКОН ВСЕМИРНОВА ТЯГОТЕНИЯ\"",
            "\"Загляни на mmheroes.chat.ru!\"",
            "\"Только не предлагай Diamond'у переписать все на Прологе!\"",
            "\"Ну когда же будет порт под Linux?\"",
            "\"VMWARE - SUXX... Но под ним идут Heroes of Mat & Mech!\"",
            "\"Похоже, что моя стратегия обламывается...\"",
            "\"Ух ты! Гамма 3.14 - в этом что-то есть.\"",
            "\"Может быть, Diamond'а просто заклинило на многоточиях?\"",
            "\"Говорят, можно зарабатывать деньги, почти ничего не делая.\"",
            "\"Вот, иногда мне приходится тяжко - когда пристают всякие...\"",
            "\"Хорошо ли, что многие реплики персонажей посвящены самой игре?\"",
            "\"Помогите мне! Хочу в Inet!\"",
            "\"А что? А ничего.\"",
            "\"Если оно цвета бордо - значит, оно тебе снится.\"",
            "\"Всех с ДНЕМ МАТ-МЕХА!\"",
            "\"Придумай свою фразу для персонажа!\"",
            "\"120К исходников - вот что такое mmHeroes!\"",
            "\"120К весьма кривых исходников - вот что такое mmHeroes!\"",
        ];
        screen.main.writeln(rng.randomPhrase(phrases));
    } else {
        const targetSubj = subjectId === SubjectId.NONE
            ? helpers.randomFromTo(SubjectId.ALGEBRA, SubjectId.FIZRA)
            : subjectId;

        const spec = state.subjects[targetSubj];
        const heroSubj = hero.subjects[targetSubj];

        let est = heroSubj.knowledge - spec.knowledgeDrop + rng.random(hero.brain);
        if (hero.health <= 5) {
            est -= rng.random(5 - hero.health);
        }

        est = est > 0 ? Math.round(Math.sqrt(est) / spec.difficulty) : 0;
        if (heroSubj.tasksDone + est > spec.tasks) {
            est = spec.tasks - heroSubj.tasksDone;
        }

        screen.main.write(`"Я подозреваю, что ${spec.professor.name}`);
        if (est === 0) {
            screen.main.writeln(" ничего тебе не засчитает.\"");
        } else {
            screen.main.writeln(` зачтет тебе за 1 заход ${est}${formatTaskWord(est)}."`);
        }
    }

    screen.main.setColor(Color.LIGHT_GRAY);
}

async function talkAndrew(ctx) {
    const { screen, state, rng, helpers } = ctx;
    const { hero } = state;

    screen.clearAll();
    helpers.showHeaderStats(screen.header);

    if (state.currentSubject === SubjectId.NONE) {
        writeAndrewSpeech(ctx, state.currentSubject);
    } else {
        screen.main.writeln("Обратиться к Эндрю за помощью?");

        const choice = await screen
            .createMenu(screen.menu)
            .add("Да, чем я хуже других?", "help")
            .add("Нет, я уж как-нибудь сам...", "chat")
            .run();

        if (choice === "help") {
            if (rng.random(14) < hero.charizma) {
                screen.footer.writeln("Эндрю вглядывается в твои задачки,");
                screen.footer.writeln("и начинает думать очень громко...");
                screen.footer.writeln("Пока Эндрю так напрягается, ты не можешь ни на чем сосредоточиться!");

                const spec = state.subjects[state.currentSubject];
                const heroSubj = hero.subjects[state.currentSubject];
                const toSolve = spec.tasks - heroSubj.tasksDone;

                let tasksSolved = Math.floor(Math.sqrt(rng.random(toSolve)));
                if (tasksSolved > 2) {
                    tasksSolved = 0;
                }

                hero.stamina -= rng.random(2);

                if (tasksSolved === 0) {
                    screen.footer.writeln("У Эндрю ничего не вышло...");
                } else {
                    screen.footer.writeColored(Color.LIGHT_GRAY, "Эндрю решил тебе ");
                    screen.footer.writeColored(Color.WHITE, tasksSolved);
                    screen.footer.writeColoredLn(Color.LIGHT_GRAY, `${formatTaskWord(tasksSolved)}!`);

                    heroSubj.tasksDone += tasksSolved;
                    if (heroSubj.tasksDone >= spec.tasks) {
                        screen.footer.writeln("Надо будет подойти с зачеткой!");
                    }
                }

                await helpers.hourPass();
            } else {
                screen.footer.writeColoredLn(Color.LIGHT_RED, "Эндрю тебя игнорирует!");
                helpers.decreaseHealth(rng.random(5) + 2, "Эндрю тоже умеет отбиваться от разных нехороших людей.");
            }
        } else {
            writeAndrewSpeech(ctx, state.currentSubject);
        }
    }

    await helpers.waitForKey();
    screen.clearAll();
}

async function talkGrisha({ screen, state, rng, helpers }) {
    const { hero } = state;

    screen.clearAll();
    helpers.showHeaderStats(screen.header);

    if (!hero.isWorkingInTerkom && hero.charizma > rng.random(20)) {
        screen.main.setColor(Color.YELLOW);
        screen.main.writeln("\"А ты не хочешь устроиться в ТЕРКОМ? Может, кое-чего подзаработаешь...\"");

        const choice = await screen
            .createMenu(screen.menu)
            .add("Да, мне бы не помешало.", "yes")
            .add("Нет, я лучше поучусь уще чуток.", "no")
            .run();

        if (choice === "yes") {
            hero.isWorkingInTerkom = true;
            screen.footer.setColor(Color.YELLOW);
            screen.footer.writeln("\"Поздравляю, теперь ты можешь идти в \"контору\"!\"");
        } else {
            screen.footer.setColor(Color.YELLOW);
            screen.footer.writeln("\"Как хочешь. Только смотри, не заучись там ...\"");
        }
    } else if (hero.charizma > rng.random(20) && !hero.hasInet) {
        screen.main.setColor(Color.YELLOW);
        screen.main.writeln("\"Кстати, я тут знаю один качественно работающий прокси-сервер...\"");
        screen.main.writeln();
        screen.main.writeColoredLn(Color.LIGHT_GRAY, "Ты записываешь адрес. Вдруг пригодится?");
        hero.hasInet = true;
    } else {
        const phrases = [
            "\"Хочу халявы!\"",
            "\"Прийди же, о халява!\"",
            "\"Халява есть - ее не может не быть.\"",
            "\"Давай организуем клуб любетелей халявы!\"",
            "\"Чтобы получить диплом, учиться совершенно необязательно!\"",
            "\"Ну вот, ты готовился... Помогло это тебе?\"",
            "\"На третьем курсе на лекции уже никто не ходит. Почти никто.\"",
            "\"Вот, бери пример с Коли.\"",
            "\"Ненавижу Льва Толстого! Вчера \"Войну и мир\" <йк> ксерил...\"",
            "\"А в ПОМИ лучше вообще не ездить!\"",
            "\"Имена главных халявчиков и алкоголиков висят на баобабе.\"",
            "\"Правильно, лучше посидим здесь и оттянемся!\"",
            "\"Конспектировать ничего не надо. В мире есть ксероксы!\"",
            "\"А с четвертого курса вылететь уже почти невозможно.\"",
            "\"Вот у механиков - у них халява!\"",
        ];

        screen.main.writeColored(Color.LIGHT_GRAY, "Гриша:");
        screen.main.writeColoredLn(Color.YELLOW, rng.randomPhrase(phrases));
        screen.main.writeln();

        screen.main.setColor(Color.LIGHT_GRAY);
        if (rng.random(3) > 0) {
            screen.main.writeln("И еще по пиву...");
            hero.brain -= rng.random(2);
            helpers.checkBrainDead("Губит людей не пиво, а избыток пива.");
            hero.charizma += rng.random(2);
        }

        if (rng.random(3) === 0) {
            screen.main.writeln("И еще один час прошел в бесплодных разговорах...");
            await helpers.hourPass();
        }
    }

    await helpers.waitForKey();
    screen.clearAll();
}

const CLASSMATE_HANDLERS = [
    talkKolya,
    talkPasha,
    talkDiamond,
    talkRai,
    talkMisha,
    talkSerg,
    talkSasha,
    talkNil,
    talkKuzmenko,
    talkDjug,
    talkAndrew,
    talkGrisha,
];

export async function talkToClassmate(ctx, classmateId) {
    const handler = CLASSMATE_HANDLERS[classmateId];
    if (handler) {
        await handler(ctx);
    }
}
