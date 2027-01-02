// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: engine/core/things.js
import * as D from '../format/dict.js';
import { chargesOf } from './mods.js';
import { castOf, walkHero } from '../format/hero.js';
import { onList, tableOf } from '../format/allow.js';
import { kinId } from '../format/kin.js';
import { bookRules } from './book.js';
import { Report } from '../format/check.js';
import { cast } from './actions.js';
import { endOn } from './life.js';
import { attunedCount, derive } from './derive.js';
import { asideEntry, fitLevel, giveBack, levelState, putAside } from './level-fit.js';
import { fightNew, fightPlaces, fightPrefs } from './places.js';
import { gmClamp } from './gm.js';
import { restShort } from './time.js';
import { isArm, isUse } from './ready.js';
import { SOULS, soulDrop } from './souls.js';
import { pileOf } from './pile.js';
import { boxOf, boxContents, isInside, isMount, ownWeight, RIFT } from './load.js';
export function newUid(have, pre) {
    let n = 1;
    for (const u of have) {
        const m = new RegExp(`^${pre}(\\d+)$`).exec(u);
        if (m)
            n = Math.max(n, Number(m[1]) + 1);
    }
    return `${pre}${n}`;
}
function itemOf(c, uid) {
    var _a;
    const it = (((_a = c.h.bag) === null || _a === void 0 ? void 0 : _a.items) || []).find((x) => x.uid === uid);
    if (!it)
        c.no('none', 'Такой вещи в сумке нет');
    return it;
}
export const curseOf = (rec) => ((rec === null || rec === void 0 ? void 0 : rec.curse) ? (rec.curse === true ? {} : rec.curse) : undefined);
function curseOn(c, it) {
    if (it.cu)
        return;
    it.cu = true;
    c.emit('item.curse', { uid: it.uid });
}
function curseLock(c, it, what) {
    var _a;
    if (!it.cu)
        return;
    const cu = curseOf(c.rules.items.get(it.id));
    if (!((_a = cu === null || cu === void 0 ? void 0 : cu.lock) === null || _a === void 0 ? void 0 : _a.includes(what)))
        return;
    const end = cu.end === 'wish' ? 'заклинание «Исполнение желаний»' : cu.end === 'dm' ? 'то, что назовёт мастер' : 'заклинание «Снятие проклятия» или похожая магия';
    const msg = { attune: 'Проклятие держит настройку', wear: 'Проклятая вещь не снимается', part: 'Проклятие не даёт расстаться с вещью' }[what];
    c.no('curse', `${msg}. Снимет его ${end}: когда проклятие снято, нажмите «Проклятие снято»`, { go: 'item.uncurse' });
}
export function baseFits(rules, rec, id) {
    if (!(rec === null || rec === void 0 ? void 0 : rec.base))
        return false;
    if (rec.base.of)
        return rec.base.of.includes(id);
    const b = rules.items.get(id);
    return !!b && !b.magic && b.cat === rec.base.cat && !(b.charges && chargesOf(rec));
}
export function basesOf(rules, rec) {
    if (!(rec === null || rec === void 0 ? void 0 : rec.base))
        return [];
    const all = rec.base.of || [...rules.items.values()].filter((b) => !b.archive).map((b) => b.id);
    return all.filter((id) => rules.items.has(id) && baseFits(rules, rec, id))
        .sort((a, b) => rules.items.get(a).n.localeCompare(rules.items.get(b).n, 'ru'));
}
export function itemAdd(c, cmd, alone = false) {
    var _a, _b, _c, _d, _e, _f, _g, _h, _j, _k, _l, _m;
    if (cmd.id === undefined && !cmd.name)
        c.no('need', 'Что взять: вещь из правил или своё название', { need: { field: 'name', n: 'Название вещи' } });
    if (cmd.id !== undefined && !c.rules.items.has(cmd.id))
        c.no('unknown', 'Такой вещи нет в правилах. Добавьте её своей: с названием');
    const bag = (c.h.bag = c.h.bag || { items: [], money: {} });
    const uid = newUid(bag.items.map((x) => x.uid), 'i');
    const it = { uid };
    if (cmd.id !== undefined)
        it.id = cmd.id;
    else
        it.name = cmd.name;
    if ((_a = cmd.note) === null || _a === void 0 ? void 0 : _a.trim())
        it.note = cmd.note.trim();
    if (cmd.n && cmd.n > 1)
        it.n = cmd.n;
    if (cmd.comp !== undefined) {
        if (!((_c = (_b = c.rules.spells.get(cmd.comp)) === null || _b === void 0 ? void 0 : _b.mat) === null || _c === void 0 ? void 0 : _c.gp))
            c.no('bad', 'У этого заклинания нет компонента с ценой');
        it.comp = cmd.comp;
    }
    if (cmd.base !== undefined) {
        const rec = c.rules.items.get(cmd.id);
        if (!baseFits(c.rules, rec, cmd.base))
            c.no('bad', 'Эта вещь не бывает из такой основы. Выберите основу из списка');
        it.base = cmd.base;
    }
    else if (cmd.id !== undefined) {
        const of = (_e = (_d = c.rules.items.get(cmd.id)) === null || _d === void 0 ? void 0 : _d.base) === null || _e === void 0 ? void 0 : _e.of;
        if ((of === null || of === void 0 ? void 0 : of.length) === 1)
            it.base = of[0];
    }
    if (cmd.hid)
        it.hid = true;
    const rec0 = cmd.id !== undefined ? c.rules.items.get(cmd.id) : null;
    if (rec0 === null || rec0 === void 0 ? void 0 : rec0.sp)
        it.sp = rec0.sp;
    const start = (_g = (_f = rec0 === null || rec0 === void 0 ? void 0 : rec0.magic) === null || _f === void 0 ? void 0 : _f.charges) === null || _g === void 0 ? void 0 : _g.start;
    if (start !== undefined && Number.isInteger((_j = (_h = rec0 === null || rec0 === void 0 ? void 0 : rec0.magic) === null || _h === void 0 ? void 0 : _h.charges) === null || _j === void 0 ? void 0 : _j.max))
        it.ch = rec0.magic.charges.max - start;
    if (cmd.sp !== undefined && rec0 && !rec0.sp && c.rules.spells.has(cmd.sp) && (rec0.acts || []).some((a) => a.scroll !== undefined || a.store))
        it.sp = cmd.sp;
    if (cmd.ch > 0 && rec0 && chargesOf(rec0))
        it.ch = cmd.ch;
    if (cmd.price !== undefined) {
        if (!(cmd.price >= 0))
            c.no('bad', 'Цена: 0 и больше');
        it.price = cmd.price;
    }
    readyInit(c);
    const pile = alone ? undefined : pileOf(bag.items, it, c.rules);
    if (pile) {
        pile.n = ((_k = pile.n) !== null && _k !== void 0 ? _k : 1) + ((_l = it.n) !== null && _l !== void 0 ? _l : 1);
        c.emit('item.add', { uid: pile.uid });
        c.out.uid = pile.uid;
        c.dirty();
        return;
    }
    bag.items.push(it);
    c.emit('item.add', { uid });
    if (it.id !== undefined && !it.hid && ((_m = curseOf(c.rules.items.get(it.id))) === null || _m === void 0 ? void 0 : _m.on) === 'carry')
        curseOn(c, it);
    c.out.uid = uid;
    c.dirty();
}
export function itemResTidy(c, before) {
    var _a, _b, _c, _d;
    const res = (_a = c.h.state) === null || _a === void 0 ? void 0 : _a.res;
    if (!res || !Object.keys(res).length)
        return;
    const now = new Set((((_b = c.h.bag) === null || _b === void 0 ? void 0 : _b.items) || []).map((x) => x.id));
    const ids = (list, out) => { var _a; for (const a of list || []) {
        out.push(a.id);
        ids((_a = a.eff) === null || _a === void 0 ? void 0 : _a.acts, out);
    } return out; };
    for (const x of ((_c = before.bag) === null || _c === void 0 ? void 0 : _c.items) || []) {
        if (x.id === undefined || now.has(x.id))
            continue;
        for (const id of ids((_d = c.rules.items.get(x.id)) === null || _d === void 0 ? void 0 : _d.acts, []))
            delete res[id];
    }
}
export function itemDrop(c, cmd) {
    var _a, _b;
    const it = itemOf(c, cmd.uid);
    curseLock(c, it, 'part');
    const have = (_a = it.n) !== null && _a !== void 0 ? _a : 1;
    const n = Math.min(have, (_b = cmd.n) !== null && _b !== void 0 ? _b : have);
    if (n < 1)
        c.no('bad', 'Сколько выбросить: 1 и больше');
    if (n < have) {
        it.n = have - n;
        if (it.n === 1)
            delete it.n;
    }
    else {
        if (it.eq)
            c.emit('item.off', { uid: it.uid });
        c.h.bag.items = c.h.bag.items.filter((x) => x !== it);
        for (const x of c.h.bag.items)
            if (x.in === it.uid)
                delete x.in;
    }
    c.emit('item.drop', { uid: cmd.uid, n });
    c.dirty();
}
export function storeWhy(c, s, sp) {
    var _a, _b, _c, _d;
    const lo = (_b = (_a = s.lvl) !== null && _a !== void 0 ? _a : s.min) !== null && _b !== void 0 ? _b : 1;
    const hi = (_d = (_c = s.lvl) !== null && _c !== void 0 ? _c : s.max) !== null && _d !== void 0 ? _d : 9;
    if (sp.lvl < lo || sp.lvl > hi)
        return lo === hi ? (lo ? `В этой вещи заклинание ${lo} круга` : 'В этой вещи заговор') : `В этой вещи заклинание ${lo}–${hi} круга`;
    if (s.long && ['bonus', 'reaction'].includes(sp.time))
        return `«${sp.n}» накладывают ${sp.time === 'bonus' ? 'бонусным действием' : 'реакцией'}, а эта вещь принимает заклинания, которые накладывают действием или от минуты`;
    if (s.act && sp.time !== 'action')
        return `«${sp.n}» накладывают не действием, а здесь нужно такое`;
    if (s.cls && !onList(c.h, sp, s.cls.map((x) => { var _a, _b; return (_b = (_a = castOf(c.rules, x)) === null || _a === void 0 ? void 0 : _a.list) !== null && _b !== void 0 ? _b : x; }))) {
        return `«${sp.n}» нет в списках этой вещи: ${s.cls.map((x) => { var _a, _b; return ((_b = (_a = c.rules.classes.get(x)) === null || _a === void 0 ? void 0 : _a.n) !== null && _b !== void 0 ? _b : x).toLowerCase(); }).join(' или ')}`;
    }
    return null;
}
export function itemWrite(c, cmd) {
    const it = itemOf(c, cmd.uid);
    const rec = it.id !== undefined ? c.rules.items.get(it.id) : null;
    const act = ((rec === null || rec === void 0 ? void 0 : rec.acts) || []).find((a) => a.scroll !== undefined || a.store);
    if (!act)
        c.no('bad', 'Заклинание записывают только на свиток заклинания или в вещь, которая хранит заклинания');
    const sp = c.rules.spells.get(cmd.spell);
    if (!sp)
        c.no('unknown', 'Такого заклинания нет в правилах');
    if (act.store) {
        const why = storeWhy(c, act.store, sp);
        if (why)
            c.no('bad', why);
    }
    else if (sp.lvl !== act.scroll)
        c.no('bad', act.scroll ? `На этот свиток записывают заклинание ${act.scroll} круга` : 'На этот свиток записывают заговор');
    it.sp = cmd.spell;
    c.emit('item.write', { uid: it.uid, spell: cmd.spell });
    c.dirty();
}
export function itemCount(c, cmd) {
    var _a;
    const it = itemOf(c, cmd.uid);
    if (!(cmd.n >= 1))
        c.no('bad', 'Сколько штук: 1 и больше. Чтобы убрать вещь совсем, выбросьте её');
    const have = (_a = it.n) !== null && _a !== void 0 ? _a : 1;
    if (cmd.n < have)
        curseLock(c, it, 'part');
    if (cmd.n === have)
        c.no('same', `Их и так ${have}`);
    if (cmd.n > 1)
        it.n = cmd.n;
    else
        delete it.n;
    if (cmd.n < have)
        c.emit('item.drop', { uid: it.uid, n: have - cmd.n });
    else
        c.emit('item.add', { uid: it.uid });
    c.dirty();
}
export function itemUnpack(c, cmd) {
    var _a, _b, _c, _d;
    const it = itemOf(c, cmd.uid);
    const rec = c.rules.items.get(it.id);
    if ((rec === null || rec === void 0 ? void 0 : rec.cat) !== 'pack' || !((_a = rec.contains) === null || _a === void 0 ? void 0 : _a.length))
        c.no('bad', 'Разобрать можно только набор снаряжения');
    const packs = (_b = it.n) !== null && _b !== void 0 ? _b : 1;
    const bag = c.h.bag;
    readyInit(c);
    bag.items = bag.items.filter((x) => x !== it);
    c.emit('item.drop', { uid: it.uid, n: packs });
    const uids = [];
    for (const x of rec.contains) {
        if (!c.rules.items.has(x.id))
            continue;
        const one = c.rules.items.get(x.id);
        const uid = newUid(bag.items.map((y) => y.uid), 'i');
        const add = { uid, id: x.id };
        const n = ((_c = x.n) !== null && _c !== void 0 ? _c : 1) * ((_d = one.qty) !== null && _d !== void 0 ? _d : 1) * packs;
        if (n > 1)
            add.n = n;
        bag.items.push(add);
        uids.push(uid);
        c.emit('item.add', { uid });
    }
    c.out.uids = uids;
    c.dirty();
}
const HANDS = { main: ['main', 'both'], off: ['off', 'both', 'shield'], shield: ['off', 'both', 'shield'], both: ['main', 'off', 'both', 'shield'] };
const clash = (slot) => { var _a; return (_a = HANDS[slot]) !== null && _a !== void 0 ? _a : (slot === 'worn' ? [] : [slot]); };
export function itemWear(c, cmd) {
    var _a, _b, _c, _d;
    const it = itemOf(c, cmd.uid);
    readyInit(c);
    if (!D.EQ_SLOTS.includes(cmd.slot))
        c.no('bad', 'Такого места на герое нет');
    const rec = c.rules.items.get((_a = it.id) !== null && _a !== void 0 ? _a : it.base);
    const cat = rec === null || rec === void 0 ? void 0 : rec.cat;
    if (cat === 'armor' && cmd.slot !== 'armor')
        c.no('bad', 'Доспех надевают на тело');
    if (cat === 'shield' && cmd.slot !== 'shield')
        c.no('bad', 'Щит держат в руке для щита');
    if (cat === 'weapon' && !['main', 'off', 'both'].includes(cmd.slot))
        c.no('bad', 'Оружие держат в руках');
    if (cmd.slot === 'armor' && cat !== 'armor' && cat !== undefined)
        c.no('bad', 'На тело надевают только доспех');
    if (cmd.slot === 'shield' && cat !== 'shield' && cat !== undefined)
        c.no('bad', 'Сюда берут только щит');
    if (c.fight && cmd.slot === 'armor')
        c.no('fight', 'Доспех надевается минуты: в бою не успеть. Закончите бой', { go: 'fight.end' });
    if (c.fight && cmd.slot === 'shield')
        c.spend('action');
    if (((_b = it.n) !== null && _b !== void 0 ? _b : 1) > 1) {
        const bag = c.h.bag;
        const rest = { ...structuredClone(it), uid: newUid(bag.items.map((x) => x.uid), 'i') };
        rest.n = it.n - 1;
        if (rest.n === 1)
            delete rest.n;
        delete rest.eq;
        delete rest.att;
        delete it.n;
        bag.items.splice(bag.items.indexOf(it) + 1, 0, rest);
        c.emit('item.split', { uid: it.uid, to: rest.uid });
        c.out.rest = rest.uid;
    }
    const off = c.h.bag.items.filter((x) => x !== it && x.eq !== undefined
        && (clash(cmd.slot).includes(x.eq) || (cmd.slot !== 'worn' && clash(x.eq).includes(cmd.slot))));
    for (const x of off)
        curseLock(c, x, 'wear');
    for (const x of off) {
        delete x.eq;
        if (isArm(c.rules, x))
            x.rdy = true;
        c.emit('item.off', { uid: x.uid });
    }
    it.eq = cmd.slot;
    delete c.st.thrown;
    delete it.away;
    delete it.in;
    c.emit('item.on', { uid: it.uid, slot: cmd.slot });
    if (cmd.slot === 'armor')
        endOn(c, 'don-armor');
    if (cmd.slot === 'shield' || (cmd.slot === 'armor' && ['medium', 'heavy'].includes((_c = rec === null || rec === void 0 ? void 0 : rec.armor) === null || _c === void 0 ? void 0 : _c.cat)))
        endOn(c, 'don-bulk');
    if (((_d = curseOf(rec)) === null || _d === void 0 ? void 0 : _d.on) === 'wear' && !it.hid)
        curseOn(c, it);
    c.dirty();
}
export function itemOff(c, cmd) {
    const it = itemOf(c, cmd.uid);
    if (it.eq === undefined)
        c.no('none', 'Эта вещь и так не надета');
    curseLock(c, it, 'wear');
    if (c.fight && it.eq === 'armor')
        c.no('fight', 'Доспех снимается минуты: в бою не успеть. Закончите бой', { go: 'fight.end' });
    if (c.fight && it.eq === 'shield')
        c.spend('action');
    delete it.eq;
    c.emit('item.off', { uid: it.uid });
    c.dirty();
}
export function itemReady(c, cmd) {
    const it = itemOf(c, cmd.uid);
    if (!isArm(c.rules, it) && !isUse(c.rules, it))
        c.no('bad', 'К бою берут оружие, зелья, свитки и то, чем пользуются из сумки. Другие вещи надевают или берут в руку на «Экипировке»');
    readyInit(c);
    if (cmd.on) {
        it.rdy = true;
        if (it.in !== undefined) {
            const from = it.in;
            delete it.in;
            c.emit('item.put', { uid: it.uid, from });
        }
    }
    else {
        if (['main', 'off', 'both'].includes(it.eq)) {
            curseLock(c, it, 'wear');
            delete it.eq;
            c.emit('item.off', { uid: it.uid });
        }
        it.rdy = false;
    }
    c.emit('item.ready', { uid: it.uid, on: !!cmd.on });
    c.dirty();
}
export function readyInit(c) {
    var _a;
    for (const kind of [isArm, isUse]) {
        const list = (((_a = c.h.bag) === null || _a === void 0 ? void 0 : _a.items) || []).filter((x) => kind(c.rules, x));
        if (list.some((x) => x.rdy !== undefined))
            continue;
        for (const x of list)
            if (!x.eq)
                x.rdy = true;
    }
}
export function itemPick(c, cmd) {
    const it = itemOf(c, cmd.uid);
    if (!it.away)
        c.no('none', 'Это оружие не брошено: оно у вас');
    delete it.away;
    delete c.st.thrown;
    it.rdy = true;
    c.emit('item.pick', { uid: it.uid });
    c.dirty();
}
export function itemAway(c, uid) {
    var _a, _b;
    const it = itemOf(c, uid);
    readyInit(c);
    const bag = c.h.bag;
    if (((_a = it.n) !== null && _a !== void 0 ? _a : 1) > 1) {
        const one = { ...structuredClone(it), uid: newUid(bag.items.map((x) => x.uid), 'i') };
        delete one.n;
        delete one.eq;
        delete one.att;
        one.away = 'bag';
        it.n -= 1;
        if (it.n === 1)
            delete it.n;
        bag.items.splice(bag.items.indexOf(it) + 1, 0, one);
        c.emit('item.split', { uid: it.uid, to: one.uid });
        c.emit('item.away', { uid: one.uid });
        c.out.away = one.uid;
    }
    else {
        it.away = (_b = it.eq) !== null && _b !== void 0 ? _b : 'bag';
        delete it.eq;
        it.rdy = true;
        c.emit('item.away', { uid: it.uid });
        c.out.away = it.uid;
    }
    c.dirty();
}
export function attuneFits(c, by) {
    var _a, _b, _c, _d, _e, _f;
    const sh = c.sheet();
    const h = c.h;
    const b = h.build || {};
    const race = c.rules.races.get(b.race);
    const races = new Set([b.race, b.sub ? `${b.race}-${b.sub}` : '', ...((race === null || race === void 0 ? void 0 : race.kin) || [])]);
    const who = [
        by.cls && by.cls.some((k) => { var _a, _b; return ((_b = (_a = sh.levels) === null || _a === void 0 ? void 0 : _a[k]) !== null && _b !== void 0 ? _b : 0) > 0; }),
        by.caster && (sh.spellcasting || []).length > 0,
        by.race && by.race.some((r) => races.has(r)),
        by.type && by.type.includes((_a = race === null || race === void 0 ? void 0 : race.type) !== null && _a !== void 0 ? _a : 'humanoid'),
        by.bg && by.bg.includes(b.bg),
        by.skill && by.skill.some((s) => { var _a, _b; return (_b = (_a = sh.prof) === null || _a === void 0 ? void 0 : _a.skills) === null || _b === void 0 ? void 0 : _b.includes(s); }),
        by.lang && by.lang.some((l) => { var _a; return (_a = sh.langs) === null || _a === void 0 ? void 0 : _a.includes(l); }),
        by.int !== undefined && ((_c = (_b = sh.scores) === null || _b === void 0 ? void 0 : _b.int) !== null && _c !== void 0 ? _c : 0) >= by.int,
    ];
    const asked = ['cls', 'caster', 'race', 'type', 'bg', 'skill', 'lang', 'int'].some((k) => by[k] !== undefined);
    if (asked && !who.some(Boolean) && !(((_d = sh.x) === null || _d === void 0 ? void 0 : _d.anyitem) && (by.cls || by.caster || by.race || by.type)))
        return false;
    const al = (_e = h.who) === null || _e === void 0 ? void 0 : _e.align;
    if (by.align && al && al !== 'any' && !by.align.includes(al))
        return false;
    if (by.size && !by.size.includes((_f = race === null || race === void 0 ? void 0 : race.size) !== null && _f !== void 0 ? _f : 'medium'))
        return false;
    return true;
}
export function itemAttune(c, cmd) {
    var _a, _b, _c, _d;
    const it = itemOf(c, cmd.uid);
    const rec = c.rules.items.get(it.id);
    if (!((_a = rec === null || rec === void 0 ? void 0 : rec.magic) === null || _a === void 0 ? void 0 : _a.attune))
        c.no('bad', 'На эту вещь настраиваться не нужно');
    if (c.fight)
        c.no('fight', 'Настройка занимает короткий отдых: в бою не успеть', { go: 'fight.end' });
    if (cmd.on) {
        const by = rec.magic.by;
        if (by && !it.att && !attuneFits(c, by))
            c.no('who', `Требуется настройка ${rec.magic.attune}. Отдайте вещь тому, кто может`);
        const n = attunedCount(c.h, c.rules);
        const max = Math.max(3, (_c = (_b = c.sheet().x) === null || _b === void 0 ? void 0 : _b.attune) !== null && _c !== void 0 ? _c : 0);
        if (!it.att && n >= max)
            c.no('three', `Настроено уже ${max}. Сначала снимите настройку с одной`);
        it.att = true;
    }
    else {
        curseLock(c, it, 'attune');
        delete it.att;
    }
    c.emit('item.attune', { uid: it.uid, on: !!cmd.on });
    const cu = curseOf(rec);
    if (cmd.on && cu && ((_d = cu.on) !== null && _d !== void 0 ? _d : 'attune') === 'attune')
        curseOn(c, it);
    c.dirty();
}
export function moneyAdd(c, cmd) {
    const money = { ...(c.h.bag.money || {}) };
    const delta = {};
    for (const k of Object.keys(D.COINS)) {
        const v = cmd[k];
        if (!v)
            continue;
        const now = (money[k] || 0) + v;
        if (now < 0)
            c.no('no-money', `Монет «${k}» не хватает: есть ${money[k] || 0}`);
        if (now)
            money[k] = now;
        else
            delete money[k];
        delta[k] = v;
    }
    c.h.bag.money = money;
    c.emit('money', delta);
}
export function resSet(c, cmd) {
    var _a;
    const r = c.sheet().res[cmd.res];
    if (!r)
        c.no('none', 'Такого ресурса у героя нет');
    if (cmd.used < 0 || cmd.used > r.max)
        c.no('bad', `Потрачено от 0 до ${r.max}`);
    const st = c.st;
    const was = r.gain ? r.used : ((_a = st.res) === null || _a === void 0 ? void 0 : _a[cmd.res]) || 0;
    st.res = { ...(st.res || {}) };
    const next = r.gain ? cmd.used - r.max : cmd.used;
    if (next)
        st.res[cmd.res] = next;
    else
        delete st.res[cmd.res];
    if (cmd.res === SOULS && cmd.used > was)
        soulDrop(st, cmd.used - was);
    if (cmd.used > was)
        c.emit('res.spend', { res: cmd.res, n: cmd.used - was });
    if (cmd.used < was)
        c.emit('res.gain', { res: cmd.res, n: was - cmd.used });
    c.dirty();
}
export function slotSet(c, cmd) {
    var _a;
    const s = c.sheet().slots[cmd.lvl - 1];
    if (!s)
        c.no('none', `Ячеек ${cmd.lvl} круга у героя нет`);
    if (cmd.used < 0 || cmd.used > s.max + s.extra)
        c.no('bad', `Потрачено от 0 до ${s.max + s.extra}`);
    const st = c.st;
    st.slots = st.slots || {};
    const was = ((_a = st.slots.used) === null || _a === void 0 ? void 0 : _a[cmd.lvl]) || 0;
    st.slots.used = { ...(st.slots.used || {}) };
    if (cmd.used)
        st.slots.used[cmd.lvl] = cmd.used;
    else
        delete st.slots.used[cmd.lvl];
    for (let i = was; i < cmd.used; i++)
        c.emit('slot.spend', { lvl: cmd.lvl });
    for (let i = cmd.used; i < was; i++)
        c.emit('slot.gain', { lvl: cmd.lvl });
    c.dirty();
}
export function hdSet(c, cmd) {
    const h = c.sheet().hd[cmd.die];
    if (!h)
        c.no('none', `Костей хитов к${cmd.die} у героя нет`);
    if (cmd.used < 0 || cmd.used > h.max)
        c.no('bad', `Потрачено от 0 до ${h.max}`);
    const hd = { ...(c.st.hd || {}) };
    if (cmd.used)
        hd[cmd.die] = cmd.used;
    else
        delete hd[cmd.die];
    c.st.hd = hd;
    c.dirty();
}
export function inspSet(c, cmd) {
    if (cmd.n < 0)
        c.no('bad', 'Вдохновение — 0 и больше');
    c.st.insp = cmd.n;
    c.emit('insp', { n: cmd.n });
}
function used(c, house) {
    const before = new Report(), after = new Report();
    walkHero(c.h, c.rules, before);
    const next = { ...c.h, house };
    walkHero(next, tableOf(c.rules, next), after);
    return after.errs.some((e) => !before.errs.includes(e));
}
export function houseWith(hero, kind, k, on, table) {
    var _a, _b;
    const split = k === 'swaps' && !on && ((_b = (_a = hero.house) === null || _a === void 0 ? void 0 : _a.opt) === null || _b === void 0 ? void 0 : _b.tce) && table;
    const house = { ...((split ? split.set(hero, { k: 'book:tce/cf', v: 'yes' }) : hero.house) || {}) };
    const part = { ...(house[kind] || {}) };
    if (on)
        part[k] = true;
    else
        delete part[k];
    if (Object.keys(part).length)
        house[kind] = part;
    else
        delete house[kind];
    return { house, split: !!split };
}
export function houseSet(c, cmd) {
    const [kind, k] = (cmd.opt !== undefined ? ['opt', cmd.opt] : cmd.rule !== undefined ? ['rules', cmd.rule] : [null, null]);
    if (!kind)
        c.no('bad', 'Выберите правило из списка');
    const dict = kind === 'opt' ? D.OPTIONAL : D.HOUSE_RULES;
    if (!Object.hasOwn(dict, k))
        c.no('bad', 'Такого правила нет');
    const { house, split } = houseWith(c.h, kind, k, !!cmd.on, c.rules.table);
    if (!cmd.on && used(c, house)) {
        const two = k === 'multi' ? [...new Set(c.h.build.lv.map((e) => { var _a; return ((_a = c.rules.classes.get(e.cls)) === null || _a === void 0 ? void 0 : _a.n) || e.cls; }))] : [];
        c.no('in-use', two.length > 1 ? `У героя уже не один класс: ${two.join(', ')}. Чтобы выключить правило, отмените в «Пути героя» уровни второго класса`
            : 'Герой уже пользуется этим правилом. Чтобы выключить его, отмените в «Пути героя» уровень, где оно понадобилось', { go: 'grow' });
    }
    if (Object.keys(house).length)
        c.h.house = house;
    else
        delete c.h.house;
    if (split) {
        c.rules = tableOf(c.rules, c.h);
        c._subst = null;
    }
    c.dirty();
    c.emit('house', { k: `${kind}.${k}`, on: !!cmd.on });
}
const ABOUT_MAX = 600;
const NOTES_MAX = 3000;
export function whoAbout(c, cmd) {
    const notes = cmd.k === 'notes';
    if (!notes && !Object.hasOwn(D.ABOUT, cmd.k))
        c.no('bad', `Такого поля характера нет. Есть: ${Object.values(D.ABOUT).join(', ')}, Заметки`);
    const v = String(cmd.v).trim();
    const max = notes ? NOTES_MAX : ABOUT_MAX;
    if (v.length > max)
        c.no('long', `Сократите до ${max} знаков: сейчас ${v.length}`);
    const about = { ...(c.h.who.about || {}) };
    if (v)
        about[cmd.k] = v;
    else
        delete about[cmd.k];
    c.h.who = { ...c.h.who, about };
    if (!Object.keys(about).length)
        delete c.h.who.about;
    c.emit('who.about', { k: cmd.k });
}
const PORTRAIT_MAX = 400000;
export function whoSet(c, cmd) {
    const who = { ...c.h.who };
    if (cmd.name === undefined && cmd.portrait === undefined)
        c.no('bad', 'Напишите новое имя или выберите картинку');
    if (cmd.name !== undefined) {
        const n = String(cmd.name).trim();
        if (!n)
            c.no('empty', 'Напишите имя героя');
        if (n.length > 60)
            c.no('long', `Сократите имя до 60 знаков: сейчас ${n.length}`);
        who.name = n;
    }
    if (cmd.portrait !== undefined) {
        const p = String(cmd.portrait);
        if (!p)
            delete who.portrait;
        else {
            if (!/^data:image\/(webp|png|jpeg);base64,/.test(p))
                c.no('bad', 'Выберите картинку со своего устройства');
            if (p.length > PORTRAIT_MAX)
                c.no('long', 'Картинка слишком большая: выберите другую');
            who.portrait = p;
        }
    }
    c.h.who = who;
    c.emit('who.set', { name: cmd.name !== undefined, portrait: cmd.portrait !== undefined });
}
export const NOTE_LIM = { cat: 40, n: 80, t: 3000, count: 300 };
export function noteSet(c, cmd) {
    var _a, _b, _c, _d;
    const cat = String((_a = cmd.cat) !== null && _a !== void 0 ? _a : '').trim().replace(/\s+/g, ' ');
    const n = String((_b = cmd.n) !== null && _b !== void 0 ? _b : '').trim().replace(/\s+/g, ' ');
    const t = String((_c = cmd.text) !== null && _c !== void 0 ? _c : '').trim();
    if (!cat)
        c.no('empty', 'Выберите категорию или напишите новую');
    if (!n)
        c.no('empty', 'Напишите название записи');
    if (cat.length > NOTE_LIM.cat)
        c.no('long', `Сократите категорию до ${NOTE_LIM.cat} знаков: сейчас ${cat.length}`);
    if (n.length > NOTE_LIM.n)
        c.no('long', `Сократите название до ${NOTE_LIM.n} знаков: сейчас ${n.length}`);
    if (t.length > NOTE_LIM.t)
        c.no('long', `Сократите текст до ${NOTE_LIM.t} знаков: сейчас ${t.length}`);
    const list = [...(c.h.who.notes || [])];
    let id = cmd.id;
    if (id) {
        const i = list.findIndex((x) => x.id === id);
        if (i < 0)
            c.no('none', 'Такой записи нет: возможно, её уже удалили');
        list[i] = { id, cat, n, t };
    }
    else {
        if (list.length >= NOTE_LIM.count)
            c.no('many', `Записей уже ${NOTE_LIM.count}: удалите ненужные, чтобы добавить новую`);
        id = newUid(list.map((x) => x.id), 'n');
        list.push({ id, cat, n, t });
    }
    const who = { ...c.h.who, notes: list };
    if (cmd.old && ((_d = who.about) === null || _d === void 0 ? void 0 : _d.notes) !== undefined) {
        const { notes: _, ...about } = who.about;
        if (Object.keys(about).length)
            who.about = about;
        else
            delete who.about;
    }
    c.h.who = who;
    c.emit('note.set', { id, new: !cmd.id });
}
export function noteDel(c, cmd) {
    const list = c.h.who.notes || [];
    if (!list.some((x) => x.id === cmd.id))
        c.no('none', 'Такой записи нет: возможно, её уже удалили');
    const rest = list.filter((x) => x.id !== cmd.id);
    const who = { ...c.h.who, notes: rest };
    if (!rest.length)
        delete who.notes;
    c.h.who = who;
    c.emit('note.del', { id: cmd.id });
}
export function modeSet(c, cmd) {
    var _a, _b, _c, _d, _e;
    const w = walkHero(c.h, c.rules, new Report());
    const o = w.owned.find((x) => (x.f.modes || []).some((y) => y.id === cmd.mode));
    const m = o === null || o === void 0 ? void 0 : o.f.modes.find((x) => x.id === cmd.mode);
    if (!o || !m)
        return c.no('none', 'Такого режима у героя нет');
    if (!m.opts.some((x) => x.id === cmd.opt))
        c.no('bad', 'Такого варианта у режима нет');
    const now = (_a = c.st.modes) === null || _a === void 0 ? void 0 : _a[cmd.mode];
    if (now === cmd.opt)
        c.no('same', 'Этот вариант уже выбран');
    const open = (c.st.modesOpen || []).includes(cmd.mode);
    if (open) {
        c.st.modesOpen = c.st.modesOpen.filter((id) => id !== cmd.mode);
        if (!c.st.modesOpen.length)
            delete c.st.modesOpen;
    }
    else if (now !== undefined && m.change) {
        const lvl = o.cls ? (_b = w.levels[o.cls]) !== null && _b !== void 0 ? _b : 0 : Object.values(w.levels).reduce((s, k) => s + (k), 0);
        if (m.change.at && lvl < m.change.at)
            c.no('later', `Сменить можно после долгого отдыха (так — с ${m.change.at} уровня)`, { go: 'rest.long' });
        c.spend(m.change.cost);
        const sh = c.sheet();
        for (const p of m.change.pay || []) {
            if (!p.res)
                continue;
            const n = typeof p.n === 'number' ? p.n : 1;
            const r = sh.res[p.res];
            if (!r || r.left < n)
                c.no('no-res', `Не хватает: «${(_c = r === null || r === void 0 ? void 0 : r.n) !== null && _c !== void 0 ? _c : p.res}» осталось ${(_d = r === null || r === void 0 ? void 0 : r.left) !== null && _d !== void 0 ? _d : 0}, нужно ${n}`, { go: 'rest.long' });
            c.st.res = { ...(c.st.res || {}), [p.res]: (((_e = c.st.res) === null || _e === void 0 ? void 0 : _e[p.res]) || 0) + n };
            c.emit('res.spend', { res: p.res, n });
        }
        c.emit('use', { act: m.change.id });
        if (m.change.cost === 'bonus' && c.fight && c.st.turn.me)
            c.st.turn.used.mode = `${cmd.mode}=${cmd.opt}`;
    }
    else if (now !== undefined)
        c.no('rest', m.set === 'short' ? 'Сменить можно после короткого или долгого отдыха' : 'Сменить можно после долгого отдыха', { go: m.set === 'short' ? 'rest.short' : 'rest.long' });
    c.st.modes = { ...(c.st.modes || {}), [cmd.mode]: cmd.opt };
    c.emit('mode', { mode: cmd.mode, opt: cmd.opt });
    endOn(c, `mode:${cmd.mode}`);
    c.dirty();
}
export function grownRoll(hero, lvl, cls, d) {
    var _a;
    const g = (_a = hero.prefs) === null || _a === void 0 ? void 0 : _a.grow;
    if (g && g.lvl === lvl && g.cls === cls && g.d === d)
        return g.v;
    const was = asideEntry(hero, lvl);
    if (was && was.cls === cls && Number.isInteger(was.hp) && was.hp >= 1 && was.hp <= d)
        return was.hp;
    const log = hero.log || [];
    for (let i = log.length - 1; i >= 0; i--)
        if (log[i].kind === 'lvhp' && log[i].of === `level-${lvl}-${cls}`)
            return log[i].total;
    return null;
}
function keepRoll(c, g) {
    const { grow: _was, ...prefs } = c.h.prefs || {};
    if (g)
        prefs.grow = g;
    if (Object.keys(prefs).length)
        c.h.prefs = prefs;
    else
        delete c.h.prefs;
}
export function levelRoll(c, cmd) {
    var _a, _b;
    const lvl = c.h.build.lv.length + (cmd.redo ? 0 : 1);
    if (lvl < 2)
        c.no('min', 'Первый уровень не меняют');
    if (lvl > 20)
        c.no('max', 'Уровень 20 — последний');
    if ((_b = (_a = c.h.house) === null || _a === void 0 ? void 0 : _a.rules) === null || _b === void 0 ? void 0 : _b.hp_avg)
        c.no('hp-avg', 'Мастер велел брать среднее: кость хитов на новом уровне не бросают');
    const cls = c.rules.classes.get(cmd.cls);
    if (!cls)
        c.no('bad', 'Такого класса нет');
    const was = grownRoll(c.h, lvl, cls.id, cls.hd);
    if (was)
        c.no('rolled', `Кость хитов уже брошена: выпало ${was}. Второй раз за уровень её не бросают`);
    const e = c.dice(`1d${cls.hd}`, { kind: 'lvhp', of: `level-${lvl}-${cls.id}` });
    keepRoll(c, { lvl, cls: cls.id, d: cls.hd, v: e.total });
    c.out.v = e.total;
}
export function levelUp(c, cmd) {
    var _a, _b;
    const b = c.h.build;
    if (b.lv.length >= 20)
        c.no('max', 'Уровень 20 — последний');
    const before = c.sheet().hp.max, hp = c.st.hp.cur;
    const own = ((_a = c.h.prefs) === null || _a === void 0 ? void 0 : _a.fight) && seats(c);
    const readied = new Set(readies(c)), again = ((_b = asideEntry(c.h, b.lv.length + 1)) === null || _b === void 0 ? void 0 : _b.cls) === cmd.entry.cls;
    b.lv = [...b.lv, cmd.entry];
    c.dirty();
    c.st.hp.cur = Math.max(0, hp + c.sheet().hp.max - before);
    keepRoll(c, null);
    giveBack(c, hp);
    fitLevel(c, true);
    if (!again && readies(c).some((x) => !readied.has(x)))
        c.st.prepOpen = true;
    if (own)
        c.h.prefs = { ...c.h.prefs, fight: fightNew(c.h.prefs.fight, own, seats(c), FIGHT_PICK_MAX) };
    c.emit('level', { to: b.lv.length, cls: cmd.entry.cls });
}
const readies = (c) => c.sheet().spellcasting.filter((x) => { var _a; return ((_a = x.prep) === null || _a === void 0 ? void 0 : _a.max) > 0; }).map((x) => x.cls);
function seats(c) {
    const h = { ...c.h, state: { ...c.st, form: null }, prefs: { ...c.h.prefs, fight: undefined } };
    return fightPlaces(h, derive(h, c.rules), c.rules);
}
export function levelDown(c) {
    var _a, _b;
    const b = c.h.build;
    if (b.lv.length <= 1)
        c.no('min', 'Первый уровень отменить нельзя');
    const before = c.sheet().hp.max;
    const was = levelState(c), lvl = b.lv.length;
    const gone = b.lv[lvl - 1];
    const hd = (_a = c.rules.classes.get(gone.cls)) === null || _a === void 0 ? void 0 : _a.hd;
    const grow = (_b = c.h.prefs) === null || _b === void 0 ? void 0 : _b.grow;
    keepRoll(c, (grow === null || grow === void 0 ? void 0 : grow.lvl) === lvl ? grow : typeof gone.hp === 'number' && hd ? { lvl, cls: gone.cls, d: hd, v: gone.hp } : null);
    b.lv = b.lv.slice(0, -1);
    gmClamp(b, b.lv.length);
    c.dirty();
    const after = c.sheet().hp.max;
    const st = c.st;
    st.hp.cur = Math.min(after, Math.max(Math.min(st.hp.cur, 1), st.hp.cur - (before - after)));
    fitLevel(c);
    putAside(c, was, lvl, before - after, gone);
    c.emit('level', { to: b.lv.length, cls: gone.cls });
}
export function levelRedo(c, cmd) {
    levelDown(c);
    c.events.pop();
    levelUp(c, cmd);
}
export function levelSwap(c, cmd) {
    var _a, _b;
    const b = c.h.build, was = b.lv[cmd.at - 1], e = cmd.entry;
    if (!was || cmd.at < 2)
        c.no('bad', 'Такого уровня у героя нет');
    const same = (x, y) => JSON.stringify(x !== null && x !== void 0 ? x : null) === JSON.stringify(y !== null && y !== void 0 ? y : null);
    if (['cls', 'hp', 'sub'].some((k) => !same(was[k], e[k])))
        c.no('bad', 'На взятом уровне меняют только замены');
    const rec = (x, id) => { var _a, _b; return ((_b = (_a = c.rules.choices.get(x.c)) === null || _a === void 0 ? void 0 : _a.c.from.opts) === null || _b === void 0 ? void 0 : _b.find((o) => o.id === id)) || c.rules.options.get(id); };
    const inner = new Set([...Object.keys(D.DUP_CHOICES), ...[...(was.swap || []), ...(e.swap || [])].flatMap((x) => [rec(x, x.in), rec(x, x.out)]).flatMap((o) => ((o === null || o === void 0 ? void 0 : o.choose) || []).map((y) => y.id))]);
    for (const k of new Set([...Object.keys(was.picks || {}), ...Object.keys(e.picks || {})])) {
        if (!same((_a = was.picks) === null || _a === void 0 ? void 0 : _a[k], (_b = e.picks) === null || _b === void 0 ? void 0 : _b[k]) && !inner.has(k))
            c.no('bad', 'На взятом уровне меняют только замены');
    }
    if (same(was.swap, e.swap) && same(was.picks, e.picks))
        c.no('same', 'Ничего не изменилось: выберите, что заменить');
    const before = c.sheet().hp.max;
    b.lv = b.lv.map((x, i) => (i === cmd.at - 1 ? e : x));
    c.dirty();
    c.st.hp.cur = Math.max(0, c.st.hp.cur + c.sheet().hp.max - before);
    fitLevel(c, true);
    c.emit('level.swap', { at: cmd.at });
}
export function payGold(c, gp) {
    var _a;
    const money = { ...(((_a = c.h.bag) === null || _a === void 0 ? void 0 : _a.money) || {}) };
    const total = Object.entries(money).reduce((s, [k, v]) => s + (D.COINS[k] || 0) * (v), 0);
    let rest = gp * D.COINS.gp;
    if (total < rest)
        c.no('no-money', `Нужно ${gp} зм, а в кошельке на ${Math.floor(total / D.COINS.gp)} зм. Добавьте денег, когда найдёте`, { go: 'money.add' });
    const delta = {};
    for (const k of ['gp', 'pp', 'ep', 'sp', 'cp']) {
        while (rest > 0 && (money[k] || 0) > 0) {
            money[k] -= 1;
            delta[k] = (delta[k] || 0) - 1;
            rest -= D.COINS[k];
        }
    }
    let change = -rest;
    for (const k of ['gp', 'sp', 'cp']) {
        const n = Math.floor(change / D.COINS[k]);
        if (!n)
            continue;
        money[k] = (money[k] || 0) + n;
        delta[k] = (delta[k] || 0) + n;
        change -= n * D.COINS[k];
    }
    for (const k of Object.keys(money))
        if (!money[k])
            delete money[k];
    for (const k of Object.keys(delta))
        if (!delta[k])
            delete delta[k];
    c.h.bag.money = money;
    c.emit('money', delta);
}
export function bookCopy(c, cmd) {
    var _a, _b;
    const scrollIt = cmd.uid !== undefined ? itemOf(c, cmd.uid) : null;
    if (scrollIt && scrollIt.sp !== cmd.spell)
        c.no('bad', 'На этом свитке записано другое заклинание');
    if (scrollIt)
        cmd = { ...cmd, scroll: true };
    const sh = c.sheet();
    const books = bookRules(sh, c.rules, c.h);
    if (!books.length)
        c.no('no-book', 'У героя нет книги, в которую переписывают заклинания');
    const book = cmd.cls ? books.find((x) => x.key === cmd.cls) : books[0];
    if (!book)
        c.no('no-book', 'У этого класса нет книги заклинаний');
    const rec = c.rules.spells.get(cmd.spell);
    if (!rec)
        c.no('unknown', 'Такого заклинания нет в правилах');
    if (!book.ok(rec))
        c.no('not-list', book.main ? `«${rec.n}» не из списка заклинаний класса: в книгу его не записать` : rec.ritual ? `«${rec.n}» не из списка класса, который вы выбрали для книги ритуалов` : `«${rec.n}» нельзя наложить ритуалом: в книгу ритуалов его не записать`);
    if (rec.lvl < 1)
        c.no('cantrip', 'Заговоры в книгу не пишут: их знают наизусть. Новый заговор приходит с уровнем');
    const max = book.max;
    if (rec.lvl > max)
        c.no('too-high', `«${rec.n}» ${rec.lvl} круга, а сейчас можно переписать до ${max}. Сохраните свиток до нового уровня${book.main && Object.keys(sh.levels).length > 1 ? ` класса «${(_a = c.rules.classes.get(book.key)) === null || _a === void 0 ? void 0 : _a.n}»` : ''}`);
    if (sh.book[book.key].includes(rec.id))
        c.no('have', `«${rec.n}» уже есть в книге`);
    const half = book.half(rec);
    const gp = cmd.free ? 0 : (50 * rec.lvl) / (half ? 2 : 1);
    const h = (2 * rec.lvl) / (half ? 2 : 1);
    if (gp)
        payGold(c, gp);
    let ok = true;
    if (cmd.scroll) {
        const e = c.d20({ kind: 'skill', skill: 'arcana' }, { of: 'arcana', kind: 'skill', dc: 10 + rec.lvl });
        c.out.roll = e.id;
        ok = !!e.ok;
    }
    if (ok) {
        const st = c.st;
        st.book = { ...(st.book || {}), [book.key]: [...(((_b = st.book) === null || _b === void 0 ? void 0 : _b[book.key]) || []), rec.id] };
    }
    c.emit('book.copy', { spell: rec.id, ok, gp, h });
    if (scrollIt)
        itemDrop(c, { uid: scrollIt.uid, n: 1 });
    c.dirty();
}
export function costCp(cost) {
    const m = /^(\d+(?:\.\d+)?) (cp|sp|ep|gp|pp)$/.exec(cost || '');
    return m ? Math.round(Number(m[1]) * D.COINS[(m[2])]) : undefined;
}
export function sellPrice(rules, it) {
    var _a, _b, _c;
    if (it.price !== undefined)
        return { cp: Math.round(it.price * 100), why: 'price' };
    const rec = it.id !== undefined ? rules.items.get(it.id) : undefined;
    if (!rec || it.hid || rec.magic)
        return { cp: undefined, why: 'ask' };
    const base = it.base !== undefined ? rules.items.get(it.base) : undefined;
    const own = costCp(rec.cost), was = costCp(base === null || base === void 0 ? void 0 : base.cost);
    if (rec.base && base) {
        if (own === undefined || was === undefined)
            return { cp: undefined, why: 'ask' };
        return { cp: Math.floor((own / ((_a = rec.qty) !== null && _a !== void 0 ? _a : 1) + was / ((_b = base.qty) !== null && _b !== void 0 ? _b : 1)) / 2), why: 'half' };
    }
    const cp = own !== null && own !== void 0 ? own : was;
    if (cp === undefined)
        return { cp: undefined, why: 'ask' };
    const qty = (_c = rec.qty) !== null && _c !== void 0 ? _c : 1;
    if (D.SELL_FULL.includes(rec.cat))
        return { cp: Math.floor(cp / qty), why: 'full' };
    return { cp: Math.floor(cp / qty / 2), why: 'half' };
}
export function priceHint(rec) {
    const v = (rec === null || rec === void 0 ? void 0 : rec.magic) ? (D.MAGIC_VALUE)[rec.magic.rarity] : undefined;
    if (!v)
        return undefined;
    const half = ['potion', 'scroll', 'ammo'].includes(rec.cat);
    const f = (x) => (x === null ? null : half ? Math.floor(x / 2) : x);
    return { from: (f(v[0])), to: f(v[1]), half };
}
const STUDY = ['rest', 'spell', 'taste', 'detect'];
export function itemStudy(c, cmd) {
    const it = itemOf(c, cmd.uid);
    if (!STUDY.includes(cmd.how))
        c.no('bad', 'Как изучить: короткий отдых, «Опознание», пригубить или «Обнаружение магии»');
    if (c.fight && cmd.how !== 'detect')
        c.no('fight', 'Изучать вещь можно после боя: это короткий отдых или минута с заклинанием', { go: 'fight.end' });
    const pay = () => {
        var _a, _b;
        if (cmd.how === 'rest' && cmd.rest !== false) {
            restShort(c, { hd: (_a = cmd.hd) !== null && _a !== void 0 ? _a : 0 });
        }
        if (cmd.how === 'spell' && cmd.by === 'me') {
            if (!c.rules.spells.get('identify'))
                c.no('unknown', 'Заклинания «Опознание» нет в правилах');
            cast(c, { t: 'cast', spell: 'identify', via: (_b = cmd.via) !== null && _b !== void 0 ? _b : 'slot', ...(cmd.slot !== undefined ? { slot: cmd.slot } : {}), ...(cmd.comp !== undefined ? { opts: { comp: cmd.comp } } : {}) });
        }
    };
    if (cmd.how === 'detect') {
        if (typeof cmd.magic !== 'boolean')
            c.no('need', 'Что сказал мастер: вещь волшебная или нет?', { need: { field: 'magic', n: 'Волшебная?' } });
        it.mg = cmd.magic;
        c.emit('item.study', { uid: it.uid, how: 'detect', magic: cmd.magic });
        c.dirty();
        return;
    }
    if (cmd.as !== undefined) {
        const rec = c.rules.items.get(cmd.as);
        if (!rec)
            c.no('unknown', 'Такой вещи нет в правилах. Оставьте её своей: впишите, что сказал мастер');
        if (cmd.how === 'taste' && rec.cat !== 'potion')
            c.no('bad', 'Пригубить можно только зелье. Изучите вещь коротким отдыхом или «Опознанием»');
        if (it.id !== undefined && it.id !== cmd.as)
            c.no('bad', 'Эта вещь уже записана как другая из правил');
        if (it.id === undefined) {
            it.id = cmd.as;
            it.found = it.name;
            delete it.name;
        }
    }
    else if (it.id === undefined && cmd.magic !== false) {
        c.no('need', 'Чем она оказалась? Выберите вещь из правил или отметьте, что она обычная', { need: { field: 'as', n: 'Что это' } });
    }
    pay();
    const rec = it.id !== undefined ? c.rules.items.get(it.id) : undefined;
    delete it.hid;
    it.mg = !!(rec === null || rec === void 0 ? void 0 : rec.magic);
    c.emit('item.study', { uid: it.uid, how: cmd.how, magic: it.mg });
    c.dirty();
}
export function itemCurse(c, cmd) {
    const it = itemOf(c, cmd.uid);
    if (it.cu)
        c.no('same', 'Проклятие этой вещи уже известно');
    curseOn(c, it);
    c.dirty();
}
export function itemUncurse(c, cmd) {
    var _a, _b, _c;
    const it = itemOf(c, cmd.uid);
    if (!it.cu)
        c.no('none', 'Проклятие этой вещи не сработало');
    const how = (_a = cmd.how) !== null && _a !== void 0 ? _a : 'spell';
    if (!D.CURSE_END.includes(how))
        c.no('bad', 'Чем снято: «Снятие проклятия», «Исполнение желаний» или словом мастера');
    const end = (_c = (_b = curseOf(c.rules.items.get(it.id))) === null || _b === void 0 ? void 0 : _b.end) !== null && _c !== void 0 ? _c : 'spell';
    if (end === 'wish' && how === 'spell')
        c.no('curse', 'Это проклятие «Снятие проклятия» не берёт: только «Исполнение желаний» или то, что назовёт мастер', { need: { field: 'how', n: 'Чем снято', from: ['wish', 'dm'] } });
    if (end === 'dm' && how !== 'dm')
        c.no('curse', 'Это проклятие снимается только тем, что назовёт мастер', { need: { field: 'how', n: 'Чем снято', from: ['dm'] } });
    delete it.cu;
    if (it.att) {
        delete it.att;
        c.emit('item.attune', { uid: it.uid, on: false });
    }
    c.emit('item.uncurse', { uid: it.uid, how });
    c.dirty();
}
export function itemPrice(c, cmd) {
    const it = itemOf(c, cmd.uid);
    if (cmd.gp === undefined)
        delete it.price;
    else {
        if (!(cmd.gp >= 0))
            c.no('bad', 'Цена: 0 и больше');
        it.price = Math.round(cmd.gp * 100) / 100;
    }
    c.emit('item.price', { uid: it.uid });
    c.dirty();
}
export function itemSell(c, cmd) {
    var _a, _b;
    const it = itemOf(c, cmd.uid);
    const have = (_a = it.n) !== null && _a !== void 0 ? _a : 1;
    const n = (_b = cmd.n) !== null && _b !== void 0 ? _b : have;
    if (!(n >= 1 && n <= have))
        c.no('bad', `Сколько продать: от 1 до ${have}`);
    curseLock(c, it, 'part');
    let each = cmd.gp !== undefined ? Math.round(cmd.gp * 100) : sellPrice(c.rules, it).cp;
    if (cmd.gp !== undefined && !(cmd.gp >= 0))
        c.no('bad', 'Цена: 0 и больше');
    if (each === undefined)
        c.no('price', 'Сколько дают за эту вещь, скажет мастер или торговец. Впишите цену', { need: { field: 'gp', n: 'Цена за штуку, зм' } });
    if (c.fight)
        c.no('fight', 'Торговать можно после боя', { go: 'fight.end' });
    const total = each * n;
    if (n < have) {
        it.n = have - n;
        if (it.n === 1)
            delete it.n;
    }
    else {
        if (it.eq)
            c.emit('item.off', { uid: it.uid });
        c.h.bag.items = c.h.bag.items.filter((x) => x !== it);
        for (const x of c.h.bag.items)
            if (x.in === it.uid)
                delete x.in;
    }
    c.emit('item.sell', { uid: it.uid, n, cp: total });
    const got = {};
    let left = total;
    for (const [k, v] of [['gp', 100], ['sp', 10], ['cp', 1]]) {
        const q = Math.floor(left / (v));
        if (q)
            got[k] = q;
        left -= q * (v);
    }
    if (total)
        moneyAdd(c, got);
    c.dirty();
}
export function itemCharges(c, cmd) {
    const it = itemOf(c, cmd.uid);
    const ch = c.sheet().charges[it.uid];
    if (!ch)
        c.no('none', 'У этой вещи нет зарядов');
    if (!Number.isInteger(cmd.n) || cmd.n === 0)
        c.no('bad', 'Сколько зарядов: целое, не ноль');
    if (cmd.n > 0) {
        if (ch.left < cmd.n)
            c.no('no-charges', `Зарядов осталось ${ch.left}${ch.on ? '. Вернутся на рассвете' : ''}`, { go: ch.on ? 'rest.long' : undefined });
        it.ch = (it.ch || 0) + cmd.n;
        c.emit('charge.spend', { uid: it.uid, n: cmd.n });
        if (ch.left - cmd.n <= 0)
            lastCharge(c, it.uid);
    }
    else {
        const n = Math.min(-cmd.n, it.ch || 0);
        if (!n)
            c.no('full', `Все заряды на месте: ${ch.max} из ${ch.max}`);
        if (ch.ever) {
            everFits(c, ch, n);
            it.sum = (it.sum || 0) + n;
        }
        it.ch -= n;
        if (!it.ch)
            delete it.ch;
        c.emit('charge.gain', { uid: it.uid, n });
    }
    c.dirty();
}
export function everFits(c, ch, n) {
    const room = ch.ever - ch.sum;
    if (room <= 0)
        c.no('full', `За всё время вещь уже приняла ${ch.ever} из ${ch.ever}: больше она не поглощает${ch.left ? '. Осталось потратить то, что в ней есть' : ' и стала обычной'}`);
    if (n > room)
        c.no('full', `За всё время вещь примет ещё ${room} (уже ${ch.sum} из ${ch.ever}), а здесь ${n}: она не сработает`);
}
export function lastCharge(c, uid) {
    var _a, _b, _c, _d, _e;
    const items = ((_a = c.h.bag) === null || _a === void 0 ? void 0 : _a.items) || [];
    const it = items.find((x) => x.uid === uid);
    const rec = it && c.rules.items.get(it.id);
    const last = (_c = (_b = rec === null || rec === void 0 ? void 0 : rec.magic) === null || _b === void 0 ? void 0 : _b.charges) === null || _c === void 0 ? void 0 : _c.last;
    if (!it || !last)
        return;
    const always = last.length === 1 && last[0].on[0] === 1 && last[0].on[1] === 20;
    const e = always ? null : c.dice('1d20', { kind: 'charges-last', of: uid });
    const roll = e ? e.total : 0;
    const o = always ? last[0] : last.find((x) => roll >= x.on[0] && roll <= x.on[1]);
    const out = { uid, n: rec.n, roll: e ? roll : undefined, rollId: e === null || e === void 0 ? void 0 : e.id, did: 'keep' };
    c.out.last = out;
    if (!o)
        return;
    if (o.gone) {
        out.did = 'gone';
        if (it.eq)
            c.emit('item.off', { uid });
        c.h.bag.items = items.filter((x) => x !== it);
        for (const x of c.h.bag.items)
            if (x.in === uid)
                delete x.in;
        c.emit('item.gone', { uid });
    }
    else if (o.into) {
        out.did = 'into';
        it.id = o.into;
        if (o.base)
            it.base = o.base;
        else
            delete it.base;
        delete it.ch;
        delete it.att;
        out.into = (_e = (_d = c.rules.items.get(o.into)) === null || _d === void 0 ? void 0 : _d.n) !== null && _e !== void 0 ? _e : o.into;
        c.emit('item.into', { uid, id: o.into });
    }
    else if (o.gain) {
        out.did = 'gain';
        const got = Math.min(it.ch || 0, c.dice(String(o.gain), { kind: 'charges', of: uid }).total);
        out.got = got;
        it.ch = (it.ch || 0) - got;
        if (!it.ch)
            delete it.ch;
        if (got)
            c.emit('charge.gain', { uid, n: got });
    }
    c.dirty();
}
export const ONME_PINS_MAX = 18;
export function onMePin(c, cmd) {
    var _a;
    const id = String((_a = cmd.id) !== null && _a !== void 0 ? _a : '');
    if (!id)
        c.no('bad', 'Выберите, что закрепить');
    const prefs = { ...(c.h.prefs || {}) };
    const ids = [...(prefs.onMe || [])];
    const at = ids.indexOf(id);
    if (cmd.on) {
        if (at >= 0)
            c.no('same', 'Уже закреплено');
        if (ids.length >= ONME_PINS_MAX)
            c.no('full', `Закреплено уже ${ONME_PINS_MAX}: удержите закреплённую плитку, чтобы открепить`);
        ids.push(id);
    }
    else {
        if (at < 0)
            c.no('none', 'Это не закреплено');
        ids.splice(at, 1);
    }
    if (ids.length)
        prefs.onMe = ids;
    else
        delete prefs.onMe;
    if (Object.keys(prefs).length)
        c.h.prefs = prefs;
    else
        delete c.h.prefs;
    c.emit('onme.pin', { id, on: !!cmd.on });
}
export function lovedSet(c, cmd) {
    if (!c.rules.creatures.has(cmd.id))
        c.no('none', 'Такого существа в правилах нет');
    const { loved = [], ...prefs } = c.h.prefs || {};
    const id = kinId(cmd.id), l = loved.filter((x) => x !== id);
    if (cmd.on)
        l.push(id);
    if (l.length)
        prefs.loved = l;
    if (Object.keys(prefs).length)
        c.h.prefs = prefs;
    else
        delete c.h.prefs;
    c.emit('loved.set', { id: cmd.id, on: !!cmd.on });
}
export const FIGHT_FIELDS = ['action', 'bonus', 'reaction', 'cls'];
export const FIGHT_PICK_MAX = 24;
export function fightPick(c, cmd) {
    if (!FIGHT_FIELDS.includes(cmd.field))
        c.no('bad', `Поле: ${FIGHT_FIELDS.join(', ')}`);
    const auto = cmd.list === undefined;
    const list = cmd.list || [];
    if (!Array.isArray(list) || list.some((x) => typeof x !== 'string' || !x))
        c.no('bad', 'Плитки — список ключей');
    if (new Set(list).size !== list.length)
        c.no('bad', 'Плитка в списке дважды');
    if (list.length > FIGHT_PICK_MAX)
        c.no('full', `В поле не больше ${FIGHT_PICK_MAX} плиток`);
    const prefs = { ...(c.h.prefs || {}) };
    const look = c.sheet().look;
    const fight = { ...fightPrefs(c.h, look) };
    if (auto)
        delete fight[cmd.field];
    else
        fight[cmd.field] = [...list];
    const some = Object.keys(fight).length > 0;
    if (look) {
        const forms = { ...(prefs.forms || {}) };
        if (some)
            forms[look.key] = fight;
        else
            delete forms[look.key];
        if (Object.keys(forms).length)
            prefs.forms = forms;
        else
            delete prefs.forms;
    }
    else if (some)
        prefs.fight = fight;
    else
        delete prefs.fight;
    if (Object.keys(prefs).length)
        c.h.prefs = prefs;
    else
        delete c.h.prefs;
    c.emit('fight.pick', { field: cmd.field, n: list.length });
}
export const PINS_MAX = 6;
export const PIN_KINDS = ['act', 'spell', 'atk', 'item', 'skill', 'save'];
export function pinSet(c, cmd) {
    var _a;
    if (!PIN_KINDS.includes(cmd.k))
        c.no('bad', `Закрепить можно: ${PIN_KINDS.join(', ')}`);
    const id = String((_a = cmd.id) !== null && _a !== void 0 ? _a : '');
    if (!id)
        c.no('bad', 'Выберите, что закрепить');
    const prefs = { ...(c.h.prefs || {}) };
    const pins = [...(prefs.pins || [])];
    const at = pins.findIndex((p) => p.k === cmd.k && p.id === id);
    if (cmd.on) {
        if (at >= 0)
            c.no('same', 'Уже закреплено');
        if (pins.length >= PINS_MAX)
            c.no('full', `Наверху уже ${PINS_MAX}: открепите одно, чтобы закрепить это`);
        pins.push({ k: cmd.k, id });
    }
    else {
        if (at < 0)
            c.no('none', 'Это не закреплено');
        pins.splice(at, 1);
    }
    if (pins.length)
        prefs.pins = pins;
    else
        delete prefs.pins;
    if (Object.keys(prefs).length)
        c.h.prefs = prefs;
    else
        delete c.h.prefs;
    c.emit('pin', { k: cmd.k, id, on: !!cmd.on });
}
export function itemPut(c, cmd) {
    var _a;
    const it = itemOf(c, cmd.uid);
    const items = c.h.bag.items;
    const name = (x) => { var _a, _b, _c; return (_c = (_b = (_a = c.rules.items.get(x.id)) === null || _a === void 0 ? void 0 : _a.n) !== null && _b !== void 0 ? _b : x.name) !== null && _c !== void 0 ? _c : 'вещь'; };
    if (cmd.into === undefined) {
        if (it.in === undefined)
            c.no('none', 'Вещь и так не во вместилище');
        const from = items.find((x) => x.uid === it.in);
        delete it.in;
        c.emit('item.put', { uid: it.uid, from: from === null || from === void 0 ? void 0 : from.uid });
        c.dirty();
        return;
    }
    const box = itemOf(c, cmd.into);
    const cap = boxOf(c.rules, box);
    if (!cap)
        c.no('bad', `В «${name(box)}» вещи не кладут. Выберите рюкзак, мешок или сумку`);
    if (isMount(c.rules, it))
        c.no('bad', `«${name(it)}» никуда не кладут: это скакун или повозка. Поклажу кладут на них`);
    if (box === it)
        c.no('bad', 'Вещь в саму себя не положить');
    if (it.in === box.uid)
        c.no('same', `Уже лежит в «${name(box)}»`);
    if (isInside(items, box, it.uid))
        c.no('bad', `«${name(box)}» сейчас лежит внутри «${name(it)}». Сначала достаньте её`);
    if (it.eq !== undefined)
        c.no('worn', `«${name(it)}» надета или в руках. Сначала снимите`, { go: 'item.off' });
    const riftIn = items.find((x) => RIFT.includes(x.id) && (x === it || isInside(items, x, it.uid)));
    const riftOut = items.find((x) => RIFT.includes(x.id) && (x === box || isInside(items, box, x.uid)));
    if (riftIn && riftOut) {
        const what = riftIn === it ? `«${name(it)}»` : `«${name(it)}» (в ней «${name(riftIn)}»)`;
        c.no('rift', `Так нельзя: ${what} внутри «${name(riftOut)}» разрывает обе и открывает проход в Астральный план. Положите в обычный рюкзак или мешок`);
    }
    const rec = c.rules.items.get(it.id);
    if (cap.cat && !cap.cat.includes(rec === null || rec === void 0 ? void 0 : rec.cat))
        c.no('bad', `В «${name(box)}» кладут только ${cap.cat.map((k) => ({ ammo: 'боеприпасы', scroll: 'свитки и карты' })[k] || k).join(', ')}`);
    const inside = boxContents(c.rules, items, box.uid);
    const n = (_a = it.n) !== null && _a !== void 0 ? _a : 1;
    if (cap.n !== undefined && inside.n + n > cap.n)
        c.no('full', `Не влезет: в «${name(box)}» ${inside.n} из ${cap.n} штук. Положите часть или в другое место`);
    const lb = ownWeight(c.rules, it) + (boxOf(c.rules, it) && !boxOf(c.rules, it).fixed ? boxContents(c.rules, items, it.uid).lb : 0);
    if (cap.lb !== undefined && inside.lb + lb > cap.lb + 1e-9) {
        c.no('full', `Не влезет: в «${name(box)}» уже ${fmtLb(inside.lb)} из ${cap.lb} фунтов, а «${name(it)}» весит ${fmtLb(lb)}. Выложите что-то или положите в другое место`);
    }
    const from = it.in;
    it.in = box.uid;
    c.emit('item.put', { uid: it.uid, into: box.uid, ...(from !== undefined ? { from } : {}) });
    c.dirty();
}
const fmtLb = (x) => String(Math.round(x * 100) / 100).replace('.', ',');
