// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: engine/shell/update.js
const RELOAD_FLAG = 'app-sw-reloaded';
export async function applyWaitingUpdate() {
    if (!('serviceWorker' in navigator))
        return false;
    const reg = await navigator.serviceWorker.getRegistration('./');
    const waiting = reg && reg.waiting;
    if (!waiting || !navigator.serviceWorker.controller) {
        safeSession(() => sessionStorage.removeItem(RELOAD_FLAG));
        return false;
    }
    if (safeSession(() => sessionStorage.getItem(RELOAD_FLAG))) {
        safeSession(() => sessionStorage.removeItem(RELOAD_FLAG));
        return false;
    }
    safeSession(() => sessionStorage.setItem(RELOAD_FLAG, '1'));
    const switched = new Promise((resolve) => {
        navigator.serviceWorker.addEventListener('controllerchange', resolve, { once: true });
        setTimeout(resolve, 3000);
    });
    waiting.postMessage('activate');
    await switched;
    location.reload();
    return true;
}
export function registerWorker() {
    if (!('serviceWorker' in navigator))
        return;
    navigator.serviceWorker.addEventListener('message', (e) => { if (e.data === 'reload')
        location.reload(); });
    navigator.serviceWorker
        .register('./sw.js', { scope: './', updateViaCache: 'none' })
        .then((reg) => (reg.active ? reg.update() : undefined))
        .catch((err) => console.warn('Сервис-воркер не зарегистрирован:', err));
}
function safeSession(fn) {
    try {
        return fn();
    }
    catch (_a) {
        return undefined;
    }
}
