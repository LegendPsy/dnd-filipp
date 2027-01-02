// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: engine/core/life.js
import * as D from '../format/dict.js';
import { actRec, Refuse } from './ctx.js';
import { addAct, cast, wayOf, wayByHp, spellFormPick, spellFormEnter, advFrom, use, didNote } from './actions.js';
import { hpMaxOf, propsOf, revived, summonsAsleep, summonsDead, summonsGone } from './summons.js';
import { hardy } from './being.js';
import { foesEffGone } from './foes.js';
import { GIFTS, giftName } from './gifts.js';
import { onMeOk, otherRec } from './onme.js';
import { HOLD } from './freed.js';
import { fitIf } from './when.js';
import { fitsRoll } from './mods.js';
import { concPlus, rollCtx } from './rolls.js';
import { rageSaw } from './rage.js';
import { hpIn } from './forms.js';
import { wardTakes } from './ward.js';
import { payWith } from './slots.js';
import { itemDrop } from './things.js';
import { basicAct } from '../format/basic.js';
export function breakConc(c, why) {
    var _a, _b;
    const st = c.st;
    if (!st.conc)
        return null;
    const conc = st.conc;
    const gone = (st.act || []).filter((a) => a.conc);
    st.act = (st.act || []).filter((a) => !a.conc);
    st.conc = null;
    delete st.concDue;
    c.emit('conc.break', { id: conc.id });
    for (const a of gone)
        c.emit('act.off', { id: a.id });
    formGone(c, [conc.id, ...gone.map((a) => a.id)]);
    const left = {};
    for (const a of gone)
        left[a.id] = a.left;
    summonsGone(c, [conc.id, ...gone.map((a) => a.id)], { early: why !== 'time', left });
    foesEffGone(c, gone);
    for (const x of [...st.act])
        if (st.act.includes(x) && gone.some((a) => { var _a, _b; return ((_b = (_a = actRec(c.rules, x)) === null || _a === void 0 ? void 0 : _a.eff) === null || _b === void 0 ? void 0 : _b.with) === a.id; }))
            endAct(c, x);
    const over = gone.map((a) => effOver(c, a)).reduce((s, x) => ({ ...s, ...x }), {});
    if (why)
        c.out.concWhy = why;
    c.dirty();
    const hp = (_b = (_a = st.hp) === null || _a === void 0 ? void 0 : _a.cur) !== null && _b !== void 0 ? _b : 0;
    hpFit(c, gone);
    if (st.hp && st.hp.cur < hp)
        over.hp = hp - st.hp.cur;
    return { conc, acts: gone, ...(Object.keys(over).length ? { over } : {}) };
}
function formGone(c, ids) {
    const st = c.st;
    if (!st.form || !ids.includes(st.form.via) || !c.rules.spells.get(st.form.via))
        return;
    formOff(c);
}
export function formOff(c, over = 0) {
    var _a;
    const st = c.st;
    if (!st.form.hp && ((_a = st.hp) === null || _a === void 0 ? void 0 : _a.temp) && st.hp.from === st.form.via) {
        st.hp.temp = 0;
        delete st.hp.from;
        c.emit('hp.temp', { n: 0 });
    }
    bodyResOff(c, st.form.id);
    if (st.cond)
        st.cond = st.cond.filter((x) => x.src !== 'look');
    st.form = null;
    c.emit('form.out', { over });
    c.dirty();
}
export function bodyResOff(c, id) {
    const x = c.rules.creatures.get(id);
    for (const a of [...((x === null || x === void 0 ? void 0 : x.actions) || []), ...((x === null || x === void 0 ? void 0 : x.bonus) || []), ...((x === null || x === void 0 ? void 0 : x.reactions) || [])])
        if (a.use && c.st.res)
            delete c.st.res[a.id];
}
export function concCheck(c, dmg, cmd) {
    const st = c.st;
    if (!st.conc || dmg <= 0)
        return;
    const sp = c.rules.spells.get(st.conc.id);
    if (sp && c.sheet().changes.get('conc.keep', { spell: true, spellId: sp.id, school: sp.school }, c.sheet().hpOk).length)
        return;
    const top = c.rules.play.concMax;
    const half = Math.max(10, Math.floor(dmg / 2));
    const dc = top ? Math.min(top, half) : half;
    if (cmd === null || cmd === void 0 ? void 0 : cmd.later) {
        st.concDue = [...(st.concDue || []), dc];
        c.out.concDue = dc;
        c.dirty();
        return;
    }
    concRoll(c, dc, cmd);
}
export function concAsk(c, cmd) {
    var _a;
    if (!c.st.conc)
        c.no('none', 'Концентрации сейчас нет: бросать нечего');
    if (cmd.due) {
        const [first, ...rest] = c.st.concDue || [];
        if (first === undefined)
            c.no('none', 'Спасбросок концентрации уже брошен');
        if (rest.length)
            c.st.concDue = rest;
        else
            delete c.st.concDue;
        concRoll(c, first, cmd);
        return;
    }
    const dc = (_a = cmd.dc) !== null && _a !== void 0 ? _a : 10;
    if (!(Number.isInteger(dc) && dc >= 1))
        c.no('bad', 'Сложность — целое число от 1');
    concRoll(c, dc, cmd);
}
function concRoll(c, dc, cmd = {}) {
    const st = c.st;
    const sh = c.sheet();
    const form = sh.form && !sh.form.missing ? sh.form : null;
    const { adv, advBy } = advFrom(c, cmd);
    const e = c.d20({ kind: 'conc' }, { dc, adv, advBy, of: st.conc.id, mod: form ? form.saves.con.v + concPlus(sh, rollCtx({ kind: 'conc' }, sh)) : undefined, yes: ['vs:concentration', ...(cmd.yes || [])] });
    c.emit('conc.check', { dc, ok: !!e.ok });
    if (!e.ok)
        e.then = { k: 'conc', lost: breakConc(c, 'damage') };
    else
        e.then = { k: 'conc', lost: null };
    c.out.conc = { dc, ok: !!e.ok, roll: e.id };
}
export function concAsleep(c) {
    const sh = c.sheet();
    if (!c.st.conc || !sh.cond.includes('incapacitated'))
        return;
    if (!sh.cond.some((k) => k === 'unconscious' || k === 'petrified') && sh.changes.get('conc.awake', undefined, sh.hpOk).length)
        return;
    breakConc(c, 'incapacitated');
}
export function concAfterRoll(c, e) {
    var _a, _b, _c, _d;
    if ((e === null || e === void 0 ? void 0 : e.kind) === 'init' && c.st.turn && [...(c.h.log || [])].reverse().find((x) => x.kind === 'init') === e) {
        c.st.turn = { ...c.st.turn, init: e.total };
        c.dirty();
    }
    if (((_a = e === null || e === void 0 ? void 0 : e.then) === null || _a === void 0 ? void 0 : _a.k) === 'deed') {
        deedRoll(c, e);
        return;
    }
    if (((_b = e === null || e === void 0 ? void 0 : e.then) === null || _b === void 0 ? void 0 : _b.k) === 'death') {
        const st0 = c.st;
        const unc = (st0.cond || []).some((x) => x.id === 'unconscious');
        if (st0.hp.cur > 0) {
            st0.hp.cur = 0;
            if (!unc)
                st0.cond = [...(st0.cond || []), { id: 'unconscious', src: 'zero' }];
        }
        st0.death = { ...e.then.before.death };
        c.dirty();
        deathOutcome(c, e.nat, e.total, !!e.fail);
        return;
    }
    if (((_c = e === null || e === void 0 ? void 0 : e.then) === null || _c === void 0 ? void 0 : _c.k) !== 'conc')
        return;
    const st = c.st;
    if (!e.then.lost && !e.ok)
        e.then.lost = breakConc(c, 'damage');
    else if (e.then.lost && e.ok) {
        const { conc, acts } = e.then.lost;
        if (st.conc)
            breakConc(c, 'new');
        st.conc = conc;
        st.act = [...(st.act || []), ...acts];
        const over = e.then.lost.over;
        if (over === null || over === void 0 ? void 0 : over.tail)
            st.act = st.act.filter((a) => a.id !== over.tail);
        if ((over === null || over === void 0 ? void 0 : over.temp) && over.temp > st.hp.temp)
            Object.assign(st.hp, { temp: over.temp, from: (_d = acts.find((a) => { var _a, _b; return (_b = (_a = actRec(c.rules, a)) === null || _a === void 0 ? void 0 : _a.eff) === null || _b === void 0 ? void 0 : _b.temp; })) === null || _d === void 0 ? void 0 : _d.id });
        c.emit('conc.start', { id: conc.id });
        for (const a of acts)
            c.emit('act.on', { id: a.id });
        e.then.lost = null;
        c.dirty();
        if (over === null || over === void 0 ? void 0 : over.hp)
            st.hp.cur = Math.min(c.sheet().hp.max, st.hp.cur + over.hp);
    }
    c.emit('conc.check', { dc: e.dc, ok: !!e.ok });
}
export const deedOf = (c, tags) => (tags || []).map((t) => basicAct(c.rules, t)).find((a) => { var _a; return (_a = a === null || a === void 0 ? void 0 : a.rolls) === null || _a === void 0 ? void 0 : _a.eff; });
export function deedRoll(c, e) {
    var _a, _b, _c;
    const a = ((_a = e.then) === null || _a === void 0 ? void 0 : _a.k) === 'deed' ? basicAct(c.rules, e.then.act) : deedOf(c, e.tags);
    if (!((_b = a === null || a === void 0 ? void 0 : a.rolls) === null || _b === void 0 ? void 0 : _b.eff))
        return;
    const st = c.st;
    const mine = (x) => x.id === a.id && x.src === 'basic';
    if (((_c = e.then) === null || _c === void 0 ? void 0 : _c.k) === 'deed')
        st.act = [...(st.act || []).filter((x) => !mine(x)), ...(e.then.was ? [e.then.was] : [])];
    else
        e.then = { k: 'deed', act: a.id, was: (st.act || []).find(mine) || null };
    if (!e.fail && e.total >= a.rolls.dc)
        addAct(c, { id: a.id, src: 'basic', left: a.eff.dur, opts: { n: e.total } });
    c.dirty();
}
export function concTidy(c) {
    var _a, _b, _c;
    const st = c.st;
    dodgeTidy(c);
    if (!st.conc) {
        delete st.concDue;
        return;
    }
    const sh = c.sheet();
    if (!((_a = sh.no) === null || _a === void 0 ? void 0 : _a.conc))
        return;
    const spellId = st.conc.id === 'ready' ? (_c = (_b = (st.act || []).find((a) => a.id === 'ready')) === null || _b === void 0 ? void 0 : _b.opts) === null || _c === void 0 ? void 0 : _c.spell : st.conc.id;
    if (spellId && c.rules.spells.get(spellId))
        breakConc(c, 'no-conc');
}
export function damage(c, cmd) {
    var _a, _b, _c, _d;
    const st = c.st;
    if ((_a = st.death) === null || _a === void 0 ? void 0 : _a.dead)
        c.no('dead', 'Герой мёртв: вернуть его может только мастер. Если это ошибка нажатия, отмените последний шаг');
    if (cmd.n < 0)
        c.no('bad', 'Урон — число не меньше 0');
    const sh = c.sheet();
    const type = cmd.type;
    const ctx = type ? { type: [type] } : {};
    const flat = !!cmd.flat;
    let n = flat ? cmd.n : halved(c, sh, cmd);
    const ward = c.voidHit || flat ? 0 : wardTakes(c, n);
    n -= ward;
    const taken = flat ? [] : [...sh.changes.get('dmg.taken', ctx, sh.hpOk), ...askTaken(c, sh, cmd, ctx)];
    const plus = taken.reduce((s, e) => s + sh.valueOf(e), 0);
    if (n > 0 && plus) {
        const from = n;
        n = Math.max(0, n + plus);
        if (n < from)
            c.out.less = [...(c.out.less || []), { n: taken.map((e) => { var _a; return (_a = e.src) === null || _a === void 0 ? void 0 : _a.n; }).filter(Boolean).join(', '), v: -plus, cut: from - n, from }];
    }
    let res;
    const resHit = c.resHit;
    c.resHit = false;
    const gone = c.voidHit;
    c.voidHit = null;
    if (!type && !flat) {
        const every = (k) => sh.changes.get(`${k}.all`, undefined, sh.hpOk).length > 0;
        const half = resHit || every('res');
        if (half)
            n = Math.floor(n / 2);
        if (every('vuln'))
            n *= 2;
        if (half !== every('vuln'))
            res = half ? 'res' : 'vuln';
    }
    if (type) {
        const form = sh.form && !sh.form.missing ? sh.form : null;
        const ask = askDefense(c, sh, cmd);
        const has = (k) => sh.defense[k].includes(type) || ask.has(k) || (form && (Array.isArray(form[k]) ? form[k].includes(type) : false));
        if (has('imm')) {
            const back = ((_b = sh.defense.absorb) === null || _b === void 0 ? void 0 : _b.includes(type)) ? Math.floor(n / 2) : 0;
            n = 0;
            res = 'imm';
            if (back) {
                healBy(c, back);
                c.out.absorbed = back;
            }
        }
        else {
            if (resHit || has('res')) {
                n = Math.floor(n / 2);
                res = 'res';
            }
            if (has('vuln')) {
                n *= 2;
                res = res ? undefined : 'vuln';
            }
        }
    }
    if (gone) {
        c.emit('hp.hit', { n: 0, type, crit: cmd.crit || undefined, res: 'imm' });
        c.out.taken = 0;
        c.out.gone = n;
        const back = gone === 'all' ? n : gone === 'half' ? Math.floor(n / 2) : 0;
        if (back)
            healBy(c, back);
        return;
    }
    const shell = n > 0 && type ? sh.changes.get(`dmg.void.${type}`, undefined, sh.hpOk).find((e) => { var _a; return n > sh.valueOf(e) && ((_a = e.src) === null || _a === void 0 ? void 0 : _a.uid); }) : undefined;
    if (shell) {
        c.out.crumb = shell.src.n;
        c.out.taken = 0;
        c.emit('hp.hit', { n: 0, type, crit: cmd.crit || undefined, res: 'imm' });
        itemDrop(c, { uid: shell.src.uid, n: 1 });
        return;
    }
    const cut = (c.out.less || []).reduce((s, x) => s + x.cut, 0);
    c.emit('hp.hit', { n, type, crit: cmd.crit || undefined, res, less: c.out.less ? cut : undefined, ward: ward || undefined });
    c.out.taken = n;
    if (type && (res || (sh.defense.res.includes(type) && sh.defense.vuln.includes(type)))) {
        const from = (k) => { var _a; return ((_a = sh.defense.from) === null || _a === void 0 ? void 0 : _a[`${k}.${type}`]) || []; };
        const src = (k) => { var _a; return ((_a = sh.defense.src) === null || _a === void 0 ? void 0 : _a[`${k}.${type}`]) || []; };
        c.out.def = res ? { k: res, type, from: from(res), src: src(res), back: c.out.absorbed } : { k: 'both', type, from: [...from('res'), ...from('vuln')], src: [...src('res'), ...src('vuln')] };
    }
    if (n <= 0)
        return;
    rageSaw(c, { hurt: true });
    wokeUp(c);
    let rest = n;
    if ((_c = st.form) === null || _c === void 0 ? void 0 : _c.hp) {
        const f = st.form;
        const t = Math.min(f.hp.temp, rest);
        f.hp.temp -= t;
        rest -= t;
        const b = Math.min(f.hp.cur, rest);
        f.hp.cur -= b;
        rest -= b;
        if (f.hp.cur <= 0 && hardy(propsOf(c.rules.creatures.get(f.id)), n, f.hardy)) {
            f.hp.cur = 1;
            f.hardy = true;
            c.out.hardy = true;
        }
        if (f.hp.cur > 0) {
            c.dirty();
            concCheck(c, n, cmd);
            return;
        }
        const via = st.form.via;
        formOff(c, rest);
        if (((_d = st.conc) === null || _d === void 0 ? void 0 : _d.id) === via)
            breakConc(c, 'form');
        if (rest <= 0) {
            concCheck(c, n, cmd);
            return;
        }
    }
    hurt(c, rest, !!cmd.crit, { type, taken: n, ask: cmd.t === 'hp.damage' && cmd.crit === undefined });
    if (st.wake)
        st.wake.dmg = n;
    if (st.hp.cur > 0 || (c.sheet().flags.zeroAwake && !c.sheet().cond.includes('unconscious')))
        concCheck(c, n, cmd);
}
function wokeUp(c) {
    const st = c.st;
    const wakes = (id) => { var _a, _b; return (id ? (_b = (_a = c.rules.spells.get(id)) === null || _a === void 0 ? void 0 : _a.on) === null || _b === void 0 ? void 0 : _b.wake : false); };
    const ids = new Set();
    for (const x of [...(st.cond || [])])
        if (wakes(x.sp)) {
            ids.add(x.sp);
            condOff(c, { id: x.id, by: x.by });
        }
    for (const a of [...(st.act || [])])
        if (a.src === 'other' && wakes(a.spell)) {
            ids.add(a.spell);
            endAct(c, a);
        }
    if (ids.size)
        c.out.woke = [...ids].map((id) => { var _a; return (_a = c.rules.spells.get(id)) === null || _a === void 0 ? void 0 : _a.n; });
}
export const HALVES = new Set(['half-dmg', 'res-dmg', 'void-dmg', 'soak-dmg']);
export const withDamage = (raw) => !!raw && (HALVES.has(raw.hook) || raw.less !== undefined);
export const lessAlone = (raw, view) => { var _a; return !!(view === null || view === void 0 ? void 0 : view.from) || ([]).concat((_a = raw === null || raw === void 0 ? void 0 : raw.when) !== null && _a !== void 0 ? _a : []).some((w) => w.startsWith('ally-') || w === 'other-roll'); };
export const onlyFromAttack = (raw) => {
    var _a;
    const when = ([]).concat((_a = raw === null || raw === void 0 ? void 0 : raw.when) !== null && _a !== void 0 ? _a : []);
    return when.length > 0 && when.every((w) => w === 'hit' || w === 'hit-melee' || w === 'ally-hit');
};
function halved(c, sh, cmd) {
    var _a, _b, _c, _d;
    let n = cmd.n;
    const acts = (f) => sh.acts.filter((a) => { var _a; return a.ok !== false && f(((_a = c.rules.acts.get(a.id)) === null || _a === void 0 ? void 0 : _a.a) || a); });
    if (cmd.dex !== undefined) {
        if (cmd.dex !== 'ok' && cmd.dex !== 'fail')
            c.no('bad', 'Отметьте, спасся ли герой: спасбросок Ловкости успешен или провален');
        if (cmd.dodge && cmd.by === undefined)
            c.no('bad', 'Невероятное уклонение — от атаки, а не от спасброска');
        const half = (raw) => ([]).concat(raw.when).includes('half-save');
        const evade = acts((raw) => half(raw) && raw.cost === 'auto' && !raw.okOnly)[0];
        const calm = acts((raw) => half(raw) && raw.okOnly)[0];
        const shield = acts((raw) => half(raw) && raw.cost === 'reaction')[0];
        const ok = cmd.dex === 'ok';
        if (evade && !sh.cond.includes('incapacitated')) {
            n = ok ? 0 : Math.floor(n / 2);
            c.emit('use', { act: evade.id });
        }
        else if (ok && calm) {
            n = 0;
            c.emit('use', { act: calm.id });
        }
        else if (ok && shield && !sh.no.reaction && !((_b = (_a = c.st.turn) === null || _a === void 0 ? void 0 : _a.used) === null || _b === void 0 ? void 0 : _b.reaction)) {
            c.spend('reaction');
            c.emit('use', { act: shield.id });
            n = 0;
        }
        else if (ok)
            n = Math.floor(n / 2);
    }
    if (!cmd.dodge)
        return n;
    const by = ([cmd.by, ...(cmd.also || [])]);
    const picked = by.map((id) => {
        const sp = id !== undefined && !c.rules.acts.get(id) && c.rules.spells.get(id);
        if (sp && sp.less !== undefined)
            return { id, spell: sp };
        const a = acts((raw) => (id === undefined ? HALVES.has(raw.hook) : withDamage(raw) && raw.id === id))[0];
        if (!a)
            c.no('none', 'У героя нет умения, которое уменьшает этот урон');
        return a;
    });
    const isLess = (a) => { var _a, _b; return !!a.spell || ((_b = (_a = c.rules.acts.get(a.id)) === null || _a === void 0 ? void 0 : _a.a) === null || _b === void 0 ? void 0 : _b.less) !== undefined; };
    picked.sort((a, b) => Number(isLess(b)) - Number(isLess(a)));
    for (const a of picked) {
        if (a.spell) {
            n -= lessSpell(c, a.spell, n, cmd.opts || {});
            continue;
        }
        const raw = ((_c = c.rules.acts.get(a.id)) === null || _c === void 0 ? void 0 : _c.a) || a;
        if (raw.if && cmd.type && !fitIf(String(c.subst().any(raw.if)), { type: [cmd.type] }).ok)
            c.no('type', `«${raw.n || a.n}» не помогает от урона этого вида`);
        if (raw.less !== undefined) {
            n -= lessen(c, raw, n, cmd.opts || {});
            continue;
        }
        if (raw.hook === 'void-dmg' && raw.eff) {
            c.inDmg = true;
            try {
                use(c, { t: 'use', act: raw.id });
            }
            finally {
                c.inDmg = false;
            }
            c.voidHit = raw.back || 'none';
            continue;
        }
        if (raw.hook === 'res-dmg' && raw.eff) {
            if (!cmd.type)
                c.no('need', 'Какой вид урона?', { need: { field: 'type', n: 'Вид урона', from: Object.keys(D.DAMAGE) } });
            c.inDmg = true;
            try {
                use(c, { t: 'use', act: raw.id });
            }
            finally {
                c.inDmg = false;
            }
            const held = (c.st.act || []).find((x) => x.id === (raw.eff.id || raw.id));
            if (held)
                held.opts = { ...held.opts, res: [cmd.type] };
            c.dirty();
            c.resHit = true;
            continue;
        }
        if (raw.hook === 'soak-dmg') {
            c.inDmg = true;
            try {
                use(c, { t: 'use', act: raw.id, opts: { fresh: true } });
            }
            finally {
                c.inDmg = false;
            }
            c.out.soak = { act: raw.id, thp: c.st.hp.temp };
            continue;
        }
        if (raw.use) {
            const r = sh.res[raw.id];
            if (!r || r.left <= 0)
                c.no('used', `«${raw.n}» уже использовано: вернётся после отдыха`, { go: 'rest.long' });
        }
        c.spend(raw.cost);
        if (raw.use) {
            c.st.res = { ...(c.st.res || {}), [raw.id]: (((_d = c.st.res) === null || _d === void 0 ? void 0 : _d[raw.id]) || 0) + 1 };
            c.emit('res.spend', { res: raw.id, n: 1 });
            c.dirty();
        }
        c.emit('use', { act: a.id });
        if (raw.hook === 'half-dmg')
            n = Math.floor(n / 2);
        else if (raw.hook === 'void-dmg')
            c.voidHit = raw.back || 'none';
        else
            c.resHit = true;
    }
    return n;
}
function lessen(c, raw, n, o) {
    var _a, _b, _c, _d, _e;
    const { dice, ...rest } = o;
    c.inDmg = true;
    try {
        use(c, { t: 'use', act: raw.id, opts: { ...rest, ...(dice !== undefined ? { n: dice } : {}) } });
    }
    catch (err) {
        if (err instanceof Refuse && ((_a = err.need) === null || _a === void 0 ? void 0 : _a.field) === 'n')
            err.need = { ...err.need, field: 'dice' };
        throw err;
    }
    finally {
        c.inDmg = false;
    }
    const rolled = (c.h.log || []).find((e) => e.id === c.out.use.rolls.at(-1));
    const v = raw.less === 'all' ? n : raw.less === 'roll' ? rolled.total : c.num(raw.less, { cls: (_c = (_b = c.sheet().acts.find((x) => x.id === raw.id)) === null || _b === void 0 ? void 0 : _b.src) === null || _c === void 0 ? void 0 : _c.cls }, { slot: (_d = o.slot) !== null && _d !== void 0 ? _d : 0 });
    const cut = Math.min(n, Math.max(0, v));
    c.out.less = [...(c.out.less || []), { act: raw.id, v, cut, from: n }];
    if (((_e = raw.eff) === null || _e === void 0 ? void 0 : _e.onZero) && n > 0 && cut === n)
        addAct(c, { id: raw.id, src: 'act', left: raw.eff.dur });
    return cut;
}
function lessSpell(c, rec, n, o) {
    var _a, _b, _c, _d;
    const pay = payWith(c.sheet(), c.rules, rec);
    if (o.slot === undefined && ((_b = (_a = pay.slots) === null || _a === void 0 ? void 0 : _a.length) !== null && _b !== void 0 ? _b : 0) > 1)
        c.no('need', 'Какой ячейкой?', { need: { field: 'slot', n: 'Круг ячейки', from: pay.slots } });
    const was = c.out.cast;
    c.inDmg = true;
    try {
        cast(c, { t: 'cast', spell: rec.id, ...pay.cmd, ...(o.slot ? { slot: o.slot } : {}) });
    }
    finally {
        c.inDmg = false;
    }
    if (was)
        c.out.cast = was;
    else
        delete c.out.cast;
    const v = (_d = (_c = (c.h.log || []).filter((e) => e.of === rec.id && e.kind === 'die').at(-1)) === null || _c === void 0 ? void 0 : _c.total) !== null && _d !== void 0 ? _d : 0;
    const cut = Math.min(n, Math.max(0, v));
    c.out.less = [...(c.out.less || []), { act: rec.id, n: rec.n, v, cut, from: n }];
    return cut;
}
const HIT_ASK = {
    'vs:nonmagical': { field: 'magic', ok: (cmd) => cmd.magic === false, n: 'Удар был магическим (волшебное оружие или заклинание)?', name: 'Магический удар' },
    'vs:no-silver': { field: 'silver', ok: (cmd) => cmd.silver === false, n: 'Удар был магическим (волшебное оружие или заклинание) или посеребрённым?', name: 'Магический или серебряный удар' },
    'vs:no-adamantine': { field: 'adamantine', ok: (cmd) => cmd.adamantine === false, n: 'Удар был магическим (волшебное оружие или заклинание) или адамантиновым?', name: 'Магический или адамантиновый удар' },
    'vs:no-bane-weapon': { field: 'bane', ok: (cmd) => cmd.bane === false, n: 'Вас ударили магическим или посеребрённым оружием?', name: 'Магическое или серебряное оружие' },
    'vs:weapon-attack': { field: 'weapon', ok: (cmd) => cmd.weapon === true, n: 'Это урон от атаки оружием?', name: 'Атака оружием' },
    'vs:spell': { field: 'spell', ok: (cmd) => cmd.spell === true, n: 'Это урон от заклинания?', name: 'Заклинание' },
    'vs:unharmed': { field: 'unharmed', ok: (cmd) => cmd.unharmed === true, n: 'Урон нанесло существо, которому вы сами не вредили с последнего долгого отдыха? Ловушка и падение не считаются', name: 'Существо, которому вы не вредили' },
    'vs:ranged': { field: 'ranged', ok: (cmd) => cmd.ranged === true, n: 'Это урон от дальнобойной атаки оружием?', name: 'Дальнобойная атака' },
    'vs:breath': { field: 'breath', ok: (cmd) => cmd.breath === true, n: 'Это урон от драконьего дыхания?', name: 'Дыхание дракона' },
    'vs:trap': { field: 'trap', ok: (cmd) => cmd.trap === true, n: 'Это урон от ловушки?', name: 'Ловушка', calm: true },
};
function askDefense(c, sh, cmd) {
    const on = new Set();
    for (const h of sh.hints) {
        const m = /^(res|imm|vuln)\.(.+)$/.exec(h.k);
        if (!m || (m[2] !== cmd.type && !(m[2] === 'all' && m[1] !== 'imm')))
            continue;
        if (hitFits(c, h, cmd))
            on.add(m[1]);
    }
    return on;
}
function hitFits(c, h, cmd) {
    if (!h.ask.every((a) => a in HIT_ASK))
        return false;
    let ok = true;
    for (const a of h.ask) {
        const q = (HIT_ASK)[a];
        if (cmd[q.field] === undefined && q.calm && c.fight) {
            ok = false;
            continue;
        }
        if (cmd[q.field] === undefined)
            c.no('need', q.n, { need: { field: q.field, n: q.name, from: [true, false] } });
        if (!q.ok(cmd))
            ok = false;
    }
    return ok;
}
function askTaken(c, sh, cmd, ctx) {
    return sh.hints.filter((h) => h.k === 'dmg.taken' && h.ask.length && fitsRoll(h, ctx) && hitFits(c, h, cmd));
}
function hurt(c, n, crit, hit = {}) {
    var _a, _b, _c, _d, _e, _f, _g, _h, _j, _k, _l, _m, _o, _p, _q, _r, _s;
    const st = c.st;
    const hp = st.hp;
    const came = n;
    const t = Math.min(hp.temp, n);
    hp.temp -= t;
    n -= t;
    if (t && !hp.temp) {
        delete hp.from;
        endOn(c, 'temp-out');
        if (st.form && !st.form.hp && ((_a = formRule(c)) === null || _a === void 0 ? void 0 : _a.thp) === 'out') {
            const via = st.form.via;
            formOff(c);
            if (((_b = st.conc) === null || _b === void 0 ? void 0 : _b.id) === via)
                breakConc(c, 'form');
        }
    }
    const max = c.sheet().hp.max;
    const before = (_c = hp.cur) !== null && _c !== void 0 ? _c : max;
    if (n <= 0 && before > 0)
        return;
    if (before === 0) {
        st.death = { ok: (_e = (_d = st.death) === null || _d === void 0 ? void 0 : _d.ok) !== null && _e !== void 0 ? _e : 0, fail: (_g = (_f = st.death) === null || _f === void 0 ? void 0 : _f.fail) !== null && _g !== void 0 ? _g : 0 };
        if (came >= max)
            return die(c, 'massive');
        if (hit.ask && st.death.fail < 2)
            askCrit(c);
        st.death.fail = Math.min(3, st.death.fail + (crit ? 2 : 1));
        c.emit('death.save', { ok: false, v: 0 });
        if (st.death.fail >= 3 && !c.sheet().flags.zeroHold)
            die(c, 'fails');
        c.dirty();
        return;
    }
    if (n < before) {
        hp.cur = before - n;
        c.dirty();
        return;
    }
    const over = n - before;
    const ward = (st.act || []).find((a) => { var _a, _b, _c; return (a.src === 'other' ? a.spell : a.src === 'spell' && ((_a = a.opts) === null || _a === void 0 ? void 0 : _a.self) === true) && ((_c = (_b = actRec(c.rules, a)) === null || _b === void 0 ? void 0 : _b.on) === null || _c === void 0 ? void 0 : _c.keep); });
    if (ward) {
        hp.cur = 1;
        endAct(c, ward);
        c.out.kept = (_h = ward.spell) !== null && _h !== void 0 ? _h : ward.id;
        c.dirty();
        return;
    }
    const resOf = (a) => { var _a, _b; return (_a = a.res) !== null && _a !== void 0 ? _a : (_b = (a.pay || []).find((p) => typeof p.res === 'string')) === null || _b === void 0 ? void 0 : _b.res; };
    const rawOf = (a) => { var _a; return (_a = c.rules.acts.get(a.id)) === null || _a === void 0 ? void 0 : _a.a; };
    const mass = over >= max;
    const ready = c.sheet().acts.filter((a) => { var _a, _b; return a.hook === 'relentless' && a.ok !== false && resOf(a) && ((_b = (_a = c.sheet().res[resOf(a)]) === null || _a === void 0 ? void 0 : _a.left) !== null && _b !== void 0 ? _b : 0) > 0 && keepOk(c, a, crit, hit.type); });
    const found = ready.find((a) => { var _a; return !mass || ((_a = rawOf(a)) === null || _a === void 0 ? void 0 : _a.heal) !== undefined; });
    if (mass && !found) {
        hp.cur = 0;
        return die(c, 'massive');
    }
    if (found && hit.ask && ((_k = (_j = c.rules.acts.get(found.id)) === null || _j === void 0 ? void 0 : _j.a) === null || _k === void 0 ? void 0 : _k.noCrit))
        askCrit(c);
    const keep = found ? { ...found, res: resOf(found) } : undefined;
    if (keep && keep.save && !graveSave(c, keep, (_l = hit.taken) !== null && _l !== void 0 ? _l : n)) {
        if (/\bused\b/.test(String((_p = (_o = (_m = c.rules.acts.get(keep.id)) === null || _m === void 0 ? void 0 : _m.a) === null || _o === void 0 ? void 0 : _o.save) === null || _p === void 0 ? void 0 : _p.dc)))
            st.res = { ...(st.res || {}), [keep.res]: (((_q = st.res) === null || _q === void 0 ? void 0 : _q[keep.res]) || 0) + 1 };
        hp.cur = 0;
        zero(c);
        return;
    }
    if (keep) {
        hp.cur = 1;
        st.res = st.res || {};
        st.res[keep.res] = (st.res[keep.res] || 0) + 1;
        c.emit('res.spend', { res: keep.res, n: 1 });
        c.emit('use', { act: keep.id });
        c.out.kept = keep.id;
        didNote(c, { id: keep.id }, c.sheet());
        c.dirty();
        const more = (_r = rawOf(keep)) === null || _r === void 0 ? void 0 : _r.heal;
        if (more !== undefined) {
            healBy(c, c.num(more, (_s = keep.src) !== null && _s !== void 0 ? _s : {}));
            c.out.keptHeal = c.out.healed;
        }
        return;
    }
    hp.cur = 0;
    zero(c);
}
function askCrit(c) {
    const near = c.sheet().flags.critTakenNear;
    c.no('need', `Это было критическое попадание?${near ? ' Атака с 5 футов и ближе по вам сейчас всегда критическая.' : ''}`, { need: { field: 'crit', n: 'Критическое попадание', from: [true, false] } });
}
function keepOk(c, view, crit, type) {
    var _a;
    const raw = (_a = c.rules.acts.get(view.id)) === null || _a === void 0 ? void 0 : _a.a;
    if ((raw === null || raw === void 0 ? void 0 : raw.noCrit) && crit)
        return false;
    for (const part of String((raw === null || raw === void 0 ? void 0 : raw.if) || '').split(' & ')) {
        const m = /^(!?)type:(.+)$/.exec(part.trim());
        if (!m)
            continue;
        const has = !!type && m[2].split('|').includes(type);
        if (m[1] ? has : !has)
            return false;
    }
    return true;
}
function graveSave(c, view, taken) {
    var _a, _b, _c, _d, _e, _f;
    const raw = (_a = c.rules.acts.get(view.id)) === null || _a === void 0 ? void 0 : _a.a;
    const ab = ((_b = raw === null || raw === void 0 ? void 0 : raw.save) === null || _b === void 0 ? void 0 : _b.ab) || 'cha';
    const used = (_d = (_c = c.st.res) === null || _c === void 0 ? void 0 : _c[view.res]) !== null && _d !== void 0 ? _d : 0;
    const f = (_e = raw === null || raw === void 0 ? void 0 : raw.save) === null || _e === void 0 ? void 0 : _e.dc;
    const dc = f === undefined ? 5 + taken : c.num(f, (_f = c.rules.acts.get(view.id)) === null || _f === void 0 ? void 0 : _f.owner, { dmg: taken, used });
    const e = c.d20({ kind: 'save', ab }, { dc, of: view.id });
    return !!e.ok;
}
function zero(c) {
    var _a;
    const st = c.st;
    st.death = { ok: 0, fail: 0 };
    if (c.sheet().flags.zeroAwake && !c.sheet().cond.includes('unconscious')) {
        c.emit('hp.zero');
        c.dirty();
        const hold = (st.act || []).filter((a) => { var _a, _b, _c; return [].concat((_c = (_b = (_a = actRec(c.rules, a)) === null || _a === void 0 ? void 0 : _a.eff) === null || _b === void 0 ? void 0 : _b.end) !== null && _c !== void 0 ? _c : []).includes(('unconscious')); });
        endOn(c, 'zero', undefined, new Set(hold.map((a) => a.id)));
        return;
    }
    c.emit('hp.zero');
    const wake = c.sheet().acts.some((a) => { var _a, _b, _c, _d; return a.ok !== false && AWAKE.has((_b = (_a = c.rules.acts.get(a.id)) === null || _a === void 0 ? void 0 : _a.a) === null || _b === void 0 ? void 0 : _b.hook) && (!a.res || ((_d = (_c = c.sheet().res[a.res]) === null || _c === void 0 ? void 0 : _c.left) !== null && _d !== void 0 ? _d : 0) > 0); });
    const was = wake ? { st: structuredClone(Object.fromEntries(WAKE.filter((k) => st[k] !== undefined).map((k) => [k, st[k]]))), eq: Object.fromEntries((((_a = c.h.bag) === null || _a === void 0 ? void 0 : _a.items) || []).filter((x) => x.eq).map((x) => [x.uid, x.eq])), dmg: 0 } : null;
    faint(c);
    if (was)
        st.wake = was;
}
const AWAKE = new Set(['zero-awake', 'end-infusion']);
const WAKE = ['conc', 'act', 'sum', 'foes', 'form', 'cond'];
export function stayAwake(c) {
    var _a;
    const st = c.st, was = st.wake;
    if (!was)
        return;
    const lost = !!was.st.conc && !st.conc;
    const mine = (st.act || []).filter((a) => !(was.st.act || []).some((x) => x.id === a.id));
    for (const k of WAKE)
        if (was.st[k] === undefined)
            delete st[k];
        else
            st[k] = was.st[k];
    if (mine.length)
        st.act = [...(st.act || []), ...mine];
    for (const it of ((_a = c.h.bag) === null || _a === void 0 ? void 0 : _a.items) || [])
        if (was.eq[it.uid] && !it.eq)
            it.eq = was.eq[it.uid];
    delete st.wake;
    c.dirty();
    c.emit('cond.off', { id: 'unconscious' });
    if (lost)
        c.emit('conc.start', { id: st.conc.id });
    concCheck(c, was.dmg);
}
export function wakeTidy(c, cmd) {
    if (c.st.wake && (c.st.hp.cur > 0 || ['turn.start', 'turn.end', 'roll.death', 'fight.end', 'rest.short', 'rest.long'].includes(cmd.t)))
        delete c.st.wake;
}
function faint(c) {
    const st = c.st;
    st.cond = (st.cond || []).filter((x) => x.id !== 'unconscious');
    const before = new Set(c.sheet().cond);
    st.cond.push({ id: 'unconscious', src: 'zero' });
    c.emit('cond.on', { id: 'unconscious' });
    fallProne(c);
    c.dirty();
    breakConc(c, 'zero');
    condAfter(c, before);
    endOn(c, 'zero');
}
function die(c, why) {
    var _a, _b, _c, _d;
    const st = c.st;
    st.hp.cur = 0;
    st.death = { ok: (_b = (_a = st.death) === null || _a === void 0 ? void 0 : _a.ok) !== null && _b !== void 0 ? _b : 0, fail: Math.max((_d = (_c = st.death) === null || _c === void 0 ? void 0 : _c.fail) !== null && _d !== void 0 ? _d : 0, why === 'fails' ? 3 : 0), dead: true };
    breakConc(c, 'dead');
    if (st.form)
        formOff(c);
    for (const t of ['zero', 'unconscious', 'incapacitated', 'dead'])
        endOn(c, t);
    summonsDead(c);
    c.emit('death.dead');
    c.out.dead = why;
    c.dirty();
}
export function deathSave(c, o = {}) {
    var _a, _b, _c, _d;
    const st = c.st;
    if ((_a = st.death) === null || _a === void 0 ? void 0 : _a.dead)
        c.no('dead', 'Герой мёртв: вернуть его может только мастер. Если это ошибка нажатия, отмените последний шаг');
    if (((_b = st.hp.cur) !== null && _b !== void 0 ? _b : 1) > 0)
        c.no('awake', 'Герой в сознании: спасброски от смерти не нужны');
    if ((_c = st.death) === null || _c === void 0 ? void 0 : _c.stable)
        c.no('stable', 'Герой стабилизирован: бросать не нужно. Вылечите его, чтобы очнулся', { go: 'hp.heal' });
    const before = { death: { ...(st.death || { ok: 0, fail: 0 }) } };
    const e = c.d20({ kind: 'death' }, o);
    e.then = { k: 'death', before };
    deathOutcome(c, (_d = e.nat) !== null && _d !== void 0 ? _d : 0, e.total, !!e.fail);
}
export function deathOutcome(c, nat, total, fail) {
    var _a, _b, _c, _d;
    const st = c.st;
    const d = (st.death = { ok: (_b = (_a = st.death) === null || _a === void 0 ? void 0 : _a.ok) !== null && _b !== void 0 ? _b : 0, fail: (_d = (_c = st.death) === null || _c === void 0 ? void 0 : _c.fail) !== null && _d !== void 0 ? _d : 0 });
    if (!fail && nat === 20) {
        c.emit('death.save', { ok: true, v: 20, up: true });
        revive(c, 1);
        return;
    }
    const ok = !fail && nat !== 1 && total >= 10;
    if (ok)
        d.ok++;
    else
        d.fail = Math.min(3, d.fail + (nat === 1 ? 2 : 1));
    c.emit('death.save', { ok, v: nat, okN: d.ok, failN: d.fail });
    if (d.fail >= 3 && !c.sheet().flags.zeroHold)
        die(c, 'fails');
    else if (d.ok >= 3) {
        steady(c);
    }
    c.dirty();
}
export function stabilize(c) {
    var _a, _b;
    const st = c.st;
    if ((_a = st.death) === null || _a === void 0 ? void 0 : _a.dead)
        c.no('dead', 'Герой мёртв: вернуть его может только мастер. Если это ошибка нажатия, отмените последний шаг');
    if (((_b = st.hp.cur) !== null && _b !== void 0 ? _b : 1) > 0)
        c.no('awake', 'Герой в сознании: стабилизировать не нужно');
    steady(c);
}
export function steady(c) {
    c.st.death = { ok: 0, fail: 0, stable: true };
    c.emit('death.stable');
    c.dirty();
}
export function raise(c, cmd) {
    var _a, _b;
    const st = c.st;
    if (!((_a = st.death) === null || _a === void 0 ? void 0 : _a.dead))
        c.no('alive', 'Герой жив: воскрешать не нужно');
    const n = (_b = cmd.n) !== null && _b !== void 0 ? _b : 1;
    if (!Number.isInteger(n) || n < 1)
        c.no('bad', 'Хитов после воскрешения — целое число не меньше 1');
    const max = c.sheet().hp.max;
    st.hp.cur = 0;
    if ((st.exh || 0) >= c.rules.play.exhaustion.death) {
        st.exh = c.rules.play.exhaustion.death - 1;
        c.emit('exh', { n: st.exh });
        c.dirty();
    }
    revive(c, Math.min(max, c.sheet().hp.max, n));
    c.out.healed = st.hp.cur;
}
function revive(c, hpNow) {
    const st = c.st;
    const was = st.hp.cur;
    st.hp.cur = hpNow;
    st.death = { ok: 0, fail: 0 };
    c.emit('hp.heal', { n: hpNow - was });
    const unc = (st.cond || []).find((x) => x.id === 'unconscious' && x.src === 'zero');
    if (unc) {
        st.cond = st.cond.filter((x) => x !== unc);
        c.emit('cond.off', { id: 'unconscious' });
    }
    c.dirty();
}
export function heal(c, cmd) {
    healBy(c, cmd.n);
}
const formRule = (c) => { var _a, _b, _c, _d; return c.st.form && ((_b = (_a = c.rules.spells.get(c.st.form.via)) === null || _a === void 0 ? void 0 : _a.form) !== null && _b !== void 0 ? _b : (_d = (_c = c.rules.acts.get(c.st.form.via)) === null || _c === void 0 ? void 0 : _c.a) === null || _d === void 0 ? void 0 : _d.form); };
export const formThp = (c) => { var _a, _b; return !!((_a = c.st.form) === null || _a === void 0 ? void 0 : _a.hp) && ((_b = formRule(c)) === null || _b === void 0 ? void 0 : _b.thp) === true; };
function moreHeal(c, n, sh) {
    var _a, _b, _c;
    const e = n > 0 ? sh.changes.get('heal.more', undefined, sh.hpOk)[0] : undefined;
    const plus = e ? Math.max(0, sh.valueOf(e)) : 0;
    const res = e ? `${e.src.id}-more` : '';
    if (!e || !plus || (c.fight && !(((_a = sh.res[res]) === null || _a === void 0 ? void 0 : _a.left) > 0)))
        return 0;
    if (c.fight)
        c.st.res = { ...(c.st.res || {}), [res]: (((_b = c.st.res) === null || _b === void 0 ? void 0 : _b[res]) || 0) + 1 };
    c.out.healMore = { n: plus, by: (_c = e.src.n) !== null && _c !== void 0 ? _c : '' };
    return plus;
}
export function healBy(c, n) {
    var _a, _b;
    const st = c.st;
    if ((_a = st.death) === null || _a === void 0 ? void 0 : _a.dead)
        c.no('dead', 'Герой мёртв: лечение уже не поможет, вернуть его может только мастер. Если это ошибка нажатия, отмените последний шаг');
    if (n < 0)
        c.no('bad', 'Лечение — число не меньше 0');
    const sh = c.sheet();
    n += moreHeal(c, n, sh);
    if (((_b = st.form) === null || _b === void 0 ? void 0 : _b.hp) && sh.form && !sh.form.missing && !formThp(c)) {
        const before = st.form.hp.cur;
        st.form.hp.cur = Math.min(sh.form.hp.max, before + n);
        c.emit('hp.heal', { n: st.form.hp.cur - before });
        c.out.healed = st.form.hp.cur - before;
        c.dirty();
        return;
    }
    const before = st.hp.cur;
    const now = Math.min(sh.hp.max, before + n);
    if (before === 0 && now > 0)
        revive(c, now);
    else {
        st.hp.cur = now;
        c.emit('hp.heal', { n: now - before });
    }
    c.out.healed = now - before;
    c.dirty();
}
export function temp(c, cmd) {
    if (cmd.n > (c.st.hp.temp || 0))
        askSwap(c, cmd.fresh);
    if (cmd.fresh === false)
        c.out.kept = c.st.hp.temp;
    else
        tempBy(c, cmd.n);
}
export function askSwap(c, fresh) {
    var _a, _b, _c, _d;
    if (fresh !== undefined || ((_a = c.st.form) === null || _a === void 0 ? void 0 : _a.hp) || !(c.st.hp.temp > 0))
        return;
    const on = (c.st.act || []).find((a) => { var _a, _b, _c, _d; return ((_a = a.opts) === null || _a === void 0 ? void 0 : _a.self) !== false && [].concat((_d = (_c = (_b = actRec(c.rules, a)) === null || _b === void 0 ? void 0 : _b.eff) === null || _c === void 0 ? void 0 : _c.end) !== null && _d !== void 0 ? _d : []).includes(('temp-out')); });
    if (!on)
        return;
    const n = ((_b = c.rules.spells.get(on.id)) === null || _b === void 0 ? void 0 : _b.n) || ((_d = (_c = c.rules.acts.get(on.id)) === null || _c === void 0 ? void 0 : _c.a) === null || _d === void 0 ? void 0 : _d.n) || on.id;
    c.no('need', `Взять новые временные хиты вместо прежних (${c.st.hp.temp})? «${n}» держится на прежних и кончится`, { need: { field: 'fresh', n: 'Новые временные хиты', from: [true, false], words: { true: 'Взять новые', false: 'Оставить прежние' } } });
}
export function tempBy(c, n, from, keep, force) {
    const st = c.st;
    if (n < 0)
        c.no('bad', 'Временные хиты — число не меньше 0');
    if (formThp(c)) {
        c.out.kept = st.form.hp.cur;
        return;
    }
    if (n > 0)
        for (const x of c.sheet().changes.get('thp.add', undefined, c.sheet().hpOk)) {
            const more = c.sheet().valueOf(x);
            n += more;
            c.out.say = [...(c.out.say || []), { n: x.src.n, v: `временных хитов на ${more} больше` }];
        }
    const hp = hpIn(st), own = hp === st.hp;
    if (n > hp.temp || (force && n > 0)) {
        if (hp.temp > 0 && own)
            endOn(c, 'temp-out', keep);
        hp.temp = n;
        if (from && own)
            hp.from = from;
        else
            delete hp.from;
        c.emit('hp.temp', { n });
    }
    else
        c.out.kept = hp.temp;
    c.dirty();
}
const cname = (id) => { var _a; return `«${(_a = D.CONDITIONS[id]) !== null && _a !== void 0 ? _a : id}»`; };
export function condAfter(c, before) {
    var _a, _b;
    c.dirty();
    const st = c.st;
    const sh = c.sheet();
    const now = new Set(sh.cond);
    concAsleep(c);
    if (now.has('incapacitated'))
        summonsAsleep(c);
    dodgeTidy(c);
    if (st.form && now.has('unconscious') && !c.rules.spells.get(st.form.via))
        formOff(c);
    if (now.has('unconscious') && !before.has('unconscious')) {
        for (const it of ((_a = c.h.bag) === null || _a === void 0 ? void 0 : _a.items) || []) {
            if (!['main', 'off', 'both'].includes(it.eq))
                continue;
            delete it.eq;
            c.emit('item.off', { uid: it.uid });
            (c.out.dropped = c.out.dropped || []).push(it.uid);
        }
    }
    for (const id of ['unconscious', 'incapacitated'])
        if (now.has(id) && !before.has(id))
            endOn(c, id);
    const hp = st.hp;
    if (hp && hp.cur > sh.hp.max)
        hp.cur = sh.hp.max;
    const fm = ((_b = st.form) === null || _b === void 0 ? void 0 : _b.hp) ? c.sheet().form : null;
    if (fm && !fm.missing && st.form.hp.cur > fm.hp.max)
        st.form.hp.cur = fm.hp.max;
    const after = new Set(c.sheet().cond);
    const on = [...after].filter((x) => !before.has(x));
    const off = [...before].filter((x) => !after.has(x));
    if (on.length || off.length)
        c.out.cond = { on, off };
    c.dirty();
}
export const rooted = (sh) => Math.max(0, ...Object.values(sh.speed).map(Number)) === 0;
function dodgeTidy(c) {
    const dodge = (c.st.act || []).find((a) => a.id === 'dodge' && a.src === 'basic');
    if (!dodge)
        return;
    const sh = c.sheet();
    if (sh.cond.includes('incapacitated') || rooted(sh))
        endAct(c, dodge);
}
function fallProne(c) {
    const st = c.st;
    if ((st.cond || []).some((x) => x.id === 'prone'))
        return;
    st.cond = [...(st.cond || []), { id: 'prone' }];
    c.emit('cond.on', { id: 'prone' });
}
export function condOn(c, cmd) {
    var _a, _b;
    const st = c.st;
    if ((_a = st.death) === null || _a === void 0 ? void 0 : _a.dead)
        c.no('dead', 'Герой мёртв: вернуть его может только мастер. Если это ошибка нажатия, отмените последний шаг');
    if (cmd.id === 'exhaustion') {
        exhTo(c, (st.exh || 0) + ((_b = cmd.n) !== null && _b !== void 0 ? _b : 1));
        return;
    }
    const sh = c.sheet();
    if (sh.defense.cimm.includes(cmd.id))
        c.no('immune', `У героя иммунитет к состоянию ${cname(cmd.id)}: оно не действует. Скажите мастеру`);
    if (cmd.far !== undefined && cmd.id !== 'frightened')
        c.no('bad', 'Видит ли герой источник, важно только для «Испуганного»');
    const before = new Set(sh.cond);
    st.cond = (st.cond || []).filter((x) => x.id !== cmd.id || (x.src === 'zero' && cmd.src !== 'zero') || (cmd.by && x.by && x.by !== cmd.by));
    const x = { id: cmd.id };
    if (cmd.src)
        x.src = cmd.src;
    if (cmd.dur)
        x.left = cmd.dur;
    if (cmd.by)
        x.by = cmd.by;
    if (cmd.far)
        x.far = true;
    if (cmd.sp)
        x.sp = cmd.sp;
    st.cond.push(x);
    c.emit('cond.on', { id: cmd.id });
    if (cmd.id === 'unconscious')
        fallProne(c);
    condAfter(c, before);
}
export function condOff(c, cmd) {
    var _a;
    const st = c.st;
    if (cmd.id === 'exhaustion') {
        if (!st.exh)
            c.no('none', 'Истощения у героя нет');
        exhTo(c, st.exh - ((_a = cmd.n) !== null && _a !== void 0 ? _a : 1));
        return;
    }
    const sh = c.sheet();
    const mine = (x) => { var _a; return x.id === cmd.id && (cmd.by === undefined || ((_a = x.by) !== null && _a !== void 0 ? _a : null) === cmd.by); };
    if (!(st.cond || []).some(mine)) {
        if (sh.cond.includes(cmd.id)) {
            const by = holders(c, cmd.id);
            c.no('implied', `${cname(cmd.id)} держится, пока на герое ${by.map(cname).join(', ')}. Снимите сначала его`, { go: 'cond' });
        }
        if (sh.paused.includes(cmd.id)) {
            c.no('implied', `${cname(cmd.id)} сейчас приостановлено, его можно снять как обычно`);
        }
        c.no('none', `Состояния ${cname(cmd.id)} на герое нет`);
    }
    const before = new Set(sh.cond);
    st.cond = st.cond.filter((x) => !mine(x));
    if (!st.cond.some((x) => x.id === cmd.id))
        c.emit('cond.off', { id: cmd.id });
    condAfter(c, before);
}
const ILL_N_MAX = 40;
export function illOn(c, cmd) {
    var _a;
    const st = c.st;
    const n = String((_a = cmd.n) !== null && _a !== void 0 ? _a : '').trim();
    if (!n)
        c.no('bad', 'Напишите название болезни');
    if (n.length > ILL_N_MAX)
        c.no('long', `Сократите до ${ILL_N_MAX} знаков`);
    if (c.sheet().defense.immune.includes('disease'))
        c.no('immune', 'Герой не болеет: у него иммунитет к болезням. Скажите мастеру', { go: 'cond' });
    if ((st.ills || []).includes(n))
        c.no('already', `«${n}» уже записана`);
    st.ills = [...(st.ills || []), n];
    c.emit('ill.on', { n });
    c.dirty();
}
export function illOff(c, cmd) {
    const st = c.st;
    if (!(st.ills || []).includes(cmd.n))
        c.no('none', 'Такой болезни на герое нет');
    st.ills = st.ills.filter((x) => x !== cmd.n);
    if (!st.ills.length)
        delete st.ills;
    c.emit('ill.off', { n: cmd.n });
    c.dirty();
}
export function cureList(st, list) {
    return [
        ...(st.cond || []).filter((x) => list.includes(x.id)).map((x) => {
            const n = D.CONDITIONS[(x.id)];
            return { key: x.by ? `${x.id}:${x.by}` : x.id, id: x.id, ...(x.by ? { by: x.by } : {}), n: !x.by ? n : `${x.id === 'poisoned' ? 'Яд' : n}: ${x.by}` };
        }),
        ...(list.includes('disease') ? st.ills || [] : []).map((n) => ({ key: `disease:${n}`, id: 'disease', by: n, n: `Болезнь: ${n}` })),
    ];
}
function holders(c, id) {
    const sh = c.sheet();
    return sh.cond.filter((o) => { var _a; return o !== id && (((_a = c.rules.conditions.get(o)) === null || _a === void 0 ? void 0 : _a.implies) || []).includes(id); });
}
export function stand(c) {
    var _a;
    const st = c.st;
    const sh = c.sheet();
    if (!sh.cond.includes('prone'))
        c.no('none', 'Герой и так стоит');
    if (!(st.cond || []).some((x) => x.id === 'prone')) {
        c.no('implied', `Встать не получится, пока на герое ${holders(c, 'prone').map(cname).join(', ')}`, { go: 'cond' });
    }
    if (sh.cond.includes('unconscious'))
        c.no('implied', 'Герой без сознания: встать нельзя. Сначала приведите его в чувство', { go: 'hp.heal' });
    const walk = (_a = sh.speed.walk) !== null && _a !== void 0 ? _a : 0;
    if (walk <= 0) {
        const why = sh.cond.filter((x) => ['grappled', 'restrained', 'paralyzed', 'petrified', 'stunned'].includes(x));
        c.no('speed', why.length ? `Скорость 0: встать нельзя. Сначала снимите ${why.map(cname).join(', ')}` : 'Скорость 0: встать нельзя. Подождите, пока скорость вернётся', { go: 'cond' });
    }
    const before = new Set(sh.cond);
    st.cond = st.cond.filter((x) => x.id !== 'prone');
    c.emit('cond.off', { id: 'prone' });
    const ft = standCost(sh);
    c.out.move = ft;
    if (c.fight)
        c.emit('cost', { what: 'move' });
    condAfter(c, before);
}
export function standCost(sh) {
    var _a, _b, _c;
    const half = Math.floor(((_b = (_a = sh.speed) === null || _a === void 0 ? void 0 : _a.walk) !== null && _b !== void 0 ? _b : 0) / 2);
    return Math.min(half, ...(((_c = sh.changes) === null || _c === void 0 ? void 0 : _c.get('stand.cost')) || []).map((e) => Number(e.v)));
}
export function exhTo(c, to) {
    const st = c.st;
    const ex = c.rules.play.exhaustion;
    const n = Math.max(0, Math.min(ex.max, to));
    const before = new Set(c.sheet().cond);
    st.exh = n;
    c.emit('exh', { n });
    c.dirty();
    if (n >= ex.death)
        die(c, 'exhaustion');
    else
        condAfter(c, before);
}
export function exhSet(c, cmd) {
    exhTo(c, cmd.n);
}
export function copyOut(c, id) {
    var _a;
    const items = ((_a = c.h.bag) === null || _a === void 0 ? void 0 : _a.items) || [];
    const gone = items.filter((x) => x.via === id);
    if (!gone.length)
        return;
    c.h.bag.items = items.filter((x) => x.via !== id);
    for (const it of gone) {
        if (it.eq)
            c.emit('item.off', { uid: it.uid });
        for (const x of c.h.bag.items)
            if (x.in === it.uid)
                delete x.in;
        c.emit('item.drop', { uid: it.uid, n: 1 });
    }
    c.dirty();
}
function effOver(c, a) {
    var _a, _b, _c, _d, _e, _f, _g, _h, _j, _k;
    const st = c.st;
    const out = {};
    const ef = (_a = actRec(c.rules, a)) === null || _a === void 0 ? void 0 : _a.eff;
    if ((ef === null || ef === void 0 ? void 0 : ef.temp) && !((_b = st.form) === null || _b === void 0 ? void 0 : _b.hp) && ((_c = st.hp) === null || _c === void 0 ? void 0 : _c.temp) && (st.hp.from === a.id || (!st.hp.from && [].concat((_d = ef.end) !== null && _d !== void 0 ? _d : []).includes(('temp-out'))))) {
        out.temp = st.hp.temp;
        st.hp.temp = 0;
        delete st.hp.from;
        c.emit('hp.temp', { n: 0 });
    }
    const rec = actRec(c.rules, a);
    const tail = (ef === null || ef === void 0 ? void 0 : ef.tail) && !((_e = st.death) === null || _e === void 0 ? void 0 : _e.dead) && (a.src === 'other' || ((_f = a.opts) === null || _f === void 0 ? void 0 : _f.self) || (rec === null || rec === void 0 ? void 0 : rec.range) === 'self' || (GIFTS)[ef.tail].acts) ? (GIFTS)[ef.tail] : undefined;
    if (tail) {
        out.tail = `o-${ef.tail}`;
        addAct(c, {
            id: out.tail, src: 'other', gift: ef.tail, n: tail.n, left: tail.dur,
            ...(tail.acts ? { slot: a.slot, opts: { spent: true, ...(((_g = a.opts) === null || _g === void 0 ? void 0 : _g.n) !== undefined ? { n: a.opts.n } : {}), ...(((_h = a.opts) === null || _h === void 0 ? void 0 : _h.cls) ? { cls: a.opts.cls } : {}) } } : {}),
        });
        if (c.dawn) {
            const x = st.act.find((y) => y.id === out.tail);
            x.opts = { ...x.opts, r: ((_k = (_j = st.turn) === null || _j === void 0 ? void 0 : _j.round) !== null && _k !== void 0 ? _k : 1) - 1 };
        }
    }
    return out;
}
function hpFit(c, gone) {
    const lifts = (e) => [...((e === null || e === void 0 ? void 0 : e.mods) || []), ...((e === null || e === void 0 ? void 0 : e.pick) || []).flatMap((w) => w.mods || [])].some((m) => m.k.startsWith('hp.max'));
    if (c.st.hp && gone.some((a) => { var _a; return lifts((_a = actRec(c.rules, a)) === null || _a === void 0 ? void 0 : _a.eff); }))
        c.st.hp.cur = Math.min(c.st.hp.cur, c.sheet().hp.max);
}
export function endAct(c, a) {
    var _a, _b, _c, _d, _e, _f, _g, _h, _j, _k, _l, _m, _o, _p, _q;
    const st = c.st;
    if (!(st.act || []).includes(a))
        return;
    st.act = st.act.filter((x) => x !== a);
    c.emit('act.off', { id: a.id });
    if (a.conc && ((_a = st.conc) === null || _a === void 0 ? void 0 : _a.id) === a.id)
        st.conc = null;
    summonsGone(c, [a.id]);
    formGone(c, [a.id]);
    foesEffGone(c, [a]);
    copyOut(c, a.id);
    const back = a.src === 'act' && ((_c = (_b = c.rules.acts.get(a.id)) === null || _b === void 0 ? void 0 : _b.a) === null || _c === void 0 ? void 0 : _c.revive);
    if (back)
        revived(c, back);
    const share = (_e = (_d = c.rules.acts.get(a.id)) === null || _d === void 0 ? void 0 : _d.a) === null || _e === void 0 ? void 0 : _e.share;
    for (const s of share ? st.sum || [] : []) {
        if (s.via !== share || !s.plus)
            continue;
        delete s.plus;
        s.hp.cur = Math.min(s.hp.cur, hpMaxOf(c, s));
    }
    c.dirty();
    for (const x of [...(st.act || [])])
        if (st.act.includes(x) && ((_g = (_f = actRec(c.rules, x)) === null || _f === void 0 ? void 0 : _f.eff) === null || _g === void 0 ? void 0 : _g.with) === a.id)
            endAct(c, x);
    effOver(c, a);
    hpFit(c, [a]);
    const exh = (_j = (_h = actRec(c.rules, a)) === null || _h === void 0 ? void 0 : _h.eff) === null || _j === void 0 ? void 0 : _j.exh;
    if (exh && !((_k = st.death) === null || _k === void 0 ? void 0 : _k.dead))
        exhTo(c, (st.exh || 0) + exh);
    if (((_l = st.hp) === null || _l === void 0 ? void 0 : _l.cur) === 0 && !((_m = st.form) === null || _m === void 0 ? void 0 : _m.hp) && !((_o = st.death) === null || _o === void 0 ? void 0 : _o.dead) && !(st.cond || []).some((x) => x.id === 'unconscious') && !c.sheet().flags.zeroAwake) {
        if (((_q = (_p = st.death) === null || _p === void 0 ? void 0 : _p.fail) !== null && _q !== void 0 ? _q : 0) >= 3)
            die(c, 'fails');
        else
            faint(c);
    }
}
export const actOf = (st, cmd) => { var _a, _b; return (cmd.at !== undefined && ((_b = (_a = st.act) === null || _a === void 0 ? void 0 : _a[cmd.at]) === null || _b === void 0 ? void 0 : _b.id) === cmd.id ? st.act[cmd.at] : (st.act || []).find((x) => x.id === cmd.id)); };
export function actEnd(c, cmd) {
    var _a, _b, _c, _d, _e;
    if (cmd.also) {
        for (const id of [cmd.id, ...cmd.also])
            actEnd(c, { id });
        return;
    }
    const a = actOf(c.st, cmd);
    if (!a)
        c.no('none', 'Такого действующего эффекта нет');
    if (a.left === 'roll' && a.src !== 'other') {
        const rec = actRec(c.rules, a);
        const st = c.st;
        const back = (rec === null || rec === void 0 ? void 0 : rec.use) ? rec.id : [].concat((rec === null || rec === void 0 ? void 0 : rec.pay) || []).map((p) => p.res).find((r) => typeof r === 'string');
        if (back && (((_a = st.res) === null || _a === void 0 ? void 0 : _a[back]) || 0) > 0) {
            st.res = { ...st.res, [back]: st.res[back] - 1 };
            if (!st.res[back])
                delete st.res[back];
            c.emit('res.gain', { res: back, n: 1 });
        }
        if (a.id === 'portent-self' && ((_b = a.opts) === null || _b === void 0 ? void 0 : _b.v) !== undefined) {
            st.dice = { ...(st.dice || {}), portent: [...(((_c = st.dice) === null || _c === void 0 ? void 0 : _c.portent) || []), a.opts.v] };
        }
    }
    if (a.conc) {
        breakConc(c, 'drop');
        return;
    }
    if ((_e = (_d = actRec(c.rules, a)) === null || _d === void 0 ? void 0 : _d.eff) === null || _e === void 0 ? void 0 : _e.suit)
        c.spend('action');
    endAct(c, a);
}
export function concDrop(c) {
    if (!c.st.conc)
        c.no('none', 'Концентрации сейчас нет');
    breakConc(c, 'drop');
}
export function endOn(c, trigger, keep, idle) {
    var _a, _b, _c, _d, _e, _f, _g, _h;
    const off = (c.st.cond || []).filter((x) => x.src === 'look' && x.id === 'invisible' && (trigger === 'attack' || trigger === 'cast'));
    if (off.length) {
        c.st.cond = c.st.cond.filter((x) => !off.includes(x));
        c.emit('cond.off', { id: 'invisible' });
        c.dirty();
    }
    const clock = CLOCK.test(trigger);
    for (const a of [...(c.st.act || [])]) {
        if (idle === null || idle === void 0 ? void 0 : idle.has(a.id))
            continue;
        if (keep && a.id === keep && a.src === 'spell')
            continue;
        const rec = actRec(c.rules, a);
        if (endByOf(a, rec).includes(trigger)) {
            effEnd(c, a, trigger);
            continue;
        }
        if (!clock && a.src === 'spell' && ((_a = a.opts) === null || _a === void 0 ? void 0 : _a.self) === false)
            continue;
        if ([].concat((_c = (_b = rec === null || rec === void 0 ? void 0 : rec.eff) === null || _b === void 0 ? void 0 : _b.condEnd) !== null && _c !== void 0 ? _c : []).includes((trigger)) && !((_d = a.opts) === null || _d === void 0 ? void 0 : _d.bare)) {
            a.opts = { ...(a.opts || {}), bare: true };
            c.dirty();
        }
        if (!((_e = a.opts) === null || _e === void 0 ? void 0 : _e.shot) && (((_f = rec === null || rec === void 0 ? void 0 : rec.eff) === null || _f === void 0 ? void 0 : _f.mods) || []).some((m) => m.once === 'attack' && trigger === 'attack')) {
            a.opts = { ...(a.opts || {}), shot: true };
            c.dirty();
        }
        const end = (_g = rec === null || rec === void 0 ? void 0 : rec.eff) === null || _g === void 0 ? void 0 : _g.end;
        const list = Array.isArray(end) ? end : end ? [end] : [];
        if (!list.includes(trigger))
            continue;
        if (trigger === 'temp-out' && ((_h = a.opts) === null || _h === void 0 ? void 0 : _h.self) === false)
            continue;
        effEnd(c, a, trigger);
    }
}
const CLOCK = /^(turn|rest|mode|used)/;
function effEnd(c, a, why) {
    if (a.conc)
        breakConc(c, why);
    else
        endAct(c, a);
}
const endByOf = (a, rec) => { var _a, _b; return (a.src === 'other' ? [] : [].concat((_b = (_a = rec === null || rec === void 0 ? void 0 : rec.eff) === null || _a === void 0 ? void 0 : _a.endBy) !== null && _b !== void 0 ? _b : [])); };
export const missEnds = (hero, rules, id) => {
    var _a;
    const u = (_a = hero.state.turn) === null || _a === void 0 ? void 0 : _a.used;
    const its = (x) => { var _a; return x.id === id || (!!((_a = rules.spells.get(x.id)) === null || _a === void 0 ? void 0 : _a.grant) && !rules.spells.has(id) && (!hero.state.turn || (u === null || u === void 0 ? void 0 : u.hitBy) === x.id)); };
    return (hero.state.act || []).find((x) => x.src === 'spell' && its(x) && endByOf(x, actRec(rules, x)).includes('miss'));
};
export function missEnd(c, id) {
    const st = c.st, a = missEnds(c.h, c.rules, id);
    if (!a)
        return;
    st.slip = structuredClone({ act: a, ...(a.conc ? { conc: st.conc } : {}) });
    effEnd(c, a, 'miss');
}
export function hitBack(c, id) {
    const st = c.st, was = st.slip;
    if ((was === null || was === void 0 ? void 0 : was.act.id) !== id)
        return;
    delete st.slip;
    c.dirty();
    if ((st.act || []).some((x) => x.id === id) || (was.conc && st.conc))
        return;
    if (was.conc) {
        st.conc = was.conc;
        c.emit('conc.start', { id: was.conc.id });
    }
    st.act = [...(st.act || []), was.act];
    c.emit('act.on', { id });
}
export function otherDeed(c, had, act) {
    for (const a of [...(c.st.act || [])]) {
        const rec = had.has(a) ? actRec(c.rules, a) : undefined;
        if (!endByOf(a, rec).includes('other-action') || (rec.eff.acts || []).some((x) => x.id === act))
            continue;
        effEnd(c, a, 'other-action');
    }
}
export function idleEnd(c, held) {
    for (const a of [...(c.st.act || [])])
        if (!held.includes(a.id) && endByOf(a, actRec(c.rules, a)).includes('turn-idle'))
            effEnd(c, a, 'turn-idle');
}
const EFF_N_MAX = 60;
export function effAdd(c, cmd) {
    var _a, _b, _c, _d, _e, _f, _g, _h, _j, _k, _l, _m;
    if (cmd.gift !== undefined) {
        const g = (GIFTS)[cmd.gift];
        if (!g)
            c.no('none', 'Такого дара нет. Найдите его по названию');
        const gby = cmd.by === undefined ? '' : String(cmd.by).trim();
        if (gby.length > EFF_N_MAX)
            c.no('long', `Сократите до ${EFF_N_MAX} знаков`);
        if (g.go)
            c.no('go', g.note, { go: g.go === 'temp' ? 'hp.temp' : 'hp.heal' });
        if (g.cond) {
            for (const x of g.cond)
                condOn(c, { id: x.id, ...(x.dur ? { dur: x.dur } : {}), by: gby || g.n });
            return;
        }
        if (g.dur === 'inst' && !g.mods && !g.dice && !g.nums)
            c.no('info', g.note);
        if (g.dice && !g.dice.includes(Number(cmd.die)))
            c.no('need', 'Какая кость?', { need: { field: 'die', n: 'Кость', from: g.dice } });
        if (g.nums && !g.nums.includes(Number(cmd.num)))
            c.no('need', 'Какое число?', { need: { field: 'num', n: 'Число', from: g.nums } });
        addAct(c, {
            id: `o-${cmd.gift}`, src: 'other', gift: cmd.gift, n: giftName(g, cmd), by: gby || undefined,
            ...(g.dice ? { die: Number(cmd.die) } : {}), ...(g.nums ? { num: Number(cmd.num) } : {}),
            ...(g.dur && g.dur !== 'inst' ? { left: g.dur } : {}),
        });
        return;
    }
    const raw = cmd.spell !== undefined ? c.rules.spells.get(cmd.spell) : undefined;
    if (cmd.spell !== undefined && !raw)
        c.no('none', 'Такого заклинания нет в правилах. Найдите его по названию');
    if (raw && !onMeOk(raw))
        c.no('self', `«${raw.n}» действует только на того, кто его наложил`);
    if ((_a = raw === null || raw === void 0 ? void 0 : raw.on) === null || _a === void 0 ? void 0 : _a.go)
        c.no('go', raw.on.note, { go: raw.on.go === 'cure' ? 'cond' : 'hp.heal' });
    const n0 = cmd.by === undefined ? '' : String(cmd.by).trim();
    if (n0.length > EFF_N_MAX)
        c.no('long', `Сократите до ${EFF_N_MAX} знаков`);
    if ((_b = raw === null || raw === void 0 ? void 0 : raw.on) === null || _b === void 0 ? void 0 : _b.cond) {
        const free = c.sheet().freed ? raw.on.cond.filter((x) => !HOLD.has(x.id)) : raw.on.cond;
        if (!free.length)
            c.no('immune', `Магия не может вас парализовать, опутать или замедлить: ${c.sheet().freed}. «${raw.n}» не действует, скажите мастеру`);
        for (const x of free)
            condOn(c, { id: x.id, ...(x.dur ? { dur: x.dur } : {}), by: n0 || raw.n, sp: raw.id });
        return;
    }
    if ((raw === null || raw === void 0 ? void 0 : raw.form) && raw.range !== 'self') {
        spellFormPick(c, raw, cmd.creature);
        spellFormEnter(c, raw, cmd.creature);
        c.st.form.by = n0 || 'другой';
        return;
    }
    const sp = otherRec(raw);
    const n = cmd.n === undefined ? '' : String(cmd.n).trim();
    const by = n0;
    if (!sp && !n)
        c.no('bad', 'Найдите заклинание по названию');
    if (n.length > EFF_N_MAX)
        c.no('long', `Сократите до ${EFF_N_MAX} знаков`);
    const st = c.st;
    const others = (st.act || []).filter((a) => a.src === 'other');
    let id;
    if (sp)
        id = `o-${sp.id}`;
    else {
        const same = others.find((a) => !a.spell && a.n === n);
        let k = 1;
        while (others.some((a) => a.id === `o${k}`))
            k++;
        id = same ? same.id : `o${k}`;
    }
    const way = ((_c = sp === null || sp === void 0 ? void 0 : sp.eff) === null || _c === void 0 ? void 0 : _c.pick) ? wayOf(c, sp, (_d = cmd.way) !== null && _d !== void 0 ? _d : wayByHp(sp, c.st.hp.cur), 'way', true) : undefined;
    const wayDur = way ? (_g = (_f = (_e = sp === null || sp === void 0 ? void 0 : sp.eff) === null || _e === void 0 ? void 0 : _e.pick) === null || _f === void 0 ? void 0 : _f.find((w) => w.id === way)) === null || _g === void 0 ? void 0 : _g.dur : undefined;
    const dur = sp ? ((_j = wayDur !== null && wayDur !== void 0 ? wayDur : (_h = sp.eff) === null || _h === void 0 ? void 0 : _h.dur) !== null && _j !== void 0 ? _j : sp.dur) : undefined;
    const left = dur === 'inst' && ((_k = sp === null || sp === void 0 ? void 0 : sp.eff) === null || _k === void 0 ? void 0 : _k.once) ? 'roll' : dur && dur !== 'inst' && dur !== 'disp' ? dur : undefined;
    addAct(c, {
        id, src: 'other', spell: sp === null || sp === void 0 ? void 0 : sp.id, n: sp ? undefined : n, by: by || undefined, left,
        slot: sp && Number.isInteger(cmd.slot) && cmd.slot > sp.lvl ? cmd.slot : undefined,
        held: sp && (sp.conc || ((_l = sp.eff) === null || _l === void 0 ? void 0 : _l.conc)) ? true : undefined,
        ...(way ? { opts: { way } } : {}),
    });
    if ((_m = raw === null || raw === void 0 ? void 0 : raw.on) === null || _m === void 0 ? void 0 : _m.unconc)
        breakConc(c, 'spell');
}
