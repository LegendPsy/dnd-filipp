// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: engine/core/rolls.js
import * as D from '../format/dict.js';
import { fitsRoll } from './mods.js';
export function rollKeys(q) {
    var _a, _b, _c;
    switch (q.kind) {
        case 'save': return ['d20', 'save', `save-${q.ab}`];
        case 'conc': return ['d20', 'save', 'save-con', 'conc'];
        case 'death': return ['d20', 'save', 'death'];
        case 'check': return ['d20', 'check', `check-${q.ab}`];
        case 'skill': {
            const ab = (_a = D.SKILLS[q.skill || '']) === null || _a === void 0 ? void 0 : _a.ab;
            return ['d20', 'check', `check-${ab}`, 'skill', `skill-${q.skill}`];
        }
        case 'init': return ['d20', 'check', 'check-dex', 'init'];
        case 'attack': {
            const range = (_b = q.range) !== null && _b !== void 0 ? _b : (_c = q.attack) === null || _c === void 0 ? void 0 : _c.range;
            return ['d20', 'attack', ...(range ? [`attack-${range}`] : [])];
        }
        case 'attacked': return ['attacked', ...(q.range ? [`attacked-${q.range}`] : [])];
    }
    return [];
}
export function rollCtx(q, sheet) {
    var _a;
    if (q.kind === 'attack' && q.attack) {
        const a = q.attack;
        const atk = new Set([a.range, a.kind === 'spell' || (a.kind === 'act' && a.spell) ? 'spell' : 'weapon']);
        if (a.kind === 'unarmed')
            atk.add('unarmed');
        if (a.thrown)
            atk.add('throw');
        return { atk, ab: a.ab, weapon: new Set(a.props || []), prof: a.prof, spell: a.kind === 'spell', spellId: a.kind === 'spell' ? a.with : undefined, cls: a.cls, lvl: a.lvl, ...(a.with !== undefined && a.kind !== 'spell' ? { with: a.with } : {}), ...(a.uid !== undefined ? { uid: a.uid } : {}), ...(q.ctx || {}) };
    }
    if (q.kind === 'skill')
        return { ab: (_a = D.SKILLS[q.skill || '']) === null || _a === void 0 ? void 0 : _a.ab, skill: q.skill, ...(sheet ? { prof: profOf(sheet, q) } : {}), ...(q.ctx || {}) };
    if (q.kind === 'init')
        return { ab: 'dex', ...(q.ctx || {}) };
    if (q.kind === 'conc')
        return { ab: 'con', ...((sheet === null || sheet === void 0 ? void 0 : sheet.concOf) || {}), ...(q.ctx || {}) };
    return { ab: q.ab, ...(sheet && q.tool && toolPb(sheet, q) ? { tool: q.tool } : {}), ...(q.ctx || {}) };
}
const DEEDS = {
    'vs:grapple': { skill: ['athletics', 'acrobatics'], ab: ['str', 'dex'] },
    'vs:forced-move': { skill: ['athletics', 'acrobatics'], ab: ['str', 'dex'] },
    'target:forgery': { skill: ['sleight'], ab: ['dex', 'int'] },
    'vs:this-tool': { skill: [], ab: ['str', 'dex', 'con', 'int', 'wis', 'cha'] },
};
function asksHere(h, q) {
    if (q.kind !== 'check' && q.kind !== 'skill' && q.kind !== 'init')
        return true;
    return (h.ask || []).every((a) => {
        const d = DEEDS[a.trim()];
        return !d || (q.kind === 'skill' ? d.skill.includes(q.skill || '') : q.kind === 'check' && d.ab.includes(q.ab || ''));
    });
}
const byBlind = (x) => { var _a; return ((_a = x.src) === null || _a === void 0 ? void 0 : _a.kind) === 'cond' && x.src.id === 'blinded'; };
export function rollInfo(sheet, q) {
    var _a, _b, _c, _d, _e, _f, _g, _h, _j, _k, _l, _m, _o, _p, _q, _r, _s;
    const bag = sheet.changes;
    const keys = rollKeys(q);
    const ctx = rollCtx(q, sheet);
    const found = (kind) => keys.flatMap((k) => bag.get(`${kind}.${k}`, ctx, sheet.hpOk).map((e) => ({ roll: k, src: e.src })));
    const adv = found('adv');
    const dis = found('dis');
    const noadv = found('noadv');
    const nodis = found('nodis').length > 0;
    const hints = sheet.hints.filter((h) => {
        var _a;
        if (((_a = h.roll) === null || _a === void 0 ? void 0 : _a.length) && !fitsRoll(h, ctx))
            return false;
        if (!asksHere(h, q))
            return false;
        const m = /^(adv|dis|noadv|roll\.min|save|check|skill|atk)\.(.+)$/.exec(h.k);
        if (!m)
            return false;
        if (m[1] === 'adv' || m[1] === 'dis' || m[1] === 'noadv')
            return keys.includes(m[2]);
        if (m[1] === 'roll.min')
            return keys.includes(m[2]);
        if (q.kind === 'save' || q.kind === 'conc' || q.kind === 'death')
            return m[1] === 'save' && (m[2] === 'all' || m[2] === (q.kind === 'conc' ? 'con' : q.ab));
        if (q.kind === 'skill')
            return (m[1] === 'skill' && (m[2] === q.skill || m[2] === `exp.${q.skill}`)) || (m[1] === 'check' && (m[2] === 'all' || m[2] === 'fail' || m[2] === ctx.ab || m[2] === `exp.${ctx.ab}`));
        if (q.kind === 'attack')
            return m[1] === 'atk' && plusKeys(q).includes(h.k);
        if (q.kind === 'check' || q.kind === 'init')
            return m[1] === 'check' && (m[2] === 'all' || (m[2] === 'fail' && q.kind === 'check') || m[2] === ctx.ab || m[2] === `exp.${ctx.ab}`);
        return false;
    });
    const feel = q.kind === 'attack' && dis.some(byBlind) ? ((_a = sheet.senses) === null || _a === void 0 ? void 0 : _a.blindsight) || 0 : 0;
    if (feel && ((_b = ctx.atk) === null || _b === void 0 ? void 0 : _b.has('melee')))
        dis.splice(0, dis.length, ...dis.filter((x) => !byBlind(x)));
    else if (feel)
        hints.push({ k: 'nodis.blind', if: `near:${feel}`, ask: [`near:${feel}`], src: (_c = dis.find(byBlind)) === null || _c === void 0 ? void 0 : _c.src });
    const yes = new Set((q.yes || []).map((x) => x.trim()));
    const on = hints.filter((h) => { var _a; return ((_a = h.ask) === null || _a === void 0 ? void 0 : _a.length) && h.ask.every((a) => yes.has(a.trim())); });
    for (const h of on) {
        const k = h.k.split('.')[0];
        if (k === 'adv')
            adv.push({ roll: h.k.slice(4), src: h.src, yes: true });
        else if (k === 'dis')
            dis.push({ roll: h.k.slice(4), src: h.src, yes: true });
        else if (k === 'noadv')
            noadv.push({ roll: h.k.slice(6), src: h.src, yes: true });
        else if (h.k === 'nodis.blind')
            dis.splice(0, dis.length, ...dis.filter((x) => !byBlind(x)));
    }
    if (nodis)
        dis.length = 0;
    const advOn = adv.length > 0 && noadv.length === 0;
    const mode = (advOn ? 1 : 0) - (dis.length ? 1 : 0);
    let mod = 0;
    let fail = false;
    switch (q.kind) {
        case 'save':
            mod = (_e = (_d = sheet.saves[q.ab || '']) === null || _d === void 0 ? void 0 : _d.v) !== null && _e !== void 0 ? _e : 0;
            fail = !!((_f = sheet.saves[q.ab || '']) === null || _f === void 0 ? void 0 : _f.fail);
            break;
        case 'conc':
            mod = sheet.saves.con.v + concPlus(sheet, ctx);
            fail = !!sheet.saves.con.fail;
            break;
        case 'death':
            mod = sumKey(sheet, 'save.all', ctx) + sumKey(sheet, 'save.death', ctx);
            break;
        case 'check':
            mod = ((_g = sheet.checks[q.ab || '']) !== null && _g !== void 0 ? _g : 0) + (toolPb(sheet, q) ? toolPb(sheet, q) - halfPb(sheet, ctx) : 0);
            fail = bag.get('check.fail', ctx, sheet.hpOk).length > 0;
            break;
        case 'skill':
            mod = (_j = (_h = sheet.skills[q.skill || '']) === null || _h === void 0 ? void 0 : _h.v) !== null && _j !== void 0 ? _j : 0;
            fail = bag.get('check.fail', ctx, sheet.hpOk).length > 0;
            break;
        case 'init':
            mod = sheet.init;
            break;
        case 'attack':
            mod = (_l = (_k = q.attack) === null || _k === void 0 ? void 0 : _k.hit) !== null && _l !== void 0 ? _l : 0;
            break;
    }
    const yesDice = [];
    for (const h of on) {
        if (/^(adv|dis|noadv|nodis|roll\.min)\./.test(h.k))
            continue;
        if (h.k === 'check.fail') {
            fail = true;
            continue;
        }
        if (h.k.startsWith('skill.exp.')) {
            mod += expPlus(sheet, q, ctx);
            continue;
        }
        if (h.k.startsWith('check.exp.')) {
            if (q.kind === 'skill' && ((_m = sheet.skills[q.skill || '']) === null || _m === void 0 ? void 0 : _m.prof) === 1)
                mod += sheet.pb;
            continue;
        }
        if (isDiceF(h.v))
            yesDice.push({ f: String(h.v), k: h.k, src: h.src });
        else
            mod += sheet.valueOf(h);
    }
    const dice = plusKeys(q).flatMap((k) => bag.get(k, ctx, sheet.hpOk)).filter((e) => isDiceF(e.v)).map((e) => ({ f: String(e.v), k: e.k, src: e.src })).concat(yesDice);
    let min = 0;
    for (const k of keys)
        for (const e of bag.get(`roll.min.${k}`, { ...ctx, prof: profOf(sheet, q) }, sheet.hpOk))
            min = Math.max(min, sheet.valueOf(e));
    for (const h of on)
        if (h.k.startsWith('roll.min.'))
            min = Math.max(min, sheet.valueOf(h));
    let low = 0;
    for (const k of keys)
        for (const e of bag.get(`total.min.${k}`, ctx, sheet.hpOk))
            low = Math.max(low, sheet.valueOf(e));
    const luck = keys.some((k) => bag.get(`luck.${k}`, ctx, sheet.hpOk).length > 0);
    const fixed = keys.flatMap((k) => bag.get(`d20.set.${k}`, ctx, sheet.hpOk)).map((e) => sheet.valueOf(e))[0];
    const fate = fixed !== undefined || keys.some((k) => bag.get(`fate.${k}`, ctx, sheet.hpOk).length > 0);
    const third = keys.some((k) => bag.get(`third.${k}`, ctx, sheet.hpOk).length > 0);
    return {
        keys,
        luck,
        third,
        fate,
        fixed,
        plus: plusKeys(q),
        dice,
        mod,
        adv: mode,
        why: { adv, dis, noadv },
        nodis,
        hints,
        yes: on,
        fail,
        min,
        low,
        reroll1: ((_o = sheet.flags) === null || _o === void 0 ? void 0 : _o.reroll1) ? ((_q = (_p = bag === null || bag === void 0 ? void 0 : bag.get('d20.reroll1', {})[0]) === null || _p === void 0 ? void 0 : _p.src) === null || _q === void 0 ? void 0 : _q.n) || 'Везучий' : '',
        crit: q.kind === 'attack' ? (_s = (_r = q.attack) === null || _r === void 0 ? void 0 : _r.crit) !== null && _s !== void 0 ? _s : sheet.crit : 20,
    };
}
const AB_OF = ({ str: 'Силы', dex: 'Ловкости', con: 'Телосложения', int: 'Интеллекта', wis: 'Мудрости', cha: 'Харизмы' });
export function modParts(sheet, q, info) {
    var _a, _b, _c, _d, _e, _f, _g, _h, _j, _k, _l, _m, _o, _p, _q, _r, _s, _t, _u, _v, _w, _x, _y, _z, _0, _1;
    const bag = sheet.changes;
    const ctx = rollCtx(q, sheet);
    const out = [];
    const put = (n, v, k) => { if (v)
        out.push(k ? { n, v, k } : { n, v }); };
    const actSpell = q.kind === 'attack' && ((_a = q.attack) === null || _a === void 0 ? void 0 : _a.kind) === 'act' && !!((_b = q.attack) === null || _b === void 0 ? void 0 : _b.spell);
    const beast = q.kind === 'attack' && ((_c = q.attack) === null || _c === void 0 ? void 0 : _c.kind) === 'creature';
    const spellAtk = (q.kind === 'attack' && ((_d = q.attack) === null || _d === void 0 ? void 0 : _d.kind) === 'spell') || actSpell;
    const spell = spellAtk ? (sheet.spells || []).find((x) => x.id === q.attack.with && (!q.attack.cls || x.cls === q.attack.cls)) : undefined;
    const ab = q.kind === 'attack' ? (_h = (_f = (_e = q.attack) === null || _e === void 0 ? void 0 : _e.abBy) !== null && _f !== void 0 ? _f : (_g = q.attack) === null || _g === void 0 ? void 0 : _g.ab) !== null && _h !== void 0 ? _h : spell === null || spell === void 0 ? void 0 : spell.ab : ctx.ab;
    const abv = ab && ((_j = sheet.mod) === null || _j === void 0 ? void 0 : _j[ab]) !== undefined ? sheet.mod[ab] : undefined;
    if (q.kind !== 'death' && !beast && abv !== undefined)
        out.push({ n: `модификатор ${AB_OF[ab] || ab}${spellAtk ? ' (заклинательная характеристика)' : ''}`, v: abv, k: 'ab' });
    const pb = sheet.pb || 0;
    const said = (k, id) => (sheet.gm || []).find((x) => x.k === k && x.id === id);
    if (q.kind === 'save' || q.kind === 'conc') {
        const a = q.kind === 'conc' ? 'con' : q.ab || '';
        if ((_k = sheet.saves[a]) === null || _k === void 0 ? void 0 : _k.prof)
            put(said('save', a) ? 'бонус мастерства (мастер разрешил этот спасбросок)' : 'бонус мастерства (владение спасброском)', pb, 'pb');
    }
    else if (q.kind === 'skill') {
        const p = (_m = (_l = sheet.skills[q.skill || '']) === null || _l === void 0 ? void 0 : _l.prof) !== null && _m !== void 0 ? _m : 0, gm = said('skill', q.skill);
        if (p === 2)
            put(gm ? `бонус мастерства ×2 (мастер разрешил компетентность: ${pb} + ${pb})` : `бонус мастерства ×2 (компетентность: ${pb} + ${pb})`, pb * 2, 'pb');
        else if (p === 1)
            put(gm ? (gm.was === 2 ? 'бонус мастерства (компетентность мастер забрал)' : 'бонус мастерства (мастер разрешил этот навык)') : 'бонус мастерства (владение навыком)', pb, 'pb');
    }
    else if (spellAtk) {
        if ((spell === null || spell === void 0 ? void 0 : spell.ab) || actSpell)
            put('бонус мастерства', pb, 'pb');
    }
    else if (q.kind === 'attack') {
        if (((_o = q.attack) === null || _o === void 0 ? void 0 : _o.prof) && !beast)
            put(((_p = q.attack) === null || _p === void 0 ? void 0 : _p.kind) === 'spell' ? 'бонус мастерства' : 'бонус мастерства (владение оружием)', pb, 'pb');
    }
    const tool = toolPb(sheet, q);
    if (tool)
        put(tool > pb ? `бонус мастерства ×2 (компетентность с инструментом: ${pb} + ${pb})` : 'бонус мастерства (владение инструментом)', tool, 'pb');
    const halfOk = (q.kind === 'check' && !tool) || q.kind === 'init' || (q.kind === 'skill' && ((_r = (_q = sheet.skills[q.skill || '']) === null || _q === void 0 ? void 0 : _q.prof) !== null && _r !== void 0 ? _r : 0) < 1);
    if (halfOk && ctx.ab) {
        const up = bag.get(`check.half.up.${ctx.ab}`, ctx, sheet.hpOk);
        const down = bag.get('check.half', ctx, sheet.hpOk);
        const by = up[0] || down[0];
        if (by)
            put(`половина бонуса мастерства (${((_s = by.src) === null || _s === void 0 ? void 0 : _s.n) || 'умение'})`, up.length ? Math.ceil(pb / 2) : Math.floor(pb / 2), 'pb');
    }
    const keysNum = spellAtk ? ['spell.atk'] : plusKeys(q);
    const ctxNum = spellAtk ? { spell: true, spellId: q.attack.with, cls: q.attack.cls, lvl: q.attack.lvl } : ctx;
    for (const k of keysNum) {
        for (const e of bag.get(k, ctxNum, sheet.hpOk)) {
            if (isDiceF(e.v))
                continue;
            const v = sheet.valueOf(e);
            if (v)
                put(((_t = e.src) === null || _t === void 0 ? void 0 : _t.n) || 'прибавка', v);
        }
    }
    for (const h of info.yes || []) {
        if (/^(adv|dis|noadv|nodis|roll\.min)\./.test(h.k) || h.k === 'check.fail' || isDiceF(h.v))
            continue;
        if (h.k.startsWith('skill.exp.')) {
            put(`ещё бонус мастерства (${((_u = h.src) === null || _u === void 0 ? void 0 : _u.n) || 'умение'})`, expPlus(sheet, q, ctx), 'pb');
            continue;
        }
        if (h.k.startsWith('check.exp.')) {
            if (q.kind === 'skill' && ((_v = sheet.skills[q.skill || '']) === null || _v === void 0 ? void 0 : _v.prof) === 1)
                put(`ещё бонус мастерства (компетентность: ${((_w = h.src) === null || _w === void 0 ? void 0 : _w.n) || 'умение'})`, pb, 'pb');
            continue;
        }
        put(((_x = h.src) === null || _x === void 0 ? void 0 : _x.n) || 'прибавка', sheet.valueOf(h));
    }
    const rest = info.mod - out.reduce((s, x) => s + x.v, 0);
    if (rest) {
        const n = q.kind === 'attack' && ((_y = q.attack) === null || _y === void 0 ? void 0 : _y.kind) === 'weapon' && ((_z = q.attack) === null || _z === void 0 ? void 0 : _z.n) ? `бонус самого оружия «${q.attack.n}»`
            : q.kind === 'attack' && (((_0 = q.attack) === null || _0 === void 0 ? void 0 : _0.kind) === 'item' || ((_1 = q.attack) === null || _1 === void 0 ? void 0 : _1.fixed)) ? 'бонус атаки самой вещи' : beast ? 'бонус атаки этого облика' : 'другие прибавки листа';
        out.push({ n, v: rest });
    }
    return out;
}
export function isDiceF(v) {
    return typeof v === 'string' && /(\d|\))\s*d\s*(\d|\()/.test(v);
}
export function plusKeys(q) {
    var _a, _b;
    switch (q.kind) {
        case 'save': return ['save.all', `save.${q.ab}`];
        case 'conc': return ['save.all', 'save.con', 'save.conc'];
        case 'death': return ['save.all', 'save.death'];
        case 'check': return ['check.all', `check.${q.ab}`];
        case 'skill': return ['check.all', `check.${(_a = D.SKILLS[q.skill || '']) === null || _a === void 0 ? void 0 : _a.ab}`, `skill.${q.skill}`];
        case 'init': return ['check.all', 'check.dex', 'init'];
        case 'attack': {
            const a = q.attack || {};
            const kind = a.kind === 'spell' ? 'spell' : 'weapon';
            const range = (_b = q.range) !== null && _b !== void 0 ? _b : a.range;
            return ['atk.all', `atk.${kind}`, ...(range ? [`atk.${range}`, `atk.${range}-${kind}`] : []), ...(a.kind === 'unarmed' ? ['atk.unarmed'] : [])];
        }
    }
    return [];
}
function profOf(sheet, q) {
    var _a, _b, _c, _d;
    if (q.kind === 'skill')
        return ((_b = (_a = sheet.skills[q.skill || '']) === null || _a === void 0 ? void 0 : _a.prof) !== null && _b !== void 0 ? _b : 0) >= 1;
    if (q.kind === 'check')
        return toolPb(sheet, q) > 0;
    if (q.kind === 'save')
        return !!((_c = sheet.saves[q.ab || '']) === null || _c === void 0 ? void 0 : _c.prof);
    if (q.kind === 'attack')
        return !!((_d = q.attack) === null || _d === void 0 ? void 0 : _d.prof);
    return false;
}
function toolPb(sheet, q) {
    var _a, _b, _c;
    if (q.kind !== 'check' || !q.tool || !((_b = (_a = sheet.prof) === null || _a === void 0 ? void 0 : _a.tools) === null || _b === void 0 ? void 0 : _b.includes(q.tool)))
        return 0;
    return sheet.pb * (((_c = sheet.prof.toolsExp) === null || _c === void 0 ? void 0 : _c.includes(q.tool)) ? 2 : 1);
}
function halfPb(sheet, ctx) {
    const on = (k) => sheet.changes.get(k, ctx, sheet.hpOk).length > 0;
    return on(`check.half.up.${ctx.ab}`) ? Math.ceil(sheet.pb / 2) : on('check.half') ? Math.floor(sheet.pb / 2) : 0;
}
function expPlus(sheet, q, ctx) {
    var _a, _b;
    const prof = (_b = (_a = sheet.skills[q.skill || '']) === null || _a === void 0 ? void 0 : _a.prof) !== null && _b !== void 0 ? _b : 0;
    return Math.max(0, 2 * sheet.pb - (prof >= 1 ? prof * sheet.pb : halfPb(sheet, ctx)));
}
export function concPlus(sheet, ctx = { ab: 'con' }) {
    return sheet.changes.get('save.conc', ctx, sheet.hpOk).reduce((s, e) => (isDiceF(e.v) ? s : s + sheet.valueOf(e)), 0);
}
function sumKey(sheet, k, ctx) {
    return sheet.changes.get(k, ctx, sheet.hpOk).reduce((s, e) => s + sheet.valueOf(e), 0);
}
export function attackedInfo(sheet, range) {
    var _a;
    const r = rollInfo(sheet, { kind: 'attacked', range });
    return { adv: r.adv, why: r.why, hints: r.hints, critNear: !!((_a = sheet.flags) === null || _a === void 0 ? void 0 : _a.critTakenNear) };
}
export { fitsRoll };
