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
 * @property {string} [tool]     проверка инструментом (id вещи): владеете — бонус мастерства
 * @property {'melee'|'ranged'} [range]  для атаки
 * @property {any} [attack]      строка листа sheet.attacks (для атаки: бонус и условия оружия)
 * @property {import('./mods.js').RollCtx} [ctx]  что ещё известно о броске
 * @property {string[]} [yes]    условия, которые игрок подтвердил в лотке («против: яд» — да): слова ask из sheet.hints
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
 * @param {RollQuery} q @param {any} [sheet]
 * @returns {import('./mods.js').RollCtx}
 */
export function rollCtx(q, sheet) {
  if (q.kind === 'attack' && q.attack) {
    const a = q.attack;
    // умение-атака заклинанием (Звёздная стрела) — атака заклинанием, но не заклинание
    const atk = new Set([a.range, a.kind === 'spell' || (a.kind === 'act' && a.spell) ? 'spell' : 'weapon']);
    if (a.kind === 'unarmed') atk.add('unarmed');
    if (a.thrown) atk.add('throw');
    return { atk, ab: a.ab, weapon: new Set(a.props || []), prof: a.prof, spell: a.kind === 'spell', spellId: a.kind === 'spell' ? a.with : undefined, cls: a.cls, lvl: a.lvl, ...(a.with !== undefined && a.kind !== 'spell' ? { with: a.with } : {}), ...(a.uid !== undefined ? { uid: a.uid } : {}), ...(q.ctx || {}) };
  }
  // владеет ли герой навыком, решает лист: «избранная местность» удваивает мастерство только у таких проверок
  if (q.kind === 'skill') return { ab: D.SKILLS[q.skill || '']?.ab, skill: q.skill, ...(sheet ? { prof: profOf(sheet, q) } : {}), ...(q.ctx || {}) };
  if (q.kind === 'init') return { ab: 'dex', ...(q.ctx || {}) };
  // на каком заклинании держится концентрация (Стойкий вызов: прибавка только к заклинаниям вызова)
  if (q.kind === 'conc') return { ab: 'con', ...(sheet?.concOf || {}), ...(q.ctx || {}) };
  return { ab: q.ab, ...(sheet && q.tool && toolPb(sheet, q) ? { tool: q.tool } : {}), ...(q.ctx || {}) };
}

/**
 * Дело, о котором спрашивает условие, и проверки, которыми его делают. Преимущество «на любую проверку, чтобы вырваться из
 * захвата» записано на все проверки, но спрашивать о захвате в «Истории» и в инициативе незачем (ОЩ-68). Инструменты — проверка
 * характеристики без навыка. Слова, которого здесь нет, спрашивают везде. @type {Record<string, {skill: string[], ab: string[]}>}
 */
const DEEDS = {
  'vs:grapple': { skill: ['athletics', 'acrobatics'], ab: ['str', 'dex'] },
  'vs:forced-move': { skill: ['athletics', 'acrobatics'], ab: ['str', 'dex'] },
  'target:forgery': { skill: ['sleight'], ab: ['dex', 'int'] },
  'vs:this-tool': { skill: [], ab: ['str', 'dex', 'con', 'int', 'wis', 'cha'] },
};

/** Бывает ли такой вопрос у этой проверки. Спасбросков и атак не касается. @param {any} h @param {RollQuery} q */
function asksHere(h, q) {
  if (q.kind !== 'check' && q.kind !== 'skill' && q.kind !== 'init') return true;
  return (h.ask || []).every((/** @type {string} */ a) => {
    const d = DEEDS[a.trim()];
    return !d || (q.kind === 'skill' ? d.skill.includes(q.skill || '') : q.kind === 'check' && d.ab.includes(q.ab || ''));
  });
}

/** Помеха оттого, что герой ослеплён. @param {{src: any}} x */
const byBlind = (x) => x.src?.kind === 'cond' && x.src.id === 'blinded';

/**
 * Всё о броске к20 до броска.
 * @param {any} sheet лист из derive
 * @param {RollQuery} q
 */
export function rollInfo(sheet, q) {
  const bag = sheet.changes;
  const keys = rollKeys(q);
  const ctx = rollCtx(q, sheet);
  /** @param {string} kind */
  const found = (kind) => keys.flatMap((k) => bag.get(`${kind}.${k}`, ctx, sheet.hpOk).map((/** @type {any} */ e) => ({ roll: k, src: e.src })));
  const adv = found('adv');
  const dis = found('dis');
  const noadv = found('noadv');
  // помеха снята («Удача пьяницы»): откуда бы она ни пришла, её нет
  const nodis = found('nodis').length > 0;
  /** Подсказки: изменения с условием, которое ядро не знает (против очарования, в 5 футах…). */
  const hints = sheet.hints.filter((/** @type {any} */ h) => {
    if (h.roll?.length && !fitsRoll(h, ctx)) return false;
    if (!asksHere(h, q)) return false;
    const m = /^(adv|dis|noadv|roll\.min|save|check|skill|atk)\.(.+)$/.exec(h.k);
    if (!m) return false;
    if (m[1] === 'adv' || m[1] === 'dis' || m[1] === 'noadv') return keys.includes(m[2]);
    if (m[1] === 'roll.min') return keys.includes(m[2]);
    if (q.kind === 'save' || q.kind === 'conc' || q.kind === 'death') return m[1] === 'save' && (m[2] === 'all' || m[2] === (q.kind === 'conc' ? 'con' : q.ab));
    // check.fail с условием (проверка, что полагается на зрение, — у ослеплённого) — подсказка к любой проверке
    if (q.kind === 'skill') return (m[1] === 'skill' && (m[2] === q.skill || m[2] === `exp.${q.skill}`)) || (m[1] === 'check' && (m[2] === 'all' || m[2] === 'fail' || m[2] === ctx.ab || m[2] === `exp.${ctx.ab}`));
    // «+2 к атаке по конструктам» (Булава кары): кто цель, знает только игрок (двойник, promise-twin, 2027-01-02)
    if (q.kind === 'attack') return m[1] === 'atk' && plusKeys(q).includes(h.k);
    if (q.kind === 'check' || q.kind === 'init') return m[1] === 'check' && (m[2] === 'all' || (m[2] === 'fail' && q.kind === 'check') || m[2] === ctx.ab || m[2] === `exp.${ctx.ab}`);
    return false;
  });
  // «Слепой бой»: ослеплённый видит всё, что не дальше слепого зрения. Вблизи помехи от слепоты нет, издали
  // знает только игрок: «В 10 футах?» (ОЩ-120)
  const feel = q.kind === 'attack' && dis.some(byBlind) ? sheet.senses?.blindsight || 0 : 0;
  if (feel && ctx.atk?.has('melee')) dis.splice(0, dis.length, ...dis.filter((x) => !byBlind(x)));
  else if (feel) hints.push({ k: 'nodis.blind', if: `near:${feel}`, ask: [`near:${feel}`], src: dis.find(byBlind)?.src });
  // условия, которые игрок подтвердил в лотке («Против яда? — Да»): такие подсказки работают в этом броске как обычные
  // изменения (Алексей 2026-12-15: «задать вопрос… чтобы уже бросок прошёл с преимуществом или без»)
  const yes = new Set((q.yes || []).map((x) => x.trim()));
  const on = hints.filter((/** @type {any} */ h) => h.ask?.length && h.ask.every((/** @type {string} */ a) => yes.has(a.trim())));
  for (const h of on) {
    const k = h.k.split('.')[0];
    if (k === 'adv') adv.push({ roll: h.k.slice(4), src: h.src, yes: true });
    else if (k === 'dis') dis.push({ roll: h.k.slice(4), src: h.src, yes: true });
    else if (k === 'noadv') noadv.push({ roll: h.k.slice(6), src: h.src, yes: true });
    else if (h.k === 'nodis.blind') dis.splice(0, dis.length, ...dis.filter((x) => !byBlind(x)));
  }
  if (nodis) dis.length = 0;
  const advOn = adv.length > 0 && noadv.length === 0;
  const mode = (advOn ? 1 : 0) - (dis.length ? 1 : 0);

  /** @type {number} */
  let mod = 0;
  let fail = false;
  switch (q.kind) {
    case 'save': mod = sheet.saves[q.ab || '']?.v ?? 0; fail = !!sheet.saves[q.ab || '']?.fail; break;
    case 'conc': mod = sheet.saves.con.v + concPlus(sheet, ctx); fail = !!sheet.saves.con.fail; break;
    case 'death': mod = sumKey(sheet, 'save.all', ctx) + sumKey(sheet, 'save.death', ctx); break;
    case 'check': mod = (sheet.checks[q.ab || ''] ?? 0) + (toolPb(sheet, q) ? toolPb(sheet, q) - halfPb(sheet, ctx) : 0); fail = bag.get('check.fail', ctx, sheet.hpOk).length > 0; break;
    case 'skill': mod = sheet.skills[q.skill || '']?.v ?? 0; fail = bag.get('check.fail', ctx, sheet.hpOk).length > 0; break;
    case 'init': mod = sheet.init; break;
    case 'attack': mod = q.attack?.hit ?? 0; break;
  }
  // подтверждённые подсказки-числа: «+2 к спасброскам против яда», «экспертиза к проверкам Харизмы с драконами»
  /** @type {any[]} */
  const yesDice = [];
  for (const h of on) {
    if (/^(adv|dis|noadv|nodis|roll\.min)\./.test(h.k)) continue;
    if (h.k === 'check.fail') { fail = true; continue; }
    if (h.k.startsWith('skill.exp.')) { mod += expPlus(sheet, q, ctx); continue; }
    if (h.k.startsWith('check.exp.')) {
      // экспертиза: владение удваивается — прибавляется ещё один бонус мастерства, если навыком владеют (и не уже вдвойне)
      if (q.kind === 'skill' && sheet.skills[q.skill || '']?.prof === 1) mod += sheet.pb;
      continue;
    }
    if (isDiceF(h.v)) yesDice.push({ f: String(h.v), k: h.k, src: h.src });
    else mod += sheet.valueOf(h);
  }
  // прибавки костями (Благословение к4, Указание к4, Порча −к4): ядро бросает их вместе с к20
  const dice = plusKeys(q).flatMap((k) => bag.get(k, ctx, sheet.hpOk)).filter((/** @type {any} */ e) => isDiceF(e.v)).map((/** @type {any} */ e) => ({ f: String(e.v), k: e.k, src: e.src })).concat(yesDice);
  // наименьшее на к20 («Надёжный талант» и подобное): roll.min.<бросок>
  let min = 0;
  for (const k of keys) for (const e of bag.get(`roll.min.${k}`, { ...ctx, prof: profOf(sheet, q) }, sheet.hpOk)) min = Math.max(min, sheet.valueOf(e));
  for (const h of on) if (h.k.startsWith('roll.min.')) min = Math.max(min, sheet.valueOf(h));
  // наименьший итог вместе с бонусом (Неукротимая мощь: проверка Силы не меньше значения Силы): total.min.<бросок>
  let low = 0;
  for (const k of keys) for (const e of bag.get(`total.min.${k}`, ctx, sheet.hpOk)) low = Math.max(low, sheet.valueOf(e));
  // Везунчик до броска (luck.<бросок>): ещё один к20, берётся наибольший; Знамение на свой бросок (fate.<бросок>): к20 заменён
  const luck = keys.some((k) => bag.get(`luck.${k}`, ctx, sheet.hpOk).length > 0);
  // к20 всегда такое число (d20.set.<бросок>: проклятие Щита черепахи)
  const fixed = keys.flatMap((k) => bag.get(`d20.set.${k}`, ctx, sheet.hpOk)).map((e) => sheet.valueOf(e))[0];
  const fate = fixed !== undefined || keys.some((k) => bag.get(`fate.${k}`, ctx, sheet.hpOk).length > 0);
  // «Эльфийская точность» (third.<бросок>): при преимуществе третий к20
  const third = keys.some((k) => bag.get(`third.${k}`, ctx, sheet.hpOk).length > 0);
  return {
    keys,
    luck,
    third,
    fate,
    fixed,
    plus: plusKeys(q),
    dice,
    mod,
    adv: mode,
    why: { adv, dis, noadv },
    nodis,
    hints,
    yes: on,
    fail,
    min,
    low,
    // чьё умение перебрасывает единицу: лист говорит об этом под броском («Везучий: 1 переброшена»)
    reroll1: sheet.flags?.reroll1 ? bag?.get('d20.reroll1', {})[0]?.src?.n || 'Везучий' : '',
    crit: q.kind === 'attack' ? q.attack?.crit ?? sheet.crit : 20,
  };
}

/** Родительный падеж характеристик: «модификатор Ловкости». */
const AB_OF = /** @type {Record<string, string>} */ ({ str: 'Силы', dex: 'Ловкости', con: 'Телосложения', int: 'Интеллекта', wis: 'Мудрости', cha: 'Харизмы' });

/**
 * Из чего сложен бонус броска к20 (Алексей 2026-12-19: «+17 — а откуда эти 17?»): модификатор характеристики,
 * бонус мастерства (вдвое при компетентности, половина у «Мастера на все руки»), прибавки умений, вещей и заклинаний
 * с их именами. Сумма частей всегда равна info.mod: то, что не удалось назвать, идёт одной строкой «другие прибавки».
 * Прибавки костями (Благословение к4) сюда не входят: их бросают, они в событии отдельно (plus).
 * @param {any} sheet лист из derive @param {RollQuery} q @param {{mod: number, yes?: any[]}} info rollInfo этого броска
 * @returns {Array<{n: string, v: number, k?: string}>} k: 'ab' характеристика, 'pb' мастерство, иначе нет
 */
export function modParts(sheet, q, info) {
  const bag = sheet.changes;
  const ctx = rollCtx(q, sheet);
  /** @type {Array<{n: string, v: number, k?: string}>} */
  const out = [];
  /** @param {string} n @param {number} v @param {string} [k] */
  const put = (n, v, k) => { if (v) out.push(k ? { n, v, k } : { n, v }); };
  // атака заклинанием: характеристика заклинателя этого класса (у строки атаки её нет)
  const actSpell = q.kind === 'attack' && q.attack?.kind === 'act' && !!q.attack?.spell;
  const beast = q.kind === 'attack' && q.attack?.kind === 'creature'; // удар облика: бонус целиком из описания зверя
  const spellAtk = (q.kind === 'attack' && q.attack?.kind === 'spell') || actSpell;
  const spell = spellAtk ? (sheet.spells || []).find((/** @type {any} */ x) => x.id === q.attack.with && (!q.attack.cls || x.cls === q.attack.cls)) : undefined;
  const ab = q.kind === 'attack' ? q.attack?.abBy ?? q.attack?.ab ?? spell?.ab : ctx.ab;
  const abv = ab && sheet.mod?.[ab] !== undefined ? sheet.mod[ab] : undefined;
  if (q.kind !== 'death' && !beast && abv !== undefined) out.push({ n: `модификатор ${AB_OF[ab] || ab}${spellAtk ? ' (заклинательная характеристика)' : ''}`, v: abv, k: 'ab' });
  // бонус мастерства
  const pb = sheet.pb || 0;
  // «Мастер разрешил» (core/gm.js): в книге этого владения нет, и бросок говорит, откуда оно
  const said = (/** @type {string} */ k, /** @type {string|undefined} */ id) => (sheet.gm || []).find((/** @type {any} */ x) => x.k === k && x.id === id);
  if (q.kind === 'save' || q.kind === 'conc') {
    const a = q.kind === 'conc' ? 'con' : q.ab || '';
    if (sheet.saves[a]?.prof) put(said('save', a) ? 'бонус мастерства (мастер разрешил этот спасбросок)' : 'бонус мастерства (владение спасброском)', pb, 'pb');
  } else if (q.kind === 'skill') {
    const p = sheet.skills[q.skill || '']?.prof ?? 0, gm = said('skill', q.skill);
    if (p === 2) put(gm ? `бонус мастерства ×2 (мастер разрешил компетентность: ${pb} + ${pb})` : `бонус мастерства ×2 (компетентность: ${pb} + ${pb})`, pb * 2, 'pb');
    else if (p === 1) put(gm ? (gm.was === 2 ? 'бонус мастерства (компетентность мастер забрал)' : 'бонус мастерства (мастер разрешил этот навык)') : 'бонус мастерства (владение навыком)', pb, 'pb');
  } else if (spellAtk) {
    if (spell?.ab || actSpell) put('бонус мастерства', pb, 'pb');
  } else if (q.kind === 'attack') {
    if (q.attack?.prof && !beast) put(q.attack?.kind === 'spell' ? 'бонус мастерства' : 'бонус мастерства (владение оружием)', pb, 'pb');
  }
  // половина мастерства к проверкам без владения: «Мастер на все руки» (вниз), «Замечательный атлет» и подобные (вверх)
  const tool = toolPb(sheet, q);
  if (tool) put(tool > pb ? `бонус мастерства ×2 (компетентность с инструментом: ${pb} + ${pb})` : 'бонус мастерства (владение инструментом)', tool, 'pb');
  const halfOk = (q.kind === 'check' && !tool) || q.kind === 'init' || (q.kind === 'skill' && (sheet.skills[q.skill || '']?.prof ?? 0) < 1);
  if (halfOk && ctx.ab) {
    const up = bag.get(`check.half.up.${ctx.ab}`, ctx, sheet.hpOk);
    const down = bag.get('check.half', ctx, sheet.hpOk);
    const by = up[0] || down[0];
    if (by) put(`половина бонуса мастерства (${by.src?.n || 'умение'})`, up.length ? Math.ceil(pb / 2) : Math.floor(pb / 2), 'pb');
  }
  // прибавки числом по ключам броска (atk.weapon, save.all, skill.stealth …): имя источника каждой
  // атака заклинанием: в бонус входят только прибавки к атакам заклинаниями (spell.atk: жезл боевого мага)
  const keysNum = spellAtk ? ['spell.atk'] : plusKeys(q);
  const ctxNum = spellAtk ? { spell: true, spellId: q.attack.with, cls: q.attack.cls, lvl: q.attack.lvl } : ctx;
  for (const k of keysNum) {
    for (const e of bag.get(k, ctxNum, sheet.hpOk)) {
      if (isDiceF(e.v)) continue;
      const v = sheet.valueOf(e);
      if (v) put(e.src?.n || 'прибавка', v);
    }
  }
  // подтверждённые в лотке («Против яда? — Да»): +2 и экспертиза к проверке
  for (const h of info.yes || []) {
    if (/^(adv|dis|noadv|nodis|roll\.min)\./.test(h.k) || h.k === 'check.fail' || isDiceF(h.v)) continue;
    if (h.k.startsWith('skill.exp.')) { put(`ещё бонус мастерства (${h.src?.n || 'умение'})`, expPlus(sheet, q, ctx), 'pb'); continue; }
    if (h.k.startsWith('check.exp.')) {
      if (q.kind === 'skill' && sheet.skills[q.skill || '']?.prof === 1) put(`ещё бонус мастерства (компетентность: ${h.src?.n || 'умение'})`, pb, 'pb');
      continue;
    }
    put(h.src?.n || 'прибавка', sheet.valueOf(h));
  }
  // остаток: своё у оружия (+1 волшебного оружия) или то, что лист сложил, а здесь не назвалось
  const rest = info.mod - out.reduce((s, x) => s + x.v, 0);
  if (rest) {
    const n = q.kind === 'attack' && q.attack?.kind === 'weapon' && q.attack?.n ? `бонус самого оружия «${q.attack.n}»`
      : q.kind === 'attack' && (q.attack?.kind === 'item' || q.attack?.fixed) ? 'бонус атаки самой вещи' : beast ? 'бонус атаки этого облика' : 'другие прибавки листа';
    out.push({ n, v: rest });
  }
  return out;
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
    case 'conc': return ['save.all', 'save.con', 'save.conc'];
    case 'death': return ['save.all', 'save.death'];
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
  // «Надёжный талант»: любая проверка, к которой прибавляется бонус мастерства, — и инструментом
  if (q.kind === 'skill') return (sheet.skills[q.skill || '']?.prof ?? 0) >= 1;
  if (q.kind === 'check') return toolPb(sheet, q) > 0;
  if (q.kind === 'save') return !!sheet.saves[q.ab || '']?.prof;
  if (q.kind === 'attack') return !!q.attack?.prof;
  return false;
}

/** Бонус мастерства к проверке инструментом: владеете — раз, компетентность — вдвое, нет — 0. @param {any} sheet @param {RollQuery} q */
function toolPb(sheet, q) {
  if (q.kind !== 'check' || !q.tool || !sheet.prof?.tools?.includes(q.tool)) return 0;
  return sheet.pb * (sheet.prof.toolsExp?.includes(q.tool) ? 2 : 1);
}

/** Половина бонуса мастерства, которая уже в проверке без владения («Мастер на все руки»). @param {any} sheet @param {any} ctx */
function halfPb(sheet, ctx) {
  const on = (/** @type {string} */ k) => sheet.changes.get(k, ctx, sheet.hpOk).length > 0;
  return on(`check.half.up.${ctx.ab}`) ? Math.ceil(sheet.pb / 2) : on('check.half') ? Math.floor(sheet.pb / 2) : 0;
}

/**
 * Сколько прибавит условная компетентность навыка (skill.exp: «Знание камня», «Ремесленные знания»): двойной бонус мастерства
 * вместо того, что уже в проверке, и навыком при этом считаетесь владеющим. @param {any} sheet @param {RollQuery} q @param {any} ctx
 */
function expPlus(sheet, q, ctx) {
  const prof = sheet.skills[q.skill || '']?.prof ?? 0;
  return Math.max(0, 2 * sheet.pb - (prof >= 1 ? prof * sheet.pb : halfPb(sheet, ctx)));
}

/**
 * Число сверх спасброска Телосложения, когда он за концентрацию (Песнь клинка: Интеллект). Кости (Синаптический
 * разряд) сюда не входят: их бросают. @param {any} sheet @param {any} [ctx]
 */
export function concPlus(sheet, ctx = { ab: 'con' }) {
  return sheet.changes.get('save.conc', ctx, sheet.hpOk).reduce((/** @type {number} */ s, /** @type {any} */ e) => (isDiceF(e.v) ? s : s + sheet.valueOf(e)), 0);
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
