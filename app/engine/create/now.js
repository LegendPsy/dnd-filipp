// ГЕРОЙ СРАЗУ НУЖНОГО УРОВНЯ (2027-01-02). Раньше создание делало героя 1 уровня и заставляло брать остальные по одному:
// числа мастера приложение считало числами 1 уровня, прибавляло к ним расу и уровни, и их правили руками.
//
//   const c = nowCreator(bundle, { quick });   // то же, что creator (create.js), только уровни 2…N спрашивает вместе с первым
//
// ОДИН ЗАХОД. Вопросы собраны по темам, а не по уровням: «заклинания: 8», «хиты», «была ли черта». По уровням ответы
// раскладывает pass(): сама запись героя прежняя (build.lv, по записи на уровень), и проверяет её тот же checkHero.
//  — Заклинание высокого круга нельзя взять раньше, чем он открылся. Если на уровнях, где он открыт, мест уже нет, по книге его
//    берут заменой: на ранний уровень встаёт любое подходящее, на позднем оно меняется на нужное (LevelEntry.swap). Игроку этих
//    замен не показывают (build.now, ui/path.js): он их не делал.
//  — «Числа уже есть» (draft.sum → build.sum): это итог на выбранном уровне, к нему ничего не прибавляется (format/hero.js, inBase).
// 1 уровень — те же вопросы, что и раньше.
// Черновик: { …Draft, g } — g хранит ответы о росте. Проверка: tests/create/now.test.js.

import * as D from '../format/dict.js';
import { creator } from './create.js';
import { tableLeveler } from './levelup.js';
import { STEPS } from './steps.js';
import { prepPlan } from './prep.js';
import { wantsProf } from './useless.js';
import { derive, hdAvg } from '../core/derive.js';
import { apply } from '../core/apply.js';
import { rollDice } from '../core/dice.js';
import { campaignOf } from '../format/allow.js';

/**
 * Ответы о росте. two — классов два (какой второй, ещё не выбрано); mix — второй класс, mixn — сколько у него уровней; subs — подклассы по классам; hp — откуда хиты; rolls — брошенные
 * кости (один раз: смена ответа их не перебрасывает); all — остальное по вопросам: заклинания, умения, черты.
 * @typedef {{two?: boolean, mix?: string, mixn?: number, subs?: Record<string, string>, hp?: {how: 'avg'|'sum'|'roll', v?: any}, rolls?: {k: string, v: number[]}, all?: Record<string, any>}} Grow
 * @typedef {import('./create.js').Draft & {g?: Grow}} NowDraft
 * Вопрос, собранный с нескольких уровней.
 * @typedef {{q: any, n: number, options: Map<string, any>, asi?: number, half?: number, scores?: any[]}} Ask
 * @typedef {{asks: Map<string, Ask>, left: Map<string, string[]>, slots: Record<string, Array<[number, number]>>, stand: Map<string, string[]>, hero: any, entries: any[], all: Record<string, any>}} Pass
 */

/** @param {any} v @returns {any[]} */
const list = (v) => (v === undefined || v === null ? [] : Array.isArray(v) ? v : [v]);
/** Сколько разных черновиков помнить: соседние вопросы и рисование спрашивают одно и то же. */
const KEEP = 60;
/** Самый большой подъём характеристики за один уровень. */
const ASI = 2;

/** @param {NowDraft} d */
const G = (d) => d.g || {};
/** До какого уровня собираем. @param {NowDraft} d */
const aim = (d) => d.lvl ?? 1;
/** Числа уже готовые. @param {NowDraft} d */
const summed = (d) => d.gen === 'manual' && !!d.sum;
/** Сколько уровней у второго класса. @param {NowDraft} d */
const mixOf = (d) => (G(d).mix ? Math.max(1, Math.min(G(d).mixn || 1, aim(d) - 1)) : 0);
/** Классы по уровням: первый класс даёт спасброски и владения, поэтому он всегда начинает. @param {NowDraft} d @returns {string[]} */
const order = (d) => [...Array(aim(d) - mixOf(d)).fill(d.cls), ...Array(mixOf(d)).fill(G(d).mix)];
/** Черновик без того, что на выборы не влияет. @param {NowDraft} d */
const bare = ({ portrait: _p, adv: _a, name: _n, gear: _g, ...x }) => JSON.stringify(x);
/** Какая картинка стоит: сама строка длинная, для памяти ответов хватает длины и знаков по всей длине. @param {NowDraft} d */
const face = ({ portrait: p }) => (p ? p.length + Array.from({ length: 200 }, (_, i) => p[Math.floor((i + 1) * p.length / 200) - 1]).join('') : '');
/** @param {NowDraft} d @returns {NowDraft} */
const plainOf = ({ g: _g, ...d }) => /** @type {any} */ (d);

/** Вопросы, без которых расти ещё рано: от них зависит, что спрашивать дальше. @param {any} q */
const isStart = (q) => !['magic', 'gear', 'name', 'grow'].includes(q.step);
/** Заклинания класса идут одним вопросом на все уровни. @param {any} q */
const spellQ = (q) => !!q.cls && q.step === 'magic' && !!q.from?.spells;

/**
 * @param {any} from набор правил @param {Parameters<typeof creator>[1]} [opt]
 */
export function nowCreator(from, opt = {}) {
  const C0 = creator(from, opt), quick = opt.quick || {};
  /** @type {Map<string, any>} */
  const memo = new Map();
  /** @template T @param {string} k @param {() => T} make @returns {T} */
  const keep = (k, make) => {
    if (memo.has(k)) return memo.get(k);
    if (memo.size > KEEP) memo.clear();
    const v = make();
    memo.set(k, v);
    return v;
  };
  /** Вопросы самого создания (1 уровень). @param {NowDraft} d @returns {any[]} */
  const born = (d) => {
    const { g: _g, portrait: _p, adv: _a, ...x } = d;
    return keep('q' + JSON.stringify(x) + face(d), () => C0.questions(d));
  };
  /** Правила этого черновика и окно уровня по ним. @param {NowDraft} d */
  const at = (d) => {
    const R = C0.rulesOf(d);
    return { R, L: tableLeveler(R) };
  };
  /** Советы класса. @param {any} R @param {string} cls */
  const quickOf = (R, cls) => R.classes.get(cls)?.quick || quick[cls] || {};

  // ——— герой в пробных проходах ———
  /** @param {any} h @param {string} k */
  const withOpt = (h, k) => (D.optOn(h.house, k) ? h : { ...h, house: { ...h.house, opt: { ...h.house?.opt, [k]: true } } });
  /** Второй класс: мастер его разрешил, раз он у героя есть; не хватает 13 — записано отдельным решением. @param {any} L @param {any} h @param {string} c */
  const withClass = (L, h, c) => {
    if (h.build.lv.some((/** @type {any} */ e) => e.cls === c)) return h;
    const t = withOpt(h, 'multi');
    if (L.classes(t).find((/** @type {any} */ o) => o.id === c)?.gm !== 'may') return t;
    return { ...t, build: { ...t.build, gm: [...(t.build.gm || []), { k: 'cls', id: c, v: 1, at: t.build.lv.length }] } };
  };

  /** Разложить ответы по уровням. @param {NowDraft} d @returns {Pass} */
  const sim = (d) => keep('s' + bare(d), () => {
    let x = d, a = pass(x, null);
    // лишнее снимается: стал ниже уровень или сменился класс, и мест теперь меньше
    const cut = Object.fromEntries([...a.asks].filter(([id, k]) => !k.asi && !k.half && list(a.all[id]).length > k.n).map(([id, k]) => [id, list(a.all[id]).slice(0, k.n)]));
    if (Object.keys(cut).length) { x = { ...d, g: { ...G(d), all: { ...a.all, ...cut } } }; a = pass(x, null); }
    return [...a.left.values()].some((l) => l.length) ? pass(x, a) : a;
  });

  /**
   * Один проход по уровням. Где игрок ещё не ответил, встаёт временный ответ, чтобы следующие вопросы были настоящими.
   * @param {NowDraft} d @param {Pass | null} prev прошлый проход: что не поместилось, берём заменой @returns {Pass}
   */
  function pass(d, prev) {
    const { R, L } = at(d), g = G(d), cls = order(d);
    // заклинания, выбранные ещё для 1 уровня (передумал и поднял уровень), тоже в счёт
    const all = { ...Object.fromEntries(born(d).filter((q) => spellQ(q) && d.picks1[q.id] !== undefined).map((q) => [q.id, d.picks1[q.id]])), ...g.all };
    /** @type {Pass} */
    const P = { asks: new Map(), left: new Map(), slots: {}, stand: new Map(), hero: null, entries: [], all };
    const own = new Set(born(d).filter((q) => !spellQ(q)).map((q) => q.id));
    const circle = (/** @type {string} */ id) => R.spells.get(id)?.lvl ?? -1;
    /** Ответы игрока на вопрос, которым ещё не нашлось места: сначала низкие круги, их можно взять раньше. @param {string} id @returns {string[]} */
    const pool = (id) => {
      let l = P.left.get(id);
      if (!l) P.left.set(id, (l = list(all[id]).map((x, i) => ({ x, i })).sort((a, b) => circle(a.x) - circle(b.x) || a.i - b.i).map((y) => y.x)));
      return l;
    };
    /**
     * n ответов на вопрос на этом уровне. @param {any} q0 @param {number} n @param {number} lvl @param {any[]} options @param {() => any[]} far что ещё бывает вне мира героя
     * @returns {string[]}
     */
    const take = (q0, n, lvl, options, far) => {
      // такой же вопрос задаёт и 1 уровень («Компетентность» плута на 1 и 6): это второй вопрос, а не тот же
      const q = own.has(q0.id) ? { ...q0, id: `${q0.id}@up`, title: `${q0.title}: ещё` } : q0;
      const rest = pool(q.id), ok = options.filter((o) => o.ok), can = new Set(ok.map((o) => o.id));
      if (rest.some((x) => !can.has(x) && !options.some((o) => o.id === x))) for (const o of far()) if (o.ok) can.add(o.id);
      let a = P.asks.get(q.id);
      if (!a) P.asks.set(q.id, (a = { q, n: 0, options: new Map() }));
      a.n += n;
      a.q = q;
      (P.slots[q.id] ||= []).push([lvl, n]);
      for (const o of options) { const was = a.options.get(o.id); if (!was || (!was.ok && o.ok)) a.options.set(o.id, o); }
      /** @type {string[]} */
      const out = [];
      for (const x of [...rest]) if (out.length < n && can.has(x)) { out.push(x); rest.splice(rest.indexOf(x), 1); }
      const mine = new Set(list(all[q.id])), held = P.stand.get(q.id) || [];
      for (const o of ok) {
        if (out.length >= n) break;
        if (mine.has(o.id) || out.includes(o.id) || held.includes(o.id)) continue;
        out.push(o.id);
        held.push(o.id);
      }
      P.stand.set(q.id, held);
      return out;
    };

    // 1 уровень: заклинания класса идут общим вопросом
    /** @type {NowDraft} */
    const base = { ...plainOf(d), picks1: { ...d.picks1 } };
    for (const q of born(d).filter(spellQ)) {
      /** @type {NowDraft} */
      const clean = { ...base, picks1: { ...base.picks1 } };
      delete clean.picks1[q.id];
      const v = take(q, q.n, 1, born(clean).find((x) => x.id === q.id)?.options || [], () => C0.outside(clean, q.id));
      base.picks1[q.id] = q.n === 1 ? v[0] : v;
    }
    let hero = C0.heroOf(base);
    // черту вместо прибавки берут с разрешения мастера: раз она у героя есть, он разрешил
    if (!D.optOn(hero.house, 'feats')) hero = withOpt(hero, 'feats');
    for (let lvl = 2; lvl <= cls.length; lvl++) {
      const c = cls[lvl - 1];
      hero = withClass(L, hero, c);
      let e = L.start(hero, c);
      /** Прибавка в готовых числах отвечена сама, но про черту спросить надо. */
      const seen = new Set();
      for (let i = 0; i < 40; i++) {
        const q = L.questions(hero, e).find((x) => x.need && (!x.done || (x.kind === 'asi' && !seen.has(x.id))));
        if (!q) break;
        seen.add(q.id);
        const next = L.answer(hero, e, q.id, stepAnswer(d, L, R, P, hero, e, q, lvl, take));
        if (q.kind !== 'asi' && JSON.stringify(next) === JSON.stringify(e)) break;
        e = next;
      }
      if (prev) e = trade(L, P, prev, hero, e, lvl);
      const { entry } = L.finish(hero, e);
      P.entries.push(entry);
      hero = { ...hero, build: { ...hero.build, lv: [...hero.build.lv, entry] } };
    }
    P.hero = hero;
    return P;
  }

  /** Ответ на один вопрос уровня. @param {NowDraft} d @param {any} L @param {any} R @param {Pass} P @param {any} hero @param {any} e @param {any} q @param {number} lvl @param {(...a: any[]) => string[]} take */
  function stepAnswer(d, L, R, P, hero, e, q, lvl, take) {
    const g = G(d), all = P.all;
    const open = q.options.filter((/** @type {any} */ o) => o.ok);
    if (q.kind === 'hp') return 'avg';
    if (q.kind === 'sub') {
      const v = g.subs?.[e.cls];
      return v && [...q.options, ...L.outside(hero, e, 'sub')].some((/** @type {any} */ o) => o.id === v) ? v : open[0]?.id;
    }
    if (q.kind === 'swap') return { out: q.value?.out, in: open[0]?.id }; // вынужденная замена
    if (q.kind === 'asi') {
      const id = `asi@${lvl}`, a = all[id];
      P.asks.set(id, { q, asi: lvl, n: 1, options: new Map(), scores: q.options });
      if (a && a !== 'inc' && [...(q.feats || []), ...L.outside(hero, e, q.id, 'feats')].some((/** @type {any} */ f) => f.id === a && f.ok !== false)) return { feat: a };
      if (summed(d)) return { ab: {} };
      const ab = all[`ab@${lvl}`];
      if (ab && Object.values(ab).reduce((s, x) => s + x, 0) === ASI && Object.keys(ab).every((x) => open.some((/** @type {any} */ o) => o.id === x))) return { ab };
      const two = open.find((/** @type {any} */ o) => o.v <= q.cap[o.id] - ASI);
      return { ab: two ? { [two.id]: ASI } : Object.fromEntries(open.slice(0, ASI).map((/** @type {any} */ o) => [o.id, 1])) };
    }
    if (q.kind === 'plus') {
      const id = `half@${lvl}`, v = all[id], feat = R.feats.get(q.feat || all[`asi@${lvl}`]);
      // в готовых числах прибавка черты уже есть; спросить надо, только если от неё зависит сама черта («Устойчивый»: чей спасбросок)
      if (!summed(d) || JSON.stringify(feat || {}).includes(`$${feat?.id}`)) P.asks.set(id, { q, half: lvl, n: q.n, options: new Map(q.options.map((/** @type {any} */ o) => [o.id, o])) });
      const keys = Object.keys(v || {});
      return keys.length === q.n && keys.every((a) => open.some((/** @type {any} */ o) => o.id === a)) ? v : Object.fromEntries(open.slice(0, q.n).map((/** @type {any} */ o) => [o.id, 1]));
    }
    const v = take(q, q.n, lvl, q.options, () => L.outside(hero, e, q.id));
    return q.n === 1 ? v[0] : v;
  }

  /** Высокие круги, которым не хватило места на поздних уровнях, встают заменой временных ответов ранних. @param {any} L @param {Pass} P @param {Pass} prev @param {any} hero @param {any} e0 @param {number} lvl */
  function trade(L, P, prev, hero, e0, lvl) {
    let e = e0;
    for (const q of L.questions(hero, e).filter((/** @type {any} */ x) => x.kind === 'swap' && !x.need)) {
      const id = q.id.slice(5), rest = P.left.get(id) || [], held = P.stand.get(id) || [];
      const later = (prev.slots[id] || []).filter(([l]) => l > lvl).reduce((s, [, n]) => s + n, 0);
      if (rest.length <= later) continue;
      const out = held.find((x) => (q.from || []).some((/** @type {any} */ o) => o.id === x));
      if (!out) continue;
      const t = L.answer(hero, e, q.id, { out });
      const may = new Set([...(L.questions(hero, t).find((/** @type {any} */ x) => x.id === q.id)?.options || []), ...L.outside(hero, t, q.id)].filter((o) => o.ok).map((o) => o.id));
      const into = rest.find((x) => may.has(x));
      if (!into) continue;
      e = L.answer(hero, e, q.id, { out, in: into });
      rest.splice(rest.indexOf(into), 1);
      held.splice(held.indexOf(out), 1);
    }
    return e;
  }

  // ——— хиты ———
  /** Среднее по книге и границы кости. @param {NowDraft} d @returns {{avg: number, lo: number, hi: number, only: boolean}} */
  const hpOf = (d) => keep('h' + bare(d), () => {
    const { R } = at(d), s = sim(d), avg = derive(s.hero, R).hp.max;
    let lo = avg, hi = avg;
    for (const e of s.entries) {
      const hd = R.classes.get(e.cls).hd;
      lo -= hdAvg(hd) - 1;
      hi += hd - hdAvg(hd);
    }
    return { avg, lo: Math.max(aim(d), lo), hi, only: !!d.house?.rules?.hp_avg };
  });
  /** Брошенные кости подходят этим классам. @param {NowDraft} d */
  const rolled = (d) => (G(d).rolls?.k === order(d).slice(1).join() ? /** @type {number[]} */ (G(d).rolls?.v) : null);
  /** Откуда хиты на самом деле: мастер велел средние — других нет. @param {NowDraft} d @returns {{how: 'avg'|'sum'|'roll', v?: any}} */
  const hpHow = (d) => {
    const h = G(d).hp;
    if (!h || d.house?.rules?.hp_avg || (h.how === 'roll' && !rolled(d))) return { how: 'avg' };
    return h.how === 'roll' ? { how: 'roll', v: rolled(d) } : h;
  };
  /** @param {NowDraft} d */
  const hpTotal = (d) => {
    const h = hpHow(d), x = hpOf(d), { R } = at(d), cls = order(d);
    return h.how === 'sum' ? h.v : h.how === 'roll' ? x.avg + h.v.reduce((/** @type {number} */ s, /** @type {number} */ v, /** @type {number} */ i) => s + v - hdAvg(R.classes.get(cls[i + 1]).hd), 0) : x.avg;
  };

  // ——— вопросы ———
  /** @param {any} q @returns {any} */
  const mark = (q) => ({ options: [], rec: null, need: true, n: 1, title: '', ...q, ...(q.done || q.todo ? {} : { todo: 'Выберите ответ.' }) });

  /** Подклассы: берут сразу, хотя по книге они приходят со 2 или 3 уровня. @param {NowDraft} d @param {string} c @returns {{hero: any, e: any, L: any}} */
  const subAt = (d, c) => {
    const { R, L } = at(d), k = R.classes.get(c).sub.at;
    const lv = [...(c === d.cls ? [] : [d.cls]), ...Array(k - 1).fill(c)].map((x, i) => ({ cls: x, hp: i ? 'avg' : 'max', picks: {} }));
    const h = C0.heroOf(plainOf(d)), hero = withClass(L, { ...h, build: { ...h.build, lv } }, c);
    return { hero, e: L.start(hero, c), L };
  };

  /** @param {NowDraft} d @returns {any[]} */
  const questions = (d) => (aim(d) < 2 || !d.cls ? born(d) : keep('n' + bare(d) + (d.name || '') + face(d) + JSON.stringify(d.gear), () => asked(d)));
  /** @param {NowDraft} d @returns {any[]} */
  function asked(d) {
    const N = aim(d), base = born(d), { R } = at(d), g = G(d), cls = order(d), two = [...new Set(cls)];
    const qs = base.filter((q) => !spellQ(q) && !q.id.startsWith('prep:')).map((q) => (q.kind === 'sub' ? { ...q, lvl: N - mixOf(d) } : q));
    const spot = (/** @type {string} */ id) => qs.findIndex((q) => q.id === id);
    qs.splice(spot('class') + 1, 0, mark({
      id: 'mix', step: 'class', kind: 'mix', ask: N < 5 ? `Из чего эти ${N} уровня?` : `Из чего эти ${N} уровней?`, value: g.mix || (g.two ? 'two' : 'one'), count: mixOf(d), done: !!g.mix || !g.two, todo: g.mix || !g.two ? undefined : 'Выберите второй класс.',
      options: (base.find((q) => q.id === 'class')?.options || []).filter((/** @type {any} */ o) => o.id !== d.cls),
    }));
    const subs = two.filter((c) => { const a = R.classes.get(c).sub.at; return cls.filter((x) => x === c).length >= a && !(c === d.cls && a === 1); });
    const where = spot(base.find((q) => q.step === 'race' || q.step === 'past')?.id);
    qs.splice(where < 0 ? qs.length : where, 0, ...subs.map((c) => {
      const s = subAt(d, c), v = g.subs?.[c], options = s.L.questions(s.hero, s.e).find((/** @type {any} */ q) => q.kind === 'sub')?.options || [];
      return mark({ id: `sub@${c}`, cls: c, step: 'source', kind: 'sub', lvl: cls.filter((x) => x === c).length, title: R.classes.get(c).sub.n, value: v, done: !!v, options });
    }));
    if (qs.some((q) => isStart(q) && q.need && !q.done)) return qs;

    const S = sim(d), all = S.all;
    /** @type {any[]} */
    const grow = [];
    /** @type {any[]} */
    const magic = [];
    const hp = hpOf(d), how = hpHow(d), inHp = how.how !== 'sum' || (how.v >= hp.lo && how.v <= hp.hi);
    grow.push(mark({ id: 'hp@', step: 'grow', kind: 'hp-all', ask: 'Сколько у вас хитов?', value: how, hp, rolls: how.how === 'roll' ? how.v : null, total: hpTotal(d), done: inHp, todo: inHp ? undefined : `Впишите от ${hp.lo} до ${hp.hi}.` }));
    for (const [id, a] of S.asks) {
      if (a.asi) { grow.push(...asiQs(d, S, a)); continue; }
      if (a.half) {
        const v = all[id], keys = Object.keys(v || {});
        grow.push(mark({ id, step: 'grow', kind: 'plus', title: a.q.title || 'Черта', ask: 'Какую характеристику подняла черта?', n: a.n, value: v, done: keys.length === a.n && keys.every((x) => a.options.get(x)?.ok), options: a.q.options }));
        continue;
      }
      const from = a.q.from || a.q.data?.from, c = a.q.cls || a.q.data?.cls, sp = !!from?.spells;
      // не на месте: заклинание выучить раньше нельзя (скажем), остальное с этим героем больше не сходится (спросим снова)
      const miss = S.left.get(id) || [], far = miss.filter((x) => sp && a.options.get(x)?.ok);
      const have = list(all[id]).slice(0, a.n).filter((x) => !miss.includes(x) || far.includes(x));
      const options = [...a.options.values()].map((o) => (have.includes(o.id) ? { ...o, ok: true, why: undefined } : o));
      if (sp) options.sort((x, y) => (x.lvl ?? 0) - (y.lvl ?? 0) || x.n.localeCompare(y.n, 'ru'));
      const low = Math.min(...far.map((x) => R.spells.get(x)?.lvl ?? 0));
      const no = have.length === a.n && far.length ? `По книге к ${N} уровню столько заклинаний ${low} круга и выше не выучить. Замените ${far.length === 1 ? 'одно' : far.length} на круг ниже.` : '';
      const w = quickOf(R, c);
      (sp ? magic : grow).push(mark({
        id, cls: c, step: sp ? 'magic' : 'grow', kind: 'pick', from, n: a.n, options,
        title: a.q.title + (two.length > 1 && c ? `, ${R.classes.get(c).n.toLowerCase()}` : ''),
        value: a.n === 1 ? have[0] : have, rec: sp ? [...(w.cantrips || []), ...(w.spells || []), ...(w.more || [])] : null,
        done: have.length === a.n && !no, todo: no || left(a.n - have.length),
      }));
    }
    // сначала чем владеете, потом что из этого удвоено
    const late = (/** @type {any} */ q) => (wantsProf(q.from) ? 1 : 0);
    grow.sort((a, b) => late(a) - late(b));
    if (magic.every((q) => q.done)) {
      for (const p of prepPlan(S.hero, R)) {
        const n = Math.min(p.max, p.options.length), can = new Set([...p.options, ...p.outside].map((o) => o.id));
        const v = list(all[`prep:${p.cls}`]).filter((x) => can.has(x)).slice(0, n);
        if (n > 0) magic.push(mark({
          id: `prep:${p.cls}`, cls: p.cls, step: 'magic', kind: 'pick', title: `Заклинания на первый день${two.length > 1 ? `, ${p.n.toLowerCase()}` : ''}`, n, value: v,
          options: p.options.map((o) => ({ id: o.id, n: o.n, lvl: o.lvl, ok: true })), far: p.outside.map((o) => ({ id: o.id, n: o.n, lvl: o.lvl, ok: true })), rec: quickOf(R, p.cls).prep || null, done: v.length === n, todo: left(n - v.length),
        }));
      }
    }
    const g0 = qs.findIndex((q) => q.step === 'magic' || q.step === 'gear'), rest = qs.splice(g0), cut = rest.findIndex((q) => q.step !== 'magic');
    return [...qs, ...grow, ...rest.slice(0, cut), ...magic, ...rest.slice(cut)];
  }
  /** @param {number} n */
  const left = (n) => (n <= 0 ? undefined : n === 1 ? 'Выберите ещё одно.' : `Выберите ещё ${n}.`);

  /** Прибавка или черта на своём уровне. @param {NowDraft} d @param {Pass} S @param {Ask} a */
  function asiQs(d, S, a) {
    const own = summed(d), id = `asi@${a.asi}`, title = `${a.asi} уровень`, all = S.all;
    const v0 = all[id], feat = v0 && v0 !== 'inc' && S.entries[/** @type {number} */ (a.asi) - 2]?.picks?.[a.q.id]?.feat === v0;
    const v = v0 === 'inc' || feat ? v0 : own ? 'inc' : undefined;
    const out = [mark({
      id, step: 'grow', kind: 'pick', from: { feats: 'any' }, title, ask: own ? 'Брали ли вы черту?' : 'Прибавка или черта?', value: v, done: !!v, inc: own ? 'in' : 'ask',
    })];
    // черт десятки, и каждую примеряют к герою: список считается, только когда вопрос открыли
    Object.defineProperty(out[0], 'options', { enumerable: true, get: () => [{ id: 'inc', n: own ? 'Черты нет' : 'Прибавка к числам', ok: true }, ...(a.q.feats || [])] });
    if (v === 'inc' && !own) {
      const ab = all[`ab@${a.asi}`], got = Object.entries(ab || {}), sum = got.reduce((s, [, x]) => s + x, 0);
      const ok = sum === ASI && got.every(([x]) => a.scores?.find((o) => o.id === x)?.ok);
      out.push(mark({ id: `ab@${a.asi}`, step: 'grow', kind: 'plus', two: true, flex: true, title, ask: 'Что вы подняли?', n: ASI, value: ok || sum < ASI ? ab : undefined, done: ok, todo: ok ? undefined : 'Раздайте +2.', options: (a.scores || []).map((o) => ({ id: o.id, n: o.n, ok: o.ok, why: o.why })) }));
    }
    return out;
  }

  /** Чего мир героя не предлагает, но взять можно (как outside в create.js). @param {NowDraft} d @param {string} id @returns {any[]} */
  const outside = (d, id) => {
    const q = aim(d) > 1 && d.cls ? questions(d).find((x) => x.id === id) : null;
    if (!q || (born(d).some((x) => x.id === id) && !spellQ(q) && !id.startsWith('prep:'))) return C0.outside(d, id);
    if (!campaignOf(at(d).R, d.camp)) return [];
    if (q.far) return q.far;
    const own = new Set(q.options.map((/** @type {any} */ o) => o.id));
    return (questions({ ...d, camp: 'any' }).find((x) => x.id === id)?.options || []).filter((/** @type {any} */ o) => !own.has(o.id));
  };

  // ——— ответы ———
  /** @param {NowDraft} d @param {string} id @param {any} v @param {0|1} [by] @returns {NowDraft} */
  function answer(d, id, v, by) {
    const g = { ...G(d) };
    /** @param {Grow} x @returns {NowDraft} */
    const grown = (x) => ({ ...d, g: x });
    if (id === 'mix') {
      if (!v || v === 'one') { delete g.two; delete g.mix; delete g.mixn; return grown(g); }
      return grown(v === 'two' ? { ...g, two: true } : { ...g, two: true, mix: v });
    }
    if (id === 'mixn') return grown({ ...g, mixn: v });
    if (id.startsWith('sub@')) return grown({ ...g, subs: { ...g.subs, [id.slice(4)]: v || '' } });
    if (id === 'hp@') {
      if (v.how !== 'roll') return grown({ ...g, hp: v });
      const { R } = at(d), cl = order(d).slice(1), rolls = rolled(d) ? g.rolls : { k: cl.join(), v: cl.map((c) => rollDice(1, R.classes.get(c).hd)[0]) };
      return grown({ ...g, rolls, hp: { how: 'roll' } });
    }
    const q = aim(d) > 1 && d.cls ? questions(d).find((x) => x.id === id) : null;
    if (q && (/^(asi|ab|half|prep)[@:]/.test(id) || !born(d).some((x) => x.id === id && !spellQ(x)))) {
      const all = { ...g.all };
      if (v === undefined || v === null) v = [];
      all[id] = v;
      return grown({ ...g, all });
    }
    /** @type {NowDraft} */
    const next = C0.answer(plainOf(d), id, v, by);
    // другой класс — другой рост; от остального он не зависит, а что перестало сходиться, спросят снова
    return d.g && next.cls === d.cls && g.mix !== next.cls ? { ...next, g: d.g } : next;
  }
  /** Совет ставится сам, когда игрок впервые пришёл к вопросу; за рост приложение не решает. @param {NowDraft} d @param {string} id @returns {NowDraft} */
  const advise = (d, id) => {
    const q = born(d).find((x) => x.id === id);
    if (!q || (aim(d) > 1 && (spellQ(q) || id.startsWith('prep:')))) return d;
    const p = plainOf(d), x = C0.advise(p, id);
    return x === p ? d : d.g ? { ...x, g: d.g } : x;
  };
  /** @param {NowDraft} d @param {'scores'|'gold'} [what] @param {any} [src] @returns {NowDraft} */
  const roll = (d, what, src) => C0.roll(d, what, src);
  /** @param {NowDraft} d @param {any} cmd @returns {NowDraft} */
  const table = (d, cmd) => { const x = C0.table(plainOf(d), cmd); return d.g ? { ...x, g: d.g } : x; };

  /** @param {NowDraft} d @returns {ReturnType<typeof C0.status>} */
  const status = (d) => {
    if (aim(d) < 2 || !d.cls) return C0.status(d);
    const qs = questions(d), was = C0.status(d);
    const steps = STEPS.map((s) => {
      const mine = qs.filter((q) => q.step === s.id), todo = mine.filter((q) => q.need && !q.done);
      const skip = !mine.length && !!was.steps.find((x) => x.id === s.id)?.skip && s.id !== 'grow';
      return { id: s.id, n: s.n, q: s.q, skip, done: skip || (mine.length > 0 && !todo.length), left: todo.map((q) => q.id) };
    });
    const next = qs.find((q) => q.need && !q.done) || null;
    return { steps, next, ready: !next };
  };

  /** Готовая запись героя на выбранном уровне. @param {NowDraft} d @returns {{hero: any, problems: string[]}} */
  const finish = (d) => {
    if (aim(d) < 2) return C0.finish(d);
    const todo = questions(d).filter((q) => q.need && !q.done);
    if (todo.length) return { hero: null, problems: todo.map((q) => `${q.title || q.ask || q.id}: ${q.todo || 'выберите ответ'}`) };
    return keep('f' + bare(d) + d.name + face(d) + JSON.stringify(d.gear), () => built(d));
  };
  /** @param {NowDraft} d @returns {{hero: any, problems: string[]}} */
  function built(d) {
    const { R, L } = at(d), S = sim(d), cls = order(d);
    /** @type {NowDraft} */
    let b = { ...plainOf(d), picks1: S.hero.build.lv[0].picks || {} };
    // заклинания на первый день выбраны под нынешний уровень: первому уровню хватит любых
    for (const q of C0.questions(b)) if (q.id.startsWith('prep:') && !q.done) b = C0.answer(b, q.id, q.options.slice(0, q.n).map((o) => o.id));
    const f = C0.finish(b);
    if (!f.hero || f.problems.length) return f;
    let hero = f.hero;
    if (S.entries.some((e) => Object.values(e.picks || {}).some((/** @type {any} */ v) => v?.feat)) && !D.optOn(hero.house, 'feats')) hero = withOpt(hero, 'feats');
    const h = hpHow(d);
    let diff = h.how === 'sum' ? h.v - hpOf(d).avg : 0;
    for (const [i, e0] of S.entries.entries()) {
      const hd = R.classes.get(e0.cls).hd, mid = hdAvg(hd), entry = { ...e0 };
      if (h.how === 'roll') entry.hp = h.v[i];
      else if (diff) { const v = Math.max(1, Math.min(hd, mid + diff)); diff -= v - mid; if (v !== mid) entry.hp = v; }
      hero = withClass(L, hero, cls[i + 1]);
      const r = apply(hero, { t: 'level.up', entry }, R);
      if (r.no) return { hero: null, problems: [`${i + 2} уровень: ${r.no.n || ''}`] };
      hero = r.hero;
    }
    const { back: _b, grow: _g, ...prefs } = hero.prefs || {}, { prefs: _was, ...clean } = hero;
    hero = Object.keys(prefs).length ? { ...clean, prefs } : clean;
    hero = { ...hero, build: { ...hero.build, now: aim(d) } };
    const prep = Object.fromEntries(prepPlan(hero, R).map((p) => [p.cls, list(S.all[`prep:${p.cls}`])]).filter(([, v]) => v.length));
    // пока первый день не начался, готовое можно сменить, как после долгого отдыха
    const day = Object.keys(prep).length ? { prep, prepOpen: true } : {};
    return { hero: { ...hero, state: { ...hero.state, hp: { cur: derive(hero, R).hp.max, temp: 0 }, ...day } }, problems: [] };
  }

  /** Что мешает создать героя. @param {NowDraft} d @returns {any[]} */
  const stops = (d) => {
    if (aim(d) < 2) return C0.stops(d);
    const todo = questions(d).filter((q) => q.need && !q.done);
    if (todo.length) return todo;
    return finish(d).problems.length ? questions(d).filter((q) => q.id === (G(d).mix ? 'mix' : 'class')) : [];
  };
  /** О чём сказать до создания: чего по книге не хватает, а приложение запишет решением мастера. @param {NowDraft} d @returns {string[]} */
  const notes = (d) => {
    if (!G(d).mix || aim(d) < 2 || questions(d).some((q) => isStart(q) && q.need && !q.done)) return [];
    const { R, L } = at(d), c = /** @type {string} */ (G(d).mix), n = aim(d) - mixOf(d), h = sim(d).hero;
    const first = { ...h, build: { ...h.build, lv: h.build.lv.slice(0, n), gm: undefined } };
    const o = L.classes(first).find((/** @type {any} */ x) => x.id === c);
    return o?.gm === 'may' ? [`${R.classes.get(c).n} вторым классом. ${(o.why || '').replace(/^Нужно:/, 'По книге нужно:')} Запишем, что мастер разрешил.`] : [];
  };
  /** @param {NowDraft} d @param {{full?: boolean}} [o] @returns {any} */
  const preview = (d, o = {}) => {
    if (aim(d) < 2 || !d.cls) return C0.preview(d, o);
    try {
      if (o.full) {
        const f = finish(d);
        if (f.hero) return derive(f.hero, at(d).R);
      }
      if (questions(d).some((q) => q.step === 'grow')) return derive(sim(d).hero, at(d).R);
    } catch { /* черновик неполный: покажем то, что уже известно */ }
    return C0.preview(d);
  };
  return { ...C0, questions, outside, answer, advise, roll, table, status, finish, stops, notes, preview, order };
}

/**
 * Черновик, начатый до 2027-01-02: уровни выше первого там уже брали по одному (up.hero). Выборы переходят в ответы, заново их не спрашивают.
 * @param {NowDraft} d @param {any} up @returns {NowDraft}
 */
export function fromUp(d, up) {
  const lv = up?.hero?.build?.lv || [];
  if (d.g || lv.length < 2 || lv[0]?.cls !== d.cls) return d;
  const other = lv.filter((/** @type {any} */ e) => e.cls !== d.cls), mix = other[0]?.cls;
  /** @type {Grow} */
  const g = { subs: {}, all: {} }, all = /** @type {Record<string, any>} */ (g.all);
  if (mix) { g.two = true; g.mix = mix; g.mixn = other.filter((/** @type {any} */ e) => e.cls === mix).length; }
  // ответы первого уровня лежат в самом черновике (picks1): сюда только те, что продолжаются на следующих
  for (const [id, v] of Object.entries(lv[0].picks || {})) if (lv.some((/** @type {any} */ e, /** @type {number} */ i) => i && (e.picks?.[id] !== undefined || (e.swap || []).some((/** @type {any} */ s) => s.c === id)))) all[id] = list(v);
  lv.forEach((/** @type {any} */ e, /** @type {number} */ i) => {
    if (!i) return;
    if (e.sub) /** @type {any} */ (g.subs)[e.cls] = e.sub;
    for (const s of e.swap || []) if (all[s.c]) all[s.c] = list(all[s.c]).map((x) => (x === s.out ? s.in : x));
    for (const [id, v] of Object.entries(e.picks || {})) {
      const x = /** @type {any} */ (v);
      if (x?.feat || x?.ab) {
        all[`asi@${i + 1}`] = x.feat || 'inc';
        if (x.ab) all[`${x.feat ? 'half' : 'ab'}@${i + 1}`] = x.ab;
      } else all[id] = [...list(all[id]), ...list(x)];
    }
  });
  return { ...d, g };
}
