import { Color, GAME_VERSION } from "../constants.js";

export async function showIntroScreen({ screen, helpers }) {
    screen.clearAll();
    screen.full.setColor(Color.DARK_GRAY);
    screen.full.writeln("                                                Нам понятен этот смех");
    screen.full.writeln("                                                Не попавших на Мат-Мех");
    screen.full.writeln("                                                  (надпись на парте)");
    screen.full.writeln();
    screen.full.writeln();
    screen.full.writeln();

    screen.full.setColor(Color.WHITE);
    screen.full.writeln(" H H  EEE  RR    O   EEE  SS       M   M  A   A TTTTT       M   M  EEE  X   X");
    screen.full.writeln(" H H  E    R R  O O  E   S         MM MM  AAAAA   T         MM MM    E   X X");
    screen.full.writeln(" HHH  EE   RR   O O  EE   S    OF  M M M  A   A   T    &&&  M M M   EE    X");
    screen.full.writeln(" H H  E    R R  O O  E     S       M   M   A A    T         M   M    E   X X");
    screen.full.writeln(" H H  EEE  R R   O   EEE SS        M   M    A     T         M   E  EEE  X   X");
    screen.full.writeln();
    screen.full.writeln();

    screen.full.setColor(Color.LIGHT_RED);
    screen.full.writeln("                             ГЕРОИ МАТА И МЕХА ;)");
    screen.full.writeln();
    screen.full.writeln();

    screen.full.setColor(Color.LIGHT_CYAN);
    screen.full.writeln("(P) CrWMM Development Team, 2001.");
    screen.full.write("Версия ");
    screen.full.write(GAME_VERSION);
    screen.full.writeln(".");
    screen.full.writeln("Загляните на нашу страничку: mmheroes.chat.ru !");

    await helpers.waitForKey();
    screen.clearAll();
}

export async function playAlarmAnimation({ screen }) {
    screen.clearAll();
    screen.full.setColor(Color.LIGHT_GREEN);
    screen.full.writeln("ДЗИНЬ!");
    await screen.delay(500);

    screen.full.setColor(Color.YELLOW);
    screen.full.writeln("ДДДЗЗЗЗЗИИИИИИННННННЬ !!!!");
    await screen.delay(700);

    screen.full.setColor(Color.LIGHT_RED);
    screen.full.writeln("ДДДДДДЗЗЗЗЗЗЗЗЗЗЗЗЗИИИИИИИИИИННННННННННННЬ !!!!!!!!!!");
    await screen.delay(1000);
}

export async function showDzinAndTimesheet(ctx) {
    const { screen, helpers } = ctx;
    await playAlarmAnimation(ctx);

    screen.full.setColor(Color.LIGHT_GRAY);
    screen.full.write("Ты просыпаешься от звонка будильника ");
    screen.full.write(22);
    screen.full.writeln("-го мая в 8:00. ");
    screen.full.writeln("Неожиданно ты осознаешь, что началась зачетная неделя,");
    screen.full.writeln("а твоя готовность к этому моменту практически равна нулю.");
    screen.full.writeln("Натягивая на себя скромное одеяние студента,");
    screen.full.writeln("ты всматриваешься в заботливо оставленное соседом на стене");
    screen.full.writeln("расписание: когда и где можно найти искомого препода ?");

    await helpers.waitForKey();
    screen.clearAll();
    helpers.showTimesheet(screen.full);
    await helpers.waitForKey();
    screen.clearAll();
}

export async function promptForNewGame({ screen }) {
    screen.clearAll();
    screen.full.writeln("Хочешь попробовать еще?");
    screen.full.writeln();

    const choice = await screen
        .createMenu(screen.full)
        .add("ДА!!! ДА!!! ДА!!!", true)
        .add("Нет... Нет... Не-э-эт...", false)
        .run(false);

    screen.clearAll();
    return choice;
}

export async function showDisclaimer({ screen, helpers }) {
    screen.clearAll();
    screen.full.setColor(Color.LIGHT_GREEN);
    screen.full.writeln("DISCLAIMER");
    screen.full.writeln();

    screen.full.setColor(Color.LIGHT_BLUE);
    screen.full.writeln("1.) Все персонажи реальны. Эта программа является лишь неким отражением");
    screen.full.writeln("    мнения ее автора об окружающей действительности.");
    screen.full.writeln("    Автор не ставил цели оценить чью-либо линию поведения.");
    screen.full.writeln();
    screen.full.writeln("2.) Почти все события реальны. Естественно, многие из них");
    screen.full.writeln("    представлены в несколько аллегорическом виде.");
    screen.full.writeln();
    screen.full.writeln("3.) Все совпадения с другими реальными зачетными неделями,");
    screen.full.writeln("    проведенными кем-либо в каком-либо ВУЗе, лишь подчеркивают");
    screen.full.writeln("    реалистичность взглядов автора на реальность.");
    screen.full.writeln();
    screen.full.writeln();

    screen.full.setColor(Color.LIGHT_RED);
    screen.full.writeln("*.) Если вы нашли в данной программе ошибку (любую, включая опечатки),");
    screen.full.writeln("    Ваши комментарии будут очень полезны.");
    screen.full.writeln();

    screen.full.setColor(Color.DARK_GRAY);
    screen.full.writeln("Автор не несет ответственность за психическое состояние игрока.");

    await helpers.waitForKey();
    screen.clearAll();
}
