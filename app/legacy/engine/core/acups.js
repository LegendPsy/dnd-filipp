// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: engine/core/acups.js
import * as D from '../format/dict.js';
import { derive } from './derive.js';
import { naturalSlot } from './wear.js';
import { condsText } from './when.js';
import { basicAct } from '../format/basic.js';
const AC_KEYS = new Set(['ac', 'ac.calc', 'ac.natural', 'ac.min']);
const HARD_KEYS = new Set(['dis.attacked', 'noadv.attacked']);
const hasKey = (mods, keys) => (mods || []).some((m) => m && typeof m.k === 'string' && keys.has(m.k));
const effAc = (eff) => !!eff && (hasKey(eff.mods, AC_KEYS) || (eff.pick || []).some((p) => hasKey(p.mods, AC_KEYS)));
const effHard = (eff) => !!eff && hasKey(eff.mods, HARD_KEYS);
const hardNote = (eff) => (hasKey(eff.mods, new Set(['dis.attacked'])) ? 'атаки по вам с помехой' : 'никто не атакует вас с преимуществом');
function noteGain(note, pb) {
    if (!note || !/КД/.test(note))
        return null;
    if (/бонус мастерства к КД/.test(note))
        return pb;
    const m = /\+(\d+) к КД/.exec(note);
    return m ? Number(m[1]) : 0;
}
const IF_WORDS = {
    'armor:any': 'когда на вас доспех',
    'armor:none': 'когда на вас нет доспеха',
    'armor:heavy': 'в тяжёлом доспехе',
    '!armor:heavy': 'не в тяжёлом доспехе',
    'armor:none|light & !shield': 'без доспеха или в лёгком, без щита',
    'wield:dual': 'когда в каждой руке по рукопашному оружию',
    conc: 'пока держите концентрацию',
    'wield:double-bladed-scimitar & wield:two': 'когда держите двухклинковый скимитар двумя руками',
};
export function acUps(hero, rules, sheet = derive(hero, rules)) {
    var _a, _b, _c, _d, _e, _f, _g, _h, _j, _k, _l, _m, _o, _p;
    const now = sheet.ac;
    const ups = [];
    const st = hero.state || {};
    const acts = st.act || [];
    const withAct = (a, drop = []) => {
        const h = structuredClone(hero);
        h.state = h.state || {};
        h.state.act = [...(h.state.act || []).filter((x) => !(x.id === a.id && x.src === a.src) && !(x.src === a.src && drop.includes(x.id))), a];
        return derive(h, rules).ac;
    };
    const isOn = (id, srcs) => acts.some((x) => (x.id === id && srcs.includes(x.src)) || (x.src === 'other' && x.spell === id));
    const seen = new Set();
    for (const sp of sheet.spells || []) {
        if (seen.has(`s:${sp.id}`))
            continue;
        const rec = rules.spells.get(sp.id);
        if (!rec)
            continue;
        const base = { id: rec.id, n: rec.n, cost: rec.time, lvl: rec.lvl, conc: !!rec.conc || undefined, when: rec.when, sp };
        if (effAc(rec.eff)) {
            seen.add(`s:${sp.id}`);
            if (isOn(rec.id, ['spell'])) {
                ups.push({ kind: 'spell', ...base, ac: now, on: true });
                continue;
            }
            const ac = withAct({ id: rec.id, src: 'spell', slot: rec.lvl || undefined, opts: { self: true } });
            if (ac > now)
                ups.push({ kind: 'spell', ...base, ac });
        }
        else if (effHard(rec.eff)) {
            seen.add(`s:${sp.id}`);
            ups.push({ kind: 'hard', ...base, ac: null, on: isOn(rec.id, ['spell']) || undefined, note: hardNote(rec.eff) });
        }
    }
    for (const a of sheet.acts || []) {
        if (!(a === null || a === void 0 ? void 0 : a.id) || seen.has(`a:${a.id}`))
            continue;
        if (((_a = a.src) === null || _a === void 0 ? void 0 : _a.kind) === 'option' || a.cost === 'auto' || !['action', 'bonus', 'reaction', 'free'].includes(a.cost))
            continue;
        const raw = (_b = rules.acts.get(a.id)) === null || _b === void 0 ? void 0 : _b.a;
        const spell = a.spell ? rules.spells.get(a.spell) : null;
        const eff = spell ? spell.eff : raw === null || raw === void 0 ? void 0 : raw.eff;
        const base = { id: a.id, n: a.n || (spell === null || spell === void 0 ? void 0 : spell.n) || (raw === null || raw === void 0 ? void 0 : raw.n) || a.id, cost: a.cost, when: a.when, act: a, conc: !!((spell === null || spell === void 0 ? void 0 : spell.conc) || (eff === null || eff === void 0 ? void 0 : eff.conc)) || undefined };
        if (effAc(eff)) {
            seen.add(`a:${a.id}`);
            if (spell && seen.has(`s:${spell.id}`))
                continue;
            const src = spell ? 'spell' : a.item ? 'item' : 'act';
            const id = spell ? spell.id : a.id;
            if (isOn(id, [src, 'act', 'item'])) {
                ups.push({ kind: 'act', ...base, ac: now, on: true });
                continue;
            }
            const ac = withAct({ id, src, opts: { self: true } });
            if (ac > now)
                ups.push({ kind: 'act', ...base, ac });
            continue;
        }
        if (effHard(eff)) {
            seen.add(`a:${a.id}`);
            ups.push({ kind: 'hard', ...base, ac: null, note: hardNote(eff) });
            continue;
        }
        const plus = noteGain(raw === null || raw === void 0 ? void 0 : raw.note, sheet.pb);
        if (plus) {
            seen.add(`a:${a.id}`);
            ups.push({ kind: 'act', ...base, ac: null, plus, note: `+${plus} к КД против этой атаки` });
        }
    }
    for (const id of ['cover-half', 'cover-three']) {
        const b = basicAct(rules, id);
        if (!b)
            continue;
        if (isOn(id, ['basic'])) {
            ups.push({ kind: 'basic', id, n: b.n, cost: b.cost, ac: now, on: true });
            continue;
        }
        const ac = withAct({ id, src: 'basic' }, ['cover-half', 'cover-three']);
        if (ac > now)
            ups.push({ kind: 'basic', id, n: b.n, cost: b.cost, ac, note: id === 'cover-half' ? 'низкая стена, мебель, другое существо' : 'бойница, толстый ствол дерева' });
    }
    const dodge = basicAct(rules, 'dodge');
    if (dodge)
        ups.push({ kind: 'hard', id: 'dodge', n: dodge.n, cost: dodge.cost, ac: null, on: isOn('dodge', ['basic']) || undefined, note: 'атаки по вам с помехой до вашего хода' });
    const items = ((_c = hero.bag) === null || _c === void 0 ? void 0 : _c.items) || [];
    const ringFree = () => (items.some((x) => x.eq === 'ring1') ? 'ring2' : 'ring1');
    for (const it of items) {
        const rec = rules.items.get((_d = it.id) !== null && _d !== void 0 ? _d : it.base);
        if (!rec)
            continue;
        const base = rec.base ? rules.items.get(rec.base) : null;
        const cat = rec.cat === 'armor' || rec.cat === 'shield' ? rec.cat : (base === null || base === void 0 ? void 0 : base.cat) === 'armor' || (base === null || base === void 0 ? void 0 : base.cat) === 'shield' ? base.cat : rec.cat;
        const armorLike = !!(rec.armor || (base === null || base === void 0 ? void 0 : base.armor)) && (cat === 'armor' || cat === 'shield');
        if (!armorLike && !hasKey(rec.mods, AC_KEYS))
            continue;
        const attune = !!((_e = rec.magic) === null || _e === void 0 ? void 0 : _e.attune);
        const worn = it.eq !== undefined;
        if (worn && (!attune || it.att))
            continue;
        const slot = worn ? it.eq : cat === 'armor' ? 'armor' : cat === 'shield' ? 'shield' : rec.cat === 'ring' || naturalSlot(rec) === 'ring' ? ringFree() : rec.slot || naturalSlot(rec) || 'worn';
        const h = structuredClone(hero);
        const mine = h.bag.items.find((x) => x.uid === it.uid);
        if (!worn) {
            const clash = slot === 'shield' ? ['shield', 'off', 'both'] : [slot];
            for (const x of h.bag.items)
                if (x !== mine && clash.includes(x.eq))
                    delete x.eq;
            mine.eq = slot;
        }
        if (attune)
            mine.att = true;
        const ac = derive(h, rules).ac;
        if (ac <= now)
            continue;
        ups.push({
            kind: 'item', id: it.uid, n: it.name || rec.n, ac, slot,
            cost: worn || (attune && !it.att) ? 'out' : cat === 'shield' ? 'action' : cat === 'armor' ? 'out' : 'free',
            attune: attune && !it.att ? true : undefined, worn: worn || undefined,
            note: worn ? 'надета, нужна настройка (короткий отдых)' : cat === 'armor' ? 'надевается минуты: вне боя' : cat === 'shield' ? 'взять в руку действием' : attune && !it.att ? 'надеть и настроиться (короткий отдых)' : 'надеть',
        });
    }
    const counted = new Set((sheet.acParts || []).map((p) => { var _a; return (_a = p.src) === null || _a === void 0 ? void 0 : _a.id; }).filter(Boolean));
    for (const f of sheet.feats || []) {
        const raw = (_g = (_f = rules.features.get(f.id)) === null || _f === void 0 ? void 0 : _f.f) !== null && _g !== void 0 ? _g : (_j = (_h = rules.feats) === null || _h === void 0 ? void 0 : _h.get) === null || _j === void 0 ? void 0 : _j.call(_h, f.id);
        for (const m of (raw === null || raw === void 0 ? void 0 : raw.mods) || []) {
            if (!m || m.k !== 'ac' || !m.if || counted.has(f.id) || seen.has(`f:${f.id}`))
                continue;
            seen.add(`f:${f.id}`);
            ups.push({ kind: 'when', id: f.id, n: f.n, src: { kind: f.kind, id: f.id, n: f.n }, ac: null, plus: typeof m.v === 'number' ? m.v : undefined, note: IF_WORDS[m.if] || 'при особом условии' });
        }
    }
    for (const h of sheet.hints || []) {
        if (h.k !== 'ac' || !((_k = h.ask) === null || _k === void 0 ? void 0 : _k.length) || seen.has(`f:${(_l = h.src) === null || _l === void 0 ? void 0 : _l.id}`))
            continue;
        seen.add(`f:${(_m = h.src) === null || _m === void 0 ? void 0 : _m.id}`);
        ups.push({ kind: 'when', id: (_o = h.src) === null || _o === void 0 ? void 0 : _o.id, n: (_p = h.src) === null || _p === void 0 ? void 0 : _p.n, src: h.src, ac: null, plus: sheet.valueOf(h), note: condsText(h.ask).join(' и ') });
    }
    return { now, ups };
}
