import { Place, SubjectId, Gender, CLASSMATE_NAMES } from "./constants.js";

export function createInitialSubjects() {
    const makeSubject = (
        profName,
        title,
        knowledgeDrop,
        healthDrop,
        tasks,
        difficulty,
        examDays,
        examMinTime,
        examMaxTime,
        examPlaces,
        profSex
    ) => ({
        professor: { name: profName, sex: profSex },
        title,
        knowledgeDrop,
        healthDrop,
        tasks,
        difficulty,
        examDays,
        examMinTime,
        examMaxTime,
        examPlaces,
    });

    return [
        makeSubject("Всемирнов М.А.", "Алгебра и Т.Ч.", 10, 17, 12, 3, 4, 2, 4,
            [Place.PUNK, Place.PUNK, Place.POMI], Gender.MALE),
        makeSubject("Дубцов Е.С.", "Мат. Анализ", 8, 14, 10, 2, 4, 2, 3,
            [Place.PUNK, Place.PUNK, Place.PUNK], Gender.MALE),
        makeSubject("Подкорытов С.С.", "Геометрия и Топология", 4, 8, 3, 3, 2, 1, 3,
            [Place.PUNK, Place.POMI, Place.POMI], Gender.MALE),
        makeSubject("Климов А.А.", "Информатика", 5, 6, 2, 3, 2, 1, 2,
            [Place.KOMPY, Place.KOMPY, Place.KOMPY], Gender.MALE),
        makeSubject("Влащенко Н.П.", "English", 7, 10, 3, 1, 2, 2, 2,
            [Place.PUNK, Place.PUNK, Place.PUNK], Gender.FEMALE),
        makeSubject("Альбинский Е.Г.", "Физ-ра", 7, 20, 1, 1, 2, 1, 1,
            [Place.PUNK, Place.PUNK, Place.PUNK], Gender.MALE),
    ];
}

export function createGameState() {
    const bothersActivities = [0, 0, 0, 4, 2, 0, 0, 6, 0, 0, 0, 0];
    const bothersPenalties = [0, 0, 0, 8, 0, 0, 0, 8, 0, 0, 0, 0];

    return {
        isEnd: false,
        isGodMode: false,
        isGodModeAvailable: false,
        timeOfDay: 8,
        dayOfWeek: 0,
        currentPlace: Place.OBSHAGA,
        currentSubject: SubjectId.NONE,
        lastSubject: SubjectId.NONE,
        deathCause: "",
        terkomHasPlaces: true,
        klimovTimesheetModified: 0,
        topGamers: [],

        subjects: createInitialSubjects(),

        timesheet: Array.from({ length: 6 }, () =>
            Array.from({ length: 6 }, () => ({ from: 0, to: 0, where: Place.NOWHERE }))
        ),

        synopsis: Array.from({ length: 3 }, () => ({
            sashaHas: true,
            heroHas: false,
        })),

        classmates: CLASSMATE_NAMES.map((_, i) => ({
            currentSubject: SubjectId.NONE,
            place: Place.NOWHERE,
            bothersActivity: bothersActivities[i],
            bothersPenalty: bothersPenalties[i],
        })),

        hero: {
            subjects: Array.from({ length: 6 }, () => ({
                knowledge: 0,
                passed: false,
                passDay: -1,
                tasksDone: 0,
            })),
            money: 0,
            garlic: 0,
            hasMmheroesDisk: false,
            hasInet: false,
            isInvited: false,
            inception: 0,
            isWorkingInTerkom: false,
            gotStipend: false,
            hasTicket: 0,
            knowsDjug: false,
            brain: 0,
            stamina: 0,
            charizma: 0,
            health: 0,
            examsLeft: 6,
        },
    };
}
