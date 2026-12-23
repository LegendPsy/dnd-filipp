// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: engine/ui/tabs/top.js
import { signed } from '../words.js';
import { el, btn, say, heroPic, fitLabels } from './parts.js';
import { undoBtn, hpSheet } from './fight.js';
import { formNow } from '../form.js';
import { acSheet } from './ac.js';
import { gearIcon } from '../magic.js';
import { whoEditSheet } from '../who-edit.js';
import { uiVer, setUiVer, isV2, onUiVer } from '../ver.js';
import { rollWay, setRollWay } from '../roll-way.js';
import { sideWay, setSideWay } from '../side-way.js';
export function acWhy(s) {
    const what = { unarmored: 'без доспеха: 10 + Ловкость', armor: 'доспех', shield: 'щит' };
    return (s.acParts || []).map((p) => `${(what)[p.what] || p.n || p.what} ${p.v}`).join(', ') || `${s.ac}`;
}
export function heroTop(ctx, o = {}) {
    var _a, _b, _c, _d;
    const s = ctx.sheet;
    const form = formNow(ctx);
    const top = el('div', 'hero-top ch-top');
    if (form)
        top.classList.add('is-form');
    let pic;
    if (form) {
        pic = el('div', `ch-pic ft-beast bst-${((_b = (_a = ctx.hero.state) === null || _a === void 0 ? void 0 : _a.form) === null || _b === void 0 ? void 0 : _b.id) || ''}`);
        pic.append(el('span', 'ch-mono ft-beast-l', (form.n || '?').charAt(0).toUpperCase()));
    }
    else
        pic = heroPic(ctx);
    const help = btn('ft-ic ft-help', () => (o.help ? o.help() : topHelp(ctx)));
    help.setAttribute('aria-label', 'Справка');
    help.append(el('b', '', '?'));
    const gear = btn('ft-ic ft-gear', () => settingsSheet(ctx));
    gear.setAttribute('aria-label', 'Настройки');
    gear.append(gearIcon());
    pic.append(acTile(ctx, form), undoBtn(ctx), help, gear);
    const right = el('div', 'ch-right');
    const who = btn('ch-who who', () => ctx.grow());
    who.setAttribute('aria-label', `${((_c = ctx.hero.who) === null || _c === void 0 ? void 0 : _c.name) || 'Герой'}, ${s.lvl} уровень: открыть «Уровень»`);
    who.append(el('div', 'ch-name who-name', ((_d = ctx.hero.who) === null || _d === void 0 ? void 0 : _d.name) || 'Герой'));
    const sub = btn('ch-subb', () => ctx.grow());
    sub.append(whoLine(ctx));
    right.append(who, hpPlate(ctx, form), sub);
    top.append(pic, right);
    const heart = () => { var _a; return ((_a = (right.querySelector('.hp-seal'))) === null || _a === void 0 ? void 0 : _a.offsetWidth) || 0; };
    fitLabels(right, '.ch-name', '--who-fit', () => right.clientWidth - heart() - 6);
    fitLabels(right, '.ch-sub', '--sub-fit', () => right.clientWidth - heart() * .55);
    return top;
}
function acTile(ctx, form) {
    const s = ctx.sheet;
    const v = form ? form.ac : s.ac;
    const ac = btn('tile vit-ac', () => acSheet(ctx));
    ac.setAttribute('aria-label', `Класс доспеха ${v}`);
    const acv = el('span', 'tile-v');
    acv.append(el('b', '', `${v}`));
    ac.append(el('span', 'tile-l', 'Класс доспеха'), acv);
    return ac;
}
function hpPlate(ctx, form) {
    const s = ctx.sheet;
    const hp = form ? form.hp : s.hp;
    const b = btn('tile vit-hp', () => hpSheet(ctx, hp.cur > 0 ? 'hurt' : 'death'));
    b.setAttribute('aria-label', `${form ? 'Хиты зверя' : 'Хиты'} ${hp.cur} из ${hp.max}: ранили или вылечили`);
    const bar = el('div', 'hp-bar');
    const fill = el('div', 'hp-fill');
    fill.style.width = `${Math.max(0, Math.min(1, hp.cur / hp.max)) * 100}%`;
    const hv = el('span', 'tile-v');
    hv.append(el('span', 'tile-l', form ? 'Хиты зверя' : 'Хиты'), el('b', '', `${hp.cur}`), el('small', '', `/ ${hp.max}${hp.temp ? ` +${hp.temp}` : ''}`));
    bar.append(fill, hv);
    let hint = null;
    if (hp.cur > 0) {
        if (form) {
            hint = el('span', 'hp-hint is-me');
            const me = heroPic(ctx);
            me.classList.add('ft-me');
            me.setAttribute('aria-hidden', 'true');
            hint.append(me, `свои ${s.hp.cur} / ${s.hp.max}`);
        }
    }
    else {
        b.classList.add('is-zero');
        hint = el('span', 'hp-hint');
        hint.append(deathPips(s.death), ' спасбросок от смерти');
    }
    const line = el('div', 'hp-line');
    line.append(bar, hpSeal(hp));
    b.append(line);
    if (hint)
        b.append(hint);
    return b;
}
function deathPips(d) {
    const p = el('span', 'ft-death');
    for (let i = 0; i < 3; i++) {
        const x = el('i', 'ft-dp ft-dp-ok');
        if (i < ((d === null || d === void 0 ? void 0 : d.ok) || 0))
            x.classList.add('is-on');
        p.append(x);
    }
    p.append(el('span', 'ft-death-gap'));
    for (let i = 0; i < 3; i++) {
        const x = el('i', 'ft-dp ft-dp-fail');
        if (i < ((d === null || d === void 0 ? void 0 : d.fail) || 0))
            x.classList.add('is-on');
        p.append(x);
    }
    return p;
}
function whoLine(ctx) {
    var _a, _b, _c, _d, _e, _f, _g, _h, _j, _k, _l;
    const { hero, sheet, rules } = ctx;
    const parts = [];
    const race = (_b = (_a = rules.races) === null || _a === void 0 ? void 0 : _a.get) === null || _b === void 0 ? void 0 : _b.call(_a, (_c = hero.build) === null || _c === void 0 ? void 0 : _c.race);
    if (race === null || race === void 0 ? void 0 : race.n)
        parts.push(race.n);
    for (const [cls] of Object.entries(sheet.levels || {})) {
        const c = (_e = (_d = rules.classes) === null || _d === void 0 ? void 0 : _d.get) === null || _e === void 0 ? void 0 : _e.call(_d, cls);
        const sub = (_g = (_f = rules.subclasses) === null || _f === void 0 ? void 0 : _f.get) === null || _g === void 0 ? void 0 : _g.call(_f, (_h = sheet.subs) === null || _h === void 0 ? void 0 : _h[cls]);
        parts.push([c === null || c === void 0 ? void 0 : c.n, sub === null || sub === void 0 ? void 0 : sub.n].filter(Boolean).join(', '));
    }
    const line = el('div', 'ch-sub who-sub');
    const form = ((_j = hero.state) === null || _j === void 0 ? void 0 : _j.form) ? (_l = (_k = rules.creatures) === null || _k === void 0 ? void 0 : _k.get) === null || _l === void 0 ? void 0 : _l.call(_k, hero.state.form.id) : null;
    line.append(el('span', 'who-lvl', `${sheet.lvl} уровень`), ' · ' + parts.join(' · ') + (form ? ` · в облике: ${form.n}` : ''));
    return line;
}
export const codeGroups = (id) => (id.match(/.{1,4}/g) || []).join(' ');
export function saveWords(st) {
    if (st === 'same')
        return 'Сохранено на сервере. Герой не потеряется, даже если с телефоном что-то случится.';
    if (st === 'waiting')
        return 'Сохранено на этом телефоне. На сервер уйдёт само, как только появится интернет.';
    return 'Этот герой хранится только на этом телефоне, на сервер он не уходит.';
}
export function settingsSheet(ctx) {
    ctx.drawer.show({
        title: 'Настройки',
        body: (box) => {
            const save = ctx.save;
            if (save)
                box.append(saveBlock(save));
            box.append(verBlock(ctx));
            box.append(rollBlock(), sideBlock());
            if (ctx.setCoins)
                box.append(tabsBlock(ctx));
            const who = btn('menu-go set-who', () => whoEditSheet(ctx));
            who.textContent = 'Имя и портрет';
            const out = btn('menu-go set-home', () => ctx.home());
            out.textContent = 'Выйти в начальное меню';
            box.append(who, out);
        },
    });
}
function verBlock(ctx) {
    const wrap = el('div', 'set-ver');
    wrap.append(el('h3', 'set-h', 'Вид приложения'));
    const row = el('div', 'set-pick');
    const opts = [
        ['1', 'Нынешний', 'Приложение выглядит и работает, как раньше.'],
        ['2', 'Версия 2.0', 'Новый вид приложения. Его части появляются по мере готовности. Вернуться к нынешнему можно здесь же в любой момент.'],
    ];
    const hint = el('p', 'set-say');
    const paint = () => {
        const v = uiVer();
        for (const b of ([...row.children])) {
            const on = b.dataset.v === v;
            b.classList.toggle('is-on', on);
            b.setAttribute('aria-pressed', String(on));
        }
        hint.textContent = (opts.find((o) => o[0] === v) || opts[0])[2];
    };
    for (const [v, n] of opts) {
        const b = btn('set-btn set-pick-b set-ver-b', () => {
            var _a;
            if (uiVer() === v)
                return;
            setUiVer(v);
            (_a = ctx.redraw) === null || _a === void 0 ? void 0 : _a.call(ctx);
            settingsSheet(ctx);
        });
        b.dataset.v = v;
        b.textContent = n;
        row.append(b);
    }
    paint();
    wrap.append(row, hint);
    return wrap;
}
function rollBlock() {
    const wrap = el('div', 'set-roll');
    wrap.append(el('h3', 'set-h', 'Бросок кубика'));
    const row = el('div', 'set-pick');
    const opts = [
        ['auto', 'Сразу результат', 'Нажали бросок: кубик сам вылетает из-под пальца и падает, итог сразу на экране. Преимущество и умения применяются уже к лежащему кубику.'],
        ['self', 'Бросаю сам', 'Кубик ждёт в руке: смахните его пальцем или просто нажмите. До броска можно выбрать преимущество и умения.'],
    ];
    const hint = el('p', 'set-say');
    const paint = () => {
        const v = rollWay();
        for (const b of ([...row.children])) {
            const on = b.dataset.v === v;
            b.classList.toggle('is-on', on);
            b.setAttribute('aria-pressed', String(on));
        }
        hint.textContent = (opts.find((o) => o[0] === v) || opts[0])[2];
    };
    for (const [v, n] of opts) {
        const b = btn('set-btn set-pick-b set-roll-b', () => { setRollWay(v); paint(); });
        b.dataset.v = v;
        b.textContent = n;
        row.append(b);
    }
    paint();
    wrap.append(row, hint);
    wrap.hidden = !isV2();
    const off = onUiVer(() => {
        if (!wrap.isConnected) {
            off();
            return;
        }
        wrap.hidden = !isV2();
    });
    return wrap;
}
function sideBlock() {
    const wrap = el('div', 'set-side');
    wrap.append(el('h3', 'set-h', 'Порядок бросков'));
    const row = el('div', 'set-pick');
    const opts = [
        ['kinds', 'По видам', 'Левая шторка: сначала все характеристики, потом все спасброски, потом все навыки.'],
        ['blocks', 'Блоками', 'Левая шторка: у каждой характеристики свой блок, в нём проверка, спасбросок и её навыки.'],
    ];
    const hint = el('p', 'set-say');
    const paint = () => {
        const v = sideWay();
        for (const b of ([...row.children])) {
            const on = b.dataset.v === v;
            b.classList.toggle('is-on', on);
            b.setAttribute('aria-pressed', String(on));
        }
        hint.textContent = (opts.find((o) => o[0] === v) || opts[0])[2];
    };
    for (const [v, n] of opts) {
        const b = btn('set-btn set-pick-b set-side-b', () => { setSideWay(v); paint(); });
        b.dataset.v = v;
        b.textContent = n;
        row.append(b);
    }
    paint();
    wrap.append(row, hint);
    wrap.hidden = !isV2();
    const off = onUiVer(() => {
        if (!wrap.isConnected) {
            off();
            return;
        }
        wrap.hidden = !isV2();
    });
    return wrap;
}
function tabsBlock(ctx) {
    const wrap = el('div', 'set-tabs');
    wrap.append(el('h3', 'set-h', 'Вкладки внизу'));
    const row = el('div', 'set-pick');
    const opts = [
        [true, 'Монетками', isV2()
                ? '«Персонаж» и «Предметы» двусторонние: за монеткой виден значок второй стороны. Нажмите ещё раз, и она перевернётся на «Отыгрыш» или «Экипировку».'
                : '«Персонаж» и «Предметы» двусторонние: нажмите ещё раз, и вкладка перевернётся на «Отыгрыш» или «Экипировку».'],
        [false, 'Все сразу', 'Каждый раздел своей вкладкой, все видны внизу.'],
    ];
    const hint = el('p', 'set-say');
    const paint = () => {
        for (const b of ([...row.children])) {
            const on = (b.dataset.v === '1') === !!ctx.coins;
            b.classList.toggle('is-on', on);
            b.setAttribute('aria-pressed', String(on));
        }
        hint.textContent = (opts.find((o) => o[0] === !!ctx.coins) || opts[0])[2];
    };
    for (const [v, n] of opts) {
        const b = btn('set-btn set-pick-b', () => { ctx.setCoins(v); paint(); });
        b.dataset.v = v ? '1' : '0';
        b.textContent = n;
        row.append(b);
    }
    paint();
    wrap.append(row, hint);
    return wrap;
}
function saveBlock(save) {
    const wrap = el('div', 'set-save');
    const line = el('p', 'set-status');
    const paint = () => {
        const st = save.status().server;
        line.dataset.st = st;
        line.replaceChildren(el('i', 'set-dot'), el('span', '', saveWords(st)));
    };
    paint();
    wrap.append(el('h3', 'set-h', 'Сохранение'), line);
    const st = save.status().server;
    if (st === 'waiting')
        save.flush().catch(() => { }).finally(() => { if (line.isConnected)
            paint(); });
    if (st === 'none')
        return wrap;
    const fold = document.createElement('details');
    fold.className = 'set-fold';
    fold.append(el('summary', 'set-fold-t', 'Перенос на другой телефон'));
    const body = el('div', 'set-fold-body');
    fold.append(body);
    wrap.append(fold);
    say(body, 'Откройте эту ссылку на другом телефоне, и герой появится там со всем, что с ним было. Нужен интернет.');
    const link = save.link();
    const share = btn('set-btn set-share', async () => {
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
        done(share, await copy(link), 'Ссылка скопирована', 'Скопируйте ссылку ниже');
    });
    share.textContent = 'Отправить ссылку на героя';
    const url = el('div', 'set-link', link);
    body.append(share, url);
    say(body, 'Или наберите код героя на главной другого телефона: «Открыть героя по ссылке или коду».');
    const code = el('div', 'set-code', codeGroups(save.id));
    code.setAttribute('aria-label', 'Код героя');
    const cp = btn('set-btn set-copy', async () => done(cp, await copy(save.id), 'Код скопирован', 'Перепишите код выше'));
    cp.textContent = 'Скопировать код';
    body.append(code, cp);
    say(body, 'Играйте за раз с одного телефона. Если меняли героя на двух сразу, останется тот, где играли, а другой вариант сохранится на сервере, и его можно вернуть.');
    return wrap;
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
function topHelp(ctx) {
    ctx.drawer.show({
        title: 'Шапка героя', sub: 'справка',
        body: (box) => {
            say(box, 'Шапка одинаковая на каждой вкладке.');
            say(box, 'Сердце с полосой — ваши хиты. Нажмите на сердце или на полосу, чтобы записать урон, лечение или временные хиты. Лист сам проверит концентрацию и спасброски от смерти.');
            say(box, `Щит на углу портрета — класс доспеха ${ctx.sheet.ac}. Нажмите, чтобы узнать, из чего он сложен и что у вас может его поднять: заклинания, укрытие, щит, умения.`);
            say(box, 'Шестерёнка на левом верхнем углу открывает настройки: там видно, сохранён ли герой на сервере, ссылка и код, чтобы открыть его на другом телефоне, смена имени и портрета и выход в начальное меню.');
            say(box, 'Стрелка «↶» на левом нижнем углу одним нажатием возвращает последний шаг. Выпавшее на кубиках не отменяется: кубик честный.');
            say(box, `Имя открывает «Уровень»: там растёт герой (сейчас ${ctx.sheet.lvl}, бонус мастерства ${signed(ctx.sheet.pb)}).`);
        },
    });
}
export function beingTop(c, onHp) {
    const top = el('div', 'hero-top ch-top is-being');
    const pic = el('div', `ch-pic ft-beast bst-${c.id}`);
    pic.append(el('span', 'ch-mono ft-beast-l', (c.n || '?').trim().charAt(0).toUpperCase()));
    const ac = el('div', 'tile vit-ac');
    ac.setAttribute('aria-label', `Класс доспеха ${c.ac}`);
    const acv = el('span', 'tile-v');
    acv.append(el('b', '', `${c.ac}`));
    ac.append(el('span', 'tile-l', 'Класс доспеха'), acv);
    pic.append(ac);
    const hp = c.hp;
    const b = btn('tile vit-hp', onHp);
    b.setAttribute('aria-label', `Хиты ${hp.cur} из ${hp.max}: ранили или вылечили`);
    const bar = el('div', 'hp-bar');
    const fill = el('div', 'hp-fill');
    fill.style.width = `${Math.max(0, Math.min(1, hp.cur / hp.max)) * 100}%`;
    const hv = el('span', 'tile-v');
    hv.append(el('span', 'tile-l', 'Хиты'), el('b', '', `${hp.cur}`), el('small', '', `/ ${hp.max}${hp.temp ? ` +${hp.temp}` : ''}`));
    bar.append(fill, hv);
    const line = el('div', 'hp-line');
    line.append(bar, hpSeal(hp));
    b.append(line);
    const right = el('div', 'ch-right');
    right.append(b);
    top.append(pic, right);
    return top;
}
function hpSeal(hp) {
    const i = el('i', 'hp-seal');
    const f = hp.max > 0 ? Math.max(0, Math.min(1, hp.cur / hp.max)) : 1;
    i.style.setProperty('--hp-fill', `${Math.round(f * 100)}%`);
    if (hp.cur <= 0)
        i.classList.add('is-empty');
    return i;
}
