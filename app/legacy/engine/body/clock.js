// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: engine/body/clock.js
export function realClock() {
    return {
        virtual: false,
        now: () => performance.now(),
        frame: (cb) => requestAnimationFrame(cb),
        cancel: (id) => cancelAnimationFrame(id),
    };
}
export function virtualClock(opts = {}) {
    var _a, _b;
    const frameMs = (_a = opts.frameMs) !== null && _a !== void 0 ? _a : 1000 / 60;
    let t = (_b = opts.start) !== null && _b !== void 0 ? _b : 0;
    let nextId = 1;
    let debt = 0;
    let queue = new Map();
    function oneFrame() {
        t += frameMs;
        const run = queue;
        queue = new Map();
        for (const cb of run.values())
            cb(t);
    }
    return {
        virtual: true,
        frameMs,
        now: () => t,
        frame(cb) {
            const id = nextId++;
            queue.set(id, cb);
            return id;
        },
        cancel(id) {
            queue.delete(id);
        },
        advance(ms) {
            debt += ms;
            let n = 0;
            while (debt >= frameMs - 1e-6) {
                debt -= frameMs;
                oneFrame();
                n++;
            }
            return n;
        },
        runUntilIdle(maxMs = 10000) {
            const start = t;
            while (queue.size && t - start < maxMs)
                oneFrame();
            return t - start;
        },
        pending: () => queue.size,
    };
}
