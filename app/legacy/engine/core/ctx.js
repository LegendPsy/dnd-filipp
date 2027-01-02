// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: engine/core/ctx.js
import * as D from '../format/dict.js';
import { toDice, evaluate, FormulaError } from '../format/formula.js';
import { walkHero } from '../format/hero.js';
import { Report } from '../format/check.js';
import { derive, tierOf, attunedCount } from './derive.js';
import { rollInfo, modParts } from './rolls.js';
import { rollD20, rollDie, cryptoSource } from './dice.js';
import { makeSubst } from './mods.js';
import { breakConc, endAct } from './life.js';
import { giftRec } from './gifts.js';
import { mineRec, otherRec } from './onme.js';
import { bestCast } from './whose.js';
import { basicAct } from '../format/basic.js';
export const LOG_MAX = 30;
export class Refuse extends Error {
    constructor(code, n, more = {}) {
        super(n);
        this.code = code;
        this.n = n;
        this.go = more.go;
        this.need = more.need;
    }
}
const UNIT_S = { round: 6, min: 60, h: 3600, d: 86400 };
const DUR = /^(?:upto )?(\d+) (round|min|h|d)$/;
export function durSecs(dur) {
    const m = typeof dur === 'string' ? DUR.exec(dur) : null;
    return m ? Number(m[1]) * UNIT_S[(m[2])] : null;
}
export function durText(s) {
    if (s % 3600 === 0)
        return `${s / 3600} h`;
    if (s % 60 === 0)
        return `${s / 60} min`;
    return `${Math.ceil(s / 6)} round`;
}
export function actRec(rules, a) {
    var _a;
    if (a.src === 'spell')
        return mineRec(rules.spells.get(a.id), a);
    if (a.src === 'other')
        return a.spell ? otherRec(rules.spells.get(a.spell)) : a.gift ? giftRec(a, rules) : undefined;
    if (a.src === 'basic')
        return basicAct(rules, a.id);
    return (_a = rules.acts.get(a.id)) === null || _a === void 0 ? void 0 : _a.a;
}
export class Ctx {
    constructor(hero, rules, env) {
        this.early = null;
        this.rules = rules;
        this.h = structuredClone(hero);
        const st = this.h.state;
        st.hp = st.hp || { cur: 0, temp: 0 };
        this.events = [];
        this.out = {};
        this.src = env.src || cryptoSource;
        this.now = Number.isFinite(env.now) ? env.now : undefined;
        this._sheet = null;
        this._subst = null;
        this.viaAct = null;
        this.hold = null;
        this.acted = false;
        this.actedAny = false;
        this.deed = false;
        this.harm = false;
        this.dealt = false;
        this.dawn = false;
        this.resHit = false;
        this.voidHit = null;
        this.inDmg = false;
        this.viaReroll = false;
        this.moment = false;
        this.lastOf = undefined;
        this.hit = null;
    }
    get st() {
        return this.h.state;
    }
    sheet() {
        if (!this._sheet)
            this._sheet = derive(this.h, this.rules);
        return this._sheet;
    }
    dirty() {
        this._sheet = null;
    }
    subst() {
        if (!this._subst)
            this._subst = makeSubst(this.rules, walkHero(this.h, this.rules, new Report()).picked).sub;
        return this._subst;
    }
    emit(t, f = {}) {
        const ev = { t };
        for (const [k, v] of Object.entries(f))
            if (v !== undefined)
                ev[k] = v;
        this.events.push(ev);
    }
    no(code, n, more) {
        if (code === 'need' && this.early) {
            const f = this.early;
            this.early = null;
            f();
        }
        throw new Refuse(code, n, more);
    }
    vars(owner = {}, more = {}) {
        var _a;
        const sh = this.sheet();
        const clvl = owner.cls ? (_a = sh.levels[owner.cls]) !== null && _a !== void 0 ? _a : 0 : sh.lvl;
        const cast = (owner.cls && sh.spellcasting.find((c) => c.cls === owner.cls)) || bestCast(sh.spellcasting);
        return (name) => {
            var _a, _b, _c, _d, _e, _f, _g, _h, _j, _k, _l, _m, _o;
            if (name in more)
                return more[name];
            switch (name) {
                case 'lvl': return sh.lvl;
                case 'clvl': return clvl;
                case 'pb': return sh.pb;
                case 'tier': return tierOf(sh.lvl);
                case 'pact': return (_b = (_a = sh.pact) === null || _a === void 0 ? void 0 : _a.lvl) !== null && _b !== void 0 ? _b : 0;
                case 'hp.max': return sh.hp.max;
                case 'attuned': return attunedCount(this.h, this.rules);
                case 'charges': return owner.item ? (_c = sh.charges[owner.item]) === null || _c === void 0 ? void 0 : _c.left : undefined;
                case 'spell.mod': return owner.ab ? sh.mod[owner.ab] : (_d = cast === null || cast === void 0 ? void 0 : cast.mod) !== null && _d !== void 0 ? _d : 0;
                case 'spell.dc': return owner.ab ? 8 + sh.pb + sh.mod[owner.ab] : (_e = cast === null || cast === void 0 ? void 0 : cast.dc) !== null && _e !== void 0 ? _e : 8 + sh.pb;
                case 'spell.atk': return owner.ab ? sh.pb + sh.mod[owner.ab] : (_f = cast === null || cast === void 0 ? void 0 : cast.atk) !== null && _f !== void 0 ? _f : sh.pb;
            }
            const m = /^(mod|score|save|lvl|col|speed|x)\.(.+)$/.exec(name);
            if (!m)
                return undefined;
            switch (m[1]) {
                case 'mod': return sh.mod[m[2]];
                case 'score': return sh.scores[m[2]];
                case 'save': return (_g = sh.saves[m[2]]) === null || _g === void 0 ? void 0 : _g.v;
                case 'lvl': return (_h = sh.levels[m[2]]) !== null && _h !== void 0 ? _h : 0;
                case 'col': return owner.cls ? (_l = (_k = (_j = this.rules.classes.get(owner.cls)) === null || _j === void 0 ? void 0 : _j.cols) === null || _k === void 0 ? void 0 : _k[m[2]]) === null || _l === void 0 ? void 0 : _l[clvl - 1] : undefined;
                case 'speed': return (_m = sh.speed[m[2]]) !== null && _m !== void 0 ? _m : 0;
                case 'x': return (_o = sh.x[m[2]]) !== null && _o !== void 0 ? _o : 0;
            }
            return undefined;
        };
    }
    num(f, owner, more) {
        if (typeof f === 'number')
            return f;
        return evaluate(this.subst()(f), this.vars(owner, more));
    }
    nextRollId() {
        const log = this.h.log || [];
        const last = log.length ? Number(String(log[log.length - 1].id).replace(/^r/, '')) || 0 : 0;
        return `r${last + 1}`;
    }
    struck() {
        if (!this.fight)
            return;
        const u = (this.st.turn.used = this.st.turn.used || {});
        u.struck = true;
    }
    logRoll(e) {
        e.id = this.nextRollId();
        if (this.now !== undefined && e.at === undefined)
            e.at = this.now;
        this.h.log = [...(this.h.log || []), e].slice(-LOG_MAX);
        if (e.kind === 'attack' || e.kind === 'dmg')
            this.struck();
        this.emitRoll(e);
        return e;
    }
    edgeActs(e) {
        return onEdge(e) ? this.whenNames(e, 'edge') : undefined;
    }
    whenNames(e, t) {
        if (e.sum)
            return undefined;
        const list = this.sheet().acts.filter((v) => { var _a, _b; return v.ok !== false && [].concat(((_b = (_a = this.rules.acts.get(v.id)) === null || _a === void 0 ? void 0 : _a.a) === null || _b === void 0 ? void 0 : _b.when) || []).includes((t)); });
        return list.map((v) => { var _a, _b, _c; return ((_b = (_a = this.rules.acts.get(v.id)) === null || _a === void 0 ? void 0 : _a.a) === null || _b === void 0 ? void 0 : _b.n) || ((_c = v.src) === null || _c === void 0 ? void 0 : _c.n); }).join(', ') || undefined;
    }
    emitRoll(e, re) {
        var _a, _b;
        this.emit('roll', {
            kind: e.kind, dice: e.dice.map((x) => ({ ...x })), mod: e.mod, total: e.total, adv: e.adv || undefined,
            crit: e.crit || undefined, fumble: e.fumble || undefined, tags: e.tags, id: e.id, of: e.of, re: re || undefined,
            fail: e.fail || undefined, ok: e.ok, dc: e.dc, plus: (_a = e.plus) === null || _a === void 0 ? void 0 : _a.map((x) => ({ ...x })),
            parts: (_b = e.parts) === null || _b === void 0 ? void 0 : _b.map((x) => ({ ...x })), why: e.why ? structuredClone(e.why) : undefined,
            min: e.min || undefined, low: e.low || undefined, luck: e.luck || undefined, fate: e.fate || undefined, max: e.max || undefined, extra: e.extra || undefined,
            sum: e.sum || undefined,
            ...(e.word !== undefined ? { word: e.word } : {}),
            whom: e.whom ? { ...e.whom } : undefined,
            wave: e.wave,
            swap: e.swap, sure: e.sure,
            edge: this.edgeActs(e),
            one: onOne(e) ? this.whenNames(e, 'one') : undefined,
        });
    }
    d20(q, o = {}) {
        var _a, _b, _c, _d, _e, _f, _g;
        const sh = this.sheet();
        if ((_a = o.yes) === null || _a === void 0 ? void 0 : _a.length)
            q = { ...q, yes: [...(q.yes || []), ...o.yes] };
        const info = rollInfo(sh, q);
        const extra = ([]).concat((_b = o.adv) !== null && _b !== void 0 ? _b : []);
        const advAny = (info.why.adv.length > 0 && info.why.noadv.length === 0) || extra.some((x) => x > 0);
        const disAny = !info.nodis && (info.why.dis.length > 0 || extra.some((x) => x < 0));
        const adv = advAny && disAny ? 0 : advAny ? 1 : disAny ? -1 : 0;
        const mod = (_c = o.mod) !== null && _c !== void 0 ? _c : info.mod;
        const kind = (_d = o.kind) !== null && _d !== void 0 ? _d : q.kind;
        let e;
        if (info.fail || o.fail) {
            e = { kind, dice: [], mod, total: 0, fail: true, of: o.of, tags: o.tags };
            if (o.dc !== undefined) {
                e.dc = o.dc;
                e.ok = false;
            }
        }
        else {
            const own = info.fate ? (this.st.act || []).find((a) => { var _a; return a.id === 'portent-self' && ((_a = a.opts) === null || _a === void 0 ? void 0 : _a.v) !== undefined; }) : undefined;
            const set = info.fate && !own ? (this.st.act || []).map((a) => { var _a, _b; return (_b = (_a = actRec(this.rules, a)) === null || _a === void 0 ? void 0 : _a.eff) === null || _b === void 0 ? void 0 : _b.d20; }).find((v) => v !== undefined) : undefined;
            const fate = own ? own.opts.v : set !== null && set !== void 0 ? set : info.fixed;
            const r = fate !== undefined ? { dice: [fate] } : rollD20({ adv, min: info.min, reroll1: !!info.reroll1 }, this.src);
            if (info.third && adv > 0 && fate === undefined)
                r.dice.push(rollDie(20, this.src));
            const plus = this.plusDice(info.dice);
            const add = plus.reduce((s, x) => s + (x.neg ? -x.v : x.v), 0);
            e = { kind, dice: r.dice.map((v, i) => ({ d: 20, v, ...(i === r.re ? { was: 1, by: info.reroll1 } : {}) })), mod: mod + add, adv: fate !== undefined ? 0 : adv, min: info.min || undefined, ...(info.low ? { low: info.low } : {}), crit20: info.crit, of: o.of, tags: o.tags, dc: o.dc };
            e.parts = partsOf(sh, q, info, o, mod);
            const why = whyOf(info, o);
            if (why)
                e.why = why;
            if (fate !== undefined)
                e.fate = own ? true : 'set';
            if (plus.length)
                e.plus = plus;
            if (info.third && fate === undefined)
                e.third = true;
            if (info.luck && fate === undefined) {
                e.dice.push({ d: 20, v: rollDie(20, this.src) });
                e.adv = 1;
                e.luck = true;
            }
            d20Total(e);
        }
        const ab = (_e = q.ab) !== null && _e !== void 0 ? _e : (q.kind === 'skill' ? (_f = D.SKILLS[q.skill || '']) === null || _f === void 0 ? void 0 : _f.ab : (_g = q.attack) === null || _g === void 0 ? void 0 : _g.ab);
        if (ab)
            e.ab = ab;
        if (q.skill)
            e.skill = q.skill;
        if (q.tool)
            e.tool = q.tool;
        const back = this.endOnRoll(info, !!(info.fail || o.fail)).filter((id) => { var _a, _b; return (_b = (_a = this.rules.acts.get(id)) === null || _a === void 0 ? void 0 : _a.a) === null || _b === void 0 ? void 0 : _b.ifOk; });
        if (back.length)
            e.back = back.map((id) => ({ res: id, n: 1, by: id }));
        return this.logRoll(e);
    }
    plusDice(list) {
        var _a, _b, _c;
        const out = [];
        for (const x of list || []) {
            const f = String(this.subst()(x.f)).trim();
            const minus = f.startsWith('-');
            const plan = toDice(minus ? f.slice(1) : f, this.vars({}));
            if (plan.floor !== undefined)
                throw new FormulaError('«не меньше N» бывает только у отдельного броска, не у прибавки к к20');
            for (const { n, d } of plan.dice) {
                const neg = minus !== n < 0;
                for (let i = 0; i < Math.abs(n); i++)
                    out.push({ d, v: rollDie(d, this.src), n: ((_a = x.src) === null || _a === void 0 ? void 0 : _a.n) || ((_b = x.src) === null || _b === void 0 ? void 0 : _b.id) || '', of: ((_c = x.src) === null || _c === void 0 ? void 0 : _c.id) || '', ...(neg ? { neg: true } : {}) });
            }
        }
        return out;
    }
    endOnRoll(info, failed) {
        var _a;
        const st = this.st;
        const keys = new Set();
        if (info) {
            for (const k of info.keys)
                keys.add(`adv.${k}`).add(`dis.${k}`).add(`noadv.${k}`).add(`nodis.${k}`).add(`roll.min.${k}`).add(`luck.${k}`).add(`fate.${k}`);
            for (const k of info.plus || [])
                keys.add(k);
        }
        const gone = (st.act || []).filter((a) => {
            var _a, _b, _c, _d;
            const rec = actRec(this.rules, a);
            if (((_a = rec === null || rec === void 0 ? void 0 : rec.eff) === null || _a === void 0 ? void 0 : _a.spend) && !a.go)
                return false;
            if (a.left !== 'roll' && !((_b = rec === null || rec === void 0 ? void 0 : rec.eff) === null || _b === void 0 ? void 0 : _b.once))
                return false;
            if (!info)
                return a.left === 'roll';
            if (failed && ((_c = rec === null || rec === void 0 ? void 0 : rec.eff) === null || _c === void 0 ? void 0 : _c.once))
                return false;
            const mods = ((_d = rec === null || rec === void 0 ? void 0 : rec.eff) === null || _d === void 0 ? void 0 : _d.mods) || [];
            if (!mods.length)
                return a.left === 'roll';
            return mods.some((m) => typeof m.k === 'string' && keys.has(m.k));
        });
        if (info && (st.act || []).some((a) => a.go)) {
            st.act = st.act.map((a) => {
                var _a, _b;
                if (!a.go || ((_b = (_a = actRec(this.rules, a)) === null || _a === void 0 ? void 0 : _a.eff) === null || _b === void 0 ? void 0 : _b.once))
                    return a;
                const { go, ...rest } = a;
                return rest;
            });
            this.dirty();
        }
        for (const a of gone) {
            if (a.conc && ((_a = st.conc) === null || _a === void 0 ? void 0 : _a.id) === a.id)
                breakConc(this, 'used');
            else
                endAct(this, a);
        }
        return gone.map((a) => a.id);
    }
    dice(f, o) {
        var _a, _b, _c, _d, _e, _f;
        if ((_a = o.more) === null || _a === void 0 ? void 0 : _a.mix)
            f = String(f).replaceAll('(n)d(die)', String(o.more.mix));
        const plan = toDice(this.subst()(f), this.vars(o.owner, o.more));
        let dice = plan.dice.filter((q) => q.n);
        if (o.crit) {
            dice = dice.map((q) => ({ n: q.n * 2, d: q.d }));
            if (o.critDice && dice.length)
                dice.push({ n: o.critDice, d: dice[0].d });
        }
        const out = [];
        let total = plan.k + (o.plus || 0);
        if (o.kind === 'dmg' && !(o.of && ((_d = (_c = (_b = this.rules.acts.get(o.of)) === null || _b === void 0 ? void 0 : _b.a) === null || _c === void 0 ? void 0 : _c.tgt) === null || _d === void 0 ? void 0 : _d.self) === 'only')) {
            this.harm = true;
            if (!o.me)
                this.dealt = true;
        }
        for (const { n, d } of dice) {
            const sign = n < 0 ? -1 : 1;
            for (let i = 0; i < Math.abs(n); i++) {
                let v = o.max ? d : rollDie(d, this.src);
                const x = { d, v };
                if (o.reroll && v <= o.reroll && !o.max) {
                    x.was = v;
                    v = rollDie(d, this.src);
                    x.v = v;
                }
                out.push(x);
                if (o.adv && d === 20 && out.length === 1) {
                    const two = rollDie(20, this.src);
                    out.push({ d, v: two });
                    v = Math.max(v, two);
                }
                total += sign * (o.min && v < o.min ? o.min : v);
            }
        }
        const e = { kind: o.kind, dice: out, mod: plan.k + (o.plus || 0), total: Math.max((_e = plan.floor) !== null && _e !== void 0 ? _e : 0, total), of: o.of, tags: o.tags, crit: o.crit || undefined, min: o.min };
        if (o.max)
            e.max = true;
        if (o.extra)
            e.extra = true;
        if (o.adv && out.length > 1 && out[0].d === 20)
            e.adv = 1;
        if (o.whom)
            e.whom = o.whom;
        if (o.wave)
            e.wave = o.wave;
        const fromF = o.parts ? [] : [...String(f).matchAll(/\+\s*(spell\.mod|mod\.(str|dex|con|int|wis|cha)|clvl|lvl|pb)\b(?!\s*[*/.])/g)].map((m) => {
            var _a, _b;
            const v = Number(this.vars(o.owner, o.more)(m[1])) || 0;
            const WORD = { 'spell.mod': 'модификатор заклинательной характеристики', lvl: 'уровень героя', clvl: ((_a = o.owner) === null || _a === void 0 ? void 0 : _a.cls) ? `уровень в классе «${((_b = this.rules.classes.get(o.owner.cls)) === null || _b === void 0 ? void 0 : _b.n) || o.owner.cls}»` : 'уровень героя', pb: 'бонус мастерства' };
            return { n: (WORD)[m[1]] || `модификатор ${AB_GEN[m[2]]}`, v };
        });
        if (!o.parts && /\bhit\.mod\b/.test(String(f)) && ((_f = this.hit) === null || _f === void 0 ? void 0 : _f.mod) && this.hit.ab)
            fromF.push({ n: `модификатор ${AB_GEN[this.hit.ab]}`, v: this.hit.mod });
        const given = o.parts || fromF;
        if (e.mod && given.length) {
            const named = given.filter((x) => x.v);
            const rest = e.mod - named.reduce((s, x) => s + x.v, 0);
            e.parts = rest ? [...named, { n: o.partsRest || (o.kind === 'dmg' ? 'другие прибавки к урону' : o.kind === 'heal' ? 'другие прибавки к лечению' : 'другие прибавки'), v: rest }] : named;
        }
        return this.logRoll(e);
    }
    get fight() {
        return !!this.st.turn;
    }
    shutNo(shut, what) {
        var _a, _b, _c, _d;
        const a = (this.st.act || []).find((x) => [x.id, x.gift, x.spell].includes(shut.id)), left = String((_a = a === null || a === void 0 ? void 0 : a.left) !== null && _a !== void 0 ? _a : '');
        if (!/turn-end$|^\d+ round$/.test(left))
            this.no('incapacitated', `Сейчас нельзя ${what}: «${shut.n}». Закончите это в «Действует сейчас»`, { go: 'act.end' });
        const t = this.st.turn, now = left === 'turn-end' || (left === 'next-turn-end' && ((_b = t === null || t === void 0 ? void 0 : t.round) !== null && _b !== void 0 ? _b : 0) > ((_d = (_c = a.opts) === null || _c === void 0 ? void 0 : _c.r) !== null && _d !== void 0 ? _d : -1));
        const till = !t ? 'Это пройдёт само' : now ? 'Это пройдёт в конце вашего хода' : left === 'next-turn-end' ? 'Это пройдёт в конце вашего следующего хода' : 'Это пройдёт само';
        return this.no('incapacitated', `Сейчас нельзя ${what}: «${shut.n}». ${till}${(t === null || t === void 0 ? void 0 : t.me) ? '. Закончите ход' : ''}`, (t === null || t === void 0 ? void 0 : t.me) ? { go: 'turn.end' } : {});
    }
    spend(time, o = {}) {
        var _a;
        this.early = null;
        const lies = !!o.zero && time === 'reaction' && (this.st.cond || []).some((x) => x.id === 'unconscious' && x.src === 'zero')
            && !(this.st.cond || []).some((x) => { var _a, _b; return x.src !== 'zero' && ((_b = (_a = this.rules.conditions.get(x.id)) === null || _a === void 0 ? void 0 : _a.implies) === null || _b === void 0 ? void 0 : _b.includes('incapacitated')); });
        if (!this.fight) {
            if ((time === 'action' || time === 'bonus' || time === 'reaction') && !lies) {
                const sh = this.sheet();
                const shut = actWhy(sh, time === 'reaction' ? 'reaction' : 'action');
                if (shut && !o.quit)
                    this.shutNo(shut, time === 'reaction' ? 'реагировать' : 'действовать');
                if (!shut && (time === 'reaction' ? sh.no.reaction : sh.no.action))
                    this.no('incapacitated', `Сейчас нельзя ${time === 'reaction' ? 'реагировать' : 'действовать'}: ${condWhy(sh)}. Снимите состояние, когда оно закончится`, { go: 'cond' });
            }
            if (time === 'action')
                this.deed = true;
            return;
        }
        const t = this.st.turn;
        const u = (t.used = t.used || {});
        const sh = this.sheet();
        if (time === 'free' || time === 'auto' || time === 'special')
            return;
        if (t.surp && this.rules.play.surprise === 'skip-turn' && (time === 'action' || time === 'bonus' || time === 'reaction')) {
            this.no('surprised', t.me ? 'Героя застигли врасплох: в этот ход ни действий, ни передвижения. Закончите ход' : 'Героя застигли врасплох: реакции нет до конца его первого хода', { go: 'turn.end' });
        }
        if (time === 'action' || time === 'bonus') {
            const shut = sh.no.action && !o.quit ? actWhy(sh, 'action') : null;
            if (shut)
                this.shutNo(shut, 'действовать');
            if (sh.no.action && !(o.quit && actWhy(sh, 'action')))
                this.no('incapacitated', `Сейчас нельзя действовать: ${condWhy(sh)}. Снимите состояние, когда оно закончится`, { go: 'cond' });
            if (!t.me)
                this.no('not-my-turn', 'Сейчас ход другого. Нажмите «Мой ход», когда очередь дойдёт до вас', { go: 'turn.start' });
        }
        else if (time === 'reaction') {
            const shut = sh.no.reaction ? actWhy(sh, 'reaction') : null;
            if (shut)
                this.shutNo(shut, 'реагировать');
            if (sh.no.reaction && !lies)
                this.no('incapacitated', `Сейчас нельзя реагировать: ${condWhy(sh)}`, { go: 'cond' });
        }
        else {
            this.no('long', `Это занимает ${timeText(time)}: в бою не успеть. Закончите бой, потом используйте`, { go: 'fight.end' });
        }
        if (o.spell && t.me && this.rules.play.spellsPerTurn === 'bonus-cantrip') {
            const was = u.spells || [];
            const cantripAction = o.spell.time === 'action' && o.spell.lvl === 0;
            if (o.spell.time === 'bonus' && was.some((p) => !(p.time === 'action' && p.lvl === 0))) {
                this.no('bonus-spell', 'В этот ход уже наложено заклинание: бонусным действием теперь нельзя. Его можно в следующий ход', { go: 'turn.end' });
            }
            if (was.some((p) => p.time === 'bonus') && !cantripAction) {
                this.no('bonus-spell', 'Бонусным действием уже наложено заклинание: в этот ход можно ещё только заговор действием', { go: 'turn.end' });
            }
        }
        if (((_a = o.spell) === null || _a === void 0 ? void 0 : _a.slot) && t.me && this.rules.play.spellsPerTurn === 'one-slot' && (u.spells || []).some((p) => p.slot)) {
            this.no('one-slot', 'В этот ход ячейка на заклинание уже потрачена, вторую можно в следующий ход. Заговоры и заклинания без ячейки можно и сейчас', { go: 'turn.end' });
        }
        if (time === 'action') {
            if ((u.action || 0) >= 1 + (u.extra || 0)) {
                const more = u.surged ? null : sh.acts.find((a) => { var _a, _b, _c; return ((_b = (_a = this.rules.acts.get(a.id)) === null || _a === void 0 ? void 0 : _a.a) === null || _b === void 0 ? void 0 : _b.hook) === 'action-surge' && a.ok !== false && (!a.res || ((_c = sh.res[a.res]) === null || _c === void 0 ? void 0 : _c.left) > 0); });
                if (more)
                    this.no('no-action', `Действие в этом ходу уже потрачено. «${more.n}» даст ещё одно`, { go: `act:${more.id}` });
                this.no('no-action', 'Действие в этом ходу уже потрачено. Закончите ход', { go: 'turn.end' });
            }
            u.action = (u.action || 0) + 1;
        }
        else if (time === 'bonus') {
            if (u.bonus)
                this.no('no-bonus', 'Бонусное действие в этом ходу уже потрачено. Закончите ход', { go: 'turn.end' });
            u.bonus = 1;
        }
        else if (time === 'reaction') {
            if (u.reaction)
                this.no('no-reaction', 'Реакция уже потрачена. Она вернётся в начале вашего хода', { go: 'turn.start' });
            u.reaction = 1;
        }
        if (o.spell && t.me)
            u.spells = [...(u.spells || []), { ...(o.spell.id ? { id: o.spell.id } : {}), time: o.spell.time, lvl: o.spell.lvl, ...(o.spell.cls ? { cls: o.spell.cls } : {}), ...(o.spell.slot && this.rules.play.spellsPerTurn === 'one-slot' ? { slot: true } : {}) }];
        if (time === 'action' || time === 'reaction')
            this.acted = true;
        if (time === 'action' || time === 'reaction' || time === 'bonus')
            this.actedAny = true;
        if (time === 'action')
            this.deed = true;
        this.emit('cost', { what: time });
    }
}
const AB_GEN = { str: 'Силы', dex: 'Ловкости', con: 'Телосложения', int: 'Интеллекта', wis: 'Мудрости', cha: 'Харизмы' };
function partsOf(sh, q, info, o, mod) {
    if (o.mod !== undefined && o.mod !== info.mod)
        return mod ? [{ n: 'бонус в облике зверя', v: mod }] : [];
    const add = (o.add || []).filter((x) => x.v);
    const own = modParts(sh, q, { ...info, mod: mod - add.reduce((s, x) => s + x.v, 0) });
    return [...own, ...add];
}
function whyOf(info, o) {
    const names = (l) => [...new Set(l.map((x) => { var _a; return (_a = x.src) === null || _a === void 0 ? void 0 : _a.n; }).filter(Boolean))];
    const adv = names(info.why.adv);
    const dis = names(info.why.dis);
    const no = names(info.why.noadv);
    for (const w of o.advBy || []) {
        if (!(w === null || w === void 0 ? void 0 : w.n))
            continue;
        const l = w.d > 0 ? adv : dis;
        if (!l.includes(w.n))
            l.push(w.n);
    }
    const out = {};
    if (adv.length)
        out.adv = adv;
    if (dis.length && !info.nodis)
        out.dis = dis;
    if (no.length)
        out.no = no;
    return Object.keys(out).length ? out : undefined;
}
export const onOne = (e) => !(e === null || e === void 0 ? void 0 : e.sum) && (e === null || e === void 0 ? void 0 : e.nat) === 1;
export const onEdge = (e) => ['attack', 'save', 'conc', 'death'].includes(e === null || e === void 0 ? void 0 : e.kind) && (e.nat === 1 || e.nat === 20);
export function d20Total(e) {
    var _a;
    const vals = e.dice.map((x) => x.v);
    const taken = e.luck && Number.isInteger(e.take) && e.take >= 0 && e.take < vals.length;
    if (!taken)
        delete e.take;
    const pick = taken ? vals[e.take] : e.adv > 0 ? Math.max(...vals) : e.adv < 0 ? Math.min(...vals) : vals[0];
    const at = taken ? e.take : vals.indexOf(pick);
    e.dice.forEach((x, i) => {
        if (i === at)
            delete x.off;
        else
            x.off = true;
    });
    e.nat = pick;
    const kept = e.min && pick < e.min ? e.min : pick;
    e.total = Math.max(kept + e.mod, (_a = e.low) !== null && _a !== void 0 ? _a : -Infinity);
    e.crit = e.crit20 !== undefined && pick >= e.crit20 ? true : undefined;
    e.fumble = pick === 1 ? true : undefined;
    if (e.dc !== undefined)
        e.ok = e.total >= e.dc;
}
function actWhy(sh, what) {
    var _a, _b;
    if (sh.cond.includes('incapacitated'))
        return null;
    return (_b = (_a = sh.changes.get(`no.${what}`, {}, sh.hpOk).find((e) => { var _a, _b; return ((_a = e.src) === null || _a === void 0 ? void 0 : _a.kind) === 'act' || ((_b = e.src) === null || _b === void 0 ? void 0 : _b.kind) === 'spell'; })) === null || _a === void 0 ? void 0 : _a.src) !== null && _b !== void 0 ? _b : null;
}
export function condWhy(sh) {
    const names = sh.cond.filter((c) => STOPS.has(c)).map((c) => { var _a; return (_a = D.CONDITIONS[c]) === null || _a === void 0 ? void 0 : _a.toLowerCase(); });
    return names.length ? names.join(', ') : D.CONDITIONS.incapacitated.toLowerCase();
}
const STOPS = new Set(['paralyzed', 'petrified', 'stunned', 'unconscious']);
function timeText(t) {
    const m = /^(\d+) (min|h)$/.exec(t);
    if (!m)
        return t;
    return m[2] === 'h' ? `${m[1]} ч` : `${m[1]} мин`;
}
