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
import { cast, use } from './actions.js';
import { rulesOf } from './apply.js';
import { whenFits, triggersOf, rowCtx, fitIf, condsText, foeMods } from './when.js';
import { foesOf, foeCtx, foeAdv } from './foes.js';
import { allyOffers } from './allies.js';
import { lowDice } from './after.js';

/**
 * Одно предложение.
 * @typedef {Object} Offer
 * @property {string} id          умение (acts[].id) или заклинание
 * @property {'act'|'spell'} kind
 * @property {string} n           имя
 * @property {string} cost        цена хода: reaction, bonus, free, auto …
 * @property {boolean} can        можно прямо сейчас
 * @property {boolean} [auto]     срабатывает само, нажимать не нужно (после попадания — само прибавится к урону)
 * @property {{code:string, n:string, go?:string}} [no]  нельзя: что сделать (завет 9)
 * @property {{field:string, n:string, from?:any[]}} [need]  можно, но команда ещё спросит (какой ячейкой, какой костью)
 * @property {string[]} [ask]     что ядро знать не может — спросить игрока (условие словами)
 * @property {any[]} [dmg]        урон [{d, t}] (числа посчитаны для предложенной ячейки или кости)
 * @property {any} [save]         спасбросок {ab, dc}
 * @property {string} [roll]      кость, которую бросают и называют вслух
 * @property {string} [heal]
 * @property {number[]} [slots]   какими ячейками можно (младшая — первой)
 * @property {string} [note]
 * @property {any} [cmd]          что прислать ядру: команда use / cast; после попадания — запись для attack {add}
 */

/**
 * Найти строку атаки героя: облик зверя, вещь по uid, оружие или заклинание по id (так же, как attack).
 * @param {any} sh лист @param {any} st state героя @param {string|undefined} id
 */
export function attackRow(sh, st, id) {
  if (!id) return null;
  const form = st.form && sh.form && !sh.form.missing ? sh.form : null;
  return (form && form.attacks.find((/** @type {any} */ a) => a.with === id))
    || sh.attacks.find((/** @type {any} */ a) => a.uid === id) || sh.attacks.find((/** @type {any} */ a) => a.with === id) || null;
}

/** Умения, которые меняют уже сделанный бросок из журнала (opts.roll): кость, ещё к20, успех, 20 на к20. */
export const AFTER_ROLL = new Set(['add-to-roll', 'lucky', 'roll-pass', 'roll-twenty']);

/** Своя атака героя в событии (my-hit, attack, miss). @param {string} t */
const OWN_ATTACK = (t) => t === 'my-hit' || t === 'attack' || t === 'miss';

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
  const rules = rulesOf(rulesIn);
  const base = new Ctx(hero, rules, { src: () => 0 });
  const sh = base.sheet();
  const sub = base.subst();
  // после броска урона или лечения (my-dmg, my-heal): бросок уже в журнале, умения меняют его (Разрушительный гнев, Чаша звёзд)
  const after = AFTER_ROLLED(ev.t);
  const row = OWN_ATTACK(ev.t) || (after && !ev.spell) ? attackRow(sh, base.st, ev.with) : null;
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
  const foe = ev.foe !== undefined && foesOf(base.st).some((x) => x.id === ev.foe) ? ev.foe : undefined;
  if (foe) Object.assign(ctx, foeCtx(base.st, foe));
  const nameOf = (/** @type {string} */ id) => rules.spells.get(id)?.n || rules.acts.get(id)?.a?.n || id;
  const trig = triggersOf(ev, ctx.atk);
  if (castRec && ev.t === 'cast') {
    if (castRec.dmg) trig.add('cast-dmg');
    if (castRec.save) trig.add('cast-save');
  }
  const free = (/** @type {number} */ min) => sh.slots.filter((/** @type {any} */ s) => s.lvl >= min && s.left > 0).map((/** @type {any} */ s) => s.lvl);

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
    // после заклинания: то, что меняет само заклинание (alter: Построение заклинаний, Перегрузка), выбирают до него;
    // «само» уже сработало при накладывании
    if ((castRec || after) && raw.cost === 'auto') continue;
    if (ev.t === 'cast' && raw.alter) continue;
    // условие «состояние» ложно (не в Ярости, не в свой ход): сейчас не к месту, не показываем
    if (view.ok === false) continue;
    const cond = raw.if ? sub(raw.if) : undefined;
    if (raw.if && typeof cond !== 'string') continue;
    const fit = fitIf(cond, ctx);
    // не та атака (кара — только рукопашная оружием): не показываем
    if (!fit.ok) continue;
    seen.add(view.id);
    /** @type {Offer} */
    const o = { id: view.id, kind: 'act', n: raw.n || view.src?.n || view.id, cost: raw.cost, can: true };
    if (fit.ask.length) o.ask = condsText(fit.ask, nameOf);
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
    if (AFTER_ROLL.has(raw.hook) && ev.roll) opts.roll = ev.roll;
    // после броска урона или лечения: броски события, заклинание и круг — умению (какой бросок менять, решает его код)
    if (after) Object.assign(opts, afterOpts(raw, ev, rolled));
    const paySlot = (raw.pay || []).find((/** @type {any} */ p) => p.slot !== undefined);
    if (paySlot) {
      const sl = free(paySlot.slot === 'any' ? 1 : paySlot.slot);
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
      o.no = { code: 'no-slot', n: 'Ячейки кончились. Они вернутся после продолжительного отдыха', go: 'rest.long' };
    } else {
      judge(o, dry((c) => use(c, { t: 'use', act: view.id, opts })));
    }
    const optsOut = Object.keys(opts).length ? { opts } : {};
    // после своего попадания или промаха — запись для attack {add}, иначе — команда use
    o.cmd = ev.t === 'my-hit' || ev.t === 'miss' ? { act: view.id, ...optsOut } : { t: 'use', act: view.id, ...optsOut };
    list.push(o);
  }

  // ——— заклинания-реакции героя (Щит, Поглощение стихий, Контрзаклинание…) ———
  const spellSeen = new Set();
  for (const s of castRec || after ? [] : sh.spells) {
    if (spellSeen.has(s.id)) continue;
    const rec = rules.spells.get(s.id);
    if (!rec || !whenFits(rec, trig)) continue;
    spellSeen.add(s.id);
    /** @type {Offer} */
    const o = { id: s.id, kind: 'spell', n: rec.n, cost: rec.time, can: true };
    const srow = sh.attacks.find((/** @type {any} */ a) => a.kind === 'spell' && a.with === s.id);
    if (srow?.dmg) o.dmg = [{ d: srow.dmg, t: srow.t }];
    if (rec.save) o.save = { ab: rec.save.ab, dc: s.dc };
    if (rec.note) o.note = rec.note;
    /** @type {any} */
    const cmd = { t: 'cast', spell: s.id };
    if (rec.lvl > 0) {
      const sl = free(rec.lvl);
      o.slots = sl;
      if (sl.length) cmd.slot = sl[0];
    }
    judge(o, dry((c) => cast(c, cmd)));
    o.cmd = cmd;
    list.push(o);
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
  'enemy-leaves', 'enter-reach', 'near-enter', 'start-turn-near', 'end-turn-near', 'near-death', 'kill', 'fall', 'pushed',
  'save', 'charm-try', 'magic-missile', 'ally-save', 'check-or-save', 'foe-attacks', 'echo-gone', 'enter-flame', 'i-spoke', 'move'];

/**
 * На какие события вокруг у героя есть ответ (умение или заклинание с таким when, и условие-состояние не ложно).
 * @param {any} hero @param {any} rulesIn
 * @returns {Array<{t: string, n: string, names: string[], zone?: string[]}>} n — событие словами (без пояснения в скобках); names — чем можно ответить;
 *   t 'zone' — своя область с уроном: zone — id заклинаний для zone.hit
 */
export function moments(hero, rulesIn) {
  const rules = rulesOf(rulesIn);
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
  const zones = (hero.state?.act || []).filter((/** @type {any} */ a) => a.src === 'spell' && rules.spells.get(a.id)?.zone);
  if (zones.length) list.push({ t: 'zone', n: 'существо вошло в вашу область или начало в ней ход', names: zones.map((/** @type {any} */ a) => rules.spells.get(a.id).n), zone: zones.map((/** @type {any} */ a) => a.id) });
  return list;
}

/**
 * Что прислать умению после броска: броски события (rolls), заклинание и круг; переброс лечения — какие кости (ниже среднего).
 * @param {any} raw @param {any} ev @param {any[]} rolled записи журнала
 */
function afterOpts(raw, ev, rolled) {
  /** @type {any} */
  const o = { rolls: rolled.map((x) => x.id) };
  if (ev.spell) o.spell = ev.spell;
  if (ev.slot) o.lvl = ev.slot;
  if ((raw.alter || []).some((/** @type {any} */ a) => a.k === 'heal.reroll')) {
    const e = rolled.find((x) => x.kind === 'heal');
    if (e) {
      o.roll = e.id;
      o.dice = lowDice(e);
    }
  }
  return o;
}

/** Слово события по-русски (для подписи над предложениями). @param {string} t */
export function triggerText(t) {
  return D.TRIGGERS[t] || t;
}

/**
 * Что известно о только что наложенном заклинании для условий умений «когда вы накладываете».
 * @param {any} rec @param {any} sh @param {any} ev {spell, slot?, type?} @returns {import('./mods.js').RollCtx & {full?: boolean}}
 */
function castCtx(rec, sh, ev) {
  const entry = sh.spells.find((/** @type {any} */ x) => x.id === rec.id);
  const types = (rec.dmg || []).flatMap((/** @type {any} */ d) => [].concat(d.t)).filter((/** @type {any} */ t) => typeof t === 'string' && D.DAMAGE[/** @type {keyof typeof D.DAMAGE} */ (t)]);
  return {
    full: true, spell: true, spellId: rec.id, cls: entry?.cls, lvl: ev.slot ?? rec.lvl, school: rec.school,
    type: ev.type ? [ev.type] : types, atk: new Set(rec.atk ? ['spell', rec.atk.startsWith('melee') ? 'melee' : 'ranged'] : []), weapon: new Set(),
  };
}

/**
 * Что можно сделать союзнику сейчас (Поле боя): лечение, снятие состояния, усиление — только подходящее ему.
 * @param {any} hero @param {string} ally id союзника @param {any} rulesIn
 */
export function allyOffersOf(hero, ally, rulesIn) {
  return allyOffers(hero, ally, rulesOf(rulesIn), cast, use);
}

/**
 * Атака по цели заранее (Поле боя, записка о выбранной цели): бонус броска, урон оружия или заклинания, добавки,
 * которые придут сами (Сглаз, Метка охотника, лишние кости), прибавки по отмеченной цели, преимущество от её состояний.
 * Ничего не бросает и не меняет.
 * @param {any} hero @param {{with: string, foe?: string}} q @param {any} rulesIn
 * @returns {{hit: number, dmg: Array<{d: string, t?: string, n?: string}>, plus: Array<{n: string, v: number}>, adv: number, why: string[], critNear?: boolean, autoCrit?: string} | null}
 */
export function hitPlan(hero, q, rulesIn) {
  const rules = rulesOf(rulesIn);
  const base = new Ctx(hero, rules, { src: () => 0 });
  const sh = base.sheet();
  const row = attackRow(sh, base.st, q.with);
  if (!row) return null;
  /** @type {Array<{d: string, t?: string, n?: string}>} */
  const dmg = [];
  if (row.dmg) dmg.push({ d: String(row.dmg), t: Array.isArray(row.t) ? row.t[0] : row.t });
  for (const x of row.extra || []) dmg.push({ d: x.d, t: x.t || (Array.isArray(row.t) ? row.t[0] : row.t), n: x.n || rules.spells.get(x.from)?.n || rules.acts.get(x.from)?.a?.n });
  const foe = q.foe !== undefined && foesOf(base.st).some((x) => x.id === q.foe) ? q.foe : undefined;
  const o = offers(hero, { t: 'my-hit', with: q.with, ...(foe ? { foe } : {}) }, rules);
  for (const x of o.list) if (x.auto && x.can && !x.ask && x.dmg) for (const d of x.dmg) dmg.push({ d: d.d, t: d.t, n: x.n });
  /** @type {string[]} */
  const why = [];
  /** @type {any} */
  const out = { hit: row.hit, dmg, plus: (o.plus || []).map((p) => ({ n: p.n, v: p.v })), adv: 0, why };
  if (foe) {
    const ctx = { ...rowCtx(row), ...foeCtx(base.st, foe) };
    const range = row.range;
    const advKeys = ['adv.d20', 'adv.attack', ...(range ? [`adv.attack-${range}`] : [])];
    const fa = foeAdv(base.st, foe, row, rules);
    const a = [...fa.adv];
    why.push(...fa.why);
    for (const h of foeMods(sh, advKeys, ctx)) { a.push(1); why.push(`${h.src.n || nameOfSrc(rules, h.src.id)}: преимущество`); }
    for (const h of foeMods(sh, advKeys.map((k) => k.replace('adv.', 'dis.')), ctx)) { a.push(-1); why.push(`${h.src.n || nameOfSrc(rules, h.src.id)}: помеха`); }
    out.adv = a.some((x) => x > 0) && !a.some((x) => x < 0) ? 1 : a.some((x) => x < 0) && !a.some((x) => x > 0) ? -1 : 0;
    if (fa.critNear) out.critNear = true;
    for (const view of sh.acts) {
      const raw = rules.acts.get(view.id)?.a;
      if (!raw?.crit || view.ok === false || !whenFits(raw, new Set(['my-hit']))) continue;
      const cond = raw.if ? base.subst()(raw.if) : undefined;
      const fit = fitIf(typeof cond === 'string' ? cond : undefined, ctx);
      if (fit.ok && !fit.ask.length) out.autoCrit = raw.n || view.id;
    }
  }
  return out;
}

/** Имя умения или заклинания по id. @param {any} rules @param {string} id */
function nameOfSrc(rules, id) {
  return rules.spells.get(id)?.n || rules.acts.get(id)?.a?.n || id;
}
