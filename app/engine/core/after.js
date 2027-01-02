// @ts-check
// Умения ПОСЛЕ броска урона или лечения (проверка механик, пункт 4): бросок уже лёг в журнал и, может быть, уже дошёл
// до целей — урон отнят у целей боя, лечение прибавлено герою или союзнику. Умение меняет сам бросок (по максимуму,
// лишняя кость, переброс), а здесь его итог честно доходит до тех же целей: разница отнимается или прибавляется.
//
// Бросок помнит, куда ушёл (e.to): foes — цели боя (half — успешный спасбросок, половина урона), ev — броски того же удара
// (урон по видам складывается до сопротивлений); self — сколько хитов прибавилось герою; allies — союзникам [{id, n}].

import { foesOf, hurtSum, foeShift } from './foes.js';
import { healBy } from './life.js';
import { shiftAlly } from './allies.js';
import { hpIn } from './forms.js';

/** Итог броска по его костям: кости (с «не меньше» Адепта стихий) + постоянная прибавка. @param {any} e */
export function retotal(e) {
  e.total = Math.max(0, e.dice.reduce((/** @type {number} */ s, /** @type {any} */ x) => s + (e.min && x.v < e.min ? e.min : x.v), 0) + (e.mod || 0));
  return e.total;
}

/**
 * Сколько из этого лечения получает сам герой: с «Даром вечноживущих» (heal.mine.max) каждая кость, которая лечит его, — наибольшая,
 * даже когда тем же броском лечатся и другие. @param {any} sh лист @param {any} e запись броска
 */
export const mineOf = (sh, e) => e.total + (sh.healMax ? e.dice.reduce((/** @type {number} */ s, /** @type {any} */ x) => s + (x.d - x.v), 0) : 0);

/**
 * Лечение ушло герою и союзникам: запомнить на броске, сколько прибавилось каждому (для поправки после переброса).
 * @param {any} e бросок лечения @param {number|undefined} self сколько хитов прибавилось герою (undefined — лечили не героя)
 * @param {Array<{ally:string, n:number}>|undefined} allies
 */
export function healTo(e, self, allies) {
  if (self !== undefined) e.to = { ...(e.to || {}), self };
  if (allies?.length) e.to = { ...(e.to || {}), allies: allies.map((x) => ({ id: x.ally, n: x.n })) };
}

/**
 * Сколько дойдёт после изменения броска: если раньше упёрлось в максимум хитов (прибавилось меньше броска), больше не дойдёт.
 * @param {number} gain сколько прибавилось @param {number} old прежний итог @param {number} now новый итог
 */
function healGain(gain, old, now) {
  return gain < old ? Math.min(gain, now) : now;
}

/** Хиты героя вниз на n, но не ниже 1 (лечение ушло, герой в сознании). @param {any} c @param {number} n */
function selfDown(c, n) {
  const st = c.st;
  const sh = c.sheet();
  const hp = sh.form && !sh.form.missing ? hpIn(st) : st.hp;
  const before = hp.cur;
  hp.cur = Math.max(1, before - n);
  c.emit('hp.heal', { n: hp.cur - before });
  c.dirty();
}

/**
 * Бросок изменился с old на e.total: поправить тех, до кого он уже дошёл.
 * @param {any} c @param {any} e запись журнала @param {number} old прежний итог
 * @returns {{roll: string, was: number, total: number, self?: number, allies?: any[], foes?: any[]}}
 */
export function rollMoved(c, e, old) {
  /** @type {any} */
  const out = { roll: e.id, was: old, total: e.total };
  if (e.total === old || !e.to) return out;
  if (e.kind === 'heal') {
    if (e.to.self !== undefined) {
      const g = e.to.self;
      const ng = healGain(g, old, e.total);
      if (ng > g) {
        healBy(c, ng - g);
        e.to.self = g + (c.out.healed ?? 0);
      } else if (ng < g) {
        selfDown(c, g - ng);
        e.to.self = ng;
      }
      out.self = e.to.self - g;
    }
    if (e.to.allies) {
      out.allies = [];
      e.to.allies = e.to.allies.map((/** @type {any} */ a) => {
        const ng = healGain(a.n, old, e.total);
        const d = ng === a.n ? 0 : shiftAlly(c, a.id, ng - a.n);
        out.allies.push({ ally: a.id, n: d });
        return { ...a, n: a.n + d };
      });
    }
    return out;
  }
  if (e.kind === 'dmg' && e.to.foes) {
    const log = c.h.log || [];
    /** @param {boolean} was @returns {Record<string, number>} */
    const by = (was) => {
      /** @type {Record<string, number>} */
      const m = {};
      for (const id of e.to.ev || [e.id]) {
        const x = log.find((/** @type {any} */ y) => y.id === id);
        if (!x) continue;
        const t = x.tags?.[0] ?? 'none';
        m[t] = (m[t] || 0) + (x === e && was ? old : x.total);
      }
      return m;
    };
    const before = by(true);
    const now = by(false);
    out.foes = [];
    for (const f of e.to.foes) {
      const foe = foesOf(c.st).find((x) => x.id === f.id);
      if (!foe) continue;
      const d = hurtSum(foe, now, f).n - hurtSum(foe, before, f).n;
      const r = foeShift(c, f.id, d);
      if (r) out.foes.push(r);
    }
  }
  return out;
}

/** Броски события по номерам журнала. @param {any} c @param {any} opts {roll?, rolls?} @returns {any[]} */
export function rollsOf(c, opts) {
  const log = c.h.log || [];
  const ids = opts.rolls ?? (opts.roll !== undefined ? [opts.roll] : []);
  return ids.map((/** @type {string} */ id) => log.find((/** @type {any} */ x) => x.id === id)).filter(Boolean);
}

/** Кости броска ниже среднего (их выгодно перебрасывать). @param {any} e @returns {number[]} */
export function lowDice(e) {
  /** @type {number[]} */
  const out = [];
  e.dice.forEach((/** @type {any} */ x, /** @type {number} */ i) => { if (x.v * 2 < x.d + 1 && !x.add) out.push(i); });
  return out;
}

/**
 * Итог прежней команды после того, как умение поменяло её бросок (Пронзатель, «Усиленное лечение», лишняя кость). Умение отвечает только
 * за своё: в его ответе нет ни суммы удара, ни добавок, и экран, собранный по нему, показывал «Всего 0». Здесь прежний ответ
 * с новыми числами. Бросок не менялся (умение не из этих) — null.
 * @param {any} prev ответ ядра на команду, чьи кубики лежат @param {any} r ответ ядра на умение
 * @returns {any} ответ с тем же составом, что prev, и новыми числами
 */
export function resultMoved(prev, r) {
  if (!prev?.out || !r?.out?.after) return null;
  /** @type {Map<string, any>} */
  const now = new Map((r.events || []).filter((/** @type {any} */ e) => e.t === 'roll' && e.re).map((/** @type {any} */ e) => [String(e.id), e]));
  const out = structuredClone(prev.out);
  const seen = new Set();
  for (const e of prev.events || []) {
    const x = e.t === 'roll' ? now.get(String(e.id)) : undefined;
    if (!x || seen.has(x.id) || x.total === e.total) continue;
    seen.add(x.id);
    const t = x.tags?.[0] ?? 'none';
    /** @param {any} sum @param {boolean} [half] */
    const put = (sum, half) => {
      if (!sum) return;
      const d = half ? Math.floor(x.total / 2) - Math.floor(e.total / 2) : x.total - e.total;
      sum.total += d;
      // вид урона всего удара сменён (Планарный воин): в разборе он один
      const k = t in (sum.by || {}) ? t : Object.keys(sum.by || {})[0];
      if (k) sum.by[k] += d;
    };
    if (out.apart?.rolls.includes(e.id)) put(out.apart);
    if (out.dmg?.includes(e.id) && !out.apart?.late?.[e.id]) put(out.sum, (out.half || []).includes(e.id));
    for (const ray of out.rays || []) if (ray.rolls?.includes(e.id)) put(ray);
  }
  out.after = r.out.after;
  return { ...r, out, events: (prev.events || []).map((/** @type {any} */ e) => (e.t === 'roll' && now.get(String(e.id))) || e) };
}
