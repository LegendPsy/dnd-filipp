// ЭФФЕКТЫ В ПОЛЕ БРОСКА. Просьба Алексея 2026-12-25: «все, что работает в поле бросков, то и разыгрывание должно в
// соответствии с этим полем бросков»: два луча попали — летят два луча вместе с кубиками урона; звезда вдохновения
// ударяет кубик и этим заставляет его переброситься.
//
// КАК УСТРОЕНО: окно броска (roll2.js) говорит, что бросили (throw), где кубик ударил (hit), что легло (land), чем и какой
// кубик перебрасывают (redo). Здесь выбирается рисунок (book.js), вещество (matter.js) и форма (forms.js); сцена — stage.js.
// Числа и сам бросок эффекты не меняют и не задерживают: сбой эффекта не мешает броску (try вокруг каждого крючка).

import { rnd } from '../live/kit.js';
import { BOOK, lineOf } from './book.js';
import { CHANGE } from './change.js';
import { FATE } from './fate.js';
import { FORMS } from './forms.js';
import { PART_FORMS, PART_GIFTS, PART_GROW, PART_META, PART_REDO, partDeed } from '../live/parts/rolls.js';
import { leadD20, leadDmg, leadGift, leadMeta } from './lead.js';
import { MATTER } from './matter.js';
import { fxStage } from './stage.js';
import { warmTex } from './tex.js';

/** @typedef {import('./forms.js').Cast} Cast */

/** Каким видом урона заклинание било до «Преобразованного». @param {any} spec @param {any} rules */
const baseOf = (spec, rules) => { const c = spec?.cmd, s = rules?.spells?.get(c?.spell || c?.with), t = s?.dmg?.[0]?.t; return typeof t === 'string' ? t : ''; };

/**
 * @param {{layer: HTMLElement, cube: () => HTMLCanvasElement, tray: () => any, rules: any, hop: (x: number, y: number, k: number) => void, calm: () => boolean, name?: (e: any) => string, active?: () => string[]}} o
 */
export function mountRollFx(o) {
  const S = fxStage(o.layer, o.cube, o.tray);
  S.hop = o.hop;
  /** @type {Cast[]} */
  let casts = [];
  /** Бросок в полёте. @type {any} */
  let roll = null;
  /** Кубики к20 со своим ударом (Поток хаоса, Безрассудная атака). @type {{dice: any[], hit: (x: number, y: number, k: number, d: any, first: boolean) => void}[]} */
  let d20s = [];
  /** Кубики, упавшие только что: разыгрывается только новое. @type {Set<any>} */
  let fresh = new Set();
  /** Что сделать с кубиком, который родился из лежащего. @type {((got: import('./stage.js').Seen[]) => void) | null} */
  let born = null;
  /** Чьё усиление играет: одно на бросок (lead.js). @param {any} e @param {any} spec */
  const lead = (e, spec) => leadD20(e, spec, o.active?.() || []);
  const off = () => o.calm() || /** @type {any} */ (globalThis).APP_ROLL_FX === false;
  /** @template T @param {() => T} f @param {T} bad */
  const safe = (f, bad) => { try { return f(); } catch (err) { console.error(err); S.clear(); casts = []; return bad; } };

  /** Горсть одного удара начинает лететь. @param {any[]} dice @param {{form: string, m: string, p: any}} ln @param {{x: number, y: number}} from @param {any} e @param {number} n @param {number} of */
  function cast(dice, ln, from, e, n, of) {
    /** @type {Cast} */
    const c = { S, dice: dice.map((d) => S.die(d)), m: MATTER[ln.m] ? ln.m : 'blunt', from, pow: (ln.p.pow || 1) * (e.crit ? 1.32 : 1), p: ln.p, n, of, first: null, on: [], each: [] };
    casts.push(c);
    (PART_FORMS[ln.form] || FORMS[ln.form] || FORMS.bolt)(c);
    const M = MATTER[c.m], sk = M.skin;
    if (sk && !ln.p.bare) for (const d of c.dice) dress(d, sk, M.cool || 600);
    return c;
  }
  /** Вещество на кубике: пока летит — горит, после удара остывает, и видны числа. @param {any} d @param {any} sk @param {number} cool */
  function dress(d, sk, cool) {
    const k = sk.k ?? .92, g = sk.g ?? 1, t = S.tray;
    let q = 1;
    S.run((ms, dt) => {
      if (d.hits) q -= (dt * 1000) / cool;
      else if (d.die.state === 'rest' && ms > 200) q -= (dt * 1000) / cool;
      if (q <= 0 || d.die.state === 'out' || d.die.state === 'move') { t?.skin?.(d.die, null); return false; }
      t?.skin?.(d.die, { a: sk.a, b: sk.b, p: sk.p, k: k * Math.min(1, q * 1.5) * Math.min(1, ms / 60), g: g * q * (.9 + .1 * Math.sin(ms * .05)) });
      return undefined;
    });
  }

  return {
    S,
    /** Кадр кубиков нарисован. @param {number} now */
    beat: (now) => S.beat(now),
    clear() { const t = o.tray(); for (const c of casts) for (const d of c.dice) t?.skin?.(d.die, null); casts = []; d20s = []; fresh = new Set(); roll = null; born = null; S.clear(); },
    /** Заранее, пока никто не ждёт: клубы и лучи самых частых веществ. */
    warm() { if (!off()) warmTex(['fire']); },

    /**
     * Бросили. @param {any[]} rolls @param {any[][]} groups кубики по броскам @param {{sx: number, sy: number}} from @param {any} spec что применено к броску @param {any[]} [events] что случилось с героем вместе с броском: по урону видно его вид
     */
    fly(rolls, groups, from, spec, events) {
      if (off()) return;
      safe(() => {
        casts = [];
        d20s = [];
        const at = { x: from.sx, y: Math.min(from.sy, S.cube().clientHeight - 6) };
        // метамагия выбрана первой: рисунок у броска её, остальные усиления только считаются
        const mm = leadMeta(spec, (id) => !!PART_META[id]), own0 = rolls.find((e) => e.kind === 'dmg')?.of;
        const plays = mm ? (/** @type {any} */ e) => e.kind !== 'dmg' || e.of === own0 : leadDmg(rolls, spec, (of) => !!o.rules.acts?.get?.(of)?.a?.next);
        // урон числом, что пришёл вместе с ударом (разбег Налётчика): костей у него нет, рисунок бьёт в лёгший кубик
        const flat = events?.find((/** @type {any} */ x) => x.t === 'roll' && x.kind === 'dmg' && !x.dice?.length && PART_GIFTS[x.of])?.of || '';
        roll = { leads: new Map(), gift: mm ? '' : leadGift(spec, (id) => !!PART_GIFTS[id]) || flat };
        /** @type {Record<string, number>} */
        const seen = {}, all = {};
        for (const e of rolls) all[e.of] = (all[e.of] || 0) + 1;
        rolls.forEach((e, i) => {
          const g = groups[i] || [];
          for (const d of g) { S.die(d); fresh.add(d); }
          const of = (seen[e.of] = (seen[e.of] ?? -1) + 1);
          if (!plays(e)) return; // второе и третье усиление: кости падают обычными кубиками
          // просто кость (щит предков, взмах хвостом) и временные хиты (пушка-защитник) играют, только если рисунок сделан именно для них;
          // лечение и временные хиты одним броском (улучшенный эликсир) рисует лечение
          if (e.kind === 'dmg' || e.kind === 'heal' || e.kind === 'hd' || (BOOK[e.of] && (e.kind === 'die' || (e.kind === 'thp' && all[e.of] === 1)))) { cast(g, lineOf(e, o.rules, o.name?.(e) || '', o.active?.() || []), at, e, all[e.of], of); return; }
          const own = g.map((d) => S.die(d)), l = mm ? {} : lead(e, spec), w = CHANGE.thrown(S, { e, dice: own, way: l.way });
          roll.leads.set(e, l.of);
          const deed = partDeed(S, { e, dice: own, hurt: events?.find((/** @type {any} */ x) => x.t === 'hp.hit')?.type });
          if (w?.hit || deed || mm) d20s.push({ dice: own, hit: (...a) => { w?.hit?.(...a); deed?.(); } });
        });
        if (mm) PART_META[mm]({ S, dice: rolls.flatMap((e, i) => (plays(e) ? (groups[i] || []).map((d) => S.die(d)) : [])), from: at, m: casts[0]?.m || '', was: baseOf(spec, o.rules), to: spec?.cmd?.opts?.to || '' });
      }, undefined);
    },
    /** Лучи: кубики каждого летят рядом, а сами лучи расходятся веером. @param {any[]} rolls @param {number[]} counts сколько кубиков у броска @param {any} spec @returns {{fan?: number[], spots?: number[][]}} */
    fan(rolls, counts, spec) {
      // Поток хаоса: из-под пальца вылетает один кубик, вторым он становится в воздухе
      if (!off() && rolls.length === 1 && rolls[0].dice?.length === 2 && rolls[0].dice[0].d === 20 && lead(rolls[0], spec).way === 'chaos') return { fan: [-.17, .17, ...Array(Math.max(0, counts[0] - 2)).fill(.5)], spots: [[0, 0], [.02, 0], ...Array.from({ length: Math.max(0, counts[0] - 2) }, (_, i) => [2.4, i * 2])] };
      if (off() || rolls.length < 2 || !rolls.every((e) => e.kind === 'dmg' && e.of === rolls[0].of)) return {};
      const n = rolls.length, step = Math.min(.26, .8 / n), mid = (n - 1) / 2;
      return {
        fan: rolls.flatMap((_, i) => Array(counts[i]).fill((i - mid) * step)),
        spots: rolls.flatMap((_, i) => Array.from({ length: counts[i] }, (_x, j) => [(i - mid) * 2.9 + (counts[i] > 1 ? (j % 2 ? 1.02 : -1.02) : 0), (j >> 1) * 2.1 + Math.abs(i - mid) * .5])),
      };
    },
    /** Кубик ударил о лист. @param {number} x @param {number} y @param {number} k @param {any} die */
    hit(x, y, k, die) {
      if (!die || off()) return;
      safe(() => {
        const c = casts.find((v) => v.dice.some((d) => d.die === die));
        if (!c) { const z = d20s.find((v) => v.dice.some((d) => d.die === die)), d = z?.dice.find((v) => v.die === die); if (z && d) z.hit(x, y, Math.max(.7, k * 1.4 + .3), d, !d.hits++); return; }
        const d = /** @type {any} */ (c.dice.find((v) => v.die === die)), v = Math.hypot(d.vx, d.vy) || 1, dir = { x: d.vx / v, y: d.vy / v };
        const first = !d.hits++;
        if (!first && d.hits > 3) return;
        const pow = first ? Math.max(.8, Math.min(1.15, k * 1.5 + .45)) : Math.min(.6, k * .8 + .15);
        // большая горсть бьёт дробно: каждый кубик слабее, вместе столько же
        const share = c.dice.length > 3 ? (3 / c.dice.length) ** .55 : 1;
        if (!c.first) { c.first = { x, y, k: pow, dir, d }; for (const f of c.on) f(c.first); }
        // от горсти железа и камня остаётся три следа, а не десять: иначе лист в клетку
        const mark = first && (c.dice.length < 4 || !/^(slash|pierce|blunt)$/.test(c.m) || c.dice.indexOf(d) % Math.ceil(c.dice.length / 3) === 0);
        for (const f of c.each) f(x, y, pow * share, dir, d, first, mark);
      }, undefined);
    },
    /** Кубики легли, итог на экране. @param {any[]} rolls @param {any[][]} groups @param {string} [why] чем изменили лежащий бросок */
    land(rolls, groups, why = '') {
      if (off()) return;
      const now = fresh;
      fresh = new Set();
      safe(() => FATE.land(S, { rolls, dice: groups.map((g) => g.map((d) => S.die(d))), leads: roll?.leads, fresh: now, why, gifts: PART_GIFTS }), undefined);
      const own = roll?.gift, d = groups[0]?.[Math.max(0, (rolls[0]?.dice || []).findIndex((/** @type {any} */ x) => !x.off))]; roll = null;
      if (own && d) S.when(260, () => PART_GIFTS[own](S, S.die(d)));
    },
    /** Число прибавили без кости, кубики лежат как лежали: свой рисунок умения бьёт в первый кубик изменённого броска. @param {string} why @param {any[]} group @param {any} [opts] что выбрали в деле */
    gift(why, group, opts) { const f = PART_GIFTS[why], d = group.find((x) => x.shape?.id === 'd20') || group[0]; if (f && d && !off()) safe(() => f(S, S.die(d), opts), undefined); },
    /** К лежащему броску добавились кубики. @param {any[]} got */
    more(got) { for (const d of got) { fresh.add(d); if (!off()) S.die(d); } const f = born; born = null; if (f && !off()) safe(() => f(got.map((d) => S.die(d))), undefined); },
    /** Есть ли у умения такой рисунок. @param {string} act */
    grows: (act) => !off() && !!PART_GROW[act],
    /** У этого умения свой переброс лежащего кубика. @param {string} act */
    redoes: (act) => !off() && !!PART_REDO[act],
    /**
     * Новый кубик вылетит из лежащего. Вернёт true, если эффект сам позовёт go в миг, когда тот разорвался.
     * @param {string} why @param {any[]} lying @param {(from?: {x: number, y: number}) => void} go
     */
    grow(why, lying, go) {
      const f = PART_GROW[why];
      if (!f || off()) return false;
      return safe(() => {
        let done = false;
        const once = (/** @type {any} */ d) => { if (!done) { done = true; go(d); } };
        born = f(S, lying.map((d) => S.die(d)), once) || null;
        setTimeout(() => once(undefined), 1500); // что бы ни случилось с эффектом, бросок пойдёт
        return true;
      }, false);
    },
    /**
     * Лежащие кубики перебросят. Вернёт true, если эффект сам позовёт go в миг своего удара.
     * @param {{why: string, old: any[], from: {sx: number, sy: number}, star?: DOMRect | null, m?: string}} r @param {(way?: {a: number, k: number}) => void} go
     */
    redo(r, go) {
      if (off() || !r.old.length) return false;
      return safe(() => {
        let done = false;
        const once = (/** @type {any} */ w) => { if (!done) { done = true; go(w); } };
        const c = o.cube().getBoundingClientRect(), s = r.star;
        CHANGE.redo(S, { why: r.why, m: r.m, dice: r.old.map((d) => S.die(d)), at: { x: r.from.sx, y: Math.min(r.from.sy, c.height - 6) }, star: s ? { x: s.left + s.width / 2 - c.left, y: s.top + s.height / 2 - c.top } : null }, once);
        setTimeout(() => once(undefined), 1500); // что бы ни случилось с эффектом, бросок пойдёт
        return true;
      }, false);
    },
  };
}
