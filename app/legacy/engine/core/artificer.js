// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: engine/core/artificer.js
import { ARMOR_PARTS } from '../format/dict.js';
import { actRec } from './ctx.js';
export const SUIT = 'arcane-armor', CANNON = 'eldritch-cannon', CANNON_KIND = 'cannon-kind', SHELF = 'experimental-elixir', STORED = 'spell-storing-spell';
const bagOf = (hero) => { var _a; return ((_a = hero.bag) === null || _a === void 0 ? void 0 : _a.items) || []; };
const recOf = (rules, it) => { var _a; return rules.items.get((_a = it.id) !== null && _a !== void 0 ? _a : it.base); };
export const wornArmor = (hero) => bagOf(hero).find((x) => x.eq === 'armor');
export function idleAct(hero, rules, a) {
    var _a, _b, _c, _d;
    const eff = a.src === 'act' ? (_b = (_a = rules.acts.get(a.id)) === null || _a === void 0 ? void 0 : _a.a) === null || _b === void 0 ? void 0 : _b.eff : null;
    if (!eff || !(eff.on || eff.suit) || ((_c = a.opts) === null || _c === void 0 ? void 0 : _c.uid) === undefined)
        return false;
    const it = bagOf(hero).find((x) => x.uid === a.opts.uid);
    if (!it)
        return true;
    if (!['armor', 'shield'].includes((_d = recOf(rules, it)) === null || _d === void 0 ? void 0 : _d.cat))
        return false;
    if (!it.eq)
        return true;
    return !!a.opts.part && a.opts.part !== 'chest' && !suitOn(hero, rules);
}
export function suitOn(hero, rules) {
    var _a;
    const a = (((_a = hero.state) === null || _a === void 0 ? void 0 : _a.act) || []).find((x) => x.id === SUIT);
    return !!a && !idleAct(hero, rules, a);
}
export const suitParts = (hero, rules, sheet) => { var _a, _b; return (((_a = sheet.x) === null || _a === void 0 ? void 0 : _a.armor_infusions) || 0) > 0 && suitOn(hero, rules) && !!wornArmor(hero) && !((_b = recOf(rules, wornArmor(hero))) === null || _b === void 0 ? void 0 : _b.magic); };
function itemFits(rules, on, it) {
    var _a, _b, _c;
    const rec = recOf(rules, it);
    if (!rec || rec.magic || it.hid || it.via)
        return false;
    if ((_a = on.ids) === null || _a === void 0 ? void 0 : _a.includes(rec.id))
        return true;
    return !!((_b = on.cat) === null || _b === void 0 ? void 0 : _b.includes(rec.cat)) && (!on.prop || (((_c = rec.weapon) === null || _c === void 0 ? void 0 : _c.props) || []).includes(on.prop));
}
const keyOf = (uid, part) => (part && part !== 'chest' ? `${uid}/${part}` : uid);
export function seated(hero, rules) {
    var _a, _b, _c, _d, _e;
    const m = new Map();
    for (const a of ((_a = hero.state) === null || _a === void 0 ? void 0 : _a.act) || [])
        if (a.src === 'act' && ((_b = a.opts) === null || _b === void 0 ? void 0 : _b.uid) !== undefined && ((_e = (_d = (_c = rules.acts.get(a.id)) === null || _c === void 0 ? void 0 : _c.a) === null || _d === void 0 ? void 0 : _d.eff) === null || _e === void 0 ? void 0 : _e.on))
            m.set(keyOf(a.opts.uid, a.opts.part), a.id);
    return m;
}
export function seats(hero, rules, sheet, on) {
    const suit = suitParts(hero, rules, sheet) ? wornArmor(hero) : null, busy = seated(hero, rules);
    const out = [];
    const add = (it, part) => { const key = keyOf(it.uid, part), by = busy.get(key); out.push({ key, uid: it.uid, ...(part ? { part } : {}), it, ...(by ? { by } : {}) }); };
    if (suit && on.part)
        add(suit, on.part);
    for (const it of bagOf(hero))
        if (it !== suit && itemFits(rules, on, it))
            add(it, '');
    return out;
}
export const seatName = (rules, it, part) => { var _a; return (part ? `${(ARMOR_PARTS)[part]}, мистический доспех` : it.name || ((_a = recOf(rules, it)) === null || _a === void 0 ? void 0 : _a.n) || 'Вещь'); };
export function pickSeat(c, raw, opts) {
    const on = raw.eff.on, all = seats(c.h, c.rules, c.sheet(), on);
    const sit = (s) => {
        var _a, _b, _c;
        if (s.by && s.by !== raw.id)
            c.no('busy', `На этой вещи уже лежит «${((_c = c.rules.options.get((_b = (_a = c.rules.acts.get(s.by)) === null || _a === void 0 ? void 0 : _a.owner) === null || _b === void 0 ? void 0 : _b.id)) === null || _c === void 0 ? void 0 : _c.n) || 'другое вливание'}», а помещается одно. Выберите другую вещь или уберите то, что там лежит`);
        return { self: true, uid: s.uid, ...(s.part ? { part: s.part } : {}) };
    };
    if (opts.uid === 'other' || (opts.uid === undefined && opts.self === false))
        return on.free ? undefined : { self: false };
    if (opts.uid === 'mine' && on.loose)
        return { self: true };
    if (opts.uid !== undefined) {
        const s = all.find((x) => x.key === opts.uid);
        if (!s)
            c.no('need-weapon', `«${raw.n}» на эту вещь не ложится. Нужно: ${on.n}, обычное, не волшебное${on.prop ? ', и с нужным свойством' : ''}`);
        return sit(s);
    }
    if (on.free)
        return undefined;
    if (opts.self === true) {
        const worn = all.filter((x) => x.it.eq);
        return worn.length === 1 ? sit(worn[0]) : { self: true };
    }
    const free = all.filter((x) => !x.by || x.by === raw.id);
    const words = { other: 'Вещь друга', ...(on.loose ? { mine: on.loose } : {}) };
    for (const s of free)
        words[s.key] = seatName(c.rules, s.it, s.part);
    return c.no('need', `«${raw.n}»: в какую вещь? Нужно: ${on.n}`, { need: { field: 'uid', n: 'Вещь', from: [...free.map((s) => s.key), ...(on.loose ? ['mine'] : []), 'other'], words } });
}
export function overSeat(c, raw, list, seat, max, extra) {
    var _a;
    const suit = extra && suitParts(c.h, c.rules, c.sheet()) ? (_a = wornArmor(c.h)) === null || _a === void 0 ? void 0 : _a.uid : undefined;
    const inSuit = (o) => !!(o === null || o === void 0 ? void 0 : o.part) || (suit !== undefined && (o === null || o === void 0 ? void 0 : o.uid) === suit);
    const rest = list.filter((a) => !inSuit(a.opts));
    if (!inSuit(seat) && rest.length >= max - extra)
        return rest[0];
    return list.length >= max ? list[0] : undefined;
}
export function infusions(hero, rules, sheet) {
    var _a, _b, _c, _d;
    const cls = [...rules.classes.values()].find((k) => { var _a; return (_a = k.cols) === null || _a === void 0 ? void 0 : _a.infused; }), extra = Math.max(0, ((_a = sheet.x) === null || _a === void 0 ? void 0 : _a.armor_infusions) || 0);
    const base = (cls === null || cls === void 0 ? void 0 : cls.cols.infused[(((_b = sheet.levels) === null || _b === void 0 ? void 0 : _b[cls.id]) || 0) - 1]) || 0, max = base + extra;
    const suit = suitParts(hero, rules, sheet) ? (_c = wornArmor(hero)) === null || _c === void 0 ? void 0 : _c.uid : undefined;
    const list = (((_d = hero.state) === null || _d === void 0 ? void 0 : _d.act) || []).filter((a) => { var _a, _b, _c, _d; return a.src === 'act' && ((_d = (_c = (_b = (_a = rules.acts.get(a.id)) === null || _a === void 0 ? void 0 : _a.a) === null || _b === void 0 ? void 0 : _b.eff) === null || _c === void 0 ? void 0 : _c.tags) === null || _d === void 0 ? void 0 : _d.includes('infusion')); })
        .map((a) => { var _a, _b, _c; return ({ id: a.id, inf: (_a = rules.acts.get(a.id).owner) === null || _a === void 0 ? void 0 : _a.id, opts: a.opts || {}, suit: !!((_b = a.opts) === null || _b === void 0 ? void 0 : _b.part) || (suit !== undefined && ((_c = a.opts) === null || _c === void 0 ? void 0 : _c.uid) === suit) }); });
    return { list, max, extra, free: Math.max(0, Math.min(base - list.filter((x) => !x.suit).length, max - list.length)) };
}
export function goesOut(hero, rules, sheet, id, seat) {
    const { list, max, extra } = infusions(hero, rules, sheet);
    return overSeat(({ h: hero, rules, sheet: () => sheet }), null, list.filter((x) => x.id !== id), seat, max, extra);
}
export function seatTidy(c, endAct) {
    var _a, _b, _c, _d, _e;
    const st = c.h.state;
    if (!st)
        return;
    const has = (uid) => bagOf(c.h).some((x) => x.uid === uid);
    if (((_a = st.store) === null || _a === void 0 ? void 0 : _a.uid) && st.store.uid !== 'other' && !has(st.store.uid)) {
        st.store = { ...st.store, uid: 'other' };
        c.dirty();
    }
    for (const a of [...(st.act || [])]) {
        if (a.src !== 'act' || ((_b = a.opts) === null || _b === void 0 ? void 0 : _b.uid) === undefined)
            continue;
        const eff = (_c = actRec(c.rules, a)) === null || _c === void 0 ? void 0 : _c.eff;
        if ((eff === null || eff === void 0 ? void 0 : eff.on) && !has(a.opts.uid)) {
            const { uid: _u, part: _p, ...o } = a.opts;
            a.opts = { ...o, self: false };
            c.dirty();
        }
        else if ((eff === null || eff === void 0 ? void 0 : eff.suit) && ((_e = (_d = wornArmor(c.h)) === null || _d === void 0 ? void 0 : _d.uid) !== null && _e !== void 0 ? _e : a.opts.uid) !== a.opts.uid)
            endAct(c, a);
    }
}
function storeLevel(hero, rules) {
    var _a;
    const cls = [...rules.classes.values()].find((k) => Object.values(k.levels || {}).some((l) => { var _a; return (_a = l.includes) === null || _a === void 0 ? void 0 : _a.call(l, 'spell-storing-item'); }));
    const at = Number((_a = Object.entries((cls === null || cls === void 0 ? void 0 : cls.levels) || {}).find(([, l]) => (l).includes('spell-storing-item'))) === null || _a === void 0 ? void 0 : _a[0]);
    let n = 0;
    return (hero.build.lv || []).findIndex((l) => l.cls === (cls === null || cls === void 0 ? void 0 : cls.id) && ++n === at);
}
const WANDS = ['arcane-wand', 'arcane-staff', 'arcane-rod'];
export function storeItems(hero, rules, sheet) {
    const held = new Set([...seated(hero, rules).keys()].map((k) => k.split('/')[0]));
    const wand = (sheet.feats || []).some((f) => f.id === 'arcane-firearm');
    const suit = suitOn(hero, rules) ? wornArmor(hero) : undefined;
    return bagOf(hero).filter((x) => {
        const rec = recOf(rules, x);
        return !!rec && (!!rec.weapon || rec.cat === 'weapon' || (rec.cat === 'tool' && rec.kind === 'artisan') || rec.id === 'thieves-tools' || (wand && WANDS.includes(rec.id)) || (x.eq && x === suit) || held.has(x.uid) || !!x.via);
    });
}
export function storeSet(c, cmd) {
    var _a, _b, _c, _d, _e, _f, _g, _h, _j, _k, _l;
    const i = storeLevel(c.h, c.rules);
    if (i < 0)
        c.no('none', 'Хранящий предмет появляется на 11 уровне изобретателя');
    if (c.fight)
        c.no('fight', 'Заклинание вкладывают после долгого отдыха. Сначала закончите бой', { go: 'fight.end' });
    const lv = c.h.build.lv, was = (_b = (_a = lv[i].picks) === null || _a === void 0 ? void 0 : _a[STORED]) === null || _b === void 0 ? void 0 : _b[0], uid = (_c = cmd.uid) !== null && _c !== void 0 ? _c : (_d = c.st.store) === null || _d === void 0 ? void 0 : _d.uid;
    const spent = was ? [was, `${was}@spell-storing-item`].some((id) => { var _a; return (_a = c.st.res) === null || _a === void 0 ? void 0 : _a[id]; }) : false;
    if (cmd.spell && ((c.st.rest && c.st.rest.k !== 'long') || spent))
        c.no('rest', spent && ((_e = c.st.rest) === null || _e === void 0 ? void 0 : _e.k) === 'long' ? 'Из вещи уже накладывали: наполнить её заново можно после следующего продолжительного отдыха' : 'Заклинание вкладывают в конце продолжительного отдыха. Сначала отдохните', { go: 'rest.long' });
    if (!cmd.spell) {
        if (!was || ((_f = c.st.store) === null || _f === void 0 ? void 0 : _f.off))
            c.no('same', 'Вещь и так пустая');
        c.st.store = { ...(uid ? { uid } : {}), off: true };
    }
    else {
        const sp = c.rules.spells.get(cmd.spell), from = (_l = (_k = (_j = (_h = (_g = c.rules.features.get('spell-storing-item')) === null || _g === void 0 ? void 0 : _g.f) === null || _h === void 0 ? void 0 : _h.choose) === null || _j === void 0 ? void 0 : _j[0]) === null || _k === void 0 ? void 0 : _k.from) === null || _l === void 0 ? void 0 : _l.spells;
        if (!sp)
            c.no('unknown', 'Такого заклинания нет в правилах');
        if (!(from === null || from === void 0 ? void 0 : from.lvl.includes(sp.lvl)) || sp.time !== from.time)
            c.no('bad', 'Сюда помещается заклинание изобретателя I или II круга, которое накладывают действием');
        if (uid !== undefined && uid !== 'other' && !storeItems(c.h, c.rules, c.sheet()).some((x) => x.uid === uid))
            c.no('bad', 'Эта вещь не подходит. Нужно оружие, инструменты или то, через что вы колдуете');
        c.h.build = { ...c.h.build, lv: lv.map((l, j) => (j === i ? { ...l, picks: { ...(l.picks || {}), [STORED]: [cmd.spell] } } : l)) };
        if (uid !== undefined)
            c.st.store = { uid };
        else
            delete c.st.store;
    }
    if (c.st.res) {
        c.st.res = { ...c.st.res };
        for (const k of [was, cmd.spell])
            if (k)
                for (const id of [k, `${k}@spell-storing-item`])
                    delete c.st.res[id];
    }
    c.emit('store.set', { ...(cmd.spell ? { spell: cmd.spell } : {}), ...(uid !== undefined ? { uid } : {}) });
    c.dirty();
}
export function elixirGive(c, cmd) {
    var _a, _b, _c;
    const st = c.st, pool = (st.act || []).find((x) => x.id === SHELF);
    const shelf = [...(((_a = pool === null || pool === void 0 ? void 0 : pool.opts) === null || _a === void 0 ? void 0 : _a.rows) || [])], lent = [...(st.flasks || [])];
    const [from, to] = cmd.back ? [lent, shelf] : [shelf, lent];
    const i = from.indexOf(cmd.row);
    if (i < 0)
        c.no('none', cmd.back ? 'Такого флакона у друзей нет' : 'Такого эликсира на полке нет');
    from.splice(i, 1);
    to.push(cmd.row);
    const eff = (_c = (_b = c.rules.acts.get(SHELF)) === null || _b === void 0 ? void 0 : _b.a) === null || _c === void 0 ? void 0 : _c.eff;
    const now = { ...(pool || { id: SHELF, src: 'act', left: eff === null || eff === void 0 ? void 0 : eff.dur }), opts: { ...((pool === null || pool === void 0 ? void 0 : pool.opts) || {}), rows: shelf } };
    st.act = pool ? st.act.flatMap((x) => (x === pool ? (shelf.length ? [now] : []) : [x])) : [...(st.act || []), now];
    if (lent.length)
        st.flasks = lent;
    else
        delete st.flasks;
    c.emit('elixir.give', { row: cmd.row, ...(cmd.back ? { back: true } : {}) });
    c.dirty();
}
export const cannons = (st) => ((st === null || st === void 0 ? void 0 : st.sum) || []).filter((s) => s.id === CANNON);
export const cannonKind = (s) => { var _a; return ((_a = s.pick) === null || _a === void 0 ? void 0 : _a[CANNON_KIND]) || 'cannon-flamethrower'; };
export function cannonFor(c, raw, opts) {
    var _a, _b, _c, _d, _e;
    const boom = raw.id === 'cannon-detonate';
    const kinds = ((_d = (_c = (_b = (_a = c.rules.creatures.get(CANNON)) === null || _a === void 0 ? void 0 : _a.choose) === null || _b === void 0 ? void 0 : _b[0]) === null || _c === void 0 ? void 0 : _c.from) === null || _d === void 0 ? void 0 : _d.opts) || [];
    if (!boom && !kinds.some((o) => o.id === raw.id))
        return null;
    const all = cannons(c.st).filter((s) => boom || cannonKind(s) === raw.id), shot = c.fight ? ((_e = c.st.turn.used) === null || _e === void 0 ? void 0 : _e.guns) || [] : [];
    if (!all.length)
        c.no('no-gun', 'Такой пушки сейчас нет. Поставьте её: вид выбирают, когда ставят', { go: 'act:' + CANNON });
    const free = boom ? all : all.filter((s) => !shot.includes(s.uid));
    const s = opts.sum === undefined ? free[0] : free.find((x) => x.uid === opts.sum);
    if (!s)
        c.no('gun-shot', 'Эта пушка в этот ход уже сработала. Снова сможет в ваш следующий ход', { go: 'turn.start' });
    return s;
}
