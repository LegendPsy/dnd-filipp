// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: engine/ui/settings.js
import { el } from './tabs/parts.js';
import { softBtn } from './kit.js';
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
export const codeGroups = (id) => (id.match(/.{1,4}/g) || []).join(' ');
export function saveWords(st, phone = true) {
    if (!phone)
        return 'На этом устройстве кончилось место, последние шаги держатся, только пока открыт лист. Не закрывайте его и удалите ненужных героев на главной с другой вкладки.';
    if (st === 'same')
        return 'Сохранено на сервере. Герой не потеряется, даже если с телефоном или компьютером что-то случится.';
    if (st === 'waiting')
        return 'Сохранено на этом устройстве. На сервер уйдёт само, как только появится интернет.';
    if (st === 'refused')
        return 'Сохранено на этом устройстве, но сервер последнюю запись не принял. Герой цел: не удаляйте приложение, закройте его и откройте снова, чтобы взять свежую версию.';
    return 'Этот герой хранится только на этом устройстве, на сервер он не уходит.';
}
function saveShort(st, phone) {
    if (!phone)
        return 'На устройстве нет места';
    return { same: 'Сохранён на сервере', waiting: 'Ждёт интернета', refused: 'Сервер не принял запись', none: 'Только на этом устройстве' }[st];
}
function statusLine(save, words, cls) {
    const line = el('span', cls);
    const paint = () => {
        const { server: st, phone } = save.status();
        line.dataset.st = phone ? st : 'waiting';
        line.replaceChildren(el('i', 'set-dot'), el('span', '', words(st, phone)));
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
            box.append(doorGrid([hero], ' is-own'), doorGrid([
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
            if (save.status().server !== 'none')
                movePart(wrap, save);
            box.append(wrap);
        },
    });
}
function movePart(box, save) {
    const tell = (t) => box.append(el('p', 'set-say', t));
    box.append(partHead('На другой телефон', { s: true }));
    tell('Откройте там ссылку, и герой появится со всем, что с ним было. Нужен интернет.');
    const link = save.link();
    const share = softBtn('Отправить ссылку на героя', async () => {
        var _a;
        const nav = (globalThis.navigator);
        if (nav === null || nav === void 0 ? void 0 : nav.share) {
            try {
                await nav.share({ title: 'Герой', url: link });
                return;
            }
            catch (e) {
                if (((_a = (e)) === null || _a === void 0 ? void 0 : _a.name) === 'AbortError')
                    return;
            }
        }
        const ok = await copy(link);
        done(share, ok, 'Ссылка скопирована', 'Скопируйте ссылку ниже');
        url.hidden = ok;
    }, 'set-share');
    const url = el('div', 'set-link', link);
    url.hidden = true;
    box.append(share, url);
    tell('Или наберите этот код на главной другого телефона: «Открыть героя по ссылке или коду».');
    const code = el('div', 'set-code', codeGroups(save.id));
    code.setAttribute('aria-label', 'Код героя');
    const cp = softBtn('Скопировать код', async () => done(cp, await copy(save.id), 'Код скопирован', 'Перепишите код выше'), 'set-copy');
    box.append(code, cp);
    tell('Играйте за раз с одного телефона. Меняли героя на двух сразу: останется тот, где играли, второй вариант сохранится на сервере, и его можно вернуть.');
}
async function copy(t) {
    try {
        await globalThis.navigator.clipboard.writeText(t);
        return true;
    }
    catch (_a) {
        return false;
    }
}
function done(b, ok, yes, no) {
    b.textContent = ok ? yes : no;
}
