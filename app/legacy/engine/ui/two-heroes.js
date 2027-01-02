// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: engine/ui/two-heroes.js
import { derive } from '../core/derive.js';
import { faceOf } from '../core/pile.js';
import { thingName } from '../core/spend.js';
import { CONDITIONS } from '../format/dict.js';
import { heroLine } from './hero-words.js';
import { notice } from './ask-box.js';
import { COIN_WORDS, coins } from './words.js';
import { el } from './tabs/parts.js';
import { since } from './party-mates.js';
const NAMES = 3;
const NONE = 'нет';
function extra(mine, theirs, rules) {
    var _a, _b, _c, _d, _e;
    const left = new Map();
    for (const it of mine) {
        const k = faceOf(it), was = left.get(k);
        left.set(k, { n: it.hid ? 'Неизученная вещь' : it.name || ((_c = (_b = (_a = rules.items) === null || _a === void 0 ? void 0 : _a.get) === null || _b === void 0 ? void 0 : _b.call(_a, it.id)) === null || _c === void 0 ? void 0 : _c.n) || 'Вещь', q: ((was === null || was === void 0 ? void 0 : was.q) || 0) + ((_d = it.n) !== null && _d !== void 0 ? _d : 1) });
    }
    for (const it of theirs) {
        const x = left.get(faceOf(it));
        if (x)
            x.q -= (_e = it.n) !== null && _e !== void 0 ? _e : 1;
    }
    const list = [...left.values()].filter((x) => x.q > 0).map((x) => (x.q > 1 ? `${x.n} (${x.q})` : x.n));
    return list.length > NAMES ? `${list.slice(0, NAMES).join(', ')} и ещё ${list.length - NAMES}` : list.join(', ');
}
export function differ(a, b, rules) {
    var _a, _b, _c, _d, _e;
    const rows = [];
    const add = (n, x, y) => { if (x !== y)
        rows.push({ n, a: x || NONE, b: y || NONE }); };
    const A = derive(a, rules), B = derive(b, rules);
    const both = (n, f) => add(n, f(a, A), f(b, B));
    both('Уровень', (h) => heroLine(h));
    both('Хиты', (_, s) => { var _a, _b, _c, _d, _e; return `${(_b = (_a = s.hp) === null || _a === void 0 ? void 0 : _a.cur) !== null && _b !== void 0 ? _b : 0} из ${(_d = (_c = s.hp) === null || _c === void 0 ? void 0 : _c.max) !== null && _d !== void 0 ? _d : 0}${((_e = s.hp) === null || _e === void 0 ? void 0 : _e.temp) ? ` и ${s.hp.temp} временных` : ''}`; });
    both('Кости хитов', (_, s) => Object.entries(s.hd || {}).map(([d, x]) => `к${d}: ${x.max - x.used} из ${x.max}`).join(', '));
    const slot = (s, lvl) => { const x = (s.slots || []).find((y) => y.lvl === lvl); return x ? `${x.left} из ${x.max}` : ''; };
    for (let lvl = 1; lvl <= 9; lvl++)
        add(`Ячейки ${lvl} круга`, slot(A, lvl), slot(B, lvl));
    both('Ячейки договора', (_, s) => (s.pact ? `${s.pact.left} из ${s.pact.n}` : ''));
    const left = (x) => (x ? `${x.left} из ${x.max}` : '');
    for (const id of new Set([...Object.keys(A.res || {}), ...Object.keys(B.res || {})])) {
        const x = (_a = A.res) === null || _a === void 0 ? void 0 : _a[id], y = (_b = B.res) === null || _b === void 0 ? void 0 : _b[id];
        add((x || y).n || ((_c = (x || y).src) === null || _c === void 0 ? void 0 : _c.n) || 'Запас', left(x), left(y));
    }
    both('Состояния', (h) => { var _a, _b; return [...(((_a = h.state) === null || _a === void 0 ? void 0 : _a.cond) || []).map((c) => (CONDITIONS)[c.id] || c.id), ...(((_b = h.state) === null || _b === void 0 ? void 0 : _b.exh) ? [`Истощение ${h.state.exh}`] : [])].join(', '); });
    both('Действует', (h) => { var _a; return (((_a = h.state) === null || _a === void 0 ? void 0 : _a.act) || []).map((x) => { var _a, _b, _c, _d, _e, _f, _g; return thingName(rules, x) || x.n || ((_c = (_b = (_a = rules.spells) === null || _a === void 0 ? void 0 : _a.get) === null || _b === void 0 ? void 0 : _b.call(_a, x.spell || x.id)) === null || _c === void 0 ? void 0 : _c.n) || ((_g = (_f = (_e = (_d = rules.acts) === null || _d === void 0 ? void 0 : _d.get) === null || _e === void 0 ? void 0 : _e.call(_d, x.id)) === null || _f === void 0 ? void 0 : _f.a) === null || _g === void 0 ? void 0 : _g.n) || ''; }).filter(Boolean).join(', '); });
    both('Монеты', (h) => Object.keys(COIN_WORDS).filter((c) => { var _a, _b; return (_b = (_a = h.bag) === null || _a === void 0 ? void 0 : _a.money) === null || _b === void 0 ? void 0 : _b[c]; }).map((c) => coins(h.bag.money[c], c)).join(', '));
    const ia = ((_d = a.bag) === null || _d === void 0 ? void 0 : _d.items) || [], ib = ((_e = b.bag) === null || _e === void 0 ? void 0 : _e.items) || [];
    add('Вещи, которых нет в другом', extra(ia, ib, rules), extra(ib, ia, rules));
    if (!rows.length)
        rows.push({ n: 'Записи и выбор', a: 'свои', b: 'свои' });
    return rows;
}
export function askTwo(from, o) {
    const where = o.two.tab ? 'В другой вкладке' : 'На другом';
    const grid = el('div', 'two-h');
    const line = (cls, cells) => { const r = el('div', 'two-h-r ' + cls); r.append(...cells.map((x) => el('span', '', x))); grid.append(r); };
    const when = (t) => (t ? since(new Date(t).toISOString()) : '');
    line('is-top', ['', 'Здесь', where]);
    if (o.two.mine && o.two.wrote)
        line('', ['Последний ход', when(o.two.mine), when(o.two.wrote)]);
    for (const r of differ(o.here, o.two.hero, o.rules))
        line('', [r.n, r.a, r.b]);
    const body = el('div', 'ask-t');
    body.append(grid, el('p', 'drawer-text', 'Передумаете: «Отменить» вернёт этот лист.'));
    return notice(from, {
        title: 'Какой лист оставить?',
        sub: o.two.tab ? 'Героем играли в двух вкладках сразу, и листы разошлись.' : 'Героем играли на двух устройствах сразу, и листы разошлись.',
        body, no: 'Оставить этот', yes: 'Взять другой', onYes: () => o.pick(true), onNo: () => o.pick(false),
    });
}
