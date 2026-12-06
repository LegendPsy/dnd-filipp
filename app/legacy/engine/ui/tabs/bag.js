// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: engine/ui/tabs/bag.js
import { DAMAGE, COINS } from '../../format/dict.js';
import { sellPrice } from '../../core/things.js';
import { icon } from '../icons.js';
import { coins, costWords, num, pounds, plural, COIN_WORDS } from '../words.js';
import { el, btn, say } from './parts.js';
const GROUPS = [
    { id: 'on', n: 'На себе и в руках' },
    { id: 'comp', n: 'Компоненты заклинаний' },
    { id: 'weapon', n: 'Оружие и боеприпасы' },
    { id: 'armor', n: 'Доспехи' },
    { id: 'magic', n: 'Магия' },
    { id: 'treasure', n: 'Сокровища' },
    { id: 'tool', n: 'Инструменты' },
    { id: 'gear', n: 'Снаряжение' },
];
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
    const top = el('div', 'bg-top');
    const sums = el('div', 'row bg-sums');
    sums.append(moneyTile(ctx), loadTile(ctx));
    top.append(sums);
    const need = compNeeds(ctx);
    if (need.length)
        top.append(compTile(ctx, need));
    box.append(top);
    const list = el('section', 'bg-list');
    const head = el('div', 'bg-lhead');
    const count = (((_a = ctx.hero.bag) === null || _a === void 0 ? void 0 : _a.items) || []).length;
    head.append(el('h2', 'bg-title', `В сумке · ${count} ${plural(count, 'вещь', 'вещи', 'вещей')}`));
    const add = btn('bg-add', () => addSheet(ctx));
    add.append(el('span', 'bg-add-plus', '+'), 'Добавить вещь');
    head.append(add);
    const scroll = el('div', 'bg-scroll');
    fillList(ctx, scroll);
    list.append(head, scroll);
    box.append(list);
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
    var _a, _b;
    const items = (((_a = ctx.hero.bag) === null || _a === void 0 ? void 0 : _a.items) || []).reduce((s, it) => s + weightOf(ctx, it), 0);
    const coinsN = Object.values(((_b = ctx.hero.bag) === null || _b === void 0 ? void 0 : _b.money) || {}).reduce((s, v) => s + v, 0);
    return items + coinsN / 50;
}
function groupOf(ctx, it) {
    var _a;
    if (it.eq !== undefined)
        return 'on';
    if (it.comp !== undefined)
        return 'comp';
    const cat = (_a = recOf(ctx, it)) === null || _a === void 0 ? void 0 : _a.cat;
    if (cat === 'weapon' || cat === 'ammo')
        return 'weapon';
    if (cat === 'armor' || cat === 'shield')
        return 'armor';
    if (['focus', 'potion', 'scroll', 'ring', 'wand', 'rod', 'staff', 'wondrous'].includes(cat))
        return 'magic';
    if (['gem', 'art', 'trade', 'trinket'].includes(cat))
        return 'treasure';
    if (cat === 'tool')
        return 'tool';
    return 'gear';
}
const inCopper = (money) => Object.entries(money || {}).reduce((s, [k, v]) => s + v * ((COINS)[k] || 0), 0);
function moneyTile(ctx) {
    var _a;
    const money = ((_a = ctx.hero.bag) === null || _a === void 0 ? void 0 : _a.money) || {};
    const b = btn('bg-sum bg-money', () => moneySheet(ctx));
    b.append(el('span', 'bg-sum-l', 'Деньги'));
    const v = el('span', 'bg-sum-v');
    v.append(el('b', '', num(money.gp || 0)), el('small', '', plural(money.gp || 0, 'золотая', 'золотые', 'золотых')));
    b.append(v);
    const rest = ['pp', 'ep', 'sp', 'cp'].filter((k) => money[k]).map((k) => coins(money[k], k));
    b.append(el('span', 'bg-sum-h', rest.length ? rest.join(', ') : 'других монет нет'));
    return b;
}
function moneySheet(ctx) {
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
function loadTile(ctx) {
    const have = carried(ctx);
    const max = ctx.sheet.carry;
    const b = btn('bg-sum bg-load', () => ctx.drawer.show({
        title: 'Груз', sub: `${pounds(have)} из ${pounds(max)}`,
        body: (box) => {
            say(box, `Нести можно до ${pounds(max)}: это Сила × 15. Больше нести нельзя. Толкать, тащить волоком или поднимать можно вдвое больше, ${pounds(max * 2)}, но, пока везёте больше, чем можете нести, скорость падает до 5 футов.`);
            say(box, 'Считается вес всех вещей в списке, и надетых тоже, и монет: пятьдесят штук весят фунт. Свои вещи веса не имеют: если вещь тяжёлая, скажите мастеру.');
        },
    }));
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
function compNeeds(ctx) {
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
    t.append(el('span', 'bg-comp-n', 'Компоненты заклинаний'), el('span', 'bg-comp-v', got === need.length ? `все ${need.length} в сумке` : `в сумке ${got} из ${need.length}: нажмите, чтобы положить`));
    b.append(t);
    return b;
}
function compSheet(ctx) {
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
                t.append(el('b', '', x.rec.n), el('span', '', compWords(x.rec)), el('small', '', x.rec.mat.eat ? 'заклинание его расходует: после наложения нужен новый' : 'заклинание его не тратит'));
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
function fillList(ctx, scroll) {
    var _a;
    const items = ((_a = ctx.hero.bag) === null || _a === void 0 ? void 0 : _a.items) || [];
    if (!items.length) {
        scroll.append(el('p', 'bg-empty', 'Сумка пуста. Нажмите «Добавить вещь».'));
        return;
    }
    for (const g of GROUPS) {
        const mine = items.filter((it) => groupOf(ctx, it) === g.id);
        if (!mine.length)
            continue;
        const sec = el('div', 'bg-group');
        sec.dataset.group = g.id;
        sec.append(el('h3', 'bg-gname', g.n));
        for (const it of mine)
            sec.append(itemRow(ctx, it));
        scroll.append(sec);
    }
}
function itemRow(ctx, it) {
    var _a;
    const rec = recOf(ctx, it);
    const b = btn('bg-it', () => itemSheet(ctx, it.uid));
    b.dataset.uid = it.uid;
    const t = el('span', 'bg-it-t');
    t.append(el('span', 'bg-it-n', nameOf(ctx, it)));
    const tag = tagOf(ctx, it, rec);
    if (tag)
        t.append(el('span', 'bg-it-h', tag));
    b.append(t);
    const side = el('span', 'bg-it-side');
    if (((_a = it.n) !== null && _a !== void 0 ? _a : 1) > 1)
        side.append(el('b', 'bg-it-q', `× ${num(it.n)}`));
    const w = weightOf(ctx, it);
    if (w)
        side.append(el('small', 'bg-it-w', pounds(w)));
    b.append(side);
    return b;
}
function tagOf(ctx, it, rec) {
    var _a, _b;
    if (it.hid)
        return it.mg === true ? 'волшебная, не изучено' : it.mg === false ? 'не волшебная, не изучено' : 'не изучено';
    if (it.eq !== undefined)
        return SLOT_WORDS[it.eq] || 'надето';
    if (it.comp !== undefined)
        return `для «${(_b = (_a = ctx.rules.spells.get(it.comp)) === null || _a === void 0 ? void 0 : _a.n) !== null && _b !== void 0 ? _b : it.comp}»`;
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
function itemSheet(ctx, uid) {
    const show = () => {
        var _a;
        const it = (((_a = ctx.hero.bag) === null || _a === void 0 ? void 0 : _a.items) || []).find((x) => x.uid === uid);
        if (!it) {
            ctx.drawer.hide();
            return;
        }
        const rec = recOf(ctx, it);
        ctx.drawer.show({
            title: nameOf(ctx, it),
            sub: [it.hid ? 'не изучено' : rec ? CAT_WORDS[rec.cat] : 'своя вещь', it.eq !== undefined ? SLOT_WORDS[it.eq] : ''].filter(Boolean).join(' · '),
            body: (box) => {
                var _a, _b;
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
                if (rec === null || rec === void 0 ? void 0 : rec.note)
                    say(box, rec.note[0].toUpperCase() + rec.note.slice(1) + '.');
                const out = el('p', 'drawer-foot bg-out');
                if (it.eq === undefined && (rec === null || rec === void 0 ? void 0 : rec.cat) !== 'pack') {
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
                if ((rec === null || rec === void 0 ? void 0 : rec.cat) === 'pack') {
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
                if (it.eq !== undefined) {
                    const off = btn('go go-soft', () => {
                        const r = ctx.play({ t: 'item.off', uid });
                        if (r.no) {
                            out.textContent = r.no.n;
                            return;
                        }
                        ctx.redraw();
                        show();
                    });
                    off.textContent = 'Снять и убрать в сумку';
                    box.append(off);
                }
                if (it.hid)
                    studyBlock(ctx, box, it, rec, show, out);
                priceBlock(ctx, box, it, show, out);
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
                drop.textContent = ((_b = it.n) !== null && _b !== void 0 ? _b : 1) > 1 ? 'Выбросить все' : 'Выбросить';
                box.append(drop, out);
            },
        });
    };
    show();
}
export function facts(ctx, it, rec) {
    var _a, _b, _c;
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
    }
    if (rec && it.base !== undefined && !rec.weapon && !rec.armor) {
        const b = ctx.rules.items.get(it.base);
        if (b)
            return factsBase(ctx, it, rec, b, dl, add);
    }
    if (rec) {
        if (!it.hid)
            add('Цена', costWords(rec.cost) + (rec.qty > 1 ? ` за ${rec.qty} ${plural(rec.qty, 'штуку', 'штуки', 'штук')}` : ((_a = it.n) !== null && _a !== void 0 ? _a : 1) > 1 ? ' за штуку' : ''));
        const w = weightOf(ctx, it);
        add('Вес', w ? pounds(w) + (((_b = it.n) !== null && _b !== void 0 ? _b : 1) > 1 ? ` за ${num(it.n)} ${plural(it.n, 'штуку', 'штуки', 'штук')}` : '') : '');
        const wp = rec.weapon;
        if (wp) {
            add('Урон', `${dice(wp.d)} ${(DAMAGE[wp.t] || '').toLowerCase()}${wp.vers ? `, двумя руками ${dice(wp.vers)}` : ''}`);
            add('Оружие', `${wp.cat === 'martial' ? 'воинское' : 'простое'}, ${wp.range === 'melee' ? 'рукопашное' : 'дальнобойное'}`);
            if (wp.rng)
                add('Дистанция', `${wp.rng[0]} футов, дальше до ${wp.rng[1]} футов с помехой`);
            if ((_c = wp.props) === null || _c === void 0 ? void 0 : _c.length)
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
    say(wrap, 'Что это и волшебная ли, пока неизвестно. Узнать можно за короткий отдых, держа вещь в руках, или заклинанием «Опознание». Зелье можно пригубить. «Обнаружение магии» скажет только, волшебная ли она.');
    const how = el('div', 'tk-chips');
    let mode = 'rest';
    const HOW = [['rest', 'Короткий отдых'], ['spell', '«Опознание»'], ['taste', 'Пригубить']];
    for (const [id, n] of HOW) {
        const b = btn('tk-chip', () => { mode = id; for (const x of how.children)
            x.classList.toggle('is-on', x === b); });
        b.textContent = n;
        b.classList.toggle('is-on', id === mode);
        how.append(b);
    }
    wrap.append(how, el('span', 'tk-field-n', 'Что сказал мастер: чем она оказалась?'));
    const study = (cmd) => {
        const r = ctx.play({ t: 'item.study', uid: it.uid, how: mode, ...cmd });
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
        say(wrap, 'Сколько за неё дадут, скажет мастер или торговец. Впиши цену за штуку в золотых.');
    else if (sp.why === 'price')
        say(wrap, `Мастер назвал цену: ${cpWords(sp.cp)}${many ? ' за штуку' : ''}.`);
    else if (sp.why === 'full')
        say(wrap, `Камни, украшения, искусство и товары продаются за полную цену: ${cpWords(sp.cp)}${many ? ' за штуку' : ''}.`);
    else
        say(wrap, `Снаряжение продаётся за половину цены: ${cpWords(sp.cp)}${many ? ' за штуку' : ''}. Если торговец даёт другую цену, впиши её.`);
    const row = el('div', 'bg-price');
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
function addSheet(ctx) {
    var _a, _b, _c, _d;
    let q = '';
    let cat = 'all';
    ctx.drawer.show({
        title: 'Добавить вещь',
        sub: `${(_a = ctx.rules.items.size) !== null && _a !== void 0 ? _a : [...(_d = (_c = (_b = ctx.rules.items).values) === null || _c === void 0 ? void 0 : _c.call(_b)) !== null && _d !== void 0 ? _d : []].length} вещей из правил`,
        body: (box) => {
            const find = (el('input', 'bg-find'));
            find.type = 'search';
            find.placeholder = 'Название, например «верёвка»';
            find.setAttribute('aria-label', 'Найти вещь по названию');
            const chips = el('div', 'tk-chips bg-cats');
            const list = el('div', 'bg-pick');
            const fill = () => {
                list.replaceChildren();
                const all = ([...ctx.rules.items.values()]);
                const want = ADD_CATS.find((c) => c.id === cat) || ADD_CATS[0];
                const words = q.toLowerCase().replace(/ё/g, 'е').split(/\s+/).filter(Boolean);
                const found = all.filter((r) => want.has(r) && words.every((w) => r.n.toLowerCase().replace(/ё/g, 'е').includes(w)))
                    .sort((a, b) => a.n.localeCompare(b.n, 'ru'));
                for (const r of found.slice(0, 60)) {
                    const row = btn('bg-pick-r', () => pickSheet(ctx, r));
                    row.dataset.id = r.id;
                    row.append(el('span', 'bg-pick-n', r.n), el('small', 'bg-pick-h', [costWords(r.cost), recWeight(ctx, r) ? pounds(recWeight(ctx, r)) : ''].filter(Boolean).join(' · ')));
                    list.append(row);
                }
                if (found.length > 60)
                    list.append(el('p', 'drawer-foot', `Ещё ${found.length - 60}: уточните название.`));
                if (!found.length)
                    list.append(el('p', 'drawer-foot', 'Такой вещи в правилах нет. Впишите её своей ниже.'));
            };
            for (const c of ADD_CATS) {
                const b = btn('tk-chip', () => { cat = c.id; for (const x of chips.children)
                    x.classList.toggle('is-on', x === b); fill(); });
                b.textContent = c.n;
                b.classList.toggle('is-on', c.id === cat);
                chips.append(b);
            }
            find.addEventListener('input', () => { q = find.value; fill(); });
            fill();
            const own = el('div', 'bg-own');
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
            const findIt = btn('go', () => {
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
            box.append(find, chips, list, own);
        },
    });
}
function pickSheet(ctx, rec, baseId) {
    if (rec.base && baseId === undefined)
        return baseSheet(ctx, rec);
    const n = rec.qty > 1 ? rec.qty : 1;
    const extra = baseId !== undefined ? { base: baseId } : {};
    ctx.drawer.show({
        title: rec.n,
        sub: CAT_WORDS[rec.cat] || '',
        body: (box) => {
            var _a, _b;
            box.append(facts(ctx, { id: rec.id, n: n > 1 ? n : undefined, ...extra }, rec));
            if (rec.cat === 'focus')
                say(box, FOCUS_WORDS[rec.focus] || '');
            if (rec.note)
                say(box, rec.note[0].toUpperCase() + rec.note.slice(1) + '.');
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
            if (cost) {
                buy.disabled = !plan;
                box.append(buy);
                if (!plan)
                    box.append(el('p', 'drawer-foot', `Денег на это нет: в кошельке ${num(inCopper((_b = ctx.hero.bag) === null || _b === void 0 ? void 0 : _b.money) / 100)} в золоте. Если вещь у вас уже есть, нажмите «Положить в сумку».`));
            }
            const back = btn('go go-soft', () => addSheet(ctx));
            back.textContent = 'Назад к списку';
            box.append(put, out, back);
        },
    });
}
function baseSheet(ctx, rec) {
    const all = ([...ctx.rules.items.values()]);
    const of = rec.base.of ? rec.base.of.map((id) => ctx.rules.items.get(id)).filter(Boolean)
        : all.filter((b) => !b.magic && b.cat === rec.base.cat);
    if (of.length === 1)
        return pickSheet(ctx, rec, of[0].id);
    ctx.drawer.show({
        title: rec.n,
        sub: 'из чего она?',
        body: (box) => {
            say(box, `Это волшебная вещь поверх обычной: ${{ weapon: 'выбери оружие', armor: 'выбери доспех', shield: 'это щит', ammo: 'выбери боеприпасы', focus: 'выбери фокусировку' }[(rec.base.cat)] || 'выбери основу'}.`);
            const list = el('div', 'bg-pick');
            for (const b of of.sort((a, c) => a.n.localeCompare(c.n, 'ru'))) {
                const row = btn('bg-pick-r', () => pickSheet(ctx, rec, b.id));
                row.dataset.id = b.id;
                row.append(el('span', 'bg-pick-n', b.n), el('small', 'bg-pick-h', CAT_WORDS[b.cat] || ''));
                list.append(row);
            }
            const back = btn('go go-soft', () => addSheet(ctx));
            back.textContent = 'Назад к списку';
            box.append(list, back);
        },
    });
}
