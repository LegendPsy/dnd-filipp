// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: engine/core/forms.js
import { splitIf } from './mods.js';
import { kinId } from '../format/kin.js';
export function bodyOf(st, rules) {
    var _a, _b, _c;
    const f = st === null || st === void 0 ? void 0 : st.form;
    const c = f && rules.creatures.get(f.id);
    if (!c)
        return null;
    const kind = formKind(f, rules);
    const kin = rules.forms.kinds[kind];
    if (!kin)
        return null;
    const k = { ...kin, ...(((_b = (_a = rules.spells.get(f.via)) === null || _a === void 0 ? void 0 : _a.form) === null || _b === void 0 ? void 0 : _b.body) || {}) };
    const hands = k.hands === 'creature' && rules.forms.handed.includes(kinId(c.id));
    const gear = k.gear === 'ask' && (f.gear === undefined ? k.gearOn : f.gear === 'on');
    return {
        kind, key: c.id, n: c.n, via: f.via, c, self: k.self, mind: k.mind, gear, hold: gear && k.hold && hands, ask: k.gear === 'ask',
        hands, voice: k.voice === 'creature' ? !!((_c = c.langs) === null || _c === void 0 ? void 0 : _c.length) : k.voice === 'yes', body: false,
        cast: k.cast === 'yes' ? 'yes' : 'no', ...(k.list ? { list: k.list } : {}), atk: true,
    };
}
export const hpIn = (st) => { var _a, _b; return (_b = (_a = st === null || st === void 0 ? void 0 : st.form) === null || _a === void 0 ? void 0 : _a.hp) !== null && _b !== void 0 ? _b : st === null || st === void 0 ? void 0 : st.hp; };
export const formKind = (f, rules) => { var _a, _b, _c, _d, _e, _f, _g; return (_g = (_a = f.kind) !== null && _a !== void 0 ? _a : (_f = ((_c = (_b = rules.spells.get(f.via)) === null || _b === void 0 ? void 0 : _b.form) !== null && _c !== void 0 ? _c : (_e = (_d = rules.acts.get(f.via)) === null || _d === void 0 ? void 0 : _d.a) === null || _e === void 0 ? void 0 : _e.form)) === null || _f === void 0 ? void 0 : _f.kind) !== null && _g !== void 0 ? _g : 'wild'; };
export function castBody(body, rules, flag, o) {
    var _a;
    if (body) {
        if (rules.forms.kinds[body.kind].cast === 'flag' && flag('cast.form'))
            return { ...body, cast: 'list', mat: o.free ? 'free' : 'no' };
        return body;
    }
    if (!((_a = o.look) === null || _a === void 0 ? void 0 : _a.own))
        return null;
    const no = { cast: flag('no.cast'), atk: flag('no.attack'), item: flag('no.item'), voice: flag('no.speech') };
    if (!no.cast && !no.atk && !no.item && !no.voice)
        return null;
    return {
        kind: 'own', key: o.look.key, n: o.look.n, self: true, mind: true, gear: true, hold: !no.item, ask: false,
        hands: !no.item, voice: !no.voice, body: true, cast: no.cast ? 'no' : 'yes', atk: !no.atk,
    };
}
export function needOf(rules, id) {
    for (const k of (['gear', 'hands', 'voice', 'body'])) {
        for (const x of rules.forms.needs[k] || [])
            if (fitsId(x, id))
                return k;
    }
    return '';
}
export function bodySpell(body, rec, s) {
    var _a, _b, _c, _d, _e;
    if (!body)
        return '';
    if (body.cast === 'no')
        return 'cast';
    if (body.cast === 'list') {
        if ((s === null || s === void 0 ? void 0 : s.cls) !== body.list)
            return 'list';
        if (((_a = rec.comp) === null || _a === void 0 ? void 0 : _a.includes('M')) && !(body.mat === 'free' && !((_b = rec.mat) === null || _b === void 0 ? void 0 : _b.gp) && !((_c = rec.mat) === null || _c === void 0 ? void 0 : _c.eat)))
            return 'mat';
        return '';
    }
    if (((_d = rec.comp) === null || _d === void 0 ? void 0 : _d.includes('V')) && !body.voice)
        return 'voice';
    if (((_e = rec.comp) === null || _e === void 0 ? void 0 : _e.includes('M')) && !body.gear)
        return 'mat';
    return '';
}
export function bodyAct(body, a, owner, rules, sctx, o = {}) {
    if (!body || (owner === null || owner === void 0 ? void 0 : owner.kind) === 'creature')
        return '';
    if (a.atk && !body.atk)
        return 'atk';
    if (o.from)
        return lacks(body, needOf(rules, a.id));
    if (a.form && body.kind !== 'own')
        return 'form';
    if ((owner === null || owner === void 0 ? void 0 : owner.kind) === 'item')
        return body.hold ? (a.spell && body.cast === 'no' ? 'cast' : '') : 'gear';
    if (!body.self)
        return 'self';
    if (body.kind !== 'own' && a.if && /(^|& *)form\b/.test(a.if) && splitIf(a.if, sctx, (x) => x) === null)
        return 'self';
    const spell = a.spell || rules.forms.casts.includes(a.id);
    if (spell && body.cast !== 'yes')
        return 'cast';
    if (!o.spells && spellAddon(a))
        return 'cast';
    const need = lacks(body, needOf(rules, a.id));
    if (need)
        return need;
    if (a.if && a.cost !== 'auto' && !body.hold && splitIf(a.if, sctx, (x) => x) === null && /(^|& *)(armor|wield|with|shield)\b/.test(a.if))
        return 'gear';
    return '';
}
const fitsId = (x, id) => (x === id || (x.endsWith('*') && id.startsWith(x.slice(0, -1))) || (x.startsWith('*') && id.endsWith(x.slice(1))));
const GEAR_IF = /(^|[&|] *)(with|wield|weapon|shield|mode:dedicated-weapon|armor:(any|light|medium|heavy))\b/;
export function bodyFeat(body, f, kind, rules, casts) {
    var _a, _b, _c, _d;
    if (!body)
        return '';
    if (!body.self)
        return 'self';
    const mods = f.mods || [];
    const only = (re) => { var _a; return mods.length > 0 && !((_a = f.acts) === null || _a === void 0 ? void 0 : _a.length) && mods.every((m) => re.test(m.k)); };
    let need = '';
    for (const [k, l] of Object.entries(rules.forms.passive || {}))
        if (l.some((x) => fitsId(x, f.id)))
            need = k;
    if (!need && kind === 'bg')
        need = 'voice';
    if (!need && !mods.length && !((_a = f.acts) === null || _a === void 0 ? void 0 : _a.length) && (((_b = f.spells) === null || _b === void 0 ? void 0 : _b.length) || (((_c = f.choose) === null || _c === void 0 ? void 0 : _c.length) && f.choose.every((c) => { var _a; return (_a = c.from) === null || _a === void 0 ? void 0 : _a.spells; }))))
        need = 'cast';
    if (!need && only(/^sense\./))
        need = 'body';
    if (!need && only(/^prof\.(weapon|armor|tool)\b/))
        need = 'gear';
    if (!need && mods.length && !((_d = f.acts) === null || _d === void 0 ? void 0 : _d.length) && mods.every((m) => GEAR_IF.test(m.if || '')))
        need = 'gear';
    if (need === 'self')
        return body.kind === 'own' ? '' : 'self';
    if (need === 'cast')
        return casts ? '' : 'cast';
    return lacks(body, (need));
}
export const bodyShows = (body, o) => ({
    spells: !body || o.spells || o.conc, slots: !body || o.spells || o.slots, gear: !body || body.hold, worn: !body || body.gear, voice: !body || body.voice,
});
const lacks = (body, need) => ((need === 'gear' && !body.hold) || (need === 'hands' && !body.hands) || (need === 'voice' && !body.voice) || (need === 'body' && !body.body) ? need : '');
export function bodyBasic(body, id, rules) {
    if (!body)
        return '';
    if (!body.atk && ['grapple', 'shove', 'opportunity'].includes(id))
        return 'atk';
    return needOf(rules, id) === 'hands' && !body.hands ? 'hands' : '';
}
const spellAddon = (a) => (typeof a.if === 'string' && /(^|& *)(has|cls|lvl|school):/.test(a.if)) || [a.when].flat().includes('cast');
export function bodyMods(c) {
    var _a, _b, _c, _d;
    const words = (l) => (Array.isArray(l) ? l.filter((x) => typeof x === 'string' && !x.startsWith('$')) : []);
    const out = [{ mods: ['res', 'imm', 'vuln', 'cimm'].flatMap((k) => words(c[k]).map((t) => ({ k: `${k}.${t}` }))) }];
    for (const t of c.traits || []) {
        const mods = [...(t.mods || [])];
        const nm = (_a = t.prop) === null || _a === void 0 ? void 0 : _a.nm;
        if (nm)
            for (const d of nm.t || ['blunt', 'pierce', 'slash'])
                mods.push({ k: `${nm.imm ? 'imm' : 'res'}.${d}`, if: nm.but ? `vs:no-${nm.but}` : 'vs:nonmagical' });
        if ((_b = t.prop) === null || _b === void 0 ? void 0 : _b.magicRes)
            mods.push({ k: 'adv.save', if: 'vs:spell' }, { k: 'adv.save', if: 'vs:magic' });
        if ((_c = t.prop) === null || _c === void 0 ? void 0 : _c.magicAtk)
            mods.push({ k: 'atk.magic' });
        if ((_d = t.prop) === null || _d === void 0 ? void 0 : _d.frenzy)
            mods.push({ k: 'adv.attack-melee', if: 'target:hurt' });
        if (mods.length)
            out.push({ n: t.n, mods });
    }
    return out;
}
export function bodyWords(why, body, n) {
    const back = 'Сначала снимите облик';
    const who = body.kind === 'own' ? `Пока действует «${body.n || 'этот облик'}»` : `В облике «${body.n}»`;
    switch (why) {
        case 'cast': return `${who} заклинания не накладываются. ${back}`;
        case 'list': return `${who} накладываются только заклинания друида. «${n}» — в своём облике. ${back}`;
        case 'mat': return `${who} материальный компонент «${n}» достать нечем. ${back}`;
        case 'voice': return `${who} вы не говорите, а «${n}» требует голоса. ${back}`;
        case 'gear': return `${who} вещами не пользуются, а «${n}» без них не сделать. ${back}`;
        case 'hands': return `${who} нет рук, а «${n}» без них не сделать. ${back}`;
        case 'body': return `«${n}» — это ваше тело, а сейчас вы «${body.n}». ${back}`;
        case 'atk': return `${who} атаковать нельзя. ${back}`;
        case 'form': return `Вы уже «${body.n}». Чтобы принять другой облик, сначала снимите этот`;
        default: return body.self ? `${who} «${n}» не работает. ${back}` : `${who} своих умений нет. ${back}`;
    }
}
export const BODY_GO = 'form.leave';
export const wornAct = (sheet, id) => { var _a; return !!((_a = sheet.look) === null || _a === void 0 ? void 0 : _a.own) && sheet.look.id === id; };
export function lookOf(hero, rules, selfEff) {
    var _a, _b, _c, _d, _e, _f, _g, _h, _j;
    const f = (_a = hero.state) === null || _a === void 0 ? void 0 : _a.form;
    const c = f && rules.creatures.get(f.id);
    if (c)
        return { key: c.id, n: c.n, own: false };
    for (let i = selfEff.length - 1; i >= 0; i--) {
        const e = selfEff[i];
        const id = [e.a.spell, e.a.id, (_b = e.eff) === null || _b === void 0 ? void 0 : _b.id].find((x) => x && rules.forms.looks.includes(x));
        if (id)
            return { key: id, n: (_j = (_f = (_d = (_c = e.rec) === null || _c === void 0 ? void 0 : _c.n) !== null && _d !== void 0 ? _d : (_e = rules.spells.get(id)) === null || _e === void 0 ? void 0 : _e.n) !== null && _f !== void 0 ? _f : (_h = (_g = rules.acts.get(id)) === null || _g === void 0 ? void 0 : _g.a) === null || _h === void 0 ? void 0 : _h.n) !== null && _j !== void 0 ? _j : id, own: true, id: e.a.id };
    }
    return null;
}
export function heroSheet(s, rules) {
    var _a, _b, _c;
    const base = (id) => { var _a, _b; return (id && ((_b = (_a = rules.acts.get(id)) === null || _a === void 0 ? void 0 : _a.a) === null || _b === void 0 ? void 0 : _b.as)) || id; };
    const via = base(((_a = s.look) === null || _a === void 0 ? void 0 : _a.own) ? s.look.id : (_b = s.body) === null || _b === void 0 ? void 0 : _b.via);
    const worn = (a) => (via && base(a.id) === via && !a.from ? { ...a, no: 'worn' } : a);
    if (!s.home)
        return ((_c = s.look) === null || _c === void 0 ? void 0 : _c.own) ? { ...s, look: null, acts: s.acts.map(worn) } : s;
    const h = heroSheet(s.home, rules);
    const why = (kind, id) => { var _a; return ((_a = s.off.find((x) => x.kind === kind && x.id === id)) === null || _a === void 0 ? void 0 : _a.why) || 'self'; };
    const mix = (list, now, key, no) => {
        const at = new Map(now.map((x) => [key(x), x]));
        return list.map((x) => { const y = at.get(key(x)); return y ? { ...y, ...(x.no ? { no: x.no } : {}) } : { ...x, no: no(x) }; });
    };
    const actKey = (a) => `${a.id}|${a.item || ''}`;
    const acts = mix(h.acts, s.acts, actKey, (a) => why('act', a.id));
    const had = new Set(acts.map(actKey));
    const spells = mix(h.spells, s.spells, (x) => `${x.id}|${x.cls || ''}|${x.res || ''}`, (x) => why('spell', x.id));
    const feats = new Map(s.feats.map((f) => [`${f.id}|${f.from}`, f.no]));
    return {
        ...h,
        acts: [...acts, ...s.acts.filter((a) => { var _a; return ((_a = a.src) === null || _a === void 0 ? void 0 : _a.kind) !== 'creature' && !had.has(actKey(a)); })].map(worn),
        spells,
        feats: h.feats.map((f) => { const no = feats.get(`${f.id}|${f.from}`); return no ? { ...f, no } : f; }),
        attacks: mix(h.attacks, s.attacks, (a) => `${a.kind}|${a.uid || a.with || a.act}`, () => 'self'),
        spellcasting: s.spells.length ? s.spellcasting : h.spellcasting,
        whole: true,
    };
}
export function heroWords(s, why, n) {
    var _a, _b;
    if (why === 'worn' || !s.body)
        return `«${n}» уже действует: вы «${((_a = s.look) === null || _a === void 0 ? void 0 : _a.n) || ((_b = s.body) === null || _b === void 0 ? void 0 : _b.n)}». Начать заново можно, когда снимете облик`;
    return bodyWords(why, s.body, n);
}
