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
function ctxOf(q) {
    var _a;
    if (q.kind === 'attack' && q.attack) {
        const a = q.attack;
        const atk = new Set([a.range, a.kind === 'spell' ? 'spell' : 'weapon']);
        if (a.kind === 'unarmed')
            atk.add('unarmed');
        return { atk, ab: a.ab, weapon: new Set(a.props || []), prof: a.prof, spell: a.kind === 'spell', spellId: a.kind === 'spell' ? a.with : undefined, cls: a.cls, lvl: a.lvl, ...(q.ctx || {}) };
    }
    if (q.kind === 'skill')
        return { ab: (_a = D.SKILLS[q.skill || '']) === null || _a === void 0 ? void 0 : _a.ab, ...(q.ctx || {}) };
    if (q.kind === 'init')
        return { ab: 'dex', ...(q.ctx || {}) };
    if (q.kind === 'conc')
        return { ab: 'con', ...(q.ctx || {}) };
    return { ab: q.ab, ...(q.ctx || {}) };
}
export function rollInfo(sheet, q) {
    var _a, _b, _c, _d, _e, _f, _g, _h, _j, _k, _l, _m;
    const bag = sheet.changes;
    const keys = rollKeys(q);
    const ctx = ctxOf(q);
    const found = (kind) => keys.flatMap((k) => bag.get(`${kind}.${k}`, ctx, sheet.hpOk).map((e) => ({ roll: k, src: e.src })));
    const adv = found('adv');
    const dis = found('dis');
    const noadv = found('noadv');
    const hints = sheet.hints.filter((h) => {
        var _a;
        if (((_a = h.roll) === null || _a === void 0 ? void 0 : _a.length) && !fitsRoll(h, ctx))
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
            return (m[1] === 'skill' && m[2] === q.skill) || (m[1] === 'check' && (m[2] === 'all' || m[2] === 'fail' || m[2] === ctx.ab || m[2] === `exp.${ctx.ab}`));
        if (q.kind === 'check' || q.kind === 'init')
            return m[1] === 'check' && (m[2] === 'all' || (m[2] === 'fail' && q.kind === 'check') || m[2] === ctx.ab || m[2] === `exp.${ctx.ab}`);
        return false;
    });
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
    }
    const advOn = adv.length > 0 && noadv.length === 0;
    const mode = (advOn ? 1 : 0) - (dis.length ? 1 : 0);
    let mod = 0;
    let fail = false;
    switch (q.kind) {
        case 'save':
            mod = (_b = (_a = sheet.saves[q.ab || '']) === null || _a === void 0 ? void 0 : _a.v) !== null && _b !== void 0 ? _b : 0;
            fail = !!((_c = sheet.saves[q.ab || '']) === null || _c === void 0 ? void 0 : _c.fail);
            break;
        case 'conc':
            mod = sheet.saves.con.v;
            fail = !!sheet.saves.con.fail;
            break;
        case 'death':
            mod = sumKey(sheet, 'save.all', ctx);
            break;
        case 'check':
            mod = (_d = sheet.checks[q.ab || '']) !== null && _d !== void 0 ? _d : 0;
            fail = bag.get('check.fail', ctx, sheet.hpOk).length > 0;
            break;
        case 'skill':
            mod = (_f = (_e = sheet.skills[q.skill || '']) === null || _e === void 0 ? void 0 : _e.v) !== null && _f !== void 0 ? _f : 0;
            fail = bag.get('check.fail', ctx, sheet.hpOk).length > 0;
            break;
        case 'init':
            mod = sheet.init;
            break;
        case 'attack':
            mod = (_h = (_g = q.attack) === null || _g === void 0 ? void 0 : _g.hit) !== null && _h !== void 0 ? _h : 0;
            break;
    }
    const yesDice = [];
    for (const h of on) {
        if (/^(adv|dis|noadv|roll\.min)\./.test(h.k))
            continue;
        if (h.k === 'check.fail') {
            fail = true;
            continue;
        }
        if (h.k.startsWith('check.exp.')) {
            if (q.kind === 'skill' && ((_j = sheet.skills[q.skill || '']) === null || _j === void 0 ? void 0 : _j.prof) === 1)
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
    const luck = keys.some((k) => bag.get(`luck.${k}`, ctx, sheet.hpOk).length > 0);
    const fate = keys.some((k) => bag.get(`fate.${k}`, ctx, sheet.hpOk).length > 0);
    return {
        keys,
        luck,
        fate,
        plus: plusKeys(q),
        dice,
        mod,
        adv: mode,
        why: { adv, dis, noadv },
        hints,
        yes: on,
        fail,
        min,
        reroll1: !!((_k = sheet.flags) === null || _k === void 0 ? void 0 : _k.reroll1),
        crit: q.kind === 'attack' ? (_m = (_l = q.attack) === null || _l === void 0 ? void 0 : _l.crit) !== null && _m !== void 0 ? _m : sheet.crit : 20,
    };
}
export function isDiceF(v) {
    return typeof v === 'string' && /(\d|\))\s*d\s*(\d|\()/.test(v);
}
export function plusKeys(q) {
    var _a, _b;
    switch (q.kind) {
        case 'save': return ['save.all', `save.${q.ab}`];
        case 'conc': return ['save.all', 'save.con'];
        case 'death': return ['save.all'];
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
    if (q.kind === 'save')
        return !!((_c = sheet.saves[q.ab || '']) === null || _c === void 0 ? void 0 : _c.prof);
    if (q.kind === 'attack')
        return !!((_d = q.attack) === null || _d === void 0 ? void 0 : _d.prof);
    return false;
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
