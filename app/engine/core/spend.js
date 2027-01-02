// @ts-check
// Кости, которые герой тратит сам, когда решит (тред «Давать игроку самому тратить наложенные кубики», 2026-12-19).
//
// По правилам (SRD 5.1, PHB) Вдохновение барда, Указание, Сопротивление и подобные не срабатывают сами на первом
// подходящем броске: игрок решает, к какому броску их прибавить, и может решить уже после броска к20, пока мастер
// не объявил итог. Поэтому у таких эффектов eff.spend: true — лист их не включает, пока игрок не нажмёт.
//
//   eff.spend {id}        — на этот бросок, пока кубик в руке (лоток): эффект встаёт в бросок (a.go), бросок идёт с ним
//   eff.spend {id, roll}  — к уже сделанному броску из журнала: кость бросается и прибавляется к итогу
//
// Потрачено: «один раз» (eff.once — Вдохновение барда, Указание) уходит, повторяемое (Ободряющая связь: раз в ход)
// остаётся и снова ждёт нажатия.

import { actRec, d20Total } from './ctx.js';
import { endAct, breakConc, concAfterRoll } from './life.js';
import { retotal, rollMoved } from './after.js';

/** Какие ключи изменений подходят к броску из журнала. @param {any} e запись журнала @param {any} sh лист */
export function spendKeys(e, sh) {
  if (!e) return [];
  if (e.kind === 'attack') return ['atk.all'];
  if (e.kind === 'check' || e.kind === 'skill' || e.kind === 'init') return ['check.all'];
  if (e.kind === 'save') return ['save.all'];
  if (e.kind === 'death') return ['save.all', 'save.death'];
  if (e.kind === 'dmg') {
    const weapon = (sh?.attacks || []).some((/** @type {any} */ x) => (x.with === e.of || x.uid === e.of) && (x.kind === 'weapon' || x.kind === 'unarmed'));
    return weapon ? ['dmg.dice.weapon', 'dmg.weapon'] : [];
  }
  return [];
}

/**
 * Что из эффекта можно прибавить к этому броску: кости и числа (преимущество после броска уже не берут).
 * @param {any} eff @param {any} e @param {any} sh @returns {Array<{k: string, v: string|number}>}
 */
export function spendMods(eff, e, sh) {
  const keys = new Set(spendKeys(e, sh));
  return (eff?.mods || []).filter((/** @type {any} */ m) => keys.has(m.k) && m.v !== undefined && (typeof m.v === 'number' || /d/.test(String(m.v))));
}

/** Эффекты на герое, которые ждут, когда их потратят. @param {any} rules @param {any} st @returns {Array<{a: any, rec: any}>} */
export function spendable(rules, st) {
  return (st?.act || []).map((/** @type {any} */ a) => ({ a, rec: actRec(rules, a) })).filter((/** @type {any} */ x) => x.rec?.eff?.spend && !x.a.go);
}

/**
 * Как зовут то, что действует от вещи (ОЩ-128): «Зелье силы холмового великана», а не «Выпить». Вещь с несколькими
 * разными эффектами (посох, лунный клинок) говорит именем кнопки, иначе их не различить: тогда ответ пустой.
 * @param {any} rules @param {any} a запись state.act @returns {string}
 */
export function thingName(rules, a) {
  const own = a.src === 'item' ? rules?.acts?.get?.(a.id) : undefined;
  const it = own?.owner?.kind === 'item' ? rules.items?.get?.(own.owner.id) : undefined;
  if (!it?.n) return '';
  const gone = (own.a.pay || []).some((/** @type {any} */ p) => p.item !== undefined);
  return gone || (it.acts || []).filter((/** @type {any} */ x) => x.eff && !x.spell).length < 2 ? it.n : '';
}

/**
 * Имя эффекта для экрана: «Вдохновение барда», «Указание», «Зелье преимущества» (у действия вещи — имя вещи).
 * @param {any} a @param {any} rec @param {any} [rules]
 */
export function spendName(a, rec, rules) {
  return thingName(rules, a) || rec?.n || String(a.n || '').replace(/\s*\([^)]*\)$/, '') || a.id;
}

/** «+к8», «−к6», «+10» — что прибавит. @param {Array<{v: string|number}>} mods */
export function spendWord(mods) {
  return mods.map((m) => {
    const s = String(m.v).trim();
    const neg = s.startsWith('-');
    const body = s.replace(/^-/, '').replace(/^1d/, 'к').replace(/(\d+)d/, '$1к');
    return (neg ? '−' : '+') + body;
  }).join(', ');
}

/**
 * eff.spend {id, roll?}
 * @param {import('./ctx.js').Ctx} c @param {any} cmd
 */
export function effSpend(c, cmd) {
  const st = c.st;
  const a = (st.act || []).find((/** @type {any} */ x) => x.id === cmd.id);
  if (!a) c.no('none', 'Этого эффекта на герое уже нет. Отметьте его заново в «Де/бафф»', { go: 'onme' });
  const rec = actRec(c.rules, a);
  const name = spendName(a, rec, c.rules);
  if (!rec?.eff?.spend) c.no('bad', `«${name}» действует само, тратить его не нужно`);
  if (a.go) c.no('done', `«${name}» уже в этом броске`);
  // на этот бросок, пока кубик в руке: эффект встаёт в бросок, бросок идёт с ним (и потом уходит, как «один раз»)
  if (cmd.roll === undefined) {
    a.go = true;
    st.act = [...st.act];
    c.emit('act.go', { id: a.id });
    c.dirty();
    return;
  }
  const log = c.h.log || [];
  const e = log.find((/** @type {any} */ x) => x.id === cmd.roll);
  if (!e || e.fail) c.no('none', 'Такого броска в журнале нет. Сделайте бросок, потом прибавьте');
  // кость дали герою (Вдохновение барда, Указание на него): к броску призванного она не идёт
  if (e.sum) c.no('not-this', `«${name}» дали вам: она прибавляется к вашему броску, а не к броску призванного`);
  const mods = spendMods(rec.eff, e, c.sheet());
  if (!mods.length) c.no('not-this', `«${name}» к такому броску не прибавляется`);
  const old = e.total;
  const src = { id: a.id, n: name };
  const plus = c.plusDice(mods.filter((m) => typeof m.v === 'string').map((m) => ({ f: String(m.v), src })));
  const num = mods.filter((m) => typeof m.v === 'number').reduce((s, m) => s + Number(m.v), 0);
  if (e.kind === 'dmg') {
    // кость урона ложится к костям удара: итог и цели, до которых он уже дошёл, поправляются (after.js)
    for (const x of plus) e.dice.push({ d: x.d, v: x.neg ? -x.v : x.v, of: a.id });
    e.mod = (e.mod || 0) + num;
    retotal(e);
    c.out.after = rollMoved(c, e, old);
  } else {
    // к20: кость прибавки — как у Благословения (видна в броске), число — в бонус
    e.plus = [...(e.plus || []), ...plus];
    e.mod += plus.reduce((s, x) => s + (x.neg ? -x.v : x.v), 0) + num;
    d20Total(e);
  }
  e.re = (e.re || 0) + 1;
  c.emitRoll(e, true);
  // бросок с последствием (концентрация, спасбросок от смерти): итог решается заново
  concAfterRoll(c, e);
  c.h.log = [...log];
  c.out.roll = e.id;
  c.out.spent = { id: a.id, n: name, add: e.total - old };
  if (!rec.eff.once) return;
  if (a.conc && st.conc?.id === a.id) breakConc(c, 'used');
  else endAct(c, a);
}

/**
 * Хватает ли на другую оплату умения (payAlt: кость псионики, ци, единицы чародейства, ячейка) и дорос ли до неё герой.
 * Бесплатный раз потрачен, а другая оплата есть — умение не кончилось.
 * @param {any} sh лист @param {any} raw запись умения @param {string} [cls] класс умения @returns {boolean}
 */
export function altOpen(sh, raw, cls) {
  if (!raw?.payAlt) return false;
  const lvl = cls ? sh.levels[cls] ?? 0 : sh.lvl;
  return raw.payAlt.every((/** @type {any} */ p) => {
    if ((p.at ?? 0) > lvl) return false;
    if (p.res) {
      const r = sh.res[p.res];
      return !!r && (r.free || r.left >= (typeof p.n === 'number' ? p.n : 1));
    }
    if (p.slot !== undefined) return (p.own ? sh.slots : sh.slotsPay).some((/** @type {any} */ s) => s.left > 0 && (p.slot === 'any' || s.lvl >= p.slot));
    return true;
  });
}
