import { Color, SubjectId } from "../constants.js";

async function showIntroAlgebra({ screen, rng }) {
    screen.clearAll();
    screen.full.setColor(Color.LIGHT_GREEN);

    const lines = rng.random(3) > 0
        ? [
            "Болшая, рассчитанная на поток аудитория кажется забитой народом.",
            "Здесь присутствуют не только твои одногруппники,",
            "но и какие-то не очень знакомые тебе люди",
            "(кажется, прикладники со второго курса).",
            "За столом около доски сидит М. А. Всемирнов",
            "и принимает зачет у студентов.",
            "Ты решаешь не терять времени даром и присоединиться к остальным.",
        ]
        : [
            "Ты заходишь в небольшую аудиторию, забитую народом.",
            "Около доски сидит весьма своеобразный преподаватель.",
            "Сие своебразие проявляется, в первую очередь, значком",
            "с надписью: \"НЕ СТРЕЛЯЕЙТЕ В ПРЕПОДА - ОБУЧАЕТ КАК УМЕЕТ\".",
            "\"А вы к кому? Максим Александрович в аудитории напротив!\"",
            "Похоже, ты не туда попал. Ты извиняешься и идешь к Всемирнову.",
        ];

    lines.forEach((line) => screen.full.writeln(line));
    screen.full.writeln("...");
    await screen.readKey();
    screen.clearAll();
}

async function showIntroMatan({ screen }) {
    screen.clearAll();
    screen.full.setColor(Color.LIGHT_CYAN);

    [
        "В обычной \"групповой\" аудитории сидят около 15 человек.",
        "В центре их внимания находится Е.С. Дубцов,",
        "принимающий зачет по матанализу.",
        "Ты получаешь задание и садишься за свободную парту.",
        "...",
    ].forEach((line) => screen.full.writeln(line));

    await screen.readKey();
    screen.clearAll();
}

async function showIntroGit({ screen, state }) {
    screen.clearAll();
    screen.full.setColor(Color.LIGHT_BLUE);

    [
        "Небольшая, полупустая аудитория.",
        "И доска, и стены, и, похоже, даже пол",
        "исписаны различными геометрическими утверждениями.",
        "В центре всего этого хаоса находится",
        "(или, скорее, постоянно перемещается)",
        "Подкорытов-младший.",
        "Ты радуешься, что смог застать его на факультете!",
        "...",
    ].forEach((line) => screen.full.writeln(line));

    state.hero.health += 5;
    await screen.readKey();
    screen.clearAll();
}

async function showIntroEnglish({ screen }) {
    screen.clearAll();
    screen.full.setColor(Color.YELLOW);

    [
        "На третьем этаже учебного корпуса Мат-Меха",
        "в одной из аудиторий, закрепленных за кафедрой иностранных языков,",
        "расположилась Н.П. Влащенко.",
        "Стены кабинета выглядят как-то странно.",
        "Рядом с небольшой доской висит изображение Эйфелевой башни,",
        "чуть дальше - странное изображение,",
        "обладающее непостижимым метафизическим смыслом.",
        "Похоже, сейчас ты будешь сдавать зачет по английскому.",
        "...",
    ].forEach((line) => screen.full.writeln(line));

    await screen.readKey();
    screen.clearAll();
}

async function showIntroFizraLecture({ screen, state, rng, helpers }) {
    const topics = [
        "для народного хозяйства.",
        "для личной жизни.",
        "для научной работы.",
        "для коммунистического строительства.",
        "для учебы и досуга.",
        "для спасения от контроллеров.",
    ];

    screen.full.writeln("Альбинский проводит лекцию о пользе бега");
    screen.full.writeln(rng.randomPhrase(topics));
    state.timesheet[state.dayOfWeek][SubjectId.FIZRA].to++;
    screen.full.writeln();
    screen.full.writeln("Похоже, он, как всегда, немного увлекся.");
    screen.full.writeln("Немного в нашем случае - 1 час.");
    screen.full.writeln();

    await helpers.hourPass();
}

async function showIntroFizra(ctx) {
    const { screen, rng } = ctx;
    screen.clearAll();
    screen.full.setColor(Color.WHITE);

    if (rng.random(3) === 0) {
        await showIntroFizraLecture(ctx);
    }

    [
        "Альбинский просит тебя замерить пульс.",
        "Назвав первое пришедшее в замученную математикой голову число,",
        "ты отправляешься мотать круги в парке,",
        "в котором, вообще-то, \"запрещены спортивные мероприятия\".",
        "...",
    ].forEach((line) => screen.full.writeln(line));

    await screen.readKey();
    screen.clearAll();
}

const INTRO_HANDLERS = {
    [SubjectId.ALGEBRA]: showIntroAlgebra,
    [SubjectId.MATAN]: showIntroMatan,
    [SubjectId.GIT]: showIntroGit,
    [SubjectId.ENGLISH]: showIntroEnglish,
    [SubjectId.FIZRA]: showIntroFizra,
};

export async function showExamIntro(ctx, subjectId) {
    const handler = INTRO_HANDLERS[subjectId];
    if (handler) {
        await handler(ctx);
    }
}
