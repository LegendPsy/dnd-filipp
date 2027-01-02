// @ts-check
// «Что можно сейчас» (тред Б1, карта механик К1): после события боя ядро говорит экрану, какие реакции, добавки
// и умения героя подходят прямо сейчас, сколько стоят, какая у них Сл и кость, и, если нельзя, что сделать.
//
//   offers(hero, {t: 'hit', atk: ['melee', 'weapon']}, rules)      по тебе попали рукопашной: Щит, Парирование…
//   offers(hero, {t: 'my-hit', with: 'longsword', crit}, rules)     ты попал: Божественная кара, Скрытая атака…
//   offers(hero, {t: 'damage', type: 'fire', n: 12}, rules)        тебя ранили огнём: Поглощение стихий, Адское возмездие…
//
// Ядро ничего не меняет: каждое предложение проверяется «пробным запуском» той же команды, что потом нажмёт игрок
// (use или cast) на копии героя. Поэтому «можно / нельзя и что сделать» всегда совпадает с тем, что ответит сама команда.
// Слова, которые ядро знать не может (цель — нежить? в 5 футах?), не решаются молча: они уходят в ask — вопрос игроку.

import * as D from '../format/dict.js';
import { Ctx, Refuse } from './ctx.js';
import { DICE_V, foeSides, cast, use, anyRollOk, spellHas, spellOwner } from './actions.js';
import { lessAlone } from './life.js';
import { rulesOf } from './apply.js';
import { whenFits, guessed, triggersOf, rowCtx, fitIf, condsText, foeMods, throwRow, kindFits, dieGiven, hitNat, faceWords, onBlow } from './when.js';
import { OTHER, foesOf, foeCtx, foeAdv } from './foes.js';
import { allyOffers } from './allies.js';
import { lowDice } from './after.js';
import { diceText } from './derive.js';
import { toDice } from '../format/formula.js';
import { spendable, spendMods, spendName, effSpend } from './spend.js';
import { ownersOf, shotCls, spellRow } from './whose.js';
import { bySlot, byCastSlot, hdWays, payWith, slotsBack, BACK_WORDS } from './slots.js';

/**
 * Одно предложение.
 * @typedef {Object} Offer
 * @property {string} id          умение (acts[].id) или заклинание
 * @property {'act'|'spell'|'spend'|'back'} kind   back — вернуть кость, которая не помогла
 * @property {string} n           имя
 * @property {string} cost        цена хода: reaction, bonus, free, auto …
 * @property {boolean} can        можно прямо сейчас
 * @property {boolean} [auto]     срабатывает само, нажимать не нужно (после попадания — само прибавится к урону)
 * @property {{code:string, n:string, go?:string}} [no]  нельзя: что сделать (завет 9)
 * @property {{field:string, n:string, from?:any[], words?:Record<string, string>}} [need]  можно, но команда ещё спросит (какой ячейкой, какой костью)
 * @property {string} [pay]       чем платить, если бесплатный раз потрачен (словами)
 * @property {string[]} [ask]     что ядро знать не может — спросить игрока (условие словами)
 * @property {any[]} [dmg]        урон [{d, t}] (числа посчитаны для предложенной ячейки или кости)
 * @property {any} [save]         спасбросок {ab, dc}
 * @property {string} [roll]      кость, которую бросают и называют вслух
 * @property {string} [heal]
 * @property {string} [thp]       временные хиты (selfCare)
 * @property {number[]} [slots]   какими ячейками можно (младшая — первой)
 * @property {string} [note]
 * @property {any} [cmd]          что прислать ядру: команда use / cast; после попадания — запись для attack {add}
 */

/**
 * Найти строку атаки героя: облик зверя, вещь по uid, оружие или заклинание по id (так же, как attack).
 * @param {any} sh лист @param {any} st state героя @param {string|undefined} id
 * @param {string|undefined} [cls] чьё заклинание, если его знают два класса (whose.js)
 */
export function attackRow(sh, st, id, cls) {
  if (!id) return null;
  if (sh.shot?.with === id) return sh.shot;
  const form = st.form && sh.form && !sh.form.missing ? sh.form : null;
  return (form && form.attacks.find((/** @type {any} */ a) => a.with === id))
    || sh.attacks.find((/** @type {any} */ a) => a.uid === id) || spellRow(sh, id, cls) || sh.attacks.find((/** @type {any} */ a) => a.with === id) || null;
}

/** Умения, которые меняют уже сделанный бросок из журнала (opts.roll): кость, ещё к20, успех, 20 на к20. */
export const AFTER_ROLL = new Set(['add-to-roll', 'lucky', 'roll-pass', 'roll-twenty']);

/**
 * Чем пункт меняет уже сделанный свой бросок: запись умения или заклинания-реакции с таким же крючком (Переплести судьбу,
 * Миг предвидения). Остальные заклинания броска не трогают — пусто. @param {any} rules @param {{kind: string, id: string}} o
 */
export function fixOf(rules, o) {
  if (o.kind !== 'spell') return rules.acts?.get?.(o.id)?.a;
  const rec = rules.spells?.get?.(o.id);
  return rec && (rec.hook === 'reroll-fail' || AFTER_ROLL.has(rec.hook)) ? rec : undefined;
}

/** Своя атака героя в событии (my-hit, attack, miss). @param {string} t */
const OWN_ATTACK = (t) => t === 'my-hit' || t === 'attack' || t === 'miss' || t === 'nat1';

/**
 * Добавка к попаданию другой ячейкой (кара сильнее): у умения ячейка в opts, у заклинания сразу после попадания — в самой добавке.
 * @param {any} cmd Offer.cmd на 'my-hit' @param {number} slot @returns {any}
 */
export const slotTo = (cmd, slot) => (cmd.spell ? { ...cmd, slot } : { ...cmd, opts: { ...cmd.opts, slot } });

/** Событие «бросок урона или лечения уже брошен» (ev.rolls — номера в журнале). @param {string} t */
export const AFTER_ROLLED = (t) => t === 'my-dmg' || t === 'my-heal';

/**
 * Что можно сейчас после события.
 * @param {any} hero @param {import('./when.js').FightEvent} ev @param {any} rulesIn собранные правила или набор
 * @returns {{list: Offer[], trig: string[], row?: any, plus?: Array<{id:string, n:string, v:number}>}}
 *   list: сначала то, что можно, потом «само», потом то, что сейчас нельзя (с подсказкой); trig — какими словами понято событие;
 *   plus — прибавки к урону по отмеченной цели (ev.foe), которые attack {foe} прибавит сам
 */
export function offers(hero, ev, rulesIn) {
  const rules = rulesOf(rulesIn, hero);
  const base = new Ctx(hero, rules, { src: () => 0 });
  const sh = base.sheet();
  const sub = base.subst();
  // после броска урона или лечения (my-dmg, my-heal): бросок уже в журнале, умения меняют его (Разрушительный гнев, Чаша звёзд)
  const after = AFTER_ROLLED(ev.t);
  const row0 = OWN_ATTACK(ev.t) || (after && !ev.spell) ? attackRow(sh, base.st, ev.with, ev.cls ?? shotCls(hero.log, ev.with)) : null;
  // метнули: добавки к дальнобойной атаке (кары рукопашной оружием к броску не идут)
  const row = row0 && (ev.throw || row0.away) && row0.throw ? throwRow(row0) : row0;
  // после своего заклинания (ev.t 'cast', ev.spell): умения «когда вы накладываете» узнают о нём всё
  const castRec = (ev.t === 'cast' || after) && ev.spell ? rules.spells.get(ev.spell) : null;
  /** @type {import('./mods.js').RollCtx & {full?: boolean}} */
  const ctx = row ? rowCtx(row) : castRec ? castCtx(castRec, sh, ev) : { atk: ev.atk ? new Set(ev.atk) : undefined, type: ev.type ? [ev.type] : undefined };
  const rolled = after ? (ev.rolls || []).map((id) => (hero.log || []).find((/** @type {any} */ x) => x.id === id)).filter(Boolean) : [];
  if (after) {
    // виды урона — те, что выпали на самом деле (кара грома к удару мечом — тоже звук)
    const types = [...new Set(rolled.filter((/** @type {any} */ x) => x.kind === 'dmg').map((/** @type {any} */ x) => x.tags?.[0]).filter(Boolean))];
    if (ev.t === 'my-dmg') ctx.type = types.length ? types : ctx.type;
    else {
      ctx.type = [];
      ctx.has = new Set(['heal']);
    }
  }
  // цель боя названа: отметки героя на ней ядро решает само (Сглаз по этой цели — само, по другой — не показывается)
  const foe = ev.foe !== undefined && (ev.foe === OTHER || foesOf(base.st).some((x) => x.id === ev.foe)) ? ev.foe : undefined;
  if (foe) Object.assign(ctx, foeCtx(base.st, foe));
  const nameOf = (/** @type {string} */ id) => rules.spells.get(id)?.n || rules.acts.get(id)?.a?.n || id;
  const trig = triggersOf(ev, ctx.atk);
  // проваленный спасбросок — это бросок концентрации: умения «только к концентрации» (Обостритель разума) к месту
  if (ev.t === 'fail-save' && ev.roll !== undefined && (hero.log || []).find((/** @type {any} */ x) => x.id === ev.roll)?.kind === 'conc') trig.add('fail-conc');
  // бросок призванного: из умений героя к месту только то, что меняет бросок другого существа (Знамение, Подчинение
  // удачи, Проблеск гениальности…); кости, данные герою, и его реакции-заклинания — не к этому броску
  const evRoll = ev.roll !== undefined ? (hero.log || []).find((/** @type {any} */ x) => x.id === ev.roll) : undefined;
  // характеристика спасброска известна по броску: «Сильные ноги» зайцегона — только к Ловкости
  if (evRoll?.kind === 'save' && !row && !castRec && D.ABILITIES.includes(evRoll.of)) ctx.ab = evRoll.of;
  // и навык проверки: «Сладкая улыбка» — к Харизме, «Магическая сила» — к Силе
  if (['check', 'skill', 'init'].includes(evRoll?.kind) && !row && !castRec) {
    ctx.ab = evRoll.kind === 'init' ? 'dex' : evRoll.ab ?? /** @type {any} */ (D.SKILLS)[evRoll.of]?.ab ?? (D.ABILITIES.includes(evRoll.of) ? evRoll.of : ctx.ab);
    if (evRoll.kind === 'skill') ctx.skill = evRoll.of;
  }
  const sumRoll = !!evRoll?.sum;
  const nat0 = ev.t === 'my-hit' && row ? hitNat(hero.log || [], row, ev.crit) : undefined;
  if (sumRoll) trig.add('other-roll');
  if (castRec && ev.t === 'cast') {
    if (castRec.dmg) trig.add('cast-dmg');
    if (castRec.save) trig.add('cast-save');
  }
  const free = (/** @type {number} */ min, /** @type {any[]} */ from = sh.slots) => from.filter((/** @type {any} */ s) => s.lvl >= min && s.left > 0).map((/** @type {any} */ s) => s.lvl);

  /** @type {Offer[]} */
  const list = [];
  /** Пробный запуск команды на копии героя: null — пройдёт; иначе отказ. @param {(c:Ctx) => void} fn */
  const dry = (fn) => {
    const c = new Ctx(hero, rules, { src: () => 0 });
    c._sheet = sh;
    try {
      fn(c);
      return null;
    } catch (err) {
      if (err instanceof Refuse) return err;
      throw err;
    }
  };
  /** @param {Offer} o @param {Refuse|null} r */
  const judge = (o, r) => {
    if (!r) return;
    if (r.code === 'need' && r.need && (r.need.from === undefined || r.need.from.length)) {
      o.need = r.need;
      return;
    }
    o.can = false;
    o.no = { code: r.code, n: r.n, ...(r.go ? { go: r.go } : {}) };
  };

  // ——— умения: класса, расы, черты, варианты, вещи, действующие эффекты ———
  const seen = new Set();
  for (const view of sh.acts) {
    if (seen.has(view.id)) continue;
    const raw = rules.acts.get(view.id)?.a || view;
    if (!whenFits(raw, trig)) continue;
    if (sumRoll && !anyRollOk(raw)) continue;
    // умение только к такому броску (Благословение бога войны — к атаке): к другому не показываем
    if (raw.kinds && evRoll && !kindFits(raw.kinds, evRoll)) continue;
    // переброс только маленького числа (Сверхбдительность: 9 и меньше)
    if (raw.hook === 'reroll-fail' && raw.to !== undefined && evRoll && !(evRoll.nat < raw.to)) continue;
    // кость приёма этому броску уже дана: второй раз не предлагаем
    if (evRoll && dieGiven(raw, evRoll, hero.log || [])) continue;
    // после заклинания: то, что меняет само заклинание (alter: Построение заклинаний, Перегрузка), выбирают до него;
    // «само» уже сработало при накладывании
    if ((castRec || after) && raw.cost === 'auto') continue;
    if (ev.t === 'cast' && raw.alter) continue;
    // условие «состояние» ложно (не в Ярости, не в свой ход): сейчас не к месту, не показываем
    if (view.ok === false) continue;
    const cond = raw.if ? sub.any(raw.if) : undefined;
    if (raw.if && typeof cond !== 'string') continue;
    const fit = fitIf(cond, ctx);
    // не та атака (кара — только рукопашная оружием): не показываем
    if (!fit.ok) continue;
    seen.add(view.id);
    /** @type {Offer} */
    const o = { id: view.id, kind: 'act', n: raw.n || view.src?.n || view.id, cost: raw.cost, can: true };
    // вид атаки или урона не назван, а умению он важен (Парирование: только от рукопашной): вопрос рядом с умением
    const guess = guessed(raw, ev, ctx.atk);
    // только когда на кубике атаки выпало столько (face: Меч остроты — 20, Зловещий Коготь — 19 и 20): широкий крит не помогает
    const face = raw.face !== undefined && ev.t === 'my-hit' ? (nat0 === undefined ? [`на к20 ${faceWords(raw.face)}`] : nat0 >= raw.face ? [] : null) : [];
    if (!face) continue;
    const asks = guess && !fit.ask.some((x) => x.startsWith(guess.split(':')[0] + ':')) ? [...fit.ask, guess] : fit.ask;
    if (asks.length || face.length) o.ask = [...condsText(asks, nameOf), ...face];
    if (view.dmg) o.dmg = view.dmg.map((/** @type {any} */ d) => ({ ...d, t: d.t === 'weapon' && row ? row.t : d.t }));
    if (view.save) o.save = view.save;
    if (view.roll) o.roll = view.roll;
    if (view.heal) o.heal = view.heal;
    if (raw.note) o.note = raw.note;
    /** @type {any} */
    const opts = {};
    // умение кладёт отметку на цель (Предпочтительный противник): цель события — она и есть
    if (raw.eff?.foe && foe) opts.foe = foe;
    // кость к уже сделанному броску (Направляемый удар, Любимчик богов): к броску события
    // и другие «после броска»: ещё к20 (Везунчик), провал стал успехом, к20 считается 20
    if ((AFTER_ROLL.has(raw.hook) || raw.ride) && ev.roll) opts.roll = ev.roll;
    // круг наложенного прорицания: ячейка возвращается ниже него
    if (raw.hook === 'divination-slot' && castRec) opts.lvl = Math.max(castRec.lvl, ev.slot ?? 0);
    // сила умения — по кругу ячейки только что наложенного заклинания (Адепт ограждения: временные хиты 2 × круг)
    if (ev.t === 'cast' && castRec && byCastSlot(raw)) opts.slot = Math.max(castRec.lvl, ev.slot ?? 0);
    // кости хитов по кругу ячейки наложенного заклинания (Целебная магия): без ячейки (заговор, бесплатный раз) не к месту
    if (castRec && ev.t === 'cast' && (raw.pay || []).some((/** @type {any} */ p) => p.lvl)) {
      if (!ev.slot || !castRec.lvl) continue;
      opts.lvl = ev.slot;
    }
    // после броска урона или лечения: броски события, заклинание и круг — умению (какой бросок менять, решает его код)
    if (after) Object.assign(opts, afterOpts(raw, ev, rolled, castRec?.lvl));
    // «урон того же вида» (Дар стойкости к стихиям): вид события известен — его и возвращают
    if (ev.t === 'damage' && ev.type && (view.dmg || []).some((/** @type {any} */ d) => Array.isArray(d.t) && d.t.includes(ev.type))) opts.type = ev.type;
    sayDice(o, raw, opts, sh);
    const paySlot = (raw.pay || []).find((/** @type {any} */ p) => p.slot !== undefined);
    if (paySlot) {
      const sl = free(paySlot.slot === 'any' ? 1 : paySlot.slot, paySlot.own ? sh.slots : sh.slotsPay);
      o.slots = sl;
      if (sl.length) opts.slot = sl[0];
    }
    if (raw.cost === 'auto') {
      o.auto = true;
    } else if (after && opts.dice && !opts.dice.length) {
      o.can = false;
      o.no = { code: 'nothing', n: 'Все кости лечения выпали не ниже среднего: перебрасывать нечего' };
    } else if (paySlot && !o.slots?.length) {
      o.can = false;
      const back = slotsBack(sh, paySlot.slot === 'any' ? 1 : paySlot.slot, paySlot.own);
      o.no = { code: 'no-slot', n: `Ячейки кончились. ${BACK_WORDS[back]}`, go: back === 'short' ? 'rest.short' : 'rest.long' };
    } else {
      // переброс (reroll-fail) сам кнопкой не жмётся: его зовёт команда reroll к броску события
      judge(o, dry((c) => { c.viaReroll = raw.hook === 'reroll-fail'; c.inDmg = raw.less !== undefined || raw.hook === 'soak-dmg'; c.moment = true; return use(c, { t: 'use', act: view.id, opts }); }));
    }
    // вид урона умение нашло само (Наполненные удары: сущность дрейка)
    if (raw.hook === 'drake-strike' && opts.type && o.dmg) o.dmg = o.dmg.map((/** @type {any} */ d) => ({ ...d, t: opts.type }));
    // бесплатный раз потрачен, есть другая оплата (Раздирание разума — три кости): к попаданию — сразу с ней, цена названа
    if (o.need?.field === 'alt' && ev.t === 'my-hit') {
      opts.alt = true;
      o.pay = o.need.words?.true;
      delete o.need;
      judge(o, dry((c) => { c.moment = true; return use(c, { t: 'use', act: view.id, opts }); }));
    }
    const optsOut = Object.keys(opts).length ? { opts } : {};
    // после своего попадания или промаха — запись для attack {add}, иначе — команда use
    o.cmd = ev.t === 'my-hit' || ev.t === 'miss' ? { act: view.id, ...optsOut } : { t: 'use', act: view.id, ...optsOut };
    // «урон меньше на выпавшее» (Парирование) отмечают вместе с уроном: сколько пришло, впишет экран, если событие не знает
    if (raw.less !== undefined && !lessAlone(raw, view)) o.cmd = { t: 'hp.damage', ...(ev.n !== undefined ? { n: ev.n } : {}), ...(ev.type ? { type: ev.type } : {}), dodge: true, by: view.id, ...optsOut };
    list.push(o);
  }

  // ——— кости, которые герой тратит сам (Вдохновение барда, Указание; eff.spend): к броску события, пока не объявлен итог ———
  const spendRolls = sumRoll ? [] : ev.roll !== undefined ? [(hero.log || []).find((/** @type {any} */ x) => x.id === ev.roll)].filter(Boolean) : ev.t === 'my-dmg' ? rolled : [];
  for (const { a, rec } of spendRolls.length ? spendable(rules, base.st) : []) {
    const e = spendRolls.find((/** @type {any} */ x) => spendMods(rec.eff, x, sh).length);
    if (!e) continue;
    const mods = spendMods(rec.eff, e, sh);
    const n = spendName(a, rec, rules);
    /** @type {Offer} */
    const o = { id: a.id, kind: 'spend', n, cost: 'free', can: true, roll: mods.map((m) => String(m.v)).join(' + '), note: rec.eff.once ? 'прибавится к этому броску, эффект уйдёт' : 'прибавится к этому броску' };
    o.cmd = { t: 'eff.spend', id: a.id, roll: e.id };
    judge(o, dry((c) => effSpend(c, o.cmd)));
    list.push(o);
  }

  // кость, которая тратится, только если бросок удался: всё равно не вышло — она возвращается (после промаха сама)
  if (evRoll?.back && (ev.t === 'miss' || ev.t === 'fail-check')) {
    const n = nameOf(evRoll.back[0].by);
    const what = evRoll.back[0].res === evRoll.back[0].by ? 'использование' : 'кость';
    list.push({ id: 'die-back', kind: 'back', n: `Не помогло: вернуть ${what}`, cost: 'free', can: true, ...(ev.t === 'miss' ? { auto: true } : {}), note: `«${n}»: ${what} тратится, только если бросок удался`, cmd: { t: 'die.back', roll: evRoll.id } });
  }

  /** Заклинание сразу после попадания: пункт на каждый вариант, урон — каким его даст наименьшая ячейка. @param {any} rec @param {any} s @returns {Offer[]} */
  const blowOffers = (rec, s) => (rec.eff?.pick || [null]).map((/** @type {any} */ w) => {
    const pay = payWith(sh, rules, rec);
    const { t: _t, spell: _s, ...how } = /** @type {any} */ (pay.cmd || {});
    /** @type {Offer} */
    const o = { id: w ? `${s.id}:${w.id}` : s.id, kind: 'spell', n: w && w !== rec.eff.pick[0] ? `${rec.n}: ${w.n.toLowerCase()}` : rec.n, cost: s.time ?? rec.time, can: true, ...(rec.note ? { note: rec.note } : {}) };
    const cmd = { spell: s.id, ...how, ...(w ? { opts: { way: w.id } } : {}) };
    if (pay.slots) o.slots = pay.slots;
    judge(o, dry((c) => {
      c.moment = true;
      cast(c, { t: 'cast', ...cmd });
      const act = c.sheet().acts.find((/** @type {any} */ a) => { const raw = rules.acts.get(a.id)?.a; return a.from === s.id && raw?.next && whenFits(raw, trig); });
      if (act?.dmg) o.dmg = act.dmg;
      if (act?.save) o.save = act.save;
    }));
    o.cmd = cmd;
    return o;
  });

  // ——— заклинания-реакции героя (Щит, Поглощение стихий, Контрзаклинание…) ———
  const spellSeen = new Set();
  for (const s of castRec || after || sumRoll ? [] : sh.spells) {
    if (spellSeen.has(s.id)) continue;
    const rec = rules.spells.get(s.id);
    if (!rec || !whenFits(rec, trig)) continue;
    spellSeen.add(s.id);
    // сразу после попадания (кары 2024 года): команда — добавка к урону, вариант («по нежити») — свой пункт
    if (ev.t === 'my-hit' || (ev.t === 'miss' && onBlow(rec))) {
      if (!fitIf(rec.if, ctx).ok) continue;
      list.push(...blowOffers(rec, s));
      continue;
    }
    /** @type {Offer} */
    const o = { id: s.id, kind: 'spell', n: rec.n, cost: s.time ?? rec.time, can: true };
    const srow = spellRow(sh, s.id, s.cls);
    if (srow?.dmg) o.dmg = [{ d: srow.dmg, t: srow.t }];
    if (rec.save) o.save = { ab: rec.save.ab, dc: s.dc };
    if (rec.note) o.note = rec.note;
    const guess = guessed(rec, ev, ctx.atk);
    if (guess) o.ask = condsText([guess], nameOf);
    /** @type {any} */
    const cmd = { t: 'cast', spell: s.id };
    // чем платит, решает то же место, что у самой команды: бесплатный раз, ячейка договора, обычная
    const pay = payWith(sh, rules, rec);
    if (pay.slots) o.slots = pay.slots;
    Object.assign(cmd, pay.cmd);
    // заклинание меняет сам бросок события: какой, ядро знает; переброс идёт своей командой, как у умений
    const fix = ev.roll !== undefined && fixOf(rules, o);
    if (fix && evRoll?.sum) continue;
    if (fix) cmd.opts = { ...cmd.opts, roll: ev.roll };
    judge(o, dry((c) => { c.inDmg = rec.less !== undefined; c.viaReroll = fix?.hook === 'reroll-fail'; return cast(c, cmd); }));
    o.cmd = fix?.hook === 'reroll-fail' ? { t: 'reroll', roll: ev.roll, via: s.id, ...(Object.keys(pay.cmd || {}).length ? { cast: pay.cmd } : {}) } : cmd;
    // уменьшает урон: отмечают вместе с самим уроном
    if (rec.less !== undefined) {
      if (rec.roll) o.roll = diceText(toDice(sub(rec.roll), base.vars({ cls: s.cls }, { slot: pay.lvl })));
      o.cmd = { t: 'hp.damage', ...(ev.n !== undefined ? { n: ev.n } : {}), ...(ev.type ? { type: ev.type } : {}), dodge: true, by: s.id };
    }
    list.push(o);
  }

  // на эту атаку приём уже взят (Точная атака, Финт): второй к ней не предлагается
  const oneUsed = ev.t === 'my-hit' ? [...(evRoll?.one || []), ...(hero.state.ride && row && hero.state.ride.with === (row.uid || row.with) ? [hero.state.ride.by] : [])].map((id) => rules.acts.get(id)?.a?.hitOne) : [];
  for (let i = list.length - 1; i >= 0 && oneUsed.length; i--) {
    const one = rules.acts.get(list[i].id)?.a?.hitOne;
    if (one && oneUsed.includes(one)) list.splice(i, 1);
  }
  // «сразу после Скрытой атаки» (Могильные вопли): к этой атаке Скрытая не подходит — и это не к месту
  for (let i = list.length - 1; i >= 0; i--) {
    const by = rules.acts.get(list[i].id)?.a?.needs;
    if (by && !list.some((x) => x.id === by && x.can)) list.splice(i, 1);
  }

  // к20 атаки уже лежит: то, что делают вместо броска (Ищущая, Пронзающая стрела: цель сама спасается), к нему не относится
  if (ev.t === 'attack' && evRoll?.kind === 'attack') {
    for (let i = list.length - 1; i >= 0; i--) {
      const raw = list[i].kind === 'act' ? rules.acts.get(list[i].id)?.a : undefined;
      if (raw?.save && !raw.ride && !raw.hook && [].concat(raw.when).join() === 'attack') list.splice(i, 1);
    }
  }

  // на к20 атаки выпала единица: это промах при любых прибавках. К месту только то, что меняет сам к20 (Везунчик), а после
  // промаха ещё переброс и «промах стал попаданием»; кости к итогу пропали бы зря
  if (evRoll?.kind === 'attack' && evRoll.fumble && (ev.t === 'attack' || ev.t === 'miss')) {
    for (let i = list.length - 1; i >= 0; i--) {
      const o = list[i];
      const raw = o.kind === 'act' ? rules.acts.get(o.id)?.a : undefined;
      const adds = o.kind === 'spend' || raw?.hook === 'add-to-roll' || (ev.t === 'attack' && raw?.hook !== 'lucky');
      if (adds && !o.auto) list.splice(i, 1);
    }
  }

  const rank = (/** @type {Offer} */ o) => (!o.can ? 2 : o.auto ? 1 : 0);
  list.sort((a, b) => rank(a) - rank(b));
  // прибавка к урону по отмеченной цели из изменений эффекта (Проклятие Ведьмовского клинка: + бонус мастерства) — сама
  /** @type {Array<{id:string, n:string, v:number}>} */
  const plus = [];
  if (foe && row && ev.t === 'my-hit') {
    const kind = row.kind === 'spell' ? 'spell' : 'weapon';
    const keys = ['dmg.all', `dmg.${kind}`, ...(row.range ? [`dmg.${row.range}`, `dmg.${row.range}-${kind}`] : [])];
    for (const h of foeMods(sh, keys, ctx)) {
      const v = sh.valueOf(h);
      if (v) plus.push({ id: h.src.id, n: h.src.n || nameOf(h.src.id), v });
    }
  }
  return { list, trig: [...trig], ...(row ? { row } : {}), ...(plus.length ? { plus } : {}) };
}

/**
 * События вокруг героя, на которые экран сам не узнает (союзника атакуют, кто-то накладывает заклинание, рядом умирает существо):
 * игрок говорит «это случилось», ядро отвечает, что можно (offers). Остальное экран спрашивает сам в свой момент
 * (по вам попали, вас ранили, вы попали, промах, начало хода, после заклинания, проваленный спасбросок).
 */
export const AROUND = ['attacked', 'missed-me', 'ally-attacked', 'ally-hit', 'ally-damage', 'see-cast', 'other-roll', 'adv-roll',
  'enemy-leaves', 'enter-reach', 'near-enter', 'start-turn-near', 'end-turn-near', 'near-death', 'kill', 'fall', 'pushed', 'ally-pushed',
  'save', 'charm-try', 'magic-missile', 'ally-save', 'ally-fail', 'check-or-save', 'foe-attacks', 'echo-gone', 'enter-flame', 'i-spoke', 'move'];

/**
 * На какие события вокруг у героя есть ответ (умение или заклинание с таким when, и условие-состояние не ложно).
 * @param {any} hero @param {any} rulesIn
 * @returns {Array<{t: string, n: string, names: string[], zone?: string[]}>} n — событие словами (без пояснения в скобках); names — чем можно ответить;
 *   t 'zone' — своя область с уроном: zone — id заклинаний для zone.hit
 */
export function moments(hero, rulesIn) {
  const rules = rulesOf(rulesIn, hero);
  const sh = new Ctx(hero, rules, { src: () => 0 }).sheet();
  /** @type {Map<string, Set<string>>} */
  const by = new Map();
  const put = (/** @type {string} */ t, /** @type {string} */ n) => {
    if (!AROUND.includes(t)) return;
    if (!by.has(t)) by.set(t, new Set());
    by.get(t)?.add(n);
  };
  for (const view of sh.acts) {
    if (view.ok === false) continue;
    const raw = rules.acts.get(view.id)?.a || view;
    for (const t of [].concat(raw.when ?? [])) put(t, raw.n || view.src?.n || view.id);
  }
  for (const s of sh.spells) {
    const rec = rules.spells.get(s.id);
    for (const t of [].concat(rec?.when ?? [])) put(t, rec.n);
  }
  /** @type {Array<{t: string, n: string, names: string[], zone?: string[]}>} */
  const list = AROUND.filter((t) => by.has(t)).map((t) => ({ t, n: triggerText(t).replace(/\s*\(.*\)$/, ''), names: [...(by.get(t) || [])] }));
  // своя область с уроном (Лунный луч, Духовные стражи): кто-то вошёл в неё или начал там ход — zone.hit
  const zones = (hero.state?.act || []).filter((/** @type {any} */ a) => a.src === 'spell' && rules.spells.get(a.id)?.zone).map((/** @type {any} */ a) => rules.spells.get(a.id));
  if (zones.length) list.push({ t: 'zone', n: [...new Set(zones.map((s) => zoneWhen(s).it))].join('; '), names: zones.map((s) => s.n), zone: zones.map((s) => s.id) });
  return list;
}

/** Когда бьёт область заклинания, словами: «оказался в области или закончил в ней ход» (zoneAt 'end') или «вошёл или начал ход». @param {any} rec */
export const zoneWhen = (rec) => (rec.zoneAt === 'end'
  ? { it: 'существо оказалось в вашей области или закончило в ней ход', who: 'оказался в области или закончил в ней ход' }
  : { it: 'существо вошло в вашу область или начало в ней ход', who: 'вошёл в область или начал в ней ход' });

/**
 * Что прислать умению после броска: броски события (rolls), заклинание и круг; переброс лечения — какие кости (ниже среднего).
 * @param {any} raw @param {any} ev @param {any[]} rolled записи журнала
 * @param {number} [own] круг самого заклинания: бесплатное наложение (от черты, вещи) ячейки не называет
 */
function afterOpts(raw, ev, rolled, own) {
  /** @type {any} */
  const o = { rolls: rolled.map((x) => x.id) };
  if (ev.spell) o.spell = ev.spell;
  if (ev.slot || own) o.lvl = ev.slot || own;
  if ((raw.alter || []).some((/** @type {any} */ a) => a.k === 'heal.reroll')) {
    const e = rolled.find((x) => x.kind === 'heal');
    if (e) {
      o.roll = e.id;
      o.dice = lowDice(e);
    }
  }
  return o;
}

/**
 * Кости предложения числом, а не формулой: «(n)d(die)» за кости хитов — «3d6», когда известно, сколько их уйдёт; решает
 * игрок — «1d6 за каждую». Формула целиком до экрана не доходит (ОЩ-39).
 * @param {any} o предложение @param {any} raw @param {any} opts @param {any} sh
 */
function sayDice(o, raw, opts, sh) {
  const p = (raw.pay || []).find((/** @type {any} */ x) => x.hd === 'n' || x.n === 'n' || x.charges === 'n');
  if (!p) return;
  const n = p.lvl ? opts.lvl : opts.n;
  const way = opts.hd ?? [...hdWays(sh.hd, n || 1).keys()][0];
  const die = typeof way === 'number' ? way : Math.max(0, ...Object.keys(sh.hd || {}).map(Number));
  const say = (/** @type {any} */ d) => {
    const t = String(d);
    if (!/\(n\)d/.test(t)) return d;
    if (n && typeof way === 'string') return t.replace('(n)d(die)', way.replaceAll('+', ' + '));
    const s = t.replace('(die)', String(die)).replace('(n)d', `${n || 1}d`);
    return n ? s : s.replace(/^1d(\d+)/, '1d$1 за каждую');
  };
  if (o.dmg) o.dmg = o.dmg.map((/** @type {any} */ d) => ({ ...d, d: say(d.d) }));
  if (o.heal) o.heal = say(o.heal);
}

/** Слово события по-русски (для подписи над предложениями). @param {string} t */
export function triggerText(t) {
  return D.TRIGGERS[t] || t;
}

/**
 * Что известно о только что наложенном заклинании для условий умений «когда вы накладываете».
 * @param {any} rec @param {any} sh @param {any} ev {spell, cls?, slot?, type?} @returns {import('./mods.js').RollCtx & {full?: boolean}}
 */
function castCtx(rec, sh, ev) {
  const entry = ownersOf(sh, rec.id).find((x) => x.cls === ev.cls) || sh.spells.find((/** @type {any} */ x) => x.id === rec.id);
  const types = (rec.dmg || []).flatMap((/** @type {any} */ d) => [].concat(d.t)).filter((/** @type {any} */ t) => typeof t === 'string' && D.DAMAGE[/** @type {keyof typeof D.DAMAGE} */ (t)]);
  return {
    full: true, spell: true, spellId: rec.id, cls: entry?.cls, lvl: ev.slot ?? rec.lvl, school: rec.school, has: spellHas(rec), time: rec.time, ...(ev.via === 'res' || (ev.via === 'free' && rec.lvl > 0) ? { gratis: true } : {}), ...(rec.lvl > 0 && bySlot(ev.via, entry) ? { slotted: true } : {}),
    type: ev.type ? [ev.type] : types, atk: new Set(rec.atk ? ['spell', rec.atk.startsWith('melee') ? 'melee' : 'ranged'] : []), weapon: new Set(),
  };
}

/**
 * Что можно сделать союзнику сейчас (Поле боя): лечение, снятие состояния, усиление — только подходящее ему.
 * @param {any} hero @param {string} ally id союзника @param {any} rulesIn
 */
export function allyOffersOf(hero, ally, rulesIn) {
  return allyOffers(hero, ally, rulesOf(rulesIn, hero), cast, use);
}

/**
 * Атака по цели заранее (Поле боя, записка о выбранной цели): бонус броска, урон оружия или заклинания, добавки,
 * которые придут сами (Сглаз, Метка охотника, лишние кости), прибавки по отмеченной цели, преимущество от её состояний.
 * Ничего не бросает и не меняет.
 * @param {any} hero @param {{with: string, cls?: string, foe?: string}} q cls — чьё заклинание, если его знают два класса @param {any} rulesIn
 * @returns {{hit: number, dmg: Array<{d: string, t?: string, n?: string}>, plus: Array<{n: string, v: number}>, adv: number, why: string[], critNear?: boolean, autoCrit?: string} | null}
 */
export function hitPlan(hero, q, rulesIn) {
  const rules = rulesOf(rulesIn, hero);
  const base = new Ctx(hero, rules, { src: () => 0 });
  const sh = base.sheet();
  const row = attackRow(sh, base.st, q.with, q.cls);
  if (!row) return null;
  /** @type {Array<{d: string, t?: string, n?: string}>} */
  const dmg = [];
  if (row.dmg) dmg.push({ d: String(row.dmg), t: Array.isArray(row.t) ? row.t[0] : row.t });
  for (const x of row.extra || []) dmg.push({ d: x.d, t: x.t || (Array.isArray(row.t) ? row.t[0] : row.t), n: x.n || rules.spells.get(x.from)?.n || rules.acts.get(x.from)?.a?.n });
  const foe = q.foe !== undefined && (q.foe === OTHER || foesOf(base.st).some((x) => x.id === q.foe)) ? q.foe : undefined;
  const o = offers(hero, { t: 'my-hit', with: q.with, cls: row.cls, ...(foe ? { foe } : {}) }, rules);
  for (const x of o.list) if (x.auto && x.can && !x.ask && x.dmg) for (const d of x.dmg) dmg.push({ d: d.d, t: d.t, n: x.n });
  /** @type {string[]} */
  const why = [];
  /** @type {any} */
  const out = { hit: row.hit, dmg, plus: (o.plus || []).map((p) => ({ n: p.n, v: p.v })), adv: 0, why };
  if (foe) {
    const ctx = { ...rowCtx(row), ...foeCtx(base.st, foe) };
    const range = row.range;
    const advKeys = ['adv.d20', 'adv.attack', ...(range ? [`adv.attack-${range}`] : [])];
    const fa = foeAdv(base.st, foe, row, rules, sh);
    const a = [...fa.adv];
    why.push(...fa.why);
    for (const h of foeMods(sh, advKeys, ctx)) { a.push(1); why.push(`${h.src.n || nameOfSrc(rules, h.src.id)}: преимущество`); }
    for (const h of foeMods(sh, advKeys.map((k) => k.replace('adv.', 'dis.')), ctx)) { a.push(-1); why.push(`${h.src.n || nameOfSrc(rules, h.src.id)}: помеха`); }
    out.adv = a.some((x) => x > 0) && !a.some((x) => x < 0) ? 1 : a.some((x) => x < 0) && !a.some((x) => x > 0) ? -1 : 0;
    if (fa.critNear) out.critNear = true;
    for (const view of sh.acts) {
      const raw = rules.acts.get(view.id)?.a;
      if (!raw?.crit || view.ok === false || !whenFits(raw, new Set(['my-hit']))) continue;
      const cond = raw.if ? base.subst().any(raw.if) : undefined;
      const fit = fitIf(typeof cond === 'string' ? cond : undefined, ctx);
      if (fit.ok && !fit.ask.length) out.autoCrit = raw.n || view.id;
    }
  }
  return out;
}

/**
 * Что удар получает от метки на цели (Метка охотника, Сглаз, Клятва вражды): разница между ударом по отмеченному и по
 * другому. Нет разницы — null: эта атака метку не замечает (Метка охотника и заклинание).
 * @param {any} hero @param {{with: string, foe: string}} q @param {any} rulesIn
 * @returns {{dice: string[], plus: number, adv: boolean, crit: boolean} | null} dice — кости урона сверху
 */
export function markGain(hero, q, rulesIn) {
  // заклинание без броска атаки не «попадает»: Сглаз и Метка охотника ждут попадания и ему не помогают. Ему помогает
  // только то, что прибавляют к любому урону (my-dmg: Предречённая гибель), и прибавляют это после броска (ОЩ-189)
  const rules = rulesOf(rulesIn, hero), rec = rules.spells.get(q.with);
  const own = attackRow(new Ctx(hero, rules, { src: () => 0 }).sheet(), hero.state || {}, q.with);
  const event = rec && own?.kind === 'spell' && !rec.atk ? { t: 'my-dmg', spell: q.with, rolls: [] } : null;
  const none = { dmg: [], plus: [], adv: 0, autoCrit: '', critNear: false };
  const on = event ? none : hitPlan(hero, q, rulesIn), off = event ? none : hitPlan(hero, { ...q, foe: OTHER }, rulesIn);
  if (!on || !off) return null;
  // добавка, которую отмечают сами (Добыча убийцы), в hitPlan не входит, но от метки зависит так же
  const byHand = (/** @type {string} */ foe) => offers(hero, /** @type {any} */ (event ? { ...event, foe } : { t: 'my-hit', with: q.with, foe }), rulesIn).list
    .filter((x) => x.can && !x.auto && x.dmg).flatMap((x) => (x.dmg || []).map((/** @type {any} */ d) => ({ d: d.d, n: x.n })));
  const mine = [...on.dmg, ...byHand(q.foe)], rest = [...off.dmg, ...byHand(OTHER)].map((x) => `${x.n}|${x.d}`);
  const dice = mine.filter((x) => !rest.includes(`${x.n}|${x.d}`)).map((x) => String(x.d));
  const sum = (/** @type {{v: number}[]} */ l) => l.reduce((n, x) => n + x.v, 0);
  const out = { dice, plus: sum(on.plus) - sum(off.plus), adv: on.adv > off.adv, crit: (!!on.autoCrit && !off.autoCrit) || (!!on.critNear && !off.critNear) };
  return dice.length || out.plus || out.adv || out.crit ? out : null;
}

/** Имя умения или заклинания по id. @param {any} rules @param {string} id */
export function nameOfSrc(rules, id) {
  return rules.spells.get(id)?.n || rules.acts.get(id)?.a?.n || rules.items?.get?.(id)?.n || id;
}

/**
 * Что герой может сделать для себя сам прямо сейчас: лечение (kind 'heal') или временные хиты (kind 'temp').
 * Заклинания героя, умения (класса, расы, черт), вещи (зелья, свитки, вещи с зарядами и заклинаниями).
 * Только то, на что ЕСТЬ ресурс (Алексей 2026-12-13: «нет ячейки — его нет в списке»): каждая строка проверена пробным
 * запуском той же команды на копии героя; отказ — строки нет вовсе. need (какой костью, сколько единиц) — остаётся,
 * команда спросит при нажатии. Срабатывающее само и ответы на события (when) сюда не входят: это не «сделать для себя».
 * @param {any} hero @param {'heal'|'temp'} kind @param {any} rulesIn
 * @returns {Offer[]} slots — все круги, которыми можно (кнопка на каждый); cmd — команда для младшего
 */
export function selfCare(hero, kind, rulesIn) {
  const rules = rulesOf(rulesIn, hero);
  const base = new Ctx(hero, rules, { src: () => 0 });
  const sh = base.sheet();
  const field = kind === 'heal' ? 'heal' : 'thp';
  /** @param {(c: Ctx) => void} fn @returns {Refuse|null} */
  const dry = (fn) => {
    const c = new Ctx(hero, rules, { src: () => 0 });
    c._sheet = sh;
    try {
      fn(c);
      return null;
    } catch (err) {
      if (err instanceof Refuse) return err;
      throw err;
    }
  };
  /** Пройдёт ли команда: да, или да с вопросом (need). @param {Refuse|null} r */
  const ok = (r) => !r || (r.code === 'need' && !!r.need && (r.need.from === undefined || r.need.from.length > 0));
  /** Заклинание годится себе: лечит или даёт временные хиты, не призыв, не облик, не область вокруг. @param {any} rec */
  const fits = (rec) => !!rec && !!rec[field] && !rec.summon && !rec.form && !rec.zone && !rec.when && rec.tgt?.self !== false;
  const sub = base.subst();
  /** Кости формулы строкой для владельца и круга: '1d8 + 3'. @param {string} f @param {any} owner @param {any} [more] */
  const diceAt = (f, owner, more) => {
    try {
      return diceText(toDice(sub(f), base.vars(owner, more)));
    } catch {
      return f;
    }
  };
  /** @type {Offer[]} */
  const list = [];
  const seen = new Set();
  for (const s of sh.spells) {
    if (seen.has(s.id)) continue;
    const rec = rules.spells.get(s.id);
    if (!fits(rec)) continue;
    seen.add(s.id);
    /** @type {any} */
    const cmd = { t: 'cast', spell: rec.id, opts: { self: true } };
    /** @type {Offer} */
    const o = { id: rec.id, kind: 'spell', n: rec.n, cost: s.time ?? rec.time, can: true };
    const owner = spellOwner(s);
    // обычные ячейки: каждую годную проверяем отдельно; остальное (заговор, бесплатный раз, ячейка договора) — одной командой
    const pay = payWith(sh, rules, rec);
    const sl = (pay.slots || []).filter((lvl) => ok(dry((c) => cast(c, { ...cmd, slot: lvl }))));
    if (sl.length) {
      o.slots = sl;
      cmd.slot = sl[0];
    } else if (pay.slots || !ok(dry((c) => cast(c, Object.assign(cmd, pay.cmd))))) continue;
    // числа — для младшей ячейки, а у каждой ячейки свои (byLvl)
    // Ученик жизни и похожие (heal.spell): прибавка к лечению заклинанием — как в самом накладывании
    const hctx = { spell: true, spellId: rec.id, cls: s.cls, lvl: rec.lvl, school: rec.school, has: new Set(['heal']) };
    const more = kind !== 'heal' ? [] : sh.changes.get('heal.spell', hctx, sh.hpOk);
    const dice = more.filter((/** @type {any} */ x) => DICE_V.test(String(x.v ?? ''))).map((/** @type {any} */ x) => ` + ${x.v}`).join('');   // лунный серп: +1к4
    const plus = (/** @type {number} */ slot) => (more.filter((/** @type {any} */ x) => !DICE_V.test(String(x.v ?? '')))
      .reduce((/** @type {number} */ a, /** @type {any} */ x) => a + (x.v === undefined ? 1 : Number(base.num(x.v, owner, { slot })) || 0), 0));
    const at = (/** @type {number} */ slot) => {
      const t = diceAt(dice ? rec[field] + dice : rec[field], owner, { slot });
      const p = plus(slot);
      if (!p) return t;
      const m = /^(.*\S)\s*\+\s*(\d+)$/.exec(t);
      return m ? `${m[1]} + ${Number(m[2]) + p}` : `${t} + ${p}`;
    };
    /** @type {any} */ (o)[field] = at(cmd.slot ?? pay.lvl);
    if (o.slots && o.slots.length > 1) /** @type {any} */ (o).byLvl = Object.fromEntries(o.slots.map((l) => [l, at(l)]));
    o.cmd = cmd;
    list.push(o);
  }
  const bag = hero.bag?.items || [];
  for (const view of sh.acts) {
    if (seen.has(view.id) || view.ok === false) continue;
    const raw = rules.acts.get(view.id)?.a || view;
    if (raw.cost === 'auto' || raw.when) continue;
    // откуда лечение: само умение, заклинание из вещи или умения, свиток с записанным заклинанием
    const it = view.item ? bag.find((/** @type {any} */ x) => x.uid === view.item) : null;
    const spellId = raw.spell ?? (raw.scroll !== undefined || raw.store ? it?.sp : undefined);
    const rec = spellId ? rules.spells.get(spellId) : null;
    const fromSpell = !view[field] && !raw[field] && fits(rec);
    const how = view[field] ?? raw[field] ?? (fromSpell ? diceAt(rec[field], {}, { slot: view.slot ?? rec.lvl }) : undefined);
    if (!how) continue;
    if (!raw[field] && raw.tgt?.self === false) continue;
    seen.add(view.id);
    const cmd = { t: 'use', act: view.id, opts: { self: true } };
    if (!ok(dry((c) => use(c, cmd)))) continue;
    // имя: у вещи — сама вещь («Зелье лечения»), у заклинания из вещи — заклинание и вещь, у свитка — «Свиток: заклинание»
    const itemN = view.item ? view.src?.n : undefined;
    const n = rec && (raw.scroll !== undefined || raw.store) ? `${raw.scroll !== undefined ? 'Свиток' : itemN}: ${rec.n}`
      : rec && itemN ? `${rec.n} (${itemN})` : itemN || raw.n || view.n || view.src?.n || view.id;
    /** @type {any} */
    const o = { id: view.id, kind: 'act', n, cost: raw.cost, can: true, cmd, [field]: String(how) };
    if (view.item) {
      o.item = view.item;
      // кнопка вещи своим словом: «Выпить», «Принять дозу», «Прочитать»; у заклинания из вещи — «Сделать»
      if (raw.n && (!rec || raw.scroll !== undefined)) o.word = raw.n;
      const n = Number(it?.n ?? 1);
      if (n > 1) o.qty = n;
    }
    if (view.res && sh.res?.[view.res]) o.left = { n: sh.res[view.res].left, max: sh.res[view.res].max };
    list.push(o);
  }
  return list;
}

/**
 * Что даёт броску атаки отмеченная цель, без самого броска: окну, чтобы не предлагать второе преимущество.
 * @param {any} hero @param {any} rules @param {any} row @param {string|undefined} foe @returns {Array<{d: number, n: string}>}
 */
export function foeSaid(hero, rules, row, foe) {
  if (!foe || !row || !foesOf(hero.state).some((/** @type {any} */ x) => x.id === foe)) return [];
  return foeSides(new Ctx(structuredClone(hero), rules, { src: () => 0 }), row, foe).advBy;
}
