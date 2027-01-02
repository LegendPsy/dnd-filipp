// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: engine/core/apply.js
import { ammoPick } from './ammo.js';
import { checkCommand } from '../format/messages.js';
import { checkHero } from '../format/hero.js';
import { tableOf } from '../format/allow.js';
import { makeRules } from '../format/check.js';
import { rollDie } from './dice.js';
import { Ctx, Refuse, d20Total } from './ctx.js';
import { goFor } from './go.js';
import { inspReroll } from './derive.js';
import * as life from './life.js';
import * as spend from './spend.js';
import * as time from './time.js';
import * as act from './actions.js';
import { vesselLook } from './vessel.js';
import { itemOffTidy } from './item-off.js';
import * as souls from './souls.js';
import { drakeName } from './drake.js';
import * as artificer from './artificer.js';
import { runeSet } from './runes.js';
import { shadeDrop, shadeNote } from './shades.js';
import { gmReset, gmSet } from './gm.js';
import * as things from './things.js';
import { tableSet } from './table.js';
import * as surge from './surge.js';
import { pickSet } from './repick.js';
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
    var _a, _b;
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
        const e = c.d20({ kind: 'skill', skill: cmd.skill }, { adv, advBy: advByOf(cmd, adv), of: cmd.skill, tags: cmd.tags, yes: cmd.yes, mod: f ? f.skills[cmd.skill].v : undefined, kind: 'skill', fail, dc: (_b = life.deedOf(c, cmd.tags)) === null || _b === void 0 ? void 0 : _b.rolls.dc });
        life.deedRoll(c, e);
        c.out.roll = e.id;
        return;
    }
    if (cmd.tool !== undefined && !sh.prof.tools.includes(cmd.tool))
        c.no('bad', 'Этим инструментом герой не владеет: бросьте обычную проверку характеристики');
    const e = c.d20({ kind: 'check', ab: cmd.ab, ...(cmd.tool ? { tool: cmd.tool } : {}) }, { adv, advBy: advByOf(cmd, adv), of: cmd.ab, tags: cmd.tags, yes: cmd.yes, mod: f ? f.mod[cmd.ab] + (sh.checks[cmd.ab] - sh.mod[cmd.ab]) : undefined, fail });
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
    const adv = [(_a = cmd.adv) !== null && _a !== void 0 ? _a : 0];
    if (cmd.insp)
        adv.push(act.inspAdv(c));
    const e = c.d20({ kind: 'init' }, { adv, advBy: advByOf(cmd, adv), of: 'init', yes: cmd.yes, mod: f ? f.mod.dex + (sh.init - sh.mod.dex) : undefined });
    if (c.st.turn)
        c.st.turn = { ...c.st.turn, init: e.total };
    if (!c.st.turn)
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
    const spell = c.rules.spells.get(cmd.via);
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
    if (e.kind === 'lvhp')
        c.no('hd', 'Кость хитов нового уровня не перебрасывается');
    if (cmd.via === 'insp') {
        const st = c.st;
        if (e.sum)
            c.no('not-this', 'Вдохновение перебрасывает ваш бросок, а не бросок призванного');
        if (!inspReroll(c.h, c.rules))
            c.no('book', 'По книге вдохновение даёт преимущество: включите его перед броском');
        if (!(st.insp > 0))
            c.no('no-insp', 'Вдохновения нет. Его даёт мастер');
        st.insp--;
        c.emit('insp', { n: st.insp });
    }
    else {
        if (!isD20)
            c.no('bad', 'Умения перебрасывают только к20');
        if (spell && spell.hook !== 'reroll-fail')
            c.no('not-this', `«${spell.n}» бросок не перебрасывает`);
        const why = act.rerollFits(c, cmd.via, e);
        if (why)
            c.no('not-this', why);
        c.viaReroll = true;
        if (spell)
            act.cast(c, { t: 'cast', spell: cmd.via, ...(cmd.cast || {}), opts: { ...(((_a = cmd.cast) === null || _a === void 0 ? void 0 : _a.opts) || {}), roll: cmd.roll } });
        else
            act.use(c, { t: 'use', act: cmd.via });
        c.viaReroll = false;
    }
    const old = e.dice[i];
    const adv = isD20 && cmd.via !== 'insp' && ((_d = ((_c = (_b = c.rules.acts.get(cmd.via)) === null || _b === void 0 ? void 0 : _b.a) !== null && _c !== void 0 ? _c : spell)) === null || _d === void 0 ? void 0 : _d.advReroll);
    const nv = adv ? Math.max(rollDie(old.d, c.src), rollDie(old.d, c.src)) : rollDie(old.d, c.src);
    e.dice[i] = { d: old.d, v: nv, was: old.v };
    delete e.take;
    e.re = (e.re || 0) + 1;
    if (isD20)
        d20Total(e);
    else {
        const sum = e.dice.reduce((s, x) => s + (e.min && x.v < e.min ? e.min : x.v), 0);
        e.total = Math.max(0, sum + e.mod);
    }
    if (cmd.via !== 'insp' && ((_f = (_e = c.rules.acts.get(cmd.via)) === null || _e === void 0 ? void 0 : _e.a) === null || _f === void 0 ? void 0 : _f.ifOk)) {
        e.back = [{ res: cmd.via, n: 1, by: cmd.via }];
        if (e.ok === false)
            act.dieBack(c, e);
    }
    c.emitRoll(e, true);
    c.out.roll = e.id;
    life.concAfterRoll(c, e);
    c.h.log = [...log];
}
function rollTake(c, cmd) {
    const log = c.h.log || [];
    const e = log.find((x) => x.id === cmd.roll);
    if (!e || e.nat === undefined)
        c.no('none', 'Такого броска к20 в журнале нет');
    if (!e.luck || e.dice.length < 2)
        c.no('not-this', 'Выбрать к20 можно у броска с Везунчиком: сначала потратьте очко удачи');
    if (e.then && log[log.length - 1] !== e)
        c.no('late', 'Выбрать к20 можно было только сразу после броска');
    if (!(Number.isInteger(cmd.die) && cmd.die >= 0 && cmd.die < e.dice.length))
        c.no('bad', 'Такого кубика в броске нет');
    e.take = cmd.die;
    e.re = (e.re || 0) + 1;
    d20Total(e);
    c.emitRoll(e, true);
    c.out.roll = e.id;
    life.concAfterRoll(c, e);
    c.h.log = [...log];
}
function rollAdv(c, cmd) {
    const log = c.h.log || [];
    const e = log.find((x) => x.id === cmd.roll);
    if (!e || e.nat === undefined || !e.dice.length)
        c.no('none', 'Такого броска к20 в журнале нет');
    if (e.luck)
        c.no('not-this', 'К этому броску уже добавлен к20 Везунчика: какой взять, выбираете вы');
    if (e.fate)
        c.no('not-this', 'Число этого броска задано заранее: преимущество и помеха его не меняют');
    if (e.then && log[log.length - 1] !== e)
        c.no('late', 'Поменять этот бросок можно было только сразу после него');
    const w = Math.sign(cmd.adv || 0);
    e.word = w;
    sway(c, e, 'слово мастера', w);
    c.h.log = [...log];
}
function sway(c, e, W, w) {
    var _a, _b, _c;
    const adv = (((_a = e.why) === null || _a === void 0 ? void 0 : _a.adv) || []).filter((n) => n !== W);
    const dis = (((_b = e.why) === null || _b === void 0 ? void 0 : _b.dis) || []).filter((n) => n !== W);
    if (w > 0)
        adv.push(W);
    if (w < 0)
        dis.push(W);
    const no = (_c = e.why) === null || _c === void 0 ? void 0 : _c.no;
    const up = w > 0 || (adv.length > 0 && !no);
    e.adv = up && dis.length ? 0 : up ? 1 : dis.length ? -1 : 0;
    const want = !e.adv ? 1 : e.adv > 0 && e.third ? 3 : 2;
    const spare = [...e.dice.splice(want).map((x) => ({ d: x.d, v: x.v })), ...(e.spare || [])];
    while (e.dice.length < want)
        e.dice.push(spare.shift() || { d: 20, v: rollDie(20, c.src) });
    if (spare.length)
        e.spare = spare;
    else
        delete e.spare;
    e.why = { ...(adv.length ? { adv } : {}), ...(dis.length ? { dis } : {}), ...(no ? { no } : {}) };
    if (!Object.keys(e.why).length)
        delete e.why;
    e.re = (e.re || 0) + 1;
    d20Total(e);
    c.emitRoll(e, true);
    c.out.roll = e.id;
    life.concAfterRoll(c, e);
}
function fightStart(c, cmd) {
    var _a;
    time.fightStart(c, cmd);
    if (!((_a = c.st.turn) === null || _a === void 0 ? void 0 : _a.surp) || c.st.turn.init === undefined || c.rules.play.surprise !== 'init-dis')
        return;
    const e = [...(c.h.log || [])].reverse().find((x) => x.kind === 'init');
    if (!(e === null || e === void 0 ? void 0 : e.dice.length) || e.luck || e.fate || e.total !== c.st.turn.init)
        return;
    sway(c, e, 'застали врасплох', -1);
    c.h.log = [...c.h.log];
}
const RUN = {
    'roll.check': rollCheck,
    'roll.save': rollSave,
    'roll.init': rollInit,
    'roll.death': (c, cmd) => {
        var _a;
        const adv = [(_a = cmd.adv) !== null && _a !== void 0 ? _a : 0];
        if (cmd.insp)
            adv.push(act.inspAdv(c));
        life.deathSave(c, { adv, advBy: advByOf(cmd, adv), yes: cmd.yes });
    },
    'roll.free': rollFree,
    attack: act.attack,
    cast: act.cast,
    ready: act.ready,
    'ready.go': (c) => act.readyGo(c),
    use: act.use,
    reroll,
    'roll.take': rollTake,
    'roll.adv': rollAdv,
    'res.set': things.resSet,
    'slot.set': things.slotSet,
    'hd.set': things.hdSet,
    'hp.damage': life.damage,
    'hp.heal': life.heal,
    'hp.temp': life.temp,
    'death.stable': (c) => life.stabilize(c),
    'death.revive': life.raise,
    'conc.drop': (c) => life.concDrop(c),
    'conc.check': life.concAsk,
    'act.end': life.actEnd,
    'act.leave': act.actLeave,
    'cond.on': life.condOn,
    'cond.off': life.condOff,
    'ill.on': life.illOn,
    'ill.off': life.illOff,
    'soul.name': souls.soulName,
    'soul.lose': souls.soulLose,
    stand: (c) => life.stand(c),
    'exh.set': life.exhSet,
    'rest.short': time.restShort,
    'rest.long': time.restLong,
    'fight.start': fightStart,
    'fight.end': (c) => time.fightEnd(c),
    'turn.start': (c, cmd) => time.turnStart(c, cmd),
    'turn.end': (c, cmd) => time.turnEnd(c, cmd),
    'time.pass': time.timePass,
    'item.add': things.itemAdd,
    'item.drop': things.itemDrop,
    'item.n': things.itemCount,
    'item.unpack': things.itemUnpack,
    'item.wear': things.itemWear,
    'item.off': things.itemOff,
    'item.ready': things.itemReady,
    'item.pick': things.itemPick,
    'ammo.pick': ammoPick,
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
    'drake.name': drakeName,
    'loved.set': things.lovedSet,
    'rune.set': runeSet,
    'row.pick': act.rowPick,
    'shade.note': shadeNote,
    'shade.drop': shadeDrop,
    'vessel.look': vesselLook,
    'eff.add': life.effAdd,
    'eff.spend': spend.effSpend,
    'die.back': act.dieBackCmd,
    'money.add': things.moneyAdd,
    'book.copy': things.bookCopy,
    'form.enter': act.formEnter,
    'form.leave': (c) => act.formLeave(c),
    'form.gear': act.formGear,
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
    'level.roll': things.levelRoll,
    'level.up': things.levelUp,
    'level.down': (c) => things.levelDown(c),
    'level.redo': things.levelRedo,
    'level.swap': things.levelSwap,
    'insp.set': things.inspSet,
    'house.set': things.houseSet,
    'table.set': tableSet,
    'gm.set': gmSet,
    'gm.reset': gmReset,
    'store.set': artificer.storeSet,
    'elixir.give': artificer.elixirGive,
    'mode.set': things.modeSet,
    'prep.set': time.prepSet,
    'pick.set': pickSet,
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
export function rulesOf(rules, hero) {
    if ((rules === null || rules === void 0 ? void 0 : rules.classes) instanceof Map)
        return tableOf(rules, hero);
    let r = built.get(rules);
    if (!r) {
        r = makeRules(rules);
        built.set(rules, r);
    }
    return r;
}
export function apply(hero, cmd, rulesIn, env = {}) {
    var _a, _b;
    const rules = rulesOf(rulesIn, hero);
    const bad = checkCommand(cmd);
    if (bad.length) {
        console.warn(bad[0]);
        return { hero, events: [], out: {}, no: { code: 'bad', n: 'Это не получилось: ошибка в приложении. Закройте окно и попробуйте ещё раз.', go: 'again' } };
    }
    if (cmd.t === 'undo')
        return { hero, events: [], out: {}, no: { code: 'journal', n: 'Отмена идёт через журнал шагов (journal.js)', go: 'undo' } };
    const run = RUN[cmd.t];
    if (!run)
        return { hero, events: [], out: {}, no: { code: 'later', n: `Команду «${cmd.t}» ядро ещё не умеет`, go: 'again' } };
    const c = new Ctx(hero, rules, env);
    const had = new Set(c.st.act || []);
    try {
        run(c, cmd);
        if (c.deed)
            life.otherDeed(c, had, cmd.act);
        if (c.harm && !cmd.t.startsWith('sum'))
            life.endOn(c, 'harm', (_a = c.out.cast) === null || _a === void 0 ? void 0 : _a.spell);
        if (c.dealt && !cmd.t.startsWith('sum'))
            life.endOn(c, 'my-dmg', cmd.spell);
        if (c.actedAny) {
            const was = new Set((hero.state.act || []).map((a) => a.id));
            const fresh = new Set((c.st.act || []).map((a) => a.id).filter((id) => !was.has(id) || id === cmd.act));
            if (c.acted)
                life.endOn(c, 'acted', undefined, fresh);
            life.endOn(c, 'acted-any', undefined, fresh);
        }
        if (((_b = c.st.turn) === null || _b === void 0 ? void 0 : _b.me) && c.st.turn.used) {
            if (c.events.some((e) => e.t === 'use' && String(e.act).startsWith('mm-')))
                c.st.turn.used.meta = true;
            else if (cmd.t === 'cast')
                delete c.st.turn.used.meta;
        }
        time.prepTidy(c, cmd);
        life.concTidy(c);
        life.wakeTidy(c, cmd);
        foes.foesTidy(c, hero.state);
        itemOffTidy(c, hero, life.endAct);
        things.itemResTidy(c, hero);
        artificer.seatTidy(c, life.endAct);
    }
    catch (err) {
        if (err instanceof Refuse)
            return { hero, events: [], out: {}, no: refusal(err, cmd, c) };
        throw err;
    }
    const errs = checkHero(c.h, c.rules);
    if (errs.length) {
        const before = new Set(checkHero(hero, rules));
        const after = errs.filter((e) => !before.has(e));
        if (after.length)
            return { hero, events: [], out: {}, no: { code: 'invalid', n: `Так нельзя: ${after[0].replace(/^[\w.[\]-]+: /, '')}`, go: 'again' } };
    }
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
