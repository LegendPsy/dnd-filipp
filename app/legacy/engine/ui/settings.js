// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: engine/ui/settings.js
import { el } from './tabs/parts.js';
import { deedBtn, softBtn } from './kit.js';
import { modeSwitch } from './modes.js';
import { partHead } from './heads.js';
import { facePic, pickRow } from './rows.js';
import { lineIcon } from './icons.js';
import { doorBtn, doorGrid } from './door.js';
import { whoEditSheet } from './who-edit.js';
import { rollWay, setRollWay } from './roll-way.js';
import { diceWay, setDiceWay } from './dice-way.js';
import { sideWay, setSideWay } from './side-way.js';
import { wide, byScreen } from './wide-mode.js';
import { wayPic } from './settings-pics.js';
import { dressDoor } from './dress.js';
import { gmDoor } from './gm.js';
import { hasTable, tableDoor } from './table.js';
const LIMIT = ({
    many: 'Сохранено на этом устройстве. С вашего интернета сейчас слишком много записей, поэтому сервер взял паузу. Делать ничего не нужно: играйте дальше, герой уйдёт на сервер сам.',
    room: 'Сохранено на этом устройстве. На сервере сейчас мало места, поэтому копии там пока нет. Играйте дальше, но не удаляйте приложение и скажите об этом тому, кто дал вам ссылку на него.',
    big: 'Сохранено на этом устройстве, но для сервера герой слишком большой. Уменьшите портрет или сократите самые длинные записи на «Отыгрыше», и герой уйдёт на сервер.',
});
const LIMIT_SHORT = ({ many: 'Сервер взял паузу', room: 'На сервере мало места', big: 'Герой слишком большой для сервера' });
const OWN = ({
    sign: 'Сохранено на этом устройстве. Этот герой в аккаунте Google: войдите в главном меню, и он снова будет уходить на сервер сам.',
    other: 'Сохранено на этом устройстве. Этот герой в другом аккаунте Google, поэтому на сервер ваши шаги не уходят.',
    left: 'Сохранено на этом устройстве. Аккаунт, в котором жил этот герой, удалён. Передумали? Войдите через Google снова.',
});
const OWN_SHORT = ({ sign: 'Войдите через Google', other: 'Герой другого аккаунта', left: 'Аккаунт удалён' });
export function saveWords(st, phone = true, limit, own, account = false) {
    if (st === 'view')
        return 'Вы просто смотрите лист: изменения не сохраняются. Чтобы сохранялись, нажмите «Играю на сессии».';
    if (!phone)
        return 'На этом устройстве кончилось место, последние шаги держатся, только пока открыт лист. Не закрывайте его и удалите ненужных героев на главной с другой вкладки.';
    if (st === 'old')
        return 'Этого героя сохранила более новая версия приложения. Здесь его пока можно только смотреть: нажатия не сохраняются. Обновите приложение, и играйте дальше.';
    if (limit)
        return LIMIT[limit];
    if (own)
        return OWN[own];
    if (st === 'same')
        return account ? 'Сохранено в вашем аккаунте. На другом телефоне или компьютере войдите в него, и герой появится сам.' : 'Сохранено на сервере. Чтобы герой открывался и на других устройствах и не потерялся вместе с этим, войдите через Google в главном меню.';
    if (st === 'waiting')
        return 'Сохранено на этом устройстве. На сервер уйдёт само, как только появится интернет.';
    if (st === 'refused')
        return 'Сохранено на этом устройстве, но сервер последнюю запись не принял. Герой цел: не удаляйте приложение, закройте его и откройте снова, чтобы взять свежую версию.';
    return 'Этот герой хранится только на этом устройстве, на сервер он не уходит.';
}
function saveShort(st, phone, limit, own, account) {
    if (st === 'view')
        return 'Просмотр: не сохраняется';
    if (!phone)
        return 'На устройстве нет места';
    if (limit)
        return LIMIT_SHORT[limit];
    if (own)
        return OWN_SHORT[own];
    return { same: account ? 'Сохранён в аккаунте' : 'Сохранён на сервере', waiting: 'Ждёт интернета', refused: 'Сервер не принял запись', none: 'Только на этом устройстве', old: 'Только смотреть: обновите приложение' }[st];
}
function statusLine(save, words, cls) {
    const line = el('span', cls);
    const paint = () => {
        const { server: st, phone, limit, own } = save.status();
        line.dataset.st = phone && !own && st !== 'old' && st !== 'view' ? st : 'waiting';
        line.replaceChildren(el('i', 'set-dot'), el('span', '', words(st, phone, limit, own, save.account())));
    };
    paint();
    return { line, paint };
}
function sendNow(save, s) {
    const st = save.status().server;
    if (st === 'waiting' || st === 'refused')
        save.flush().catch(() => { }).finally(() => { if (s.line.isConnected)
            s.paint(); });
}
const ROLLS = () => [
    { cls: 'set-roll', n: 'Бросок кубика', short: 'Бросок', now: rollWay, set: setRollWay, opts: [
            ['auto', 'Сразу результат', 'Нажали «Бросить»: кубик вылетает и падает сам.'],
            ['self', 'Бросаю сам', 'Нажали «Бросить»: кубик ложится в руку, смахните его сами.'],
        ] },
    { cls: 'set-dice', n: 'Кубики после броска', short: 'После', now: diceWay, set: setDiceWay, opts: [
            ['fade', 'Растворяются', 'Закрыли окно броска: оно быстро тает вместе с кубиками.'],
            ['run', 'Разбегаются', 'Закрыли окно броска: кубики раскатываются в разные стороны.'],
        ] },
];
const LOOKS = (ctx) => [
    { cls: 'set-side', n: byScreen('Порядок бросков в левой шторке', 'Порядок бросков', 'Порядок бросков в левой шторке'), short: 'Порядок', now: sideWay, set: setSideWay, opts: [
            ['kinds', 'По видам', 'Сначала характеристики, потом спасброски, потом навыки.'],
            ['blocks', 'Блоками', 'У каждой характеристики свой блок с её навыками.'],
        ] },
    ...(ctx.setCoins && !wide() ? [{ cls: 'set-tabs', n: 'Вкладки внизу', short: 'Вкладки', now: () => !!ctx.coins, set: (v) => ctx.setCoins(v), opts: ([
                [true, 'Монетками', 'Второе нажатие переворачивает «Персонаж» на «Отыгрыш», «Предметы» на «Экипировку».'],
                [false, 'Все сразу', 'Каждый раздел своей вкладкой.'],
            ]) }] : []),
];
function nowLines(ways) {
    const f = document.createDocumentFragment();
    for (const w of ways) {
        const word = (w.opts.find((o) => o[0] === w.now()) || w.opts[0])[1], row = el('span', 'set-now', `${w.short}: `);
        row.append(el('em', '', word.charAt(0).toLowerCase() + word.slice(1)));
        f.append(row);
    }
    return f;
}
export function settingsSheet(ctx) {
    ctx.drawer.show({
        title: 'Настройки',
        body: (box) => {
            const who = ctx.hero.who || {};
            const save = ctx.save;
            const s = el('span', 'set-hero-s', save ? 'Имя, портрет, другой телефон' : 'Имя и портрет');
            if (save) {
                const st = statusLine(save, saveShort, 'set-short');
                s.append(st.line);
                sendNow(save, st);
            }
            const hero = doorBtn({ id: 'hero', ic: facePic(who.portrait, who.name || ''), n: 'Ваш герой', s }, () => heroPage(ctx));
            box.append(doorGrid([hero], ' is-own'), ...(hasTable(ctx) ? [doorGrid([tableDoor(ctx)], ' is-own')] : []), doorGrid([gmDoor(ctx)], ' is-own'), doorGrid([dressDoor(ctx)], ' is-own'), doorGrid([
                wayDoor(ctx, 'rolls', 'rolls', 'Кубики', ROLLS),
                wayDoor(ctx, 'look', 'about', 'Вид листа', () => LOOKS(ctx)),
            ], ' is-now'), softBtn('Выйти в начальное меню', () => ctx.home(), 'set-home'));
        },
    });
}
function wayDoor(ctx, id, ic, n, ways) {
    const sign = el('span');
    sign.append(lineIcon(ic));
    const b = doorBtn({ id, ic: sign, n, s: nowLines(ways()) }, () => ctx.drawer.push({
        title: n,
        body: (box) => box.append(...ways().map((w) => setBlock(w, () => { var _a; return (_a = b.querySelector('.lr-door-s')) === null || _a === void 0 ? void 0 : _a.replaceChildren(nowLines(ways())); }))),
    }));
    return b;
}
function setBlock(w, after) {
    const wrap = el('div', 'set-way ' + w.cls), hint = el('p', 'set-say');
    const paint = () => { hint.textContent = (w.opts.find((o) => o[0] === w.now()) || w.opts[0])[2]; };
    const parts = w.opts.map(([v, n]) => {
        const t = el('span', 'set-opt');
        t.append(wayPic(w.cls, String(v)), el('span', 'mode-sw-n', n));
        return { v, n: t };
    });
    const sw = modeSwitch(parts, w.now(), (v) => {
        w.set(v);
        paint();
        after();
        for (const p of sw.querySelectorAll('.set-pic'))
            p.classList.toggle('is-play', !!p.closest('.is-on'));
    }, { label: w.n, hide: true, key: w.cls });
    paint();
    wrap.append(partHead(w.n, { s: true }), sw, hint);
    return wrap;
}
function heroPage(ctx) {
    ctx.drawer.push({
        title: 'Ваш герой',
        body: (box) => {
            const who = ctx.hero.who || {};
            box.append(pickRow(who.name || 'Герой', 'имя и портрет', () => whoEditSheet(ctx), { go: true, pic: facePic(who.portrait, who.name || ''), cls: 'set-who' }));
            const save = ctx.save;
            if (!save)
                return;
            const wrap = el('div', 'set-save'), st = statusLine(save, saveWords, 'set-status');
            wrap.append(partHead('Сохранение', { s: true }), st.line);
            sendNow(save, st);
            const { play } = save;
            if (play && save.status().server === 'view')
                wrap.append(deedBtn('Играю на сессии', () => { ctx.drawer.hide(); play(); }, 'set-play'));
            box.append(wrap);
        },
    });
}
