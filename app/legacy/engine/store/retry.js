// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: engine/store/retry.js
const FIRST = [5000, 10000, 20000, 40000];
const SLOW = 5 * 60 * 1000;
export const retryMs = (n) => { var _a; return (_a = FIRST[n - 1]) !== null && _a !== void 0 ? _a : SLOW; };
export function makeRetry({ run, setTimer, clearTimer }) {
    let fails = 0, awake = true, off = false;
    let timer = null;
    const drop = () => {
        if (timer != null)
            clearTimer(timer);
        timer = null;
    };
    return {
        fail() {
            fails++;
            drop();
            if (!awake || off)
                return;
            timer = setTimer(() => {
                timer = null;
                run();
            }, retryMs(fails));
        },
        ok() {
            fails = 0;
            drop();
        },
        rest() {
            awake = false;
            drop();
        },
        wake() {
            awake = true;
            fails = 0;
            drop();
        },
        stop() {
            off = true;
            drop();
        },
    };
}
