// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: engine/shell/fresh.js
import { VERSION } from './version.js';
const GAP = 5000;
const STUCK = 90000;
const PAUSES = [1500, 4000, 8000, 15000];
const KEEP_TRYING = 15 * 60000;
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
export async function fetchUpdate(onPart) {
    if (!('serviceWorker' in navigator))
        return 'no-worker';
    const sw = navigator.serviceWorker;
    const reg = await sw.getRegistration('./').catch(() => undefined);
    if (!reg)
        return 'no-worker';
    if (reg.waiting)
        return 'ready';
    let full = false, alive = Date.now();
    const hear = (e) => {
        var _a;
        const load = (_a = e.data) === null || _a === void 0 ? void 0 : _a.load;
        if (!load)
            return;
        alive = Date.now();
        full = load.end === 'full';
        if (load.all)
            onPart === null || onPart === void 0 ? void 0 : onPart(load.have / load.all);
    };
    sw.addEventListener('message', hear);
    let tick = 0;
    try {
        if (!reg.installing)
            await reg.update();
        const w = reg.installing || reg.waiting;
        if (!w)
            return 'none';
        return await new Promise((resolve) => {
            const look = () => {
                if (w.state === 'redundant')
                    setTimeout(() => resolve(full ? 'full' : 'failed'), 500);
                else if (w.state !== 'installing')
                    resolve('ready');
                else if (Date.now() - alive > STUCK)
                    resolve('failed');
            };
            w.addEventListener('statechange', look);
            tick = window.setInterval(look, 1000);
            look();
        });
    }
    catch (_a) {
        return 'failed';
    }
    finally {
        clearInterval(tick);
        sw.removeEventListener('message', hear);
    }
}
function versionOf(w) {
    return new Promise((resolve) => {
        const sw = navigator.serviceWorker;
        const end = (v) => { clearTimeout(timer); sw.removeEventListener('message', on); resolve(v); };
        const timer = setTimeout(() => end(null), 3000);
        function on(e) { if (e.data && 'version' in e.data)
            end(e.data.version); }
        sw.addEventListener('message', on);
        w.postMessage('version');
    });
}
export async function applyNow() {
    if (!('serviceWorker' in navigator))
        return false;
    const reg = await navigator.serviceWorker.getRegistration('./').catch(() => undefined);
    const waiting = reg === null || reg === void 0 ? void 0 : reg.waiting;
    if (waiting) {
        const switched = new Promise((resolve) => {
            navigator.serviceWorker.addEventListener('controllerchange', resolve, { once: true });
            setTimeout(resolve, 3000);
        });
        waiting.postMessage('activate');
        await switched;
    }
    else {
        const on = (reg === null || reg === void 0 ? void 0 : reg.active) && await versionOf(reg.active);
        if (!on || on === VERSION)
            return false;
    }
    safeSession(() => sessionStorage.setItem(RELOAD_FLAG, String(Date.now())));
    location.reload();
    return true;
}
export function busyOnScreen() {
    return !!document.querySelector('.r2-layer.is-open, .drawer-layer:not([hidden]), .lv-layer:not([hidden]), .app-notice:not(.is-off)');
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
        if (busyOnScreen())
            return false;
        return document.visibilityState === 'hidden' || !touched;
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
            const got = await fetchUpdate();
            if (got === 'ready' || got === 'none')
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
        return { state: 'offline', text: 'Нет связи с сервером. Открыта сохранённая версия, проверю снова, когда появится интернет.' };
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
    const t = freshText(VERSION, await checkServer());
    show(t);
    if (t.state !== 'old')
        return;
    const from = Date.now();
    let best = 0;
    for (let n = 0;; n++) {
        const got = await fetchUpdate((part) => {
            best = Math.max(best, part);
            show({ state: 'old', text: `Есть новая версия. Загружаю: ${Math.floor(best * 100)}%` });
        });
        if (got === 'full') {
            show({ state: 'failed', text: 'Для новой версии не хватает места на устройстве. Освободите немного и нажмите на стрелки.' });
            return;
        }
        if (got === 'no-worker') {
            const last = Number(safeSession(() => sessionStorage.getItem(RELOAD_FLAG)) || 0);
            if (Date.now() - last > 30000) {
                safeSession(() => sessionStorage.setItem(RELOAD_FLAG, String(Date.now())));
                location.reload();
                return;
            }
        }
        if (got === 'ready' || got === 'none') {
            show({ state: 'old', text: 'Новая версия скачана. Открываю…' });
            if (await applyNow())
                return;
        }
        if (Date.now() - from > KEEP_TRYING)
            break;
        show({ state: 'old', text: navigator.onLine === false ? 'Нет интернета. Продолжу загрузку, как только он появится.' : 'Есть новая версия. Продолжаю загрузку…' });
        await pause(PAUSES[Math.min(n, PAUSES.length - 1)]);
    }
    show({ state: 'failed', text: 'Новая версия пока не загрузилась. Попробую снова, когда вы вернётесь в приложение.' });
}
function pause(ms) {
    return new Promise((resolve) => {
        const end = () => { clearTimeout(timer); window.removeEventListener('online', end); resolve(); };
        const timer = setTimeout(end, ms);
        window.addEventListener('online', end);
    });
}
function safeSession(fn) {
    try {
        return fn();
    }
    catch (_a) {
        return undefined;
    }
}
