// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: rules/2014/items/index.js
import { weapons } from './weapons.js';
import { armor } from './armor.js';
import { gear } from './gear.js';
import { tools } from './tools.js';
import { packs } from './packs.js';
import { magicItems } from './magic.js';
import { treasure } from './treasure.js';
import { gearMore } from './gear-more.js';
import { USE } from './use.js';
import { CURSE, PROPS } from './special.js';
import { BUTTONS } from './buttons.js';
import { campaignItems } from './campaign.js';
import { MORE } from './more.js';
import { LAST } from './last.js';
import { BOXES } from './boxes.js';
import { FIX } from './fix.js';
import { withRolls } from './rolls.js';
import { ADV } from './adv.js';
import { ANSWERS } from './answers.js';
import { DMG } from './check-dmg.js';
import { BOOKS } from './check-books.js';
import { GEAR } from './check-gear.js';
import { ADVENTURES } from './check-adv.js';
import { KIN } from './check-kin.js';
import { PROMISE } from './check-promise.js';
import { firearms } from './firearms.js';
import { mounts } from './mounts.js';
import { magicMore } from './magic-more.js';
import { runedItems } from './runed.js';
import { trinketTables } from './trinket-tables.js';
const withUse = (list) => list.map((it) => {
    if (it.sp && it.acts)
        return it;
    const u = USE[it.id];
    if (u)
        return { ...it, ...u };
    if (it.cat === 'ammo')
        return { ...it, when: 'carried', acts: [{ id: `${it.id}-use`, n: 'Выстрелить', cost: 'free', pay: [{ item: 1 }], note: 'кладёте на тетиву именно этот: следующая атака его и выпустит. Обычные боеприпасы уходят сами с каждой атакой' }] };
    if (it.cat === 'potion' || it.cat === 'scroll') {
        return { ...it, when: 'carried', acts: [{ id: `${it.id}-use`, n: 'Использовать', cost: 'action', pay: [{ item: 1 }], note: 'что вещь делает, сказано в её описании; мастер решает остальное' }] };
    }
    return it;
});
const withMore = (list) => list.map((it) => {
    const m = MORE[it.id];
    if (!m)
        return it;
    const out = { ...it };
    if (m.mods)
        out.mods = [...(it.mods || []), ...m.mods];
    if (m.acts)
        out.acts = [...(it.acts || []), ...m.acts];
    for (const k of (['when', 'base', 'cat', 'weapon']))
        if (m[k] !== undefined)
            out[k] = m[k];
    if (!out.when && (out.mods || out.acts))
        out.when = ['staff', 'wand', 'rod', 'weapon'].includes(out.cat) ? 'held' : 'worn';
    return out;
});
const withLast = (list) => list.map((it) => {
    var _a;
    const m = LAST[it.id];
    if (!m)
        return it;
    const out = { ...it };
    if (m.mods)
        out.mods = [...(it.mods || []), ...m.mods];
    if (m.acts)
        out.acts = [...(it.acts || []), ...m.acts];
    for (const k of (['when', 'cat', 'weapon']))
        if (m[k] !== undefined)
            out[k] = m[k];
    if (m.base === null)
        delete out.base;
    else if (m.base !== undefined)
        out.base = m.base;
    if (m.charges)
        out.magic = { ...(it.magic || {}), charges: { ...(((_a = it.magic) === null || _a === void 0 ? void 0 : _a.charges) || {}), ...m.charges } };
    if (!out.when && (out.mods || out.acts))
        out.when = ['staff', 'wand', 'rod', 'weapon'].includes(out.cat) ? 'held' : 'worn';
    return out;
});
const withSpecial = (list) => list.map((it) => {
    const cu = CURSE[it.id];
    const pr = PROPS[it.id];
    const bt = BUTTONS[it.id];
    if (!cu && !pr && !bt)
        return it;
    const out = { ...it };
    if (cu) {
        if (!it.curse)
            throw new Error(`special.js: у вещи ${it.id} нет проклятия в базе`);
        out.curse = cu;
        const keys = new Set((cu.mods || []).map((m) => m.k));
        if (it.mods && keys.size) {
            out.mods = it.mods.filter((m) => !keys.has(m.k));
            if (!out.mods.length) {
                delete out.mods;
                if (!out.acts)
                    delete out.when;
            }
        }
    }
    if (pr) {
        out.acts = [...(it.acts || []), ...pr.acts];
        if (!out.when)
            out.when = pr.when || (['staff', 'wand', 'rod', 'weapon'].includes(it.cat) ? 'held' : 'worn');
    }
    if (bt) {
        out.acts = [...(out.acts || []), ...bt.acts];
        if (!out.when)
            out.when = bt.when;
    }
    return out;
});
const withBox = (list) => list.map((it) => (BOXES[it.id] ? { ...it, box: BOXES[it.id] } : it));
const withAdv = (list) => list.map((it) => {
    const a = ADV[it.id];
    if (!a)
        return it;
    const out = { ...it };
    let mods = [...(it.mods || [])];
    if (a.drop)
        mods = mods.filter((m) => { var _a; return !((_a = a.drop) === null || _a === void 0 ? void 0 : _a.includes(m.k)); });
    if (a.mods)
        mods = [...mods, ...a.mods];
    if (mods.length)
        out.mods = mods;
    else
        delete out.mods;
    let acts = (it.acts || []).filter((x) => { var _a; return !((_a = a.dropActs) === null || _a === void 0 ? void 0 : _a.includes(x.id)); });
    if (a.patch) {
        for (const id of Object.keys(a.patch))
            if (!acts.some((x) => x.id === id))
                throw new Error(`adv.js: у вещи ${it.id} нет кнопки ${id}`);
        acts = acts.map((x) => {
            var _a, _b;
            const p = (_a = a.patch) === null || _a === void 0 ? void 0 : _a[x.id];
            if (!p)
                return x;
            const eff = p.eff ? { ...(x.eff || {}), ...p.eff, mods: [...(((_b = x.eff) === null || _b === void 0 ? void 0 : _b.mods) || []), ...(p.eff.mods || [])] } : x.eff;
            return { ...x, ...(eff ? { eff } : {}), ...(p.note ? { note: p.note } : {}) };
        });
    }
    if (a.acts)
        acts = [...acts, ...a.acts];
    if (acts.length)
        out.acts = acts;
    else
        delete out.acts;
    if (a.when)
        out.when = a.when;
    else if (!out.when && (out.mods || out.acts))
        out.when = ['staff', 'wand', 'rod', 'weapon'].includes(out.cat) ? 'held' : 'worn';
    return out;
});
const withFix = (list) => list.map((it) => {
    const f = FIX[it.id];
    if (!f)
        return it;
    const out = { ...it };
    let mods = (it.mods || []).filter((m) => { var _a; return !((_a = f.drop) === null || _a === void 0 ? void 0 : _a.includes(m.k)); });
    if (f.mods)
        mods = [...mods, ...f.mods];
    if (mods.length)
        out.mods = mods;
    else
        delete out.mods;
    if (f.cost) {
        for (const id of Object.keys(f.cost))
            if (!(it.acts || []).some((x) => x.id === id))
                throw new Error(`fix.js: у вещи ${it.id} нет кнопки ${id}`);
        out.acts = it.acts.map((x) => { var _a; return (((_a = f.cost) === null || _a === void 0 ? void 0 : _a[x.id]) ? { ...x, cost: f.cost[x.id] } : x); });
    }
    if (f.act) {
        for (const id of Object.keys(f.act))
            if (!(out.acts || []).some((x) => x.id === id))
                throw new Error(`fix.js: у вещи ${it.id} нет кнопки ${id}`);
        out.acts = out.acts.map((x) => { var _a; return (((_a = f.act) === null || _a === void 0 ? void 0 : _a[x.id]) ? { ...x, ...f.act[x.id] } : x); });
    }
    if (f.acts)
        out.acts = [...(out.acts || []), ...f.acts];
    if (f.when)
        out.when = f.when;
    if (f.weapon) {
        out.weapon = f.weapon;
        delete out.base;
    }
    if (f.by !== undefined)
        out.magic = { ...out.magic, by: f.by };
    if (!out.when && (out.mods || out.acts))
        out.when = ['staff', 'wand', 'rod', 'weapon'].includes(out.cat) ? 'held' : 'worn';
    return out;
});
const withAnswers = (list) => {
    const left = new Set(Object.keys(ANSWERS));
    const res = list.map((it) => {
        const f = ANSWERS[it.id];
        if (!f)
            return it;
        left.delete(it.id);
        const out = { ...it };
        for (const id of Object.keys(f.act || {}))
            if (!(it.acts || []).some((x) => x.id === id))
                throw new Error(`answers.js: у вещи ${it.id} нет кнопки ${id}`);
        const acts = (it.acts || []).map((x) => { var _a; return (((_a = f.act) === null || _a === void 0 ? void 0 : _a[x.id]) ? Object.fromEntries(Object.entries({ ...x, ...f.act[x.id] }).filter(([, v]) => v !== undefined)) : x); });
        out.acts = [...acts, ...(f.acts || [])];
        if (f.charges)
            out.magic = { ...(it.magic || {}), charges: f.charges };
        if (f.when)
            out.when = f.when;
        if (!out.when)
            out.when = ['staff', 'wand', 'rod', 'weapon'].includes(out.cat) ? 'held' : 'worn';
        return out;
    });
    if (left.size)
        throw new Error(`answers.js: нет таких вещей: ${[...left].join(', ')}`);
    return res;
};
const withCheck = (list, book) => {
    const withPlus = ({ plus, ...a }) => {
        if (!plus)
            return a;
        if (!a.eff)
            throw new Error(`сверка: у кнопки ${a.id} нет эффекта, дописывать не к чему`);
        return { ...a, eff: { ...a.eff, ...plus, ...(plus.mods ? { mods: [...(a.eff.mods || []), ...plus.mods] } : {}) } };
    };
    const left = new Set(Object.keys(book));
    const clean = (o) => Object.fromEntries(Object.entries(o).filter(([, v]) => v !== undefined));
    const res = list.map((it) => {
        const f = book[it.id];
        if (!f)
            return it;
        left.delete(it.id);
        const out = { ...it };
        for (const k of f.drop || [])
            if (!(it.mods || []).some((m) => m.k === k))
                throw new Error(`сверка: у вещи ${it.id} нет изменения ${k}`);
        const mods = [...(it.mods || []).filter((m) => { var _a; return !((_a = f.drop) === null || _a === void 0 ? void 0 : _a.includes(m.k)); }), ...(f.mods || [])];
        if (mods.length)
            out.mods = mods;
        else
            delete out.mods;
        for (const id of [...Object.keys(f.act || {}), ...(f.dropActs || [])])
            if (!(it.acts || []).some((x) => x.id === id))
                throw new Error(`сверка: у вещи ${it.id} нет кнопки ${id}`);
        const acts = [...(it.acts || []).filter((x) => { var _a; return !((_a = f.dropActs) === null || _a === void 0 ? void 0 : _a.includes(x.id)); }).map((x) => { var _a; return (((_a = f.act) === null || _a === void 0 ? void 0 : _a[x.id]) ? clean(withPlus({ ...x, ...f.act[x.id] })) : x); }), ...(f.acts || [])];
        if (acts.length)
            out.acts = acts;
        else
            delete out.acts;
        for (const k of (['when', 'base', 'cat', 'weapon', 'armor', 'contains', 'charges', 'lb', 'holds', 'inForm', 'near']))
            if (f[k] === null)
                delete out[k];
            else if (f[k] !== undefined)
                out[k] = f[k];
        if (f.magic)
            out.magic = clean({ ...it.magic, ...f.magic });
        if (f.curse)
            out.curse = { ...(it.curse === true ? {} : it.curse), ...f.curse };
        if (!out.mods && !out.acts)
            delete out.when;
        else if (!out.when)
            out.when = ['staff', 'wand', 'rod', 'weapon'].includes(out.cat) ? 'held' : 'worn';
        return out;
    });
    if (left.size)
        throw new Error(`сверка: нет таких вещей: ${[...left].join(', ')}`);
    return res;
};
const FOE = { aberration: 'аберрации', construct: 'конструкту', dragon: 'дракону', fiend: 'исчадию', giant: 'великану', good: 'доброму существу', human: 'человеку', plant: 'растению', undead: 'нежити' };
const withFoeDice = (list) => list.map((it) => {
    var _a, _b;
    if (!it.weapon && ((_a = it.base) === null || _a === void 0 ? void 0 : _a.cat) !== 'weapon')
        return it;
    const mine = (it.mods || []).filter((m) => /^dmg(\.dice)?\.weapon$/.test(m.k) && /target:/.test(m.if || ''));
    if (!mine.length)
        return it;
    const out = { ...it, acts: [...(it.acts || [])], mods: it.mods.filter((m) => !mine.includes(m)) };
    for (const [i, m] of mine.entries()) {
        const [, not, words] = (/(!?)target:([\w|]+)/.exec(m.if));
        const who = words.split('|').map((w) => FOE[w]);
        if (who.some((w) => !w))
            throw new Error(`лишний урон: у вещи ${it.id} цель ${words} без названия`);
        const thrown = /atk:throw/.test(m.if);
        out.acts.push({
            id: `${it.id}-foe${i ? i + 1 : ''}`, n: not ? 'Урон по живым' : `Урон по ${who.join(' или ')}`, cost: 'free', when: 'my-hit',
            if: /with:/.test(m.if) ? m.if : `with:${it.id} & ${m.if}`,
            dmg: [{ d: String(m.v), t: (_b = m.t) !== null && _b !== void 0 ? _b : 'weapon' }],
            note: `${thrown ? 'метнули это оружие и попали' : 'попали этим оружием'} ${not ? `не по ${who.join(' и не по ')}` : `по ${who.join(' или ')}`}: добавьте этот урон`,
        });
    }
    if (!out.mods.length)
        delete out.mods;
    return out;
});
export const basicItems = withBox(withUse([...weapons, ...armor, ...gear, ...tools, ...packs]));
const late = [...firearms, ...mounts, ...magicMore, ...runedItems, ...trinketTables];
const withNock = (list) => list.map((it) => (it.cat !== 'ammo' || !it.acts ? it
    : { ...it, acts: it.acts.map((a) => (a.id === `${it.id}-use` ? { ...a, nock: true } : a)) }));
export const items = [...withNock(withFoeDice([DMG, BOOKS, ADVENTURES, GEAR, KIN, PROMISE].reduce(withCheck, withRolls(withAnswers(withFix(withBox(withAdv(withSpecial(withUse([...weapons, ...armor, ...gear, ...tools, ...packs, ...gearMore, ...treasure, ...withLast(withMore(magicItems)), ...campaignItems])))))))))), ...late];
