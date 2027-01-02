// @ts-check
// Действия ядра: apply(hero, command, rules, env) → {hero, events, out} или {hero, events: [], no}.
//
// Экран просит командой (dict.COMMANDS), ядро меняет героя по правилам D&D 2014 и сообщает события (dict.EVENTS),
// живая панель их играет. Герой на входе не меняется; случайность — только из env.src (честный кубик снаружи).
//
// Если сделать нельзя, ядро не молчит и не меняет героя: no = {code, n, go?, need?}, где n — что сделать
// (завет 9), go — куда ведёт нажатие, need — чего не хватает в команде (экран спросит и повторит).
// После каждой команды герой проверяется целиком (checkHero): новая ошибка — отказ, сохранение не портится.
//
// Отмена — в journal.js (шаги между нажатиями, журнал бросков не откатывается).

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

/** @typedef {import('./ctx.js').Ctx} C */

/**
 * @typedef {Object} Result
 * @property {any} hero        новый герой (при отказе — тот же)
 * @property {any[]} events    события для живой панели
 * @property {Record<string, any>} out  что экрану знать (номера бросков, итог атаки, выборы)
 * @property {{code:string, n:string, go?:string, need?:any}} [no]  отказ: что сделать
 */

// ——— броски ———

/** Бросок в облике зверя: тело зверя (Сила, Ловкость, Телосложение), свой ум. @param {C} c */
const formOf = (c) => {
  const sh = c.sheet();
  return c.st.form && sh.form && !sh.form.missing ? sh.form : null;
};

/**
 * Имена преимущества и помехи от экрана: слово мастера в лотке, вдохновение (его adv уже посчитан и потрачен — второй раз не звать).
 * @param {any} cmd @param {number[]} adv [слово мастера, вдохновение?]
 */
const advByOf = (cmd, adv) => [
  ...(cmd.adv ? [{ d: cmd.adv, n: 'слово мастера' }] : []),
  ...(cmd.insp && adv[1] ? [{ d: adv[1], n: 'вдохновение' }] : []),
];

/** roll.check {ab, skill?, tool?, adv?, tags?, insp?}. @param {C} c @param {any} cmd */
function rollCheck(c, cmd) {
  const f = formOf(c);
  const sh = c.sheet();
  const adv = [cmd.adv ?? 0];
  if (cmd.insp) adv.push(act.inspAdv(c));
  // проверка на зрение или слух: «проваливается сама» из подсказок состояний (Ослеплённый, Оглохший)
  const fail = !!cmd.sense && sh.hints.some((/** @type {any} */ h) => h.k === 'check.fail' && h.ask.includes(`sense:${cmd.sense}`));
  if (cmd.skill) {
    const ab = sh.skills[cmd.skill].ab;
    if (ab !== cmd.ab) c.no('bad', 'Навык и характеристика не совпадают');
    const e = c.d20({ kind: 'skill', skill: cmd.skill }, { adv, advBy: advByOf(cmd, adv), of: cmd.skill, tags: cmd.tags, yes: cmd.yes, mod: f ? f.skills[cmd.skill].v : undefined, kind: 'skill', fail, dc: life.deedOf(c, cmd.tags)?.rolls.dc });
    life.deedRoll(c, e);
    c.out.roll = e.id;
    return;
  }
  if (cmd.tool !== undefined && !sh.prof.tools.includes(cmd.tool)) c.no('bad', 'Этим инструментом герой не владеет: бросьте обычную проверку характеристики');
  const e = c.d20({ kind: 'check', ab: cmd.ab, ...(cmd.tool ? { tool: cmd.tool } : {}) }, { adv, advBy: advByOf(cmd, adv), of: cmd.ab, tags: cmd.tags, yes: cmd.yes, mod: f ? f.mod[cmd.ab] + (sh.checks[cmd.ab] - sh.mod[cmd.ab]) : undefined, fail });
  c.out.roll = e.id;
}

/** roll.save {ab, dc?, adv?, tags?, insp?}. @param {C} c @param {any} cmd */
function rollSave(c, cmd) {
  const f = formOf(c);
  const adv = [cmd.adv ?? 0];
  if (cmd.insp) adv.push(act.inspAdv(c));
  const e = c.d20({ kind: 'save', ab: cmd.ab }, { adv, advBy: advByOf(cmd, adv), of: cmd.ab, tags: cmd.tags, yes: cmd.yes, dc: cmd.dc, mod: f ? f.saves[cmd.ab].v : undefined });
  c.out.roll = e.id;
}

/** roll.init {adv?, insp?}: инициатива; в бою записывается, ресурсы «при инициативе» возвращаются. @param {C} c @param {any} cmd */
function rollInit(c, cmd) {
  const f = formOf(c);
  const sh = c.sheet();
  // инициатива — проверка Ловкости: вдохновение по книге даёт ей преимущество, как любой проверке
  const adv = [cmd.adv ?? 0];
  if (cmd.insp) adv.push(act.inspAdv(c));
  const e = c.d20({ kind: 'init' }, { adv, advBy: advByOf(cmd, adv), of: 'init', yes: cmd.yes, mod: f ? f.mod.dex + (sh.init - sh.mod.dex) : undefined });
  if (c.st.turn) c.st.turn = { ...c.st.turn, init: e.total };
  // «когда бросаете инициативу»: в бою это уже дал «Начать бой» (fightStart) — кубик мог бросить и мастер
  if (!c.st.turn) time.recharge(c, ['init']);
  c.out.roll = e.id;
}

/** roll.free {dice}: просто кости ('2d6 + 3'). @param {C} c @param {any} cmd */
function rollFree(c, cmd) {
  let e;
  try {
    e = c.dice(cmd.dice, { kind: 'free' });
  } catch {
    c.no('bad', 'Впишите кости так: 2d6 + 3');
  }
  c.out.roll = e.id;
}

/**
 * reroll {roll, die?, via}: перебросить кубик из журнала бросков.
 * via 'insp' — вдохновение-переброс (правило мастера insp_any или набор правил, act.inspReroll): один любой кубик любого броска;
 * via <id умения> — умение с переброском (Упорный, Волшебное указание): цена умения, кубик к20; via <id заклинания> — заклинание
 * (Переплести судьбу), cast — чем за него платят ({slot} или {via}), как у команды cast.
 * Новое значение берётся всегда, даже если хуже. Бросок с последствием (концентрация, спасбросок от смерти)
 * перебрасывается только сразу после него — последствие пересчитывается.
 * @param {C} c @param {any} cmd
 */
function reroll(c, cmd) {
  const log = c.h.log || [];
  const e = log.find((/** @type {any} */ x) => x.id === cmd.roll);
  if (!e) c.no('none', 'Этого броска уже нет в журнале');
  if (!e.dice.length) c.no('auto', 'Этот бросок провален сам, кубика нет');
  if (e.then && log[log.length - 1] !== e) c.no('late', 'Этот бросок перебросить можно было только сразу после него');
  const isD20 = e.nat !== undefined;
  const spell = c.rules.spells.get(cmd.via);
  let i = cmd.die;
  if (i === undefined) {
    if (isD20) i = e.dice.findIndex((/** @type {any} */ x) => !x.off);
    else if (e.dice.length === 1) i = 0;
    else c.no('need', 'Какой кубик перебросить?', { need: { field: 'die', n: 'Кубик', from: e.dice.map((/** @type {any} */ _x, /** @type {number} */ k) => k) } });
  }
  if (!(Number.isInteger(i) && i >= 0 && i < e.dice.length)) c.no('bad', 'Такого кубика в броске нет');
  if (e.kind === 'hd') c.no('hd', 'Кости хитов отдыха не перебрасываются');
  if (e.kind === 'lvhp') c.no('hd', 'Кость хитов нового уровня не перебрасывается');
  if (cmd.via === 'insp') {
    const st = c.st;
    // вдохновение — герою: бросок призванного им не перебросить
    if (e.sum) c.no('not-this', 'Вдохновение перебрасывает ваш бросок, а не бросок призванного');
    if (!inspReroll(c.h, c.rules)) c.no('book', 'По книге вдохновение даёт преимущество: включите его перед броском');
    if (!(st.insp > 0)) c.no('no-insp', 'Вдохновения нет. Его даёт мастер');
    st.insp--;
    c.emit('insp', { n: st.insp });
  } else {
    if (!isD20) c.no('bad', 'Умения перебрасывают только к20');
    if (spell && spell.hook !== 'reroll-fail') c.no('not-this', `«${spell.n}» бросок не перебрасывает`);
    // к какому броску это умение: «Ищущее заклинание» — только к атаке заклинанием, «Упорный» — к спасброску
    const why = act.rerollFits(c, cmd.via, e);
    if (why) c.no('not-this', why);
    c.viaReroll = true;
    // переброс бывает и заклинанием-реакцией (Переплести судьбу): чем за него платят — cast
    if (spell) act.cast(c, { t: 'cast', spell: cmd.via, ...(cmd.cast || {}), opts: { ...(cmd.cast?.opts || {}), roll: cmd.roll } });
    else act.use(c, { t: 'use', act: cmd.via });
    c.viaReroll = false;
  }
  const old = e.dice[i];
  // Мастер дуэлянт: переброс с преимуществом, берётся лучший из двух новых к20
  const adv = isD20 && cmd.via !== 'insp' && (c.rules.acts.get(cmd.via)?.a ?? spell)?.advReroll;
  const nv = adv ? Math.max(rollDie(old.d, c.src), rollDie(old.d, c.src)) : rollDie(old.d, c.src);
  e.dice[i] = { d: old.d, v: nv, was: old.v };
  delete e.take;
  e.re = (e.re || 0) + 1;
  if (isD20) d20Total(e);
  else {
    const sum = e.dice.reduce((/** @type {number} */ s, /** @type {any} */ x) => s + (e.min && x.v < e.min ? e.min : x.v), 0);
    e.total = Math.max(0, sum + e.mod);
  }
  // использование тратится, только если провал стал успехом (Драконье присутствие монаха): бросок помнит, что вернуть
  if (cmd.via !== 'insp' && c.rules.acts.get(cmd.via)?.a?.ifOk) {
    e.back = [{ res: cmd.via, n: 1, by: cmd.via }];
    if (e.ok === false) act.dieBack(c, e);
  }
  c.emitRoll(e, true);
  c.out.roll = e.id;
  // последствия (концентрация, спасбросок от смерти) решаются заново
  life.concAfterRoll(c, e);
  c.h.log = [...log];
}

/**
 * roll.take {roll, die}: Везунчик по книге — «вы сами выбираете, какой из к20 использовать». Ядро сразу берёт
 * наибольший; этой командой игрок берёт другой к20 того же броска (очко удачи уже потрачено, цены нет).
 * @param {C} c @param {any} cmd
 */
function rollTake(c, cmd) {
  const log = c.h.log || [];
  const e = log.find((/** @type {any} */ x) => x.id === cmd.roll);
  if (!e || e.nat === undefined) c.no('none', 'Такого броска к20 в журнале нет');
  if (!e.luck || e.dice.length < 2) c.no('not-this', 'Выбрать к20 можно у броска с Везунчиком: сначала потратьте очко удачи');
  if (e.then && log[log.length - 1] !== e) c.no('late', 'Выбрать к20 можно было только сразу после броска');
  if (!(Number.isInteger(cmd.die) && cmd.die >= 0 && cmd.die < e.dice.length)) c.no('bad', 'Такого кубика в броске нет');
  e.take = cmd.die;
  e.re = (e.re || 0) + 1;
  d20Total(e);
  c.emitRoll(e, true);
  c.out.roll = e.id;
  life.concAfterRoll(c, e);
  c.h.log = [...log];
}

/**
 * roll.adv {roll, adv}: слово мастера к лежащему броску к20 (−1 помеха, 0 обычный, 1 преимущество). Первый кубик остаётся,
 * второй докидывают или убирают; убранный помнит своё число, поэтому «убрал и вернул» нового кубика не даёт.
 * @param {C} c @param {any} cmd
 */
function rollAdv(c, cmd) {
  const log = c.h.log || [];
  const e = log.find((/** @type {any} */ x) => x.id === cmd.roll);
  if (!e || e.nat === undefined || !e.dice.length) c.no('none', 'Такого броска к20 в журнале нет');
  if (e.luck) c.no('not-this', 'К этому броску уже добавлен к20 Везунчика: какой взять, выбираете вы');
  if (e.fate) c.no('not-this', 'Число этого броска задано заранее: преимущество и помеха его не меняют');
  if (e.then && log[log.length - 1] !== e) c.no('late', 'Поменять этот бросок можно было только сразу после него');
  const w = Math.sign(cmd.adv || 0);
  e.word = w;
  sway(c, e, 'слово мастера', w);
  c.h.log = [...log];
}

/**
 * Преимущество или помеха от W у лежащего броска к20: прежнее от него же снимается, второй кубик докидывается или уходит.
 * @param {C} c @param {any} e @param {string} W от чего @param {number} w −1, 0 или 1
 */
function sway(c, e, W, w) {
  const adv = (e.why?.adv || []).filter((/** @type {string} */ n) => n !== W);
  const dis = (e.why?.dis || []).filter((/** @type {string} */ n) => n !== W);
  if (w > 0) adv.push(W);
  if (w < 0) dis.push(W);
  const no = e.why?.no;
  const up = w > 0 || (adv.length > 0 && !no);
  e.adv = up && dis.length ? 0 : up ? 1 : dis.length ? -1 : 0;
  // с «Эльфийской точностью» у преимущества три к20; убранные ждут в spare
  const want = !e.adv ? 1 : e.adv > 0 && e.third ? 3 : 2;
  const spare = [...e.dice.splice(want).map((/** @type {any} */ x) => ({ d: x.d, v: x.v })), ...(e.spare || [])];
  while (e.dice.length < want) e.dice.push(spare.shift() || { d: 20, v: rollDie(20, c.src) });
  if (spare.length) e.spare = spare; else delete e.spare;
  e.why = { ...(adv.length ? { adv } : {}), ...(dis.length ? { dis } : {}), ...(no ? { no } : {}) };
  if (!Object.keys(e.why).length) delete e.why;
  e.re = (e.re || 0) + 1;
  d20Total(e);
  c.emitRoll(e, true);
  c.out.roll = e.id;
  life.concAfterRoll(c, e);
}

/**
 * fight.start: о внезапности мастер мог сказать уже после броска инициативы. Там, где она — помеха на этот бросок
 * (play.surprise 'init-dis'), к брошенному докидывается второй кубик.
 * @param {C} c @param {any} cmd
 */
function fightStart(c, cmd) {
  time.fightStart(c, cmd);
  if (!c.st.turn?.surp || c.st.turn.init === undefined || c.rules.play.surprise !== 'init-dis') return;
  const e = [...(c.h.log || [])].reverse().find((/** @type {any} */ x) => x.kind === 'init');
  if (!e?.dice.length || e.luck || e.fate || e.total !== c.st.turn.init) return;
  sway(c, e, 'застали врасплох', -1);
  c.h.log = [...c.h.log];
}

// ——— таблица команд ———

/** @type {Record<string, (c:C, cmd:any) => void>} */
const RUN = {
  'roll.check': rollCheck,
  'roll.save': rollSave,
  'roll.init': rollInit,
  'roll.death': (c, cmd) => {
    // спасбросок от смерти — спасбросок: слово мастера и вдохновение по книге действуют и на него
    const adv = [cmd.adv ?? 0];
    if (cmd.insp) adv.push(act.inspAdv(c));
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

/** Правила один раз собираются в индексы (makeRules); собранные отдаются как есть. @type {WeakMap<object, any>} */
const built = new WeakMap();
/** Собранные правила этого героя (у каждого стола свои); сырой набор собирается один раз. @param {any} rules @param {any} hero */
export function rulesOf(rules, hero) {
  if (rules?.classes instanceof Map) return tableOf(rules, hero);
  let r = built.get(rules);
  if (!r) {
    r = makeRules(rules);
    built.set(rules, r);
  }
  return r;
}

/**
 * Выполнить команду экрана.
 * @param {any} hero запись героя (формат A3); не меняется
 * @param {any} cmd команда {t: 'cast', …} (dict.COMMANDS)
 * @param {any} rulesIn собранные правила (makeRules) или набор правил
 * @param {{src?: import('./dice.js').Source32, now?: number}} [env] src — источник честного кубика (по умолчанию crypto); now — время нажатия для истории бросков
 * @returns {Result}
 */
export function apply(hero, cmd, rulesIn, env = {}) {
  const rules = rulesOf(rulesIn, hero);
  const bad = checkCommand(cmd);
  // непонятная команда — наша ошибка: игроку служебные слова не показываем, они уходят в консоль
  if (bad.length) {
    console.warn(bad[0]);
    return { hero, events: [], out: {}, no: { code: 'bad', n: 'Это не получилось: ошибка в приложении. Закройте окно и попробуйте ещё раз.', go: 'again' } };
  }
  if (cmd.t === 'undo') return { hero, events: [], out: {}, no: { code: 'journal', n: 'Отмена идёт через журнал шагов (journal.js)', go: 'undo' } };
  const run = RUN[cmd.t];
  if (!run) return { hero, events: [], out: {}, no: { code: 'later', n: `Команду «${cmd.t}» ядро ещё не умеет`, go: 'again' } };
  const c = new Ctx(hero, rules, env);
  const had = new Set(c.st.act || []);
  try {
    run(c, cmd);
    if (c.deed) life.otherDeed(c, had, cmd.act);
    // нанёс урон или вынудил к спасброску (Психическая завеса спадает); удары призванных — не герой; само заклинание себя не обрывает
    if (c.harm && !cmd.t.startsWith('sum')) life.endOn(c, 'harm', c.out.cast?.spell);
    if (c.dealt && !cmd.t.startsWith('sum')) life.endOn(c, 'my-dmg', cmd.spell);
    // потратил действие или реакцию (Единство с тенями спадает); само это умение только начинается
    if (c.actedAny) {
      const was = new Set((hero.state.act || []).map((/** @type {any} */ a) => a.id));
      const fresh = new Set((c.st.act || []).map((/** @type {any} */ a) => a.id).filter((/** @type {string} */ id) => !was.has(id) || id === cmd.act));
      if (c.acted) life.endOn(c, 'acted', undefined, fresh);
      // невидимость «Дара ночного духа» кончается и от бонусного действия
      life.endOn(c, 'acted-any', undefined, fresh);
    }
    // последнее заклинание хода: с метамагией или нет (Звёздный шаг Астрального осколка)
    if (c.st.turn?.me && c.st.turn.used) {
      if (c.events.some((/** @type {any} */ e) => e.t === 'use' && String(e.act).startsWith('mm-'))) c.st.turn.used.meta = true;
      else if (cmd.t === 'cast') delete c.st.turn.used.meta;
    }
    time.prepTidy(c, cmd);
    life.concTidy(c);
    life.wakeTidy(c, cmd);
    foes.foesTidy(c, hero.state);
    itemOffTidy(c, hero, life.endAct);
    things.itemResTidy(c, hero);
    artificer.seatTidy(c, life.endAct);
  } catch (err) {
    if (err instanceof Refuse) return { hero, events: [], out: {}, no: refusal(err, cmd, c) };
    throw err;
  }
  // герой после команды не хуже, чем был: новая ошибка записи — отказ
  // (прежние ошибки нужны, только когда после команды ошибки есть: обычно их нет, и героя «до» заново не проверяем)
  const errs = checkHero(c.h, c.rules);
  if (errs.length) {
    const before = new Set(checkHero(hero, rules));
    const after = errs.filter((e) => !before.has(e));
    if (after.length) return { hero, events: [], out: {}, no: { code: 'invalid', n: `Так нельзя: ${after[0].replace(/^[\w.[\]-]+: /, '')}`, go: 'again' } };
  }
  return { hero: c.h, events: c.events, out: c.out };
}

/**
 * Отказ для экрана. Вопрос (need) кнопки не получает: экран сам спрашивает и повторяет шаг. Остальные отказы
 * всегда с кнопкой «что сделать»: свой go или по коду и команде (go.js).
 * @param {Refuse} err @param {any} cmd @param {Ctx} c
 */
function refusal(err, cmd, c) {
  /** @type {{code:string, n:string, go?:string, need?:any}} */
  const no = { code: err.code, n: err.n };
  if (err.need) no.need = err.need;
  else if (err.go) no.go = err.go;
  else no.go = goFor(err.code, cmd, { fight: c.st.turn });
  return no;
}
