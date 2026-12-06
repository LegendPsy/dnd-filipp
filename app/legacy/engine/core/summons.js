// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: engine/core/summons.js
import * as D from '../format/dict.js';
import { average } from '../format/formula.js';
import { makeSubst } from './mods.js';
import { d20Total } from './ctx.js';
import { rollD20 } from './dice.js';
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
    return { kind: 'creature', id: s.id, cls: s.cls, slot: s.slot };
}
function numOf(c, s, f) {
    var _a;
    if (typeof f === 'number')
        return f;
    return c.num(substOf(c, s)(f), ownerOf(s), { slot: (_a = s.slot) !== null && _a !== void 0 ? _a : 0 });
}
function find(c, uid) {
    const s = (c.st.sum || []).find((x) => x.uid === uid);
    if (!s)
        c.no('none', 'Такого призванного нет. Он уже ушёл');
    return s;
}
export function summonPlan(c, sum, opts, owner, more) {
    var _a, _b, _c;
    const rules = c.rules;
    const list = sum.creature ? ([]).concat(sum.creature) : null;
    let id = list && list.length === 1 ? list[0] : opts.creature;
    let from = [];
    if (list)
        from = list;
    else if (sum.from) {
        const cap = sum.from.cr !== undefined ? c.num(sum.from.cr, owner, more) : Math.max(...(sum.table || [{ cr: 30 }]).map((t) => t.cr));
        from = [...rules.creatures.values()].filter((x) => x.type === sum.from.type && x.cr !== null && x.cr <= cap).map((x) => x.id);
    }
    if (!id)
        c.no('need', 'Кого призвать?', { need: { field: 'creature', n: 'Существо', from } });
    if (!from.includes(id)) {
        const x = rules.creatures.get(id);
        if (!x)
            c.no('unknown', 'Такого существа нет в правилах');
        c.no('bad-creature', `«${x.n}» этим заклинанием не призвать. Выбери из списка`, { need: { field: 'creature', n: 'Существо', from } });
    }
    const x = rules.creatures.get(id);
    let n = sum.n !== undefined ? c.num(sum.n, owner, more) : 1;
    if (sum.table) {
        const rows = sum.table.filter((t) => { var _a; return ((_a = x.cr) !== null && _a !== void 0 ? _a : 0) <= t.cr; });
        n = rows.length ? Math.max(...rows.map((t) => t.n)) : 0;
        if (!n)
            c.no('bad-creature', `«${x.n}» слишком сильный для этого призыва`);
    }
    if (sum.mul !== undefined)
        n *= c.num(sum.mul, owner, more);
    const pick = {};
    for (const ch of x.choose || []) {
        const v = (_a = opts.pick) === null || _a === void 0 ? void 0 : _a[ch.id];
        const vals = ((_b = ch.from) === null || _b === void 0 ? void 0 : _b.opts) ? ch.from.opts.map((o) => o.id) : null;
        if (vals && !vals.includes(v))
            c.no('need', ch.n || 'Что выбрать?', { need: { field: `pick.${ch.id}`, n: ch.n || ch.id, from: vals } });
        if (!vals && (v === undefined || v === null)) {
            const sub = makeSubst(rules, new Map(Object.entries(pick).map(([k, w]) => [k, [w]]))).sub;
            const fromList = ((_c = ch.from) === null || _c === void 0 ? void 0 : _c.dmg) !== undefined ? sub(ch.from.dmg) : undefined;
            c.no('need', ch.n || 'Что выбрать?', { need: { field: `pick.${ch.id}`, n: ch.n || ch.id, from: Array.isArray(fromList) ? fromList : [] } });
        }
        pick[ch.id] = v;
    }
    return Object.keys(pick).length ? { creature: id, n, pick } : { creature: id, n };
}
export function putSummons(c, o) {
    var _a, _b, _c, _d, _e, _f;
    const x = c.rules.creatures.get(o.creature);
    if (!x)
        c.no('unknown', 'Такого существа нет в правилах');
    const st = c.st;
    if (o.fresh)
        summonsGone(c, [o.via]);
    st.sum = st.sum || [];
    const proto = { id: x.id, via: o.via };
    if (o.slot)
        proto.slot = o.slot;
    if (o.cls)
        proto.cls = o.cls;
    if (o.pick)
        proto.pick = o.pick;
    const turn = (_a = o.turn) !== null && _a !== void 0 ? _a : TURN_DEFAULT;
    const order = (_b = o.order) !== null && _b !== void 0 ? _b : ORDER_DEFAULT;
    if (turn !== TURN_DEFAULT)
        proto.turn = turn;
    if (order !== ORDER_DEFAULT)
        proto.order = order;
    if (o.opts)
        proto.opts = o.opts;
    let hp = (_c = o.hp) !== null && _c !== void 0 ? _c : x.hpAvg;
    if (o.hp !== undefined)
        proto.hpMax = o.hp;
    if (hp === undefined) {
        try {
            hp = Math.floor(average(substOf(c, proto)(x.hp), c.vars(ownerOf(proto), { slot: (_d = proto.slot) !== null && _d !== void 0 ? _d : 0 })));
        }
        catch (_g) {
            hp = 1;
        }
    }
    const uids = [];
    for (let i = 0; i < ((_e = o.n) !== null && _e !== void 0 ? _e : 1); i++) {
        const uid = newUid(st.sum.map((s) => s.uid));
        const one = { uid, ...structuredClone(proto), hp: { cur: hp, temp: (_f = o.thp) !== null && _f !== void 0 ? _f : 0 } };
        st.sum.push(one);
        uids.push(uid);
        c.emit('summon.in', { uid, creature: x.id });
    }
    c.out.uids = uids;
    c.dirty();
    return uids;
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
        c.no('none', `«${(_d = rec === null || rec === void 0 ? void 0 : rec.n) !== null && _d !== void 0 ? _d : act === null || act === void 0 ? void 0 : act.n}» никого не призывает. Выбери заклинание или умение призыва`);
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
        pick: Object.keys(pick).length ? pick : undefined, turn: raw === null || raw === void 0 ? void 0 : raw.turn, order: raw === null || raw === void 0 ? void 0 : raw.order, opts: cmd.opts,
    });
}
export function summonEnd(c, cmd) {
    find(c, cmd.uid);
    dropOne(c, cmd.uid, 'gone');
}
function dropOne(c, uid, why) {
    const st = c.st;
    st.sum = (st.sum || []).filter((s) => s.uid !== uid);
    if (!st.sum.length)
        delete st.sum;
    c.emit('summon.out', { uid, why });
    c.dirty();
}
export function summonsGone(c, ids) {
    for (const s of [...(c.st.sum || [])])
        if (ids.includes(s.via))
            dropOne(c, s.uid, 'spell');
}
function dmgList(c, s, v) {
    if (v === undefined)
        return [];
    const out = substOf(c, s)(v);
    return Array.isArray(out) ? out : out ? [out] : [];
}
export function summonHurt(c, cmd) {
    const s = find(c, cmd.uid);
    const x = c.rules.creatures.get(s.id);
    if (cmd.n < 0)
        c.no('bad', 'Урон — число не меньше 0');
    let n = cmd.n;
    let res;
    if (cmd.type) {
        if (dmgList(c, s, x.imm).includes(cmd.type)) {
            n = 0;
            res = 'imm';
        }
        else {
            if (dmgList(c, s, x.res).includes(cmd.type)) {
                n = Math.floor(n / 2);
                res = 'res';
            }
            if (dmgList(c, s, x.vuln).includes(cmd.type)) {
                n *= 2;
                res = res ? undefined : 'vuln';
            }
        }
    }
    const t = Math.min(s.hp.temp || 0, n);
    s.hp.temp = (s.hp.temp || 0) - t;
    s.hp.cur = Math.max(0, s.hp.cur - (n - t));
    c.emit('summon.hp', { uid: s.uid, n: -n, cur: s.hp.cur, res });
    c.out.taken = n;
    c.dirty();
    if (s.hp.cur <= 0)
        dropOne(c, s.uid, 'zero');
}
export function hpMaxOf(c, s) {
    var _a;
    const x = c.rules.creatures.get(s.id);
    if (s.hpMax !== undefined)
        return s.hpMax;
    if (x.hpAvg !== undefined)
        return x.hpAvg;
    try {
        return Math.floor(average(substOf(c, s)(x.hp), c.vars(ownerOf(s), { slot: (_a = s.slot) !== null && _a !== void 0 ? _a : 0 })));
    }
    catch (_b) {
        return s.hp.cur;
    }
}
export function summonHeal(c, cmd) {
    const s = find(c, cmd.uid);
    if (!(cmd.n >= 0))
        c.no('bad', 'Лечение — число не меньше 0');
    const max = hpMaxOf(c, s);
    const before = s.hp.cur;
    s.hp.cur = Math.min(max, before + cmd.n);
    c.emit('summon.hp', { uid: s.uid, n: s.hp.cur - before, cur: s.hp.cur });
    c.out.healed = s.hp.cur - before;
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
const turnOf = (s) => { var _a; return (_a = s.turn) !== null && _a !== void 0 ? _a : TURN_DEFAULT; };
const orderOf = (s) => { var _a; return (_a = s.order) !== null && _a !== void 0 ? _a : ORDER_DEFAULT; };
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
    for (const id of [...(s.rc || [])]) {
        const a = actOf(x, id);
        const e = c.dice('1d6', { kind: 'recharge', of: id });
        if (a && e.total >= a.recharge)
            s.rc = s.rc.filter((k) => k !== id);
    }
    if (s.rc && !s.rc.length)
        delete s.rc;
}
function endOwnTurn(s) {
    var _a;
    delete s.on;
    if ((_a = s.used) === null || _a === void 0 ? void 0 : _a.reaction)
        s.used = { reaction: 1 };
    else
        delete s.used;
    if (turnOf(s) !== 'my-turn')
        delete s.go;
}
export function summonsOnTurn(c, phase) {
    for (const s of c.st.sum || []) {
        const t = turnOf(s);
        if (phase === 'fight' || phase === 'over') {
            for (const k of ['on', 'used', 'ord', 'go'])
                delete s[k];
            continue;
        }
        if (phase === 'start') {
            if (t === 'my-turn') {
                startOwnTurn(c, s);
                delete s.go;
            }
            else if (s.on)
                endOwnTurn(s);
            delete s.ord;
            if (t !== 'my-turn')
                delete s.go;
        }
        else {
            if (t === 'my-turn' && s.on)
                endOwnTurn(s);
            if (t === 'own-init' && s.on)
                endOwnTurn(s);
            if (t === 'after-me')
                startOwnTurn(c, s);
        }
    }
    c.dirty();
}
export function summonTurn(c, cmd) {
    const s = find(c, cmd.uid);
    if (!c.fight)
        c.no('no-fight', 'Ход бывает только в бою. Начни бой', { go: 'fight.start' });
    if (turnOf(s) === 'after-me')
        c.no('after-me', 'Он ходит сам, сразу после тебя. Закончи свой ход', { go: 'turn.end' });
    if (turnOf(s) === 'my-turn')
        c.no('my-turn', 'Он действует в твой ход. Начни свой ход', { go: 'turn.start' });
    if (c.st.turn.me)
        c.no('my-turn-now', 'Сейчас твой ход. Закончи его, потом ход призванных', { go: 'turn.end' });
    for (const o of c.st.sum)
        if (o.via === s.via && turnOf(o) === 'own-init')
            startOwnTurn(c, o);
    c.emit('summon.turn', { uid: s.uid });
    c.dirty();
}
export function summonOrder(c, cmd) {
    const s = find(c, cmd.uid);
    const order = orderOf(s);
    if (order === 'none')
        c.no('no-order', 'Ему не нужен приказ: он слушается сам');
    if (c.fight) {
        if (!c.st.turn.me)
            c.no('not-my-turn', 'Приказ отдают в свой ход. Нажми «Мой ход», когда очередь дойдёт до тебя', { go: 'turn.start' });
        if (s.ord || (turnOf(s) === 'my-turn' && s.go))
            c.no('already', 'Приказ в этом ходу уже отдан');
        c.spend(order);
    }
    for (const o of c.st.sum) {
        if (o.via !== s.via)
            continue;
        if (turnOf(o) === 'my-turn')
            o.go = true;
        else
            o.ord = true;
    }
    c.emit('summon.order', { uid: s.uid });
    c.dirty();
}
function actOf(x, id) {
    for (const k of ['actions', 'bonus', 'reactions']) {
        const a = (x[k] || []).find((y) => y.id === id);
        if (a)
            return a;
    }
    return null;
}
function multiWith(x, id) {
    return (x.actions || []).find((a) => (a.multi || []).some((m) => m.a === id));
}
function spendSum(c, s, x, a, o) {
    var _a, _b;
    const name = x.n;
    if ((s.cond || []).some((k) => NO_ACT.includes(k)))
        c.no('incapacitated', `«${name}» сейчас не может действовать. Сними состояние, когда оно закончится`, { go: 'summon.cond' });
    if (!c.fight)
        return;
    const u = (s.used = s.used || {});
    const cost = o.react ? 'reaction' : a.cost;
    if (cost === 'reaction') {
        if (u.reaction)
            c.no('no-reaction', `Реакция «${name}» уже потрачена. Она вернётся в начале его хода`);
        u.reaction = 1;
        return;
    }
    if (!s.on) {
        const t = turnOf(s);
        if (t === 'after-me')
            c.no('wait', `«${name}» ходит сразу после тебя. Закончи свой ход`, { go: 'turn.end' });
        if (t === 'my-turn')
            c.no('wait', `«${name}» действует в твой ход. Начни свой ход`, { go: 'turn.start' });
        c.no('wait', `Сейчас не его ход. Когда придёт очередь призванных, нажми «Их ход»`, { go: 'summon.turn' });
    }
    if (orderOf(s) !== 'none' && !s.go && !(o.basic && a.id === 'dodge')) {
        c.no('order', `Сначала прикажи «${name}» (${orderOf(s) === 'bonus' ? 'бонусное действие' : 'действие'}). Без приказа он только уклоняется`, { go: 'summon.order' });
    }
    if (cost === 'bonus') {
        if (u.bonus)
            c.no('no-bonus', `Бонусное действие «${name}» уже потрачено`);
        u.bonus = 1;
        return;
    }
    const m = o.basic ? null : multiWith(x, a.id);
    if (m) {
        const allow = ((_a = m.multi.find((y) => y.a === a.id)) === null || _a === void 0 ? void 0 : _a.n);
        const n = Math.floor(numOf(c, s, allow));
        if (u.action && u.multi !== m.id)
            c.no('no-action', `Действие «${name}» уже потрачено`);
        const done = ((_b = u.atk) === null || _b === void 0 ? void 0 : _b[a.id]) || 0;
        if (u.action && done >= n)
            c.no('no-action', `Все атаки «${name}» в этом ходу сделаны`);
        u.action = 1;
        u.multi = m.id;
        u.atk = { ...(u.atk || {}), [a.id]: done + 1 };
        return;
    }
    if (u.action)
        c.no('no-action', `Действие «${name}» уже потрачено`);
    u.action = 1;
}
function payUses(c, s, a) {
    var _a;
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
    const sub = substOf(c, s);
    return (a.dmg || []).map((d) => {
        var _a;
        return c.dice(sub(String(d.d)), {
            kind: 'dmg', of: a.id, tags: [dmgType(c, s, d, o.type)], owner: ownerOf(s), more: { slot: (_a = s.slot) !== null && _a !== void 0 ? _a : 0 }, crit: o.crit,
        }).id;
    });
}
export function summonAttack(c, cmd) {
    var _a, _b;
    const s = find(c, cmd.uid);
    const x = c.rules.creatures.get(s.id);
    const a = actOf(x, cmd.with);
    if (!a || !a.atk)
        c.no('bad', 'У него нет такой атаки');
    const mode = (_a = cmd.mode) !== null && _a !== void 0 ? _a : 'hit';
    if (mode === 'dmg' || mode === 'crit') {
        c.out.rolls = rollDmg(c, s, a, { crit: mode === 'crit', type: cmd.type });
        return;
    }
    spendSum(c, s, x, a, { react: !!cmd.react });
    const hit = numOf(c, s, a.hit);
    const conds = s.cond || [];
    const adv = [(_b = cmd.adv) !== null && _b !== void 0 ? _b : 0];
    if (conds.some((k) => ATK_DIS.includes(k)))
        adv.push(-1);
    if (conds.includes('invisible'))
        adv.push(1);
    const up = adv.some((v) => v > 0);
    const down = adv.some((v) => v < 0);
    const how = up && down ? 0 : up ? 1 : down ? -1 : 0;
    const r = rollD20({ adv: how }, c.src);
    const e = { kind: 'attack', dice: r.dice.map((v) => ({ d: 20, v })), mod: hit, adv: how, crit20: 20, of: a.id, tags: [s.uid] };
    d20Total(e);
    c.logRoll(e);
    c.out.attack = { roll: e.id, total: e.total, crit: !!e.crit, fumble: !!e.fumble, with: a.id, uid: s.uid };
    c.dirty();
}
export function summonUse(c, cmd) {
    var _a, _b, _c;
    const s = find(c, cmd.uid);
    const x = c.rules.creatures.get(s.id);
    const basic = D.BASIC_ACTS.find((b) => b.id === cmd.act && ['dodge', 'dash', 'disengage', 'help', 'hide'].includes(b.id));
    const a = (_a = actOf(x, cmd.act)) !== null && _a !== void 0 ? _a : basic;
    if (!a)
        c.no('bad', 'У него нет такого действия');
    if (!basic && a.atk)
        c.no('bad', 'Это атака: бросок атаки', { go: 'summon.attack' });
    if (!basic && a.multi)
        c.no('bad', 'Мультиатака — это несколько атак: бросай каждую', { go: 'summon.attack' });
    spendSum(c, s, x, a, { basic: !!basic });
    if (!basic)
        payUses(c, s, a);
    const out = { act: a.id, uid: s.uid };
    if (!basic) {
        if (a.save) {
            out.save = a.save.ab;
            out.dc = a.save.dc === undefined || a.save.dc === 'spell' ? c.num('spell.dc', ownerOf(s)) : numOf(c, s, a.save.dc);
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
}
export function summonsRecharge(c, when) {
    for (const s of c.st.sum || []) {
        if (!s.uses)
            continue;
        const x = c.rules.creatures.get(s.id);
        for (const id of Object.keys(s.uses)) {
            const a = actOf(x, id);
            if ((a === null || a === void 0 ? void 0 : a.use) && ([]).concat(a.use.on).some((w) => when.includes(w)))
                delete s.uses[id];
        }
        if (!Object.keys(s.uses).length)
            delete s.uses;
    }
}
