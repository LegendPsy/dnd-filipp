// @ts-check
// Что известно о броске к20 до того, как его бросили: бонус, преимущество или помеха и откуда они,
// проваливается ли бросок сам, наименьшее значение, можно ли перебросить единицу.
// Состояния (сбит с ног, отравлен, истощение…), доспех без владения, эффекты (Ускорение, Поток хаоса)
// и умения влияют на броски здесь, одним способом для всех.
//
// rollInfo(sheet, query) → {mod, adv, why, hints, fail, min, reroll1}; дальше кубик честно бросает
// rollD20 из dice.js с этим режимом. Преимущество и помеха вместе гасят друг друга (PHB): режим 0,
// сколько бы их ни было.

import * as D from '../format/dict.js';
import { fitsRoll } from './mods.js';

/**
 * Какой бросок.
 * @typedef {Object} RollQuery
 * @property {'save'|'check'|'skill'|'attack'|'init'|'conc'|'death'|'attacked'} kind
 * @property {string} [ab]       характеристика (спасбросок, проверка, атака)
 * @property {string} [skill]
 * @property {'melee'|'ranged'} [range]  для атаки
 * @property {any} [attack]      строка листа sheet.attacks (для атаки: бонус и условия оружия)
 * @property {import('./mods.js').RollCtx} [ctx]  что ещё известно о броске
 */

/**
 * Слова бросков (dict.ROLLS), которые подходят к этому броску. Общие идут первыми.
 * Проверка навыка — это проверка характеристики; инициатива — проверка Ловкости;
 * спасбросок концентрации — спасбросок Телосложения; спасбросок от смерти — спасбросок без характеристики.
 * @param {RollQuery} q
 * @returns {string[]}
 */
export function rollKeys(q) {
  switch (q.kind) {
    case 'save': return ['d20', 'save', `save-${q.ab}`];
    case 'conc': return ['d20', 'save', 'save-con', 'conc'];
    case 'death': return ['d20', 'save', 'death'];
    case 'check': return ['d20', 'check', `check-${q.ab}`];
    case 'skill': {
      const ab = D.SKILLS[q.skill || '']?.ab;
      return ['d20', 'check', `check-${ab}`, 'skill', `skill-${q.skill}`];
    }
    case 'init': return ['d20', 'check', 'check-dex', 'init'];
    case 'attack': {
      const range = q.range ?? q.attack?.range;
      return ['d20', 'attack', ...(range ? [`attack-${range}`] : [])];
    }
    case 'attacked': return ['attacked', ...(q.range ? [`attacked-${q.range}`] : [])];
  }
  return [];
}

/**
 * Что знаем о броске для условий изменений.
 * @param {RollQuery} q
 * @returns {import('./mods.js').RollCtx}
 */
function ctxOf(q) {
  if (q.kind === 'attack' && q.attack) {
    const a = q.attack;
    const atk = new Set([a.range, a.kind === 'spell' ? 'spell' : 'weapon']);
    if (a.kind === 'unarmed') atk.add('unarmed');
    return { atk, ab: a.ab, weapon: new Set(a.props || []), prof: a.prof, spell: a.kind === 'spell', spellId: a.kind === 'spell' ? a.with : undefined, cls: a.cls, lvl: a.lvl, ...(q.ctx || {}) };
  }
  if (q.kind === 'skill') return { ab: D.SKILLS[q.skill || '']?.ab, ...(q.ctx || {}) };
  if (q.kind === 'init') return { ab: 'dex', ...(q.ctx || {}) };
  if (q.kind === 'conc') return { ab: 'con', ...(q.ctx || {}) };
  return { ab: q.ab, ...(q.ctx || {}) };
}

/**
 * Всё о броске к20 до броска.
 * @param {any} sheet лист из derive
 * @param {RollQuery} q
 */
export function rollInfo(sheet, q) {
  const bag = sheet.changes;
  const keys = rollKeys(q);
  const ctx = ctxOf(q);
  /** @param {string} kind */
  const found = (kind) => keys.flatMap((k) => bag.get(`${kind}.${k}`, ctx, sheet.hpOk).map((/** @type {any} */ e) => ({ roll: k, src: e.src })));
  const adv = found('adv');
  const dis = found('dis');
  const noadv = found('noadv');
  const advOn = adv.length > 0 && noadv.length === 0;
  const mode = (advOn ? 1 : 0) - (dis.length ? 1 : 0);
  /** Подсказки: изменения с условием, которое ядро не знает (против очарования, в 5 футах…). */
  const hints = sheet.hints.filter((/** @type {any} */ h) => {
    const m = /^(adv|dis|noadv|roll\.min|save|check|skill|atk)\.(.+)$/.exec(h.k);
    if (!m) return false;
    if (m[1] === 'adv' || m[1] === 'dis' || m[1] === 'noadv') return keys.includes(m[2]);
    if (q.kind === 'save' || q.kind === 'conc' || q.kind === 'death') return m[1] === 'save' && (m[2] === 'all' || m[2] === (q.kind === 'conc' ? 'con' : q.ab));
    // check.fail с условием (проверка, что полагается на зрение, — у ослеплённого) — подсказка к любой проверке
    if (q.kind === 'skill') return (m[1] === 'skill' && m[2] === q.skill) || (m[1] === 'check' && (m[2] === 'all' || m[2] === 'fail' || m[2] === ctx.ab || m[2] === `exp.${ctx.ab}`));
    if (q.kind === 'check' || q.kind === 'init') return m[1] === 'check' && (m[2] === 'all' || (m[2] === 'fail' && q.kind === 'check') || m[2] === ctx.ab || m[2] === `exp.${ctx.ab}`);
    return false;
  });

  /** @type {number} */
  let mod = 0;
  let fail = false;
  switch (q.kind) {
    case 'save': mod = sheet.saves[q.ab || '']?.v ?? 0; fail = !!sheet.saves[q.ab || '']?.fail; break;
    case 'conc': mod = sheet.saves.con.v; fail = !!sheet.saves.con.fail; break;
    case 'death': mod = sumKey(sheet, 'save.all', ctx); break;
    case 'check': mod = sheet.checks[q.ab || ''] ?? 0; fail = bag.get('check.fail', ctx, sheet.hpOk).length > 0; break;
    case 'skill': mod = sheet.skills[q.skill || '']?.v ?? 0; fail = bag.get('check.fail', ctx, sheet.hpOk).length > 0; break;
    case 'init': mod = sheet.init; break;
    case 'attack': mod = q.attack?.hit ?? 0; break;
  }
  // прибавки костями (Благословение к4, Указание к4, Порча −к4): ядро бросает их вместе с к20
  const dice = plusKeys(q).flatMap((k) => bag.get(k, ctx, sheet.hpOk)).filter((/** @type {any} */ e) => isDiceF(e.v)).map((/** @type {any} */ e) => ({ f: String(e.v), k: e.k, src: e.src }));
  // наименьшее на к20 («Надёжный талант» и подобное): roll.min.<бросок>
  let min = 0;
  for (const k of keys) for (const e of bag.get(`roll.min.${k}`, { ...ctx, prof: profOf(sheet, q) }, sheet.hpOk)) min = Math.max(min, sheet.valueOf(e));
  // Везунчик до броска (luck.<бросок>): ещё один к20, берётся наибольший; Знамение на свой бросок (fate.<бросок>): к20 заменён
  const luck = keys.some((k) => bag.get(`luck.${k}`, ctx, sheet.hpOk).length > 0);
  const fate = keys.some((k) => bag.get(`fate.${k}`, ctx, sheet.hpOk).length > 0);
  return {
    keys,
    luck,
    fate,
    plus: plusKeys(q),
    dice,
    mod,
    adv: mode,
    why: { adv, dis, noadv },
    hints,
    fail,
    min,
    reroll1: !!sheet.flags?.reroll1,
    crit: q.kind === 'attack' ? q.attack?.crit ?? sheet.crit : 20,
  };
}

/** Формула с костями («1d4», «-1d6»): такую прибавку бросают, а не складывают в лист. @param {any} v */
export function isDiceF(v) {
  return typeof v === 'string' && /(\d|\))\s*d\s*(\d|\()/.test(v);
}

/**
 * Ключи прибавок к броску (save.all, check.dex, skill.stealth, atk.all …) — те же, что лист складывает в число броска.
 * @param {RollQuery} q
 * @returns {string[]}
 */
export function plusKeys(q) {
  switch (q.kind) {
    case 'save': return ['save.all', `save.${q.ab}`];
    case 'conc': return ['save.all', 'save.con'];
    case 'death': return ['save.all'];
    case 'check': return ['check.all', `check.${q.ab}`];
    case 'skill': return ['check.all', `check.${D.SKILLS[q.skill || '']?.ab}`, `skill.${q.skill}`];
    case 'init': return ['check.all', 'check.dex', 'init'];
    case 'attack': {
      const a = q.attack || {};
      const kind = a.kind === 'spell' ? 'spell' : 'weapon';
      const range = q.range ?? a.range;
      return ['atk.all', `atk.${kind}`, ...(range ? [`atk.${range}`, `atk.${range}-${kind}`] : []), ...(a.kind === 'unarmed' ? ['atk.unarmed'] : [])];
    }
  }
  return [];
}

/** Есть ли владение в этом броске (для условий prof). @param {any} sheet @param {RollQuery} q */
function profOf(sheet, q) {
  if (q.kind === 'skill') return (sheet.skills[q.skill || '']?.prof ?? 0) >= 1;
  if (q.kind === 'save') return !!sheet.saves[q.ab || '']?.prof;
  if (q.kind === 'attack') return !!q.attack?.prof;
  return false;
}

/** @param {any} sheet @param {string} k @param {any} ctx */
function sumKey(sheet, k, ctx) {
  return sheet.changes.get(k, ctx, sheet.hpOk).reduce((/** @type {number} */ s, /** @type {any} */ e) => s + sheet.valueOf(e), 0);
}

/**
 * Атаки по герою: с преимуществом или помехой (невидим, сбит с ног, Огонь фей на нём…).
 * Условие расстояния («в пределах 5 футов») ядро не знает — оно в hints.
 * @param {any} sheet @param {'melee'|'ranged'} [range]
 */
export function attackedInfo(sheet, range) {
  const r = rollInfo(sheet, { kind: 'attacked', range });
  return { adv: r.adv, why: r.why, hints: r.hints, critNear: !!sheet.flags?.critTakenNear };
}

export { fitsRoll };
