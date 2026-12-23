export function createReplayManager(onError = console.error) {
    let state = {
        on: false,
        rnds: [],
        rndsUp: [],
        rndsIndex: 0,
        dialogs: [],
        dialogsIndex: 0,
    };

    const reset = () => {
        state = {
            on: false,
            rnds: [],
            rndsUp: [],
            rndsIndex: 0,
            dialogs: [],
            dialogsIndex: 0,
        };
    };

    const turnOn = () => {
        state.on = true;
        state.rndsIndex = 0;
        state.dialogsIndex = 0;
    };

    const turnOff = () => {
        state.on = false;
        state.rndsIndex = 0;
        state.dialogsIndex = 0;
    };

    const random = (max) => {
        if (state.on) {
            const expectedMax = state.rndsUp[state.rndsIndex];
            const value = state.rnds[state.rndsIndex++];
            if (expectedMax !== max || (max && value >= max) || (!max && value > 0)) {
                onError(`Replay desync: Random(${max}) got ${value} (expected max ${expectedMax})`);
            }
            return value;
        }

        const value = Math.floor(Math.random() * max);
        if ((max && value >= max) || (!max && value > 0)) {
            onError(`Random(${max}) = ${value}`);
        }

        state.rnds.push(value);
        state.rndsUp.push(max);
        return value;
    };

    const randomPhrase = (phrases) => phrases[random(phrases.length)];

    const recordDialog = (choice) => {
        state.dialogs.push(choice);
    };

    const nextDialog = () => {
        if (!state.on) {
            return null;
        }

        const result = state.dialogsIndex < state.dialogs.length
            ? state.dialogs[state.dialogsIndex++]
            : null;

        if (state.dialogsIndex >= state.dialogs.length) {
            turnOff();
        }

        return result;
    };

    return {
        isActive: () => state.on,
        getData: () => state,
        reset,
        turnOn,
        turnOff,
        random,
        randomPhrase,
        recordDialog,
        nextDialog,
    };
}
