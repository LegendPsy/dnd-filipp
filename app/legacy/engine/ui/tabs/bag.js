// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: engine/ui/tabs/bag.js
import { resPipsEl, leftOf } from '../res.js';
import { bookBlock } from '../book.js';
import { DAMAGE, COINS, BOOKS, CONDITIONS } from '../../format/dict.js';
import { castOf } from '../../format/hero.js';
import { sellPrice, priceHint } from '../../core/things.js';
import { icon, lineIcon } from '../icons.js';
import { coins, costWords, num, pounds, plural, roman, span, COIN_WORDS } from '../words.js';
import { el, btn, useBtn, say, sayMarked } from './parts.js';
import { holdToPin, askNeed, noLine, concAsk, saveWords, actSheet, actRollWords, useHead, useOne, useOneDone, blowCmd, blowNext, blowSteps } from './fight.js';
import { loadOf } from '../../core/load.js';
import { tipRow } from '../tips.js';
import { itemText } from '../../../texts/ru/items/index.js';
import { descLink, actRef } from '../desc.js';
import { tileOf } from '../tile.js';
import { actsOf } from '../drawer.js';
import { isV2 } from '../ver.js';
import { placesOf } from './gear.js';
import { chargeBlock, itemSpells } from './charges.js';
import { tryOn, tryLine } from '../tryon.js';
export const GROUPS = [
    { id: 'use', n: 'Расходное', c: 'Расходное' },
    { id: 'magic', n: 'Волшебное', c: 'Волшебное' },
    { id: 'arms', n: 'Оружие и доспехи', c: 'Оружие' },
    { id: 'treasure', n: 'Ценности и находки', c: 'Ценности' },
    { id: 'other', n: 'Прочее', c: 'Прочее' },
];
const SHELF_FROM = 8;
const VIEW = { hero: '', shelf: 'all', q: '' };
export const SLOT_WORDS = {
    armor: 'надет', shield: 'в руке', main: 'в основной руке', off: 'во второй руке', both: 'в обеих руках',
    head: 'на голове', neck: 'на шее', cloak: 'на плечах', belt: 'на поясе', hands: 'на руках', feet: 'на ногах',
    ring1: 'на пальце', ring2: 'на пальце', worn: 'надето',
};
export const PROPS = {
    ammunition: 'боеприпасы', finesse: 'фехтовальное', heavy: 'тяжёлое', light: 'лёгкое', loading: 'перезарядка',
    reach: 'досягаемость', special: 'особое', thrown: 'метательное', 'two-handed': 'двуручное', versatile: 'универсальное',
};
export const PROP_TEXT = {
    ammunition: 'стреляет боеприпасами: на каждый выстрел уходит один; после боя половину выпущенных можно найти, потратив минуту',
    finesse: 'для атаки и урона можно взять Силу или Ловкость, что больше',
    heavy: 'существа Маленького размера атакуют им с помехой',
    light: 'годится для боя двумя оружиями',
    loading: 'за одно действие, бонусное действие или реакцию из него стреляют только один раз',
    reach: 'достаёт на 5 футов дальше обычного, и для атаки, и для провоцированных атак',
    special: 'есть своё правило, оно записано у оружия',
    thrown: 'можно метнуть и атаковать дальнобойно той же характеристикой, что и в ближнем бою',
    'two-handed': 'нужны обе руки',
    versatile: 'можно держать двумя руками, тогда урон больше',
};
export const CAT_WORDS = {
    weapon: 'оружие', armor: 'доспех', shield: 'щит', ammo: 'боеприпасы', gear: 'снаряжение', tool: 'инструмент',
    pack: 'набор снаряжения', focus: 'фокусировка', potion: 'зелье', scroll: 'свиток', ring: 'кольцо', wand: 'волшебная палочка',
    rod: 'жезл', staff: 'посох', wondrous: 'чудесный предмет', trinket: 'безделушка',
    gem: 'драгоценный камень', art: 'предмет искусства', trade: 'товар',
};
export const RARITY_WORDS = {
    common: 'обычная', uncommon: 'необычная', rare: 'редкая', 'very-rare': 'очень редкая', legendary: 'легендарная',
    artifact: 'артефакт', varies: 'бывает разной', unknown: 'не указана в книге',
};
export function cpWords(cp) {
    const gp = Math.floor(cp / 100), sp = Math.floor((cp % 100) / 10), c = cp % 10;
    return [gp ? coins(gp, 'gp') : '', sp ? coins(sp, 'sp') : '', c ? coins(c, 'cp') : ''].filter(Boolean).join(' ') || 'ничего';
}
export const FOCUS_WORDS = {
    arcane: 'Магическая фокусировка: чародей, колдун и волшебник держат её вместо материальных компонентов без цены.',
    druid: 'Фокусировка друидов: друид и следопыт держат её вместо материальных компонентов без цены.',
    holy: 'Священный символ: жрец и паладин держат его в руке или носят на виду вместо материальных компонентов без цены.',
    pouch: 'Мешочек с компонентами: в нём есть всё для заклинаний, кроме компонентов с ценой. Заменяет материальные компоненты без цены.',
};
export function mountBag(pane, ctx) {
    var _a;
    const box = el('div', 'bag');
    pane.append(box);
    if (VIEW.hero !== ctx.hero.id)
        Object.assign(VIEW, { hero: ctx.hero.id, shelf: 'all', q: '' });
    const top = el('div', 'bg-top');
    const sums = el('div', 'row bg-sums');
    const add = btn('bg-add', () => addSheet(ctx));
    add.append(el('span', 'bg-add-plus', '+'), el('span', 'bg-add-t', 'Положить находку'));
    const purse = el('div', 'bg-purse-card');
    purse.append(moneyTile(ctx), loadTile(ctx));
    sums.append(purse, add);
    top.append(sums);
    const need = compNeeds(ctx);
    if (need.some((x) => !x.have))
        top.append(compTile(ctx, need));
    const many = (((_a = ctx.hero.bag) === null || _a === void 0 ? void 0 : _a.items) || []).length >= SHELF_FROM;
    const hand = handRow(ctx, many);
    if (hand)
        top.append(hand);
    box.append(top);
    const list = el('section', 'bg-list');
    const scroll = el('div', 'bg-scroll');
    if (many)
        list.append(shelfBar(ctx, scroll));
    else
        Object.assign(VIEW, { shelf: 'all', q: '' });
    fillList(ctx, scroll);
    list.append(scroll);
    box.append(list);
}
function shelfBar(ctx, scroll) {
    var _a;
    const bar = el('div', 'bg-shelves');
    const items = ((_a = ctx.hero.bag) === null || _a === void 0 ? void 0 : _a.items) || [];
    const refill = () => { scroll.replaceChildren(); scroll.scrollTop = 0; fillList(ctx, scroll); };
    const look = el('label', 'bg-look');
    look.append(lineIcon('act-search', 'bg-look-ic'));
    const inp = (el('input', 'bg-q'));
    inp.type = 'search';
    inp.placeholder = 'Найти';
    inp.setAttribute('aria-label', 'Найти в сумке');
    inp.value = VIEW.q;
    inp.addEventListener('input', () => { VIEW.q = inp.value; bar.classList.toggle('has-q', !!VIEW.q.trim()); refill(); });
    look.append(inp);
    bar.append(look);
    bar.classList.toggle('has-q', !!VIEW.q.trim());
    const counts = new Map(GROUPS.map((g) => [g.id, 0]));
    for (const it of items)
        counts.set(shelfOf(ctx, it), (counts.get(shelfOf(ctx, it)) || 0) + 1);
    const chips = [];
    for (const g of [{ id: 'all', n: 'Все', c: 'Все' }, ...GROUPS]) {
        const n = g.id === 'all' ? items.length : counts.get(g.id) || 0;
        if (!n)
            continue;
        const b = btn('bg-shelf', () => {
            VIEW.shelf = g.id;
            for (const c of chips) {
                c.classList.toggle('is-on', c === b);
                c.setAttribute('aria-pressed', String(c === b));
            }
            refill();
        });
        b.dataset.shelf = g.id;
        b.classList.toggle('is-on', VIEW.shelf === g.id);
        b.setAttribute('aria-pressed', String(VIEW.shelf === g.id));
        b.append(el('span', 'bg-shelf-n', g.c), el('b', 'bg-shelf-q', num(n)));
        b.setAttribute('aria-label', `${g.n}: ${n}`);
        chips.push(b);
        bar.append(b);
    }
    return bar;
}
export function softBreaks(text) {
    const V = /[аеёиоуыэюяaeiou]/i;
    return text.replace(/[А-Яа-яЁё]{9,}/g, (w) => {
        let out = '';
        for (let i = 0; i < w.length; i++) {
            if (i >= 3 && w.length - i >= 3 && V.test(w[i - 1]) && !V.test(w[i]) && V.test(w[i + 1]) && !/[ьъй]/i.test(w[i]))
                out += '\u00AD';
            out += w[i];
        }
        return out;
    });
}
export function holdPinItem(b, ctx, uid, draw) {
    let held = false;
    b.addEventListener('pointerdown', () => { held = false; });
    b.addEventListener('click', (e) => { if (held) {
        held = false;
        e.stopImmediatePropagation();
        e.preventDefault();
    } }, true);
    holdToPin(b, () => {
        var _a;
        held = true;
        const on = (((_a = ctx.hero.prefs) === null || _a === void 0 ? void 0 : _a.pins) || []).some((p) => p.k === 'item' && p.id === uid);
        const r = ctx.play({ t: 'pin', k: 'item', id: uid, on: !on });
        if (r.no) {
            ctx.drawer.show({
                title: 'Под рукой полно', sub: 'нельзя закрепить ещё',
                body: (box) => {
                    say(box, r.no.n);
                    const go = btn('go', () => handSheet(ctx));
                    go.textContent = 'Открепить другую вещь';
                    box.append(go);
                },
            });
            return;
        }
        if (draw) {
            draw();
            return;
        }
        const sc = document.querySelector('.bg-scroll');
        const at = sc ? (sc).scrollTop : 0;
        ctx.redraw();
        const sc2 = document.querySelector('.bg-scroll');
        if (sc2)
            (sc2).scrollTop = at;
        if (!on)
            for (const x of document.querySelectorAll('.bg-it, .bg-hand-t'))
                if ((x).dataset.uid === uid)
                    x.classList.add('just-pin');
    });
}
const HAND = 4;
function handRow(ctx, many) {
    var _a, _b, _c, _d;
    const items = ((_a = ctx.hero.bag) === null || _a === void 0 ? void 0 : _a.items) || [];
    const mine = (((_b = ctx.hero.prefs) === null || _b === void 0 ? void 0 : _b.pins) || []).filter((p) => p.k === 'item')
        .map((p) => items.find((x) => x.uid === p.id)).filter(Boolean);
    if (!mine.length) {
        if (!many)
            return null;
        const b = btn('bg-hand-add is-empty', () => handSheet(ctx));
        b.append(el('span', 'bg-hand-star', '☆'), el('span', '', 'Закрепить вещи под рукой'));
        return b;
    }
    const row = el('div', 'bg-hand');
    row.setAttribute('aria-label', 'Под рукой');
    for (const it of mine.slice(0, HAND)) {
        const rec = recOf(ctx, it);
        const b = btn('bg-hand-t', () => itemSheet(ctx, it.uid));
        b.dataset.uid = it.uid;
        holdPinItem(b, ctx, it.uid);
        b.append(el('i', 'bg-ic it-' + iconOf(it, rec)), el('span', 'bg-hand-n', softBreaks(rowName(ctx, it))));
        const ch = (_c = ctx.sheet.charges) === null || _c === void 0 ? void 0 : _c[it.uid];
        if (((_d = it.n) !== null && _d !== void 0 ? _d : 1) > 1)
            b.append(el('b', 'bg-hand-q', num(it.n)));
        else if (ch === null || ch === void 0 ? void 0 : ch.max)
            b.append(el('b', 'bg-hand-q', `${ch.left}/${ch.max}`));
        row.append(b);
    }
    if (mine.length < HAND) {
        const more = btn('bg-hand-add', () => handSheet(ctx));
        more.setAttribute('aria-label', 'Закрепить вещь под рукой');
        more.append(el('span', 'bg-hand-star', '+'));
        row.append(more);
    }
    return row;
}
export function handSheet(ctx) {
    ctx.drawer.show({
        title: 'Под рукой',
        sub: 'закреплённые вещи',
        body: (box) => {
            var _a, _b;
            const pins = ((_a = ctx.hero.prefs) === null || _a === void 0 ? void 0 : _a.pins) || [];
            say(box, `Нажмите на вещь, чтобы она стояла сверху в «Предметах» и в строке «Любимое» на «Персонаже» и в «Бою». Здесь видно ${HAND}, всего любимых бывает до 6. Нажмите ещё раз, чтобы убрать.`);
            const out = el('p', 'ft-note');
            const items = ((_b = ctx.hero.bag) === null || _b === void 0 ? void 0 : _b.items) || [];
            for (const g of GROUPS) {
                const mine = items.filter((it) => shelfOf(ctx, it) === g.id).sort((a, b) => COLLATOR.compare(rowName(ctx, a), rowName(ctx, b)));
                if (!mine.length)
                    continue;
                box.append(el('h3', 'ft-h3', g.n));
                const wrap = el('div', 'ft-types bg-hand-pick');
                for (const it of mine) {
                    const on = pins.some((p) => p.k === 'item' && p.id === it.uid);
                    const b = btn('ft-chip', () => {
                        const r = ctx.play({ t: 'pin', k: 'item', id: it.uid, on: !on });
                        if (r.no) {
                            out.textContent = r.no.n;
                            return;
                        }
                        ctx.redraw();
                        handSheet(ctx);
                    });
                    b.dataset.uid = it.uid;
                    b.classList.toggle('is-on', on);
                    b.textContent = rowName(ctx, it);
                    wrap.append(b);
                }
                box.append(wrap);
            }
            box.append(out);
        },
    });
}
export const recOf = (ctx, it) => (it.id !== undefined ? ctx.rules.items.get(it.id) : undefined);
export const nameOf = (ctx, it) => {
    var _a, _b, _c, _d, _e, _f, _g;
    const n = (_c = (_b = (_a = recOf(ctx, it)) === null || _a === void 0 ? void 0 : _a.n) !== null && _b !== void 0 ? _b : it.name) !== null && _c !== void 0 ? _c : 'Вещь';
    const b = it.base !== undefined && ((_d = recOf(ctx, it)) === null || _d === void 0 ? void 0 : _d.base) && ((_f = (_e = recOf(ctx, it).base.of) === null || _e === void 0 ? void 0 : _e.length) !== null && _f !== void 0 ? _f : 2) > 1 ? (_g = ctx.rules.items.get(it.base)) === null || _g === void 0 ? void 0 : _g.n : undefined;
    return b ? `${n}: ${b.toLowerCase()}` : n;
};
function recWeight(ctx, rec) {
    var _a;
    if (!rec)
        return 0;
    if (rec.cat === 'pack') {
        return (rec.contains || []).reduce((s, x) => { var _a, _b, _c; return s + ((_b = (_a = ctx.rules.items.get(x.id)) === null || _a === void 0 ? void 0 : _a.lb) !== null && _b !== void 0 ? _b : 0) * ((_c = x.n) !== null && _c !== void 0 ? _c : 1); }, 0);
    }
    return (_a = rec.lb) !== null && _a !== void 0 ? _a : 0;
}
function weightOf(ctx, it) {
    var _a, _b;
    const rec = recOf(ctx, it);
    if (!rec)
        return 0;
    return (recWeight(ctx, rec) / ((_a = rec.qty) !== null && _a !== void 0 ? _a : 1)) * ((_b = it.n) !== null && _b !== void 0 ? _b : 1);
}
export function carried(ctx) {
    return loadOf(ctx.hero, ctx.rules).lb;
}
export function shelfOf(ctx, it) {
    if (it.hid)
        return 'treasure';
    const rec = recOf(ctx, it);
    const cat = rec === null || rec === void 0 ? void 0 : rec.cat;
    if (cat === 'potion' || cat === 'scroll' || cat === 'ammo')
        return 'use';
    if (cat === 'weapon' || cat === 'armor' || cat === 'shield')
        return 'arms';
    if (['ring', 'wand', 'rod', 'staff', 'wondrous'].includes(cat))
        return 'magic';
    if (['gem', 'art', 'trade', 'trinket'].includes(cat))
        return 'treasure';
    if (((rec === null || rec === void 0 ? void 0 : rec.acts) || []).some((a) => (a.pay || []).some((p) => p.item)))
        return 'use';
    return 'other';
}
export const inCopper = (money) => Object.entries(money || {}).reduce((s, [k, v]) => s + v * ((COINS)[k] || 0), 0);
function moneyTile(ctx) {
    var _a;
    const money = ((_a = ctx.hero.bag) === null || _a === void 0 ? void 0 : _a.money) || {};
    const b = btn('bg-sum bg-money', () => moneySheet(ctx));
    b.setAttribute('aria-label', 'Деньги');
    b.append(el('i', 'bg-purse'));
    const NAMES = ({ gp: 'Золото', pp: 'Платина', ep: 'Электрум', sp: 'Серебро', cp: 'Медь' });
    for (const k of ['gp', 'pp', 'ep', 'sp', 'cp']) {
        if (k !== 'gp' && !money[k])
            continue;
        const c = el('span', 'bg-cn bg-cn-' + k);
        const t = el('span', 'bg-cn-t');
        t.append(el('small', '', NAMES[k]), el('b', '', num(money[k] || 0)));
        c.append(el('i', 'bg-cn-ic'), t);
        b.append(c);
    }
    return b;
}
export function moneySheet(ctx) {
    const show = () => {
        var _a;
        return ctx.drawer.show({
            title: 'Деньги',
            sub: `всего на ${num(inCopper((_a = ctx.hero.bag) === null || _a === void 0 ? void 0 : _a.money) / 100)} в золоте`,
            body: (box) => {
                var _a, _b;
                say(box, 'Монеты меняются кнопками. Обмен по правилам: 1 платиновая = 10 золотых, 1 золотая = 2 электрумовые = 10 серебряных, 1 серебряная = 10 медных. Пятьдесят любых монет весят фунт, это входит в груз.');
                const rows = el('div', 'bg-coins');
                for (const k of ['pp', 'gp', 'ep', 'sp', 'cp']) {
                    const have = ((_b = (_a = ctx.hero.bag) === null || _a === void 0 ? void 0 : _a.money) === null || _b === void 0 ? void 0 : _b[k]) || 0;
                    const row = el('div', 'bg-coin');
                    row.dataset.coin = k;
                    const n = el('span', 'bg-coin-n');
                    n.append(el('b', '', num(have)), el('small', '', COIN_WORDS[k][2]));
                    row.append(n);
                    for (const d of [-10, -1, 1, 10]) {
                        const b = btn('bg-step', () => {
                            const r = ctx.play({ t: 'money.add', [k]: Math.max(d, -have) || d });
                            if (r.no)
                                return;
                            ctx.redraw();
                            show();
                        });
                        b.textContent = d > 0 ? `+${d}` : `−${-d}`;
                        b.disabled = d < 0 && have === 0;
                        row.append(b);
                    }
                    rows.append(row);
                }
                box.append(rows);
            },
        });
    };
    show();
}
export function payPlan(money, cost) {
    if (inCopper(money) < cost)
        return null;
    const d = {};
    const left = (k) => (money[k] || 0) + (d[k] || 0);
    const V = (COINS);
    let need = cost;
    for (const k of ['cp', 'sp', 'ep', 'gp', 'pp']) {
        const use = Math.min(left(k), Math.floor(need / V[k]));
        if (use) {
            d[k] = (d[k] || 0) - use;
            need -= use * V[k];
        }
    }
    if (need > 0) {
        const k = ['cp', 'sp', 'ep', 'gp', 'pp'].find((c) => left(c) > 0 && V[c] >= need);
        if (!k)
            return null;
        d[k] = (d[k] || 0) - 1;
        let change = V[k] - need;
        for (const c of ['gp', 'sp', 'cp']) {
            const n = Math.floor(change / V[c]);
            if (n) {
                d[c] = (d[c] || 0) + n;
                change -= n * V[c];
            }
        }
    }
    for (const k of Object.keys(d))
        if (!d[k])
            delete d[k];
    return d;
}
function costCopper(cost) {
    const m = /^([\d.]+) (cp|sp|ep|gp|pp)$/.exec(String(cost || ''));
    return m ? Math.round(Number(m[1]) * (COINS)[m[2]]) : 0;
}
export function loadSheet(ctx) {
    const have = carried(ctx);
    const max = ctx.sheet.carry;
    ctx.drawer.show({
        title: 'Груз', sub: `${pounds(have)} из ${pounds(max)}`,
        body: (box) => {
            say(box, `Нести можно до ${pounds(max)}: это Сила × 15. Больше нести нельзя. Толкать, тащить волоком или поднимать можно вдвое больше, ${pounds(max * 2)}, но, пока везёте больше, чем можете нести, скорость падает до 5 футов.`);
            say(box, 'Считается вес всех вещей в списке, и надетых тоже, и монет: пятьдесят штук весят фунт. Свои вещи веса не имеют: если вещь тяжёлая, скажите мастеру.');
            say(box, 'Что лежит в сумке хранения или другом волшебном вместилище, веса не прибавляет: такое вместилище весит всегда одинаково.');
            tipRow(ctx, box, ['carry', 'box']);
        },
    });
}
function loadTile(ctx) {
    const have = carried(ctx);
    const max = ctx.sheet.carry;
    const b = btn('bg-sum bg-load', () => loadSheet(ctx));
    if (have > max)
        b.classList.add('is-over');
    b.append(el('span', 'bg-sum-l', 'Груз'));
    const v = el('span', 'bg-sum-v');
    v.append(el('b', '', num(Math.round(have * 10) / 10)), el('small', '', `из ${num(max)} ${plural(max, 'фунта', 'фунтов', 'фунтов')}`));
    b.append(v);
    const bar = el('span', 'bg-bar');
    const fill = el('span', 'bg-bar-fill');
    fill.style.width = `${Math.min(100, max ? (have / max) * 100 : 0)}%`;
    bar.append(fill);
    b.append(bar);
    return b;
}
export function compNeeds(ctx) {
    var _a, _b;
    const seen = new Map();
    for (const sp of ctx.sheet.spells || []) {
        const rec = ctx.rules.spells.get(sp.id);
        if (!((_a = rec === null || rec === void 0 ? void 0 : rec.mat) === null || _a === void 0 ? void 0 : _a.gp) || rec.mat.gp < 1 || seen.has(rec.id))
            continue;
        const have = (((_b = ctx.hero.bag) === null || _b === void 0 ? void 0 : _b.items) || []).find((x) => x.comp === rec.id);
        seen.set(rec.id, { rec, have });
    }
    return [...seen.values()].sort((a, b) => a.rec.lvl - b.rec.lvl || a.rec.n.localeCompare(b.rec.n, 'ru'));
}
function compWords(rec) {
    return `${rec.mat.what ? rec.mat.what[0].toUpperCase() + rec.mat.what.slice(1) : 'Компонент'} не дешевле ${coins(rec.mat.gp, 'gp')}`;
}
function compTile(ctx, need) {
    const got = need.filter((x) => x.have).length;
    const b = btn('bg-comp', () => compSheet(ctx));
    b.classList.toggle('is-missing', got < need.length);
    b.append(icon('points', 'bg-comp-ic'));
    const t = el('span', 'bg-comp-t');
    t.append(el('span', 'bg-comp-n', 'Компоненты заклинаний'), el('span', 'bg-comp-v', got === need.length ? `все ${need.length} в сумке` : `в сумке ${got} из ${need.length}, положить`));
    b.append(t);
    return b;
}
export function compSheet(ctx) {
    const show = () => ctx.drawer.show({
        title: 'Компоненты заклинаний',
        body: (box) => {
            var _a, _b;
            say(box, 'Компонент с ценой должен лежать в сумке. Золото за каждое наложение не списывается; вещь пропадает, только если заклинание её расходует.');
            const list = el('div', 'bg-clist');
            for (const x of compNeeds(ctx)) {
                const row = el('div', 'bg-crow');
                row.dataset.spell = x.rec.id;
                row.classList.toggle('is-have', !!x.have);
                const t = el('div', 'bg-crow-t');
                t.append(descLink(ctx, x.rec.n, 'spell:' + x.rec.id), el('span', '', compWords(x.rec)), el('small', '', x.rec.mat.eat ? 'заклинание его расходует: после наложения нужен новый' : 'заклинание его не тратит'));
                row.append(t);
                if (x.have)
                    row.append(el('span', 'bg-crow-ok', ((_a = x.have.n) !== null && _a !== void 0 ? _a : 1) > 1 ? `в сумке: ${x.have.n}` : 'в сумке'));
                else {
                    const acts = el('div', 'bg-crow-acts');
                    const name = x.rec.mat.what ? x.rec.mat.what[0].toUpperCase() + x.rec.mat.what.slice(1) : `Компонент для «${x.rec.n}»`;
                    const put = btn('bg-mini', () => { if (!ctx.play({ t: 'item.add', name, comp: x.rec.id }).no) {
                        ctx.redraw();
                        show();
                    } });
                    put.textContent = 'Положить';
                    const plan = payPlan(((_b = ctx.hero.bag) === null || _b === void 0 ? void 0 : _b.money) || {}, x.rec.mat.gp * 100);
                    const buy = btn('bg-mini bg-mini-gold', () => {
                        if (!plan)
                            return;
                        if (ctx.play({ t: 'money.add', ...plan }).no)
                            return;
                        ctx.play({ t: 'item.add', name, comp: x.rec.id });
                        ctx.redraw();
                        show();
                    });
                    buy.textContent = `Купить за ${coins(x.rec.mat.gp, 'gp')}`;
                    buy.disabled = !plan;
                    acts.append(put, buy);
                    if (!plan)
                        acts.append(el('small', 'bg-crow-why', 'Денег не хватает: если компонент уже есть, нажмите «Положить».'));
                    row.append(acts);
                }
                list.append(row);
            }
            box.append(list);
        },
    });
    show();
}
export function matches(ctx, it, q) {
    const rec = recOf(ctx, it);
    const hay = normFind([rowName(ctx, it), tagOf(ctx, it, rec), it.hid ? '' : (rec === null || rec === void 0 ? void 0 : rec.en) || ''].join(' '));
    return normFind(q).split(/\s+/).filter(Boolean).every((w) => hay.includes(w));
}
function fillList(ctx, scroll) {
    var _a;
    const items = ((_a = ctx.hero.bag) === null || _a === void 0 ? void 0 : _a.items) || [];
    if (!items.length) {
        scroll.append(el('p', 'bg-empty', 'Сумка пуста. Нажмите «Положить находку».'));
        return;
    }
    const q = VIEW.q.trim();
    const flat = VIEW.shelf !== 'all' || !!q;
    const byUid = new Set(items.map((x) => x.uid));
    const top = flat ? items : items.filter((it) => it.in === undefined || !byUid.has(it.in));
    const order = (a, b) => (a.eq === undefined ? 1 : 0) - (b.eq === undefined ? 1 : 0) || COLLATOR.compare(rowName(ctx, a), rowName(ctx, b));
    const put = (sec, it, depth) => {
        const row = itemRow(ctx, it);
        if (depth) {
            row.classList.add('is-in');
            row.style.setProperty('--in-depth', String(Math.min(depth, 3)));
        }
        sec.append(row);
        if (flat)
            return;
        for (const x of items.filter((x) => x.in === it.uid && x !== it).sort(order))
            put(sec, x, depth + 1);
    };
    let shown = 0;
    for (const g of GROUPS) {
        if (!q && VIEW.shelf !== 'all' && VIEW.shelf !== g.id)
            continue;
        const mine = top.filter((it) => shelfOf(ctx, it) === g.id && (!q || matches(ctx, it, q))).sort(order);
        if (!mine.length)
            continue;
        shown += mine.length;
        const sec = el('div', 'bg-group');
        sec.dataset.group = g.id;
        const h = el('h3', 'bg-gname', g.n);
        h.append(el('small', 'bg-gname-q', num(mine.length)));
        sec.append(h);
        for (const it of mine)
            put(sec, it, 0);
        scroll.append(sec);
    }
    if (!shown)
        scroll.append(el('p', 'bg-empty', q ? `В сумке нет «${q}». Если вещь новая, нажмите «Положить находку».` : 'Здесь пусто.'));
}
export function rowName(ctx, it) {
    const rec = recOf(ctx, it);
    if (!it.hid && (rec === null || rec === void 0 ? void 0 : rec.cat) === 'scroll' && it.sp !== undefined) {
        const sp = ctx.rules.spells.get(it.sp);
        if (sp)
            return `Свиток: ${sp.n}`;
    }
    return nameOf(ctx, it);
}
function itemRow(ctx, it) {
    var _a, _b, _c;
    const rec = recOf(ctx, it);
    const b = btn('bg-it', () => itemSheet(ctx, it.uid));
    b.dataset.uid = it.uid;
    if (!it.hid)
        holdPinItem(b, ctx, it.uid);
    b.append(el('i', 'bg-ic it-' + iconOf(it, rec)));
    const t = el('span', 'bg-it-t');
    t.append(el('span', 'bg-it-n', rowName(ctx, it)));
    const tag = tagOf(ctx, it, rec);
    if (tag)
        t.append(el('span', 'bg-it-h', tag));
    if (it.eq !== undefined)
        b.classList.add('is-on');
    b.append(t);
    const side = el('span', 'bg-it-side');
    const ch = !it.hid ? (_a = ctx.sheet.charges) === null || _a === void 0 ? void 0 : _a[it.uid] : undefined;
    if (ch === null || ch === void 0 ? void 0 : ch.max)
        side.append(resPipsEl(`${it.uid}-charges`, ch));
    const n = (_b = it.n) !== null && _b !== void 0 ? _b : 1;
    if (n > 1 || it.hid)
        side.append(el('b', 'bg-it-q', num(n)));
    if (it.hid)
        b.classList.add('is-hid');
    if ((((_c = ctx.hero.prefs) === null || _c === void 0 ? void 0 : _c.pins) || []).some((p) => p.k === 'item' && p.id === it.uid)) {
        const pn = lineIcon('on-pin', 'bg-it-pin');
        pn.setAttribute('aria-label', 'Под рукой');
        side.prepend(pn);
    }
    if (side.children.length)
        b.append(side);
    return b;
}
export function iconOf(it, rec) {
    if (it.hid)
        return 'chest';
    if (!rec)
        return 'pack';
    if (rec.weapon && rec.cat !== 'staff')
        return rec.weapon.range && rec.weapon.range !== 'melee' ? 'bow' : 'sword';
    if (/clothes/.test(rec.id))
        return 'clothes';
    const k = { armor: 'armor', shield: 'shield', ammo: 'ammo', potion: 'potion', focus: 'focus', tool: 'tool', pack: 'pack', trade: 'chest', gem: 'gem', art: 'art', trinket: 'trinket', wondrous: 'wondrous', rod: 'rod', wand: 'wand', ring: 'ring', staff: 'staff', scroll: 'scroll', gear: 'gear' };
    return (k)[rec.cat] || 'pack';
}
function tagOf(ctx, it, rec) {
    var _a, _b, _c, _d, _e;
    if (it.hid)
        return it.mg === true ? 'волшебная, не изучено' : it.mg === false ? 'не волшебная, не изучено' : 'не изучено';
    if (it.eq !== undefined)
        return [SLOT_WORDS[it.eq] || 'надето', it.att ? 'настроено' : ''].filter(Boolean).join(' · ');
    if (it.att)
        return 'настроено';
    if (it.comp !== undefined)
        return `для «${(_b = (_a = ctx.rules.spells.get(it.comp)) === null || _a === void 0 ? void 0 : _a.n) !== null && _b !== void 0 ? _b : it.comp}»`;
    if (rec === null || rec === void 0 ? void 0 : rec.box) {
        const b = loadOf(ctx.hero, ctx.rules).boxes[it.uid];
        if (b && (b.n || b.lb))
            return b.capN !== undefined ? `внутри ${num(b.n)} из ${num(b.capN)}` : b.cap !== undefined ? `внутри ${pounds(b.lb)} из ${pounds(b.cap)}` : `внутри ${num(b.n)} ${plural(b.n, 'вещь', 'вещи', 'вещей')}`;
        return 'вместилище: можно класть вещи';
    }
    if (it.in !== undefined) {
        const box = (((_c = ctx.hero.bag) === null || _c === void 0 ? void 0 : _c.items) || []).find((x) => x.uid === it.in);
        if (box)
            return `в «${nameOf(ctx, box)}»`;
    }
    if ((rec === null || rec === void 0 ? void 0 : rec.cat) === 'scroll' && it.sp !== undefined)
        return ((_d = /\(([^)]+)\)/.exec(rec.n)) === null || _d === void 0 ? void 0 : _d[1]) || 'свиток заклинания';
    const heal = (_e = ((rec === null || rec === void 0 ? void 0 : rec.acts) || []).find((a) => a.heal && (a.pay || []).some((p) => p.item))) === null || _e === void 0 ? void 0 : _e.heal;
    if (heal)
        return `лечит ${dice(heal)} хитов`;
    if ((rec === null || rec === void 0 ? void 0 : rec.cat) === 'pack')
        return `${rec.contains.length} ${plural(rec.contains.length, 'вещь', 'вещи', 'вещей')} внутри: нажмите, чтобы разобрать`;
    if (rec === null || rec === void 0 ? void 0 : rec.weapon)
        return `${dice(rec.weapon.d)} ${(DAMAGE[rec.weapon.t] || '').toLowerCase()}`;
    if ((rec === null || rec === void 0 ? void 0 : rec.armor) && rec.cat === 'armor')
        return `Класс Доспеха ${rec.armor.ac}${rec.armor.dex === true ? ' + Ловкость' : rec.armor.dex ? ' + Ловкость, не больше 2' : ''}`;
    if ((rec === null || rec === void 0 ? void 0 : rec.cat) === 'shield')
        return 'Класс Доспеха +2';
    if ((rec === null || rec === void 0 ? void 0 : rec.cat) === 'focus')
        return 'вместо компонентов без цены';
    return '';
}
export const dice = (d) => String(d).replace(/d/g, 'к');
let USED = null;
function usedWords(ctx, a, r) {
    var _a, _b, _c, _d, _e, _f, _g, _h, _j, _k, _l, _m, _o, _p, _q, _r, _s, _t, _u, _v, _w, _x, _y, _z, _0;
    const log = (id) => (ctx.hero.log || []).find((x) => x.id === id);
    const rolls = (((_b = (_a = r.out) === null || _a === void 0 ? void 0 : _a.use) === null || _b === void 0 ? void 0 : _b.rolls) || []).map(log).filter(Boolean);
    const raw = ((_c = ctx.rules.acts.get(a.id)) === null || _c === void 0 ? void 0 : _c.a) || a;
    const bits = [];
    const sc = (_d = r.out) === null || _d === void 0 ? void 0 : _d.scroll;
    if (sc) {
        const sp = ctx.rules.spells.get(sc.spell);
        if (sc.did === 'failed')
            bits.push(`Проверка не удалась: Сл ${sc.dc}. Заклинание «${(_e = sp === null || sp === void 0 ? void 0 : sp.n) !== null && _e !== void 0 ? _e : sc.spell}» исчезло со свитка, свиток сгорел.`);
        else
            bits.push(`Заклинание «${(_f = sp === null || sp === void 0 ? void 0 : sp.n) !== null && _f !== void 0 ? _f : sc.spell}» наложено со свитка${((_h = (_g = r.out) === null || _g === void 0 ? void 0 : _g.cast) === null || _h === void 0 ? void 0 : _h.dc) ? `, Сл ${r.out.cast.dc}` : ''}. Свиток рассыпался в пыль.`);
        if (sc.did === 'cast' && sc.roll)
            bits.push('Заклинание выше ваших ячеек: проверка удалась.');
    }
    const heal = rolls.find((x) => x.kind === 'heal');
    if (heal)
        bits.push(`Вы восстановили ${heal.total} ${plural(heal.total, 'хит', 'хита', 'хитов')}. Хитов теперь ${(_m = (_l = (_k = (_j = r.hero) === null || _j === void 0 ? void 0 : _j.state) === null || _k === void 0 ? void 0 : _k.hp) === null || _l === void 0 ? void 0 : _l.cur) !== null && _m !== void 0 ? _m : ctx.hero.state.hp.cur}.`);
    const thp = rolls.find((x) => x.kind === 'thp');
    if (thp)
        bits.push(`Временных хитов: ${thp.total}.`);
    const atk = (_o = r.out) === null || _o === void 0 ? void 0 : _o.attack;
    const dmg = rolls.filter((x) => x.kind === 'dmg');
    if (((_q = (_p = r.out) === null || _p === void 0 ? void 0 : _p.attacks) === null || _q === void 0 ? void 0 : _q.length) > 1 || ((_w = (_v = (_s = (_r = ctx.rules.acts) === null || _r === void 0 ? void 0 : _r.get) === null || _s === void 0 ? void 0 : _s.call(_r, (_u = (_t = r.out) === null || _t === void 0 ? void 0 : _t.use) === null || _u === void 0 ? void 0 : _u.act)) === null || _v === void 0 ? void 0 : _v.a) === null || _w === void 0 ? void 0 : _w.table))
        bits.push(actRollWords(ctx, r).trim());
    else {
        if (atk)
            bits.push(`Бросок атаки: ${atk.total}.`);
        if (dmg.length)
            bits.push(`Урон: ${dmg.reduce((s, x) => s + x.total, 0)}.`);
    }
    if (a.save)
        bits.push(saveWords(ctx, a, r));
    if ((_y = (_x = r.out) === null || _x === void 0 ? void 0 : _x.cured) === null || _y === void 0 ? void 0 : _y.length)
        bits.push(`Снято: ${r.out.cured.map((id) => CONDITIONS[id] || id).join(', ')}.`);
    if ((_z = r.out) === null || _z === void 0 ? void 0 : _z.durRoll)
        bits.push(`Длится ${r.out.durRoll.total} ${{ h: plural(r.out.durRoll.total, 'час', 'часа', 'часов'), min: plural(r.out.durRoll.total, 'минуту', 'минуты', 'минут'), d: plural(r.out.durRoll.total, 'день', 'дня', 'дней') }[(r.out.durRoll.unit)] || r.out.durRoll.unit}.`);
    else if (((_0 = raw.eff) === null || _0 === void 0 ? void 0 : _0.dur) && raw.eff.dur !== 'disp')
        bits.push(`Действует: ${span(raw.eff.dur)}.`);
    if (raw.note && !sc)
        bits.push(raw.note[0].toUpperCase() + raw.note.slice(1) + (/[.!?]$/.test(raw.note) ? '' : '.'));
    return bits.join(' ') || 'Готово.';
}
function useBlock(ctx, box, it, rec, show, out, shown = false) {
    var _a, _b, _c;
    const all = (ctx.sheet.acts || []).filter((a) => a.item === it.uid && !a.spell);
    const auto = all.filter((a) => { var _a; const r = ((_a = ctx.rules.acts.get(a.id)) === null || _a === void 0 ? void 0 : _a.a) || a; return r.when || r.cost === 'auto'; });
    const acts = all.filter((a) => !auto.includes(a));
    if (auto.length) {
        const names = [...new Set(auto.map((a) => { var _a; return (((_a = ctx.rules.acts.get(a.id)) === null || _a === void 0 ? void 0 : _a.a) || a).n.replace(/: \d.*$/, ''); }))];
        say(box, `${names.map((n) => `«${n}»`).join(', ')}: экран «Бой» предложит ${names.length > 1 ? 'их' : 'это'} сам, когда придёт время (после попадания или в ответ на событие).`);
    }
    if (!acts.length || shown)
        return;
    const wrap = el('div', 'bg-own bg-use');
    const top = actsOf(box);
    for (const a of acts) {
        const raw = ((_a = ctx.rules.acts.get(a.id)) === null || _a === void 0 ? void 0 : _a.a) || a;
        if (raw.scroll !== undefined && !it.sp) {
            scrollPicker(ctx, wrap, it, raw, show, out);
            continue;
        }
        if (raw.scroll !== undefined && it.sp) {
            const sp = ctx.rules.spells.get(it.sp);
            say(wrap, `На свитке записано: «${(_b = sp === null || sp === void 0 ? void 0 : sp.n) !== null && _b !== void 0 ? _b : it.sp}». Читать можно, если заклинание есть в списке вашего класса.`);
        }
        else if (raw.note)
            say(wrap, raw.note[0].toUpperCase() + raw.note.slice(1) + (/[.!?]$/.test(raw.note) ? '' : '.'));
        const sv = saveWords(ctx, a);
        if (sv)
            wrap.append(el('p', 'drawer-foot act-save', sv));
        const left = a.res !== undefined ? (_c = ctx.sheet.res) === null || _c === void 0 ? void 0 : _c[a.res] : null;
        const go = useBtn(() => {
            if (raw.check || raw.grant) {
                actSheet(ctx, a);
                return;
            }
            let swapOk = false;
            const send = (cmd) => {
                var _a, _b;
                if (!swapOk && concAsk(ctx, out, cmd, () => { swapOk = true; send(cmd); }))
                    return;
                const name = (_b = (_a = rec === null || rec === void 0 ? void 0 : rec.n) !== null && _a !== void 0 ? _a : it.name) !== null && _b !== void 0 ? _b : 'Вещь';
                let said = '';
                const flow = useOne(ctx, top, {
                    name, tile: useHead(tileOf(ctx, { kind: 'act', act: a }), actRef(ctx, a) || ''), steps: blowSteps(ctx, a, cmd),
                    after: (how) => { if (how !== 'undo' && said)
                        USED = { uid: it.uid, name, text: said }; show(); },
                });
                const blow = ({ end: (r1) => { said = usedWords(ctx, a, r1); useOneDone(flow, said); } });
                const shown = (r1) => {
                    if (blowNext(ctx, flow, a, r1, blow)) {
                        said = usedWords(ctx, a, r1);
                        return true;
                    }
                    const text = usedWords(ctx, a, r1);
                    if (!useOneDone(flow, text))
                        return false;
                    said = text;
                    return true;
                };
                const r = ctx.play(blowCmd(ctx, a, cmd), (r2) => {
                    var _a;
                    if (r2.cancelled) {
                        ctx.drawer.hide();
                        ctx.redraw();
                        return;
                    }
                    if (((_a = r2.out) === null || _a === void 0 ? void 0 : _a.use) || blow.ids)
                        shown(r2);
                    ctx.redraw();
                });
                if (r.no) {
                    useOneDone(flow);
                    if (r.no.need) {
                        askNeed(ctx, out, r.no, cmd, send);
                        return;
                    }
                    noLine(ctx, out, r.no, show);
                    return;
                }
                if (shown(r)) {
                    ctx.redraw();
                    return;
                }
                USED = { uid: it.uid, name, text: usedWords(ctx, a, r) };
                ctx.redraw();
                show();
            };
            send({ t: 'use', act: a.id });
        }, { mark: left ? resPipsEl(a.res, left) : null, spent: !!left && !left.left, say: left ? `${a.n || 'применений'}: ${leftOf(left.left, left.max)}` : undefined });
        go.dataset.act = a.id;
        if (a.n && acts.length > 1)
            top.append(el('p', 'drawer-foot bg-use-n', a.n));
        top.append(go);
    }
    if (wrap.childNodes.length)
        box.append(wrap);
}
function scrollPicker(ctx, wrap, it, raw, show, out) {
    const lvl = raw.scroll;
    wrap.append(el('span', 'tk-field-n', lvl ? `Какое заклинание ${roman(lvl)} круга записано на свитке?` : 'Какой заговор записан на свитке?'));
    say(wrap, 'Это решает мастер или находка. Читать свиток можно, только если заклинание есть в списке вашего класса.');
    const lists = new Set((ctx.sheet.spellcasting || []).map((x) => { var _a, _b; return (_b = castOf(ctx.rules, x.cls, (_a = ctx.sheet.subs) === null || _a === void 0 ? void 0 : _a[x.cls])) === null || _b === void 0 ? void 0 : _b.list; }).filter(Boolean));
    const mine = ([...ctx.rules.spells.values()]).filter((s) => s.lvl === lvl && s.lists.some((l) => lists.has(l))).sort((a, b) => a.n.localeCompare(b.n, 'ru'));
    const find = (el('input', 'bg-find'));
    find.type = 'search';
    find.placeholder = 'Название заклинания';
    find.setAttribute('aria-label', 'Заклинание на свитке');
    const list = el('div', 'bg-pick bg-pick-short');
    const draw = () => {
        list.replaceChildren();
        const words = find.value.toLowerCase().replace(/ё/g, 'е').split(/\s+/).filter(Boolean);
        const found = mine.filter((s) => words.every((w) => s.n.toLowerCase().replace(/ё/g, 'е').includes(w)));
        for (const s of found.slice(0, 40)) {
            const row = btn('bg-pick-r', () => {
                const r = ctx.play({ t: 'item.write', uid: it.uid, spell: s.id });
                if (r.no) {
                    out.textContent = r.no.n;
                    return;
                }
                ctx.redraw();
                show();
            });
            row.dataset.id = s.id;
            row.append(el('span', 'bg-pick-n', s.n));
            list.append(row);
        }
        if (!found.length)
            list.append(el('p', 'drawer-text', mine.length ? 'Такого заклинания в ваших списках нет.' : 'В списках ваших классов заклинаний этого круга нет: этот свиток вам не прочесть.'));
    };
    find.addEventListener('input', draw);
    draw();
    wrap.append(find, list);
}
const UNCURSE = [['spell', 'Снято «Снятием проклятия»'], ['wish', 'Снято «Исполнением желаний»'], ['dm', 'Мастер сказал: снято']];
const LOCK_WORDS = { attune: 'снять настройку', wear: 'снять вещь с себя', part: 'выбросить, продать или отдать вещь' };
function curseBlock(ctx, box, it, rec, show, out) {
    var _a, _b;
    if (!(rec === null || rec === void 0 ? void 0 : rec.magic))
        return;
    const send = (cmd) => {
        const r = ctx.play(cmd);
        if (r.no) {
            noLine(ctx, out, r.no, show);
            return;
        }
        ctx.redraw();
        show();
    };
    if (!it.cu) {
        const tell = btn('go go-soft bg-curse-tell', () => send({ t: 'item.curse', uid: it.uid }));
        tell.textContent = 'Мастер говорит: вещь проклята';
        box.append(tell);
        return;
    }
    const cu = rec.curse && rec.curse !== true ? rec.curse : {};
    const wrap = el('div', 'bg-own bg-curse');
    wrap.append(el('b', 'bg-curse-h', 'Проклятие'));
    const own = (_a = itemText(rec.id)) === null || _a === void 0 ? void 0 : _a.c;
    if (own)
        sayItem(wrap, own);
    else
        say(wrap, cu.note ? cu.note[0].toUpperCase() + cu.note.slice(1) + '.' : 'Что делает проклятие, скажет мастер.');
    const lock = (cu.lock || []).map((k) => LOCK_WORDS[k]).filter(Boolean);
    if (lock.length)
        say(wrap, `Пока проклятие не снято, нельзя ${lock.join(', ')}.`);
    const end = (_b = cu.end) !== null && _b !== void 0 ? _b : 'spell';
    for (const [how, word] of UNCURSE) {
        if (end === 'wish' && how === 'spell')
            continue;
        if (end === 'dm' && how !== 'dm')
            continue;
        const b = btn('go go-soft', () => send({ t: 'item.uncurse', uid: it.uid, how }));
        b.textContent = word;
        wrap.append(b);
    }
    box.append(wrap);
}
const OPEN_TEXT = new Set();
const TEXT_ROOM = 420;
function sayItem(box, text) {
    for (const line of text.split('\n')) {
        if (line.startsWith('ТАБЛИЦА '))
            box.append(el('p', 'drawer-text bg-text-tab', line.slice(8)));
        else
            sayMarked(box, line);
    }
}
export function textBlock(box, it, rec) {
    if (!rec || (it === null || it === void 0 ? void 0 : it.hid))
        return;
    const t = itemText(rec.id);
    if (!t) {
        if (rec.note)
            say(box, rec.note[0].toUpperCase() + rec.note.slice(1) + '.');
        return;
    }
    const wrap = el('div', 'bg-text');
    wrap.dataset.text = rec.id;
    const full = t.f || t.s;
    if (full.length <= TEXT_ROOM || OPEN_TEXT.has(rec.id))
        sayItem(wrap, full);
    else {
        sayItem(wrap, t.s);
        const more = btn('bg-text-more', () => {
            OPEN_TEXT.add(rec.id);
            wrap.replaceChildren();
            sayItem(wrap, full);
        });
        more.textContent = 'Читать полностью';
        wrap.append(more);
    }
    box.append(wrap);
}
export function itemSheet(ctx, uid, o = {}) {
    let first = true;
    const care = { open: '' };
    const show = () => {
        var _a;
        const page = first ? ctx.drawer.push : ctx.drawer.show;
        first = false;
        const it = (((_a = ctx.hero.bag) === null || _a === void 0 ? void 0 : _a.items) || []).find((x) => x.uid === uid);
        if (!it && (USED === null || USED === void 0 ? void 0 : USED.uid) === uid) {
            const u = (USED);
            USED = null;
            ctx.drawer.show({ title: u.name, sub: 'использовано', body: (box) => { say(box, u.text); } });
            return;
        }
        if (!it) {
            ctx.drawer.hide();
            return;
        }
        const rec = recOf(ctx, it);
        page({
            title: nameOf(ctx, it),
            sub: o.ac ? `класс доспеха станет ${o.ac.ac}`
                : [it.hid ? 'не изучено' : rec ? CAT_WORDS[rec.cat] : 'своя вещь', it.eq !== undefined ? SLOT_WORDS[it.eq] : '', it.cu ? 'проклята' : ''].filter(Boolean).join(' · '),
            body: (box) => {
                const out = el('p', 'drawer-foot bg-out');
                const P = { ctx, it, rec, uid, o, show, out };
                if (isV2()) {
                    bodyV2(box, P, care);
                    return;
                }
                aboutPart(box, P);
                acPart(box, P, box);
                countPart(box, P);
                unpackPart(box, P);
                offPart(box, P);
                pinPart(box, P);
                boxBlock(ctx, box, it, rec, show, out);
                if (!it.hid)
                    curseBlock(ctx, box, it, rec, show, out);
                if (!it.hid)
                    useBlock(ctx, box, it, rec, show, out);
                if (!it.hid)
                    bookBlock(ctx, box, it, rec, show, out);
                if (it.hid)
                    studyBlock(ctx, box, it, rec, show, out);
                priceBlock(ctx, box, it, show, out);
                dropPart(box, P);
                actsOf(box).append(out);
            },
        });
    };
    show();
}
function aboutPart(box, { ctx, it, rec }) {
    if (it.found)
        say(box, `Нашли как «${it.found}».`);
    box.append(facts(ctx, it, rec));
    if ((rec === null || rec === void 0 ? void 0 : rec.cat) === 'focus')
        say(box, FOCUS_WORDS[rec.focus] || '');
    if (it.comp !== undefined) {
        const sp = ctx.rules.spells.get(it.comp);
        if (sp)
            say(box, `Компонент для заклинания «${sp.n}»: заклинание возьмёт его из сумки само. ${sp.mat.eat ? 'Заклинание его расходует.' : 'Заклинание его не тратит.'}`);
    }
    textBlock(box, it, rec);
}
function acPart(box, { ctx, it, uid, o, show, out }, go) {
    if (!o.ac)
        return;
    const w = o.ac, worn = it.eq !== undefined, name = nameOf(ctx, it);
    say(box, w.slot === 'shield' ? 'Щит берут в руку для щита действием; что было в этой руке, уйдёт в сумку.'
        : w.slot === 'armor' ? 'Доспех надевают несколько минут, поэтому в бою не успеть. Наденьте его до боя или после.'
            : worn ? 'Вещь уже надета. Чтобы она защищала, на неё нужно настроиться: это короткий отдых.'
                : w.attune ? 'Наденьте вещь и настройтесь на неё: настройка занимает короткий отдых, в бою не успеть.' : 'Наденьте вещь, и класс доспеха вырастет сам.');
    const ready = () => { var _a; return (_a = o.done) === null || _a === void 0 ? void 0 : _a.call(o, `«${name}»: готово. Класс доспеха ${ctx.sheet.ac}.`); };
    const run = (cmd, next) => {
        const r = ctx.play(cmd);
        if (r.no) {
            noLine(ctx, out, r.no, show);
            return;
        }
        ctx.redraw();
        next();
    };
    const b = btn('go', worn
        ? () => run({ t: 'item.attune', uid, on: true }, ready)
        : () => run({ t: 'item.wear', uid, slot: w.slot }, () => (w.attune ? show() : ready())));
    b.textContent = worn ? 'Настроиться' : w.slot === 'shield' ? 'Взять щит' : 'Надеть';
    go.append(b);
}
function countPart(box, { ctx, it, rec, uid, show, out }) {
    var _a;
    if (it.eq !== undefined || (rec === null || rec === void 0 ? void 0 : rec.cat) === 'pack')
        return;
    const cnt = el('div', 'bg-count');
    cnt.append(el('span', 'bg-count-l', 'Сколько'));
    const have = (_a = it.n) !== null && _a !== void 0 ? _a : 1;
    const step = (rec === null || rec === void 0 ? void 0 : rec.qty) && rec.qty > 1 ? Math.min(rec.qty, 10) : 1;
    for (const d of [-step, step]) {
        const s = btn('bg-step', () => {
            const r = ctx.play({ t: 'item.n', uid, n: have + d });
            if (r.no) {
                out.textContent = r.no.n;
                return;
            }
            ctx.redraw();
            show();
        });
        s.textContent = d > 0 ? `+${d}` : `−${-d}`;
        s.disabled = have + d < 1;
        if (d < 0)
            cnt.append(s, el('b', 'bg-count-v', num(have)));
        else
            cnt.append(s);
    }
    box.append(cnt);
}
function unpackPart(box, { ctx, rec, uid, out }) {
    if ((rec === null || rec === void 0 ? void 0 : rec.cat) !== 'pack')
        return;
    const unpack = btn('go', () => {
        const r = ctx.play({ t: 'item.unpack', uid });
        if (r.no) {
            out.textContent = r.no.n;
            return;
        }
        ctx.redraw();
        ctx.drawer.hide();
    });
    unpack.textContent = 'Разобрать набор на вещи';
    box.append(unpack);
}
function offPart(box, { ctx, it, uid, show, out }, label = 'Снять и убрать в сумку') {
    if (it.eq === undefined)
        return;
    const off = btn('go go-soft bg-off', () => {
        const r = ctx.play({ t: 'item.off', uid });
        if (r.no) {
            out.textContent = r.no.n;
            return;
        }
        ctx.redraw();
        show();
    });
    off.textContent = label;
    box.append(off);
}
function pinPart(box, { ctx, it, uid, show, out }, short = false) {
    var _a;
    if (it.hid)
        return;
    const on = (((_a = ctx.hero.prefs) === null || _a === void 0 ? void 0 : _a.pins) || []).some((p) => p.k === 'item' && p.id === uid);
    const pin = btn('go go-soft bg-pin', () => {
        const r = ctx.play({ t: 'pin', k: 'item', id: uid, on: !on });
        if (r.no) {
            out.textContent = r.no.n;
            return;
        }
        ctx.redraw();
        show();
    });
    pin.classList.toggle('is-on', on);
    pin.textContent = short ? (on ? '★ Под рукой' : '☆ Под рукой') : on ? '★ Под рукой: убрать' : '☆ Закрепить под рукой';
    if (short) {
        pin.setAttribute('aria-pressed', String(on));
        pin.setAttribute('aria-label', on ? 'Под рукой: убрать' : 'Закрепить под рукой');
    }
    box.append(pin);
}
function dropPart(box, { ctx, it, uid, out }) {
    var _a;
    const drop = btn('go go-soft bg-drop', () => {
        var _a;
        if (!drop.classList.contains('is-sure')) {
            drop.classList.add('is-sure');
            drop.textContent = ((_a = it.n) !== null && _a !== void 0 ? _a : 1) > 1 ? `Точно выбросить все ${num(it.n)}? Нажмите ещё раз` : 'Точно выбросить? Нажмите ещё раз';
            return;
        }
        const r = ctx.play({ t: 'item.drop', uid });
        if (r.no) {
            out.textContent = r.no.n;
            return;
        }
        ctx.redraw();
        ctx.drawer.hide();
    });
    drop.textContent = ((_a = it.n) !== null && _a !== void 0 ? _a : 1) > 1 ? 'Выбросить все' : 'Выбросить';
    box.append(drop);
}
function careBar(state) {
    const wrap = el('div', 'it-care');
    wrap.dataset.stay = '1';
    const row = el('div', 'it-care-row');
    const panels = el('div', 'it-care-panels');
    wrap.append(row, panels);
    const folds = [];
    const sync = () => {
        for (const f of folds) {
            const on = state.open === f.id;
            f.b.classList.toggle('is-on', on);
            f.b.setAttribute('aria-expanded', String(on));
            f.p.hidden = !on;
        }
    };
    return {
        wrap, row,
        fold(id, label) {
            const p = el('div', 'it-care-p');
            p.dataset.care = id;
            const b = btn('it-care-f', () => { state.open = state.open === id ? '' : id; sync(); });
            b.dataset.care = id;
            b.textContent = label;
            row.append(b);
            panels.append(p);
            folds.push({ id, b, p });
            return p;
        },
        mount(box) {
            for (const f of folds)
                if (!f.p.childNodes.length) {
                    f.b.remove();
                    f.p.remove();
                    if (state.open === f.id)
                        state.open = '';
                }
            sync();
            if (row.childNodes.length)
                box.append(wrap);
        },
    };
}
const takeWords = (slot) => (({ main: 'Взять в руку', off: 'Взять во вторую руку', both: 'Взять в обе руки', shield: 'Взять щит' })[slot] || 'Надеть');
function wearPart(box, acts, { ctx, it, rec, uid, o, show, out }) {
    var _a;
    if (o.ac || it.hid || !rec)
        return;
    const run = (cmd) => {
        const r = ctx.play(cmd);
        if (r.no) {
            noLine(ctx, out, r.no, show);
            return;
        }
        ctx.redraw();
        show();
    };
    const soft = !!acts.querySelector('.use-btn, .go:not(.go-soft)');
    const put = (label, cmd, quiet) => {
        const b = btn(quiet ? 'go go-soft it-wear' : 'go it-wear', () => run(cmd));
        b.textContent = label;
        acts.append(b);
    };
    const tune = !!((_a = rec.magic) === null || _a === void 0 ? void 0 : _a.attune) && !it.att;
    const worn = it.eq !== undefined;
    const can = worn || ['ammo', 'pack', 'potion', 'scroll', 'gear', 'tool'].includes(rec.cat) && !placesOf(ctx, it).some((s) => !['main', 'off'].includes(s)) ? [] : placesOf(ctx, it);
    const fits = can.map((slot) => ({ slot, t: tryOn(ctx, uid, slot) }));
    const free = fits.find((x) => x.t && !x.t.off.length);
    const ways = [];
    if (free)
        ways.push(free);
    else
        for (const x of fits)
            if (!ways.some((w) => { var _a, _b; return String((_a = w.t) === null || _a === void 0 ? void 0 : _a.off) === String((_b = x.t) === null || _b === void 0 ? void 0 : _b.off); }))
                ways.push(x);
    const gone = (w) => { var _a; return (((_a = w.t) === null || _a === void 0 ? void 0 : _a.off) || []).map((id) => { var _a; return (((_a = ctx.hero.bag) === null || _a === void 0 ? void 0 : _a.items) || []).find((x) => x.uid === id); }).filter(Boolean).map((x) => `«${nameOf(ctx, x)}»`).join(' и '); };
    const say1 = (head, line) => {
        if (!line)
            return;
        const p = el('div', 'it-try');
        p.append(el('span', 'it-try-n', head), line);
        box.append(p);
    };
    if (worn && tune)
        say1('С настройкой:', tryLine(tryOn(ctx, uid)));
    for (const w of ways) {
        const hand = ['main', 'off', 'both', 'shield'].includes(w.slot);
        say1(ways.length > 1 ? `Вместо ${gone(w)}:` : hand ? 'Если взять:' : 'Если надеть:', tryLine(w.t));
        put(takeWords(w.slot) + (gone(w) ? ` вместо ${gone(w)}` : ''), { t: 'item.wear', uid, slot: w.slot }, soft || ways.length > 1);
    }
    if (tune)
        put('Настроиться', { t: 'item.attune', uid, on: true }, soft || !worn && ways.length > 0);
}
function untunePart(box, { ctx, it, uid, show, out }) {
    if (!it.att)
        return;
    const b = btn('go go-soft it-untune', () => {
        const r = ctx.play({ t: 'item.attune', uid, on: false });
        if (r.no) {
            noLine(ctx, out, r.no, show);
            return;
        }
        ctx.redraw();
        show();
    });
    b.textContent = 'Снять настройку';
    box.append(b);
}
function chargePart(box, { ctx, it, rec, show }) {
    var _a, _b, _c, _d;
    const charged = !!((_a = ctx.sheet.charges) === null || _a === void 0 ? void 0 : _a[it.uid]) || itemSpells(ctx, it.uid).length > 0;
    const idle = !!(rec === null || rec === void 0 ? void 0 : rec.magic) && !!((_b = rec.acts) === null || _b === void 0 ? void 0 : _b.length) && !(ctx.sheet.acts || []).some((a) => a.item === it.uid);
    if (!charged && !idle)
        return false;
    const b = chargeBlock(ctx, it, show);
    if (!b)
        return false;
    b.dataset.stay = '';
    const told = [((_c = ctx.sheet.charges) === null || _c === void 0 ? void 0 : _c[it.uid]) && 'Заряды', b.querySelector('.ch-spell') && 'Заклинания'];
    for (const dt of box.querySelectorAll('.tk-facts > dt'))
        if (told.includes(dt.textContent || '')) {
            (_d = dt.nextElementSibling) === null || _d === void 0 ? void 0 : _d.remove();
            dt.remove();
        }
    box.append(b);
    return charged;
}
function bodyV2(box, P, care) {
    const { ctx, it, rec, show, out } = P;
    aboutPart(box, P);
    if (!it.hid && it.cu)
        curseBlock(ctx, box, it, rec, show, out);
    boxBlock(ctx, box, it, rec, show, out, null);
    if (!it.hid) {
        const charged = chargePart(box, P);
        useBlock(ctx, box, it, rec, show, out, charged);
    }
    if (!it.hid)
        bookBlock(ctx, box, it, rec, show, out);
    if (it.hid)
        studyBlock(ctx, box, it, rec, show, out);
    acPart(box, P, actsOf(box));
    countPart(box, P);
    unpackPart(box, P);
    wearPart(box, actsOf(box), P);
    const bar = careBar(care);
    offPart(bar.row, P, 'Снять');
    untunePart(bar.row, P);
    pinPart(bar.row, P, true);
    boxBlock(ctx, bar.fold('box', it.in !== undefined ? 'Достать' : 'В сумку'), it, rec, show, out, 'put');
    priceBlock(ctx, bar.fold('price', 'Цена'), it, show, out);
    const more = bar.fold('more', 'Ещё');
    if (!it.hid && !it.cu)
        curseBlock(ctx, more, it, rec, show, out);
    dropPart(more, P);
    bar.mount(box);
    actsOf(box).append(out);
}
function boxBlock(ctx, box, it, rec, show, out, part) {
    var _a, _b, _c;
    const items = ((_a = ctx.hero.bag) === null || _a === void 0 ? void 0 : _a.items) || [];
    const load = loadOf(ctx.hero, ctx.rules);
    const go = (cmd) => {
        const r = ctx.play(cmd);
        if (r.no) {
            out.textContent = r.no.n;
            return;
        }
        ctx.redraw();
        show();
    };
    if ((rec === null || rec === void 0 ? void 0 : rec.box) && part !== 'put') {
        const b = load.boxes[it.uid];
        const cap = rec.box.n !== undefined ? `влезает ${num(rec.box.n)} ${plural(rec.box.n, 'штука', 'штуки', 'штук')}${((_b = rec.box.cat) === null || _b === void 0 ? void 0 : _b.includes('ammo')) ? ' боеприпасов' : ''}`
            : rec.box.lb !== undefined ? `влезает ${pounds(rec.box.lb)}` : '';
        const inside = b && (b.n || b.lb) ? (rec.box.n !== undefined ? `внутри ${num(b.n)}` : `внутри ${pounds(b.lb)}`) : 'пока пусто';
        say(box, [cap && `Вместилище: ${cap}${rec.box.vol ? ` (${rec.box.vol})` : ''}.`, `Сейчас ${inside}.`, rec.box.fixed ? 'Весит всегда одинаково: что внутри, веса не прибавляет.' : ''].filter(Boolean).join(' '));
        if (b === null || b === void 0 ? void 0 : b.over)
            say(box, 'Положено больше, чем влезает: выньте что-нибудь.');
    }
    if (it.eq !== undefined || part === null)
        return;
    const row = el('div', 'ft-types bg-boxes');
    if (it.in !== undefined) {
        const from = items.find((x) => x.uid === it.in);
        const b = btn('ft-chip', () => go({ t: 'item.put', uid: it.uid }));
        b.textContent = `Достать из «${from ? nameOf(ctx, from) : 'вместилища'}»`;
        row.append(b);
    }
    for (const x of items) {
        if (x === it || x.uid === it.in || !((_c = recOf(ctx, x)) === null || _c === void 0 ? void 0 : _c.box))
            continue;
        const b = btn('ft-chip', () => go({ t: 'item.put', uid: it.uid, into: x.uid }));
        b.textContent = `В «${nameOf(ctx, x)}»`;
        row.append(b);
    }
    if (row.children.length) {
        if (part === 'put')
            box.append(row);
        else
            box.append(el('h3', 'ft-h3', it.in !== undefined ? 'Где лежит' : 'Положить во вместилище'), row);
        tipRow(ctx, box, ['box']);
    }
}
export function facts(ctx, it, rec) {
    var _a, _b, _c, _d, _e;
    const dl = el('dl', 'tk-facts');
    const add = (k, v) => { if (v)
        dl.append(el('dt', '', k), el('dd', '', v)); };
    if (rec && !it.hid && rec.magic) {
        add('Редкость', RARITY_WORDS[rec.magic.rarity] || '');
        const at = rec.magic.attune;
        if (at)
            add('Настройка', at === true ? 'нужна' : `нужна, только ${at}`);
        const ch = rec.magic.charges;
        if (ch)
            add('Заряды', `${ch.max}${ch.on ? `, восстанавливаются: ${{ dawn: 'на рассвете', dusk: 'на закате', short: 'после отдыха', long: 'после продолжительного отдыха' }[(ch.on)] || ''}${ch.back ? ` (${dice(ch.back)})` : ''}` : ''}`);
        if ((_a = rec.acts) === null || _a === void 0 ? void 0 : _a.length)
            add('Заклинания', rec.acts.filter((a) => a.spell).map((a) => { var _a, _b; return `${(_b = (_a = ctx.rules.spells.get(a.spell)) === null || _a === void 0 ? void 0 : _a.n) !== null && _b !== void 0 ? _b : a.spell} (${actPrice(a)})`; }).join('; '));
    }
    if (((_b = rec === null || rec === void 0 ? void 0 : rec.holds) === null || _b === void 0 ? void 0 : _b.length) && !it.hid)
        add('В книге', rec.holds.map((id) => { var _a, _b; return (_b = (_a = ctx.rules.spells.get(id)) === null || _a === void 0 ? void 0 : _a.n) !== null && _b !== void 0 ? _b : id; }).join(', '));
    if (rec && it.base !== undefined && !rec.weapon && !rec.armor) {
        const b = ctx.rules.items.get(it.base);
        if (b)
            return factsBase(ctx, it, rec, b, dl, add);
    }
    if (rec) {
        if (!it.hid)
            add('Цена', costWords(rec.cost) + (rec.qty > 1 ? ` за ${rec.qty} ${plural(rec.qty, 'штуку', 'штуки', 'штук')}` : ((_c = it.n) !== null && _c !== void 0 ? _c : 1) > 1 ? ' за штуку' : ''));
        const w = weightOf(ctx, it);
        add('Вес', w ? pounds(w) + (((_d = it.n) !== null && _d !== void 0 ? _d : 1) > 1 ? ` за ${num(it.n)} ${plural(it.n, 'штуку', 'штуки', 'штук')}` : '') : '');
        const wp = rec.weapon;
        if (wp) {
            add('Урон', `${dice(wp.d)} ${(DAMAGE[wp.t] || '').toLowerCase()}${wp.vers ? `, двумя руками ${dice(wp.vers)}` : ''}`);
            add('Оружие', `${wp.cat === 'martial' ? 'воинское' : 'простое'}, ${wp.range === 'melee' ? 'рукопашное' : 'дальнобойное'}`);
            if (wp.rng)
                add('Дистанция', `${wp.rng[0]} футов, дальше до ${wp.rng[1]} футов с помехой`);
            if ((_e = wp.props) === null || _e === void 0 ? void 0 : _e.length)
                add('Свойства', wp.props.map((p) => `${PROPS[p] || p}: ${PROP_TEXT[p] || ''}`).join('; '));
        }
        const ar = rec.armor;
        if (ar && rec.cat === 'armor') {
            add('Класс Доспеха', `${ar.ac}${ar.dex === true ? ' + модификатор Ловкости' : ar.dex ? ' + модификатор Ловкости, не больше 2' : ''}`);
            add('Доспех', { light: 'лёгкий', medium: 'средний', heavy: 'тяжёлый' }[(ar.cat)] || '');
            if (ar.str)
                add('Сила', `нужна ${ar.str}, иначе скорость меньше на 10 футов`);
            if (ar.stealth === 'dis')
                add('Скрытность', 'с помехой');
        }
        if (ar && rec.cat === 'shield')
            add('Класс Доспеха', '+2, пока щит в руке');
        if (rec.cat === 'pack') {
            add('Внутри', rec.contains.map((x) => {
                var _a;
                const one = ctx.rules.items.get(x.id);
                return `${(_a = one === null || one === void 0 ? void 0 : one.n) !== null && _a !== void 0 ? _a : x.id}${x.n > 1 ? ` × ${x.n}` : ''}`;
            }).join(', '));
        }
    }
    else
        add('Вес', 'не считается');
    return dl;
}
function actPrice(a) {
    const p = (a.pay || [])[0];
    const ch = (n) => plural(n, 'заряд', 'заряда', 'зарядов');
    if ((p === null || p === void 0 ? void 0 : p.charges) === 'n')
        return `${p.min}–${p.max} ${ch(p.max)}, круг растёт`;
    if ((p === null || p === void 0 ? void 0 : p.charges) !== undefined)
        return `${p.charges} ${ch(Number(p.charges))}`;
    if (p === null || p === void 0 ? void 0 : p.res)
        return 'из общего запаса';
    if (a.use) {
        const on = [].concat(a.use.on);
        const times = a.use.n === 1 ? 'раз' : `${a.use.n} ${plural(a.use.n, 'раз', 'раза', 'раз')}`;
        return `${times} ${on.includes('never') ? 'всего' : on.includes('dawn') ? 'в день' : 'до отдыха'}`;
    }
    return 'сколько угодно';
}
function factsBase(ctx, it, rec, b, dl, add) {
    add('Основа', b.n);
    const sub = facts(ctx, { ...it, id: b.id, base: undefined, hid: undefined }, b);
    const kids = [...sub.children];
    for (let i = 0; i + 1 < kids.length; i += 2)
        if (kids[i].textContent !== 'Цена')
            dl.append(kids[i], kids[i + 1]);
    if (rec.cost)
        add('Цена', costWords(rec.cost));
    return dl;
}
function studyBlock(ctx, box, it, rec, show, out) {
    const wrap = el('div', 'bg-own bg-study');
    wrap.append(el('span', 'tk-field-n', 'Не изучено'));
    say(wrap, 'Что это и волшебная ли, пока неизвестно. Короткий отдых с вещью в руках занимает час и идёт по-настоящему: вернётся то, что возвращается после него. «Опознание» герой может наложить сам ячейкой или ритуалом (нужна жемчужина в сумке) или попросить другого, тогда оно ничего не стоит. Зелье можно пригубить. «Обнаружение магии» скажет только, волшебная ли она.');
    const how = el('div', 'tk-chips');
    let mode = 'rest';
    const HOW = ([
        ['rest', 'Короткий отдых', { how: 'rest' }],
        ['rested', 'Отдых уже был', { how: 'rest', rest: false }],
        ['spell-me', '«Опознание» ячейкой', { how: 'spell', by: 'me', via: 'slot' }],
        ['spell-ritual', '«Опознание» ритуалом', { how: 'spell', by: 'me', via: 'ritual' }],
        ['spell', '«Опознание» наложил другой', { how: 'spell' }],
        ['taste', 'Пригубить', { how: 'taste' }],
    ]);
    for (const [id, n] of HOW) {
        const b = btn('tk-chip', () => { mode = id; for (const x of how.children)
            x.classList.toggle('is-on', x === b); });
        b.textContent = n;
        b.classList.toggle('is-on', id === mode);
        how.append(b);
    }
    wrap.append(how, el('span', 'tk-field-n', 'Что сказал мастер: чем она оказалась?'));
    const study = (cmd) => {
        var _a, _b, _c;
        const extra = (_b = (_a = HOW.find((x) => x[0] === mode)) === null || _a === void 0 ? void 0 : _a[2]) !== null && _b !== void 0 ? _b : { how: mode };
        const pearl = extra.by === 'me' ? (((_c = ctx.hero.bag) === null || _c === void 0 ? void 0 : _c.items) || []).find((x) => x.id === 'pearl' || x.comp === 'identify') : undefined;
        const r = ctx.play({ t: 'item.study', uid: it.uid, ...extra, ...(pearl ? { comp: pearl.uid } : {}), ...cmd });
        if (r.no) {
            out.textContent = r.no.n;
            return;
        }
        ctx.redraw();
        show();
    };
    if (rec) {
        const yes = btn('go', () => study({ as: rec.id }));
        yes.textContent = `Изучить: это ${rec.n}`;
        wrap.append(yes);
    }
    else {
        const find = (el('input', 'bg-find'));
        find.type = 'search';
        find.placeholder = 'Название, например «кольцо защиты»';
        find.setAttribute('aria-label', 'Чем оказалась находка');
        const list = el('div', 'bg-pick bg-pick-short');
        find.addEventListener('input', () => {
            list.replaceChildren();
            const words = find.value.toLowerCase().replace(/ё/g, 'е').split(/\s+/).filter(Boolean);
            if (!words.length)
                return;
            const all = ([...ctx.rules.items.values()]);
            const found = all.filter((r) => words.every((w) => r.n.toLowerCase().replace(/ё/g, 'е').includes(w))).sort((a, b) => a.n.localeCompare(b.n, 'ru'));
            for (const r of found.slice(0, 12)) {
                const row = btn('bg-pick-r', () => study({ as: r.id }));
                row.dataset.id = r.id;
                row.append(el('span', 'bg-pick-n', r.n), el('small', 'bg-pick-h', r.magic ? 'волшебная' : CAT_WORDS[r.cat] || ''));
                list.append(row);
            }
        });
        const plain = btn('go go-soft', () => study({ magic: false }));
        plain.textContent = 'Обычная вещь, не волшебная';
        wrap.append(find, list, plain);
    }
    wrap.append(el('span', 'tk-field-n', '«Обнаружение магии»: что увидел мастер?'));
    const det = el('div', 'bg-count');
    for (const [v, n] of ([[true, 'Волшебная'], [false, 'Не волшебная']])) {
        const b = btn('go go-soft', () => {
            const r = ctx.play({ t: 'item.study', uid: it.uid, how: 'detect', magic: v });
            if (r.no) {
                out.textContent = r.no.n;
                return;
            }
            ctx.redraw();
            show();
        });
        b.textContent = n;
        if (it.mg === v)
            b.classList.add('is-on');
        det.append(b);
    }
    wrap.append(det);
    box.append(wrap);
}
function priceBlock(ctx, box, it, show, out) {
    var _a, _b, _c;
    const wrap = el('div', 'bg-own bg-sell');
    wrap.append(el('span', 'tk-field-n', 'Цена и продажа'));
    const sp = sellPrice(ctx.rules, it);
    const many = ((_a = it.n) !== null && _a !== void 0 ? _a : 1) > 1;
    if (sp.why === 'ask')
        say(wrap, 'Сколько за неё дадут, скажет мастер или торговец. Впишите цену за штуку в золотых.');
    else if (sp.why === 'price')
        say(wrap, `Мастер назвал цену: ${cpWords(sp.cp)}${many ? ' за штуку' : ''}.`);
    else if (sp.why === 'full')
        say(wrap, `Камни, украшения, искусство и товары продаются за полную цену: ${cpWords(sp.cp)}${many ? ' за штуку' : ''}.`);
    else
        say(wrap, `Снаряжение продаётся за половину цены: ${cpWords(sp.cp)}${many ? ' за штуку' : ''}. Если торговец даёт другую цену, впишите её.`);
    const rec0 = it.id !== undefined ? ctx.rules.items.get(it.id) : undefined;
    const hint = !it.hid && it.price === undefined ? priceHint(rec0) : undefined;
    if (hint)
        say(wrap, `Ориентир по книге мастера: ${hint.to === null ? `от ${num(hint.from)} зм` : `${num(hint.from)}–${num(hint.to)} зм`}${hint.half ? ' (расходуемая вещь стоит вдвое меньше обычной)' : ''}. Это совет, настоящую цену называет мастер или торговец.`);
    const row = el('div', 'bg-price ctl-row');
    const gp = (el('input', 'bg-find bg-price-in'));
    gp.type = 'number';
    gp.inputMode = 'decimal';
    gp.min = '0';
    gp.step = '0.01';
    gp.placeholder = 'Цена, зм';
    gp.setAttribute('aria-label', 'Цена за штуку в золотых');
    if (it.price !== undefined)
        gp.value = String(it.price);
    const save = btn('go go-soft', () => {
        const v = gp.value.trim() === '' ? undefined : Number(gp.value.replace(',', '.'));
        const r = ctx.play({ t: 'item.price', uid: it.uid, ...(v === undefined ? {} : { gp: v }) });
        if (r.no) {
            out.textContent = r.no.n;
            return;
        }
        ctx.redraw();
        show();
    });
    save.textContent = 'Записать цену';
    row.append(gp, save);
    wrap.append(row);
    if (sp.cp !== undefined) {
        const sell = (n, label) => {
            const b = btn('go', () => {
                var _a;
                if (!b.classList.contains('is-sure')) {
                    b.classList.add('is-sure');
                    b.textContent = `Точно продать за ${cpWords(sp.cp * n)}? Нажмите ещё раз`;
                    return;
                }
                const r = ctx.play({ t: 'item.sell', uid: it.uid, n });
                if (r.no) {
                    out.textContent = r.no.n;
                    return;
                }
                ctx.redraw();
                if (n < ((_a = it.n) !== null && _a !== void 0 ? _a : 1))
                    show();
                else
                    ctx.drawer.hide();
            });
            b.textContent = label;
            wrap.append(b);
        };
        if (many)
            sell(1, `Продать одну за ${cpWords(sp.cp)}`);
        sell((_b = it.n) !== null && _b !== void 0 ? _b : 1, many ? `Продать все ${num(it.n)} за ${cpWords(sp.cp * ((_c = it.n) !== null && _c !== void 0 ? _c : 1))}` : `Продать за ${cpWords(sp.cp)}`);
    }
    box.append(wrap);
}
const ADD_CATS = [
    { id: 'all', n: 'Всё', has: () => true },
    { id: 'weapon', n: 'Оружие', has: (r) => !r.magic && (r.cat === 'weapon' || r.cat === 'ammo') },
    { id: 'armor', n: 'Доспехи', has: (r) => !r.magic && (r.cat === 'armor' || r.cat === 'shield') },
    { id: 'magic', n: 'Для магии', has: (r) => r.cat === 'focus' || r.cat === 'potion' },
    { id: 'wonder', n: 'Волшебные вещи', has: (r) => !!r.magic },
    { id: 'treasure', n: 'Сокровища', has: (r) => ['gem', 'art', 'trade', 'trinket'].includes(r.cat) },
    { id: 'gear', n: 'Снаряжение', has: (r) => r.cat === 'gear' },
    { id: 'tool', n: 'Инструменты', has: (r) => r.cat === 'tool' },
    { id: 'pack', n: 'Наборы', has: (r) => r.cat === 'pack' },
];
export const normFind = (s) => String(s || '').toLowerCase().replace(/ё/g, 'е').replace(/[’'`]/g, '');
export const COLLATOR = new Intl.Collator('ru');
let LAST_FIND = null;
export const HIDDEN_BOOKS = ['adv-g'];
const PAGE = 40;
const PRICES = [
    { id: 'none', n: 'Цены в книге нет', has: (c) => c === undefined },
    { id: 'p1', n: 'Меньше золотой', has: (c) => c !== undefined && c < 100 },
    { id: 'p2', n: 'От 1 до 10 золотых', has: (c) => c !== undefined && c >= 100 && c < 1000 },
    { id: 'p3', n: 'От 10 до 100 золотых', has: (c) => c !== undefined && c >= 1000 && c < 10000 },
    { id: 'p4', n: 'От 100 до 1000 золотых', has: (c) => c !== undefined && c >= 10000 && c < 100000 },
    { id: 'p5', n: 'От 1000 золотых', has: (c) => c !== undefined && c >= 100000 },
];
const RARITIES = ['common', 'uncommon', 'rare', 'very-rare', 'legendary', 'artifact', 'varies', 'unknown'];
const FIND_CACHE = new WeakMap();
export function findIndex(items) {
    let idx = FIND_CACHE.get(items);
    if (!idx) {
        idx = [...items.values()].map((r) => { var _a; return ({ r, nm: normFind(r.n), hay: normFind(`${r.n} ${(_a = r.en) !== null && _a !== void 0 ? _a : ''}`), cp: r.cost ? costCopper(r.cost) : undefined }); })
            .sort((a, b) => COLLATOR.compare(a.r.n, b.r.n));
        FIND_CACHE.set(items, idx);
    }
    return idx;
}
export function findItems(idx, f) {
    var _a;
    const words = normFind((_a = f.q) !== null && _a !== void 0 ? _a : '').split(/\s+/).filter(Boolean);
    const want = ADD_CATS.find((c) => c.id === f.cat) || ADD_CATS[0];
    const price = PRICES.find((p) => p.id === f.price);
    const q = words.join(' ');
    const rank = (nm) => (nm === q ? 0 : nm.startsWith(q) ? 1 : words.every((w) => nm.split(/[\s(),:-]+/).some((x) => x.startsWith(w))) ? 2 : 3);
    const hits = idx.filter(({ r, nm, hay, cp }) => {
        var _a, _b, _c;
        if (HIDDEN_BOOKS.includes(r.book) && (!q || (q !== nm && q !== normFind((_a = r.en) !== null && _a !== void 0 ? _a : ''))))
            return false;
        if (!want.has(r))
            return false;
        if (f.rarity && ((_b = r.magic) === null || _b === void 0 ? void 0 : _b.rarity) !== f.rarity)
            return false;
        if (f.attune === 'yes' && !((_c = r.magic) === null || _c === void 0 ? void 0 : _c.attune))
            return false;
        if (f.attune === 'no' && !(r.magic && !r.magic.attune))
            return false;
        if (f.book && r.book !== f.book)
            return false;
        if (price && !price.has(cp))
            return false;
        return words.every((w) => hay.includes(w));
    });
    return words.length ? hits.map((h) => ({ h, k: rank(h.nm) })).sort((a, b) => a.k - b.k).map((x) => x.h) : hits;
}
function pickHint(ctx, r, q) {
    const bits = [];
    if (r.magic) {
        bits.push(r.magic.rarity === 'unknown' ? 'волшебная' : RARITY_WORDS[r.magic.rarity] || 'волшебная');
        if (r.magic.attune)
            bits.push('настройка');
    }
    else
        bits.push(CAT_WORDS[r.cat] || '');
    if (r.base)
        bits.push('основа на выбор');
    const c = costWords(r.cost);
    if (c)
        bits.push(c);
    const w = recWeight(ctx, r);
    if (w)
        bits.push(pounds(w));
    if (r.en && /[a-z]/.test(q))
        bits.push(r.en);
    return bits.filter(Boolean).join(' · ');
}
export function addSheet(ctx, keep = false) {
    const f = keep && LAST_FIND ? { ...LAST_FIND } : { q: '', cat: '', rarity: '', attune: '', book: '', price: '' };
    LAST_FIND = f;
    const idx = findIndex(ctx.rules.items);
    const shownN = findItems(idx, { q: '', cat: '', rarity: '', attune: '', book: '', price: '' }).length;
    ctx.drawer.show({
        title: 'Добавить вещь',
        sub: `${num(shownN)} ${plural(shownN, 'вещь', 'вещи', 'вещей')} из правил${idx.length > shownN ? '; вещи из книги приключения появятся, когда вы наберёте название целиком' : ''}`,
        body: (box) => {
            const top = el('div', 'bg-filters');
            const find = (el('input', 'bg-find'));
            find.type = 'search';
            find.placeholder = 'Название по-русски или по-английски';
            find.setAttribute('aria-label', 'Найти вещь по названию, русскому или английскому');
            find.autocomplete = 'off';
            find.value = f.q;
            const stat = el('div', 'bg-stat');
            const found = el('span', 'bg-found');
            const reset = btn('bg-reset', () => {
                Object.assign(f, { q: '', cat: '', rarity: '', attune: '', book: '', price: '' });
                find.value = '';
                for (const s of sels)
                    s.value = '';
                for (const s of sels)
                    s.classList.remove('is-on');
                fill(true);
            });
            reset.textContent = 'Сбросить всё';
            const toggle = btn('bg-fbtn', () => {
                const open = grid.hidden;
                grid.hidden = !open;
                toggle.setAttribute('aria-expanded', String(open));
            });
            toggle.setAttribute('aria-expanded', 'false');
            const active = () => [f.cat, f.rarity, f.attune, f.book, f.price].filter(Boolean).length;
            stat.append(found, reset, toggle);
            top.append(find, stat);
            const sels = [];
            const grid = el('div', 'bg-sels');
            grid.hidden = true;
            const select = (key, label, opts, any = 'Любая') => {
                const wrap = el('label', key === 'cat' ? 'bg-sel bg-sel-wide' : 'bg-sel');
                wrap.append(el('span', 'bg-sel-l', label));
                const s = (el('select', 'bg-sel-s'));
                s.dataset.key = key;
                s.append(new Option(any, ''), ...opts.map(([v, n]) => new Option(n, v)));
                s.value = f[key];
                s.classList.toggle('is-on', !!s.value);
                s.addEventListener('change', () => { f[key] = s.value; s.classList.toggle('is-on', !!s.value); fill(true); });
                sels.push(s);
                wrap.append(s);
                grid.append(wrap);
            };
            select('cat', 'Вид', ADD_CATS.filter((c) => c.id !== 'all').map((c) => [c.id, c.n]), 'Любой');
            select('rarity', 'Редкость', RARITIES.map((id) => [id, (RARITY_WORDS[id][0].toUpperCase() + RARITY_WORDS[id].slice(1))]));
            select('attune', 'Настройка', [['yes', 'Нужна настройка'], ['no', 'Волшебные без настройки']]);
            const byBook = new Map();
            for (const { r } of idx)
                if (r.book && !HIDDEN_BOOKS.includes(r.book))
                    byBook.set(r.book, (byBook.get(r.book) || 0) + 1);
            const bookName = (b) => { var _a, _b; return (_b = (_a = (BOOKS)[b]) === null || _a === void 0 ? void 0 : _a.n) !== null && _b !== void 0 ? _b : b.toUpperCase(); };
            select('book', 'Книга', [...byBook].sort((a, b) => COLLATOR.compare(bookName(a[0]), bookName(b[0]))).map(([b, n]) => [b, `${bookName(b)} · ${n}`]));
            select('price', 'Цена', PRICES.map((p) => [p.id, p.n]));
            const list = el('div', 'bg-pick');
            let hits = [];
            let shown = 0;
            const more = btn('go go-soft bg-more', () => { draw(); });
            const draw = () => {
                more.remove();
                for (const { r } of hits.slice(shown, shown + PAGE)) {
                    const row = btn('bg-pick-r', () => pickSheet(ctx, r));
                    row.dataset.id = r.id;
                    row.append(el('span', 'bg-pick-n', r.n), el('small', 'bg-pick-h', pickHint(ctx, r, normFind(f.q))));
                    list.append(row);
                }
                shown = Math.min(hits.length, shown + PAGE);
                if (shown < hits.length) {
                    more.textContent = `Показать ещё ${Math.min(PAGE, hits.length - shown)} из ${num(hits.length - shown)}`;
                    list.append(more);
                }
            };
            const fill = (toTop) => {
                hits = findItems(idx, f);
                list.replaceChildren();
                shown = 0;
                found.textContent = hits.length ? `Найдено: ${num(hits.length)}` : 'Ничего не найдено';
                reset.hidden = !(f.q || active());
                toggle.textContent = active() ? `Фильтры · ${active()}` : 'Фильтры';
                toggle.classList.toggle('is-on', active() > 0);
                if (!hits.length)
                    list.append(el('p', 'drawer-foot', 'Такой вещи в правилах нет: сбросьте условия или впишите её своей ниже.'));
                draw();
                if (toTop)
                    box.scrollTop = 0;
            };
            find.addEventListener('input', () => { f.q = find.value; fill(true); });
            fill();
            const own = el('div', 'bg-own bg-own-add');
            own.append(el('span', 'tk-field-n', 'Нашли что-то или своя вещь: впишите, как она выглядит'));
            const name = (el('input', 'bg-find'));
            name.placeholder = 'Например, «шкатулка с кольцами»';
            name.maxLength = 80;
            name.setAttribute('aria-label', 'Название своей вещи');
            const out = el('p', 'drawer-foot');
            const put = btn('go go-soft', () => {
                const r = ctx.play({ t: 'item.add', name: name.value.trim() });
                if (r.no) {
                    out.textContent = r.no.n;
                    return;
                }
                out.textContent = `«${name.value.trim()}» в сумке.`;
                name.value = '';
                ctx.redraw();
            });
            put.textContent = 'Положить свою вещь';
            const findIt = btn(isV2() ? 'go go-soft' : 'go', () => {
                const r = ctx.play({ t: 'item.add', name: name.value.trim(), hid: true });
                if (r.no) {
                    out.textContent = r.no.n;
                    return;
                }
                out.textContent = `«${name.value.trim()}» в сумке: не изучено.`;
                name.value = '';
                ctx.redraw();
            });
            findIt.textContent = 'Нашёл: положить как неизученную находку';
            own.append(name, findIt, put, out);
            box.append(top, grid, list, own);
        },
    });
}
function pickSheet(ctx, rec, baseId) {
    if (rec.base && baseId === undefined)
        return baseSheet(ctx, rec);
    const n = rec.qty > 1 ? rec.qty : 1;
    const extra = baseId !== undefined ? { base: baseId } : {};
    ctx.drawer.push({
        title: rec.n,
        sub: CAT_WORDS[rec.cat] || '',
        body: (box) => {
            var _a, _b;
            box.append(facts(ctx, { id: rec.id, n: n > 1 ? n : undefined, ...extra }, rec));
            if (rec.cat === 'focus')
                say(box, FOCUS_WORDS[rec.focus] || '');
            textBlock(box, {}, rec);
            const out = el('p', 'drawer-foot bg-out');
            const put = btn('go go-soft', () => {
                const r = ctx.play({ t: 'item.add', id: rec.id, ...extra, ...(n > 1 ? { n } : {}) });
                if (r.no) {
                    out.textContent = r.no.n;
                    return;
                }
                ctx.redraw();
                out.textContent = `${rec.n}: в сумке.`;
            });
            put.textContent = n > 1 ? `Положить в сумку (${n} ${plural(n, 'штука', 'штуки', 'штук')})` : 'Положить в сумку';
            const cost = costCopper(rec.cost);
            const plan = cost ? payPlan(((_a = ctx.hero.bag) === null || _a === void 0 ? void 0 : _a.money) || {}, cost) : null;
            const buy = btn('go', () => {
                var _a;
                if (!plan)
                    return;
                if (ctx.play({ t: 'money.add', ...plan }).no)
                    return;
                ctx.play({ t: 'item.add', id: rec.id, ...extra, ...(n > 1 ? { n } : {}) });
                ctx.redraw();
                out.textContent = `${rec.n}: куплено, в сумке.`;
                buy.disabled = !payPlan(((_a = ctx.hero.bag) === null || _a === void 0 ? void 0 : _a.money) || {}, cost);
            });
            buy.textContent = `Купить за ${costWords(rec.cost)}`;
            const top = actsOf(box);
            if (cost) {
                buy.disabled = !plan;
                top.append(buy);
            }
            top.append(put);
            if (cost && !plan)
                top.append(el('p', 'drawer-foot', `Денег на это нет: в кошельке ${num(inCopper((_b = ctx.hero.bag) === null || _b === void 0 ? void 0 : _b.money) / 100)} в золоте. Если вещь у вас уже есть, нажмите «Положить в сумку».`));
            top.append(out);
        },
    });
}
function baseSheet(ctx, rec) {
    const all = ([...ctx.rules.items.values()]);
    const of = rec.base.of ? rec.base.of.map((id) => ctx.rules.items.get(id)).filter(Boolean)
        : all.filter((b) => !b.magic && b.cat === rec.base.cat);
    if (of.length === 1)
        return pickSheet(ctx, rec, of[0].id);
    ctx.drawer.push({
        title: rec.n,
        sub: 'из чего она?',
        body: (box) => {
            say(box, `Это волшебная вещь поверх обычной: ${{ weapon: 'выберите оружие', armor: 'выберите доспех', shield: 'это щит', ammo: 'выберите боеприпасы', focus: 'выберите фокусировку' }[(rec.base.cat)] || 'выберите основу'}.`);
            const list = el('div', 'bg-pick');
            for (const b of of.sort((a, c) => a.n.localeCompare(c.n, 'ru'))) {
                const row = btn('bg-pick-r', () => pickSheet(ctx, rec, b.id));
                row.dataset.id = b.id;
                row.append(el('span', 'bg-pick-n', b.n), el('small', 'bg-pick-h', CAT_WORDS[b.cat] || ''));
                list.append(row);
            }
            box.append(list);
        },
    });
}
