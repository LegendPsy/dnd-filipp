// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: engine/core/summons.js
import * as D from '../format/dict.js';
import { average } from '../format/formula.js';
import { beings, kinId } from '../format/kin.js';
import { makeSubst, sumCtx, sumRes } from './mods.js';
import { d20Total, durSecs, durText } from './ctx.js';
import { rollD20 } from './dice.js';
import { foesOf, foeAdv, foeTags, hurtFoe } from './foes.js';
import { breakConc, endAct } from './life.js';
import { lateOf, chargeOf, chargeSay, strikeSay, strikeParts, nowAct } from './strike.js';
import { hardy, poolLeft, poolOf } from './being.js';
import { basicAct } from '../format/basic.js';
const TURN_DEFAULT = 'after-me';
const ORDER_DEFAULT = 'none';
const NO_ACT = ['incapacitated', 'paralyzed', 'petrified', 'stunned', 'unconscious'];
const ATK_DIS = ['blinded', 'frightened', 'poisoned', 'prone', 'restrained'];
function newUid(have) {
    let i = 1;
    while (have.includes(`s${i}`))
        i += 1;
    return `s${i}`;
}
export function substOf(c, s) {
    const picked = new Map(Object.entries(s.pick || {}).map(([k, v]) => [k, [String(v)]]));
    return makeSubst(c.rules, picked).sub;
}
function ownerOf(s) {
    return { kind: 'creature', id: s.id, cls: s.cls, ...(s.ab ? { ab: s.ab } : {}), slot: s.slot };
}
function dcOf(c, s, dc) {
    if (s.invest)
        return c.num('spell.dc', { ...ownerOf(s), cls: 'warlock' });
    return dc === undefined || dc === 'spell' ? c.num('spell.dc', ownerOf(s)) : numOf(c, s, dc);
}
function numOf(c, s, f) {
    var _a;
    if (typeof f === 'number')
        return f;
    return c.num(substOf(c, s)(f), ownerOf(s), { slot: (_a = s.slot) !== null && _a !== void 0 ? _a : 0 });
}
function everyOf(c, s, x) {
    const f = propsOf(x).every;
    return f === undefined ? 0 : numOf(c, s, f);
}
function find(c, uid) {
    const s = (c.st.sum || []).find((x) => x.uid === uid);
    if (!s)
        c.no('none', 'Такого призванного нет. Он уже ушёл');
    return s;
}
export function hasFeat(c, id) {
    return (c.sheet().feats || []).some((f) => f.id === id || f.from === id);
}
export function summonMeta(sum) {
    const out = {};
    for (const k of ['kind', 'group', 'pb', 'hpMin', 'atks', 'add', 'hitAdd', 'dmgT'])
        if (sum[k] !== undefined)
            out[k] = sum[k];
    return out;
}
export function propsOf(x) {
    const out = {};
    for (const t of (x === null || x === void 0 ? void 0 : x.traits) || [])
        if (t.prop)
            Object.assign(out, t.prop);
    return out;
}
const HARDY = 'hardy';
function ctrlFor(ctrl, slot) {
    if (typeof ctrl === 'string')
        return ctrl;
    let best;
    let at = -1;
    for (const [k, v] of Object.entries(ctrl || {}))
        if (slot >= Number(k) && Number(k) > at)
            [best, at] = [v, Number(k)];
    return best;
}
function ruled(c, via) {
    return (c.st.sum || []).filter((s) => s.via === via && s.ctrl !== undefined);
}
const SIZE_ORDER = Object.keys(D.SIZES);
export function looseRule(c, via) {
    var _a, _b, _c, _d, _e, _f;
    return (_c = (_b = (_a = c.rules.spells.get(via)) === null || _a === void 0 ? void 0 : _a.summon) === null || _b === void 0 ? void 0 : _b.loose) !== null && _c !== void 0 ? _c : (_f = (_e = (_d = c.rules.acts.get(via)) === null || _d === void 0 ? void 0 : _d.a) === null || _e === void 0 ? void 0 : _e.summon) === null || _f === void 0 ? void 0 : _f.loose;
}
export const isSwarm = (x) => x.sub === 'swarm';
function fromList(c, sum, cap) {
    const big = sum.from.size !== undefined ? SIZE_ORDER.indexOf(sum.from.size) : SIZE_ORDER.length;
    const types = ([]).concat(sum.from.type);
    return beings(c.rules, sum.from)
        .filter((x) => types.includes(x.type) && (sum.from.sub === undefined ? !isSwarm(x) : x.sub === sum.from.sub) && x.cr !== null && x.cr <= cap && SIZE_ORDER.indexOf(x.size) <= big)
        .map((x) => x.id);
}
const MOVES = ['fly', 'swim'];
function crWord(cr) {
    return cr === 0.125 ? '1/8' : cr === 0.25 ? '1/4' : cr === 0.5 ? '1/2' : String(cr);
}
export function summonPlan(c, sum, opts, owner, more, via) {
    var _a, _b, _c, _d;
    const rules = c.rules;
    if (sum.roll)
        return { creature: '', n: 0, roll: true };
    if (sum.die)
        return { creature: '', n: 1, die: true };
    if (sum.max !== undefined && via) {
        const here = (c.st.sum || []).filter((s) => s.via === via), max = c.num(sum.max, owner, more);
        if (here.length >= max) {
            const n = (_a = c.rules.creatures.get(here[0].id)) === null || _a === void 0 ? void 0 : _a.n;
            c.no('full', max > 1 ? `«${n}»: стоит уже ${here.length}, больше нельзя. Уберите одну из них действием` : `«${n}» уже стоит. Чтобы поставить другую, сначала уберите её действием`, { go: 'summon' });
        }
    }
    if (sum.renew !== undefined && via) {
        const mine = ruled(c, via);
        if (mine.length && opts.renew === undefined) {
            c.no('need', `Поднять новых или продлить власть над прежними (${mine.length})?`, { need: { field: 'renew', n: 'Продлить власть над прежними', from: [false, true] } });
        }
        if (opts.renew === true) {
            if (!mine.length)
                c.no('none', 'Продлевать некого: сейчас под вашей властью никого нет. Поднимите новых');
            return { creature: '', n: Math.max(0, Math.floor(c.num(sum.renew, owner, more))), renew: true };
        }
    }
    const rows = sum.by ? sum.by.filter((r) => { var _a, _b; return ((_a = r.min) !== null && _a !== void 0 ? _a : 0) <= ((_b = more.slot) !== null && _b !== void 0 ? _b : 0) && (r.on === undefined || c.num(r.on, owner, more) > 0); }) : null;
    let list = rows ? rows.flatMap((r) => ([]).concat(r.creature)) : sum.creature ? ([]).concat(sum.creature) : null;
    if (list)
        for (const m of sum.more || [])
            if (hasFeat(c, m.has))
                list = [...list, ...[].concat(m.creature)];
    let id = list && list.length === 1 ? list[0] : opts.creature;
    let from = [];
    if (list)
        from = list;
    else if (sum.from) {
        const cap = sum.from.cr !== undefined ? c.num(sum.from.cr, owner, more) : Math.max(...(sum.table || [{ cr: 30 }]).map((t) => t.cr));
        from = fromList(c, sum, cap);
    }
    const twin = (v) => twinIn(from, v);
    if (!id)
        c.no('need', 'Кого призвать?', { need: { field: 'creature', n: 'Существо', from } });
    id = (twin(id));
    if (!from.includes(id)) {
        const x = rules.creatures.get(id);
        if (!x)
            c.no('unknown', 'Такого существа нет в правилах');
        c.no('bad-creature', `«${x.n}» этим заклинанием не призвать. Выберите из списка`, { need: { field: 'creature', n: 'Существо', from } });
    }
    const x = rules.creatures.get(id);
    let n = sum.n !== undefined && sum.n !== 'roll' && sum.n !== 'n' ? c.num(sum.n, owner, more) : 1;
    if (rows) {
        const row = rows.find((r) => ([]).concat(r.creature).includes(id));
        n = Math.floor(c.num(row.n, owner, more));
        if (via === 'animate-dead' && hasFeat(c, 'undead-thralls'))
            n++;
        if (n < 1)
            c.no('bad-creature', `«${x.n}» этой ячейкой не призвать: нужна ячейка выше`);
    }
    if (sum.table) {
        const rows = sum.table.filter((t) => { var _a; return ((_a = x.cr) !== null && _a !== void 0 ? _a : 0) <= t.cr; });
        n = rows.length ? Math.max(...rows.map((t) => t.n)) : 0;
        if (!n)
            c.no('bad-creature', `«${x.n}» слишком сильный для этого призыва`);
    }
    if (sum.mul !== undefined)
        n *= c.num(sum.mul, owner, more);
    if (sum.less)
        n -= (c.st.sum || []).filter((s) => s.via === sum.less && !s.down).length ? 1 : 0;
    const each = [id];
    if (sum.each) {
        for (let i = 2; i <= n; i++) {
            const v = twin(opts[`creature${i}`]);
            if (v !== 'same' && !from.includes(v)) {
                c.no('need', `«${x.n}» и ещё ${n - i + 1}. ${i === 2 ? 'Кто второй' : i === 3 ? 'Кто третий' : 'Кто следующий'}?`, { need: { field: `creature${i}`, n: 'Существо', from: ['same', ...from], words: { same: `Такой же: ${x.n}`, ...Object.fromEntries(from.map((y) => { var _a, _b; return [y, (_b = (_a = rules.creatures.get(y)) === null || _a === void 0 ? void 0 : _a.n) !== null && _b !== void 0 ? _b : y]; })) } } });
            }
            each.push(v === 'same' ? id : v);
        }
    }
    const pick = {};
    for (const ch of x.choose || []) {
        const v = (_b = opts.pick) === null || _b === void 0 ? void 0 : _b[ch.id];
        const vals = ((_c = ch.from) === null || _c === void 0 ? void 0 : _c.opts) ? ch.from.opts.map((o) => o.id) : null;
        if (vals && !vals.includes(v))
            c.no('need', ch.n || 'Что выбрать?', { need: { field: `pick.${ch.id}`, n: ch.n || ch.id, from: vals } });
        if (!vals && (v === undefined || v === null)) {
            const sub = makeSubst(rules, new Map(Object.entries(pick).map(([k, w]) => [k, [w]]))).sub;
            const fromList = ((_d = ch.from) === null || _d === void 0 ? void 0 : _d.dmg) !== undefined ? sub(ch.from.dmg) : undefined;
            c.no('need', ch.n || 'Что выбрать?', { need: { field: `pick.${ch.id}`, n: ch.n || ch.id, from: Array.isArray(fromList) ? fromList : [] } });
        }
        pick[ch.id] = v;
    }
    const out = { creature: id, n };
    if (new Set(each).size > 1)
        (out).each = each;
    if (Object.keys(pick).length)
        out.pick = pick;
    if (sum.as && (sum.kind !== 'familiar' || x.type === 'beast')) {
        const v = sum.as.length === 1 ? sum.as[0] : opts.as;
        if (!sum.as.includes(v))
            c.no('need', 'Каким духом он будет?', { need: { field: 'as', n: 'Вид духа', from: sum.as } });
        if (v !== x.type)
            out.as = v;
    }
    if (sum.kind === 'familiar' && hasFeat(c, 'investment-of-the-chain-master')) {
        const from = MOVES.filter((k) => { var _a; return (((_a = x.speed) === null || _a === void 0 ? void 0 : _a[k]) || 0) < 40; });
        const v = from.length === 1 ? from[0] : opts.move;
        if (from.length) {
            if (!from.includes(v))
                c.no('need', 'Что получит фамильяр: полёт или плавание?', { need: { field: 'move', n: 'Скорость фамильяра', from, words: { fly: 'Полёт 40 футов', swim: 'Плавание 40 футов' } } });
            out.move = v;
        }
    }
    return out;
}
export function summonRoll(c, sum, via, owner, more, meta) {
    const e = c.dice(String(sum.roll), { kind: 'summon', of: via });
    const row = (sum.table || []).find((t) => e.total >= t.lo && e.total <= t.hi);
    if (!row)
        c.no('bad', 'Выпавшего числа нет в таблице заклинания');
    let n = row.n;
    if (sum.mul !== undefined)
        n *= c.num(sum.mul, owner, more);
    const got = { d: e.total, cr: row.cr, n };
    if (meta.slot)
        got.slot = meta.slot;
    if (meta.cls)
        got.cls = meta.cls;
    c.st.sumRoll = { ...(c.st.sumRoll || {}), [via]: got };
    c.out.ask = {
        n: `Выпало ${e.total}: придут ${n} с показателем опасности не выше ${crWord(row.cr)}. Кого призвать? (по книге выбирает мастер)`,
        need: { field: 'creature', n: 'Существо', from: fromList(c, sum, row.cr) },
        cmd: { t: 'summon.add', via },
    };
    c.dirty();
}
export function putSummons(c, o) {
    var _a, _b, _c, _d, _e, _f, _g, _h, _j, _k, _l;
    const x = c.rules.creatures.get(o.creature);
    if (!x)
        c.no('unknown', 'Такого существа нет в правилах');
    const st = c.st;
    const same = (c.st.sum || []).filter((s) => s.via === o.via);
    if (o.fresh && ((_a = o.max) !== null && _a !== void 0 ? _a : 1) > 1)
        for (const s of same.slice(0, Math.max(0, same.length + ((_b = o.n) !== null && _b !== void 0 ? _b : 1) - (o.max))))
            dropOne(c, s.uid, 'gone');
    else if (o.fresh)
        summonsGone(c, [o.via]);
    if (o.group)
        for (const s of [...(st.sum || [])])
            if (s.group === o.group)
                dropOne(c, s.uid, 'gone');
    for (const [via, s] of Object.entries(st.fallen || {}))
        if (via === o.via || (o.group && (s).group === o.group))
            forget(c, via);
    st.sum = st.sum || [];
    const proto = { id: x.id, via: o.via };
    if (o.slot)
        proto.slot = o.slot;
    if (o.cls)
        proto.cls = o.cls;
    else if (o.ab)
        proto.ab = o.ab;
    if (o.pick)
        proto.pick = o.pick;
    const turn = (_c = o.turn) !== null && _c !== void 0 ? _c : TURN_DEFAULT;
    const order = (_d = o.order) !== null && _d !== void 0 ? _d : ORDER_DEFAULT;
    if (turn !== TURN_DEFAULT)
        proto.turn = turn;
    if (order !== ORDER_DEFAULT)
        proto.order = order;
    if (o.opts)
        proto.opts = o.opts;
    for (const k of (['kind', 'group', 'as', 'pb', 'hpMin', 'atks', 'add', 'hitAdd', 'dmgT', 'ctrl', 'move']))
        if (o[k] !== undefined)
            proto[k] = o[k];
    if ((_e = looseRule(c, o.via)) === null || _e === void 0 ? void 0 : _e.start)
        proto.loose = true;
    if (o.kind === 'familiar') {
        if (hasFeat(c, 'pact-of-the-chain'))
            proto.chain = true;
        if (hasFeat(c, 'investment-of-the-chain-master'))
            proto.invest = true;
    }
    let hp = (_f = o.hp) !== null && _f !== void 0 ? _f : x.hpAvg;
    if (o.hp !== undefined)
        proto.hpMax = o.hp;
    if (hp === undefined) {
        try {
            hp = Math.floor(average(substOf(c, proto)(x.hp), c.vars(ownerOf(proto), { slot: (_g = proto.slot) !== null && _g !== void 0 ? _g : 0 })));
        }
        catch (_m) {
            hp = 1;
        }
    }
    if (proto.hpMin !== undefined)
        hp = Math.max(hp, numOf(c, proto, proto.hpMin));
    const more = summonBoost(c, x, o.via, o.as);
    const thp = Math.max((_h = o.thp) !== null && _h !== void 0 ? _h : 0, (_j = more.thp) !== null && _j !== void 0 ? _j : 0);
    if (more.hp) {
        hp += more.hp;
        proto.hpMax = hp;
    }
    if (more.dmgAdd)
        proto.dmgAdd = more.dmgAdd;
    const uids = [];
    for (let i = 0; i < ((_k = o.n) !== null && _k !== void 0 ? _k : 1); i++) {
        const uid = newUid(st.sum.map((s) => s.uid));
        const one = { uid, ...structuredClone(proto), hp: { cur: hp, temp: thp } };
        if (c.fight && ((_l = st.turn) === null || _l === void 0 ? void 0 : _l.me) && turnOf(one) === 'my-turn')
            Object.assign(one, { on: true, used: {} });
        st.sum.push(one);
        uids.push(uid);
        c.emit('summon.in', { uid, creature: x.id });
    }
    c.out.uids = uids;
    c.dirty();
    return uids;
}
function summonBoost(c, x, via, as) {
    var _a, _b, _c;
    const sp = c.rules.spells.get((_c = (_b = (_a = c.rules.acts.get(via)) === null || _a === void 0 ? void 0 : _a.a) === null || _b === void 0 ? void 0 : _b.spell) !== null && _c !== void 0 ? _c : via);
    const thp = (sp === null || sp === void 0 ? void 0 : sp.school) === 'conjuration' && hasFeat(c, 'durable-summons') ? { thp: 30 } : {};
    const one = summonHp(c, x, via, as);
    const sh = c.sheet();
    const plus = sh.changes.get('sum.hp', sumCtx(c.rules, via), sh.hpOk).reduce((s, e) => s + sh.valueOf(e), 0);
    return { ...one, hp: one.hp + plus, ...thp };
}
function summonHp(c, x, via, as) {
    var _a, _b, _c, _d, _e;
    const by = (_a = c.rules.acts.get(via)) === null || _a === void 0 ? void 0 : _a.a;
    const sp = c.rules.spells.get((_d = (_b = by === null || by === void 0 ? void 0 : by.spell) !== null && _b !== void 0 ? _b : (_c = by === null || by === void 0 ? void 0 : by.summon) === null || _c === void 0 ? void 0 : _c.like) !== null && _d !== void 0 ? _d : via);
    const type = as !== null && as !== void 0 ? as : x.type;
    if (sp && (type === 'beast' || type === 'fey') && hasFeat(c, 'mighty-summoner')) {
        const dice = [...String(x.hp).matchAll(/(\d+)d\d+/g)].reduce((s, m) => s + Number(m[1]), 0);
        return { hp: 2 * dice };
    }
    if ((sp === null || sp === void 0 ? void 0 : sp.school) === 'necromancy' && type === 'undead' && hasFeat(c, 'undead-thralls'))
        return { hp: (_e = c.sheet().levels.wizard) !== null && _e !== void 0 ? _e : 0, dmgAdd: 'pb' };
    return { hp: 0 };
}
export function summonCast(c, sum, plan, via, owner, more, meta) {
    var _a;
    if (plan.roll) {
        summonRoll(c, sum, via, owner, more, meta);
        return;
    }
    const slot = (_a = more.slot) !== null && _a !== void 0 ? _a : 0;
    if (plan.renew) {
        renewRule(c, via, plan.n, ctrlFor(sum.ctrl, slot));
        return;
    }
    const { each, ...one } = plan;
    if (each) {
        const kinds = ([...new Set(each)]);
        kinds.forEach((id, i) => { var _a; return summonCast(c, i ? { ...sum, keep: true } : sum, { ...one, creature: id, n: each.filter((y) => y === id).length, ...(one.as && ((_a = c.rules.creatures.get(id)) === null || _a === void 0 ? void 0 : _a.type) !== 'beast' ? { as: undefined } : {}) }, via, owner, more, meta); });
        return;
    }
    putSummons(c, {
        ...plan, ...summonMeta(sum), via, slot: meta.slot, cls: meta.cls, ab: meta.ab, turn: sum.turn, order: sum.order, fresh: !sum.keep, max: sum.max !== undefined ? c.num(sum.max, owner, more) : undefined,
        thp: sum.thp !== undefined ? c.num(sum.thp, owner, more) : undefined,
        hp: sum.hp !== undefined ? c.num(sum.hp, owner, more) : undefined,
        ctrl: sum.ctrl !== undefined ? ctrlFor(sum.ctrl, slot) : undefined,
    });
}
function renewRule(c, via, n, ctrl) {
    const mine = ruled(c, via).sort((a, b) => { var _a, _b; return ((_a = durSecs(a.ctrl)) !== null && _a !== void 0 ? _a : 0) - ((_b = durSecs(b.ctrl)) !== null && _b !== void 0 ? _b : 0); });
    const take = mine.slice(0, n);
    for (const s of take)
        s.ctrl = ctrl;
    c.out.renewed = take.map((s) => s.uid);
    if (mine.length > n)
        c.out.renewLeft = mine.slice(n).map((s) => s.uid);
    c.dirty();
}
export function summonAdd(c, cmd) {
    var _a, _b, _c, _d, _e, _f, _g, _h, _j, _k, _l;
    const sh = c.sheet();
    const rec = c.rules.spells.get(cmd.via);
    const act = sh.acts.find((a) => a.id === cmd.via);
    if (!rec && !act)
        c.no('none', 'Призвать можно только своим заклинанием или умением');
    const raw = (_a = rec === null || rec === void 0 ? void 0 : rec.summon) !== null && _a !== void 0 ? _a : (_c = (_b = c.rules.acts.get(cmd.via)) === null || _b === void 0 ? void 0 : _b.a) === null || _c === void 0 ? void 0 : _c.summon;
    if (!raw && !((rec === null || rec === void 0 ? void 0 : rec.tags) || []).includes('summon'))
        c.no('none', `«${(_d = rec === null || rec === void 0 ? void 0 : rec.n) !== null && _d !== void 0 ? _d : act === null || act === void 0 ? void 0 : act.n}» никого не призывает. Выберите заклинание или умение призыва`);
    if (raw === null || raw === void 0 ? void 0 : raw.roll) {
        rolledAdd(c, cmd, raw);
        return;
    }
    const x = c.rules.creatures.get(cmd.creature);
    if (!x)
        c.no('unknown', 'Такого существа нет в правилах');
    const pick = {};
    for (const ch of x.choose || []) {
        const v = (_e = cmd.pick) === null || _e === void 0 ? void 0 : _e[ch.id];
        if (v === undefined)
            c.no('need', ch.n || 'Что выбрать?', { need: { field: `pick.${ch.id}`, n: ch.n || ch.id, from: (_h = (_g = (_f = ch.from) === null || _f === void 0 ? void 0 : _f.opts) === null || _g === void 0 ? void 0 : _g.map((o) => o.id)) !== null && _h !== void 0 ? _h : [] } });
        pick[ch.id] = v;
    }
    putSummons(c, {
        creature: x.id, n: (_j = cmd.n) !== null && _j !== void 0 ? _j : 1, via: cmd.via, slot: (_k = cmd.slot) !== null && _k !== void 0 ? _k : rec === null || rec === void 0 ? void 0 : rec.lvl, cls: (_l = act === null || act === void 0 ? void 0 : act.src) === null || _l === void 0 ? void 0 : _l.cls,
        pick: Object.keys(pick).length ? pick : undefined, turn: raw === null || raw === void 0 ? void 0 : raw.turn, order: raw === null || raw === void 0 ? void 0 : raw.order, opts: cmd.opts, ...(raw ? summonMeta(raw) : {}),
    });
}
const twinIn = (from, v) => { var _a; return (from.includes(v) ? v : (_a = from.find((y) => kinId(y) === kinId(v))) !== null && _a !== void 0 ? _a : v); };
function rolledAdd(c, cmd, raw) {
    var _a;
    const got = (_a = c.st.sumRoll) === null || _a === void 0 ? void 0 : _a[cmd.via];
    if (!got)
        c.no('no-roll', 'Сначала наложите заклинание: кубик решит, сколько их придёт', { go: 'cast' });
    const from = fromList(c, raw, got.cr);
    const id = twinIn(from, cmd.creature);
    if (!id || !from.includes(id)) {
        c.no('need', `Выпало ${got.d}: нужен один вид с показателем опасности не выше ${crWord(got.cr)}`, { need: { field: 'creature', n: 'Существо', from } });
    }
    const rest = { ...c.st.sumRoll };
    delete rest[cmd.via];
    if (Object.keys(rest).length)
        c.st.sumRoll = rest;
    else
        delete c.st.sumRoll;
    putSummons(c, { creature: id, n: got.n, via: cmd.via, slot: got.slot, cls: got.cls, turn: raw.turn, order: raw.order, fresh: true, ...summonMeta(raw) });
}
export function summonEnd(c, cmd) {
    var _a, _b;
    const s = find(c, cmd.uid);
    if (cmd.act && c.fight) {
        if (!c.st.turn.me)
            c.no('not-my-turn', 'Это делают в свой ход. Нажмите «Мой ход»', { go: 'turn.start' });
        c.spend((_b = (_a = ruleOf(c, s)) === null || _a === void 0 ? void 0 : _a.out) !== null && _b !== void 0 ? _b : 'action');
    }
    const gone = cmd.all ? c.st.sum.filter((o) => o.via === s.via) : [s];
    for (const o of gone)
        dropOne(c, o.uid, 'gone');
}
const BODY = ['id', 'via', 'slot', 'cls', 'pick', 'turn', 'order', 'opts', 'hpMax', 'kind', 'group', 'as', 'pb', 'hpMin', 'atks', 'chain', 'invest', 'move', 'add', 'hitAdd', 'dmgAdd', 'dmgT'];
function fell(c, s) {
    if (!c.sheet().acts.some((a) => { var _a, _b; return ((_b = (_a = c.rules.acts.get(a.id)) === null || _a === void 0 ? void 0 : _a.a) === null || _b === void 0 ? void 0 : _b.revive) === s.via; }))
        return;
    c.st.fallen = { ...(c.st.fallen || {}), [s.via]: { ...Object.fromEntries(BODY.filter((k) => s[k] !== undefined).map((k) => [k, s[k]])), left: '1 h' } };
}
function forget(c, via) {
    var _a;
    if (!((_a = c.st.fallen) === null || _a === void 0 ? void 0 : _a[via]))
        return;
    const { [via]: _, ...rest } = c.st.fallen;
    if (Object.keys(rest).length)
        c.st.fallen = rest;
    else
        delete c.st.fallen;
    c.st.act = (c.st.act || []).filter((a) => { var _a, _b; return ((_b = (_a = c.rules.acts.get(a.id)) === null || _a === void 0 ? void 0 : _a.a) === null || _b === void 0 ? void 0 : _b.revive) !== via; });
    c.dirty();
}
export function reviveCheck(c, raw) {
    var _a, _b, _c, _d, _e;
    const via = raw.revive;
    const live = (c.st.sum || []).find((s) => s.via === via);
    if (live)
        c.no('alive', `«${(_a = c.rules.creatures.get(live.id)) === null || _a === void 0 ? void 0 : _a.n}» жив: оживлять некого`, { go: 'summon' });
    const s = (_b = c.st.fallen) === null || _b === void 0 ? void 0 : _b[via];
    if (!s)
        c.no('none', `Оживлять некого: оживить можно погибшего не больше часа назад. Новый появится кнопкой «${(_d = (_c = c.rules.acts.get(via)) === null || _c === void 0 ? void 0 : _c.a) === null || _d === void 0 ? void 0 : _d.n}»`);
    if ((c.st.act || []).some((a) => a.id === raw.id))
        c.no('already', `«${(_e = c.rules.creatures.get(s.id)) === null || _e === void 0 ? void 0 : _e.n}» уже оживает: встанет через минуту`);
}
export function revived(c, via) {
    var _a;
    const f = (_a = c.st.fallen) === null || _a === void 0 ? void 0 : _a[via];
    if (!f)
        return;
    const { left: _, ...body } = f;
    forget(c, via);
    const s = { uid: newUid((c.st.sum || []).map((x) => x.uid)), ...body, hp: { cur: 1, temp: 0 } };
    s.hp.cur = hpMaxOf(c, s);
    c.st.sum = [...(c.st.sum || []), s];
    c.emit('summon.in', { uid: s.uid, creature: s.id });
    c.out.uids = [s.uid];
    c.dirty();
}
function dropOne(c, uid, why) {
    var _a, _b, _c, _d, _e, _f, _g, _h, _j, _k;
    const st = c.st, was = (st.sum || []).find((s) => s.uid === uid);
    if (was)
        fell(c, was);
    st.sum = (st.sum || []).filter((s) => s.uid !== uid);
    if (!st.sum.length)
        delete st.sum;
    c.emit('summon.out', { uid, why });
    c.dirty();
    if (was && ((_c = (_b = (_a = c.rules.acts.get(was.via)) === null || _a === void 0 ? void 0 : _a.a) === null || _b === void 0 ? void 0 : _b.summon) === null || _c === void 0 ? void 0 : _c.hold) && !(st.sum || []).some((s) => s.via === was.via)) {
        const a = (st.act || []).find((x) => x.src === 'act' && x.id === was.via);
        if (a)
            endAct(c, a);
    }
    if (was && !was.free && (why === 'zero' || why === 'gone') && ((_d = st.conc) === null || _d === void 0 ? void 0 : _d.id) === was.via && st.conc.src !== 'other' && ((_e = c.rules.spells.get(was.via)) === null || _e === void 0 ? void 0 : _e.summon)
        && !((_f = st.sumRoll) === null || _f === void 0 ? void 0 : _f[was.via]) && !(st.sum || []).some((s) => s.via === was.via && !s.free))
        breakConc(c, 'gone');
    const here = new Set((st.sum || []).flatMap((s) => [s.id, s.via]));
    for (const a of [...(st.act || [])]) {
        const need = /(?:^|& )sum:([^ ]+)/.exec(String((_j = (_h = (_g = c.rules.acts.get(a.id)) === null || _g === void 0 ? void 0 : _g.a) === null || _h === void 0 ? void 0 : _h.if) !== null && _j !== void 0 ? _j : ''));
        const sp = a.src === 'spell' ? c.rules.spells.get(a.id) : undefined;
        if ((sp === null || sp === void 0 ? void 0 : sp.summon) && ((_k = sp.eff) === null || _k === void 0 ? void 0 : _k.dur) === 'special' && !here.has(a.id) && st.act.includes(a)) {
            endAct(c, a);
            continue;
        }
        if (a.src === 'act' && need && !need[1].split('|').some((v) => here.has(v)) && st.act.includes(a))
            endAct(c, a);
    }
}
const ruleOf = (c, s) => { var _a, _b, _c, _d; return (_b = (_a = c.rules.spells.get(s.via)) === null || _a === void 0 ? void 0 : _a.summon) !== null && _b !== void 0 ? _b : (_d = (_c = c.rules.acts.get(s.via)) === null || _c === void 0 ? void 0 : _c.a) === null || _d === void 0 ? void 0 : _d.summon; };
export function summonsAsleep(c) {
    var _a;
    for (const s of [...(c.st.sum || [])])
        if ((_a = ruleOf(c, s)) === null || _a === void 0 ? void 0 : _a.awake)
            dropOne(c, s.uid, 'gone');
}
export function summonsDead(c) {
    for (const s of [...(c.st.sum || [])]) {
        const r = ruleOf(c, s);
        if ((r === null || r === void 0 ? void 0 : r.awake) || (r === null || r === void 0 ? void 0 : r.mortal))
            dropOne(c, s.uid, 'gone');
    }
}
export function summonsGrown(c) {
    const R = c.rules.creatures;
    c.st.sum = (c.st.sum || []).map((s) => {
        var _a, _b, _c;
        const by = (((_a = ruleOf(c, s)) === null || _a === void 0 ? void 0 : _a.by) || []).filter((r) => r.on !== undefined && typeof r.creature === 'string');
        const now = by.find((r) => c.num(r.on, ownerOf(s), {}) > 0);
        if (!now || now.creature === s.id || !by.some((r) => r.creature === s.id))
            return s;
        const was = R.get(s.id).choose || [];
        const pick = {};
        for (const [i, ch] of (R.get(now.creature).choose || []).entries()) {
            const k = (_c = (_b = was[i]) === null || _b === void 0 ? void 0 : _b.from.opts.findIndex((o) => { var _a; return o.id === ((_a = s.pick) === null || _a === void 0 ? void 0 : _a[was[i].id]); })) !== null && _c !== void 0 ? _c : -1;
            pick[ch.id] = ch.from.opts[Math.max(0, k)].id;
        }
        const next = { ...s, id: now.creature, ...(s.pick ? { pick } : {}) };
        c.dirty();
        return { ...next, hp: { ...s.hp, cur: Math.min(s.hp.cur, hpMaxOf(c, next)) } };
    });
}
export function summonsRested(c) {
    summonsAsleep(c);
    for (const s of c.st.sum || []) {
        if (s.wild || s.loose || !s.hp)
            continue;
        const max = hpMaxOf(c, s);
        if (s.hp.cur >= max && !s.hp.temp)
            continue;
        s.hp = { ...s.hp, cur: Math.max(max, s.hp.cur), temp: 0 };
        c.dirty();
    }
}
export function summonsGone(c, ids, o = {}) {
    var _a;
    if (c.st.sumRoll) {
        for (const id of ids)
            delete c.st.sumRoll[id];
        if (!Object.keys(c.st.sumRoll).length)
            delete c.st.sumRoll;
    }
    const stayBy = {};
    for (const s of [...(c.st.sum || [])]) {
        if (s.free || s.ctrl !== undefined || s.wild || !ids.includes(s.via))
            continue;
        const rule = o.early ? looseRule(c, s.via) : undefined;
        if ((rule === null || rule === void 0 ? void 0 : rule.conc) && !s.loose) {
            s.loose = true;
            c.emit('summon.loose', { uid: s.uid, on: true });
        }
        if ((rule === null || rule === void 0 ? void 0 : rule.stay) && s.loose) {
            if (!(s.via in stayBy))
                stayBy[s.via] = stayTime(c, rule.stay, (_a = o.left) === null || _a === void 0 ? void 0 : _a[s.via], s.via);
            const left = stayBy[s.via];
            if (left) {
                s.free = true;
                s.left = left;
                c.dirty();
                continue;
            }
        }
        dropOne(c, s.uid, 'spell');
    }
}
function stayTime(c, stay, left, via) {
    if (stay === 'left')
        return durSecs(left) ? left : undefined;
    const m = /^(.+) (round|min|h)$/.exec(stay);
    if (!m)
        return undefined;
    const n = c.dice(m[1], { kind: 'summon', of: via }).total;
    return n > 0 ? `${n} ${m[2]}` : undefined;
}
export function summonsTick(c, secs) {
    var _a;
    for (const [via, s] of Object.entries(c.st.fallen || {})) {
        const left = (_a = durSecs((s).left)) !== null && _a !== void 0 ? _a : 0;
        if (left - secs > 0)
            c.st.fallen[via] = { ...(s), left: durText(left - secs) };
        else
            forget(c, via);
    }
    for (const s of [...(c.st.sum || [])]) {
        if (s.ctrl !== undefined) {
            const left = durSecs(s.ctrl);
            if (left !== null && left - secs > 0)
                s.ctrl = durText(left - secs);
            else {
                delete s.ctrl;
                s.wild = true;
                s.loose = true;
                for (const k of ['ord', 'go', 'lim'])
                    delete s[k];
                c.emit('summon.loose', { uid: s.uid, on: true });
            }
            c.dirty();
            continue;
        }
        if (!s.free)
            continue;
        const left = durSecs(s.left);
        if (left === null)
            continue;
        if (left - secs > 0)
            s.left = durText(left - secs);
        else
            dropOne(c, s.uid, 'time');
    }
}
export function summonLoose(c, cmd) {
    const s = find(c, cmd.uid);
    const rule = looseRule(c, s.via);
    if (!rule)
        c.no('no-loose', 'Этот призванный всегда слушается вас');
    if (rule.start)
        c.no('always', 'Он враждебен всем с самого призыва');
    if (cmd.name !== undefined) {
        if (!rule.save)
            c.no('no-loose', 'Истинное имя этому призванному не помеха');
        if (cmd.name)
            s.named = true;
        else
            delete s.named;
        c.dirty();
        return;
    }
    for (const o of c.st.sum) {
        if (o.via !== s.via || o.free)
            continue;
        if (cmd.off)
            delete o.loose;
        else
            o.loose = true;
        delete o.ord;
        delete o.go;
    }
    c.emit('summon.loose', { uid: s.uid, on: !cmd.off });
    c.dirty();
}
function looseSave(c, s) {
    var _a, _b, _c, _d;
    const rule = looseRule(c, s.via);
    if (!(rule === null || rule === void 0 ? void 0 : rule.save) || s.loose || s.free)
        return;
    const x = c.rules.creatures.get(s.id);
    const ab = rule.save;
    const mod = (_b = (_a = x.saves) === null || _a === void 0 ? void 0 : _a[ab]) !== null && _b !== void 0 ? _b : Math.floor((((_d = (_c = x.ab) === null || _c === void 0 ? void 0 : _c[ab]) !== null && _d !== void 0 ? _d : 10) - 10) / 2);
    const adv = s.named ? -1 : 0;
    const r = rollD20({ adv }, c.src);
    const e = { kind: 'save', ab, dice: r.dice.map((v) => ({ d: 20, v })), mod, adv, of: s.id, tags: [s.uid, 'loose'], sum: s.uid, dc: numOf(c, s, 'spell.dc') };
    d20Total(e);
    c.logRoll(e);
    c.out.looseSave = { uid: s.uid, roll: e.id, ok: e.ok };
    if (e.ok) {
        s.loose = true;
        c.emit('summon.loose', { uid: s.uid, on: true });
    }
}
function dmgList(c, s, v) {
    if (v === undefined)
        return [];
    const out = substOf(c, s)(v);
    return Array.isArray(out) ? out : out ? [out] : [];
}
const resGiven = (c, s, x) => [...dmgList(c, s, x.res), ...sumRes(c.sheet().changes, c.rules, s.via, c.sheet().hpOk)];
const WEAPON_DMG = ['blunt', 'pierce', 'slash'];
export function summonHurt(c, cmd) {
    var _a, _b, _c;
    const s = find(c, cmd.uid);
    const x = c.rules.creatures.get(s.id);
    if (x.noHarm)
        c.no('no-harm', `«${x.n}» нельзя ранить: это создание заклинания`);
    if (cmd.n < 0)
        c.no('bad', 'Урон — число не меньше 0');
    const p = propsOf(x);
    let n = cmd.n;
    if (p.absorb && cmd.type === p.absorb.t) {
        c.emit('summon.hp', { uid: s.uid, n: 0, cur: s.hp.cur, res: 'imm' });
        c.out.taken = 0;
        c.out.absorb = healSum(c, s, p.absorb.half ? Math.floor(n / 2) : n);
        c.dirty();
        return;
    }
    let res;
    const stone = (s.cond || []).includes('petrified');
    if (!cmd.type && stone) {
        n = Math.floor(n / 2);
        res = 'res';
    }
    if (cmd.type) {
        const nm = p.nm && (p.nm.t || WEAPON_DMG).includes(cmd.type) ? p.nm : null;
        if (nm && cmd.magic === undefined) {
            const but = nm.but === 'silver' ? ' или посеребрённым' : nm.but === 'adamantine' ? ' или адамантиновым' : '';
            c.no('need', `Удар был магическим${but} (волшебное оружие или заклинание)?`, { need: { field: 'magic', n: 'Магический удар', from: [true, false] } });
        }
        const nmOn = nm && cmd.magic === false;
        if (dmgList(c, s, x.imm).includes(cmd.type) || (nmOn && nm.imm)) {
            n = 0;
            res = 'imm';
        }
        else {
            if (stone || resGiven(c, s, x).includes(cmd.type) || (nmOn && !nm.imm)) {
                n = Math.floor(n / 2);
                res = 'res';
            }
            if (dmgList(c, s, x.vuln).includes(cmd.type)) {
                n *= 2;
                res = res ? undefined : 'vuln';
            }
        }
    }
    if (p.fort && n > 0 && s.hp.cur + (s.hp.temp || 0) <= n && cmd.type !== 'rad' && cmd.crit === undefined) {
        c.no('need', `Хиты «${x.n}» на нуле. Это было критическое попадание?`, { need: { field: 'crit', n: 'Критическое попадание', from: [false, true], words: { true: 'Да, крит', false: 'Нет' } } });
    }
    const t = Math.min(s.hp.temp || 0, n);
    s.hp.temp = (s.hp.temp || 0) - t;
    s.hp.cur = Math.max(0, s.hp.cur - (n - t));
    if (s.hp.cur <= 0 && n > 0 && p.fort && cmd.type !== 'rad' && !cmd.crit) {
        const e = sumSave(c, s, x, 'con', 5 + n, {});
        c.out.fort = { roll: e.id, ok: !!e.ok, dc: 5 + n };
        if (e.ok)
            s.hp.cur = 1;
    }
    if (s.hp.cur <= 0 && hardy(p, n, (_a = s.uses) === null || _a === void 0 ? void 0 : _a[HARDY])) {
        s.hp.cur = 1;
        s.uses = { ...(s.uses || {}), [HARDY]: 1 };
        c.out.hardy = true;
    }
    c.emit('summon.hp', { uid: s.uid, n: -n, cur: s.hp.cur, res });
    c.out.taken = n;
    if (p.heat && cmd.melee)
        c.out.heat = c.dice(String(p.heat.d), { kind: 'dmg', of: s.id, tags: [p.heat.t] }).id;
    c.dirty();
    if (n > 0 && s.hp.cur > 0 && ((_b = ruleOf(c, s)) === null || _b === void 0 ? void 0 : _b.frail)) {
        c.out.frail = true;
        dropOne(c, s.uid, 'zero');
        return;
    }
    if (s.hp.cur <= 0) {
        if (p.burst) {
            const b = { near: (_c = p.burst.near) !== null && _c !== void 0 ? _c : 5 };
            if (p.burst.save) {
                b.save = p.burst.save.ab;
                b.dc = dcOf(c, s, p.burst.save.dc);
                if (p.burst.save.half)
                    b.half = true;
            }
            if (p.burst.cond)
                b.cond = p.burst.cond;
            if (p.burst.dmg)
                b.rolls = p.burst.dmg.map((d) => { var _a; return c.dice(String(d.d), { kind: 'dmg', of: s.id, tags: [d.t], owner: ownerOf(s), more: { slot: (_a = s.slot) !== null && _a !== void 0 ? _a : 0 } }).id; });
            c.out.burst = b;
        }
        dropOne(c, s.uid, 'zero');
    }
}
function sumSave(c, s, x, ab, dc, o) {
    var _a, _b, _c, _d;
    const conds = s.cond || [];
    const auto = ['str', 'dex'].includes(ab) && conds.some((k) => ['paralyzed', 'stunned', 'unconscious', 'petrified'].includes(k));
    const base = ((_a = x.saves) === null || _a === void 0 ? void 0 : _a[ab]) !== undefined ? numOf(c, s, x.saves[ab]) : Math.floor((((_c = (_b = x.ab) === null || _b === void 0 ? void 0 : _b[ab]) !== null && _c !== void 0 ? _c : 10) - 10) / 2);
    const mod = base + (s.pb ? c.num('pb', ownerOf(s)) : 0) + everyOf(c, s, x);
    const adv = [(_d = o.adv) !== null && _d !== void 0 ? _d : 0];
    if (o.magic && propsOf(x).magicRes)
        adv.push(1);
    if (ab === 'dex' && conds.includes('restrained'))
        adv.push(-1);
    const up = adv.some((v) => v > 0);
    const down = adv.some((v) => v < 0);
    const how = up && down ? 0 : up ? 1 : down ? -1 : 0;
    const r = rollD20({ adv: how }, c.src);
    const e = { kind: 'save', dice: r.dice.map((v) => ({ d: 20, v })), mod, adv: how, of: s.id, tags: [s.uid, ab], sum: s.uid };
    if (dc !== undefined)
        e.dc = dc;
    d20Total(e);
    if (auto) {
        e.ok = false;
        e.fail = true;
    }
    c.logRoll(e);
    return e;
}
export function summonSave(c, cmd) {
    const s = find(c, cmd.uid);
    const x = c.rules.creatures.get(s.id);
    if (!D.ABILITIES.includes(cmd.ab))
        c.no('bad', 'Выберите характеристику: Сила, Ловкость, Телосложение, Интеллект, Мудрость или Харизма');
    const e = sumSave(c, s, x, cmd.ab, cmd.dc, { magic: !!cmd.magic, adv: cmd.adv });
    c.out.save = { roll: e.id, total: e.total, ...(e.ok !== undefined ? { ok: !!e.ok } : {}), ...(e.fail ? { auto: true } : {}), ...(e.adv ? { adv: e.adv } : {}) };
    c.dirty();
}
export function summonCheck(c, cmd) {
    var _a, _b, _c, _d, _e, _f, _g, _h, _j;
    const s = find(c, cmd.uid);
    const x = c.rules.creatures.get(s.id);
    if (x.noCheck)
        c.no('no-check', `«${x.n}» проверок не делает: только спасброски`);
    const skill = cmd.skill;
    if (skill !== undefined && !(skill in D.SKILLS))
        c.no('bad', 'Такого навыка нет');
    const ab = skill !== undefined ? D.SKILLS[skill].ab : cmd.ab;
    if (!D.ABILITIES.includes(ab))
        c.no('bad', 'Какая характеристика или навык?');
    const score = s.kind === 'steed' && ab === 'int' ? Math.max(6, (_b = (_a = x.ab) === null || _a === void 0 ? void 0 : _a.int) !== null && _b !== void 0 ? _b : 10) : (_d = (_c = x.ab) === null || _c === void 0 ? void 0 : _c[ab]) !== null && _d !== void 0 ? _d : 10;
    const base = Math.floor((score - 10) / 2);
    const mod = (skill !== undefined && ((_e = x.skills) === null || _e === void 0 ? void 0 : _e[skill]) !== undefined ? numOf(c, s, x.skills[skill]) + (s.pb ? c.num('pb', ownerOf(s)) : 0) : base) + everyOf(c, s, x);
    const adv = [(_f = cmd.adv) !== null && _f !== void 0 ? _f : 0];
    const why = [];
    for (const t of x.traits || []) {
        for (const m of t.mods || []) {
            if (m.k !== `adv.skill-${skill}`)
                continue;
            const want = ((_h = (_g = /^sense:(.+)$/.exec(m.if || '')) === null || _g === void 0 ? void 0 : _g[1]) === null || _h === void 0 ? void 0 : _h.split('|')) || [];
            if (cmd.sense && want.includes(cmd.sense)) {
                adv.push(1);
                why.push(t.n);
            }
        }
    }
    const conds = s.cond || [];
    if (conds.includes('poisoned') || conds.includes('frightened'))
        adv.push(-1);
    const lost = [['blinded', 'sight', 'зрение'], ['deafened', 'hear', 'слух']].filter(([k]) => conds.includes(k));
    let fail = '';
    if (lost.length && ['perception', 'investigation'].includes(skill !== null && skill !== void 0 ? skill : '')) {
        if (cmd.sense === undefined)
            c.no('need', `«${x.n}»: на что опирается эта проверка?`, { need: { field: 'sense', n: 'Каким чувством', from: [...lost.map(([, v]) => v), 'other'], words: { ...Object.fromEntries(lost.map(([, v, w]) => [v, `На ${w}`])), other: 'На другое' } } });
        fail = ((_j = lost.find(([, v]) => v === cmd.sense)) === null || _j === void 0 ? void 0 : _j[0]) || '';
    }
    const up = adv.some((v) => v > 0);
    const down = adv.some((v) => v < 0);
    const how = up && down ? 0 : up ? 1 : down ? -1 : 0;
    const r = rollD20({ adv: how }, c.src);
    const e = { kind: 'check', dice: r.dice.map((v) => ({ d: 20, v })), mod, adv: how, of: s.id, tags: [s.uid, skill !== null && skill !== void 0 ? skill : ab], sum: s.uid };
    if (cmd.dc !== undefined)
        e.dc = cmd.dc;
    d20Total(e);
    if (fail) {
        e.ok = false;
        e.fail = true;
    }
    c.logRoll(e);
    c.out.check = { roll: e.id, total: e.total, ...(fail ? { auto: fail } : {}), ...(e.ok !== undefined ? { ok: !!e.ok } : {}), ...(why.length ? { why } : {}) };
    c.dirty();
}
export function hpMaxOf(c, s) {
    var _a, _b;
    const x = c.rules.creatures.get(s.id);
    let max = (_a = s.hpMax) !== null && _a !== void 0 ? _a : x.hpAvg;
    if (max === undefined) {
        try {
            max = Math.floor(average(substOf(c, s)(x.hp), c.vars(ownerOf(s), { slot: (_b = s.slot) !== null && _b !== void 0 ? _b : 0 })));
        }
        catch (_c) {
            max = s.hp.cur;
        }
    }
    return (s.hpMin !== undefined ? Math.max(max, numOf(c, s, s.hpMin)) : max) + (s.plus || 0);
}
function healSum(c, s, n) {
    const before = s.hp.cur;
    s.hp.cur = Math.min(hpMaxOf(c, s), before + n);
    c.emit('summon.hp', { uid: s.uid, n: s.hp.cur - before, cur: s.hp.cur });
    return s.hp.cur - before;
}
export function summonHeal(c, cmd) {
    const s = find(c, cmd.uid);
    if (!(cmd.n >= 0))
        c.no('bad', 'Лечение — число не меньше 0');
    const x = c.rules.creatures.get(s.id);
    if (propsOf(x).noHeal)
        c.no('no-heal', `«${x.n}» хитов не восстанавливает: лечение на рой не действует`);
    c.out.healed = healSum(c, s, cmd.n);
    c.dirty();
}
export function summonCond(c, cmd) {
    const s = find(c, cmd.uid);
    const x = c.rules.creatures.get(s.id);
    const has = (s.cond || []).includes(cmd.id);
    if (cmd.off) {
        if (!has)
            c.no('none', 'Этого состояния у него нет');
        s.cond = s.cond.filter((k) => k !== cmd.id);
        if (!s.cond.length)
            delete s.cond;
    }
    else {
        if ((x.cimm || []).includes(cmd.id))
            c.no('immune', `«${x.n}» не может быть: ${D.CONDITIONS[cmd.id].toLowerCase()}. Состояние не действует`);
        if (has)
            c.no('already', 'Это состояние уже есть');
        s.cond = [...(s.cond || []), cmd.id];
    }
    c.emit('summon.cond', { uid: s.uid, id: cmd.id, on: !cmd.off });
    c.dirty();
}
const turnOf = (s) => { var _a; return (s.ride ? 'my-turn' : (_a = s.turn) !== null && _a !== void 0 ? _a : TURN_DEFAULT); };
const orderOf = (s) => { var _a; return (s.ride ? 'none' : (_a = s.order) !== null && _a !== void 0 ? _a : ORDER_DEFAULT); };
function startOwnTurn(c, s) {
    s.on = true;
    s.used = {};
    if (orderOf(s) !== 'none') {
        if (s.ord)
            s.go = true;
        else
            delete s.go;
        delete s.ord;
    }
    const x = c.rules.creatures.get(s.id);
    if (x.legendary)
        delete s.pool;
    for (const id of [...(s.rc || [])]) {
        const a = actOf(x, id);
        const e = c.dice('1d6', { kind: 'recharge', of: id });
        if (a && e.total >= a.recharge)
            s.rc = s.rc.filter((k) => k !== id);
    }
    if (s.rc && !s.rc.length)
        delete s.rc;
}
function endOwnTurn(c, s) {
    var _a;
    looseSave(c, s);
    delete s.on;
    if ((_a = s.used) === null || _a === void 0 ? void 0 : _a.reaction)
        s.used = { reaction: 1 };
    else
        delete s.used;
    if (turnOf(s) !== 'my-turn')
        delete s.go;
    if (s.atkOk === 'turn')
        delete s.atkOk;
}
export function summonsOnTurn(c, phase) {
    var _a;
    for (const s of c.st.sum || []) {
        const t = turnOf(s);
        if (phase === 'fight' || phase === 'over') {
            for (const k of ['on', 'met', 'used', 'ord', 'go', 'lim', 'atkOk'])
                delete s[k];
            continue;
        }
        if (s.away)
            continue;
        if (phase === 'start') {
            if (t === 'my-turn') {
                startOwnTurn(c, s);
                delete s.go;
            }
            else if (s.on)
                endOwnTurn(c, s);
            else if (t === 'own-init' && s.met)
                looseSave(c, s);
            delete s.met;
            delete s.ord;
            if (t !== 'my-turn')
                delete s.go;
        }
        else {
            if (t === 'my-turn' && s.on)
                endOwnTurn(c, s);
            if (t === 'own-init' && s.on)
                endOwnTurn(c, s);
            if (t === 'own-init' && !s.loose && ((_a = looseRule(c, s.via)) === null || _a === void 0 ? void 0 : _a.save))
                s.met = true;
            if (t === 'after-me')
                startOwnTurn(c, s);
            if (s.atkOk === 'react')
                delete s.atkOk;
        }
        if (!s.go && !s.ord)
            delete s.lim;
    }
    c.dirty();
}
export function summonTurn(c, cmd) {
    const s = find(c, cmd.uid);
    if (!c.fight)
        c.no('no-fight', 'Ход бывает только в бою. Начните бой', { go: 'fight.start' });
    if (turnOf(s) === 'after-me')
        c.no('after-me', 'Он ходит сам, сразу после вас. Закончите свой ход', { go: 'turn.end' });
    if (turnOf(s) === 'my-turn')
        c.no('my-turn', 'Он действует в ваш ход. Начните свой ход', { go: 'turn.start' });
    if (c.st.turn.me)
        c.no('my-turn-now', 'Сейчас ваш ход. Закончите его, потом ход призванных', { go: 'turn.end' });
    for (const o of c.st.sum)
        if (o.via === s.via && turnOf(o) === 'own-init')
            startOwnTurn(c, o);
    c.emit('summon.turn', { uid: s.uid });
    c.dirty();
}
export function takeAttack(c) {
    var _a;
    const t = c.st.turn;
    if ((((_a = t.used) === null || _a === void 0 ? void 0 : _a.atk) || 0) > 0)
        t.used.atk--;
    else {
        c.spend('action');
        t.used.atk = Math.max(0, (c.sheet().attacksPerAction || 1) - 1);
    }
}
export function summonOrder(c, cmd) {
    const s = find(c, cmd.uid);
    const how = cmd.how;
    if (how !== undefined && !(how in D.SUMMON_HOW))
        c.no('bad', 'Выберите приказ: обычный, вместо своей атаки или бонусным действием');
    if (s.away)
        c.no('away', 'Фамильяр спрятан. Сначала позовите его обратно', { go: 'summon.away' });
    if (c.fight && !c.st.turn.me)
        c.no('not-my-turn', 'Приказ отдают в свой ход. Нажмите «Мой ход», когда очередь дойдёт до вас', { go: 'turn.start' });
    if (s.loose)
        c.no('loose', 'Он вышел из-под контроля и не слушается приказов. Что он делает, решает мастер');
    if (s.kind === 'familiar') {
        familiarOrder(c, s, how);
        return;
    }
    const order = orderOf(s);
    if (order === 'none')
        c.no('no-order', s.ride ? 'Под вами он слушается сам: Рывок, Отход или Уклонение' : 'Ему не нужен приказ: он слушается сам');
    if (how === 'bonus' && !(order === 'action' && hasFeat(c, 'exceptional-training'))) {
        c.no('no-how', 'Бонусным действием приказывают с Исключительной дрессировкой (следопыт 7 уровня). Отдайте приказ действием');
    }
    if (how === 'forgo' && !(s.kind === 'companion' && order === 'bonus'))
        c.no('no-how', 'Вместо своей атаки этому призванному не приказывают. Отдайте обычный приказ');
    if (c.fight) {
        if (s.ord || (turnOf(s) === 'my-turn' && s.go))
            c.no('already', 'Приказ в этом ходу уже отдан');
        if (how === 'forgo')
            takeAttack(c);
        else
            c.spend(how === 'bonus' ? 'bonus' : order);
        if (!how && order === 'action' && s.kind === 'companion' && (c.sheet().attacksPerAction || 1) > 1)
            c.st.turn.used.atk = 1;
    }
    const lim = how === 'bonus' ? 'move' : how === 'forgo' ? 'attack' : undefined;
    for (const o of c.st.sum) {
        if (o.via !== s.via)
            continue;
        if (turnOf(o) === 'my-turn')
            o.go = true;
        else
            o.ord = true;
        if (lim)
            o.lim = lim;
        else
            delete o.lim;
    }
    c.emit('summon.order', { uid: s.uid, ...(how ? { how } : {}) });
    c.dirty();
}
function familiarOrder(c, s, how) {
    if (how === 'forgo') {
        if (!s.chain)
            c.no('no-how', 'Фамильяр не атакует. Атаковать вместо вас может только фамильяр Договора цепи');
    }
    else if (how === 'bonus') {
        if (!s.invest)
            c.no('no-how', 'Приказ бонусным действием даёт воззвание «Наделение повелителя цепи»');
    }
    else {
        c.no('no-order', s.chain
            ? 'Фамильяр слушается сам. Чтобы он атаковал, откажитесь от одной своей атаки'
            : 'Фамильяр слушается сам и не атакует: он помогает, разведывает и передаёт заклинания касанием');
    }
    if (s.atkOk)
        c.no('already', 'Приказ атаковать уже отдан');
    if (c.fight) {
        if (how === 'forgo')
            takeAttack(c);
        else
            c.spend('bonus');
    }
    s.atkOk = how === 'forgo' ? 'react' : 'turn';
    c.emit('summon.order', { uid: s.uid, how });
    c.dirty();
}
export function summonRide(c, cmd) {
    const s = find(c, cmd.uid);
    const x = c.rules.creatures.get(s.id);
    if (s.kind !== 'steed' && s.kind !== 'mount' && !x.mount)
        c.no('not-steed', `На «${x.n}» верхом не ездят: это не скакун`);
    if (cmd.off) {
        if (!s.ride)
            c.no('already', 'Вы и так не верхом');
        delete s.ride;
        delete s.on;
        delete s.used;
    }
    else {
        if (s.ride)
            c.no('already', 'Вы уже верхом');
        if ((s.cond || []).some((k) => NO_ACT.includes(k)))
            c.no('incapacitated', `«${x.n}» сейчас не может везти. Снимите состояние, когда оно закончится`, { go: 'summon.cond' });
        s.ride = true;
        for (const k of ['ord', 'go', 'lim'])
            delete s[k];
        if (c.fight && c.st.turn.me) {
            s.on = true;
            s.used = {};
        }
        else
            delete s.on;
    }
    c.emit('summon.ride', { uid: s.uid, on: !cmd.off });
    c.dirty();
}
export function summonAway(c, cmd) {
    const s = find(c, cmd.uid);
    if (s.kind !== 'familiar')
        c.no('not-familiar', 'Спрятать на время можно только фамильяра');
    if (!cmd.off === !!s.away)
        c.no('already', s.away ? 'Фамильяр уже спрятан' : 'Фамильяр уже рядом');
    if (c.fight) {
        if (!c.st.turn.me)
            c.no('not-my-turn', 'Это делают в свой ход. Нажмите «Мой ход»', { go: 'turn.start' });
        c.spend('action');
    }
    if (cmd.off)
        delete s.away;
    else {
        s.away = true;
        for (const k of ['on', 'used', 'ord', 'go', 'lim', 'atkOk'])
            delete s[k];
    }
    c.emit('summon.away', { uid: s.uid, on: !cmd.off });
    c.dirty();
}
export function touchBy(c, rec, uid) {
    const s = find(c, uid);
    const x = c.rules.creatures.get(s.id);
    if (s.kind !== 'familiar')
        c.no('bad', `«${x.n}» не фамильяр: заклинание касанием передаёт только фамильяр`);
    if (rec.range !== 'touch')
        c.no('not-touch', `У «${rec.n}» дальность не «касание»: фамильяр передаёт только такие заклинания`);
    if (s.away)
        c.no('away', 'Фамильяр спрятан. Сначала позовите его обратно', { go: 'summon.away' });
    if ((s.cond || []).some((k) => NO_ACT.includes(k)))
        c.no('incapacitated', `«${x.n}» сейчас не может действовать. Наложите заклинание сам`);
    if (c.fight) {
        const u = (s.used = s.used || {});
        if (u.reaction)
            c.no('no-reaction', 'Реакция фамильяра уже потрачена. Она вернётся в начале его хода');
        u.reaction = 1;
    }
    c.emit('summon.touch', { uid: s.uid, spell: rec.id });
    c.out.by = s.uid;
}
function actOf(x, id) {
    var _a;
    for (const list of [x.actions, x.bonus, x.reactions, (_a = x.legendary) === null || _a === void 0 ? void 0 : _a.acts]) {
        const a = (list || []).find((y) => y.id === id);
        if (a)
            return a;
    }
    return null;
}
export function multiFits(list, done, id) {
    const now = { ...done, [id]: (done[id] || 0) + 1 };
    return Object.entries(now).every(([k, n]) => { var _a; return n <= (((_a = list.find((m) => m.a === k)) === null || _a === void 0 ? void 0 : _a.n) || 0); });
}
const madeAll = (done) => Object.values(done).reduce((k, n) => k + n, 0);
function multisWith(c, s, x, id) {
    return (x.actions || []).filter((a) => (a.multi || []).some((m) => m.a === id))
        .map((a) => ({ rec: a, list: a.multi.map((m) => ({ a: m.a, n: Math.floor(numOf(c, s, m.n)) })) }));
}
function spendSum(c, s, x, a, o) {
    var _a, _b;
    const name = x.n;
    if (s.away)
        c.no('away', `«${name}» спрятан. Сначала позовите его обратно`, { go: 'summon.away' });
    if (a.cost === 'free' && !o.react)
        return;
    if ((s.cond || []).some((k) => NO_ACT.includes(k)))
        c.no('incapacitated', `«${name}» сейчас не может действовать. Снимите состояние, когда оно закончится`, { go: 'summon.cond' });
    if (s.ride && !o.react && !(o.basic && ['dash', 'disengage', 'dodge'].includes(a.id))) {
        c.no('ride', `Пока вы верхом, «${name}» только бежит, отходит или уклоняется. Спешьтесь, чтобы он действовал сам`, { go: 'summon.ride' });
    }
    if (!c.fight)
        return;
    if (s.on && ((_a = x.legendary) === null || _a === void 0 ? void 0 : _a.acts.includes(a)))
        c.no('wait', `Легендарное действие «${name}» делает в конце чужого хода, а сейчас идёт его ход`);
    const u = (s.used = s.used || {});
    const cost = o.react ? 'reaction' : a.cost;
    if (cost === 'auto')
        return;
    if (cost === 'reaction') {
        if (u.reaction)
            c.no('no-reaction', `Реакция «${name}» уже потрачена. Она вернётся в начале его хода`);
        u.reaction = 1;
        return;
    }
    if (!s.on) {
        const t = turnOf(s);
        if (t === 'after-me')
            c.no('wait', `«${name}» ходит сразу после вас. Закончите свой ход`, { go: 'turn.end' });
        if (t === 'my-turn')
            c.no('wait', `«${name}» действует в ваш ход. Начните свой ход`, { go: 'turn.start' });
        c.no('wait', `Сейчас не его ход. Когда придёт очередь призванных, нажмите «Их ход»`, { go: 'summon.turn' });
    }
    if (orderOf(s) !== 'none' && !s.go && !(o.basic && a.id === 'dodge')) {
        c.no('order', `Сначала прикажите «${name}» (${orderOf(s) === 'bonus' ? 'бонусное действие' : 'действие'}). Без приказа он только уклоняется`, { go: 'summon.order' });
    }
    if (s.go && s.lim === 'move' && !(o.basic && ['dash', 'disengage', 'help', 'dodge'].includes(a.id))) {
        c.no('order-move', `Приказ бонусным действием: «${name}» бежит, отходит или помогает. Чтобы он атаковал, прикажите действием`, { go: 'summon.order' });
    }
    if (s.go && s.lim === 'attack' && !a.atk && !a.multi && !(o.basic && a.id === 'dodge')) {
        c.no('order-attack', `Вместо вашей атаки «${name}» только атакует. Для другого действия прикажите бонусным действием`, { go: 'summon.order' });
    }
    if (cost === 'bonus') {
        if (u.bonus)
            c.no('no-bonus', `Бонусное действие «${name}» уже потрачено`);
        u.bonus = 1;
        return;
    }
    const ms = o.basic ? [] : multisWith(c, s, x, a.id);
    const fury = !ms.length && !o.basic && a.atk && s.atks !== undefined ? Math.floor(numOf(c, s, s.atks)) : 0;
    if (ms.length || fury > 1) {
        const done = u.atk || {};
        if (u.action && !u.multi)
            c.no('no-action', `Действие «${name}» уже потрачено`);
        const m = (_b = ms.find((y) => multiFits(y.list, done, a.id))) !== null && _b !== void 0 ? _b : (u.action ? null : ms[0]);
        if (ms.length ? !m : madeAll(done) >= fury)
            c.no('no-action', `Все атаки «${name}» в этом ходу сделаны`);
        if ((m === null || m === void 0 ? void 0 : m.rec.recharge) && !u.action)
            payUses(c, s, m.rec);
        u.action = 1;
        u.multi = m ? m.rec.id : 'fury';
        u.atk = { ...done, [a.id]: (done[a.id] || 0) + 1 };
        return;
    }
    if (u.action)
        c.no('no-action', `Действие «${name}» уже потрачено`);
    u.action = 1;
}
export function sumFree(s, a, o) {
    var _a, _b, _c, _d;
    const id = (_a = a.with) !== null && _a !== void 0 ? _a : a.id;
    const atk = a.with !== undefined;
    if (s.missing || s.away)
        return false;
    if (a.left !== undefined && a.left <= 0)
        return false;
    if (a.stays)
        return true;
    if ((s.cond || []).some((k) => NO_ACT.includes(k)))
        return false;
    if (a.recharge && !a.recharge.ready && !(a.recharge.of && o.fight && (((_c = (_b = s.used) === null || _b === void 0 ? void 0 : _b.atk) === null || _c === void 0 ? void 0 : _c[id]) || 0) > 0))
        return false;
    if (atk && s.kind === 'familiar' && !s.atkOk)
        return false;
    const react = atk && s.kind === 'familiar' && s.atkOk === 'react';
    if (s.ride && !react && !(o.basic && ['dash', 'disengage', 'dodge'].includes(id)))
        return false;
    if (!o.fight)
        return true;
    if (a.legend && s.on)
        return false;
    const u = s.used || {};
    const cost = react ? 'reaction' : (_d = a.cost) !== null && _d !== void 0 ? _d : 'action';
    if (cost === 'auto')
        return true;
    if (cost === 'reaction')
        return !u.reaction;
    if (!s.on)
        return false;
    const dodge = !!o.basic && id === 'dodge';
    if (s.order !== 'none' && !s.go && !dodge)
        return false;
    if (s.go && s.lim === 'move' && !(o.basic && ['dash', 'disengage', 'help', 'dodge'].includes(id)))
        return false;
    if (s.go && s.lim === 'attack' && !atk && !dodge)
        return false;
    if (cost === 'bonus')
        return !u.bonus;
    if (!u.action)
        return true;
    const done = u.atk || {};
    if (o.basic || !Object.keys(done).length)
        return false;
    const ms = (s.multis || []).filter((m) => m.list.some((y) => y.a === id));
    return ms.length ? ms.some((m) => multiFits(m.list, done, id)) : atk && madeAll(done) < (s.fury || 0);
}
function payUses(c, s, a) {
    var _a;
    const p = poolOf(c.rules.creatures.get(s.id), a.id);
    if (p) {
        if (poolLeft(s, p) < 1)
            c.no('spent', `На «${a.n}» очков не хватает: легендарные действия вернутся в начале его хода`);
        s.pool = (s.pool || 0) + p.cost;
    }
    if (a.recharge) {
        if ((s.rc || []).includes(a.id))
            c.no('recharge', `«${a.n}» перезаряжается: к6 в начале его хода, на ${a.recharge}–6 снова готово`);
        s.rc = [...(s.rc || []), a.id];
    }
    if (a.use) {
        const n = numOf(c, s, a.use.n);
        const used = ((_a = s.uses) === null || _a === void 0 ? void 0 : _a[a.id]) || 0;
        if (used >= n)
            c.no('no-uses', `«${a.n}» больше нельзя до отдыха`, { go: ([]).concat(a.use.on).includes('short') ? 'rest.short' : 'rest.long' });
        s.uses = { ...(s.uses || {}), [a.id]: used + 1 };
    }
}
function dmgType(c, s, d, type) {
    const t = substOf(c, s)(d.t);
    if (Array.isArray(t)) {
        if (!type || !t.includes(type))
            c.no('need', 'Какой вид урона?', { need: { field: 'type', n: 'Вид урона', from: t } });
        return type;
    }
    return t;
}
function rollDmg(c, s, a, o) {
    var _a;
    const sub = substOf(c, s);
    const plus = a.bare ? '' : (s.pb ? ' + pb' : '') + (s.add !== undefined ? ` + (${s.add})` : '') + (s.dmgAdd !== undefined && ((_a = a.atk) === null || _a === void 0 ? void 0 : _a.endsWith('-weapon')) ? ` + ${s.dmgAdd}` : '');
    return strikeParts(a, o.how).map((d, i) => {
        var _a;
        return c.dice(sub(String(d.d)) + (i === 0 ? plus : ''), {
            kind: 'dmg', of: a.id, tags: [s.dmgT && a.atk && !d.apart ? s.dmgT : dmgType(c, s, d, o.type)], owner: ownerOf(s), more: { slot: (_a = s.slot) !== null && _a !== void 0 ? _a : 0 }, crit: o.crit && !d.apart,
        }).id;
    });
}
function byType(c, ids) {
    var _a, _b;
    const by = {};
    for (const id of ids) {
        const e = (c.h.log || []).find((x) => x.id === id);
        if (!e)
            continue;
        const t = (_b = (_a = e.tags) === null || _a === void 0 ? void 0 : _a[0]) !== null && _b !== void 0 ? _b : 'none';
        by[t] = (by[t] || 0) + e.total;
    }
    return by;
}
function atkAdv(c, s, x, a, cmd) {
    var _a, _b;
    const conds = s.cond || [];
    const adv = [(_a = cmd.adv) !== null && _a !== void 0 ? _a : 0];
    const why = [];
    const ask = [];
    if (conds.some((k) => ATK_DIS.includes(k)))
        adv.push(-1);
    if (conds.includes('invisible'))
        adv.push(1);
    let usedAdv = [];
    const melee = String(a.atk).startsWith('melee');
    const foe = cmd.foe !== undefined ? foesOf(c.st).find((f) => f.id === cmd.foe) : null;
    if (cmd.foe !== undefined && !foe)
        c.no('none', 'Такой цели нет на поле боя');
    if (foe) {
        const fa = foeAdv(c.st, foe.id, { range: melee ? 'melee' : 'ranged' }, c.rules);
        adv.push(...fa.adv);
        why.push(...fa.why);
        usedAdv = fa.used || [];
    }
    const tags = foe ? ((_b = foeTags(c.st, foe.id)) === null || _b === void 0 ? void 0 : _b.tags) || [] : [];
    for (const t of x.traits || []) {
        for (const m of t.mods || []) {
            if (m.k !== 'adv.attack')
                continue;
            const w = String(m.if || '');
            if (!w) {
                adv.push(1);
                why.push(t.n);
            }
            else if (w === 'ally:near') {
                if (cmd.near === true) {
                    adv.push(1);
                    why.push(`${t.n}: союзник рядом с целью`);
                }
                else if (cmd.near === undefined)
                    ask.push('near');
            }
            else if (w === 'hp:half') {
                if (s.hp.cur * 2 <= hpMaxOf(c, s)) {
                    adv.push(1);
                    why.push(`${t.n}: хитов половина или меньше`);
                }
            }
            else if (w.startsWith('target:')) {
                const want = w.slice(7).split('|');
                if (foe && want.some((k) => tags.includes(k))) {
                    adv.push(1);
                    why.push(`${t.n}`);
                }
            }
        }
    }
    if (propsOf(x).frenzy && melee && (foe === null || foe === void 0 ? void 0 : foe.hp) && foe.hp.cur < foe.hp.max) {
        adv.push(1);
        why.push('Кровавое бешенство: цель ранена');
    }
    const up = adv.some((v) => v > 0);
    const down = adv.some((v) => v < 0);
    return { how: up && down ? 0 : up ? 1 : down ? -1 : 0, why, ask, used: usedAdv };
}
export function summonAttack(c, cmd) {
    var _a, _b, _c;
    const s = find(c, cmd.uid);
    const x = c.rules.creatures.get(s.id);
    const a0 = actOf(x, cmd.with);
    if (!a0 || !a0.atk)
        c.no('bad', 'У него нет такой атаки');
    const a = nowAct(a0, { cur: s.hp.cur, max: hpMaxOf(c, s) });
    const mode = (_a = cmd.mode) !== null && _a !== void 0 ? _a : 'hit';
    const p = propsOf(x);
    if (mode === 'dmg' || mode === 'crit') {
        const rolls = rollDmg(c, s, a, { crit: mode === 'crit', type: cmd.type, how: cmd.how });
        const ch = chargeOf(x, a.id);
        const dc = (v) => dcOf(c, s, v);
        const apart = strikeParts(a, cmd.how).map((d, i) => (d.apart ? rolls[i] : '')).filter(Boolean);
        if (ch && cmd.charge) {
            const sub = substOf(c, s);
            for (const d of ch.dmg || [])
                rolls.push(c.dice(String(d.d), { kind: 'dmg', of: a.id, tags: [String(sub(d.t))], owner: ownerOf(s), more: { slot: (_b = s.slot) !== null && _b !== void 0 ? _b : 0 }, crit: mode === 'crit' }).id);
            c.out.charge = chargeSay(ch, dc);
        }
        const say = strikeSay(a, dc);
        if (say)
            c.out.strike = { n: a.n, ...say };
        c.out.rolls = rolls;
        if (apart.length) {
            const by = byType(c, apart);
            c.out.apart = { rolls: apart, by, total: Object.values(by).reduce((n, v) => n + v, 0), late: Object.fromEntries(apart.map((id) => [id, lateOf(a)])) };
        }
        if (p.magicAtk)
            c.out.magic = true;
        if (cmd.foe !== undefined)
            hurtFoe(c, cmd.foe, byType(c, rolls));
        return;
    }
    let react = !!cmd.react;
    if (s.kind === 'familiar') {
        if (s.away)
            c.no('away', `«${x.n}» спрятан. Сначала позовите его обратно`, { go: 'summon.away' });
        if (!s.atkOk) {
            c.no('no-attack', s.chain || s.invest ? 'Фамильяр атакует только по приказу. Отдайте приказ' : 'Фамильяр не атакует: он помогает, разведывает и передаёт заклинания касанием', s.chain || s.invest ? { go: 'summon.order' } : {});
        }
        if (s.atkOk === 'react')
            react = true;
    }
    spendSum(c, s, x, a, { react });
    payUses(c, s, a);
    if (s.kind === 'familiar')
        delete s.atkOk;
    const hit = numOf(c, s, a.hit) + (s.pb ? c.num('pb', ownerOf(s)) : 0) + (s.add !== undefined ? numOf(c, s, s.add) : 0) + (s.hitAdd !== undefined ? numOf(c, s, s.hitAdd) : 0);
    const { how, why, ask, used } = atkAdv(c, s, x, a, cmd);
    const r = rollD20({ adv: how }, c.src);
    for (const u of used)
        if ((c.st.act || []).includes(u))
            endAct(c, u);
    const e = { kind: 'attack', dice: r.dice.map((v) => ({ d: 20, v })), mod: hit, adv: how, crit20: 20, of: a.id, tags: [s.uid], sum: s.uid };
    d20Total(e);
    c.logRoll(e);
    const out = { roll: e.id, total: e.total, crit: !!e.crit, fumble: !!e.fumble, with: a.id, uid: s.uid };
    if (why.length)
        out.why = why;
    if (ask.length)
        out.ask = ask;
    const run = chargeOf(x, a.id);
    if (run)
        out.charge = (_c = run.feet) !== null && _c !== void 0 ? _c : 20;
    if (p.magicAtk)
        out.magic = true;
    const hits = (a.onHit || []).filter((y) => !y.adv).map((y) => ({ id: y.id, n: y.n }));
    if (hits.length)
        out.hits = hits;
    const own = how > 0 && (a.onHit || []).find((y) => y.adv);
    if (own)
        out.how = own.id;
    c.out.attack = out;
    c.dirty();
}
export function summonUse(c, cmd) {
    var _a, _b, _c;
    const s = find(c, cmd.uid);
    const x = c.rules.creatures.get(s.id);
    const basic = ['dodge', 'dash', 'disengage', 'help', 'hide'].includes(cmd.act) ? basicAct(c.rules, cmd.act) : undefined;
    const a = (_a = actOf(x, cmd.act)) !== null && _a !== void 0 ? _a : basic;
    if (!a)
        c.no('bad', 'У него нет такого действия');
    if (!basic && a.atk)
        c.no('bad', 'Это атака: бросок атаки', { go: 'summon.attack' });
    if (!basic && a.multi)
        c.no('bad', 'Мультиатака — это несколько атак: бросайте каждую', { go: 'summon.attack' });
    spendSum(c, s, x, a, { basic: !!basic });
    if (!basic)
        payUses(c, s, a);
    const out = { act: a.id, uid: s.uid };
    if (!basic) {
        if (a.save) {
            out.save = a.save.ab;
            out.dc = dcOf(c, s, a.save.dc);
            if (a.save.half)
                out.half = true;
        }
        if (a.dmg)
            out.rolls = rollDmg(c, s, a, { type: cmd.type });
        if (a.heal)
            out.heal = c.dice(substOf(c, s)(String(a.heal)), { kind: 'heal', of: a.id, owner: ownerOf(s), more: { slot: (_b = s.slot) !== null && _b !== void 0 ? _b : 0 } }).id;
        if (a.thp)
            out.thp = c.dice(substOf(c, s)(String(a.thp)), { kind: 'thp', of: a.id, owner: ownerOf(s), more: { slot: (_c = s.slot) !== null && _c !== void 0 ? _c : 0 } }).id;
    }
    c.emit('use', { act: a.id });
    c.out.use = out;
    c.dirty();
    const p = basic ? null : poolOf(x, a.id);
    if ((p === null || p === void 0 ? void 0 : p.end) && poolLeft(s, p) < 1)
        dropOne(c, s.uid, 'gone');
}
export function summonsRecharge(c, when) {
    for (const s of c.st.sum || []) {
        if (!s.uses)
            continue;
        const x = c.rules.creatures.get(s.id);
        for (const id of Object.keys(s.uses)) {
            if (id === HARDY && (when.includes('short') || when.includes('long'))) {
                delete s.uses[id];
                continue;
            }
            const a = actOf(x, id);
            if ((a === null || a === void 0 ? void 0 : a.use) && ([]).concat(a.use.on).some((w) => when.includes(w)))
                delete s.uses[id];
        }
        if (!Object.keys(s.uses).length)
            delete s.uses;
    }
}
