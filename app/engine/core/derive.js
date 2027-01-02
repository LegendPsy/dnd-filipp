// @ts-check
// Счёт листа: derive(hero, rules) → посчитанный лист.
//
// Герой хранит только выборы и текущее (формат A3). Всё остальное считается здесь по правилам D&D 2014:
// характеристики, бонус мастерства, спасброски, проверки и навыки, пассивные чувства, инициатива,
// Класс Доспеха от надетого, хиты, скорость, чувства, языки и владения, сопротивления,
// заклинательство (Сл, атака, ячейки, пределы), ресурсы, атаки оружием и заклинаниями, умения,
// облик зверя, влияние состояний и эффектов на броски (rolls.js).
//
// Без DOM, без времени и без случайности: тот же герой всегда даёт тот же лист.
// Сверка — правила 2014 (dnd.su: «Основные формулы», «Использование характеристик», «Снаряжение»,
// «Состояния», «Дикий облик»). Со старыми листами не сравнивается.

import { ammoRow } from './ammo.js';
import * as D from '../format/dict.js';
import { evaluate, toDice, average, FormulaError } from '../format/formula.js';
import { makeRules, Report, rowsOf } from '../format/check.js';
import { walkHero, spellSlots, castOf, bookOf, tomesOf, alwaysPrepared, classAdds, raceLangs } from '../format/hero.js';
import { isDiceF } from './rolls.js';
import { itemName } from './item-name.js';
import { stopsTaken, tableOf, works } from '../format/allow.js';
import { onSelf, otherRec, ownEff } from './onme.js';
import { lateOf, chargeOf, chargeSay, strikeSay, strikeParts, nowAct } from './strike.js';
import { bodyOf, castBody, bodySpell, bodyAct, bodyFeat, bodyMods, bodyShows, hpIn, lookOf } from './forms.js';
import { NO_MOVE, poolLeft, poolOf } from './being.js';
import { STORED, idleAct } from './artificer.js';
import { actRec } from './ctx.js';
import { offIdle, typeBy } from './item-off.js';
import { usesOf } from './ready.js';
import { giftRec } from './gifts.js';
import { HOLD, freeOfMagic, slows } from './freed.js';
import { inFlow, paidBy } from './flow.js';
import { asHitOf } from './when.js';
import { bestCast, bestFirst } from './whose.js';
import { slotOwn } from './ritual.js';
import { gmLens, bookScores, GM_SRC } from './gm.js';
import { gmTook } from '../format/gm.js';
import { ModBag, chargesOf, toEntries, toEntry, splitIf, makeSubst, valueOf, parseToken, fitsRoll, kindsOf, sumRes } from './mods.js';
import { basicAct } from '../format/basic.js';
import { grabSave } from './grab.js';

/** Изменения, которые и так видны в числах листа: владения, языки, прибавки к характеристикам. */
const IN_NUMS = /^(prof|exp|ab\.|lang\.|skill\.(prof|exp)|tool\.(prof|exp)|save\.prof|monk\.weapon|atk\.magic|say\.)/;
/**
 * Что у особенности нажимают: press — её кнопка; half — кнопка названа иначе, а половина обещания работает сама (Боевой
 * заклинатель): такую особенность показывают и под её именем, иначе о пассивной половине узнать негде (ОЩ-54).
 * @param {any} f
 */
function pressed(f) {
  const acts = f.acts || [], btn = acts.find((/** @type {any} */ a) => a.cost !== 'auto');
  if (!acts.length) return {};
  // плитка бывает и у того, что срабатывает само («Удар врасплох» Ликвидации): под её именем особенность тоже не найти
  const named = acts.some((/** @type {any} */ a) => !a.n || String(a.n).startsWith(f.n));
  return { ...(btn ? { press: btn.id } : {}), ...(!named && (f.mods || []).some((/** @type {any} */ m) => !IN_NUMS.test(m.k)) ? { half: true } : {}) };
}

/** @typedef {import('./mods.js').Entry} Entry */
/** @typedef {import('./mods.js').Owner} Owner */
/** @typedef {import('./mods.js').RollCtx} RollCtx */
/** @typedef {import('./mods.js').StateCtx} StateCtx */

/** Модификатор характеристики: (значение − 10) / 2 вниз. @param {number} score */
export const abMod = (score) => Math.floor((score - 10) / 2);

/** Ступень заговора по уровню персонажа: 1, 2, 3, 4 (уровни 1, 5, 11, 17). @param {number} lvl */
/** Ресурс ячеек магии договора (колдун): сколько потрачено — state.res['pact-slots']. */
export const PACT_RES = 'pact-slots';

export const tierOf = (lvl) => D.CANTRIP_TIERS.filter((t) => lvl >= t).length;

/**
 * Вдохновение — переброс одного любого кубика после броска: по правилу мастера (insp_any) или по набору правил
 * (rules.play.insp 'reroll'). Иначе (2014, 'adv') — преимущество, включается до броска.
 * @param {any} h герой @param {any} rules собранные правила @returns {boolean}
 */
export function inspReroll(h, rules) {
  return !!h.house?.rules?.insp_any || rules.play.insp === 'reroll';
}

/** Размеры по порядку: от Крошечного к Громадному. */
const SIZES = Object.keys(D.SIZES);
/** Источники изменений, которые действуют и на чужое тело: наложенное, надетое, состояния, правка листа. */
const BODY_SRC = new Set(['item', 'spell', 'act', 'cond', 'over']);
/**
 * Изменение своего тела, которого у облика нет: чувства любых своих умений («тёмное зрение — только если оно есть у зверя»,
 * SRD 5.1, Wild Shape), а у расы — ещё шкура, когти, крылья, скорость и размер. @param {string} kind чьё умение @param {string} k ключ изменения
 */
const bodyOwn = (kind, k) => /^sense\./.test(k) || (kind === 'race' && /^(speed|ac|unarmed|carry|breathe|hover)\b/.test(k));

/** Среднее по формуле хитов существа; не посчиталась — 0. @param {any} f @param {any} vars */
function avgOf(f, vars) {
  try {
    return average(f, vars);
  } catch {
    return 0;
  }
}

/** Средний бросок кости хитов при новом уровне (PHB): к6 → 4, к8 → 5, к10 → 6, к12 → 7. @param {number} hd */
export const hdAvg = (hd) => hd / 2 + 1;

/** Во что превращает урон оружия Штормовой аватар (weapon.storm). @type {Record<string, string>} */
const STORM = { blunt: 'snd', pierce: 'elec', slash: 'elec' };
const WEAPON_LOCAL = /^(atk|dmg|crit)\./;
/** Прибавки к броскам: костями они не складываются в лист, их бросают вместе с к20. */
const PLUS_DICE_K = /^(atk|save|check|skill|init)(\.|$)/;

/**
 * Кубики и число строкой: '2d6 + 4', '1d8 - 1', '2d8 + 1d6', '3'.
 * @param {{dice: Array<{n:number, d:number}>, k:number}} r
 */
export function diceText(r) {
  /** @type {string[]} */
  const parts = [];
  for (const q of r.dice) {
    if (!q.n) continue;
    const s = `${Math.abs(q.n)}d${q.d}`;
    parts.push(parts.length ? (q.n < 0 ? `- ${s}` : `+ ${s}`) : q.n < 0 ? `-${s}` : s);
  }
  if (r.k || !parts.length) parts.push(parts.length ? (r.k < 0 ? `- ${-r.k}` : `+ ${r.k}`) : String(r.k));
  return parts.join(' ');
}

/**
 * Сколько вещей настроено на героя: вещи из сумки с настройкой и вещи с вливанием, которым нужна настройка и которые носит он сам
 * (TCE, «Вливание»: «если вещь требует настройки, вы можете настроиться на неё в момент вливания»; место настройки она занимает).
 * @param {any} hero @param {any} rules собранные правила (makeRules)
 */
export function attunedCount(hero, rules) {
  const items = (hero.bag?.items || []).filter((/** @type {any} */ x) => x.att).length;
  const infused = (hero.state?.act || []).filter((/** @type {any} */ a) => a.src === 'act' && a.opts?.self === true && rules.acts?.get?.(a.id)?.a?.eff?.att).length;
  return items + infused;
}

/** Оружие модели мистического доспеха (Act.part): вливание в эту часть доспеха ложится на него, а не на оружие в руке. */
const MODEL_WEAPON = 'arcane-armor/weapon';

/**
 * Вещь бывает нескольких видов (фокусировка из клада цветного, самоцветного или металлического дракона): кнопки чужого
 * вида не показываем, а вопрос «какая она» пропадает, когда вид назван.
 * @param {any} a кнопка вещи @param {any} it вещь в сумке
 */
const kinFits = (a, it) => (a.hook === 'kin' ? !it.kin : !a.kin || a.kin === it.kin);

/**
 * Посчитать лист героя.
 * @param {any} hero запись героя (формат A3)
 * @param {any} rulesIn собранные правила (makeRules) или набор правил (RulesBundle)
 * @param {{turn?: 'own'|'other', gm?: ReturnType<typeof gmLens>}} [opt] что ядро знает о моменте: чей сейчас ход; gm — стекло окна
 *   «Мастер разрешил»: в нём останется, откуда каждое владение (core/gm.js)
 */
export function derive(hero, rulesIn, opt = {}) {
  const rules = tableOf(rulesIn?.classes instanceof Map ? rulesIn : makeRules(rulesIn), hero);
  const report = new Report();
  const w = walkHero(hero, rules, report);
  /** @type {string[]} что не удалось посчитать (ошибки записи героя и формул) */
  const problems = [...report.errs];
  const st = hero.state || {};
  const b = hero.build || {};
  const lvl = Math.max(1, w.lvl);
  // бонус мастерства; камень Йоун мастерства прибавляет к нему (pb.add) — после сбора изменений
  let pb = D.PROF_BONUS[Math.min(20, lvl) - 1];
  const firstCls = b.lv?.[0]?.cls;
  const race = rules.races.get(b.race);
  const sub = race?.subs?.find((/** @type {any} */ s) => s.id === b.sub);
  const bg = rules.backgrounds.get(b.bg);
  const { ref, sub: subst } = makeSubst(rules, w.picked);

  /** Действует ли запись правил у этого героя: книга включена, необязательное правило включено. @param {any} rec */
  const allowed = (rec) => works(hero, rec);

  // ——— вещи: что надето и что в руках ———
  /** @param {any} it */
  const itemRec = (it) => {
    const own = it.id !== undefined ? rules.items.get(it.id) : undefined;
    const base = it.base !== undefined ? rules.items.get(it.base) : undefined;
    // «Оружие +1: револьвер»: магазин и его кнопки остаются от основы
    const rec = own && base?.charges ? { ...own, ...(chargesOf(own) ? {} : { charges: base.charges }), acts: [...(own.acts || []), ...(base.acts || [])] } : own;
    return { rec, base, armor: rec?.armor ?? base?.armor, weapon: rec?.weapon ?? base?.weapon, cat: rec?.cat ?? base?.cat };
  };
  const items = (hero.bag?.items || []).map((/** @type {any} */ it) => ({ it, ...itemRec(it) }));
  // чужое тело (облик): доспех и щит слились с ним или ему не подходят, руки пусты; класс доспеха — существа
  const body0 = bodyOf(st, rules);
  const armorIt = body0 ? undefined : items.find((/** @type {any} */ x) => x.it.eq === 'armor' && x.armor && x.armor.cat !== 'shield');
  const shieldIt = body0 ? undefined : items.find((/** @type {any} */ x) => x.it.eq === 'shield' && x.armor?.cat === 'shield');
  // метнули, а урон ещё не бросили: для «оружия в одной руке» (Дуэлянт) оно считается тем, что в руке, как в момент броска
  const inHand = (/** @type {any} */ it) => it.eq ?? (st.thrown === it.uid && it.away !== 'bag' ? it.away : undefined);
  const heldWeapons = body0 && !body0.hold ? [] : items.filter((/** @type {any} */ x) => x.weapon && ['main', 'off', 'both'].includes(inHand(x.it)));
  /** @type {Set<string>} */
  const wield = new Set(heldWeapons.flatMap((/** @type {any} */ x) => [x.it.id, x.it.base].filter(Boolean)));
  if (!heldWeapons.length) wield.add('none');
  for (const x of heldWeapons) wield.add(x.weapon.range);
  if (heldWeapons.length || shieldIt) wield.add('guard');
  if (heldWeapons.some((/** @type {any} */ x) => inHand(x.it) === 'both')) wield.add('two');
  else if (heldWeapons.length === 1) wield.add('one');
  // по рукопашному оружию в каждой руке (Использование двух оружий: +1 КД)
  if (heldWeapons.some((/** @type {any} */ x) => inHand(x.it) === 'main' && x.weapon.range === 'melee') && heldWeapons.some((/** @type {any} */ x) => inHand(x.it) === 'off' && x.weapon.range === 'melee')) wield.add('dual');

  /**
   * Вещь работает на героя: надета, в руках, настроена — как сказано в её when.
   * Вещь с настройкой работает только настроенной.
   * @param {any} x
   */
  const itemOn = (x) => {
    const r = x.rec;
    if (!r || !allowed(r)) return false;
    // вещи слились с телом облика: не действуют, пока герой не вернётся в своё (SRD 5.1, Wild Shape)
    // кроме вещи, которая сама говорит, что в облике остаётся с героем (Шкура дикого стража: rec.inForm)
    if (body0 && !body0.gear && !r.inForm) return false;
    const eq = x.it.eq !== undefined;
    const held = ['main', 'off', 'both', 'shield'].includes(x.it.eq);
    if (r.magic?.attune && !x.it.att) return false;
    switch (r.when) {
      case 'carried': return true;
      case 'held': return held;
      // настроились — и действует, надевать нечего (каменная таблица, машина, огромный шар)
      case 'attuned': return !!x.it.att;
      default: return eq;
    }
  };

  /**
   * Что вещь даёт и не в руках (rec.near): ключи изменений и id кнопок. Меч Каса на поясе прибавляет к инициативе,
   * а бьют и колдуют «держа» только из руки. @param {any} x @returns {string[]|undefined}
   */
  const nearOf = (x) => (x.rec?.near && !itemOn(x) && itemOn({ ...x, it: { ...x.it, eq: 'main' } }) ? x.rec.near : undefined);
  /**
   * Что вещь даёт, хотя работает не вся: без настройки (magic.free: Молот грома, +1 к атаке и урону; защита серебряной
   * иконы) или не в руке (near). Ключи изменений и id кнопок. @param {any} x @returns {string[]|undefined}
   */
  const freeOf = (x) => (!itemOn(x) && x.rec?.magic?.free && itemOn({ ...x, it: { ...x.it, att: true } }) ? x.rec.magic.free : nearOf(x));
  /** Кнопки вещи, которые сейчас есть у героя. @param {any} x @returns {any[]} */
  const itemActs = (x) => {
    if (itemOn(x)) return x.rec.acts || [];
    const some = freeOf(x);
    return some ? (x.rec.acts || []).filter((/** @type {any} */ a) => some.includes(a.id)) : [];
  };

  // ——— действующие эффекты: на ком они ———
  /** Найти действие (Act) героя по id: у умений, вещей и внутри эффектов. */
  /** @type {Map<string, {a:any, owner:Owner}>} */
  const myActs = new Map();
  /** @param {any[]|undefined} list @param {Owner} owner */
  const scanActs = (list, owner) => {
    for (const a of list || []) {
      if (!a?.id) continue;
      if (!myActs.has(a.id)) myActs.set(a.id, { a, owner });
      scanActs(a.eff?.acts, owner);
    }
  };
  /** Умения героя с хозяином. */
  // взятый вариант остаётся, даже если стол на него больше не согласен; выданное умение без согласия не действует
  const owned = w.owned.filter((o) => (o.kind === 'option' ? !stopsTaken(hero, rules, o.f) : allowed(o.f)));
  // Превращение: вся статистика — существа, изменения своих умений не действуют
  const live = body0 && !body0.self ? [] : owned;
  /** @param {any} o @returns {Owner} */
  const ownerOf = (o) => ({ kind: o.kind, id: o.f.id, cls: o.cls, n: o.f.n });
  /** Уровень хозяина: уровень класса для умений класса, уровень персонажа для остального. @param {Owner} ow */
  const ownerLvl = (ow) => (ow.cls ? w.levels[ow.cls] ?? 0 : lvl);
  for (const o of owned) {
    scanActs(o.f.acts, ownerOf(o));
    scanActs(rowsOf(o.f.table), ownerOf(o)); // строки таблицы на кости (волна): их эффекты на герое ищутся здесь
  }
  for (const x of items) scanActs(itemActs(x), { kind: 'item', id: x.rec?.id, uid: x.it.uid, n: itemName(rules, x.it) });
  // действия внутри эффекта наложенного заклинания (Рывок «Поспешного отступления»): их свой эффект ищется здесь
  for (const a of st.act || []) {
    if (a.src !== 'spell') continue;
    const sp = rules.spells.get(a.id);
    if (sp?.eff?.acts) scanActs(sp.eff.acts, { kind: 'spell', id: sp.id, n: sp.n });
  }

  /** @type {Array<{a:any, rec:any, eff:any, owner:Owner}>} эффекты на самом герое */
  const selfEff = [];
  /** Действия своих заклинаний, эффект которых лежит не на герое (Ведьмин снаряд, Огненная стена): их всё равно делает он. @type {Array<{a:any, eff:any, owner:Owner}>} */
  const castEff = [];
  // эффект на одном оружии (eff.weapon): то, что выбрали при накладывании; наложил другой — оружие в руке
  const heldUid = (hero.bag?.items || []).find((/** @type {any} */ x) => (x.eq === 'main' || x.eq === 'both') && rules.items.get(x.id ?? x.base)?.weapon)?.uid;
  /** @param {any} eff @param {any} a */
  const extraOwn = (eff, a) => {
    // вид урона, выбранный при накладывании: сам или вместе с вариантом (Огненный щит: тёплый — огонь)
    const type = a.opts?.type ?? (eff?.pick && a.opts?.way in D.DAMAGE ? a.opts.way : undefined);
    return { ...(type ? { type } : {}), ...(a.opts?.n !== undefined || eff?.tally || a.gift ? { paid: a.opts?.n ?? 0 } : {}), ...(eff?.weapon ? { onUid: a.opts?.part ? MODEL_WEAPON : a.opts?.uid ?? heldUid ?? '' } : {}) };
  };
  /** @type {Set<string>} */
  const actIds = new Set();
  /** Эффекты в доспехе или щите, который сейчас не на герое: они есть, но молчат. @type {string[]} */
  const idle = [];
  for (const a of st.act || []) {
    if (idleAct(hero, rules, a) || offIdle(hero, rules, a)) { idle.push(a.id); continue; }
    actIds.add(a.id);
    // эффект, который наложил кто-то другой (Благословение от жреца): всегда на герое, концентрацию держит не он (eff.add)
    if (a.src === 'other') {
      const sp = a.spell ? otherRec(rules.spells.get(a.spell)) : a.gift ? giftRec(a, rules) : undefined;
      if (sp?.eff) selfEff.push({ a, rec: sp, eff: sp.eff, owner: { kind: 'spell', id: sp.id, n: `${sp.n}${a.by ? ` (${a.by})` : ''}`, slot: a.slot ?? sp.lvl, ...(a.opts?.cls ? { cls: a.opts.cls } : {}), ...extraOwn(sp.eff, a) } });
      continue;
    }
    if (a.src === 'spell') {
      const sp = rules.spells.get(a.id);
      if (sp?.eff?.id) actIds.add(sp.eff.id);
      // у заклинания нет своего эффекта заклинателя, но есть эффект цели (Защита от зла и добра, Защита от энергии,
      // Свобода перемещения): наложил на себя — эффект цели на самом герое
      const eff = ownEff(sp);
      const owner = /** @type {Owner} */ ({ kind: 'spell', id: sp?.id, n: sp?.n, slot: a.slot ?? sp?.lvl, cls: a.opts?.cls, ...extraOwn(eff, a) });
      // «преимущество в ваш следующий ход» (Меткий удар): в ход, когда наложено, ещё не действует
      const early = eff?.from === 'next-turn' && st.turn?.me && a.opts?.r === st.turn.round;
      if (eff && onSelf(sp, a)) { if (!early) selfEff.push({ a, rec: sp, eff, owner }); } else if (sp?.eff?.acts && !early) castEff.push({ a, eff: sp.eff, owner });
    } else {
      const basic = a.src === 'basic' ? basicAct(rules, a.id) : undefined;
      const found = basic ? { a: basic, owner: /** @type {Owner} */ ({ kind: 'act', id: basic.id, n: basic.n }) } : myActs.get(a.id) || (() => {
        // вещь ушла, а её эффект остался; заклинание кончилось, а то, что дала его кнопка, ещё держится (безумие после Связи с иным планом)
        const g = rules.acts.get(a.id);
        return g && (a.src === 'item' || g.owner.kind === 'spell') ? { a: g.a, owner: /** @type {Owner} */ ({ kind: a.src === 'item' ? 'item' : 'spell', id: g.owner.id, n: (g.owner.kind === 'item' ? rules.items : rules.spells)?.get(g.owner.id)?.n }) } : undefined;
      })();
      if (!found) continue;
      if (found.a.eff?.id) actIds.add(found.a.eff.id);
      // свои умения в теле из Превращения не действуют: их включённые эффекты молчат, пока герой не вернётся
      if (body0 && !body0.self && !basic && found.owner.kind !== 'item') continue;
      if (found.a.eff && onSelf(found.a, a)) selfEff.push({ a, rec: found.a, eff: found.a.eff, owner: { ...found.owner, kind: found.owner.kind === 'item' ? 'item' : 'act', slot: a.slot, ...extraOwn(found.a.eff, a) } });
      // эффект не на герое (дух-тотем, щит на союзнике), а его действия всё равно делает герой
      else if (found.a.eff?.acts) castEff.push({ a, eff: found.a.eff, owner: { ...found.owner, kind: 'act', slot: a.slot } });
    }
  }

  // кость, которую игрок тратит сам (Вдохновение барда, Указание; eff.spend): пока он её не потратил на этот бросок (a.go),
  // в счёт листа она не идёт — лоток и строка под броском предлагают её (core/spend.js)
  for (let i = selfEff.length - 1; i >= 0; i--) if (selfEff[i].eff.spend && !selfEff[i].a.go) {
    const [e] = selfEff.splice(i, 1);
    // а свои кнопки эффекта (Посох судьбы: та же кость к урону) ждут вместе с ней
    if (e.eff.acts) castEff.push({ a: e.a, eff: e.eff, owner: e.owner });
  }

  // «магия не замедлит, не опутает и не парализует» (immune.magic-slow: Свобода перемещения, Кольцо свободных действий):
  // у чужого заклинания эти последствия на героя не ложатся, остальные остаются
  const freed = freeOfMagic(selfEff, items.filter(itemOn));
  if (freed) {
    for (const e of selfEff) {
      if (e.a.src !== 'other' || !e.a.spell) continue;
      const cut = (/** @type {any} */ x) => ({ ...x, ...(x.cond ? { cond: x.cond.filter((/** @type {string} */ c) => !HOLD.has(c)) } : {}), ...(x.mods ? { mods: x.mods.filter((/** @type {any} */ m) => !slows(m)) } : {}) });
      e.eff = { ...cut(e.eff), ...(e.eff.pick ? { pick: e.eff.pick.map(cut) } : {}) };
    }
  }

  // ——— состояния: свои, подразумеваемые, от эффектов ———
  /** @type {Set<string>} */
  const conds = new Set();
  /** @param {string} id */
  const addCond = (id) => {
    if (conds.has(id)) return;
    conds.add(id);
    for (const x of rules.conditions.get(id)?.implies || []) addCond(x);
  };
  for (const c of st.cond || []) addCond(c.id);
  for (const e of selfEff) {
    for (const c of e.a.opts?.bare ? [] : e.eff.cond || []) addCond(c);
    // вариант на выбор со своим состоянием (Разящее око: Паника — испуг)
    const way = e.eff.pick && e.a.opts?.way ? e.eff.pick.find((/** @type {any} */ w) => w.id === e.a.opts.way) : undefined;
    for (const c of way?.cond || []) addCond(c);
  }
  // состояние, к которому другое даёт иммунитет, приостановлено, но не снято (Окаменевший и яд, что уже был)
  /** @type {string[]} */
  const paused = [];
  for (const id of [...conds]) {
    const by = [...conds].some((o) => o !== id && (rules.conditions.get(o)?.mods || []).some((/** @type {any} */ m) => m.k === `cimm.${id}` && !m.if));
    if (by) {
      conds.delete(id);
      paused.push(id);
    }
  }
  // источник страха (и подобного) в поле зрения: запись состояния без far
  const see = new Set((st.cond || []).filter((/** @type {any} */ c) => !c.far).map((/** @type {any} */ c) => c.id));
  const exh = Math.max(0, Math.min(6, st.exh || 0));

  /** @type {StateCtx} */
  const sctx = {
    armor: armorIt ? armorIt.armor.cat : 'none',
    shield: !!shieldIt,
    wield,
    form: body0?.kind,
    conc: !!st.conc,
    cond: conds,
    act: actIds,
    did: new Set(st.did || []),
    // запасы, которые копят: в записи героя накопленное лежит с минусом
    sum: new Set((st.sum || []).flatMap((/** @type {any} */ s) => [s.id, s.via])),
    have: new Set(Object.entries(st.res || {}).filter(([, v]) => Number(v) < 0).map(([k]) => k)),
    spent: new Set(Object.entries(st.res || {}).filter(([, v]) => Number(v) > 0).map(([k]) => k)),
    bag: new Set((hero.bag?.items || []).flatMap((/** @type {any} */ x) => [x.id, x.base].filter(Boolean))),
    paid: st.turn ? paidBy(st.turn.used) : undefined,
    modes: st.modes || {},
    // чей ход: экран может сказать явно; иначе — из боя героя (state.turn.me)
    turn: opt.turn ?? (st.turn ? (st.turn.me ? 'own' : 'other') : undefined),
    round: st.turn?.round,
    see,
    own: new Set(owned.map((/** @type {any} */ o) => o.f.id)),
    // и основа: шипастый доспех +1 — тоже шипастый доспех
    gear: new Set(items.filter(itemOn).flatMap((/** @type {any} */ x) => [x.rec.id, x.it.base].filter(Boolean))),
    align: hero.who?.align && hero.who.align !== 'any' ? hero.who.align : undefined,
    race: new Set([b.race, b.sub ? `${b.race}-${b.sub}` : '', ...(race?.kin || [])].filter(Boolean)),
  };

  // ——— сбор изменений ———
  const bag = new ModBag();
  /** Изменения оружия, которые действуют только на атаки им самим. @type {Map<string, Entry[]>} */
  const local = new Map();
  /** @param {any[]|undefined} list @param {Owner} src @param {number} [lv] уровень хозяина для at @param {boolean} [self] своё умение героя */
  const addMods = (list, src, lv, self) => {
    for (const m of list || []) {
      if (m.at && (lv ?? lvl) < m.at) continue;
      // владение, которое мастер забрал у этого умения; с условием (пока носите камень) своим не считается
      for (const e of toEntries(m, src, sctx, subst)) if (!(gm && self && m.if === undefined && gm.tookMod(e.k, `${src.kind}:${src.id}`))) bag.push(e);
    }
  };
  // «Мастер разрешил»: решения об этом герое (build.gm). Нет решений — ничего ниже не меняется
  const gm = opt.gm ?? gmLens(b.gm);
  for (const o of live) {
    const ow = ownerOf(o);
    addMods(body0 ? (o.f.mods || []).filter((/** @type {any} */ m) => !bodyOwn(o.kind, m.k)) : o.f.mods, ow, ownerLvl(ow), true);
  }
  if (gm) addMods(gm.nums, GM_SRC);
  // ступени складываются: одно и то же число разных ступеней (−2 и ещё −2) — одна строка, а не по строке на ступень.
  // Множители («скорость вдвое», «скорость 0») не складываются: действует строжайший
  /** @type {any[]} */
  const exhMods = [];
  for (const m of (rules.conditions.get('exhaustion')?.steps || []).slice(0, exh).flat()) {
    const at = typeof m.v === 'number' && !m.k.endsWith('.mul') ? exhMods.findIndex((x) => x.k === m.k && typeof x.v === 'number') : -1;
    if (at < 0) exhMods.push(m); else exhMods[at] = { ...exhMods[at], v: exhMods[at].v + m.v };
  }
  addMods(exhMods, { kind: 'cond', id: 'exhaustion', n: `${D.CONDITIONS.exhaustion} ${exh}` });
  for (const x of items) {
    const free = freeOf(x);
    if (!free && !itemOn(x)) continue;
    const src = { kind: 'item', id: x.rec.id, uid: x.it.uid, n: itemName(rules, x.it) };
    for (const m of x.rec.mods || []) {
      if (free && !free.includes(m.k)) continue;
      const e = toEntry(m, src, sctx, subst);
      if (!e) continue;
      // условие, которого ядро не знает (против драконов), — подсказкой листа, а не молча к этому оружию
      if (x.weapon && !e.ask.length && e.k.startsWith('weapon.')) {
        // каким это оружие бывает (чем бить, кость, вид урона, возвращается): общие правила чтения, но только про него (ОЩ-188)
        bag.push({ ...e, uid: x.it.uid });
      } else if (x.weapon && WEAPON_LOCAL.test(e.k) && !e.ask.length) {
        const l = local.get(x.it.uid) || [];
        l.push(e);
        local.set(x.it.uid, l);
      } else bag.push(e);
    }
  }
  // проклятие вещи (И9): пока оно сработало и не снято, его изменения на герое — даже без настройки (доспех уязвимости, камень неудачи)
  for (const x of items) {
    const cu = x.it.cu && x.rec?.curse && x.rec.curse !== true ? x.rec.curse : undefined;
    if (!cu?.mods || (cu.worn && x.it.eq === undefined)) continue;
    const src = { kind: 'item', id: x.rec.id, uid: x.it.uid, n: `${itemName(rules, x.it)}: проклятие` };
    for (const m of cu.mods) {
      const e = toEntry(m, src, sctx, subst);
      if (e) bag.push(e);
    }
  }
  for (const e of selfEff) {
    // изменение «до следующей атаки» (once: 'attack') после атаки уже не действует
    addMods(e.a.opts?.shot ? (e.eff.mods || []).filter((/** @type {any} */ m) => m.once !== 'attack') : e.eff.mods, e.eff.once ? { ...e.owner, once: true } : e.owner);
    // вариант, выбранный при наложении (Улучшение характеристики: Кошачья грация) — opts.way в state.act
    const way = e.eff.pick && e.a.opts?.way ? e.eff.pick.find((/** @type {any} */ w) => w.id === e.a.opts.way) : undefined;
    if (way) addMods(way.mods, { ...e.owner, n: `${e.owner.n || ''}: ${way.n}` });
  }
  // сопротивление, выбранное при наложении (Поглощение стихий: к тому виду урона, что пришёл) — opts.res в state.act
  for (const a of st.act || []) {
    if (!Array.isArray(a.opts?.res)) continue;
    // Поглощение стихий: сопротивление — до начала следующего хода, а добавка к удару — до его конца
    if (a.left === 'next-turn-end' && st.turn?.me && st.turn.round > (a.opts.r ?? 0)) continue;
    addMods(a.opts.res.map((/** @type {string} */ t) => ({ k: `res.${t}` })), { kind: a.src === 'spell' ? 'spell' : 'act', id: a.id, n: rules.spells.get(a.id)?.n, slot: a.slot });
  }
  // призванный делится защитой с хозяином (дрейк Наездника на дрейке: сопротивление виду урона его сущности, пока он рядом)
  for (const s of st.sum || []) {
    const x = rules.creatures.get(s.id);
    if (!x?.share?.res) continue;
    const sub = makeSubst(rules, new Map(Object.entries(s.pick || {}).map(([k, v]) => [k, [String(v)]]))).sub;
    const got = sub(x.share.res);
    const types = (Array.isArray(got) ? got : [got]).filter((/** @type {any} */ t) => typeof t === 'string' && !t.startsWith('$'));
    addMods(types.map((/** @type {string} */ t) => ({ k: `res.${t}` })), { kind: 'act', id: s.via, n: x.n });
  }
  // тело облика: его защиты и особенности
  if (body0) for (const t of bodyMods(body0.c)) addMods(t.mods, { kind: 'creature', id: body0.c.id, n: t.n ? `${body0.n}: ${t.n}` : body0.n });
  if (Array.isArray(hero.over)) addMods(hero.over.map((/** @type {any} */ { note, ...m }) => m), { kind: 'over', id: 'over', n: 'Правка листа' });
  // иммунитет к состоянию от умения, вещи или эффекта (Бездумная ярость, Аура отваги, Облик ужаса): наложенное раньше
  // приостановлено, но не снято (PHB, Берсерк: «если вы были очарованы или испуганы, эффект приостанавливается на время ярости»).
  // Изменения состояний собираются после этого, чтобы приостановленное ничего не меняло
  const blocked = [...conds].filter((id) => bag.get(`cimm.${id}`).length > 0);
  if (blocked.length) {
    // заново, без приостановленных и того, что шло только вместе с ними (Паралич → Недееспособный)
    const was = [...conds];
    conds.clear();
    /** @param {string} id */
    const again = (id) => {
      if (conds.has(id) || blocked.includes(id)) return;
      conds.add(id);
      for (const x of rules.conditions.get(id)?.implies || []) again(x);
    };
    for (const c of st.cond || []) again(c.id);
    for (const e of selfEff) {
      for (const c of e.a.opts?.bare ? [] : e.eff.cond || []) again(c);
      const way = e.eff.pick && e.a.opts?.way ? e.eff.pick.find((/** @type {any} */ w) => w.id === e.a.opts.way) : undefined;
      for (const c of way?.cond || []) again(c);
    }
    for (const id of was) if (!conds.has(id) && !paused.includes(id) && blocked.includes(id)) paused.push(id);
    for (const id of [...conds]) if (!was.includes(id)) conds.delete(id);
  }
  for (const id of conds) addMods(rules.conditions.get(id)?.mods, { kind: 'cond', id, n: D.CONDITIONS[id] });
  // состояние пришло от чужого заклинания: его слова (спасбросок в конце хода, чем вырваться) держатся вместе с ним
  for (const id of new Set((st.cond || []).filter((/** @type {any} */ c) => c.sp && conds.has(c.id)).map((/** @type {any} */ c) => c.sp))) {
    const sp = rules.spells.get(id);
    addMods(sp?.on?.mods, { kind: 'spell', id, n: sp?.n });
  }

  // ——— переменные формул ———
  /** @type {Record<string, number>} */
  const scores = {};
  /** @type {Record<string, number>} */
  const mod = {};
  /** @type {Record<string, number>} */
  const xv = {};
  /** @type {Record<string, number>} */
  const speedNow = {};
  let hpMaxNow = 0;
  /** @type {Record<string, {ab:string, dc:number, atk:number, mod:number}>} */
  const casting = {};

  // круг ячеек договора (колдун): переменная формул pact («Таинственная кара»: (1 + pact)d8)
  let pactLvl = 0;
  for (const [cid, k] of Object.entries(w.levels)) {
    if (castOf(rules, cid, w.subs[cid])?.slots === 'pact') pactLvl = rules.classes.get(cid)?.cols?.slot_lvl?.[k - 1] ?? 0;
  }
  /** Модификатор, которым бьют освоенным оружием, по свойству мастерства (hit.mod): считают строки атак ниже. */
  let hitMod = 0;
  /** @param {Owner} ow @param {Record<string, number>} [more] */
  const varsFor = (ow, more = {}) => (/** @type {string} */ name) => {
    if (name in more) return more[name];
    if (name === 'lvl') return lvl;
    if (name === 'clvl') return ownerLvl(ow);
    if (name === 'pb') return pb;
    if (name === 'tier') return tierOf(lvl);
    if (name === 'pact') return pactLvl;
    if (name === 'slot') return ow.slot;
    if (name === 'die') return ow.die;
    // чем бьют: модификатор характеристики этой атаки; вне удара — того освоенного оружия, что наготове
    if (name === 'hit.mod') return hitMod;
    if (name === 'n' && ow.paid !== undefined) return ow.paid;
    // сколько зарядов осталось у вещи, которой принадлежит кнопка (взрыв посоха силы: 8 × заряды)
    if (name === 'charges' && ow.uid) {
      const it = hero.bag?.items?.find((/** @type {any} */ x) => x.uid === ow.uid);
      const max = it && chargesOf(rules.items.get(it.id))?.max;
      return typeof max === 'number' ? Math.max(0, max - (it.ch || 0)) : undefined;
    }
    if (name === 'hp.max') return hpMaxNow;
    if (name === 'attuned') return attunedCount(hero, rules);
    if (name === 'shield') return shieldIt ? shieldIt.armor.ac + bag.get('ac').filter((e) => e.src.uid === shieldIt.it.uid).reduce((s, e) => s + (typeof e.v === 'number' ? e.v : 0), 0) : 0;
    const m = /^(mod|score|save|col|lvl|speed|x|spell)\.(.+)$/.exec(name);
    if (!m) return undefined;
    switch (m[1]) {
      case 'mod': return mod[m[2]];
      case 'score': return scores[m[2]];
      // бонус спасброска героя (эхо Рыцаря эха): спасброски считаются раньше призванных
      case 'save': return saves[m[2]]?.v;
      case 'lvl': return w.levels[m[2]] ?? 0;
      case 'col': return ow.cls ? rules.classes.get(ow.cls)?.cols?.[m[2]]?.[ownerLvl(ow) - 1] : undefined;
      case 'speed': return speedNow[m[2]] ?? 0;
      case 'x': return xv[m[2]] ?? 0;
      case 'spell': {
        // заклинание черты или расы — по характеристике, которую назвали вместе с ним
        if (ow.ab) {
          const m2 = mod[ow.ab];
          return m[2] === 'dc' ? 8 + pb + m2 + sum('spell.dc') : m[2] === 'atk' ? pb + m2 + sum('spell.atk') : m[2] === 'mod' ? m2 : undefined;
        }
        // ничьё (вещь, черта) — по лучшей из своих заклинательных характеристик
        const c = (ow.cls && casting[ow.cls]) || bestCast(Object.values(casting));
        if (!c) return undefined;
        return m[2] === 'dc' ? c.dc : m[2] === 'atk' ? c.atk : m[2] === 'mod' ? c.mod : undefined;
      }
    }
    return undefined;
  };
  /** Величина изменения; ошибка формулы не роняет лист, а пишется в problems. @param {Entry} e */
  const val = (e) => {
    // прибавка костями к броску (Благословение: к4) в число листа не входит — её бросают вместе с к20 (rolls.js)
    if (PLUS_DICE_K.test(e.k) && isDiceF(e.v)) return 0;
    try {
      return valueOf(e, varsFor(e.src));
    } catch (err) {
      problems.push(`${e.src.kind} ${e.src.id}: «${e.k}» = «${e.v}»: ${err instanceof FormulaError ? err.message : String(err)}`);
      return 0;
    }
  };
  /** Формула с хозяином; null — не посчиталась. @param {any} f @param {Owner} ow @param {Record<string, number>} [more] */
  const calc = (f, ow, more) => {
    if (f === undefined || f === null) return null;
    if (typeof f === 'number') return f;
    try {
      return evaluate(subst(f), varsFor(ow, more));
    } catch (err) {
      problems.push(`${ow.kind} ${ow.id}: «${f}»: ${err instanceof Error ? err.message : String(err)}`);
      return null;
    }
  };
  /** Кубики формулы строкой: '1d10 + 5'. @param {any} f @param {Owner} ow @param {Record<string, number>} [more] @param {number} [plus] */
  const dice = (f, ow, more, plus = 0) => {
    try {
      const r = toDice(subst(f), varsFor(ow, more));
      r.k += plus;
      return diceText(r);
    } catch (err) {
      problems.push(`${ow.kind} ${ow.id}: «${f}»: ${err instanceof Error ? err.message : String(err)}`);
      return null;
    }
  };

  // хиты как условие («хиты не больше половины») проверяются, когда максимум уже известен
  const hpNow = hpIn(st);
  /** @param {Entry} e */
  const hpOk = (e) => e.hp.every((raw) => {
    const t = parseToken(raw);
    if (!hpNow) return t.neg;
    const ok = t.vals.some((v) => (v === 'zero' ? hpNow.cur === 0 : v === 'half' ? hpNow.cur <= Math.floor(hpMaxNow / 2) : v === 'under' ? hpNow.cur * 2 < hpMaxNow : v === 'temp' ? (hpNow.temp || 0) > 0 : false));
    return t.neg ? !ok : ok;
  });
  /** Сумма изменений с ключом. @param {string} k @param {RollCtx} [c] */
  const sum = (k, c) => bag.get(k, c, hpOk).reduce((s, e) => s + val(e), 0);
  /**
   * Лишние кости урона (dmg.dice.*, тред Б4): Симбиотическая сущность, Божественное благоволение, Стихийное оружие.
   * Каждая — отдельным броском своего вида урона; вид не задан — как у самого броска; список — выбранный при накладывании.
   * @param {string[]} keys окончания ключа (all, weapon, melee-weapon…) @param {RollCtx} c
   * @returns {Array<{d:string, t?:string, from:string, n?:string, once?:string}>}
   */
  const extraDice = (keys, c) => {
    /** @type {Array<{d:string, t?:string, from:string, n?:string, once?:string}>} */
    const out = [];
    for (const k of keys) {
      for (const e of bag.get(`dmg.dice.${k}`, c, hpOk)) {
        // «−1к4» (Уменьшение): кость вычитается из урона оружия
        const neg = String(e.v).startsWith('-');
        const d0 = dice(neg ? String(e.v).slice(1) : e.v, e.src, e.src.slot !== undefined ? { slot: e.src.slot } : undefined);
        if (!d0 || d0 === '0') continue;
        const d = neg ? `-${d0}` : d0;
        const t = Array.isArray(e.t) ? (e.src.type && e.t.includes(e.src.type) ? e.src.type : undefined) : e.t ?? c.type?.[0];
        out.push({ d, ...(t ? { t } : {}), from: e.src.id, ...(e.src.n ? { n: e.src.n } : {}), ...(e.once ? { once: e.once } : {}) });
      }
    }
    return out;
  };
  /** Есть ли флаг. @param {string} k @param {RollCtx} [c] */
  const flag = (k, c) => bag.get(k, c, hpOk).length > 0;
  const sunSafe = flag('immune.sunlight');
  /** Наибольшее (или undefined). @param {string} k @param {RollCtx} [c] */
  const most = (k, c) => {
    const l = bag.get(k, c, hpOk);
    return l.length ? Math.max(...l.map(val)) : undefined;
  };
  /** Наименьшее (или undefined). @param {string} k @param {RollCtx} [c] */
  const least = (k, c) => {
    const l = bag.get(k, c, hpOk);
    return l.length ? Math.min(...l.map(val)) : undefined;
  };
  /** Произведение множителей. @param {string} k */
  const mul = (k) => bag.get(k, undefined, hpOk).reduce((s, e) => s * val(e), 1);
  /** Откуда изменение: для экрана «почему так». @param {string} k @param {RollCtx} [c] */
  const why = (k, c) => bag.get(k, c, hpOk).map((e) => ({ src: e.src, v: val(e) }));
  pb += sum('pb.add');

  // ——— характеристики ———
  // в чужом теле Сила, Ловкость и Телосложение — существа (у Превращения все шесть): свои прибавки класса, расы и черт
  // остались в своём теле, действуют только наложенное и надетое
  const taken = new Set(body0 ? (body0.mind ? ['str', 'dex', 'con'] : D.ABILITIES) : []);
  // числа вписаны готовыми на нынешнем уровне (build.sum): +4 «Дикого чемпиона» в них уже есть
  const counted = hero.build.sum === true && (hero.build.now ?? 1) >= hero.build.lv.length;
  for (const a of D.ABILITIES) {
    const base = taken.has(a) ? body0?.c.ab?.[a] ?? w.scores[a] : w.scores[a];
    const from = (/** @type {string} */ k) => bag.get(k, undefined, hpOk).filter((e) => !taken.has(a) || BODY_SRC.has(e.src.kind)).map(val);
    const add = bag.get(`ab.${a}`, undefined, hpOk).filter((e) => !(counted && e.src.kind === 'class') && (!taken.has(a) || BODY_SRC.has(e.src.kind))).map(val).reduce((s, v) => s + v, 0);
    const caps = from(`ab.${a}.cap`);
    let s = base + add;
    if (add > 0) s = Math.min(s, Math.max(base, caps.length ? Math.max(...caps) : 20));
    s = Math.max(s, ...from(`ab.${a}.min`)) + from(`ab.${a}.top`).reduce((n, v) => n + v, 0);
    // «становится 1» (Слабоумие), «падает до 3» (Исполнение желаний): последнее слово за пределом сверху
    s = Math.min(s, ...from(`ab.${a}.max`));
    scores[a] = Math.max(1, Math.min(30, s));
    mod[a] = abMod(scores[a]);
  }

  // ——— особые величины классов (x.<имя>) ———
  for (const name of rules.xvars) {
    const base = most(`x.${name}`);
    const add = sum(`x.${name}.add`);
    if (base !== undefined || add) xv[name] = (base ?? 0) + add;
  }

  // ——— владения ———
  const first = rules.classes.get(firstCls);
  /** Владения из источника; мастер забрал — их здесь нет. @param {string} k @param {string[]|undefined} list @param {string} src @returns {string[]} */
  const own = (k, list, src) => (gm ? (list || []).filter((x) => !gm.took(`${k}.${x}`, src)) : list || []);
  /** @type {Set<string>} */
  const profArmor = new Set(own('armor', first?.prof?.armor, `cls:${firstCls}`));
  /** @type {Set<string>} */
  const profWeapon = new Set(own('weapon', first?.prof?.weapons, `cls:${firstCls}`));
  /** @type {Set<string>} */
  const tools = new Set([...own('tool', first?.prof?.tools, `cls:${firstCls}`), ...own('tool', bg?.tools, `bg:${b.bg}`)]);
  for (const id of Object.keys(w.levels)) {
    if (id === firstCls) continue;
    const m = rules.classes.get(id)?.multi?.prof;
    for (const x of own('armor', m?.armor, `cls:${id}`)) profArmor.add(x);
    for (const x of own('weapon', m?.weapons, `cls:${id}`)) profWeapon.add(x);
    for (const x of own('tool', m?.tools, `cls:${id}`)) tools.add(x);
  }
  for (const k of bag.keys('prof.')) {
    if (!flag(k)) continue;
    const [, kind, what] = k.split('.');
    (kind === 'armor' ? profArmor : kind === 'weapon' ? profWeapon : tools).add(what);
  }
  /** @type {Set<string>} */
  const langs = new Set(own('lang', raceLangs(race, sub), `race:${b.race}`));
  /** @type {Set<string>} */
  const skillProf = new Set(own('skill', bg?.skills, `bg:${b.bg}`));
  for (const [cid, list] of w.picked) {
    const from = rules.choices.get(cid)?.c?.from;
    const isClassSkills = !from && /-skills$/.test(cid) && rules.classes.has(cid.replace(/-skills$/, ''));
    if (from?.skills || isClassSkills) for (const x of own('skill', list, `pick:${cid}`)) skillProf.add(x);
    if (from?.langs) for (const x of own('lang', list, `pick:${cid}`)) langs.add(x);
    if (from?.tools) for (const x of own('tool', list, `pick:${cid}`)) tools.add(x);
  }
  for (const g of b.gain || []) {
    if (g.kind === 'skill') for (const x of own('skill', [g.id], 'gain')) skillProf.add(x);
    if (g.kind === 'lang') for (const x of own('lang', [g.id], 'gain')) langs.add(x);
    if (g.kind === 'tool') for (const x of own('tool', [g.id], 'gain')) tools.add(x);
  }
  if (gm) for (const [k, set] of /** @type {Array<[string, Set<string>]>} */ ([['armor', profArmor], ['weapon', profWeapon], ['tool', tools], ['lang', langs], ['skill', skillProf]])) for (const x of gm.given(k)) set.add(x);
  for (const k of bag.keys('skill.prof.')) if (flag(k)) skillProf.add(k.slice('skill.prof.'.length));
  // «владение навыком, а если оно уже есть — +1» (камни Йоун знаний)
  /** @type {Set<string>} */
  const skillOr = new Set();
  for (const k of bag.keys('skill.or.')) {
    if (!flag(k)) continue;
    const s = k.slice('skill.or.'.length);
    if (skillProf.has(s)) skillOr.add(s);
    else skillProf.add(s);
  }
  // «владение навыком, а если оно уже есть — компетентность» (Отличная память, Внимательный)
  /** @type {Set<string>} */
  const skillUp = new Set();
  for (const k of bag.keys('skill.up.')) {
    if (!flag(k)) continue;
    const s = k.slice('skill.up.'.length);
    // две такие черты на один навык: первая дала владение, вторая застала его
    const up = bag.get(k, undefined, hpOk).filter((e) => !gm || !gmTook(gm.now.get(`skill.${s}`), `${e.src.kind}:${e.src.id}`, true));
    if (up.length && (skillProf.has(s) || up.length > 1)) skillUp.add(s);
    skillProf.add(s);
  }
  for (const k of bag.keys('lang.')) if (flag(k)) langs.add(k.slice('lang.'.length));
  /** @type {Set<string>} */
  const saveProf = new Set(own('save', first?.saves, `cls:${firstCls}`));
  for (const k of bag.keys('save.prof.')) if (flag(k)) saveProf.add(k.slice('save.prof.'.length));
  if (gm) for (const x of gm.given('save')) saveProf.add(x);

  /** Владеет ли герой оружием. @param {any} x */
  const weaponProf = (x) => {
    const id = x.it.base ?? x.it.id;
    // посох бьёт как боевой посох (И9): владение боевым посохом годится
    // огнестрельным владеют отдельно: ни простое, ни воинское владение его не даёт (DMG, «Огнестрельное оружие»)
    return !!flag('weapon.prof', { uid: x.it.uid }) || profWeapon.has((x.weapon.props || []).includes('firearm') ? 'firearm' : x.weapon.cat) || profWeapon.has(id) || profWeapon.has(x.it.id) || (x.rec?.cat === 'staff' && profWeapon.has('quarterstaff'))
      // мастер решил, что огнестрельное в его мире привычно («Домашние правила»)
      || ((x.weapon.props || []).includes('firearm') && hero.house?.opt?.firearms === true && profWeapon.has('martial'))
      // солнечным клинком владеют и те, кто владеет коротким мечом
      || (x.rec?.base?.prof || []).some((/** @type {string} */ w) => profWeapon.has(w));
  };

  if (heldWeapons.some((/** @type {any} */ x) => (x.weapon.props || []).includes('finesse') && weaponProf(x))) wield.add('finesse');
  // держать мало, владеть не обязательно: так написана черта 2024 года (Оборонительный дуэлянт)
  if (heldWeapons.some((/** @type {any} */ x) => (x.weapon.props || []).includes('finesse'))) wield.add('finesse-held');

  // ——— доспех: без владения и тяжёлый без Силы ———
  /** @type {string[]} */
  const warn = [];
  let walkPenalty = 0;
  /** щит в руке есть, а КД не даёт: герой им не владеет */
  let idleShield = false;
  /** @param {string} k @param {string} [cond] @param {Owner} src */
  const synth = (k, src, cond) => {
    const e = toEntry({ k, if: cond }, src, sctx, subst);
    if (e) bag.push(e);
  };
  // застигнут врасплох, и стол играет помехой на инициативу (play.surprise 'init-dis'): пока не кончился первый ход
  if (st.turn?.surp && rules.play.surprise === 'init-dis') synth('dis.init', { kind: 'over', id: 'surprised', n: 'застали врасплох' });
  for (const x of [armorIt, shieldIt]) {
    if (!x) continue;
    const src = { kind: 'armor', id: x.it.id ?? x.it.base ?? x.it.uid, uid: x.it.uid, n: itemName(rules, x.it) };
    if (!profArmor.has(x.armor.cat) && !(itemOn(x) && x.rec?.mods?.some((/** @type {any} */ m) => m.k === 'prof.worn'))) {
      warn.push(`no-prof-armor:${x.it.uid}`);
      // щит без владения: мешает, как чужой доспех, или просто не защищает (rules.play.shieldNoProf)
      if (x === shieldIt && rules.play.shieldNoProf === 'no-ac') {
        idleShield = true;
        continue;
      }
      for (const k of ['dis.check-str', 'dis.check-dex', 'dis.save-str', 'dis.save-dex']) synth(k, src);
      synth('dis.attack', src, 'ab:str|dex');
      synth('no.cast', src);
    }
    if (x.armor.str && scores.str < x.armor.str && !flag('armor.str.none')) {
      walkPenalty = 10;
      warn.push(`heavy-armor-str:${x.it.uid}`);
    }
    // Мастер средних доспехов: средний доспех не мешает Скрытности
    // мифриловый доспех: ни помехи Скрытности, ни требования Силы
    if (x.armor.stealth === 'dis' && !flag('stealth.armor') && !(x.armor.cat === 'medium' && flag('stealth.armor.medium'))) synth('dis.skill-stealth', src);
  }

  // Маленькому тяжёлое оружие велико: помеха на атаки им (PHB гл. 5, «Тяжёлое»). Размер — тела, в котором герой, с тем, что его меняет
  // «если вы меньше Большого, становитесь Большим» (size.min): не ступень вверх, а нижняя граница
  const sizeAt = Math.max(most('size.min') ?? 0, SIZES.indexOf(body0?.c.size ?? sub?.size ?? race?.size ?? 'medium') + bag.get('size', undefined, hpOk).reduce((s, e) => s + val(e), 0));
  if (rules.play.heavy === 'small-dis' && sizeAt < SIZES.indexOf('medium')) synth('dis.attack', { kind: 'over', id: 'heavy-small', n: 'тяжёлое оружие для Маленького' }, 'weapon:heavy');
  // тяжёлому оружию нужна сила: рукопашному — Сила 13, дальнобойному — Ловкость 13, иначе помеха
  if (rules.play.heavy === 'score-13') {
    if (scores.str < 13) synth('dis.attack', { kind: 'over', id: 'heavy-str', n: 'тяжёлое оружие: Сила меньше 13' }, 'weapon:heavy & atk:melee');
    if (scores.dex < 13) synth('dis.attack', { kind: 'over', id: 'heavy-dex', n: 'тяжёлое оружие: Ловкость меньше 13' }, 'weapon:heavy & atk:ranged');
  }
  // владеете и инструментом, и навыком к месту: преимущество. Какой навык к месту, говорит мастер
  if (rules.play.toolSkill === 'adv' && tools.size) synth('adv.check', { kind: 'over', id: 'tool-skill', n: 'и инструмент, и навык' }, 'tool & skilled');
  // длинное копьё вплотную: помеха, расстояние знает игрок (PHB гл. 5, «Длинное копьё»: свойство «особое»)
  if (heldWeapons.some((/** @type {any} */ x) => (x.it.base ?? x.it.id) === 'lance' && (x.weapon.props || []).includes('special'))) synth('dis.attack', { kind: 'over', id: 'lance-near', n: 'длинное копьё вплотную' }, 'with:lance & near:5');

  // ——— проверки, навыки, спасброски ———
  const half = flag('check.half');
  // чужое тело: владения существа рядом со своими, берётся больший бонус; у Превращения своих владений нет
  const bc = body0?.c;
  if (body0 && !body0.mind) {
    skillProf.clear();
    saveProf.clear();
  }
  /** Бонус проверки характеристики без владения. @param {string} a */
  const checkBase = (a) => {
    let extra = 0;
    if (flag(`check.half.up.${a}`)) extra = Math.ceil(pb / 2);
    else if (half) extra = Math.floor(pb / 2);
    return mod[a] + extra + sum(`check.${a}`) + sum('check.all');
  };
  /** @type {Record<string, {v:number, prof:number, ab:string}>} */
  const skills = {};
  for (const [s, { ab }] of Object.entries(D.SKILLS)) {
    const has = skillProf.has(s);
    const exp = has && (gm?.expert(s) || flag(`skill.exp.${s}`) || skillUp.has(s) || flag(`check.exp.${ab}`));
    const profLvl = exp ? 2 : has ? 1 : 0;
    const v = has ? mod[ab] + pb * profLvl + sum(`check.${ab}`) + sum('check.all') : checkBase(ab);
    skills[s] = { v: v + sum(`skill.${s}`) + (skillOr.has(s) ? 1 : 0), prof: profLvl || (half || flag(`check.half.up.${ab}`) ? 0.5 : 0), ab };
    if (typeof bc?.skills?.[s] === 'number') Object.assign(skills[s], { v: Math.max(skills[s].v, bc.skills[s]), prof: Math.max(skills[s].prof, 1) });
  }
  /** @type {Record<string, number>} */
  const checks = {};
  for (const a of D.ABILITIES) checks[a] = checkBase(a);
  /** @type {Record<string, {v:number, prof:boolean, fail:boolean}>} */
  const saves = {};
  for (const a of D.ABILITIES) {
    const prof = saveProf.has(a);
    const own = mod[a] + (prof ? pb : 0);
    const its = typeof bc?.saves?.[a] === 'number' ? bc.saves[a] : undefined;
    saves[a] = { v: Math.max(own, its ?? own) + sum(`save.${a}`) + sum('save.all'), prof: prof || its !== undefined, fail: flag(`save.fail.${a}`) };
  }
  const init = checks.dex + sum('init');

  // ——— хиты ———
  /** @type {Record<string, {max:number, used:number}>} */
  const hd = {};
  let hpBase = 0;
  (b.lv || []).forEach((/** @type {any} */ e, /** @type {number} */ i) => {
    const die = rules.classes.get(e.cls)?.hd ?? 0;
    const gain = i === 0 ? die : e.hp === 'avg' ? hdAvg(die) : Number(e.hp) || 0;
    hpBase += Math.max(1, gain + mod.con); // хотя бы 1 хит за уровень
    const key = String(die);
    hd[key] = hd[key] || { max: 0, used: 0 };
    hd[key].max++;
  });
  for (const [k, v] of Object.entries(st.hd || {})) if (hd[k]) hd[k].used = v;
  hpMaxNow = hpBase;
  // «максимум хитов нельзя уменьшить» (Единение с не-жизнью): всё, что его убавляет, не считается
  const hpKeep = bag.get('hp.max.keep').length > 0;
  const hpAdd = bag.get('hp.max').filter((e) => !e.hp.length).reduce((s, e) => s + (hpKeep ? Math.max(0, val(e)) : val(e)), 0);
  const hpMul = bag.get('hp.max.mul').filter((e) => !e.hp.length && !(hpKeep && val(e) < 1));
  hpMaxNow = Math.max(1, Math.floor((hpBase + hpAdd) * hpMul.reduce((s, e) => s * val(e), 1)));
  // свои хиты в чужом теле ждут возвращения и от его Телосложения не меняются: их считает лист без облика
  const home = body0 ? derive({ ...hero, state: { ...st, form: undefined } }, rules, opt) : null;
  const hp = home ? home.hp : { max: hpMaxNow, cur: st.hp?.cur ?? hpMaxNow, temp: st.hp?.temp ?? 0 };
  // истощение 4 делит вдвое максимум хитов того тела, в котором герой сейчас
  const less = hpMul.filter((e) => e.src?.kind === 'cond').reduce((s, e) => s * val(e), 1);
  // хиты в облике остались свои (form.thp: 'own' | 'out'): максимум тоже свой
  const formHp = !body0 ? 0 : home && !st.form.hp ? home.hp.max : Math.max(1, Math.floor((body0.c.hpAvg ?? avgOf(body0.c.hp, varsFor({ kind: 'creature', id: body0.c.id }))) * less));
  if (body0) hpMaxNow = formHp;

  // ——— скорость, чувства ———
  /** @type {Record<string, number>} */
  const speedBase = bc ? bc.speed || {} : { ...(race?.speed || {}), ...(sub?.speed || {}) };
  for (const [m, v] of Object.entries(speedBase)) if (typeof v === 'number') speedNow[m] = v;
  const walkMax = most('speed.walk');
  if (walkMax !== undefined) speedNow.walk = Math.max(speedNow.walk ?? 0, walkMax);
  // ходьба считается целиком раньше других скоростей: «скорость лазания, равная скорости ходьбы» (Странник следопыта,
  // Рождённый бурей жреца) берёт уже прибавленную ходьбу
  if (bag.keys('speed.').includes('speed.walk.add')) speedNow.walk = (speedNow.walk ?? 0) + sum('speed.walk.add');
  if (walkPenalty) speedNow.walk = Math.max(0, (speedNow.walk ?? 0) - walkPenalty);
  for (const k of bag.keys('speed.')) {
    const m = /^speed\.([a-z]+)$/.exec(k);
    if (!m || m[1] === 'walk' || m[1] === 'mul') continue;
    const v = most(k);
    if (v !== undefined) speedNow[m[1]] = Math.max(speedNow[m[1]] ?? 0, v);
  }
  // облако и лужа: остаётся один способ передвигаться (speed.only.fly)
  const only = bag.keys('speed.only.').filter((k) => flag(k));
  if (only.length) {
    for (const m of Object.keys(speedNow)) delete speedNow[m];
    for (const k of only) speedNow[k.slice('speed.only.'.length)] = most(k) ?? 0;
  }
  for (const k of bag.keys('speed.')) {
    const m = /^speed\.([a-z]+)\.add$/.exec(k);
    // «все ваши скорости растут» (наручи стремительности): прибавка только к той скорости, что уже есть
    if (m && m[1] !== 'walk' && (speedNow[m[1]] ?? 0) > 0) speedNow[m[1]] = speedNow[m[1]] + sum(k);
  }
  const speedMul = mul('speed.mul');
  // Рывок даёт ещё одну скорость со всеми её изменениями (PHB гл. 9), второй Рывок в тот же ход — ещё одну, а не вдвое от удвоенной
  const dash = sum('speed.dash');
  /** @type {Record<string, number>} */
  const speed = {};
  // «не может перемещаться» (Парализованный, Ошеломлённый, Без сознания) — все скорости 0
  const stuck = flag('no.move');
  for (const [m, v] of Object.entries(speedNow)) speed[m] = stuck ? 0 : Math.floor(v * speedMul * mul(`speed.mul.${m}`)) * (1 + dash);
  // «скорость не больше 10 футов» (Слово силы: боль) — и с прибавками
  const slow = least('speed.max');
  if (slow !== undefined) for (const m of Object.keys(speed)) speed[m] = Math.min(speed[m], slow * (1 + dash));
  /** @type {Record<string, number>} */
  const senses = {};
  for (const [s, v] of Object.entries(bc?.senses || {})) if (s !== 'pp' && typeof v === 'number') senses[s] = v;
  for (const k of bag.keys('sense.')) {
    const m = /^sense\.([a-z]+)$/.exec(k);
    if (m) {
      const v = most(k);
      if (v !== undefined) senses[m[1]] = Math.max(senses[m[1]] ?? 0, v);
    }
  }
  // «тёмное зрение на 60 футов, а если оно уже есть — +60» (очки ночи): ключ sense.<чувство>.or;
  // «60 футов, а если уже есть — +30» (пространственная петля): .or 30 и .else 30 — .else добавляется, только если чувства не было
  const hadSense = new Set(Object.keys(senses));
  for (const k of bag.keys('sense.')) {
    const m = /^sense\.([a-z]+)\.or$/.exec(k);
    if (m) senses[m[1]] = (senses[m[1]] ?? 0) + sum(k);
  }
  for (const k of bag.keys('sense.')) {
    const m = /^sense\.([a-z]+)\.else$/.exec(k);
    if (m && !hadSense.has(m[1])) senses[m[1]] = (senses[m[1]] ?? 0) + sum(k);
  }
  for (const k of bag.keys('sense.')) {
    const m = /^sense\.([a-z]+)\.add$/.exec(k);
    if (m && senses[m[1]] !== undefined) senses[m[1]] += sum(k);
  }

  // ——— Класс Доспеха ———
  const ac = (() => {
    /** @type {Array<{what:string, v:number, src?:any}>} */
    const parts = [];
    let base;
    // природный доспех (ac.natural): без доспеха и в доспехе, который даёт меньше; панцирь тортла доспехом не меняется вовсе
    /** @type {{v: number, src: any}|null} */
    let natural = null;
    for (const e of bc ? [] : bag.get('ac.natural', undefined, hpOk)) {
      const v = val(e);
      if (!natural || v > natural.v) natural = { v, src: e.src };
    }
    // прибавка волшебного доспеха — часть этого доспеха: с природным доспехом она не складывается
    const own = armorIt ? why('ac').filter((/** @type {any} */ x) => x.src?.uid === armorIt.it.uid) : [];
    const worn = () => {
      const a = armorIt.armor;
      const cap = typeof a.dex === 'number' && a.cat === 'medium' ? Math.max(a.dex, most('ac.dex.medium') ?? 0) : a.dex;
      return a.ac + (cap === true ? mod.dex : typeof cap === 'number' ? Math.min(mod.dex, cap) : 0) + own.reduce((/** @type {number} */ s, /** @type {any} */ x) => s + x.v, 0);
    };
    const skin = !!armorIt && !!natural && (flag('ac.armor.none') || natural.v > worn());
    if (armorIt && !skin) {
      const a = armorIt.armor;
      // предел Ловкости в среднем доспехе может подняться (Мастер средних доспехов: 3 вместо 2)
      const cap = typeof a.dex === 'number' && a.cat === 'medium' ? Math.max(a.dex, most('ac.dex.medium') ?? 0) : a.dex;
      const dex = cap === true ? mod.dex : typeof cap === 'number' ? Math.min(mod.dex, cap) : 0;
      base = a.ac + dex;
      parts.push({ what: 'armor', v: a.ac, src: { uid: armorIt.it.uid, id: armorIt.it.id } });
      if (dex) parts.push({ what: 'dex', v: dex });
    } else {
      // шкура существа или «Защита без доспехов» с его телом — что больше
      const hide = bc ? (typeof bc.ac === 'number' ? bc.ac : calc(bc.ac, { kind: 'creature', id: bc.id }) ?? 10) : undefined;
      base = hide ?? 10 + mod.dex;
      /** @type {any} */
      let best = null;
      for (const e of skin ? [] : bag.get('ac.calc', undefined, hpOk)) {
        const v = val(e);
        if (v > base) {
          base = v;
          best = e;
        }
      }
      if (natural && natural.v > base) {
        base = natural.v;
        best = natural;
      }
      parts.push(best ? { what: 'calc', v: base, src: best.src } : { what: hide === undefined ? 'unarmored' : 'hide', v: base });
    }
    let v = base;
    if (shieldIt && !idleShield) {
      v += shieldIt.armor.ac;
      parts.push({ what: 'shield', v: shieldIt.armor.ac, src: { uid: shieldIt.it.uid, id: shieldIt.it.id } });
    }
    for (const x of why('ac')) {
      if (skin && own.some((/** @type {any} */ y) => y.src === x.src)) continue;
      v += x.v;
      parts.push({ what: 'mod', v: x.v, src: x.src });
    }
    const min = most('ac.min');
    if (min !== undefined && min > v) {
      v = min;
      parts.push({ what: 'min', v: min });
    }
    return { v, parts };
  })();

  // ——— заклинательство ———
  /** @type {any[]} */
  const spellcasting = [];
  for (const [cid, k] of Object.entries(w.levels)) {
    const cast = castOf(rules, cid, w.subs[cid]);
    if (!cast || k < (cast.from || 1)) continue;
    const c = { spell: true, cls: cid };
    const m = mod[cast.ab];
    const one = { cls: cid, ab: cast.ab, kind: cast.kind, mod: m, dc: 8 + pb + m + sum('spell.dc', c), atk: pb + m + sum('spell.atk', c) };
    casting[cid] = one;
    spellcasting.push(one);
  }
  /** Пределы: заговоры, известные, подготовленные. */
  for (const sc of spellcasting) {
    const ow = /** @type {Owner} */ ({ kind: 'class', id: sc.cls, cls: sc.cls });
    for (const o of owned) {
      if (o.cls !== sc.cls || (o.kind !== 'class' && o.kind !== 'subclass')) continue;
      for (const ch of o.f.choose || []) {
        if (!ch.from?.spells || ch.total === undefined) continue;
        const max = calc(ch.total, ow);
        const have = w.picked.get(ch.id)?.length ?? 0;
        if (ch.from.spells.lvl?.[0] === 0 && ch.from.spells.lvl.length === 1) sc.cantrips = { max, have, choice: ch.id };
        else sc.known = { max, have, choice: ch.id };
      }
    }
    const cast = castOf(rules, sc.cls, w.subs[sc.cls]);
    // заклинания, которые умения добавили в список этого класса (предыстория из академии, покровитель)
    sc.adds = cast ? classAdds(owned, cast.list) : new Set();
    if (cast?.prep) {
      const always = new Set(alwaysPrepared(w, sc.cls));
      const list = st.prep?.[sc.cls] || [];
      sc.prep = { max: Math.max(1, calc(cast.prep, ow) ?? 1) + sum(`prep.${sc.cls}`), have: list.filter((/** @type {string} */ id) => !always.has(id)).length };
    }
  }
  const slotMax = spellSlots(rules, w.levels, w.subs);
  const slots = slotMax.map((max, i) => {
    const l = String(i + 1);
    const extra = st.slots?.extra?.[l] ?? 0;
    const used = st.slots?.used?.[l] ?? 0;
    return { lvl: i + 1, max, extra, used, left: Math.max(0, max + extra - used) };
  });
  for (const [l, extra] of Object.entries(st.slots?.extra || {})) {
    const i = Number(l) - 1;
    if (!slots[i] && extra) slots[i] = { lvl: i + 1, max: 0, extra, used: st.slots?.used?.[l] ?? 0, left: Math.max(0, extra - (st.slots?.used?.[l] ?? 0)) };
  }
  // магия договора (колдун): ячейки отдельно, колонки slots и slot_lvl таблицы класса; все одного круга.
  // Потраченные лежат ресурсом PACT_RES (state.res), он возвращается на коротком и продолжительном отдыхе.
  /** @type {any} */
  let pact = null;
  for (const [cid, k] of Object.entries(w.levels)) {
    const cast = castOf(rules, cid, w.subs[cid]);
    if (cast?.slots !== 'pact') continue;
    const c = rules.classes.get(cid);
    const n = c?.cols?.slots?.[k - 1] ?? 0;
    const used = Math.min(n, st.res?.[PACT_RES] ?? 0);
    pact = { cls: cid, n, lvl: c?.cols?.slot_lvl?.[k - 1] ?? 0, used, left: n - used };
  }
  // чем платят умения «потратьте ячейку заклинания» (Божественная кара, обмен на единицы чародейства, Песнь защиты):
  // годится и ячейка договора, её круг — вместе с обычными (pact — сколько из них договора: у них свой знак и свой отдых).
  // Кроме цены с own («ячейка следопыта»): та только обычной
  /** @type {Array<{lvl: number, max: number, left: number, pact?: {max: number, left: number}}>} */
  const slotsPay = slots.filter(Boolean).map((/** @type {any} */ s) => ({ lvl: s.lvl, max: s.max, left: s.left }));
  if (pact?.n) {
    const same = slotsPay.find((s) => s.lvl === pact.lvl), its = { max: pact.n, left: pact.left };
    if (same) Object.assign(same, { max: same.max + pact.n, left: same.left + pact.left, pact: its });
    else slotsPay.push({ lvl: pact.lvl, ...its, pact: its });
    slotsPay.sort((a, b) => a.lvl - b.lvl);
  }

  /** Книга заклинаний классов с cast.kind 'book'. @type {Record<string, string[]>} */
  const book = {};
  for (const sc of spellcasting) if (sc.kind === 'book') book[sc.cls] = bookOf(w, sc.cls, st);
  // книга ритуалов не у волшебника (Книга древних секретов колдуна): записанное выбором how 'book' — тоже книга класса
  for (const sc of spellcasting) {
    if (sc.kind === 'book') continue;
    const list = bookOf(w, sc.cls, st);
    if (list.length) book[sc.cls] = list;
  }
  const tomes = tomesOf(w);
  // книга «Ритуального заклинателя»: не класса, а черты
  for (const [k, t] of Object.entries(tomes)) if (!w.levels[k]) book[k] = [...new Set([...t.base, ...(st.book?.[k] || [])])];

  // ——— заклинания героя ———
  /** @type {Map<string, any>} */
  const spells = new Map();
  // Одно заклинание «раз до отдыха» от двух источников (раса и черта) — два разных запаса, у каждого свой счёт.
  // Первый источник держит простое имя (старые сохранения не ломаются), следующие — «имя@источник».
  /** @type {Map<string, string>} */
  const useOwner = new Map();
  /** @param {string} id @param {string} fid */
  const useKey = (id, fid) => {
    if (!useOwner.has(id)) useOwner.set(id, fid);
    return useOwner.get(id) === fid ? id : `${id}@${fid}`;
  };
  /** @param {string} id @param {any} info */
  const addSpell = (id, info) => {
    const rec = rules.spells.get(id);
    if (!rec || !allowed(rec)) return;
    if (gm && info.by !== GM_SRC.id && info.how !== 'list' && gm.took(`spell.${id}`, `${info.cls ?? info.from ?? 'own'}:${info.how}`)) return;
    const key = `${id}|${info.cls ?? ''}|${info.how}|${info.res ?? ''}`;
    if (spells.has(key)) return;
    // дальность растёт с уровнем героя (Уход за умирающим 2024: 15, 30, 60, 120 футов)
    if (rec.rangeUp) info = { ...info, range: Math.max(info.range ?? 0, [rec.range, ...rec.rangeUp][tierOf(lvl) - 1]) };
    spells.set(key, { id, lvl: rec.lvl, school: rec.school, ...info });
  };
  /** Характеристика заклинаний варианта, взятого чертой, когда его класса у героя нет («Адепт таинств»). @param {any} o @param {any} g */
  const optAb = (o, g) => {
    const c = o.kind === 'option' && g.cls && !w.levels[g.cls] ? rules.choices.get(o.ch)?.c : undefined;
    return c?.ab !== undefined ? subst(c.ab) ?? undefined : undefined;
  };
  /**
   * Другая цена заклинания черты: запас может идти за ячейку своего круга (Cost.as). Запаса у героя нет — и способа нет.
   * @param {any[]|undefined} list @param {Owner} ow
   */
  const altOf = (list, ow) => {
    if (!list || list.some((p) => p.as !== undefined && !owned.some((o) => (o.f.res || []).some((/** @type {any} */ r) => r.id === p.res)))) return undefined;
    return list.map((p) => (p.as === undefined ? p : { ...p, as: calc(p.as, ow) ?? 0 }));
  };
  for (const o of owned) {
    for (const ch of o.f.choose || []) {
      if (!ch.from?.spells) continue;
      // у выбора черты или расы своя характеристика (ab) и накладывание без ячейки (use)
      const ab = ch.ab !== undefined ? subst(ch.ab) ?? ch.abOr : undefined;
      const payAlt = altOf(ch.payAlt, ownerOf(o));
      // в книгу заклинаний (волшебник): накладывается, только когда подготовлено (sheet.book)
      if (ch.how === 'book') continue;
      for (const id of w.picked.get(ch.id) || []) {
        const lvl0 = rules.spells.get(id)?.lvl === 0;
        // всегда подготовлено, а с use ещё и без ячейки («Фирменные заклинания»)
        if (ch.how === 'prepared') addSpell(id, { cls: o.cls, how: 'prepared', by: ch.id, ab, ...(ch.ritual ? { ritual: ch.ritual, from: o.kind } : {}) });
        if (ch.how === 'prepared' && !ch.use) continue;
        // innate без use: без ячейки на своём круге сколько угодно («Мастерство заклинаний»)
        const innate = !lvl0 && (ch.use || ch.how === 'innate');
        // «Мастерство заклинателя» (PHB, волшебник 18): без ячейки, только пока заклинание подготовлено
        // «по желанию» черты подготовки у класса не просит (Дар владения школой магии)
        if (innate && !ch.use && o.cls && !((st.prep?.[o.cls] || []).includes(id) || alwaysPrepared(w, o.cls).includes(id))) continue;
        addSpell(id, { cls: o.cls, how: lvl0 ? 'cantrip' : innate ? 'innate' : 'known', by: ch.id, ab, res: !lvl0 && ch.use ? useKey(id, o.f.id) : undefined, from: o.kind, ...(payAlt && !lvl0 ? { payAlt } : {}), ...(ch.alter && !lvl0 ? { alter: ch.alter, src: { kind: o.kind, id: o.f.id, n: o.f.n } } : {}), ...(ch.up && !lvl0 ? { slot: (rules.spells.get(id)?.lvl ?? 0) + ch.up } : {}), ...(ch.slots && !lvl0 && (ch.slots !== 'cls' || (ch.from.spells.lists || []).some((/** @type {string} */ l) => w.levels[l])) ? { slots: true } : {}), ...(ch.ritual ? { ritual: ch.ritual } : {}), ...(ch.time ? { time: ch.time } : {}) });
      }
    }
    const ow = ownerOf(o);
    for (const g of o.f.spells || []) {
      if (g.at && ownerLvl(ow) < g.at) continue;
      if (g.how === 'book') continue;
      if (g.cls === 'own' ? !w.gifts.includes(g) : g.if && !splitIf(g.if, sctx, subst)) continue;
      const id = w.gswap.get(o.f.id)?.get(g.id) ?? g.id;
      /** @type {any} */
      const info = { cls: (g.cls === 'own' ? w.main : g.cls) ?? (o.kind === 'class' || o.kind === 'subclass' ? o.cls : undefined), how: g.how, by: o.f.id, ab: g.ab !== undefined ? subst(g.ab) ?? undefined : optAb(o, g), slot: g.slot, res: g.use ? useKey(g.id, o.f.id) : undefined, from: o.kind };
      if (g.pact) info.pact = true;
      // по книге можно и ячейками героя («Затронутый феями»): кроме бесплатного раза
      if (g.slots) info.slots = true;
      if (g.ritual) info.ritual = g.ritual;
      // только на себя (Доспех теней: Доспехи мага на себя по желанию) — «на кого» не спрашивается
      if (g.self) info.self = true;
      if (g.way) info.way = g.way;
      if (g.cr !== undefined) info.cr = g.cr;
      if (g.ends) info.ends = g.ends;
      // время и дальность у этого героя свои (Круг смертности: «Уход за умирающим»)
      if (g.time) info.time = g.time;
      if (g.range) info.range = g.range;
      // другая оплата (за единицы чародейства) и как она меняет заклинание: «Глаза тьмы», «Псионическое чародейство»
      const alt = altOf(g.payAlt, ow);
      if (alt) info.payAlt = alt;
      if (g.alter) info.alter = g.alter;
      // особые условия, на которых заклинание даёт именно это умение («рука невидима», «только на змей»): карточка их говорит
      if (g.say) info.say = g.say;
      if (g.say || g.alter) info.src = { kind: ow.kind, id: ow.id, n: ow.n };
      addSpell(id, info);
    }
  }
  // переписанное в книгу черты накладывается так же, как взятое с ней: только ритуалом
  for (const [k, t] of Object.entries(tomes)) if (t.ab) for (const id of st.book?.[k] || []) addSpell(id, { how: 'known', by: t.f.id, ab: t.ab, from: 'feat', ritual: 'only' });
  for (const [cid, list] of Object.entries(st.prep || {})) for (const id of /** @type {string[]} */ (list)) addSpell(id, { cls: cid, how: 'prepared' });
  for (const g of b.gain || []) if (g.kind === 'spell') addSpell(g.id, { cls: g.cls, how: 'known', by: 'gain' });
  // «Мастер разрешил»: чужое заклинание накладывают тем классом, в чьём списке оно есть, нет такого — тем, у кого числа
  // лучше; герой без магии — лучшей из Интеллекта, Мудрости и Харизмы. Уже есть как своё — второй раз не кладём
  if (gm) for (const id of gm.given('spell')) {
    const rec = rules.spells.get(id);
    if (!rec || [...spells.values()].some((s) => s.id === id && s.how !== 'list' && (s.lvl === 0 || slotOwn(s)))) continue;
    const its = spellcasting.filter((sc) => (rec.lists || []).includes(castOf(rules, sc.cls, w.subs[sc.cls])?.list) || sc.adds.has(id));
    const cls = bestCast(its.length ? its : spellcasting)?.cls;
    const ab = cls ? undefined : ['int', 'wis', 'cha'].reduce((a, x) => (mod[x] > mod[a] ? x : a));
    addSpell(id, { cls, how: rec.lvl ? 'known' : 'cantrip', by: GM_SRC.id, ab });
  }
  // ——— облик: что в этом теле можно ———
  // недоступное из листа уходит целиком (Алексей 2026-12-23: «если персонаж в облике чего-то не может, ему это не
  // отображается»), причина остаётся в off: по ней отказывает команда, если её всё-таки позвали
  const look = lookOf(hero, rules, selfEff);
  const body = castBody(body0, rules, (k) => bag.get(k, undefined, hpOk).some((e) => e.src.kind !== 'cond' && e.src.kind !== 'armor'), { free: owned.some((o) => o.f.hook === 'archdruid'), look });
  /** @type {Array<{kind: 'spell'|'act'|'attack', id: string, why: string, cls?: string}>} */
  const denied = [];
  /** Характеристику назвал не класс, а черта или раса, хотя взяли её на уровне класса. @param {any} s запись заклинания */
  const ownAb = (s) => s.ab !== undefined && s.ab !== casting[s.cls]?.ab;
  // действующее заклинание, которое у героя есть только от черты или расы, считает своей характеристикой (Волшебный камень воина)
  for (const { owner } of [...selfEff, ...castEff]) {
    if (owner.kind !== 'spell') continue;
    const own = [...spells.values()].filter((s) => s.id === owner.id && (!owner.cls || s.cls === owner.cls));
    if (own.length && own.every(ownAb)) owner.ab = own[0].ab;
  }
  const spellList = bestFirst([...spells.values()].filter((s) => {
    if (s.how === 'list') return false;
    const why = bodySpell(body, rules.spells.get(s.id), s);
    if (why) denied.push({ kind: 'spell', id: s.id, why, ...(s.cls ? { cls: s.cls } : {}) });
    return !why;
  }).map((s) => {
    const c = s.cls && casting[s.cls];
    const ab = s.ab ?? c?.ab;
    if (!ab) return s;
    const ctx = { spell: true, spellId: s.id, cls: s.cls, lvl: s.lvl, school: s.school };
    const m = mod[ab];
    return { ...s, ab, ...(ownAb(s) ? { lent: true } : {}), dc: 8 + pb + m + sum('spell.dc', ctx), atk: pb + m + sum('spell.atk', ctx) };
  }));

  // ——— ресурсы ———
  /** @type {Record<string, any>} */
  const res = {};
  /** @param {string} id @param {any} max @param {any} on @param {Owner} ow @param {any} [die] @param {string} [n] @param {any} [roll] @param {true} [gain] */
  const addRes = (id, max, on, ow, die, n, roll, gain) => {
    const m = calc(max, ow) ?? 0;
    // общий запас двух классов (share: Божественный канал жреца и паладина) — наибольший max
    if (res[id]) {
      if (m > res[id].max) Object.assign(res[id], { max: m, left: Math.max(0, m - res[id].used), src: ow });
      return;
    }
    // запас, который копят (Безделушки души): сначала пуст, накоплено n — в записи −n
    const used = gain ? Math.max(0, m + (st.res?.[id] ?? 0)) : st.res?.[id] ?? 0;
    res[id] = { id, n, max: m, used, left: Math.max(0, m - used), on, src: ow };
    // размер кости знает и источник запаса: знак кости псионики рисуется её формой (ui/res.js resLook)
    if (die !== undefined) { res[id].die = calc(die, ow); res[id].src = { ...ow, die: res[id].die }; }
    if (roll !== undefined) res[id].roll = roll;
    if (gain) res[id].gain = true;
  };
  for (const o of owned) {
    const ow = ownerOf(o);
    for (const r of o.f.res || []) addRes(r.id, r.max, r.on, ow, r.die, r.n, r.roll, r.gain);
    for (const g of o.f.spells || []) if (g.use && !(g.at && ownerLvl(ow) < g.at)) addRes(useKey(g.id, o.f.id), g.use.n, g.use.on, ow, undefined, rules.spells.get(g.id)?.n);
    for (const ch of o.f.choose || []) {
      if (!ch.use || !ch.from?.spells) continue;
      for (const id of w.picked.get(ch.id) || []) if (rules.spells.get(id)?.lvl) addRes(useKey(id, o.f.id), ch.use.n, ch.use.on, ow, undefined, rules.spells.get(id)?.n);
    }
    /** @param {any[]|undefined} list */
    const actsRes = (list) => {
      for (const a of list || []) {
        if (a.use && !(a.at && ownerLvl(ow) < a.at) && !(a.till && ownerLvl(ow) > a.till)) addRes(a.id, a.use.n, a.use.on, ow, undefined, a.n);
        actsRes(a.eff?.acts);
      }
    };
    actsRes(o.f.acts);
  }
  // заклинания вещей «раз в день», «столько раз всего» (И4б): счёт у действия вещи, пока вещь в сумке
  for (const x of items) {
    for (const a of x.rec?.acts || []) {
      if (!kinFits(a, x.it)) continue;
      if (a.use) addRes(a.id, a.use.n, a.use.on, { kind: 'item', id: x.rec.id, uid: x.it.uid, n: itemName(rules, x.it) }, undefined, a.n ?? rules.spells.get(a.spell)?.n);
    }
  }
  // запас действий существа, чьё тело принял герой (Чернильное облако осьминога: раз до отдыха)
  /** Действия существа без броска атаки, бонусные и реакции. @type {any[]} */
  const bodyActs = bc ? [...(bc.actions || []), ...(bc.bonus || []), ...(bc.reactions || [])].filter((/** @type {any} */ a) => !a.multi && !a.atk) : [];
  for (const a of bodyActs) if (a.use) addRes(a.id, a.use.n, a.use.on, { kind: 'creature', id: bc.id, n: bc.n }, undefined, a.n);
  for (const k of bag.keys('back.')) {
    const m = /^back\.(.+)\.([a-z-]+)$/.exec(k);
    const r = m && res[m[1]];
    if (!m || !r) continue;
    r.back = { ...(r.back || {}), [m[2]]: sum(k) };
    // возвращается всё (Источник вдохновения барда): запас и зовётся «после любого отдыха», на плитке и в отказе (ПМ-11)
    if (m[2] === 'short' && sum(k) >= r.max && !r.gain) r.on = [...new Set(['short', .../** @type {string[]} */ ([]).concat(r.on)])];
  }
  // лишние использования умения (возвышенный бесконечный гримуар: Магическое восстановление дважды)
  for (const k of bag.keys('uses.')) {
    const r = res[k.slice(5)];
    if (r) Object.assign(r, { max: r.max + sum(k), left: Math.max(0, r.max + sum(k) - r.used) });
  }
  // ресурс без ограничения (Архидруид): цена им не списывается, остаток всегда полный
  for (const k of bag.keys('free.')) {
    const id = k.slice(5);
    if (res[id] && flag(k)) Object.assign(res[id], { free: true, left: Math.max(res[id].left, res[id].max) });
  }
  /** Заряды вещей: по uid. @type {Record<string, any>} */
  const charges = {};
  for (const x of items) {
    const ch = chargesOf(x.rec);
    if (!ch) continue;
    const max = calc(ch.max, { kind: 'item', id: x.rec.id }) ?? 0;
    charges[x.it.uid] = { uid: x.it.uid, id: x.rec.id, max, used: x.it.ch ?? 0, left: Math.max(0, max - (x.it.ch ?? 0)), back: ch.back, on: ch.on, ...(ch.ever ? { ever: ch.ever, sum: x.it.sum ?? 0 } : {}), ...(ch.full ? { full: ch.full } : {}) };
  }

  // ——— атаки ———
  const critRange = least('crit.range') ?? 20;
  /** Порог крита этой атаки: условие «только атаки оружием» (чемпион) к заклинанию не подходит. @param {RollCtx} c */
  const critOf = (c, at = 20) => Math.min(at, least('crit.range', c) ?? 20);
  /** Чья это черта: «кости урона провоцированной атаки дважды» (имя стоит на переключателе). */
  const oppTwice = bag.get('dmg.twice.opp')[0]?.src.n;
  // Боевые искусства монаха (martial.die): оружие монаха — короткий меч и простое рукопашное без «двуручного» и «тяжёлого»,
  // плюс названные умениями (monk.weapon.<оружие>: Посвящённое оружие, оружие кэнсэя). Работает без доспеха и щита
  // (условие у самого изменения) и только когда в руках нет ничего, кроме оружия монаха.
  /** @param {any} x */
  const monkWeapon = (x) => {
    const wp = x.weapon;
    const id = x.rec?.id ?? x.base?.id;
    const props = new Set(wp.props || []);
    return id === 'shortsword' || (wp.cat === 'simple' && wp.range === 'melee' && !props.has('two-handed') && !props.has('heavy')) || (!!id && flag(`monk.weapon.${id}`));
  };
  /** Выбранное оружие кэнсэя: слово item:kensei решается само. @param {any} x */
  const isKensei = (x) => [x.rec?.id, x.base?.id].some((id) => !!id && flag(`monk.weapon.${id}`));
  const monkish = bag.byKey.has('x.martial');
  // «держа рукопашное оружие кэнсэя» (Ловкое парирование): только у умений, как и finesse
  if (heldWeapons.some((/** @type {any} */ x) => x.weapon.range === 'melee' && isKensei(x))) wield.add('kensei');
  /** Каким словом item: умения героя отмечают оружие (eff.weapon.as). */
  const asWords = new Set([...live.flatMap((o) => (o.f.acts || []).map((/** @type {any} */ a) => a.eff?.weapon?.as)), ...selfEff.map((e) => e.eff.weapon?.as)].filter(Boolean));
  /**
   * Слова item: об этом оружии, которые ядро знает само: оружие договора, выбранное кэнсэем, оружие монаха. Без x — безоружный удар.
   * @param {Map<string, string>} marked @param {any} [x]
   */
  const itemWords = (marked, x) => {
    // умение есть, а оружие им ещё не отмечено: не оно («Таинственная кара» без призванного оружия договора)
    const item = Object.fromEntries([...asWords].map((w) => [w, !!x && marked.get(w) === x.it.uid]));
    if (monkish) Object.assign(item, { kensei: !!x && isKensei(x), monk: !!x && monkWeapon(x) });
    return Object.keys(item).length ? { item } : {};
  };
  /** Прибавки с условием item:… («оружием договора»), которое именно это оружие выполняет: ядро о своём оружии знает само. @param {string} k @param {any} x */
  const ofItem = (k, x) => {
    const { item } = /** @type {any} */ (itemWords(marked, x));
    return bag.hints.filter((e) => e.k === k && e.ask.every((a) => a.startsWith('item:') && item?.[a.slice(5)]));
  };
  /** Сколько атак действием «Атака» именно этим оружием. @param {any} x */
  const perOf = (x) => Math.max(0, ...ofItem('attacks', x).map(val));
  const martialDie = heldWeapons.every(monkWeapon) ? most('martial.die') : undefined;
  /** @type {any[]} */
  const attacks = [];
  /** Лишние кости строки атаки: поле extra есть, только когда они есть. @param {any[]} list */
  const withExtra = (list) => (list.length ? { extra: list } : {});
  // ——— бой двумя оружиями (rules.play.offhand; 2014 — PHB гл. 9 «Сражение двумя оружиями») ———
  // Действием «Атака» бьют лёгким рукопашным оружием в одной руке, тогда бонусным действием — другим лёгким рукопашным
  // во второй руке, к урону без модификатора характеристики (кроме отрицательного). Черта «Использование двух оружий»
  // снимает требование «лёгкое» (одноручное рукопашное). Ничего в основной руке — оружие второй руки бьёт как обычное.
  const off = rules.play.offhand;
  const twfHeavy = flag('twf.heavy'), twfOff = flag('twf.off');
  /** Годится для боя двумя оружиями (main — в основной руке). @param {any} x @param {boolean} [main] */
  const twfFits = (x, main = false) => {
    const pr = x.weapon.props || [];
    const needLight = main ? off.mainLight : off.light;
    return (!off.melee || x.weapon.range === 'melee') && !pr.includes('two-handed') && (!needLight || pr.includes('light') || twfHeavy || (twfOff && !main && x.weapon.range === 'melee') || flag('weapon.light', { uid: x.it.uid }));
  };
  // рука вещи: где держат, а брошенное (away) — откуда бросили: урон второй руки без модификатора и после броска
  const eqOf = (/** @type {any} */ x) => x.it.eq ?? (x.it.away && x.it.away !== 'bag' ? x.it.away : undefined);
  // брошенное оружие основной руки ещё открывает удар второй рукой в этот ход (метнули топор — бьют вторым)
  const mainHeld = items.filter((/** @type {any} */ x) => x.weapon && (eqOf(x) === 'main' || eqOf(x) === 'both'));
  /** Почему оружие второй руки не бьёт бонусным действием (что сделать); '' — бьёт. @param {any} x */
  const twfWhy = (x) => {
    const nm = (/** @type {any} */ y) => y.rec?.n ?? y.base?.n ?? y.it.name ?? 'оружие';
    if (off.melee && x.weapon.range !== 'melee') return 'Второй удар бонусным действием бывает только оружием ближнего боя. Сейчас этим оружием бьют действием «Атака».';
    if (!twfFits(x)) return `Для второго удара бонусным действием во второй руке нужно лёгкое оружие: кинжал, короткий меч, ручной топор. «${nm(x)}» бьёт действием «Атака». Не лёгкое можно с чертой «Использование двух оружий».`;
    if (!mainHeld.some((/** @type {any} */ m) => twfFits(m, true))) {
      const m = mainHeld[0];
      if (m.it.eq === 'both') return `«${nm(m)}» держат двумя руками: второго удара нет. Возьмите его одной рукой на «Экипировке».`;
      return off.melee && m.weapon.range !== 'melee' ? `Второй удар бонусным действием бывает после атаки рукопашным оружием, а «${nm(m)}» дальнобойное. Сейчас оружием второй руки бьют действием «Атака».`
        : twfOff ? `Не лёгким может быть только оружие второй руки. Возьмите лёгкое оружие в основную руку, а «${nm(m)}» во вторую.`
        : `Для второго удара бонусным действием и в основной руке нужно лёгкое оружие: кинжал, короткий меч, ручной топор. Не лёгкое можно с чертой «Использование двух оружий». Сейчас оружием второй руки бьют действием «Атака».`;
    }
    return '';
  };
  // герой из времени до списка подготовленного (ни у одного оружия нет rdy): наготове всё оружие, как «Бой» и показывал
  /**
   * Свойство мастерства оружия, если герой это оружие освоил. Вид оружия — оно само или его основа; посох бьёт как боевой посох,
   * волшебное оружие своего облика называет вид само (weapon.like). @param {any} x @returns {string|undefined}
   */
  const masteryOf = (x) => {
    const kinds = [x.it.id, x.it.base, baseOf(x), x.weapon.like, ...(x.cat === 'staff' ? ['quarterstaff'] : [])];
    const id = kinds.find((k) => k !== undefined && flag(`mastery.${k}`));
    return id === undefined ? undefined : x.weapon.mastery ?? rules.items.get(id)?.weapon?.mastery;
  };
  /** Какое оружие отмечено эффектом (eff.weapon.as): слово условия item: → uid («оружие договора» — это). @type {Map<string, string>} */
  const marked = new Map(selfEff.filter((e) => e.eff.weapon?.as).map((e) => [e.eff.weapon.as, e.a.opts?.uid ?? heldUid ?? '']));
  const oldReady = !items.some((/** @type {any} */ x) => x.weapon && x.it.rdy !== undefined);
  // чья характеристика стоит вместо Силы или Ловкости: счёт броска называет её по имени («Харизма», а не «бонус оружия»)
  const byAb = (/** @type {any} */ e) => /^mod\.(\w{3})$/.exec(String(e.v))?.[1] ?? casting[e.src?.cls]?.ab ?? Object.values(casting).find((/** @type {any} */ x1) => mod[x1.ab] === val(e))?.ab;
  for (const x of items) {
    if (!x.weapon || !allowed(x.rec ?? x.base)) continue;
    if (body && (!body.hold || !body.atk)) {
      denied.push({ kind: 'attack', id: x.it.uid, why: body.atk ? 'gear' : 'atk' });
      continue;
    }
    const wp = x.weapon;
    const props = new Set(wp.props || []);
    if (flag(`weapon.finesse.${x.it.base ?? x.it.id}`)) props.add('finesse');
    const range = wp.range;
    // эффект на этом оружии сделал его лёгким или метательным (Стихийный тесак: 20/60); уже метательное дальше не хуже
    if (flag('weapon.light', { uid: x.it.uid })) props.add('light');
    const far = range === 'melee' ? most('weapon.thrown', { uid: x.it.uid }) ?? 0 : 0;
    if (far) props.add('thrown');
    const rng = far > (wp.rng?.[0] ?? 0) ? [far, far * 3] : wp.rng;
    // вторая рука — удар бонусным действием, только когда годится для боя двумя оружиями; иначе бьёт как основная
    const xeq = eqOf(x);
    const offWhy = xeq === 'off' && mainHeld.length ? twfWhy(x) : undefined;
    const hand = xeq === 'off' ? (offWhy === '' ? 'off' : 'main') : xeq === 'both' ? 'both' : xeq === 'main' ? 'main' : undefined;
    const opts = [range === 'ranged' ? 'dex' : 'str'];
    if (props.has('finesse')) opts.push(range === 'ranged' ? 'str' : 'dex');
    const monkArts = !!martialDie && monkWeapon(x);
    if (monkArts && !opts.includes('dex')) opts.push('dex');
    let ab = opts.reduce((best, a) => (mod[a] > mod[best] ? a : best), opts[0]);
    let abv = mod[ab];
    /** @type {string|undefined} */
    let abBy;
    // умение «вместо Силы — своя характеристика» (Дубинка друида): только рукопашное
    // «только этим оружием» (with:club|quarterstaff): Дубинка друида — лишь дубинке и боевому посоху
    const magic = !!x.rec?.magic || (local.get(x.it.uid) || []).some((e) => e.k === 'atk.magic') || !!flag('atk.magic', { uid: x.it.uid, with: x.it.id ?? x.it.base });
    // своя прибавка оружия к атаке или урону (меч +1), без эффектов, которые на него легли
    const own = (local.get(x.it.uid) || []).some((e) => /^(atk|dmg)(\.(all|weapon|melee|ranged|melee-weapon|ranged-weapon))?$/.test(e.k) && val(e) > 0);
    /** @type {RollCtx} */
    const mine = { uid: x.it.uid, magic, bonus: own, weapon: props, with: x.it.id ?? x.it.base, ...(baseOf(x) !== undefined ? { base: baseOf(x) } : {}) };
    // Штормовой аватар: дробящий урон оружия становится звуком, колющий и рубящий — электричеством
    // свой вид урона от эффекта (Стихийный тесак, Оружие силы) главнее
    const wt = Object.keys(D.DAMAGE).find((t) => flag(`weapon.type.${t}`, mine)) ?? (flag('weapon.storm', mine) ? STORM[wp.t] ?? wp.t : wp.t);
    if (range === 'melee') {
      for (const e of [...bag.get('weapon.ab', mine, hpOk), ...ofItem('weapon.ab', x)]) {
        const v = val(e);
        if (v > abv) {
          abv = v;
          ab = 'spell';
          abBy = byAb(e);
        }
      }
    }
    // «вместо Силы или Ловкости» и вдали (Потусторонний облик): дальнобойное и метание
    const farE = [...bag.get('weapon.ab.ranged', mine, hpOk), ...ofItem('weapon.ab.ranged', x)].reduce((/** @type {any} */ a, /** @type {any} */ e) => (a && val(a) >= val(e) ? a : e), undefined);
    const farAb = farE ? val(farE) : -99;
    if (range === 'ranged' && farAb > abv) {
      abv = farAb;
      ab = 'spell';
      abBy = byAb(farE);
    }
    const prof = weaponProf(x);
    const atkSet = new Set(['weapon', range]);
    /** @type {RollCtx} */
    // with — чем бьют (id вещи и основа): «+2 к урону длинным и коротким луком», эффект «Языка пламени» только этим мечом
    const ctx = { uid: x.it.uid, atk: atkSet, weapon: props, ab: ab === 'spell' ? undefined : ab, prof, magic, bonus: own, type: [wt], with: x.it.id ?? x.it.base, ...(baseOf(x) !== undefined ? { base: baseOf(x) } : {}) };
    // своё у оружия со словом про хиты («хитов меньше половины»: Секира кровавой ярости) — только пока оно верно (ОЩ-146)
    const loc = (local.get(x.it.uid) || []).filter(hpOk);
    /** @param {string} k */
    const plus = (k) => [k, ...['all', 'weapon', range, `${range}-weapon`].map((t) => `${k}.${t}`)];
    const locSum = (/** @type {string} */ k) => loc.filter((e) => plus(k).includes(e.k)).reduce((s, e) => s + val(e), 0);
    // лишние кости самого оружия (кадило фанатика: +1к8 излучением) — только атаками им
    const locExtra = loc.filter((e) => /^dmg\.dice\./.test(e.k) && plus('dmg.dice').includes(e.k) && fitsRoll(e, ctx)).map((e) => {
      const d = dice(e.v, e.src);
      const t = Array.isArray(e.t) ? undefined : e.t ?? wt;
      return d && d !== '0' ? { d, ...(t ? { t } : {}), from: e.src.id, ...(e.src.n ? { n: e.src.n } : {}) } : null;
    }).filter(Boolean);
    const atkBonus = ['all', 'weapon', range, `${range}-weapon`].reduce((s, t) => s + sum(`atk.${t}`, ctx), 0) + locSum('atk');
    const dmgBonus = ['all', 'weapon', range, `${range}-weapon`].reduce((s, t) => s + sum(`dmg.${t}`, ctx), 0) + locSum('dmg');
    let die = toDice(hand === 'both' && wp.vers ? wp.vers : wp.d, {});
    // кость оружия от заклинания (Дубинка: к8) — только тому оружию, на которое наложено (opts.uid), как и weapon.ab
    const dieFor = bag.get('weapon.die', mine, hpOk);
    const minDie = range === 'melee' && dieFor.length ? Math.max(...dieFor.map(val)) : undefined;
    if (minDie && die.dice.length === 1 && die.dice[0].d < minDie) die = { dice: [{ n: die.dice[0].n, d: minDie }], k: die.k };
    // кости ровно такие, какое бы оружие ни было (Дубинка 2024)
    const dieAs = range === 'melee' ? bag.get('weapon.dice', mine, hpOk).map((e) => dice(e.v, e.src)).find(Boolean) : undefined;
    if (dieAs) die = { dice: toDice(dieAs, {}).dice, k: die.k };
    // кость Боевых искусств вместо обычной, если она больше
    if (monkArts && martialDie && die.dice.length === 1 && die.dice[0].n === 1 && die.dice[0].d < martialDie) die = { dice: [{ n: 1, d: martialDie }], k: die.k };
    // оружие выросло вместе с героем (Зелье размеров великана): костей втрое больше
    const diceMul = bag.get('weapon.dice.mul', mine, hpOk).reduce((s, e) => s * val(e), 1);
    if (diceMul > 1) die = { dice: die.dice.map((x1) => ({ ...x1, n: x1.n * diceMul })), k: die.k };
    // урон без модификатора (кроме отрицательного): вторая рука и добавочный удар другим оружием
    const offDry = !off.dmgMod && !flag('dmg.offhand.mod');
    const offNoMod = hand === 'off' && offDry;
    const abDmg = offNoMod ? Math.min(0, abv) : abv;
    // свойство мастерства: у вида оружия оно есть всегда, действует у того, кто это оружие освоил (mastery.<вид>)
    const mast = masteryOf(x);
    // тот же удар без модификатора к урону: вторая цель Рассекающего; второе лёгкое оружие той же рукой, когда в другой щит
    const needDry = !offNoMod && (mast === 'cleave' || (off.swap && !!shieldIt && offDry && twfFits(x)));
    // ——— бросок этим оружием (PHB 2014, гл. 5 «Оружие»: «Метательное», «Импровизированное оружие») ———
    // метательное рукопашное: дальнобойная атака той же характеристикой, что вблизи (ручной топор — Сила, кинжал —
    // Сила или Ловкость), дистанция оружия, кость оружия одной рукой. Рукопашное без «метательного» (секира) — как
    // импровизированное: 1к4, дистанция 20/60, без бонуса мастерства (если нет владения импровизированным), характеристика
    // дальнобойной атаки — Ловкость. Бросок — дальнобойная атака: ярость, Дуэлянт и прочее «рукопашное» к нему не идут.
    /** @type {any} */
    let thr;
    if (range === 'melee') {
      const impro = !props.has('thrown');
      const tAb0 = impro ? 'dex' : ab === 'spell' ? opts.reduce((best, a) => (mod[a] > mod[best] ? a : best), opts[0]) : ab;
      const tAb = farAb > mod[tAb0] ? 'spell' : tAb0;
      const tProf = impro ? flag('improvised.prof') : prof;
      const tKeys = ['all', 'weapon', 'ranged', 'ranged-weapon'];
      /** @type {RollCtx} */
      const tctx = { uid: x.it.uid, atk: new Set(['weapon', 'ranged', 'throw']), weapon: impro ? new Set() : props, ab: tAb === 'spell' ? undefined : tAb, prof: tProf, bonus: own, type: [wt], with: x.it.id ?? x.it.base, ...(baseOf(x) !== undefined ? { base: baseOf(x) } : {}) };
      const tPlus = (/** @type {string} */ k) => [k, ...tKeys.map((t) => `${k}.${t}`)];
      // своё у вещи (+1 волшебного оружия) — когда метают оружием как оружием
      const tLoc = (/** @type {string} */ k) => (impro ? 0 : loc.filter((e) => tPlus(k).includes(e.k)).reduce((s, e) => s + val(e), 0));
      let tDie = toDice(impro ? '1d4' : wp.d, {});
      if (diceMul > 1) tDie = { dice: tDie.dice.map((x1) => ({ ...x1, n: x1.n * diceMul })), k: tDie.k };
      if (!impro && monkArts && martialDie && tDie.dice.length === 1 && tDie.dice[0].n === 1 && tDie.dice[0].d < martialDie) tDie = { dice: [{ n: 1, d: martialDie }], k: tDie.k };
      const tAbv = tAb === 'spell' ? farAb : mod[tAb];
      const tAbDmg = offNoMod ? Math.min(0, tAbv) : tAbv;
      const tLocExtra = impro ? [] : loc.filter((e) => /^dmg\.dice\./.test(e.k) && tPlus('dmg.dice').includes(e.k) && fitsRoll(e, tctx)).map((e) => {
        const d = dice(e.v, e.src);
        const t = Array.isArray(e.t) ? undefined : e.t ?? wt;
        return d && d !== '0' ? { d, ...(t ? { t } : {}), from: e.src.id, ...(e.src.n ? { n: e.src.n } : {}) } : null;
      }).filter(Boolean);
      thr = {
        impro, ab: tAb, ...(tAb === 'spell' ? { abBy: byAb(farE) } : {}), prof: tProf, rng: impro ? [20, 60] : rng,
        hit: tAbv + (tProf ? pb : 0) + tKeys.reduce((s, t) => s + sum(`atk.${t}`, tctx), 0) + tLoc('atk'),
        dmg: diceText({ dice: tDie.dice, k: tDie.k + tAbDmg + tKeys.reduce((s, t) => s + sum(`dmg.${t}`, tctx), 0) + tLoc('dmg') }),
        crit: Math.min(critOf(tctx), ...(impro ? [] : loc.filter((e) => e.k === 'crit.range').map(val))), critDice: sum('crit.dice', tctx) + (impro ? 0 : locSum('crit.dice')),
        ...withExtra([...extraDice(tKeys, tctx), ...tLocExtra]),
        ...(flag('power.attack', tctx) ? { power: true } : {}),
        ...(mast ? { mod: tAbv } : {}),
        ...(needDry ? { dry: diceText({ dice: tDie.dice, k: tDie.k + Math.min(0, tAbv) + tKeys.reduce((s, t) => s + sum(`dmg.${t}`, tctx), 0) + tLoc('dmg') }) } : {}),
      };
    }
    attacks.push({
      with: x.it.id ?? x.it.base ?? x.it.uid, ...(baseOf(x) !== undefined ? { base: baseOf(x) } : {}), uid: x.it.uid, n: itemName(rules, x.it), kind: 'weapon', range,
      hit: abv + (prof ? pb : 0) + atkBonus,
      // оружие без урона (сеть) не бьёт и прибавкой
      dmg: wp.d === '0' ? '0' : diceText({ dice: die.dice, k: die.k + abDmg + dmgBonus }),
      t: wt, ab, ...(ab === 'spell' && abBy ? { abBy } : {}), prof, eq: x.it.eq, hand, props: [...props],
      ...(mast ? { mastery: mast, mod: abv } : {}),
      ...(needDry ? { dry: diceText({ dice: die.dice, k: die.k + Math.min(0, abv) + dmgBonus }) } : {}),
      // подготовлено к бою (в руках или отмечено на «Экипировке»): такое оружие «Бой» показывает и берёт в руку само
      ...(x.it.eq || x.it.rdy || (oldReady && x.it.rdy === undefined) ? { ready: true } : {}),
      // брошено и лежит (откуда: main, off, both или bag): поднять кнопкой
      ...(x.it.away ? { away: x.it.away } : {}),
      // годится для удара второй рукой бонусным действием (лёгкое рукопашное или с чертой «Использование двух оружий»)
      ...(xeq !== 'main' && xeq !== 'both' && twfFits(x) ? { twfOff: true, ...(twfOff ? { twfMore: true } : {}) } : {}),
      ...(thr ? { throw: thr } : {}),
      // основная рука: атакой им действием «Атака» открывается второй удар; вторая рука: почему не бонусным действием
      ...(xeq === 'main' && twfFits(x, true) ? { twfMain: true } : {}),
      ...(offWhy ? { twfNo: offWhy } : {}),
      ...(offNoMod ? { offNoMod: true } : {}),
      // один выстрел за действие, бонусное действие или реакцию: «перезарядка» и сеть
      // патроны в магазине: выстрел тратит один, пустой магазин стрелять не даст (DMG, «Боекомплект»)
      ...(props.has('reload') && charges[x.it.uid] ? { mag: { left: charges[x.it.uid].left, max: charges[x.it.uid].max } } : {}),
      ...(wp.ammo && !props.has('reload') ? ammoRow(hero, rules, wp.ammo, !!flag('ammo.none', ctx)) : {}),
      ...(props.has('loading') && !flag('loading.none', ctx) ? { one: 'loading' } : ctx.with === 'net' || ctx.base === 'net' ? { one: 'net' } : {}),
      reach: range === 'melee' ? (props.has('reach') ? 10 : 5) + sum('reach') : undefined, rng,
      // крит с меньшего числа может дать само оружие (Меч Каса: 19–20) — только этой атакой
      crit: Math.min(critOf(ctx), ...loc.filter((e) => e.k === 'crit.range').map(val)), critDice: sum('crit.dice', ctx) + locSum('crit.dice'),
      magic: !!x.rec?.magic || flag('atk.magic', ctx) || loc.some((e) => e.k === 'atk.magic'),
      ...withExtra([...extraDice(['all', 'weapon', range, `${range}-weapon`], ctx), ...locExtra]),
      // −5 к атаке ради +10 к урону (Мастер большого оружия, Меткий стрелок): attack {power: true}
      ...(flag('power.attack', ctx) ? { power: true } : {}),
      // раз в ход перебросить кости урона оружия и взять лучшее (Дикий атакующий): attack {mode: 'dmg', savage: true}
      ...(flag('dmg.savage', ctx) ? { savage: true } : {}),
      // провоцированная атака с костями урона дважды: attack {opp: true, mode: 'dmg', savage: true}
      ...(range === 'melee' && oppTwice ? { oppTwice } : {}),
      // брошенное само возвращается в руку (Дварфийский метатель): не лежит, пока не поднимут
      ...(flag('weapon.returns', ctx) ? { returns: true } : {}),
      ...(own ? { bonus: true } : {}),
      // этим оружием действием «Атака» бьют чаще, чем остальным (Жаждущий клинок: оружие договора)
      ...(perOf(x) > Math.max(1, most('attacks') ?? 1) ? { per: perOf(x) } : {}),
      ...(monkArts ? { monk: true } : {}),
      ...itemWords(marked, x),
    });
  }
  // чем бьют сейчас: в руке главнее, чем просто наготове (Сл Опрокидывающего на карточке умения)
  const inUse = attacks.filter((a) => a.mastery && a.ready && !a.away).sort((p, q) => Number(!p.eq) - Number(!q.eq));
  hitMod = (inUse.find((a) => a.mastery === 'topple' || a.mastery === 'graze') ?? inUse[0])?.mod ?? Math.max(mod.str, mod.dex);
  // в чужом теле бьют его зубами и когтями; удар без оружия остаётся монаху (Боевые искусства) и тому, кому бить нечем
  if (!body || (body.atk && (!bc || (body.self && martialDie) || !(bc.actions || []).some((/** @type {any} */ a) => a.atk)))) {
    // безоружный удар: 1 + Сила, владение есть всегда
    // Боевые искусства: Ловкость вместо Силы и своя кость; unarmed.ab.<хар> — ещё характеристика на выбор (Руки астрального «я»: Мудрость)
    // отрощенное заклинанием (когти, рога) бьёт не Силой, а характеристикой заклинаний: unarmed.ab
    const grown = bag.get('unarmed.ab', undefined, hpOk).reduce((/** @type {any} */ a, /** @type {any} */ e) => (a && val(a) >= val(e) ? a : e), undefined);
    const abOpts = [...(grown ? [] : ['str']), ...(martialDie ? ['dex'] : []), ...D.ABILITIES.filter((a) => flag(`unarmed.ab.${a}`))];
    const own = abOpts.reduce((best, a) => (mod[a] > mod[best] ? a : best), abOpts[0]);
    const spelled = !!grown && !(own && mod[own] > val(grown));
    const uab = spelled ? 'spell' : own;
    const uv = spelled ? val(grown) : mod[own];
    // природное оружие рас (когти, рога, укус): свой вид урона вместо дробящего
    // волшебный вид урона («Зубы огненной змеи») главнее когтей и рогов: он в списке позже
    const ut = Object.keys(D.DAMAGE).reverse().find((t) => flag(`unarmed.type.${t}`)) || (flag('weapon.storm') ? 'snd' : 'blunt');
    /** @type {RollCtx} */
    const ctx = { atk: new Set(['melee', 'weapon', 'unarmed']), ab: spelled ? undefined : uab, prof: true, type: [ut] };
    const keys = ['all', 'weapon', 'melee', 'melee-weapon', 'unarmed'];
    const ud = Math.max(most('unarmed.die', ctx) ?? 0, martialDie ?? 0) || undefined;
    const natural = selfEff.map((e) => (e.eff.pick || []).find((/** @type {any} */ w) => w.id === e.a.opts?.way && (w.mods || []).some((/** @type {any} */ m) => m.k === 'unarmed.die'))?.n).find(Boolean);
    attacks.push({
      with: 'unarmed', kind: 'unarmed', range: 'melee', reach: 5 + sum('reach') + sum('unarmed.reach'), ab: uab, ...(spelled ? { abBy: byAb(grown) } : {}), prof: true,
      hit: uv + pb + keys.reduce((s, t) => s + sum(`atk.${t}`, ctx), 0),
      // кость безоружного удара («Рукопашный бой»: к6, без оружия и щита к8; Боевые искусства монаха); без неё урон 1 + Сила
      dmg: ud ? diceText({ dice: [{ n: 1, d: ud }], k: uv + keys.reduce((s, t) => s + sum(`dmg.${t}`, ctx), 0) })
        : diceText({ dice: [], k: Math.max(0, 1 + uv + keys.reduce((s, t) => s + sum(`dmg.${t}`, ctx), 0)) }),
      t: ut, crit: critOf(ctx), critDice: 0, magic: flag('atk.magic', ctx),
      // удар стал оружием от действующего заклинания («Смена обличья»: Естественное оружие): на «Бое» он стоит рядом с оружием в руке
      ...(natural ? { nat: natural } : {}),
      ...withExtra(extraDice(keys, ctx)),
      ...(flag('dmg.savage', ctx) ? { savage: true } : {}),
      ...itemWords(marked),
    });
  }
  // заклинания с атакой или уроном
  /** Дальность заклинания с прибавкой умения (Таинственное копьё): больше записанной — число, иначе нет. @param {string} id @param {RollCtx} ctx */
  const farOf = (id, ctx) => {
    const base = rules.spells.get(id)?.range;
    const m = bag.get('spell.range', ctx, hpOk).reduce((/** @type {number} */ a, /** @type {any} */ e) => Math.max(a, val(e)), 0);
    const had = typeof base === 'number' ? base : 0;
    // «Меткие заклинания»: дальность (и уже увеличенная) вдвое; касание и «на себя» не меняются
    // прибавка («Меткие заклинания» 2024 года) не трогает касание, «на себя» и всё ближе 10 футов
    const add = had >= 10 ? bag.get('spell.range.add', ctx, hpOk).reduce((/** @type {number} */ a, /** @type {any} */ e) => a + val(e), 0) : 0;
    const far = (Math.max(had, m) + add) * bag.get('spell.range.mul', ctx, hpOk).reduce((/** @type {number} */ a, /** @type {any} */ e) => a * val(e), 1);
    return far > had ? far : undefined;
  };
  /** @param {any} s @param {any} rec @returns {RollCtx} */
  const ctxOf = (s, rec) => ({ spell: true, spellId: s.id, cls: s.cls, lvl: rec.lvl, school: rec.school, has: new Set(rec.atk ? ['atk'] : []) });
  // одно заклинание от одного класса — одна атака (Направляющий снаряд круга Звёзд записан дважды: готовится и «даром»)
  const atkSeen = new Set();
  // атака заклинания, наложенного вещью (свиток, диадема): в списке атак героя её нет, она одна и до конца применения
  const shotNow = hero.state?.shot;
  /** @type {any} */
  let shot;
  for (const s of /** @type {any[]} */ ([...spellList, ...(shotNow ? [{ ...shotNow.own, id: shotNow.spell, shot: true }] : [])])) {
    const rec = rules.spells.get(s.id);
    if (!rec || !(rec.atk || rec.dmg)) continue;
    if (!s.shot && atkSeen.has(`${s.id}|${s.cls}`)) continue;
    atkSeen.add(`${s.id}|${s.cls}`);
    // каким кругом его накладывают на самом деле: дар расы (тифлинг: «Адское возмездие» 2 кругом), ячейка договора колдуна
    const at = s.shot ? shotNow.slot : rec.lvl && (s.slot ?? (pact && pact.lvl > rec.lvl && pact.cls === s.cls && !slots.some((/** @type {any} */ x) => x.lvl >= rec.lvl && x.max > 0) ? pact.lvl : rec.lvl));
    const ow = /** @type {Owner} */ ({ kind: 'spell', id: s.id, cls: s.cls, ...(s.lent ? { ab: s.ab } : {}), slot: at || undefined });
    const more = { slot: at, tier: tierOf(lvl) };
    const range = rec.atk ? (rec.atk.startsWith('melee') ? 'melee' : 'ranged') : undefined;
    const has = new Set([rec.save && 'save', rec.atk && 'atk', rec.dmg && 'dmg', rec.heal && 'heal', rec.conc && 'conc', rec.range === 'touch' && 'touch'].filter(Boolean));
    const rep = rec.rep !== undefined ? calc(rec.rep, ow, more) : null;
    const dmg = (rec.dmg || []).filter((/** @type {any} */ d) => !(d.up && at <= rec.lvl)).map((/** @type {any} */ d) => {
      const t = Array.isArray(d.t) ? d.t : subst(d.t);
      /** @type {RollCtx} */
      const ctx = { spell: true, spellId: s.id, cls: s.cls, lvl: rec.lvl, school: rec.school, type: Array.isArray(t) ? t : [t], has, atk: range ? new Set(['spell', range]) : undefined };
      const keys = ['all', 'spell', ...(range ? [range, `${range}-spell`] : [])];
      const plus = keys.flatMap((k) => bag.get(`dmg.${k}`, ctx, hpOk)).filter((e) => !(e.once === 'cast' && rep && rep > 1)).reduce((acc, e) => acc + val(e), 0);
      return { d: dice(d.d, ow, more, plus), t };
    });
    const own = spellList.find((/** @type {any} */ x) => x.id === s.id && x.time)?.time;
    const row = {
      with: s.id, kind: 'spell', cls: s.cls, lvl: rec.lvl, range,
      // своё время у этого героя («Картомант»: заклинание из карты бонусным действием): по нему подпись, место на «Бое» и трата
      ...(!s.shot && own ? { cost: own } : {}),
      hit: rec.atk ? s.atk : undefined,
      dc: rec.save ? s.dc : undefined, save: rec.save?.ab, full: rec.save?.full || undefined, half: rec.save?.half || (rec.lvl === 0 && rec.save && rec.dmg && flag('save.half.cantrip')) || undefined,
      far: farOf(s.id, ctxOf(s, rec)),
      dmg: dmg.map((/** @type {any} */ d) => d.d).join(' + ') || undefined,
      t: dmg.length === 1 ? dmg[0].t : dmg.map((/** @type {any} */ d) => d.t),
      rep: rep ?? undefined,
      crit: rec.atk ? critOf({ spell: true, spellId: s.id, cls: s.cls, lvl: rec.lvl, school: rec.school, atk: new Set(range ? ['spell', range] : ['spell']), weapon: new Set() }, rec.critAt) : undefined,
    };
    if (s.shot) shot = { ...row, slot: at, own: shotNow.own };
    else attacks.push(row);
  }
  const attacksPerAction = Math.max(1, most('attacks') ?? 1);

  // ——— умения: что можно сделать ———
  /** @type {any[]} */
  const acts = [];
  /**
   * Заклинание лечит не сразу, а своей кнопкой (Чудо-ягоды, Аура живучести): прибавка к лечению заклинанием
   * (Ученик жизни: ягода 1 + 3) и «кости по максимуму» (Высшее исцеление) действуют и на такое лечение.
   * Прибавки «раз за накладывание» и кость лунного серпа — только в миг накладывания, здесь их нет.
   * @param {Owner} ow @returns {{plus: number, full: boolean}}
   */
  const laterHeal = (ow) => {
    const rec = ow.kind === 'spell' ? rules.spells.get(ow.id) : null;
    if (!rec) return { plus: 0, full: false };
    const c = { spell: true, spellId: rec.id, cls: ow.cls, lvl: rec.lvl, school: rec.school, has: new Set(['heal']) };
    return { plus: bag.get('heal.spell', c, hpOk).filter((e) => !e.once && !/\dd\d/.test(String(e.v ?? ''))).reduce((s, e) => s + (calc(e.v ?? 1, { ...e.src, slot: ow.slot ?? rec.lvl }) ?? 0), 0), full: flag('heal.max', c) };
  };
  /** @param {any} a @param {Owner} ow */
  const actView = (a, ow) => {
    const out = /** @type {any} */ ({ id: a.id, n: a.n ?? rules.acts.get(a.id)?.a?.n, cost: a.cost, when: a.when, src: ow, hook: a.hook });
    // цена — ячейка на выбор: числа показываются для самой младшей подходящей, экран пересчитает под выбранную
    const paySlot = (a.pay || []).find((/** @type {any} */ p) => p.slot !== undefined);
    if (paySlot) {
      ow = { ...ow, slot: typeof paySlot.slot === 'number' ? paySlot.slot : 1 };
      out.bySlot = true;
    }
    // цена — кость запаса (приём): числа показываются по кости первого запаса, что есть у героя; экран спросит, каким платить
    const payRes = (a.pay || []).find((/** @type {any} */ p) => p.res !== undefined);
    if (payRes) {
      const have = [payRes.res].flat().filter((/** @type {string} */ id) => res[id]);
      if (have.length && res[have[0]].die !== undefined) ow = { ...ow, die: res[have[0]].die };
      if (have.length > 1) out.byPool = have;
    }
    // цена — кость хитов: числа по самой большой, что осталась
    if ((a.pay || []).some((/** @type {any} */ p) => p.hd !== undefined)) ow = { ...ow, die: Math.max(0, ...Object.entries(hd).filter(([, v]) => v.max > v.used).map(([d]) => Number(d))) || Math.max(...Object.keys(hd).map(Number)) };
    // урон «ещё одна кость оружия»: число — по оружию в руке
    if (ow.die === undefined && (a.dmg || []).some((/** @type {any} */ d) => d.t === 'weapon' && /\(die\)/.test(String(d.d)))) ow = { ...ow, die: Number(/d(\d+)/.exec(heldWeapons[0]?.weapon.d || '')?.[1] ?? 6) };
    // внутри уже оплаченных ударов (Шквал ударов) — без своей цены
    const flow = inFlow(a, st.turn?.used, ownerLvl(ow), (f) => calc(f, ow) ?? 0);
    if (flow) Object.assign(out, { cost: 'free', flow: a.within.by });
    if (a.use) out.res = a.id;
    // проверка характеристикой, которой накладывают это заклинание (Контрзаклинание): какой — знает лист
    if (a.check?.skill === 'cast') out.check = { ...a.check, skill: (ow.cls && casting[ow.cls]?.ab) || Object.values(casting).sort((x, y) => y.dc - x.dc)[0]?.ab || 'int' };
    // «Поиск» бонусным действием (Наблюдательный): чем его бросают, говорит само общее действие этого стола
    if (a.check?.act) { const b = basicAct(rules, a.check.act); out.check = b?.rolls ? { ...a.check, skill: b.rolls.skills } : { skill: a.check.skill }; }
    if (a.pay && !flow) out.pay = a.pay.map((/** @type {any} */ p) => ({ ...p, ...(p.also && !res[p.res] && res[p.also] ? { res: p.also } : {}), n: p.n === undefined ? 1 : p.n, ...(typeof p.max === 'string' ? { max: calc(p.max, ow) } : {}) }));
    if (a.if) {
      const ok = splitIf(a.if, sctx, subst);
      // условие по хитам («Неземное восстановление»: хитов не больше половины) решается сейчас же
      out.ok = ok !== null && hpOk(/** @type {any} */ (ok));
    }
    if (a.trial) out.trial = { ab: a.trial.ab, dc: calc(a.trial.dc, ow) };
    if (a.save) {
      const c = ow.cls ? casting[ow.cls] : undefined;
      // Сл, которая зависит от того, что случится (полученный урон «dmg», потраченное «n»), считается в момент действия:
      // в листе остаётся формулой dcF
      const later = typeof a.save.dc === 'string' && /\b(dmg|n|used)\b/.test(a.save.dc);
      out.save = {
        ab: subst(a.save.ab),
        dc: later ? null : a.save.dc === undefined || a.save.dc === 'spell' ? c?.dc ?? bestCast(Object.values(casting))?.dc : calc(a.save.dc, ow),
        half: a.save.half, ...(a.save.full ? { full: true } : {}), ...(a.save.fail ? { fail: a.save.fail } : {}), ...(later ? { dcF: a.save.dc } : {}),
      };
    }
    // захват и толчок умением: защищается цель, сложность — как у самого захвата
    if (a.hook === 'contest' && rules.play.grapple.how === 'save') out.save = grabSave({ mod, pb }, a.id);
    // заклинание за ци («Пламя феникса»): спасбросок цели — из заклинания, Сл — от характеристики умения
    // вещь со своей Сл («Дружба с животными» от зелья, Сл 13): окно говорит её до нажатия (ОЩ-136)
    const ownDc = ow.kind === 'item' && typeof a.dc === 'number' ? a.dc : undefined;
    // характеристика заклинания — та, которую подняла или назвала черта (Магия джиннов)
    if (typeof a.ab === 'string' && a.ab.startsWith('$')) out.ab = subst(a.ab);
    const spellSave = a.spell && (a.ab || ownDc !== undefined) && a.tgt?.self !== 'only' ? rules.spells.get(a.spell)?.save : undefined;
    if (spellSave && !a.save) out.save = { ab: spellSave.ab, dc: ownDc ?? 8 + pb + mod[out.ab ?? a.ab], half: spellSave.half, ...(spellSave.full ? { full: true } : {}) };
    // формула от потраченного «n» («Бальзам Летнего двора»: столько к6, сколько костей потрачено) считается в момент действия
    const byN = (/** @type {any} */ f) => typeof f === 'string' && /\bn\b/.test(f) && (a.pay || []).some((/** @type {any} */ p) => p.n === 'n' || p.charges === 'n' || p.hd === 'n');
    // typeBy — вид урона уже выбран другой кнопкой (чей выдох в оружии драконьего гнева): второй раз не спрашивать
    const dType = typeBy(a, st) ?? ow.type;
    // число назовёт игрок (upTo: «сколько союзников согласились»): до ответа считать нечего
    // и круг только что наложенного заклинания («вдвое больше круга ячейки»): до накладывания его нет
    const told = (/** @type {any} */ f) => (!!a.upTo && /\bn\b/.test(String(f))) || (a.when === 'cast' && ow.slot === undefined && /\bslot\b/.test(String(f)));
    if (a.dmg) out.dmg = a.dmg.map((/** @type {any} */ d) => ({ d: byN(d.d) ? d.d : told(d.d) ? null : dice(d.d, ow), t: Array.isArray(d.t) ? (dType && d.t.includes(dType) ? dType : d.t) : kindsOf(subst, d.t) }));
    if (a.asHit) out.dmg = [...(asHitOf(a, attacks)?.dmg || []), ...(out.dmg || [])];
    if (a.heal) {
      const more = laterHeal(ow);
      out.heal = told(a.heal) ? null : byN(a.heal) ? a.heal + (more.plus ? ` + ${more.plus}` : '') : dice(a.heal, ow, undefined, more.plus);
      if (more.plus) out.healPlus = more.plus;
      if (more.full) out.healFull = true;
    }
    // временные хиты добавляет другое умение (эликсир и Восстанавливающие реагенты)
    if (a.thp && (!a.thpBy || sctx.own?.has(a.thpBy))) out.thp = told(a.thp) ? null : byN(a.thp) ? a.thp : dice(a.thp, ow);
    if (a.roll) {
      try {
        out.roll = diceText(toDice(subst(a.roll), a.usedOf ? (/** @type {string} */ k) => (k === 'used' ? st.res?.[a.usedOf] || 0 : varsFor(ow)(k)) : varsFor(ow)));
        if (a.rollAdv) out.rollAdv = true;
      } catch {
        out.roll = null;
      }
    }
    if (a.area) out.area = subst(a.area);
    if (a.range !== undefined) out.range = a.range;
    if (a.form) {
      const f = a.form;
      out.form = { kind: f.kind, type: f.from?.type, ...(f.from?.types ? { types: f.from.types } : {}), cr: calc(f.cr, ow), swim: f.swim !== undefined ? !!calc(f.swim, ow) : undefined, fly: f.fly !== undefined ? !!calc(f.fly, ow) : undefined, hours: f.hours !== undefined ? calc(f.hours, ow) : undefined };
    }
    if (a.spell) out.spell = a.spell;
    if (a.summon) out.summon = { ...a.summon, ...(a.summon.thp !== undefined ? { thp: dice(a.summon.thp, ow) } : {}) };
    if (a.cond) out.cond = a.cond;
    return out;
  };
  /** Умение в этом теле недоступно: запомнить почему. @param {any} a @param {Owner} ow @param {boolean} [from] @returns {boolean} */
  const barred = (a, ow, from) => {
    const why = body ? bodyAct(body, a, ow, rules, sctx, { from, spells: spellList.length > 0 }) : '';
    if (why) denied.push({ kind: 'act', id: a.id, why });
    return !!why;
  };
  for (const o of owned) {
    const ow = ownerOf(o);
    for (const a of o.f.acts || []) {
      if ((a.at && ownerLvl(ow) < a.at) || (a.till && ownerLvl(ow) > a.till)) continue;
      if (!barred(a, ow)) acts.push(actView(a, ow));
    }
  }
  // действия существа, чьё тело принял герой: Вихрь, Проглатывание, Чернильное облако (атаки — строками, bodyAttacks)
  for (const a of bodyActs) {
    const v = actView(a, { kind: 'creature', id: bc.id, n: bc.n });
    if (a.recharge) v.recharge = { at: a.recharge, ready: !(st.form.rc || []).includes(a.id) };
    // что действие делает, знает только запись существа: без этих слов карточка предлагала «Использовать» молча
    if (a.note) v.note = a.note;
    acts.push(v);
  }
  const stowed = new Set(usesOf(hero, rules).filter((x) => !x.on).map((x) => x.it.uid));
  // кнопки ружья (перезарядить, очередь) — на «Бое», только пока оно взято к бою
  for (const a of attacks) if (a.mag && !a.ready) stowed.add(a.uid);
  /** Заклинание из вещи, своё или открытое её эффектом (зуб, зелье): имя заклинания, Сл и атака вещи (без них — героя). @param {any} a */
  const lent = (a) => ({ n: a.n ?? rules.spells.get(a.spell)?.n, ...(a.dc !== undefined ? { dc: a.dc } : {}), ...(a.hit !== undefined ? { hit: a.hit } : {}), ...(a.slot !== undefined ? { slot: a.slot } : {}) });
  for (const x of items) {
    const list = itemActs(x);
    if (!itemOn(x) && !list.length) {
      if (body0 && !body0.gear) for (const a of x.rec?.acts || []) denied.push({ kind: 'act', id: a.id, why: 'gear' });
      continue;
    }
    for (const a of list) {
      if (!kinFits(a, x.it) || barred(a, { kind: 'item', id: x.rec.id })) continue;
      const v = { ...actView(a, { kind: 'item', id: x.rec.id, uid: x.it.uid, n: itemName(rules, x.it) }), item: x.it.uid, ...(stowed.has(x.it.uid) ? { stow: true } : {}) };
      if (a.spell) Object.assign(v, lent(a));
      acts.push(v);
    }
  }
  /**
   * Первый раз даром ('free'), даром в ход накладывания ('cast'), всего один раз ('only').
   * @param {any} a действие эффекта @param {any} on запись state.act
   */
  const firstCost = (a, on) => {
    const did = !!on.opts?.did?.includes(a.id);
    return { ...((a.first === 'free' || (a.first === 'cast' && st.turn?.me && on.opts?.r === st.turn.round)) && !did ? { cost: 'free' } : {}), ...(a.first === 'only' && did ? { told: true } : {}) };
  };
  // пока эффект идёт, его действия доступны (щит «Бастиона закона», телепорт волны)
  for (const e of selfEff) {
    // заряд «следующее попадание» (кары): пока не сработал — next, после — after (тред «Кары»)
    const spent = !!e.a.opts?.spent;
    for (const a of e.eff.acts || []) {
      if (a.way && a.way !== e.a.opts?.way) continue; // умение другого варианта (Шлем богов: заклинание того бога, которому молились)
      // строка таблицы (Всплеск дикости, эликсиры): кнопка есть, только пока эта строка выпала и не израсходована
      if (e.eff.rows && !e.a.opts?.rows?.includes(a.id)) continue;
      const did = !!e.a.opts?.did?.includes(a.id);
      // удар один раз (История о дуэлянте): строка атаки нужна ещё для урона после «Попал», второй бросок откажет
      if (a.first === 'only' && did && !a.atk) continue;
      if ((a.next && spent) || (a.after && !spent)) continue;
      if (barred(a, e.owner, true)) continue;
      // счёт кнопки, которую дал эффект вещи: сама вещь могла уже кончиться (зелье огненного дыхания — три выдоха)
      if (a.use && !res[a.id]) addRes(a.id, a.use.n, a.use.on, e.owner, undefined, a.use.name ?? a.n, undefined, a.use.gain ? true : undefined);
      // эффект вещи платит её же зарядами (Шлем богов) или штуками (Снаряды Альтемоны): пока вещь при герое.
      // Заклинание эффекта вещи — такое же заклинание вещи: со своей Сл и в её карточке (Зубы Дальвер-Нара, ОЩ-208)
      const sp = !!a.spell && e.owner.kind === 'item';
      const box = (sp || a.pay?.some((/** @type {any} */ p) => p.charges !== undefined || p.item !== undefined)) && items.some((x) => x.it.uid === e.owner.uid) ? { item: e.owner.uid } : {};
      // первый раз — вместе с тем, что его дало, без действия; дальше по своей цене (Телепорт Всплеска дикости: бонусным действием)
      if (!acts.some((x) => x.id === a.id)) acts.push({ ...actView(a, e.owner), from: e.a.id, ...(sp ? lent(a) : {}), ...box, ...firstCost(a, e.a) });
    }
  }
  // эффект лежит на враге, на земле или на другом существе, а делает герой: удары, спасброски и урон каждый ход.
  // На другом существе (Дыхание дракона) действие тратит оно, у героя кнопка ничего не стоит
  for (const e of castEff) {
    for (const a of e.eff.acts || []) {
      if (a.from === 'next-turn' && st.turn?.me && e.a.opts?.r === st.turn.round) continue; // «в следующие ходы»: в ход накладывания кнопки ещё нет (Обессиливание)
      if (a.way && a.way !== e.a.opts?.way) continue; // умение другого варианта (Шлем богов: заклинание того бога, которому молились)
      if (acts.some((x) => x.id === a.id) || barred(a, e.owner, true)) continue;
      if (a.first === 'only' && e.a.opts?.did?.includes(a.id) && !a.atk) continue;
      if (a.bearer === true) continue; // кнопка того, на ком эффект (дополнительное действие Ускорения), а это не герой
      if (a.use && !res[a.id]) addRes(a.id, a.use.n, a.use.on, e.owner, undefined, a.use.name ?? a.n, undefined, a.use.gain ? true : undefined);
      acts.push({ ...actView(a, e.owner), from: e.a.id, ...firstCost(a, e.a), ...(e.a.opts?.self === false && a.cost !== 'auto' ? { cost: 'free' } : {}) });
    }
  }
  /** Особые механики умений героя: hook → id умения (волна дикой магии, Контролируемый хаос). @type {Record<string, string>} */
  const hooks = {};
  for (const o of owned) if (o.f.hook && !(o.f.hook in hooks)) hooks[o.f.hook] = o.f.id;

  // ——— умения-атаки: настоящие атаки (PHB 2014, гл. 9 «Сражение», «Совершение атаки») ———
  // Психический клинок, когти и укус Пути зверя, шипы доспеха, Звёздная стрела, щупальце, силовая баллиста: бросок к20,
  // «попал / мимо», крит, добавки после попадания (Скрытая атака, Ярость, кары) — как у оружия и заговора. Оружейная атака:
  // характеристика как у оружия (фехтовальное — Сила или Ловкость), бонус мастерства, прибавки к атаке и урону оружием;
  // атака заклинанием от умения — бонус атаки заклинанием того класса, урон по формуле умения.
  // Своя прибавка к попаданию (hit) у умения класса, расы или черты (Луч сияющего солнца, Метатель молний) — тоже строка
  // атаки, с этой прибавкой; у вещей и заклинаний hit остаётся броском одним нажатием (склянка с кислотой).
  for (const v of acts) {
    const a = rules.acts.get(v.id)?.a;
    if (!a?.atk || !a.dmg?.length || a.cost === 'auto') continue;
    if (a.hit !== undefined && (!v.src || ['item', 'spell', 'creature'].includes(v.src.kind))) continue;
    const ow = /** @type {Owner} */ (v.src);
    // формула попадания своя: характеристика — из неё (Метатель молний: Интеллект); урон уже с модификатором
    const own = a.hit !== undefined;
    const ownAb = own ? /mod\.(str|dex|con|int|wis|cha)\b/.exec(String(a.hit))?.[1] : undefined;
    const range = a.atk.startsWith('melee') ? 'melee' : 'ranged';
    const spellAtk = a.atk.endsWith('-spell');
    const props = new Set(/** @type {string[]} */ (a.props || []));
    const tOf = (/** @type {any} */ d) => (Array.isArray(d.t) ? d.t[0] : subst(d.t));
    const t = tOf(a.dmg[0]);
    const keys = spellAtk ? ['all', range, `${range}-spell`] : ['all', 'weapon', range, `${range}-weapon`];
    /** @type {any} */
    const row = { with: v.id, act: v.id, kind: 'act', n: v.n, src: v.src, cost: a.cost, range, t, props: [...props], magic: !!a.magic };
    if (spellAtk) row.spell = true;
    if (v.ok === false) row.ok = false;
    if (a.follows) row.follows = a.follows;
    if (a.moreAtk) row.moreAtk = a.moreAtk;
    // несколько атак одной ценой (Два луча сияющего солнца): вторая — без новой оплаты
    if (a.rep !== undefined) row.rep = calc(a.rep, ow) ?? 1;
    if (range === 'melee') row.reach = (a.reach ?? 5) + (spellAtk ? 0 : sum('reach'));
    const rng = a.rng ?? (range === 'ranged' && typeof a.range === 'number' ? [a.range, a.range] : undefined);
    if (rng && range === 'ranged') row.rng = rng;
    /** Остальные части урона умения — отдельными бросками своего вида. @param {RollCtx} c */
    const rest = (c) => a.dmg.slice(1).map((/** @type {any} */ d) => ({ d: dice(d.d, ow), t: tOf(d), from: v.id, n: v.n })).filter((/** @type {any} */ x) => x.d).concat(extraDice(keys, c));
    // бьёт оружием в руке (держит другой конец древка): попадание, прибавки и свойства — его, кость и вид урона — умения
    const w = a.held && v.ok !== false ? attacks.find((x) => x.kind === 'weapon' && ['main', 'both', 'off'].includes(x.eq) && a.held.some((/** @type {string} */ id) => id === x.with || id === x.base)) : undefined;
    if (w) {
      const k = toDice(w.dmg, {}).k + (w.offNoMod ? Math.max(0, mod[w.ab] ?? 0) : 0);
      Object.assign(row, { base: w.base ?? w.with, props: w.props, reach: w.reach, ab: w.ab, prof: w.prof, hit: w.hit, dmg: diceText({ dice: toDice(a.dmg[0].d, {}).dice, k }), crit: w.crit, critDice: w.critDice, magic: w.magic });
      for (const x of ['extra', 'power', 'savage']) if (w[x]) row[x] = w[x];
      if (v.dmg) v.dmg = [{ d: row.dmg, t }];
    } else if (spellAtk) {
      const cst = (ow.cls && casting[ow.cls]) || bestCast(Object.values(casting));
      /** @type {RollCtx} */
      const ctx = { atk: new Set(['spell', range]), weapon: new Set(), type: [t], with: v.id };
      // прибавки к атакам заклинаниями (жезл боевого мага) — как у заклинаний: spell.atk; у класса они уже в его бонусе
      row.hit = own ? (calc(a.hit, ow) ?? 0) + sum('spell.atk', { spell: true, cls: ow.cls }) : cst ? cst.atk : pb;
      if (own ? ownAb : cst) row.ab = own ? ownAb : cst.ab;
      row.dmg = dice(a.dmg[0].d, ow, undefined, keys.reduce((s2, k) => s2 + sum(`dmg.${k}`, ctx), 0));
      row.prof = true;
      row.crit = critOf(ctx);
      row.critDice = 0;
      Object.assign(row, withExtra(rest(ctx)));
    } else {
      // характеристика оружия: рукопашное — Сила, дальнобойное — Ловкость, фехтовальное — большая из двух
      const opts = [range === 'ranged' ? 'dex' : 'str'];
      if (props.has('finesse')) opts.push(range === 'ranged' ? 'str' : 'dex');
      const ab = ownAb ?? opts.reduce((best, x) => (mod[x] > mod[best] ? x : best), opts[0]);
      // у умения-оружия владение есть всегда: «вы владеете» (клинок, рукавица) или простое оружие класса (природное оружие)
      const prof = true;
      /** @param {string} rg @param {string[]} ks @returns {RollCtx} */
      const ctxOf = (rg, ks) => ({ atk: new Set(['weapon', rg, ...(ks.includes('throw') ? ['throw'] : [])]), weapon: props, ab, prof, type: [t], with: v.id, ...(a.part ? { uid: MODEL_WEAPON } : {}) });
      const ctx = ctxOf(range, []);
      const plus = (/** @type {string} */ k, /** @type {string[]} */ ks, /** @type {RollCtx} */ c) => ks.reduce((s2, x) => s2 + sum(`${k}.${x}`, c), 0);
      row.ab = ab;
      row.prof = prof;
      const abHit = own ? calc(a.hit, ow) ?? 0 : mod[ab] + pb;
      const abDmg = own ? 0 : mod[ab];
      row.hit = abHit + plus('atk', keys, ctx);
      row.dmg = dice(a.dmg[0].d, ow, undefined, abDmg + plus('dmg', keys, ctx));
      row.crit = critOf(ctx);
      row.critDice = sum('crit.dice', ctx);
      row.magic = row.magic || flag('atk.magic', ctx);
      Object.assign(row, withExtra(rest(ctx)));
      if (flag('power.attack', ctx)) row.power = true;
      if (range === 'melee' && flag('dmg.savage', ctx)) row.savage = true;
      if (range === 'melee' && oppTwice) row.oppTwice = oppTwice;
      // метательное (Психический клинок, рукавица доспеха): дальнобойная атака той же характеристикой, дистанция умения
      if (range === 'melee' && props.has('thrown') && a.rng) {
        const tk = ['all', 'weapon', 'ranged', 'ranged-weapon'];
        const tctx = ctxOf('ranged', ['throw']);
        row.throw = {
          ab, prof, rng: a.rng, hit: abHit + plus('atk', tk, tctx),
          dmg: dice(a.dmg[0].d, ow, undefined, abDmg + plus('dmg', tk, tctx)),
          crit: critOf(tctx), critDice: sum('crit.dice', tctx), ...withExtra(rest(tctx)),
          ...(flag('power.attack', tctx) ? { power: true } : {}),
        };
      }
    }
    v.row = true;
    attacks.push(row);
  }

  // ——— защита ———
  const DMG = Object.keys(D.DAMAGE);
  /** @param {string} pre */
  const dmgFlags = (pre) => (flag(`${pre}.all`) ? [...DMG] : DMG.filter((t) => flag(`${pre}.${t}`)));
  // «сопротивление, а если оно уже есть — иммунитет» (res.<вид>.or, маски драконов)
  const orRes = DMG.filter((t) => flag(`res.${t}.or`));
  const plainRes = dmgFlags('res');
  const defense = {
    res: DMG.filter((t) => plainRes.includes(t) || orRes.includes(t)),
    imm: DMG.filter((t) => flag(`imm.${t}`) || (orRes.includes(t) && plainRes.includes(t))),
    // иммунитет был и без «.or»: такой урон не просто пропадает, а лечит на половину (маски драконов, ОЩ-211)
    absorb: DMG.filter((t) => orRes.includes(t) && flag(`imm.${t}`)),
    vuln: dmgFlags('vuln'),
    cimm: Object.keys(D.CONDITIONS).filter((c) => flag(`cimm.${c}`)),
    immune: Object.keys(D.TAGS).filter((t) => flag(`immune.${t}`)),
    ignoreRes: DMG.filter((t) => flag(`ignore.res.${t}`)),
    /** Откуда защита: 'res.fire' → имена источников (раса, умение, вещь, заклинание). Для подсказки «Меня ранили». @type {Record<string, string[]>} */
    from: {},
    /** Те же источники целиком (вид и id): экран делает каждый нажимаемым, с описанием (Алексей 2026-12-18). @type {Record<string, Owner[]>} */
    src: {},
  };
  // cimm — иммунитет к состоянию: окно «Состояния» называет, откуда он (Алексей 2026-12-19)
  for (const pre of ['res', 'imm', 'vuln', 'cimm', 'immune']) {
    for (const t of /** @type {string[]} */ (/** @type {any} */ (defense)[pre])) {
      const es = [...bag.get(`${pre}.${t}`, undefined, hpOk), ...(pre === 'imm' || pre === 'cimm' || pre === 'immune' ? [] : bag.get(`${pre}.all`, undefined, hpOk)),
        ...(pre === 'res' || pre === 'imm' ? bag.get(`res.${t}.or`, undefined, hpOk) : [])];
      const names = es.map((e) => e.src?.n || e.src?.id).filter(Boolean);
      defense.from[`${pre}.${t}`] = [...new Set(names)];
      /** @type {Map<string, Owner>} */
      const srcs = new Map();
      for (const e of es) if (e.src && (e.src.n || e.src.id)) srcs.set(e.src.n || e.src.id, e.src);
      defense.src[`${pre}.${t}`] = [...srcs.values()];
    }
  }
  /** @type {Record<string, boolean>} */
  const no = {};
  for (const a of D.MOD_SLOTS.act || []) if (flag(`no.${a}`)) no[a] = true;

  // умение без кнопки, которое в этом теле не действует, и умение, у которого облик забрал все кнопки: помечены, лист их не показывает
  const gone = new Map(denied.filter((x) => x.kind === 'act').map((x) => [x.id, x.why]));
  const shown = new Set(acts.map((a) => a.id));
  /** @param {any} o @returns {{no?: string}} */
  const noFeat = (o) => {
    if (!body) return {};
    const own = (o.f.acts || []).map((/** @type {any} */ a) => a.id);
    const why = bodyFeat(body, o.f, o.kind, rules, spellList.length > 0)
      || (own.length && !(o.f.mods || []).some((/** @type {any} */ m) => !/^x\./.test(m.k)) && own.some((/** @type {string} */ id) => gone.has(id)) && !own.some((/** @type {string} */ id) => shown.has(id)) ? gone.get(own[0]) || 'self' : '');
    return why ? { no: why } : {};
  };

  // ——— пассивные чувства (сюда нужны режимы бросков, поэтому лист собирается сначала) ———
  // запасом вещи платит чужое умение («Лекарь» и комплект целителя): запас зовут вещью, а не её кнопкой «Стабилизировать»
  for (const a of acts) for (const p of a.pay || []) {
    const r = typeof p.res === 'string' ? res[p.res] : undefined;
    if (r?.src?.kind === 'item' && a.src?.kind !== 'item' && r.src.n) r.n = r.src.n;
  }
  const sheet = {
    id: hero.id,
    name: hero.who?.name,
    lvl,
    pb,
    levels: { ...w.levels },
    subs: { ...w.subs },
    scores,
    mod,
    saves,
    checks,
    skills,
    passive: /** @type {Record<string, number>} */ ({}),
    init,
    ac: ac.v,
    acParts: ac.parts,
    hp,
    hd,
    speed,
    hover: flag('hover'),
    senses,
    langs: [...langs],
    // в чём мастер решил иначе, чем в книге (core/gm.js): экран помечает «Мастер разрешил»
    ...(gm ? { gm: gm.told(w.scores, () => bookScores(hero, rules)) } : {}),
    prof: { armor: [...profArmor], weapons: [...profWeapon], tools: [...tools], toolsExp: [...tools].filter((t) => flag(`tool.exp.${t}`)), skills: [...skillProf], saves: [...saveProf] },
    defense,
    cond: [...conds],
    paused,
    exh,
    no,
    conc: st.conc ?? null,
    ...(st.conc && rules.spells.has(st.conc.id) ? { concOf: { spellId: st.conc.id, school: rules.spells.get(st.conc.id).school } } : {}),
    insp: st.insp ?? 0,
    // вдохновение — переброс после броска (правило мастера или набор правил), иначе преимущество до броска
    inspReroll: inspReroll(hero, rules),
    death: st.death ?? { ok: 0, fail: 0 },
    spellcasting,
    // книга заклинаний по классам (волшебник): что записано; готовится из неё, ритуалы — прямо из неё
    book,
    // в какие книги ритуалов можно переписать найденное и до какого круга (core/book.js)
    tomes: Object.fromEntries(Object.entries(tomes).map(([k, t]) => [k, { max: t.max, lists: t.lists }])),
    slots,
    slotsPay,
    pact,
    spells: spellList,
    res,
    charges,
    x: { ...xv },
    attacks,
    attacksPerAction,
    // размер с тем, что его меняет сейчас (Мощь великана: Большой)
    size: SIZES[Math.min(SIZES.length - 1, Math.max(0, sizeAt))],
    // порог крита атак оружием (у атак заклинанием — свой, в строке атаки)
    crit: critOf({ atk: new Set(['weapon', 'melee']), weapon: new Set() }),
    critSpell: critOf({ spell: true, atk: new Set(['spell']), weapon: new Set() }),
    acts,
    /** Умения героя (класс, раса, предыстория, варианты вроде метамагии): id, имя, чьё, где показывать; no — в этом теле не действует. */
    feats: owned.filter((o) => o.f?.id && o.f?.n).map((o) => ({ id: o.f.id, n: o.f.n, kind: o.kind, from: o.id, ...(o.cls ? { cls: o.cls } : {}), ...(o.ch ? { ch: o.ch } : {}), ...(o.by ? { by: o.by } : {}), ...(o.k0 ? { k: o.k0 } : {}), ...(o.f.where ? { where: [...o.f.where] } : {}), ...pressed(o.f), ...noFeat(o) })),
    hooks,
    flags: {
      castSomaticFull: flag('cast.somatic.full'),
      castOpportunity: flag('cast.opportunity'),
      // накладывать в облике можно: у своего тела — умеет ли герой («Заклинания зверя»), в чужом — можно ли сейчас
      castForm: body0 ? body?.cast !== 'no' : flag('cast.form'),
      ritualBook: flag('ritual.book'),
      breatheWater: flag('breathe.water'),
      critTakenNear: flag('crit.taken.near'),
      handFree: flag('hand.free'),
      handLight: flag('hand.light'),
      autoStable: flag('death.stable.auto'),
      zeroAwake: flag('zero.awake'),
      zeroHold: flag('zero.hold'),
      atkMagic: flag('atk.magic'),
      reroll1: flag('d20.reroll1') && !flag('d20.reroll1.off'),
      // школы, заклинания которых переписываются в книгу вдвое дешевле (Знаток школы)
      copyHalf: Object.keys(D.SCHOOLS).filter((k) => flag(`copy.half.${k}`)),
    },
    carry: Math.floor(scores.str * 15 * mul('carry.mul')),
    hdHealMul: mul('hd.heal.mul'),
    // короткий отдых сперва просит спасбросок Телосложения (Ходок туманов): Сл и чьё это
    restSave: most('rest.short.dc') ? { dc: most('rest.short.dc'), n: bag.get('rest.short.dc', {}, hpOk)[0]?.src?.n } : undefined,
    hdHealMin: most('hd.heal.min'),
    hdReroll: most('hd.reroll'),
    healMax: !!flag('heal.mine.max'),
    hdMax: !!flag('hd.max') || !!flag('heal.mine.max'),
    hdHealAdd: sum('hd.heal.add'),
    exhShort: sum('exh.short'),
    warn,
    // особенность расы, которую вещь отменяет («Глазная повязка пройдохи» и солнце, ОЩ-212), вопроса в окне броска не задаёт
    hints: bag.hints.filter((e) => !(sunSafe && e.k.startsWith('dis.') && e.ask.includes('light:sun'))).map((e) => ({ k: e.k, v: e.v, if: e.if, ask: e.ask, roll: e.roll, src: e.src })),
    house: hero.house?.rules ?? {},
    form: /** @type {any} */ (null),
    /** Тело, в котором герой сейчас, если оно что-то запрещает (core/forms.js); null — своё и без запретов. */
    body,
    /** Облик, у которого свой набор плиток «Боя»: ключ и имя; null — обычный вид героя. */
    look,
    /** Чего в этом теле нельзя и почему: этого нет в spells, acts и attacks. */
    off: denied,
    /** Что из листа в этом теле на виду: сложность заклинаний, ячейки, вещи, надетое. */
    shows: bodyShows(body, { spells: spellList.length > 0, conc: !!st.conc, slots: acts.some((a) => a.pay?.some((/** @type {any} */ p) => p.slot !== undefined)) }),
    /** Своё тело, пока герой в чужом: хиты, КД, характеристики, к которым он вернётся. */
    own: home ? { hp: home.hp, ac: home.ac, scores: home.scores, mod: home.mod, speed: home.speed, senses: home.senses } : null,
    problems,
    idle,
    freed,
    /** Все действующие изменения: для бросков (rolls.js) и экрана «откуда». */
    changes: bag,
    /** Посчитать величину изменения в этом листе. */
    valueOf: val,
    /** Лишние кости урона к броску (dmg.dice.*): для заклинаний в момент броска. */
    extraDice,
    /** @param {Entry} e */
    hpOk,
  };
  // лист без облика: шторки показывают весь набор героя и в облике (forms.js heroSheet). Для чужого тела он посчитан выше;
  // облако и подобные — своё тело под запретом эффекта, лист без него считается, только когда его спросят
  let bare = home;
  Object.defineProperty(sheet, 'home', { get: () => {
    if (!bare && body) bare = derive({ ...hero, state: { ...st, act: (st.act || []).filter((/** @type {any} */ a) => a.id !== look?.id) } }, rules, opt);
    return bare;
  } });
  for (const s of ['perception', 'investigation', 'insight']) sheet.passive[s] = passiveOf(sheet, s, sum(`passive.${s}`));

  // ——— облик ———
  // лист выше уже посчитан от тела существа; form — то же и что есть только у облика: хиты, атаки, чем принят
  if (st.form) {
    sheet.form = body0 ? {
      id: body0.c.id, n: body0.c.n, via: st.form.via, size: body0.c.size, kind: body0.kind,
      ac: sheet.ac, hp: { max: formHp, cur: hpIn(st)?.cur ?? formHp, temp: hpIn(st)?.temp ?? 0, ...(st.form.hp ? {} : { own: true }) },
      speed, scores, mod, saves, skills, checks, senses, passive: { ...sheet.passive },
      ...bodyAttacks(body0, { sheet, calc, dice, sum, flag, extraDice, withExtra, critOf, rc: st.form.rc || [], hp: { cur: st.form.hp?.cur, max: formHp } }),
      res: body0.c.res ?? [], imm: body0.c.imm ?? [], vuln: body0.c.vuln ?? [], cimm: body0.c.cimm ?? [],
    } : { id: st.form.id, missing: true };
  }

  if (shot) sheet.shot = shot;

  // ——— призванные ———
  /** @type {any[]} */
  sheet.sum = (st.sum || []).map((/** @type {any} */ s) => {
    /** @type {any} */
    const one = summonSheet(s, rules, varsFor, problems);
    // сопротивление призванному даёт и умение героя (Стихийный фамильяр)
    const more = one.missing ? [] : sumRes(bag, rules, s.via, hpOk).filter((t) => !one.res.includes(t));
    return more.length ? { ...one, res: [...one.res, ...more] } : one;
  });

  // ——— хранящий предмет пуст (core/artificer.js storeSet): заклинания из него в листе нет ———
  if (st.store?.off) {
    const from = (/** @type {any} */ x) => x.by === STORED;
    const off = new Set(sheet.spells.filter(from).map((/** @type {any} */ x) => x.id));
    sheet.spells = sheet.spells.filter((/** @type {any} */ x) => !from(x));
    sheet.attacks = sheet.attacks.filter((/** @type {any} */ a) => a.kind !== 'spell' || !off.has(a.with) || sheet.spells.some((/** @type {any} */ x) => x.id === a.with));
    for (const [k, r] of Object.entries(sheet.res)) if (/** @type {any} */ (r).src?.id === 'spell-storing-item') delete sheet.res[k];
  }
  // действующее меняет время накладывания (волна «Быстрые заклинания»: действие становится бонусным): плитки и карточки
  // обязаны называть то же время, которое возьмёт накладывание (core/ready.js costNow, ПМ-10)
  for (const a of st.act || []) for (const al of actRec(rules, a)?.eff?.alter || []) {
    const from = al.k === 'time' && /^time:(\w+)$/.exec(al.if || '')?.[1];
    if (from) sheet.retime = { ...(sheet.retime || {}), [from]: al.v };
  }
  if (Object.keys(sheet.levels).length > 1) nameTwins(sheet, rules);
  return sheet;
}

/**
 * Два класса дали умения или запасы с одним именем: «Плащ теней» монаха и жреца делает разное, у «Обуздания божественной силы»
 * паладина и жреца свой счёт у каждого. Рядом с именем нужен класс, иначе на плитках и в «Запасах» они одинаковы: умению он
 * ставится словом (of), запасу дописан к имени. У героя одного класса таких пар нет.
 * @param {any} sheet @param {any} rules
 */
function nameTwins(sheet, rules) {
  /** @param {any[]} list @param {(x: any) => string} nameOf @param {(x: any, cls: string) => void} mark */
  const split = (list, nameOf, mark) => {
    /** @type {Map<string, any[]>} */
    const by = new Map();
    for (const x of list) if (x.src?.cls && !x.item) by.set(nameOf(x), [...(by.get(nameOf(x)) || []), x]);
    for (const xs of by.values()) if (new Set(xs.map((x) => x.src.cls)).size > 1) for (const x of xs) mark(x, String(rules.classes.get(x.src.cls)?.n || '').toLowerCase());
  };
  split(sheet.acts, (a) => a.n || a.src.n, (a, cls) => { a.of = cls; });
  split(Object.values(sheet.res), (r) => r.n || r.src.n, (r, cls) => { r.n = `${r.n || r.src.n} (${cls})`; });
}

/**
 * Лист призванного (карта механик П1): цифры существа посчитаны от круга ячейки и героя (Сл и атака заклинаний,
 * бонус мастерства), выборы существа подставлены, что потрачено в его ходу.
 * @param {any} s state.sum[] @param {any} rules @param {any} varsFor @param {string[]} problems
 */
function summonSheet(s, rules, varsFor, problems) {
  const x = rules.creatures.get(s.id);
  if (!x) return { uid: s.uid, id: s.id, missing: true, hp: s.hp };
  const ow = { kind: 'creature', id: x.id, cls: s.cls, ...(s.ab ? { ab: s.ab } : {}), slot: s.slot ?? 0 };
  const sub = makeSubst(rules, new Map(Object.entries(s.pick || {}).map(([k, v]) => [k, [String(v)]]))).sub;
  const vars = varsFor(ow, { slot: s.slot ?? 0 });
  /** @param {any} f */
  const num = (f) => {
    if (f === undefined || f === null) return null;
    if (typeof f === 'number') return f;
    try {
      return evaluate(sub(f), vars);
    } catch (err) {
      problems.push(`призванный ${x.id}: «${f}»: ${err instanceof Error ? err.message : String(err)}`);
      return null;
    }
  };
  /** @param {any} f */
  const dice = (f) => {
    try {
      return diceText(toDice(sub(String(f)), vars));
    } catch (err) {
      problems.push(`призванный ${x.id}: «${f}»: ${err instanceof Error ? err.message : String(err)}`);
      return null;
    }
  };
  /** @param {any} v */
  const list = (v) => {
    if (v === undefined) return [];
    const out = sub(v);
    return Array.isArray(out) ? out : out ? [out] : [];
  };
  // «Наделение повелителя цепи»: Сл заклинаний колдуна, скорость на выбор, оружие магическое (core/summons.js dcOf)
  const chainDc = s.invest ? evaluate('spell.dc', varsFor({ ...ow, cls: 'warlock' }, { slot: s.slot ?? 0 })) : undefined;
  let hpMax = s.hpMax ?? x.hpAvg;
  if (hpMax === undefined) {
    try {
      hpMax = Math.floor(average(sub(x.hp), vars));
    } catch {
      hpMax = s.hp.cur;
    }
  }
  // спутник Повелителя зверей: хиты не ниже 4 × уровень следопыта; бонус мастерства к КД, атакам, урону, спасброскам и навыкам
  if (s.hpMin !== undefined) hpMax = Math.max(hpMax, num(s.hpMin) ?? 0);
  hpMax += s.plus || 0; // хиты, которыми поделился герой (гомункул)
  const plus = s.pb ? (num('pb') ?? 0) : 0;
  // прибавка к каждой проверке и спасброску (prop.every: «Одарённый» — половина круга ячейки)
  const every = num((x.traits || []).find((/** @type {any} */ t) => t.prop?.every !== undefined)?.prop.every) ?? 0;
  /** Скорость бывает от ячейки; ноль — этого движения нет. @type {Record<string, any>} */
  const speed = Object.fromEntries(Object.entries(x.speed || {}).map(([k, v]) => (typeof v === 'string' ? [k, num(v) || undefined] : [k, v])).filter(([, v]) => v !== undefined));
  // скакун Поиска скакуна: Интеллект не ниже 6
  const scores = s.kind === 'steed' && x.ab.int < 6 ? { ...x.ab, int: 6 } : x.ab;
  /** @type {Record<string, number>} */
  const mod = {};
  for (const a of D.ABILITIES) mod[a] = abMod(scores[a]);
  /** @type {Record<string, number>} */
  const saves = {};
  for (const a of D.ABILITIES) saves[a] = x.saves?.[a] !== undefined ? (num(x.saves[a]) ?? mod[a]) + plus + every : mod[a] + every;
  /** @type {Record<string, number>} */
  const skills = {};
  for (const [k, v] of Object.entries(x.skills || {})) skills[k] = (num(v) ?? 0) + plus + every;
  /** @type {Record<string, number>} */
  const senses = {};
  for (const [k, v] of Object.entries(x.senses || {})) senses[k] = num(v) ?? 0;
  if (plus && x.skills?.perception !== undefined && senses.pp !== undefined) senses.pp += plus;
  const used = s.used || {};
  /** Мультиатаки: их бывает несколько на выбор («две атаки мечом или две луком»). @type {any[]} */
  const multis = (x.actions || []).filter((/** @type {any} */ a) => a.multi)
    .map((/** @type {any} */ a) => ({ id: a.id, n: a.n, list: a.multi.map((/** @type {any} */ m) => ({ a: m.a, n: Math.floor(num(m.n) ?? 1) })), ...(a.note ? { note: a.note } : {}), ...(a.recharge ? { recharge: a.recharge } : {}) }));
  /** Перезарядка действия: своя или мультиатаки, в которую входят только эти удары (of). @param {any} a */
  const recharge = (a) => {
    const mine = multis.filter((m) => m.list.some((/** @type {any} */ y) => y.a === a.id));
    const m = a.recharge || !mine.length || mine.some((y) => !y.recharge) ? null : mine[0];
    if (!a.recharge && !m) return undefined;
    return { at: a.recharge ?? m.recharge, ready: !(s.rc || []).includes(m ? m.id : a.id), ...(m ? { of: m.id } : {}) };
  };
  /** @param {any} a */
  const usesLeft = (a) => (a.use ? Math.max(0, (num(a.use.n) ?? 0) - (s.uses?.[a.id] || 0)) : undefined);
  /** @type {any[]} */
  const attacks = [];
  /** @type {any[]} */
  const acts = [];
  for (const k of ['actions', 'bonus', 'reactions', 'legendary']) {
    for (const a0 of (k === 'legendary' ? x.legendary?.acts : x[k]) || []) {
      const a = nowAct(a0, { cur: s.hp.cur, max: hpMax });
      if (a.multi) continue;
      // своего хода не тратят: последствия (free: цель горит, рана кровоточит) и легендарные действия — в ряду «само»
      const cost = k === 'bonus' ? 'bonus' : k === 'reactions' ? 'reaction' : k === 'legendary' || a.cost === 'free' ? 'auto' : a.cost;
      const pool = poolOf(x, a.id);
      // bare — урон без прибавок призванного (Наполненные удары дрейка: ровно 1к6)
      const extra = a.bare ? '' : (plus ? ' + pb' : '') + (s.add !== undefined ? ` + (${s.add})` : '') + (s.dmgAdd !== undefined && a.atk?.endsWith('-weapon') ? ` + ${s.dmgAdd}` : '');
      const dmg = (a.dmg || []).map((/** @type {any} */ d, /** @type {number} */ i) => ({ d: dice(extra && i === 0 ? `${d.d}${extra}` : d.d), t: s.dmgT && a.atk ? s.dmgT : sub(d.t) }));
      const save = a.save && { ab: a.save.ab, dc: s.invest ? chainDc : a.save.dc === undefined || a.save.dc === 'spell' ? num('spell.dc') : num(a.save.dc), half: a.save.half || undefined };
      const rc = recharge(a);
      const more = {
        ...(save ? { save } : {}), ...(a.use ? { left: usesLeft(a) } : {}), ...(pool ? { left: poolLeft(s, pool) } : {}), ...(rc ? { recharge: rc } : {}),
        ...(a.cost === 'free' ? { stays: true } : {}), ...(k === 'legendary' ? { legend: true } : {}),
      };
      if (a.atk) {
        attacks.push({
          with: a.id, n: a.n, cost,
          range: a.atk.startsWith('melee') ? 'melee' : 'ranged', feet: a.reach ?? a.range,
          hit: (num(a.hit) ?? 0) + plus + (s.add !== undefined ? (num(s.add) ?? 0) : 0) + (s.hitAdd !== undefined ? (num(s.hitAdd) ?? 0) : 0), dmg, inMulti: multis.some((m) => m.list.some((/** @type {any} */ y) => y.a === a.id)), note: a.note, ...more,
        });
      } else {
        /** @type {any} */
        const row = { id: a.id, n: a.n, cost, note: a.note, ...more };
        if (dmg.length) row.dmg = dmg;
        if (a.heal) row.heal = dice(a.heal);
        if (a.thp) row.thp = dice(a.thp);
        if (a.area) row.area = a.area;
        if (a.when) row.when = a.when;
        acts.push(row);
      }
    }
  }
  const fury = s.atks !== undefined ? Math.floor(num(s.atks) ?? 1) : 1;
  return {
    uid: s.uid, id: x.id, n: x.n, via: s.via, slot: s.slot, size: x.size, type: s.as ?? x.type,
    kind: s.kind, ride: !!s.ride, away: !!s.away, chain: !!s.chain, invest: !!s.invest, atkOk: s.atkOk, lim: s.lim, fury: fury > 1 ? fury : undefined,
    ac: (num(x.ac) ?? 10) + plus, acNote: x.acNote,
    hp: { max: hpMax, cur: s.hp.cur, temp: s.hp.temp || 0 },
    // схвачен, опутан, окаменел… — скорость 0 (PHB, приложение A)
    speed: (s.cond || []).some((/** @type {string} */ k) => NO_MOVE.includes(k)) ? { walk: 0 } : s.move ? { ...speed, [s.move]: Math.max(40, speed[s.move] || 0) } : speed, scores, mod, ...(every ? { every } : {}), saves, skills, senses, langs: x.langs || [],
    // острые чувства: на что опирается проверка Восприятия с преимуществом (нюх, слух, зрение)
    keen: [...new Set((x.traits || []).flatMap((/** @type {any} */ t) => (t.mods || []).filter((/** @type {any} */ m) => m.k === 'adv.skill-perception')
      .flatMap((/** @type {any} */ m) => /^sense:(.+)$/.exec(m.if || '')?.[1]?.split('|') || [])))],
    mount: !!x.mount || s.kind === 'mount', noCheck: !!x.noCheck,
    res: list(x.res), imm: list(x.imm), vuln: list(x.vuln), cimm: x.cimm || [],
    cond: s.cond || [],
    traits: [
      ...(x.traits || []).map((/** @type {any} */ t) => ({ id: t.id, n: t.n, note: t.note, ...(t.prop ? { prop: Object.keys(t.prop)[0] } : {}) })),
      ...(s.invest ? [{ id: 'chain-master-gift', n: 'Наделение повелителя цепи', note: 'его атаки оружием считаются магическими, а спасброски от него идут по вашей Сл заклинаний', prop: 'magicAtk' }] : []),
    ],
    // общие свойства, которые ядро считает само (сопротивление немагическому, сопротивление магии, натиск …)
    props: Object.assign({}, ...(x.traits || []).filter((/** @type {any} */ t) => t.prop).map((/** @type {any} */ t) => t.prop), s.invest ? { magicAtk: true } : {}),
    noHarm: !!x.noHarm, made: !!x.made, ctrl: s.ctrl, wild: !!s.wild,
    attacks, acts,
    multi: multis[0] ?? null, multis,
    turn: s.ride ? 'my-turn' : s.turn ?? 'after-me', order: s.ride ? 'none' : s.order ?? 'none',
    on: !!s.on, ordered: !!(s.ord || s.go), go: !!s.go, loose: !!s.loose, named: !!s.named, free: !!s.free, left: s.left,
    used: { action: !!used.action, bonus: !!used.bonus, reaction: !!used.reaction, atk: used.atk || {} },
    pick: s.pick || {},
  };
}

/**
 * Пассивное значение навыка: 10 + бонус навыка + прибавки; преимущество +5, помеха −5 (PHB, «Пассивные проверки»).
 * @param {any} sheet @param {string} skill @param {number} plus
 */
function passiveOf(sheet, skill, plus) {
  const mode = modeOf(sheet, ['d20', 'check', `check-${D.SKILLS[skill].ab}`, 'skill', `skill-${skill}`]);
  return 10 + sheet.skills[skill].v + plus + 5 * mode;
}

/**
 * Режим броска только по изменениям без условий (для пассивных): 1, 0, −1. Преимущество на одну следующую проверку
 * (лупа, боевое седло, Act.eff.once) — не про постоянное внимание: пассивное число оно не меняет (ОЩ-140).
 * @param {any} sheet @param {string[]} keys
 */
function modeOf(sheet, keys) {
  const bag = sheet.changes;
  const has = (/** @type {string} */ k) => bag.get(k, undefined, sheet.hpOk).some((/** @type {any} */ e) => !e.src?.once);
  const adv = keys.some((k) => has(`adv.${k}`));
  const dis = keys.some((k) => has(`dis.${k}`));
  const noadv = keys.some((k) => bag.get(`noadv.${k}`, undefined, sheet.hpOk).length);
  return (adv && !noadv ? 1 : 0) - (dis ? 1 : 0);
}

/**
 * Атаки тела, которое принял герой. Числа — существа (SRD 5.1, Wild Shape: «if the creature has…»), сверху то, что меняет
 * рукопашные атаки самого героя и действует на это тело: Ярость, Благословение цифрами, «удары считаются магическими».
 * @param {import('./forms.js').Body} body @param {any} k помощники derive
 */
function bodyAttacks(body, k) {
  const c = body.c;
  const ow = { kind: 'creature', id: c.id, n: c.n };
  /** @type {any[]} */
  const attacks = [];
  /** Перезаряжается сама атака или мультиатака, в которую входят только эти удары (of). @param {any} a */
  const recharge = (a) => {
    const mine = (c.actions || []).filter((/** @type {any} */ y) => y.multi?.some((/** @type {any} */ m) => m.a === a.id));
    const m = a.recharge || mine.some((/** @type {any} */ y) => !y.recharge) ? null : mine[0];
    return a.recharge || m ? { recharge: { at: a.recharge ?? m.recharge, ready: !k.rc.includes(m ? m.id : a.id), ...(m ? { of: m.id } : {}) } } : {};
  };
  // удар бонусным действием («Прыжок на добычу», «Буйство») стоит бонусное действие и в этом теле
  const all = [...(c.actions || []), ...(c.bonus || []).map((/** @type {any} */ a) => ({ ...a, cost: 'bonus' }))];
  for (const a0 of all) {
    const a = nowAct(a0, k.hp);
    if (a.multi || !a.atk) continue;
    const range = a.atk.startsWith('melee') ? 'melee' : 'ranged';
    const spell = a.atk.endsWith('-spell');
    const t = a.dmg?.[0]?.t;
    // чем бьёт: рукопашная — Силой, если она не меньше (укус, удар), иначе Ловкостью; дальнобойная — Ловкостью
    const ab = range === 'melee' && k.sheet.mod.str >= k.sheet.mod.dex ? 'str' : 'dex';
    const ctx = { atk: new Set([spell ? 'spell' : 'weapon', range]), weapon: new Set(), ...(spell ? {} : { ab }), prof: true, type: [Array.isArray(t) ? t[0] : t], with: a.id };
    const keys = spell ? ['all', range, `${range}-spell`] : ['all', 'weapon', range, `${range}-weapon`];
    const plus = (/** @type {string} */ x) => keys.reduce((s, y) => s + k.sum(`${x}.${y}`, ctx), 0);
    const dcOf = (/** @type {any} */ x) => (typeof x === 'number' ? x : k.calc(x, ow) ?? 0);
    const one = (/** @type {any[]} */ l) => l.map((d, i) => ({ d: k.dice(d.d, ow, undefined, i ? 0 : plus('dmg')), t: Array.isArray(d.t) ? d.t[0] : d.t, ...(d.apart ? { late: lateOf(a) } : {}) }));
    const ch = chargeOf(c, a.id);
    const say = strikeSay(a, dcOf);
    attacks.push({
      // части урона по видам, слова и спасбросок цели, разбег, «каким было попадание» — то же, что у призванного (strike.js)
      parts: one(a.dmg || []),
      ...(say ? { say } : {}),
      ...(ch ? { charge: { ...chargeSay(ch, dcOf), ...(ch.dmg ? { dmg: ch.dmg } : {}) } } : {}),
      ...(a.onHit ? { hows: a.onHit.map((/** @type {any} */ h) => ({ id: h.id, n: h.n, ...(h.adv ? { adv: true } : {}), parts: one(strikeParts(a, h.id)) })) } : {}),
      with: a.id, n: a.n, kind: 'creature', range, reach: a.reach, ...(a.range !== undefined ? { rng: a.range } : {}), ...(spell ? {} : { ab }), prof: true,
      hit: (typeof a.hit === 'number' ? a.hit : k.calc(a.hit, ow) ?? 0) + plus('atk'),
      dmg: (a.dmg || []).map((/** @type {any} */ d, /** @type {number} */ i) => k.dice(d.d, ow, undefined, i ? 0 : plus('dmg'))).join(' + '),
      t: a.dmg?.length === 1 ? a.dmg[0].t : (a.dmg || []).map((/** @type {any} */ d) => d.t),
      crit: k.critOf(ctx), critDice: k.sum('crit.dice', ctx),
      magic: !!a.magic || k.flag('atk.magic', ctx),
      ...(a.cost === 'bonus' ? { cost: 'bonus' } : {}),
      ...recharge(a),
      ...(a.note ? { note: a.note } : {}),
      ...k.withExtra(k.extraDice(keys, ctx)),
    });
  }
  const many = (c.actions || []).filter((/** @type {any} */ a) => a.multi);
  const multis = many.map((/** @type {any} */ a) => a.multi);
  return { attacks, multi: multis[0] ?? null, multis, multiNotes: many.map((/** @type {any} */ a) => a.note || '') };
}

/**
 * Основа оружия для условий «только этим оружием» (with:longbow): названа в сумке или единственная у волшебной вещи
 * («Длинный лук +1» — тоже длинный лук). @param {any} x @returns {string|undefined}
 */
function baseOf(x) {
  if (x.it.base !== undefined) return x.it.base;
  const of = x.rec?.base?.of;
  return Array.isArray(of) && of.length === 1 && of[0] !== x.it.id ? of[0] : undefined;
}
