// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: engine/core/apply.js
import { checkCommand } from '../format/messages.js';
import { checkHero } from '../format/hero.js';
import { makeRules } from '../format/check.js';
import { rollDie } from './dice.js';
import { Ctx, Refuse, d20Total } from './ctx.js';
import { goFor } from './go.js';
import * as life from './life.js';
import * as spend from './spend.js';
import * as time from './time.js';
import * as act from './actions.js';
import * as things from './things.js';
import * as surge from './surge.js';
import * as foes from './foes.js';
import * as allies from './allies.js';
import * as sum from './summons.js';
const formOf = (c) => {
    const sh = c.sheet();
    return c.st.form && sh.form && !sh.form.missing ? sh.form : null;
};
const advByOf = (cmd, adv) => [
    ...(cmd.adv ? [{ d: cmd.adv, n: 'слово мастера' }] : []),
    ...(cmd.insp && adv[1] ? [{ d: adv[1], n: 'вдохновение' }] : []),
];
function rollCheck(c, cmd) {
    var _a;
    const f = formOf(c);
    const sh = c.sheet();
    const adv = [(_a = cmd.adv) !== null && _a !== void 0 ? _a : 0];
    if (cmd.insp)
        adv.push(act.inspAdv(c));
    const fail = !!cmd.sense && sh.hints.some((h) => h.k === 'check.fail' && h.ask.includes(`sense:${cmd.sense}`));
    if (cmd.skill) {
        const ab = sh.skills[cmd.skill].ab;
        if (ab !== cmd.ab)
            c.no('bad', 'Навык и характеристика не совпадают');
        const e = c.d20({ kind: 'skill', skill: cmd.skill }, { adv, advBy: advByOf(cmd, adv), of: cmd.skill, tags: cmd.tags, yes: cmd.yes, mod: f ? f.skills[cmd.skill].v : undefined, kind: 'skill', fail });
        c.out.roll = e.id;
        return;
    }
    const e = c.d20({ kind: 'check', ab: cmd.ab }, { adv, advBy: advByOf(cmd, adv), of: cmd.ab, tags: cmd.tags, yes: cmd.yes, mod: f ? f.mod[cmd.ab] + (sh.checks[cmd.ab] - sh.mod[cmd.ab]) : undefined, fail });
    c.out.roll = e.id;
}
function rollSave(c, cmd) {
    var _a;
    const f = formOf(c);
    const adv = [(_a = cmd.adv) !== null && _a !== void 0 ? _a : 0];
    if (cmd.insp)
        adv.push(act.inspAdv(c));
    const e = c.d20({ kind: 'save', ab: cmd.ab }, { adv, advBy: advByOf(cmd, adv), of: cmd.ab, tags: cmd.tags, yes: cmd.yes, dc: cmd.dc, mod: f ? f.saves[cmd.ab].v : undefined });
    c.out.roll = e.id;
}
function rollInit(c, cmd) {
    var _a;
    const f = formOf(c);
    const sh = c.sheet();
    const e = c.d20({ kind: 'init' }, { adv: (_a = cmd.adv) !== null && _a !== void 0 ? _a : 0, advBy: advByOf({ adv: cmd.adv }, []), of: 'init', yes: cmd.yes, mod: f ? f.mod.dex + (sh.init - sh.mod.dex) : undefined });
    if (c.st.turn)
        c.st.turn = { ...c.st.turn, init: e.total };
    time.recharge(c, ['init']);
    c.out.roll = e.id;
}
function rollFree(c, cmd) {
    let e;
    try {
        e = c.dice(cmd.dice, { kind: 'free' });
    }
    catch (_a) {
        c.no('bad', 'Впишите кости так: 2d6 + 3');
    }
    c.out.roll = e.id;
}
function reroll(c, cmd) {
    var _a, _b, _c, _d, _e, _f;
    const log = c.h.log || [];
    const e = log.find((x) => x.id === cmd.roll);
    if (!e)
        c.no('none', 'Этого броска уже нет в журнале');
    if (!e.dice.length)
        c.no('auto', 'Этот бросок провален сам, кубика нет');
    if (e.then && log[log.length - 1] !== e)
        c.no('late', 'Этот бросок перебросить можно было только сразу после него');
    const isD20 = e.nat !== undefined;
    let i = cmd.die;
    if (i === undefined) {
        if (isD20)
            i = e.dice.findIndex((x) => !x.off);
        else if (e.dice.length === 1)
            i = 0;
        else
            c.no('need', 'Какой кубик перебросить?', { need: { field: 'die', n: 'Кубик', from: e.dice.map((_x, k) => k) } });
    }
    if (!(Number.isInteger(i) && i >= 0 && i < e.dice.length))
        c.no('bad', 'Такого кубика в броске нет');
    if (e.kind === 'hd')
        c.no('hd', 'Кости хитов отдыха не перебрасываются');
    if (cmd.via === 'insp') {
        const st = c.st;
        if (!((_b = (_a = c.h.house) === null || _a === void 0 ? void 0 : _a.rules) === null || _b === void 0 ? void 0 : _b.insp_any))
            c.no('book', 'По книге вдохновение даёт преимущество: включите его перед броском');
        if (!(st.insp > 0))
            c.no('no-insp', 'Вдохновения нет. Его даёт мастер');
        st.insp--;
        c.emit('insp', { n: st.insp });
    }
    else {
        if (!isD20)
            c.no('bad', 'Умения перебрасывают только к20');
        const why = act.rerollFits(c, cmd.via, e);
        if (why)
            c.no('not-this', why);
        c.viaReroll = true;
        act.use(c, { t: 'use', act: cmd.via });
        c.viaReroll = false;
    }
    const old = e.dice[i];
    const adv = isD20 && cmd.via !== 'insp' && ((_d = (_c = c.rules.acts.get(cmd.via)) === null || _c === void 0 ? void 0 : _c.a) === null || _d === void 0 ? void 0 : _d.advReroll);
    const nv = adv ? Math.max(rollDie(old.d, c.src), rollDie(old.d, c.src)) : rollDie(old.d, c.src);
    e.dice[i] = { d: old.d, v: nv, was: old.v };
    e.re = (e.re || 0) + 1;
    if (isD20)
        d20Total(e);
    else {
        const sum = e.dice.reduce((s, x) => s + (e.min && x.v < e.min ? e.min : x.v), 0);
        e.total = Math.max(0, sum + e.mod);
    }
    c.emitRoll(e, true);
    c.out.roll = e.id;
    if (((_e = e.then) === null || _e === void 0 ? void 0 : _e.k) === 'conc') {
        const st = c.st;
        if (!e.then.lost && !e.ok)
            e.then.lost = life.breakConc(c, 'damage');
        else if (e.then.lost && e.ok) {
            const { conc, acts } = e.then.lost;
            if (st.conc)
                life.breakConc(c, 'new');
            st.conc = conc;
            st.act = [...(st.act || []), ...acts];
            c.emit('conc.start', { id: conc.id });
            for (const a of acts)
                c.emit('act.on', { id: a.id });
            e.then.lost = null;
            c.dirty();
        }
        c.emit('conc.check', { dc: e.dc, ok: !!e.ok });
    }
    else if (((_f = e.then) === null || _f === void 0 ? void 0 : _f.k) === 'death') {
        const st = c.st;
        const b = e.then.before;
        const unc = (st.cond || []).some((x) => x.id === 'unconscious');
        if (st.hp.cur > 0) {
            st.hp.cur = 0;
            if (!unc)
                st.cond = [...(st.cond || []), { id: 'unconscious', src: 'zero' }];
        }
        st.death = { ...b.death };
        c.dirty();
        life.deathOutcome(c, e.nat, e.total, !!e.fail);
    }
    c.h.log = [...log];
}
const RUN = {
    'roll.check': rollCheck,
    'roll.save': rollSave,
    'roll.init': rollInit,
    'roll.death': (c) => life.deathSave(c),
    'roll.free': rollFree,
    attack: act.attack,
    cast: act.cast,
    ready: act.ready,
    'ready.go': (c) => act.readyGo(c),
    use: act.use,
    reroll,
    'res.set': things.resSet,
    'slot.set': things.slotSet,
    'hp.damage': life.damage,
    'hp.heal': life.heal,
    'hp.temp': life.temp,
    'death.stable': (c) => life.stabilize(c),
    'death.revive': life.raise,
    'conc.drop': (c) => life.concDrop(c),
    'act.end': life.actEnd,
    'cond.on': life.condOn,
    'cond.off': life.condOff,
    stand: (c) => life.stand(c),
    'exh.set': life.exhSet,
    'rest.short': time.restShort,
    'rest.long': time.restLong,
    'fight.start': (c, cmd) => time.fightStart(c, cmd),
    'fight.end': (c) => time.fightEnd(c),
    'turn.start': (c, cmd) => time.turnStart(c, cmd),
    'turn.end': (c) => time.turnEnd(c),
    'time.pass': time.timePass,
    'item.add': things.itemAdd,
    'item.drop': things.itemDrop,
    'item.n': things.itemCount,
    'item.unpack': things.itemUnpack,
    'item.wear': things.itemWear,
    'item.off': things.itemOff,
    'item.ready': things.itemReady,
    'item.pick': things.itemPick,
    'item.attune': things.itemAttune,
    'item.study': things.itemStudy,
    'item.write': things.itemWrite,
    'item.price': things.itemPrice,
    'item.sell': things.itemSell,
    'item.charges': things.itemCharges,
    'item.curse': things.itemCurse,
    'item.uncurse': things.itemUncurse,
    'item.put': things.itemPut,
    pin: things.pinSet,
    'onme.pin': things.onMePin,
    'fight.pick': things.fightPick,
    'eff.add': life.effAdd,
    'eff.spend': spend.effSpend,
    'money.add': things.moneyAdd,
    'book.copy': things.bookCopy,
    'form.enter': act.formEnter,
    'form.leave': (c) => act.formLeave(c),
    'summon.add': sum.summonAdd,
    'summon.end': sum.summonEnd,
    'summon.hurt': sum.summonHurt,
    'summon.heal': sum.summonHeal,
    'summon.cond': sum.summonCond,
    'summon.attack': sum.summonAttack,
    'summon.save': sum.summonSave,
    'summon.check': sum.summonCheck,
    'summon.use': sum.summonUse,
    'summon.order': sum.summonOrder,
    'summon.turn': sum.summonTurn,
    'summon.ride': sum.summonRide,
    'summon.away': sum.summonAway,
    'summon.loose': sum.summonLoose,
    'level.up': things.levelUp,
    'level.down': (c) => things.levelDown(c),
    'insp.set': things.inspSet,
    'house.set': things.houseSet,
    'mode.set': things.modeSet,
    'who.about': things.whoAbout,
    'who.set': things.whoSet,
    'note.set': things.noteSet,
    'note.del': things.noteDel,
    surge: surge.surge,
    'surge.pick': surge.pick,
    'foe.add': foes.foeAdd,
    'foe.name': foes.foeName,
    'foe.down': foes.foeDown,
    'foe.off': foes.foeOff,
    'foe.set': foes.foeSet,
    'foe.hurt': foes.foeHurt,
    'foe.heal': foes.foeHeal,
    'foe.cond': foes.foeCond,
    'ally.add': allies.allyAdd,
    'ally.set': allies.allySet,
    'ally.off': allies.allyOff,
    'ally.hurt': allies.allyHurt,
    'ally.heal': allies.allyHeal,
    'ally.cond': allies.allyCond,
    'ally.eff': allies.allyEff,
    'zone.hit': act.zoneHit,
    'mark.move': foes.markMove,
};
const built = new WeakMap();
export function rulesOf(rules) {
    if ((rules === null || rules === void 0 ? void 0 : rules.classes) instanceof Map)
        return rules;
    let r = built.get(rules);
    if (!r) {
        r = makeRules(rules);
        built.set(rules, r);
    }
    return r;
}
export function apply(hero, cmd, rulesIn, env = {}) {
    const rules = rulesOf(rulesIn);
    const bad = checkCommand(cmd);
    if (bad.length)
        return { hero, events: [], out: {}, no: { code: 'bad', n: bad[0], go: 'again' } };
    if (cmd.t === 'undo')
        return { hero, events: [], out: {}, no: { code: 'journal', n: 'Отмена идёт через журнал шагов (journal.js)', go: 'undo' } };
    const run = RUN[cmd.t];
    if (!run)
        return { hero, events: [], out: {}, no: { code: 'later', n: `Команду «${cmd.t}» ядро ещё не умеет`, go: 'again' } };
    const c = new Ctx(hero, rules, env);
    try {
        run(c, cmd);
        foes.foesTidy(c, hero.state);
        things.itemResTidy(c, hero);
    }
    catch (err) {
        if (err instanceof Refuse)
            return { hero, events: [], out: {}, no: refusal(err, cmd, c) };
        throw err;
    }
    const before = new Set(checkHero(hero, rules));
    const after = checkHero(c.h, rules).filter((e) => !before.has(e));
    if (after.length)
        return { hero, events: [], out: {}, no: { code: 'invalid', n: `Так нельзя: ${after[0]}`, go: 'again' } };
    return { hero: c.h, events: c.events, out: c.out };
}
function refusal(err, cmd, c) {
    const no = { code: err.code, n: err.n };
    if (err.need)
        no.need = err.need;
    else if (err.go)
        no.go = err.go;
    else
        no.go = goFor(err.code, cmd, { fight: c.st.turn });
    return no;
}
