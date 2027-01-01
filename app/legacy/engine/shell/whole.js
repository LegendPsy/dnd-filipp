// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: engine/shell/whole.js
const PAUSES = [1000, 3000, 6000];
const wait = (ms) => new Promise((ok) => setTimeout(ok, ms));
export async function wholeApp() {
    var _a;
    const sw = navigator.serviceWorker;
    if (!sw || (globalThis).APP_LOAD_LATER)
        return;
    const screen = (globalThis).appLoading;
    try {
        const own = await sw.getRegistration('./');
        if (own === null || own === void 0 ? void 0 : own.active)
            return;
        const step = screen === null || screen === void 0 ? void 0 : screen.step('Скачиваю приложение', { whole: true });
        let load = { have: 0, all: 0 };
        const hear = (e) => { var _a; if (!((_a = e.data) === null || _a === void 0 ? void 0 : _a.load))
            return; load = e.data.load; if (load.all)
            step === null || step === void 0 ? void 0 : step.set(load.have / load.all * .99); };
        const stuck = () => load.end === 'bad' || load.end === 'full';
        sw.addEventListener('message', hear);
        (_a = sw.startMessages) === null || _a === void 0 ? void 0 : _a.call(sw);
        try {
            for (let n = 0, best = -1;; n++) {
                if (stuck())
                    return;
                load = { have: load.have, all: load.all };
                if (await install())
                    return;
                for (let i = 0; i < 30 && !load.end; i++)
                    await wait(50);
                if (stuck() || !load.have)
                    return;
                if (n < PAUSES.length) {
                    await wait(PAUSES[n]);
                    continue;
                }
                if (load.have <= best)
                    return;
                best = load.have;
                await new Promise((go) => { if (!step) {
                    go(0);
                    return;
                } addEventListener('online', go, { once: true }); step.halt('Связь оборвалась. Всё, что скачалось, сохранено.', 'Продолжить', go); });
                step === null || step === void 0 ? void 0 : step.resume();
            }
        }
        finally {
            sw.removeEventListener('message', hear);
            step === null || step === void 0 ? void 0 : step.done();
        }
    }
    catch (err) {
        console.warn('Приложение не скачалось заранее, открываю так:', err);
    }
}
async function install() {
    const reg = await navigator.serviceWorker.register('./sw.js', { scope: './', updateViaCache: 'none' }).catch((e) => { if (e instanceof TypeError)
        return null; throw e; });
    const w = reg && (reg.installing || reg.waiting || reg.active);
    if (!w)
        return false;
    const ok = await new Promise((done) => {
        const look = () => { if (w.state === 'activated')
            done(true);
        else if (w.state === 'redundant')
            done(false); };
        w.addEventListener('statechange', look);
        look();
    });
    if (ok && !navigator.serviceWorker.controller)
        await Promise.race([new Promise((go) => navigator.serviceWorker.addEventListener('controllerchange', go, { once: true })), wait(1500)]);
    return ok;
}
