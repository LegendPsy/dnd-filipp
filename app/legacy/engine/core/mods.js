// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: engine/core/mods.js
import * as D from '../format/dict.js';
import { evaluate } from '../format/formula.js';
import { modRule } from '../format/check.js';
export const chargesOf = (rec) => { var _a, _b; return (_b = (_a = rec === null || rec === void 0 ? void 0 : rec.magic) === null || _a === void 0 ? void 0 : _a.charges) !== null && _b !== void 0 ? _b : rec === null || rec === void 0 ? void 0 : rec.charges; };
export const ROLL_WORDS = new Set(['weapon', 'atk', 'ab', 'spell', 'cls', 'lvl', 'cantrip', 'school', 'type', 'prof', 'has', 'time', 'pay', 'with', 'magic', 'bonus', 'skill']);
export const STATE_WORDS = new Set(['armor', 'shield', 'wield', 'form', 'conc', 'hp', 'cond', 'act', 'mode', 'turn', 'see', 'paid']);
const PLACE = /\$([a-z0-9]+(?:-[a-z0-9]+)*)(?:\.([a-z_]+))?/g;
export function makeSubst(rules, picked) {
    const ref = (choice, field) => {
        var _a, _b, _c, _d;
        const got = picked.get(choice);
        if (!got || !got.length)
            return undefined;
        if (!field)
            return got[0];
        const c = (_a = rules.choices.get(choice)) === null || _a === void 0 ? void 0 : _a.c;
        const opt = (_c = (_b = c === null || c === void 0 ? void 0 : c.from) === null || _b === void 0 ? void 0 : _b.opts) === null || _c === void 0 ? void 0 : _c.find((o) => o.id === got[0]);
        return (_d = opt === null || opt === void 0 ? void 0 : opt.data) === null || _d === void 0 ? void 0 : _d[field];
    };
    const sub = (v) => {
        var _a;
        if (typeof v !== 'string' || !v.includes('$'))
            return v;
        const whole = /^\$([a-z0-9]+(?:-[a-z0-9]+)*)(?:\.([a-z_]+))?$/.exec(v);
        if (whole)
            return (_a = ref(whole[1], whole[2])) !== null && _a !== void 0 ? _a : null;
        let miss = false;
        const out = v.replace(PLACE, (_m, ch, field) => {
            const x = ref(ch, field);
            if (x === undefined || typeof x === 'object') {
                miss = true;
                return '';
            }
            return String(x);
        });
        return miss ? null : out;
    };
    return { ref, sub };
}
export function parseToken(raw) {
    const t = raw.trim();
    const neg = t.startsWith('!');
    const body = neg ? t.slice(1) : t;
    const i = body.indexOf(':');
    const key = i < 0 ? body : body.slice(0, i);
    const val = i < 0 ? undefined : body.slice(i + 1);
    return { neg, key, val, vals: val === undefined ? [] : val.split('|') };
}
export function stateToken(t, s) {
    var _a;
    let ok;
    switch (t.key) {
        case 'armor':
            ok = t.vals.some((v) => (v === 'any' ? s.armor !== 'none' : s.armor === v));
            break;
        case 'shield':
            ok = s.shield;
            break;
        case 'wield':
            ok = t.vals.some((v) => s.wield.has(v));
            break;
        case 'form':
            ok = !!s.form && t.vals.includes(String(s.form));
            break;
        case 'conc':
            ok = s.conc;
            break;
        case 'cond':
            ok = t.vals.some((v) => s.cond.has(v));
            break;
        case 'act':
            ok = t.vals.some((v) => s.act.has(v));
            break;
        case 'did':
            ok = t.vals.some((v) => { var _a; return !!((_a = s.did) === null || _a === void 0 ? void 0 : _a.has(v)); });
            break;
        case 'sum':
            ok = t.vals.some((v) => { var _a; return !!((_a = s.sum) === null || _a === void 0 ? void 0 : _a.has(v)); });
            break;
        case 'paid':
            ok = s.paid ? t.vals.some((v) => { var _a; return !!((_a = s.paid) === null || _a === void 0 ? void 0 : _a.has(v)); }) : undefined;
            break;
        case 'have':
            ok = t.vals.some((v) => { var _a; return !!((_a = s.have) === null || _a === void 0 ? void 0 : _a.has(v)); });
            break;
        case 'bag':
            ok = t.vals.some((v) => { var _a; return !!((_a = s.bag) === null || _a === void 0 ? void 0 : _a.has(v)); });
            break;
        case 'mode':
            ok = t.vals.some((v) => {
                const [m, o] = v.split('=');
                return o === undefined ? m in s.modes : s.modes[m] === o;
            });
            break;
        case 'turn':
            ok = t.val === 'fight' ? s.turn !== undefined : s.turn === undefined ? undefined : t.vals.includes(s.turn) || (((_a = s.round) !== null && _a !== void 0 ? _a : 1) <= 1 && (t.vals.includes('round1') || (t.vals.includes('first') && s.turn === 'own') || (t.vals.includes('before') && s.round === 0)));
            break;
        case 'see':
            ok = t.vals.some((v) => { var _a; return !!((_a = s.see) === null || _a === void 0 ? void 0 : _a.has(v)); });
            break;
        case 'own':
            ok = t.vals.some((v) => { var _a; return !!((_a = s.own) === null || _a === void 0 ? void 0 : _a.has(v)); });
            break;
        case 'gear':
            ok = t.vals.some((v) => { var _a; return !!((_a = s.gear) === null || _a === void 0 ? void 0 : _a.has(v)); });
            break;
        case 'align':
            ok = s.align ? t.vals.includes(s.align) : undefined;
            break;
        case 'race':
            ok = s.race ? t.vals.some((v) => { var _a; return !!((_a = s.race) === null || _a === void 0 ? void 0 : _a.has(v)); }) : undefined;
            break;
        default: return undefined;
    }
    return ok === undefined ? undefined : t.neg ? !ok : ok;
}
export function rollToken(t, c) {
    let ok = false;
    switch (t.key) {
        case 'atk':
            ok = !!c.atk && t.vals.some((v) => { var _a; return (_a = c.atk) === null || _a === void 0 ? void 0 : _a.has(v); });
            break;
        case 'weapon':
            ok = !!c.weapon && t.vals.some((v) => { var _a; return (_a = c.weapon) === null || _a === void 0 ? void 0 : _a.has(v); });
            break;
        case 'ab':
            ok = !!c.ab && t.vals.includes(c.ab);
            break;
        case 'skill':
            ok = !!c.skill && t.vals.includes(c.skill);
            break;
        case 'spell':
            ok = t.val === undefined ? !!c.spell : !!c.spellId && t.vals.includes(c.spellId);
            break;
        case 'cls':
            ok = !!c.cls && t.vals.includes(c.cls);
            break;
        case 'lvl':
            ok = c.lvl !== undefined && c.lvl >= Number(t.val);
            break;
        case 'cantrip':
            ok = c.lvl === 0;
            break;
        case 'school':
            ok = !!c.school && t.vals.includes(c.school);
            break;
        case 'type':
            ok = !!c.type && c.type.length > 0 && c.type.every((x) => t.vals.includes(x));
            break;
        case 'prof':
            ok = !!c.prof;
            break;
        case 'has':
            ok = !!c.has && t.vals.some((v) => { var _a; return (_a = c.has) === null || _a === void 0 ? void 0 : _a.has(v); });
            break;
        case 'time':
            ok = !!c.time && t.vals.includes(c.time);
            break;
        case 'pay':
            ok = !!c.alt;
            break;
        case 'magic':
            ok = !!c.magic;
            break;
        case 'bonus':
            ok = !!c.bonus;
            break;
        case 'with':
            ok = (!!c.with && t.vals.includes(c.with)) || (!!c.base && t.vals.includes(c.base));
            break;
    }
    return t.neg ? !ok : ok;
}
export function fitsRoll(e, c = {}) {
    if (e.uid !== undefined && c.uid !== e.uid)
        return false;
    return e.roll.every((raw) => rollToken(parseToken(raw), c));
}
export function splitIf(cond, s, sub) {
    const out = { roll: [], ask: [], hp: [] };
    if (cond === undefined)
        return out;
    const full = sub(cond);
    if (full === null || typeof full !== 'string')
        return null;
    for (const raw of full.split(' & ')) {
        const t = parseToken(raw);
        const rule = D.IF[t.key];
        if (!rule)
            return null;
        if (rule.kind === 'ask') {
            out.ask.push(raw.trim());
            continue;
        }
        if (t.key === 'hp') {
            out.hp.push(raw.trim());
            continue;
        }
        if (ROLL_WORDS.has(t.key)) {
            out.roll.push(raw.trim());
            continue;
        }
        const ok = stateToken(t, s);
        if (ok === false)
            return null;
        if (ok === undefined)
            out.ask.push(raw.trim());
    }
    return out;
}
export class ModBag {
    constructor() {
        this.all = [];
        this.hints = [];
        this.byKey = new Map();
    }
    push(e) {
        if (e.ask.length) {
            this.hints.push(e);
            return;
        }
        this.all.push(e);
        const list = this.byKey.get(e.k);
        if (list)
            list.push(e);
        else
            this.byKey.set(e.k, [e]);
    }
    get(k, c, hpOk) {
        return (this.byKey.get(k) || []).filter((e) => (c ? fitsRoll(e, c) : e.roll.length === 0 && e.uid === undefined) && (!hpOk || hpOk(e)));
    }
    keys(prefix) {
        return [...this.byKey.keys()].filter((k) => k.startsWith(prefix));
    }
}
export function valueOf(e, vars) {
    if (typeof e.v === 'number')
        return e.v;
    if (typeof e.v === 'boolean')
        return e.v ? 1 : 0;
    if (e.v === undefined)
        return 1;
    return evaluate(e.v, vars);
}
export function toEntry(m, src, s, sub) {
    const k = sub(m.k);
    if (typeof k !== 'string')
        return null;
    const rule = modRule(k);
    if (!rule)
        return null;
    const parts = splitIf(m.if, s, sub);
    if (!parts)
        return null;
    const v = sub(m.v);
    if (v === null)
        return null;
    return { k, v, op: rule.op, src, roll: parts.roll, ask: parts.ask, hp: parts.hp, once: m.once, if: m.if, ...(m.t !== undefined ? { t: m.t } : {}), ...((src === null || src === void 0 ? void 0 : src.onUid) !== undefined ? { uid: src.onUid } : {}) };
}
