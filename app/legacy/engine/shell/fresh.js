// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: engine/shell/fresh.js
import { VERSION } from './version.js';
const GAP = 5000;
const WAIT_INSTALL = 90000;
const RELOAD_FLAG = 'app-fresh-reloaded';
export async function checkServer() {
    let got = null;
    const ctl = 'serviceWorker' in navigator ? navigator.serviceWorker.controller : null;
    if (ctl) {
        got = await new Promise((resolve) => {
            const timer = setTimeout(() => { navigator.serviceWorker.removeEventListener('message', on); resolve(null); }, 12000);
            function on(e) {
                if (!e.data || !('serverVersion' in e.data))
                    return;
                clearTimeout(timer);
                navigator.serviceWorker.removeEventListener('message', on);
                resolve(e.data.serverVersion);
            }
            navigator.serviceWorker.addEventListener('message', on);
            ctl.postMessage('server-version');
        });
    }
    else {
        if (navigator.onLine === false)
            return null;
        try {
            const res = await fetch('sw.js?fresh=' + Date.now(), { cache: 'no-store' });
            const m = res.ok ? /const VERSION = '([0-9a-f]+)'/.exec(await res.text()) : null;
            got = m ? { version: m[1], at: res.headers.get('last-modified') } : null;
        }
        catch (_a) {
            return null;
        }
    }
    if (!got)
        return null;
    const at = got.at ? new Date(got.at) : null;
    return { version: got.version, at: at && !isNaN(at.getTime()) ? at : null };
}
export async function fetchUpdate() {
    if (!('serviceWorker' in navigator))
        return 'no-worker';
    const reg = await navigator.serviceWorker.getRegistration('./').catch(() => undefined);
    if (!reg)
        return 'no-worker';
    if (reg.waiting)
        return 'ready';
    try {
        await reg.update();
    }
    catch (_a) {
        return 'failed';
    }
    const w = reg.installing || reg.waiting;
    if (!w)
        return 'none';
    if (w === reg.waiting || w.state === 'installed')
        return 'ready';
    return new Promise((resolve) => {
        const timer = setTimeout(() => resolve('failed'), WAIT_INSTALL);
        const done = () => {
            if (w.state === 'installed' || w.state === 'activated' || w.state === 'activating') {
                clearTimeout(timer);
                resolve('ready');
            }
            else if (w.state === 'redundant') {
                clearTimeout(timer);
                resolve('failed');
            }
        };
        w.addEventListener('statechange', done);
        done();
    });
}
export async function applyNow() {
    if (!('serviceWorker' in navigator))
        return false;
    const reg = await navigator.serviceWorker.getRegistration('./').catch(() => undefined);
    const waiting = reg === null || reg === void 0 ? void 0 : reg.waiting;
    if (!waiting)
        return false;
    const switched = new Promise((resolve) => {
        navigator.serviceWorker.addEventListener('controllerchange', resolve, { once: true });
        setTimeout(resolve, 3000);
    });
    waiting.postMessage('activate');
    await switched;
    safeSession(() => sessionStorage.setItem(RELOAD_FLAG, String(Date.now())));
    location.reload();
    return true;
}
export function busyOnScreen() {
    return !!document.querySelector('.tray-layer.is-open, .drawer-layer:not([hidden])');
}
export function watchFresh(opt = {}) {
    if (!('serviceWorker' in navigator))
        return;
    let lastAsk = 0;
    let touched = false;
    let asking = false;
    const mark = () => { touched = true; };
    document.addEventListener('pointerdown', mark, { capture: true, passive: true });
    document.addEventListener('keydown', mark, { capture: true });
    const calm = () => {
        if (opt.make)
            return false;
        if (document.visibilityState === 'hidden')
            return true;
        return !touched && !busyOnScreen();
    };
    const tryApply = async () => {
        if (!calm())
            return;
        const last = Number(safeSession(() => sessionStorage.getItem(RELOAD_FLAG)) || 0);
        if (Date.now() - last < 30000)
            return;
        await applyNow();
    };
    const ask = async () => {
        if (asking || Date.now() - lastAsk < GAP)
            return;
        asking = true;
        lastAsk = Date.now();
        try {
            if ((await fetchUpdate()) === 'ready')
                await tryApply();
        }
        finally {
            asking = false;
        }
    };
    const onShow = () => {
        touched = false;
        ask();
        tryApply();
    };
    document.addEventListener('visibilitychange', () => {
        if (document.visibilityState === 'visible')
            onShow();
        else
            tryApply();
    });
    window.addEventListener('pageshow', (e) => { if (e.persisted)
        onShow(); });
    ask();
}
export function freshText(mine, server) {
    if (!server)
        return { state: 'offline', text: 'Нет связи с сервером. Открыта версия с телефона, проверю снова, когда появится интернет.' };
    if (server.version !== mine)
        return { state: 'old', text: 'Есть новая версия. Загружаю…' };
    return { state: 'fresh', text: 'У вас последняя версия' + (server.at ? ', от ' + when(server.at) : '') + '.' };
}
export function when(d) {
    const months = ['января', 'февраля', 'марта', 'апреля', 'мая', 'июня', 'июля', 'августа', 'сентября', 'октября', 'ноября', 'декабря'];
    const hh = String(d.getHours()).padStart(2, '0');
    const mm = String(d.getMinutes()).padStart(2, '0');
    return `${d.getDate()} ${months[d.getMonth()]}, ${hh}:${mm}`;
}
export async function askFresh(show) {
    show({ state: 'checking', text: 'Проверяю, нет ли новой версии…' });
    const server = await checkServer();
    const t = freshText(VERSION, server);
    show(t);
    if (t.state !== 'old')
        return;
    const got = await fetchUpdate();
    const last = Number(safeSession(() => sessionStorage.getItem(RELOAD_FLAG)) || 0);
    const again = Date.now() - last < 30000;
    if (got === 'no-worker' && !again) {
        safeSession(() => sessionStorage.setItem(RELOAD_FLAG, String(Date.now())));
        location.reload();
        return;
    }
    if (got === 'ready') {
        show({ state: 'old', text: 'Новая версия скачана. Открываю…' });
        if (await applyNow())
            return;
    }
    if (got === 'none') {
        show({ state: 'old', text: 'Новая версия скачана. Открываю…' });
        await new Promise((r) => setTimeout(r, 4000));
    }
    show({ state: 'failed', text: 'Новая версия ещё выкладывается на сервер. Нажмите «Обновить» через минуту.' });
}
function safeSession(fn) {
    try {
        return fn();
    }
    catch (_a) {
        return undefined;
    }
}
