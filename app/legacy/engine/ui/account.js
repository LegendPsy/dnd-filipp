// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: engine/ui/account.js
import { el } from './tabs/parts.js';
import { goldBtn, goldLink, softBtn, riskBtn } from './buttons.js';
import { partHead } from './heads.js';
import { pickRow } from './rows.js';
import { sureAsk } from './ask-box.js';
import { homeSheet } from './home-sheet.js';
import { heroCloud, isSample } from './samples.js';
import { heroLine, mainClass } from './hero-words.js';
import { DOOR_MS, enter, knock, leaveAtDoor, loginUrl, me, openDoor, doorNumber, shutDoor, takeBack, waiting, wentOut } from '../store/account.js';
import { leaveMine, quitMine, syncMine } from '../store/mine.js';
import { endPass, mayPlay, must, pass, passed, reach } from '../store/gate.js';
import { isOwn, listLocal, readLocal } from '../store/local.js';
import { plural } from './words.js';
const KNOCK_MS = 2000;
const AGAIN_MS = 20000;
const FRESH_MS = 5000;
const WHY = {
    net: 'Нет связи с сервером. Нажмите ещё раз, когда появится интернет.',
    cancel: 'Вход не закончен. Нажмите ещё раз, когда захотите.',
    other: 'Этот вход начинали не здесь или слишком давно. Нажмите ещё раз.',
    refused: 'Сервер не принял вход. Подождите минуту и нажмите ещё раз.',
    late: 'Вход в браузере не закончился. Нажмите ещё раз.',
    stopped: 'Не получилось войти? Нажмите ещё раз.',
};
const LET = ['net', 'refused', 'late', 'stopped'];
const NOT_NOW = {
    net: 'Нет связи с сервером, а сначала надо сохранить ваших героев. Попробуйте, когда появится интернет.',
    server: 'Сервер сейчас не ответил. Попробуйте через минуту.',
    sign: 'Вход больше не действует. Войдите ещё раз и попробуйте снова.',
    left: 'Этот аккаунт уже удалён.',
};
const homeUrl = () => location.origin + location.pathname.replace(/index\.html$/, '');
const fromIcon = () => (navigator).standalone === true;
let trouble = null;
let synced = 0;
const mineEnv = (kv) => ({
    kv, cloud: heroCloud(kv), guest: (id) => isSample(id, kv),
    words: (cls) => { const h = { build: { lv: cls.map((c) => ({ cls: c })) } }; return { line: heroLine(h), cls: mainClass(h) }; },
});
export async function cameBack(root, kv) {
    const g = takeBack({ kv }, location.hash);
    if (!g)
        return false;
    history.replaceState(null, '', homeUrl() + (g.to || ''));
    if (g.door) {
        const r = g.ok ? await leaveAtDoor({ kv }, g.door, g) : g;
        doorPage(root, g.door, kv, r.ok ? 'done' : r.why);
        return true;
    }
    const r = g.ok ? await enter({ kv }, g) : g;
    trouble = r.ok ? null : r.why;
    return false;
}
export function doorPage(root, door, kv, st) {
    root.replaceChildren();
    const panel = el('section', 'panel'), col = el('div', 'home'), box = el('section', 'acc');
    panel.dataset.body = 'panel';
    box.dataset.st = st === 'done' ? 'done' : 'door';
    const n = el('b', 'acc-n', String(doorNumber(door)));
    if (st === 'done')
        box.append(el('h1', 'home-title', 'Готово'), n, el('p', 'home-note', 'Вернитесь в приложение: оно войдёт само. На айфоне для этого есть маленькая стрелка «◀» слева вверху.'));
    else {
        const go = goldBtn('Войти через Google', async () => {
            go.disabled = true;
            location.assign(await loginUrl({ kv }, homeUrl(), { door }));
        }, 'acc-go');
        go.dataset.press = '';
        box.append(el('h1', 'home-title', 'Вход в приложение'), n, el('p', 'home-note', 'Такое же число сейчас на экране приложения? Тогда входите. Числа там нет или оно другое, значит, ссылку прислал кто-то чужой: закройте эту страницу.'), go);
        if (st)
            box.append(el('p', 'acc-t is-bad', WHY[st]));
    }
    col.append(box);
    panel.append(col);
    root.append(panel);
}
export function accountPart({ kv, again }) {
    const box = el('section', 'acc'), env = { kv };
    box.setAttribute('aria-live', 'polite');
    let door = null;
    let timer = null;
    let asking = false, offline = false;
    let net = navigator.onLine !== false;
    const put = (st, ...kids) => {
        box.dataset.st = st;
        box.replaceChildren(...kids);
    };
    const say = (t, bad = false) => el('p', 'acc-t' + (bad ? ' is-bad' : ''), t);
    const loginBtn = (label) => {
        if (fromIcon() && door) {
            const a = goldLink(label, 'x-safari-' + homeUrl() + '?door=' + door.door, 'acc-go');
            a.dataset.press = '';
            a.addEventListener('click', (e) => {
                if (!net || !navigator.onLine) {
                    e.preventDefault();
                    noNet();
                    return;
                }
                trouble = null;
                wentOut(env);
                setTimeout(draw, 300);
            });
            return a;
        }
        const b = goldBtn(label, async () => {
            b.disabled = true;
            net = await reach();
            if (!box.isConnected)
                return;
            if (!net) {
                noNet();
                return;
            }
            trouble = null;
            location.assign(await loginUrl(env, homeUrl(), { to: location.search }));
        }, 'acc-go');
        b.dataset.press = '';
        b.disabled = fromIcon();
        return b;
    };
    const passBtn = (make) => {
        const b = make('Играть без сети', () => { pass(kv, net ? 'fail' : 'net'); again(); }, 'acc-pass');
        b.dataset.press = '';
        return b;
    };
    const waitWords = () => {
        const n = listLocal(kv).filter((h) => !isSample(h.id, kv) && isOwn(kv, h.id, readLocal(kv, h.id))).length;
        return n ? `На этом устройстве ${n} ${plural(n, 'герой', 'героя', 'героев')}. После входа ${n === 1 ? 'он перейдёт' : 'они перейдут'} в ваш аккаунт и ${n === 1 ? 'откроется' : 'откроются'} на любом вашем устройстве.`
            : 'Герои будут только вашими и откроются на любом вашем устройстве.';
    };
    const offlineNow = () => {
        put('offline', el('b', 'acc-who', 'Нет интернета'), passBtn(goldBtn), say('Всё, что наиграете, останется на этом устройстве. Интернет появится, войдёте через Google, и оно уйдёт в аккаунт.'));
        timer = setTimeout(wake, AGAIN_MS);
    };
    const noNet = () => (must() && !me(kv) ? offlineNow() : noNetWords());
    const noNetWords = () => put(me(kv) ? 'again' : 'error', loginBtn('Войти через Google'), say('Чтобы войти, нужен интернет. Герои с этого устройства открываются и без него.', true));
    function draw() {
        var _a;
        if (timer)
            clearTimeout(timer);
        timer = null;
        const m = me(kv);
        if (m)
            endPass(kv);
        if (waiting(env)) {
            const stop = softBtn('Отменить', () => { shutDoor(env); trouble = must() ? 'stopped' : null; void ready(true); }, 'acc-stop');
            const copy = softBtn('Скопировать ссылку для входа', async () => {
                const ok = await navigator.clipboard.writeText(homeUrl() + '?door=' + (door === null || door === void 0 ? void 0 : door.door)).then(() => true, () => false);
                copy.textContent = ok ? 'Скопировано: вставьте в браузер' : 'Не вышло скопировать';
            }, 'acc-copy');
            for (const b of [stop, copy])
                b.dataset.press = '';
            put('wait', say('Войдите в браузере, там должно быть это же число:'), el('b', 'acc-n', String((_a = door === null || door === void 0 ? void 0 : door.number) !== null && _a !== void 0 ? _a : '')), say('Потом вернитесь сюда: приложение войдёт само. Браузер не открылся? Скопируйте ссылку и вставьте её в любой браузер на этом телефоне.'), copy, stop);
            timer = setTimeout(tick, KNOCK_MS);
        }
        else if (!m && must() && passed(kv) === 'net') {
            put('pass', el('b', 'acc-who', 'Игра без сети'), say('Интернет появится, войдёте через Google, и всё наигранное уйдёт в аккаунт.'));
            timer = setTimeout(wake, AGAIN_MS);
        }
        else if (!m && must() && passed(kv)) {
            put('pass', loginBtn('Войти через Google'), say('Вы играете без входа. Наигранное лежит на этом устройстве и уйдёт в аккаунт, когда войдёте.'));
        }
        else if (!m && must() && !net) {
            offlineNow();
        }
        else if (!m) {
            put(trouble ? 'error' : 'none', loginBtn('Войти через Google'), trouble ? say(WHY[trouble], true) : say(waitWords()), ...(trouble && must() && LET.includes(trouble) ? [passBtn(softBtn), say('А войти можно и позже: наигранное не пропадёт.')] : []));
        }
        else if (m.again) {
            put('again', loginBtn('Войти ещё раз'), say(trouble ? WHY[trouble] : 'Google просит войти снова. Герои на месте, играть можно, а в аккаунт они уйдут после входа.', true));
        }
        else {
            const row = pickRow('Вы вошли', offline ? [m.mail, 'Нет связи, играть можно: в аккаунт уйдёт само'] : m.mail, () => accountSheet(kv, again), { go: true, cls: 'acc-me' });
            put(offline ? 'off' : 'in', row);
        }
    }
    async function tick() {
        if (!box.isConnected || asking || document.visibilityState === 'hidden')
            return;
        if (!waiting(env)) {
            trouble = 'late';
            await ready(true);
            return;
        }
        asking = true;
        const r = await knock(env);
        asking = false;
        if (!box.isConnected)
            return;
        if (r === null || r === void 0 ? void 0 : r.ok) {
            trouble = null;
            const shut = !mayPlay(kv);
            endPass(kv);
            await sync(true);
            if (shut)
                again();
        }
        else if (r && r.why !== 'net') {
            trouble = r.why;
            await ready(true);
        }
        else if (waiting(env))
            timer = setTimeout(tick, KNOCK_MS);
        else
            draw();
    }
    async function ready(fresh) {
        if (fromIcon())
            door = await openDoor(env, { fresh });
        draw();
    }
    async function sync(first) {
        const m = me(kv);
        if (!m || m.again || (!first && Date.now() - synced < FRESH_MS)) {
            draw();
            return;
        }
        if (first)
            put('busy', say('Загружаем ваших героев…'));
        const r = await syncMine(mineEnv(kv));
        if (r.ok)
            synced = Date.now();
        offline = !r.ok && r.why === 'net';
        if (!box.isConnected)
            return;
        if ((r.ok && r.changed) || (!r.ok && r.why === 'left'))
            again();
        else
            draw();
    }
    async function check() {
        net = await reach();
        if (!box.isConnected || me(kv) || waiting(env))
            return;
        if (net && passed(kv) === 'net') {
            endPass(kv);
            again();
        }
        else
            draw();
    }
    function wake() {
        if (!box.isConnected) {
            document.removeEventListener('visibilitychange', wake);
            window.removeEventListener('online', wake);
            window.removeEventListener('pageshow', wake);
            return;
        }
        if (document.visibilityState === 'hidden')
            return;
        if (waiting(env))
            void tick();
        else if (must() && !me(kv))
            void check();
        else
            void sync();
    }
    document.addEventListener('visibilitychange', wake);
    window.addEventListener('online', wake);
    window.addEventListener('pageshow', wake);
    draw();
    setTimeout(async () => {
        var _a;
        if (!box.isConnected)
            return;
        if (!me(kv) || ((_a = me(kv)) === null || _a === void 0 ? void 0 : _a.again)) {
            await ready();
            if (waiting(env))
                void tick();
            else if (must() && !me(kv))
                await check();
        }
        else
            await sync(!synced);
    });
    const renew = setInterval(() => {
        var _a;
        if (!box.isConnected)
            clearInterval(renew);
        else if (door && !waiting(env) && (!me(kv) || ((_a = me(kv)) === null || _a === void 0 ? void 0 : _a.again)))
            void ready(true);
    }, DOOR_MS - 60000);
    return box;
}
function accountSheet(kv, again) {
    const m = me(kv);
    if (!m)
        return;
    const sheet = homeSheet('Ваш аккаунт', { over: true, onClosed: () => sheet.el.remove() });
    const say = (t) => el('p', 'acc-t', t);
    const bad = el('p', 'acc-t is-bad');
    bad.hidden = true;
    const env = mineEnv(kv);
    const out = softBtn('Выйти на этом устройстве', () => run(out, 'Сохраняем и выходим…', () => leaveMine(env)), 'acc-out');
    const quit = riskBtn('Удалить аккаунт и героев', () => sureAsk(quit, {
        title: 'Удалить аккаунт?', sub: m.mail, yes: 'Удалить', text: 'Герои и почта сотрутся с сервера и со всех ваших устройств.\nПередумать можно 30 дней: просто войдите снова.',
        run: () => run(quit, 'Удаляем…', () => quitMine(env)),
    }), 'acc-quit');
    for (const b of [out, quit])
        b.dataset.press = '';
    async function run(b, busy, deed) {
        const was = b.textContent || '';
        out.disabled = quit.disabled = true;
        b.textContent = busy;
        bad.hidden = true;
        const r = await deed();
        out.disabled = quit.disabled = false;
        b.textContent = was;
        if (r.ok || r.why === 'left') {
            sheet.close();
            again();
            return;
        }
        bad.textContent = r.why === 'stuck' ? `Ещё не всё сохранено на сервере: ${(r.names || []).join(', ')}. Откройте этого героя, когда есть интернет, подождите немного и выйдите снова.`
            : NOT_NOW[(r.why)] || NOT_NOW.server;
        bad.hidden = false;
    }
    sheet.body.append(el('b', 'acc-who', m.name || m.mail), ...(m.name ? [say(m.mail)] : []), say('Герои сохранены в вашем аккаунте. Открыть их можете только вы.'), partHead('Что о вас хранится', { s: true }), say('Почта, имя и картинка из Google, чтобы узнавать вас. Ваши герои. Партия, в которой вы играете. Больше ничего.'), partHead('Выйти', { s: true }), say('Герои уже на сервере. С этого устройства они уйдут и вернутся, когда вы войдёте снова.'), out, bad, partHead('Удалить', { s: true }), say('Герои и почта сотрутся с сервера. Передумать можно 30 дней: просто войдите снова.'), quit);
    (document.getElementById('app') || document.body).append(sheet.el);
    sheet.open(true);
}
