import { Color, SubjectId } from "../constants.js";

export async function studySubjects({ screen, state, rng, helpers }) {
    const { hero } = state;

    screen.clearAll();
    helpers.showHeaderStats(screen.header);
    screen.main.setColor(Color.LIGHT_GRAY);
    screen.main.writeln("К чему готовиться?");
    helpers.showShortTodayTimesheet(screen.sidebar);

    const subjMenu = screen.createMenu(screen.menu);
    state.subjects.forEach((subj, idx) => {
        const hasSynopsis = idx <= 2 && state.synopsis[idx].heroHas;
        subjMenu.add(subj.title + (hasSynopsis ? " (к)" : ""), idx);
    });
    subjMenu.add("Ни к чему", -1);

    const subjIdx = await subjMenu.run();
    if (subjIdx === -1) {
        return;
    }

    let useSynopsis = false;
    if (subjIdx <= 2 && state.synopsis[subjIdx].heroHas) {
        useSynopsis = await screen
            .createMenu(screen.footer)
            .add("Воспользуюсь конспектом", true)
            .add("Буду учиться, как умею", false)
            .run();
    }

    const baseStat = subjIdx === SubjectId.FIZRA ? hero.stamina : hero.brain;
    if (baseStat <= 0) {
        return;
    }

    const timeFactor = state.timeOfDay < 19 ? baseStat : Math.floor((baseStat * 2) / 3);
    const knowledgeGain =
        timeFactor -
        rng.random(Math.floor(baseStat / 2)) +
        rng.random(Math.floor(hero.health / 18)) +
        (useSynopsis ? 10 : 0);

    hero.subjects[subjIdx].knowledge += knowledgeGain;

    let healthPenalty = hero.stamina > 0
        ? 10 - rng.random(hero.stamina)
        : rng.random(hero.stamina) + 10;

    if (healthPenalty < 0 || useSynopsis) {
        healthPenalty = 0;
    }
    if (state.timeOfDay > 21 || state.timeOfDay < 4) {
        healthPenalty += 12;
    }

    helpers.decreaseHealth(healthPenalty, "Заучился.");

    if (hero.subjects[subjIdx].knowledge > 45) {
        helpers.decreaseHealth(10, "Зубрежка до добра не доводит!");
    }

    if (!state.isEnd) {
        await helpers.hourPass();
    }
}
