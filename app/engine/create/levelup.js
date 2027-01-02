// ПОВЫШЕНИЕ УРОВНЯ: черновик нового уровня, вопросы, ответы, запись уровня и честный список «что даст уровень».
// Без DOM и без случайности внутри: кость хитов бросает ядро (level.roll), сюда приходит выпавшее.
// Что выбирать, говорит формат (walkHero → plan), годится ли запись — checkHero. Правила здесь не дублируются:
// вариант, который формат отвергает, не показывается; вариант, который у героя уже есть, стоит со словами почему.
//
//   const L = leveler(rules);
//   L.classes(hero)                 → какие классы можно взять (свой и, если мастер разрешил, второй)
//   let d = L.start(hero, 'sorcerer')
//   L.questions(hero, d)            → хиты, подкласс, выборы уровня, увеличение характеристик, замены (по желанию)
//   d = L.answer(hero, d, 'hp', 'avg')   (или 'roll' — выпавшее, или число — бросили за столом)
//   L.diff(hero, d)                 → что изменится в листе (grown.js): всё, что посчитало ядро, а не список наугад
//   L.effect(hero, d, id, v)        → что изменит один ответ: «Харизма +2: атака заклинанием +7 → +8»
//   L.finish(hero, d)               → { entry, problems } — запись для команды ядра level.up {entry}
//   L.offer(hero, d)                → что ещё можно было бы сменить, если мастер разрешит замены (house.opt.swaps)
//   L.past(hero, n)                 → замены на уже взятом уровне n: { hero, start, questions, finish } — для level.swap
//
// СКОРОСТЬ. Варианты вопроса считаются, только когда их спросили (options — ленивое поле), и помнятся для той же пары
// «герой, черновик»: экран спрашивает одно и то же по нескольку раз на нажатие, а у барда 18 уровня сотни заклинаний.

import * as D from '../format/dict.js';
import { makeRules } from '../format/check.js';
import { gmNow } from '../format/gm.js';
import { withPicks } from '../core/table.js';
import { walkHero, checkHero, slotTop, sharedSwap, grpFits, ownLists, asiFrom, plusFits } from '../format/hero.js';
import { derive, hdAvg } from '../core/derive.js';
import { grownRoll } from '../core/things.js';
import { cryptoSource } from '../core/dice.js';
import { enough, EVEN, featsOn, mayTake, offered, onList, tableOf, campaignOf } from '../format/allow.js';
import { beings } from '../format/kin.js';
import { grown } from './grown.js';
import { uselessOf, wantsProf } from './useless.js';

/** Отчёт пробного прохода формата: ошибки нужны, только чтобы понять, годится ли вариант. */
class Sink {
  constructor() {
    /** @type {string[]} */
    this.errs = [];
  }
  /** @param {string} p @param {string} m */
  add(p, m) {
    this.errs.push(`${p}: ${m}`);
  }
  /** Что у взятого терпят (требование черты другого года), новому не прощают. @param {string} p @param {string} m */
  soft(p, m) {
    this.add(p, m);
  }
}

/**
 * Вариант: ok — можно взять; why — почему нельзя (или что сейчас); lvl — круг заклинания; v — число сейчас;
 * lack — то же «почему» двумя словами, на плитку («Мудрость 13, у вас 10»); gm — характеристик не хватает, но мастер
 * может разрешить класс и так ('may') или уже разрешил ('gave', решение cls в build.gm).
 * @typedef {{id: string, n: string, ok: boolean, why?: string, lack?: string, gm?: 'may'|'gave', lvl?: number, v?: number}} Option
 * Чего не хватает до требования: характеристика словами, сколько нужно, сколько есть (у «Сила или Ловкость» — обе).
 * @typedef {{n: string, v: number, has: number[]}} Lack
 * Вопрос. src — умение, которое задаёт этот вопрос (его имя и описание экран ставит под заголовок); bad — прежний ответ
 * больше не подходит (сменили другой ответ, от которого он зависел); feat — чья прибавка (plus); about — почему спрашивают, если умения нет; auto — вариант один, ответ уже стоит, спрашивать не о чем.
 * @typedef {{
 *   id: string, kind: 'hp'|'sub'|'pick'|'asi'|'plus'|'swap', title: string, n: number,
 *   options: Option[], value: any, rec: any, need: boolean, done: boolean, todo?: string,
 *   from?: Option[], feats?: Option[], cap?: Record<string, number>, die?: number, roll?: number|null,
 *   instead?: string, about?: string, ofBook?: number[], src?: {id: string, n: string, owner: any}, bad?: string, auto?: boolean, data?: any, feat?: string, flex?: boolean, boon?: boolean, counted?: boolean
 * }} Question
 * Черновик. hp: 'avg' — среднее, число — выпавшее (roll) или брошенное за столом (own).
 * @typedef {{
 *   v: 1, cls: string, hp: 'avg'|number|null, roll: number|null, own?: boolean, sub: string|null,
 *   picks: Record<string, any>, swap: Record<string, {out: string, in: string}>, born?: true
 * }} LevelDraft born — это не уровень, а ответы создания (build.picks): о них спрашивают, когда стол сменил правила (late)
 */

/** @param {any} v */
const asList = (v) => (v === undefined || v === null ? [] : Array.isArray(v) ? v : [v]);
/** id черты из ответа: 'lucky' или {feat:'observant', ab:{…}}. @param {any} v */
const featOf = (v) => (typeof v === 'string' ? v : v && typeof v === 'object' && !Array.isArray(v) ? v.feat : undefined);
/** Сколько черновиков одного героя помнить. */
const KEEP = 80;

/** @param {any} rules собранные правила (makeRules) или сам набор */
export function leveler(rules) {
  const R = rules?.classes instanceof Map ? rules : makeRules(rules);

  /** Посчитанное: герой → (что и для какого черновика → ответ). Записи героя не меняются на месте: новый шаг — новый герой. @type {WeakMap<object, Map<string, any>>} */
  const memo = new WeakMap();
  /** @template T @param {any} hero @param {string} key @param {() => T} make @returns {T} */
  const keep = (hero, key, make) => {
    let m = memo.get(hero);
    if (!m) memo.set(hero, (m = new Map()));
    if (m.has(key)) return m.get(key);
    if (m.size > KEEP) m.clear();
    const v = make();
    m.set(key, v);
    return v;
  };

  /** Запись включена: книга, необязательное правило, мир героя (hero.camp). @param {any} hero @param {any} rec @param {boolean} [even] и то, чего стол не берёт */
  const allowed = (hero, rec, even) => mayTake(hero, R, rec, { even });
  /** Тот же герой без мира: мир прячет, но не запрещает. @param {any} hero */
  const anywhere = (hero) => (hero.camp ? keep(hero, 'anywhere', () => ({ ...hero, camp: undefined })) : hero);
  /** Подклассы на выбор: на этот вопрос отвечают обязательно, пустым стол его не оставит. @param {any} hero @param {string} cls @returns {any[]} */
  const subsOf = (hero, cls) => enough((even) => [...R.subclasses.values()].filter((s) => s.cls === cls && allowed(hero, s, even)));
  /** Запись ответа, о которой решает стол. @param {any} f from выбора @param {any} id @returns {any} */
  const recOf = (f, id) => (f?.opts ? f.opts.find((/** @type {any} */ o) => o.id === id)
    : (f?.feats ? R.feats : f?.spells ? R.spells : f?.grp ? R.options : f?.tools ? R.items : undefined)?.get(id));
  /** @param {any} hero @param {string} o */
  const opt = (hero, o) => D.optOn(hero.house, o);

  /** Запись уровня из черновика (хиты, если не выбраны, — средние: план от них не зависит). @param {LevelDraft} dr */
  const entryOf = (dr) => {
    /** @type {any} */
    const e = { cls: dr.cls, hp: dr.hp ?? 'avg' };
    if (dr.sub) e.sub = dr.sub;
    const picks = Object.fromEntries(Object.entries(dr.picks).filter(([, v]) => v !== undefined && v !== null));
    if (Object.keys(picks).length) e.picks = picks;
    // порядок важен: сначала то, от чего зависят другие (дар договора, заговор), потом воззвания, последними — вынужденные
    const swap = Object.entries(dr.swap).filter(([, s]) => s?.out && s?.in).sort(([a], [b]) => swapRank(a) - swapRank(b)).map(([c, s]) => ({ c: c.split('@')[0], out: s.out, in: s.in }));
    if (swap.length) e.swap = swap;
    return e;
  };
  /** Очередь замены: вынужденная (`выбор@что уходит`) — после той, что её вызвала. @param {string} c */
  const swapRank = (c) => (c.includes('@') ? 2 : R.choices.get(c)?.c.from?.grp === 'invocation' ? 1 : 0);
  /** Герой с новым уровнем. @param {any} hero @param {LevelDraft} dr */
  const withLevel = (hero, dr) => ({ ...hero, build: dr.born ? { ...hero.build, picks: entryOf(dr).picks || {} } : { ...hero.build, lv: [...hero.build.lv, entryOf(dr)] } });

  /** Проход формата по герою с новым уровнем. @param {any} hero @param {LevelDraft} dr */
  const walk = (hero, dr) => {
    const sink = new Sink();
    const w = walkHero(withLevel(hero, dr), R, sink);
    return { w, errs: sink.errs, path: dr.born ? 'build' : `build.lv[${hero.build.lv.length}]` };
  };
  /** Герой до нового уровня: проход формата. @param {any} hero */
  const was = (hero) => keep(hero, 'was', () => walkHero(hero, R, new Sink()));

  /** Уровень этого класса после повышения. @param {any} hero @param {string} cls */
  const nextK = (hero, cls) => hero.build.lv.filter((/** @type {any} */ e) => e.cls === cls).length + 1;

  /** Подкласс класса: уже выбранный раньше или в черновике. @param {any} hero @param {LevelDraft} dr @param {string} [cls] */
  const subOf = (hero, dr, cls = dr.cls) => (cls === dr.cls && dr.sub) || hero.build.lv.find((/** @type {any} */ e) => e.cls === cls && e.sub)?.sub || null;

  // ——— листы ———
  /** Лист до уровня. @param {any} hero */
  const before = (hero) => keep(hero, 'sheet', () => derive(hero, R));
  /** Лист с новым уровнем; ответов ещё не хватает — считается по тем, что есть. @param {any} hero @param {LevelDraft} dr */
  const after = (hero, dr) => keep(hero, 'after' + JSON.stringify(entryOf(dr)), () => {
    try {
      return derive(withLevel(hero, dr), R);
    } catch {
      return null;
    }
  });
  /** Черновик без одного ответа. @param {LevelDraft} dr @param {string} id @returns {LevelDraft} */
  const without = (dr, id) => {
    const t = { ...dr, picks: { ...dr.picks }, swap: { ...dr.swap } };
    if (id === 'hp') t.hp = 'avg';
    else if (id === 'sub') t.sub = null;
    else if (id.startsWith('swap:')) delete t.swap[id.slice(5)];
    else delete t.picks[id.replace(/^plus:/, '')];
    return t;
  };

  // ——— классы ———
  /**
   * Чего характеристикам не хватает до требования класса (PHB, гл. 6, «Требования»): по строке на характеристику;
   * «Сила или Ловкость 13» воина — одна строка. @param {Record<string, number>} scores @param {any} need @returns {Lack[]}
   */
  const lackOf = (scores, need) => {
    /** @type {Lack[]} */
    const out = [];
    const name = (/** @type {string} */ a) => D.ABILITY_NAMES[/** @type {keyof typeof D.ABILITY_NAMES} */ (a)];
    for (const [ab, v] of Object.entries(need?.score || {})) if (scores[ab] < v) out.push({ n: name(ab), v, has: [scores[ab]] });
    const any = /** @type {Record<string, number>[]} */ (need?.any || []);
    if (any.length && !any.some((x) => Object.entries(x).every(([ab, v]) => scores[ab] >= v))) {
      const abs = [...new Set(any.flatMap((x) => Object.keys(x)))];
      out.push({ n: abs.map(name).join(' или '), v: Math.min(...any.flatMap((x) => Object.values(x))), has: abs.map((a) => scores[a]) });
    }
    return out;
  };
  /** «Ловкость 13 (у вас 10) и Мудрость 13 (у вас 12)». @param {Lack[]} list */
  const lackWords = (list) => list.map((x) => `${x.n} ${x.v} (у вас ${x.has.join(' и ')})`).join(', ');
  /** То же на плитку: одна характеристика — и сколько есть, несколько — только что нужно. Число одно на новую строку не падает. @param {Lack[]} list */
  const lackShort = (list) => (list.length === 1 && list[0].has.length === 1 ? `${list[0].n} ${list[0].v}, у\u00a0вас\u00a0${list[0].has[0]}` : list.map((x) => `${x.n}\u00a0${x.v}`).join(' и '));

  /**
   * Какие классы можно взять новым уровнем. Свои классы — всегда; другой — если мастер разрешил второй класс и
   * характеристик хватает и новому, и каждому прежнему (или мастер разрешил этот класс и так: «Мастер разрешил», cls).
   * Почему нельзя, сказано у каждого (why), а общее для всех — у списка: off 'rule' — мастер ещё не разрешил,
   * 'own' — свой же класс не дотягивает до 13 (ownWhy), 'max' — 20 уровней.
   * @param {any} hero
   * @returns {Option[] & {off?: 'rule'|'own'|'max', ownWhy?: string}}
   */
  const classes = (hero) => {
    const own = [...new Set(hero.build.lv.map((/** @type {any} */ e) => e.cls))];
    /** @type {Option[] & {off?: 'rule'|'own'|'max', ownWhy?: string}} */
    const out = [];
    for (const id of own) {
      const c = R.classes.get(id);
      if (c) out.push({ id, n: c.n, ok: true, v: nextK(hero, id) });
    }
    const { scores } = scoresNow(hero);
    const said = gmNow(hero.build.gm);
    /** Мастер разрешил этот класс, сколько бы ни было характеристик. @param {string} id */
    const free = (id) => (said.get(`cls.${id}`)?.v ?? 0) > 0;
    const short = own.filter((id) => !free(id)).map((id) => ({ c: R.classes.get(id), lack: lackOf(scores, R.classes.get(id)?.multi?.need) })).filter((x) => x.lack.length);
    const ownNeed = short.map((x) => `«${x.c.n}»: ${lackWords(x.lack)}`).join('; ');
    if (ownNeed) out.ownWhy = `Требование есть и у своего класса. ${ownNeed}.`;
    if (hero.build.lv.length >= 20) out.off = 'max';
    else if (!opt(hero, 'multi')) out.off = 'rule';
    else if (short.length) out.off = 'own';
    for (const c of R.classes.values()) {
      if (own.includes(c.id) || !allowed(hero, c)) continue;
      const lack = lackOf(scores, c.multi?.need);
      const closed = out.off === 'max' || out.off === 'rule', few = lack.length > 0 || short.length > 0;
      /** @type {Option} */
      const o = { id: c.id, n: c.n, ok: !closed && (!few || free(c.id)), v: 1, ...(few && !closed ? { gm: free(c.id) ? 'gave' : 'may' } : {}) };
      if (o.ok) { out.push(o); continue; }
      if (out.off === 'max') o.why = 'Уже 20 уровень: выше герой не растёт.';
      else if (out.off === 'rule') o.why = 'Второй класс берут, только если мастер разрешил.';
      // не хватает и новому, и своему: сказать про оба, иначе поднял бы одно, а класс не открылся
      else if (lack.length) { o.why = `Нужно: ${lackWords(lack)}${ownNeed ? `, а ещё требование своего класса. ${ownNeed}` : ''}.`; o.lack = lackShort(lack); }
      else o.why = out.ownWhy;
      out.push(o);
    }
    return out;
  };

  // ——— черновик ———
  /** Кость хитов этого уровня, если её уже бросили. @param {any} hero @param {string} cls */
  const rolled = (hero, cls) => (hero.house?.rules?.hp_avg ? null : grownRoll(hero, hero.build.lv.length + 1, cls, R.classes.get(cls)?.hd));
  /**
   * Новый черновик. seed — прежний черновик или запись отменённого уровня: из неё берётся то, что ещё годится.
   * Кость хитов уже брошена (закрыли окно, отменили уровень) — черновик начинается с выпавшего; бросок отменили, пока
   * кубик был в руке, — выпавшего больше нет, и хиты выбирают заново.
   * taken — уровень уже взят (seed — его запись): подкласс остаётся, даже если стол таких больше не берёт.
   * @param {any} hero @param {string} cls @param {any} [seed] @param {boolean} [taken] @returns {LevelDraft}
   */
  const start = (hero, cls, seed, taken) => {
    const only = !!hero.house?.rules?.hp_avg;
    const roll = rolled(hero, cls);
    /** @type {LevelDraft} */
    const dr = { v: 1, cls, hp: only ? 'avg' : roll, roll, sub: null, picks: {}, swap: {} };
    if (!seed || seed.cls !== cls) return prune(hero, dr);
    const hd = R.classes.get(cls)?.hd || 0;
    const num = Number.isInteger(seed.hp) && seed.hp >= 1 && seed.hp <= hd;
    // кость бросили или бросок отменили уже после этого черновика (у записи уровня v нет: там хиты решены)
    const turned = seed.v === 1 && (seed.roll ?? null) !== roll;
    if (!only && (seed.hp === 'avg' || num) && (!turned || (!roll && seed.hp !== seed.roll))) dr.hp = seed.hp;
    if (typeof dr.hp === 'number' && dr.hp !== roll) dr.own = true;
    if (seed.sub && nextK(hero, cls) === R.classes.get(cls)?.sub.at && (taken ? R.subclasses.get(seed.sub)?.cls === cls : subsOf(anywhere(hero), cls).some((s) => s.id === seed.sub))) dr.sub = seed.sub;
    if (seed.picks && typeof seed.picks === 'object') dr.picks = structuredClone(seed.picks);
    /** @type {Record<string, {out: string, in: string}>} */
    const swap = Array.isArray(seed.swap) ? {} : seed.swap;
    if (Array.isArray(seed.swap)) {
      // вторая замена того же выбора бывает только вынужденной; какая из них вынужденная, видно по дару и заговорам
      const lost = new Set(stale(hero, { ...dr, swap: Object.fromEntries(seed.swap.filter((/** @type {any} */ x) => swapRank(x.c) === 0).map((/** @type {any} */ x) => [x.c, x])) }).map((x) => `${x.ch}@${x.id}`));
      for (const x of seed.swap) swap[lost.has(`${x.c}@${x.out}`) ? `${x.c}@${x.out}` : x.c] = { out: x.out, in: x.in };
    }
    if (swap && typeof swap === 'object') dr.swap = structuredClone(swap);
    return prune(hero, dr);
  };

  // ——— выборы уровня ———
  /** Выборы нового уровня (Due формата). @param {any} hero @param {LevelDraft} dr @returns {any[]} */
  const dues = (hero, dr) => {
    const { w } = walk(hero, dr);
    return planOf(hero, dr, w);
  };
  /** @param {any} hero @param {LevelDraft} dr @param {any} w @returns {any[]} */
  const planOf = (hero, dr, w) => w.plan[dr.born ? 0 : hero.build.lv.length + 1] || [];
  /** @param {any} d */
  const titleOf = (d) => (d.cls && d.id === `${d.cls}-skills` ? 'Навыки класса' : R.choices.get(d.id)?.c.n || d.id);

  /** Какое умение задаёт выбор: id выбора → умение. @type {Map<string, {id: string, n: string, owner: any}> | null} */
  let srcs = null;
  /** @param {string} id */
  const srcOf = (id) => {
    if (!srcs) {
      srcs = new Map();
      for (const { f, owner } of R.features.values()) for (const c of f.choose || []) if (!srcs.has(c.id) && f.n) srcs.set(c.id, { id: f.id, n: f.n, owner });
    }
    const x = srcs.get(id);
    // выбор, который появился от выбора внутри черты («Посвящённый в магию»: класс → его заговоры), — тоже от этой черты
    return x?.owner?.kind === 'feat' && x.id !== x.owner.id ? { id: x.owner.id, n: R.feats.get(x.owner.id)?.n || x.n, owner: x.owner } : x;
  };

  /** Кандидаты выбора по его источнику. @param {any} hero @param {LevelDraft} dr @param {any} d @param {boolean} [even] и то, чего стол не берёт @returns {any[]} */
  const candidates = (hero, dr, d, even) => {
    const f = d.from;
    if (f.opts) return f.opts.filter((/** @type {any} */ o) => allowed(hero, o, even)).map((/** @type {any} */ o) => ({ id: o.id, n: o.n }));
    const lv = f.onlyNot ? walk(hero, dr).w.levels : {};
    if (f.grp) return [...R.options.values()].filter((o) => o.grp === f.grp && grpFits(f, o.id, lv, o) && allowed(hero, o, even)).map((o) => ({ id: o.id, n: o.n }));
    if (f.skills) return (f.skills === 'any' ? Object.keys(D.SKILLS) : f.skills).map((/** @type {string} */ s) => ({ id: s, n: D.SKILLS[s]?.n || s }));
    if (f.langs) return (f.langs === 'any' ? D.ANY_LANGS : f.langs).map((/** @type {string} */ s) => ({ id: s, n: D.LANGS[s] || s }));
    if (f.tools) {
      return offered(R.items, even)
        .filter((it) => it.cat === 'tool' && (Array.isArray(f.tools) ? f.tools.includes(it.id) : f.tools === 'any' || it.kind === f.tools))
        .map((it) => ({ id: it.id, n: it.n }));
    }
    if (f.dmg) return f.dmg.map((/** @type {string} */ t) => ({ id: t, n: /** @type {Record<string,string>} */ (D.DAMAGE)[t] || t }));
    if (f.feats) return [...R.feats.values()].filter((x) => (f.feats === 'any' || f.feats.includes(x.id)) && allowed(hero, x, even)).map((x) => ({ id: x.id, n: x.n }));
    if (f.creatures) return beings(R, f.creatures).filter((c) => c.type === f.creatures.type).map((c) => ({ id: c.id, n: c.n }));
    if (f.spells) {
      const sp = f.spells;
      let lvls = Array.isArray(sp.lvl) ? sp.lvl : null;
      if (sp.lvl === 'slot' || sp.lvl === 'slot+0') {
        const { w } = walk(hero, dr);
        const max = slotTop(R, { id: d.id, cls: d.cls || dr.cls }, w.levels, w.subs, d.k);
        lvls = Array.from({ length: max }, (_, i) => i + 1);
        if (sp.lvl === 'slot+0') lvls.unshift(0);
      }
      // список класса бывает шире написанного в выборе: умение добавляет к нему другой список (Божественная магия: список
      // жреца) или отдельные заклинания (покровитель колдуна, предыстория из академии)
      const { owned, levels, subs } = walk(hero, dr).w;
      const lists = new Set(sp.own ? ownLists(R, levels, subs, sp.lists) : sp.lists || []);
      const more = new Set();
      if (sp.lists) for (const o of owned) {
        for (const m of o.f.mods || []) if (m.k === `pool.${d.id}`) lists.add(m.v);
        for (const g of o.f.spells || []) if (g.how === 'list' && (!g.cls || lists.has(g.cls))) more.add(g.id);
      }
      return [...R.spells.values()]
        .filter((s) => allowed(hero, s, even) && (sp.also?.includes(s.id) || ((!lvls || lvls.includes(s.lvl))
          && (!sp.ids || sp.ids.includes(s.id))
          && (!sp.lists || onList(hero, s, lists, more))
          && (!sp.school || sp.school.includes(s.school))
          && (!sp.ritual || s.ritual) && (!sp.atk || s.atk) && (!sp.time || s.time === sp.time))))
        .sort((a, b) => a.lvl - b.lvl || String(a.n).localeCompare(String(b.n), 'ru'))
        .map((s) => ({ id: s.id, n: s.n, lvl: s.lvl }));
    }
    return [];
  };

  /**
   * Какие кандидаты формат отвергает: один пробный проход со всеми сразу (формат проверяет каждый ответ и называет его
   * по id). Так проверяются ответы-списки; черта в записи уровня одна, поэтому черты идут по одной (rejectedOne).
   * @param {any} hero @param {LevelDraft} dr @param {any} d @param {Array<{id: string}>} cands
   * @returns {Map<string, string>} id варианта → слова формата
   */
  const rejected = (hero, dr, d, cands) => {
    const { errs, path } = walk(hero, { ...dr, picks: { ...dr.picks, [d.id]: cands.map((c) => c.id) } });
    const mine = errs.filter((e) => e.startsWith(`${path}.picks.${d.id}:`));
    /** @type {Map<string, string>} */
    const out = new Map();
    for (const c of cands) {
      const e = mine.find((x) => x.includes(`: «${c.id}» `));
      if (e) out.set(c.id, e);
    }
    return out;
  };
  /** @param {any} hero @param {LevelDraft} dr @param {string} key @param {Array<{id: string}>} cands @param {(t: LevelDraft, c: {id: string}) => void} put @returns {Map<string, string>} */
  const rejectedOne = (hero, dr, key, cands, put) => {
    /** @type {Map<string, string>} */
    const out = new Map();
    for (const c of cands) {
      /** @type {LevelDraft} */
      const t = { ...dr, picks: { ...dr.picks }, swap: { ...dr.swap } };
      put(t, c);
      const { errs, path } = walk(hero, t);
      const mark = `«${c.id}»`;
      const e = errs.find((x) => x.startsWith(path) && x.includes(key) && x.includes(mark));
      if (e) out.set(c.id, e);
    }
    return out;
  };

  /**
   * Что герою уже не нужно: владение, язык или сопротивление, которое у него есть, и компетентность в навыке, которым он
   * не владеет (ядро её не посчитает). id варианта → почему.
   * @param {any} hero @param {LevelDraft} dr @param {any} d @param {any[]} cands @returns {Map<string, string>}
   */
  const useless = (hero, dr, d, cands) => uselessOf(d.from, cands, after(hero, without(dr, d.id)) || before(hero));

  /**
   * Вариант задаёт свой вопрос, а отвечать на него нечем («Меткие заклинания» по списку барда: заговоров с броском атаки
   * в нём нет). @param {any} hero @param {LevelDraft} dr @param {any} d @param {string} id
   */
  const deadEnd = (hero, dr, d, id) => {
    return (recOf(d.from, id)?.choose || []).some((/** @type {any} */ c) => c.from?.spells && !c.opt && c.each === undefined && typeof (c.count ?? 1) === 'number' && c.total === undefined &&
      candidates(hero, dr, { id: c.id, from: c.from, cls: d.cls, k: d.k }, true).length < (c.count ?? 1));
  };

  /** Что волшебник уже переписал в книгу сам — для выбора, который туда же и кладёт. @param {any} hero @param {LevelDraft} dr @param {any} d @returns {Set<string>} */
  const inBook = (hero, dr, d) => new Set(R.choices.get(d.id)?.c.how === 'book' ? hero.state?.book?.[d.cls || dr.cls] || [] : []);

  /**
   * Заклинания, которые у класса этого выбора есть и без него, насовсем (дал домен, взяты в «Тайнах магии»): второе такое же место ничего
   * не даст, и при создании оно закрыто (create.js, blocked). Подготовленное на день, «раз до отдыха» и «только ритуалом» не в счёт:
   * взять такое насовсем есть зачем. @param {any[]} spells строки листа @param {any} d @returns {Set<string>}
   */
  const twiceIn = (spells, d) => {
    const ch = R.choices.get(d.id), cls = ch?.owner?.cls;
    if (!cls || !d.from?.spells || ch?.c.use || ['innate', 'book'].includes(String(ch?.c.how))) return new Set();
    return new Set(spells.filter((x) => x.cls === cls && x.by && x.how !== 'innate' && !x.res && x.ritual !== 'only').map((x) => x.id));
  };

  /** Варианты выбора: что годится, что уже есть и почему нельзя. @param {any} hero @param {LevelDraft} dr @param {any} d @returns {Option[]} */
  const optionsOf = (hero, dr, d) => enough((even) => candidates(hero, dr, d, even), d.n, (cands) => {
    const f = d.from;
    const bad = f.feats
      ? rejectedOne(hero, dr, `.${d.id}`, cands, (t, c) => {
        const rec = R.feats.get(c.id);
        t.picks[d.id] = rec?.asi ? { feat: c.id, ab: plusFirst(hero, rec) } : c.id;
      })
      : rejected(hero, dr, d, cands);
    const no = useless(hero, dr, d, cands);
    // взятое этим же выбором раньше: заклинаний таких в списке нет, а навык, язык или приём стоит со словами почему
    const had = (/** @type {string} */ id) => !f.spells && !!bad.get(id)?.includes('уже выбрано');
    // вместо повторного владения берут новое: то, чем герой владеет, стоит тусклым, как и при создании
    const own = (/** @type {string} */ id) => !!d.what && !!bad.get(id)?.includes('уже есть');
    let good = cands.filter((/** @type {any} */ c) => !bad.has(c.id) || had(c.id) || own(c.id));
    // переписанное из свитка уже в книге: в списке новых ему делать нечего (если только в книге не всё, что бывает)
    const book = inBook(hero, dr, d);
    const fresh = good.filter((/** @type {any} */ c) => !book.has(c.id));
    if (fresh.length >= d.n) good = fresh;
    const spells = f.spells ? (after(hero, without(dr, d.id)) || before(hero)).spells || [] : [];
    const know = new Set(spells.map((/** @type {any} */ x) => x.id));
    for (const id of twiceIn(spells, d)) no.set(id, 'у вас уже есть');
    // полезных не осталось (герой знает все языки): дубль не запрещён книгой, выбирать есть из чего
    const free = (/** @type {any} */ c) => !no.has(c.id) && !had(c.id);
    const lack = good.filter(free).length < d.n;
    const out = good.map((/** @type {any} */ c) => {
      /** @type {Option} */
      const o = { ...c, ok: true };
      const why = had(c.id) ? 'уже взято' : book.has(c.id) ? 'уже в книге' : no.get(c.id);
      if (why) { o.why = why; if (!(lack || book.has(c.id)) || had(c.id)) o.ok = false; }
      // заклинание уже есть от расы, черты или другого класса: взять можно, но игрок должен это знать
      else if (know.has(c.id)) o.why = 'у вас уже есть';
      if (o.ok && deadEnd(hero, dr, d, c.id)) { o.ok = false; o.why = 'сейчас выбирать не из чего'; }
      return o;
    });
    return { free: out.filter((/** @type {Option} */ o) => o.ok && free(o) && !book.has(o.id)).length, out };
  });
  /** Первая прибавка полуторной черты, которая не упирается в 20 (проба «годится ли черта»). @param {any} hero @param {any} rec */
  const plusFirst = (hero, rec) => {
    const { scores, cap } = scoresNow(hero, rec.asi.max);
    const from = asiFrom(rec.asi, R, was(hero));
    const free = from.filter((/** @type {string} */ a) => scores[a] < cap[a]);
    return Object.fromEntries((free.length >= rec.asi.n ? free : from).slice(0, rec.asi.n).map((/** @type {string} */ a) => [a, 1]));
  };

  /** Что формат говорит о данном ответе: словами. @param {any} hero @param {LevelDraft} dr @param {any} d @param {{errs: string[], path: string}} wk */
  const badOf = (hero, dr, d, wk) => {
    const have = asList(d.from.feats || d.from.asi ? featOf(dr.picks[d.id]) : dr.picks[d.id]);
    if (!have.length) return undefined;
    const mine = wk.errs.filter((e) => e.startsWith(`${wk.path}.picks.${d.id}:`));
    for (const id of have) {
      const e = mine.find((x) => x.includes(`«${id}»`) && !x.includes(': +1 к'));
      if (e) return human(d, id, e);
    }
    // выбор начали, а потом то же заклинание переписали из свитка: в списке его больше нет, в книге оно уже есть
    const book = inBook(hero, dr, d);
    const twice = book.size ? have.find((id) => book.has(id)) : undefined;
    if (twice && optionsOf(hero, { ...dr, picks: { ...dr.picks, [d.id]: undefined } }, d).every((o) => !book.has(o.id))) return `«${nameOf(d.from, twice)}» уже в вашей книге: выберите другое.`;
    return undefined;
  };
  /** Слова формата → слова для игрока: без путей записи и имён полей. @param {any} d @param {string} id @param {string} e */
  const human = (d, id, e) => {
    const name = nameOf(d.from.asi ? { feats: 'any' } : d.from, id);
    // ответа, которого в этих правилах нет совсем, по имени не назвать: «Бард» в «Посвящённом в магию» 2014 года
    if (name === id) return 'Прежний ответ сюда больше не подходит: выберите другой.';
    const n = `«${name}»`;
    if (e.includes('уже')) return `${n} у вас уже есть: выберите другое.`;
    if (e.includes('требовани')) return `${n} больше не подходит: не хватает требования. Выберите другое.`;
    if (e.includes('в книге')) return `${n}: сначала впишите в книгу заклинаний.`;
    return `${n} сюда больше не подходит: выберите другое.`;
  };

  /** Ленивое поле: считается, когда спросили. @template T @param {any} q @param {string} k @param {() => T} make */
  const lazy = (q, k, make) => {
    let done = false;
    /** @type {any} */
    let v;
    Object.defineProperty(q, k, { enumerable: true, configurable: true, get: () => { if (!done) { v = make(); done = true; } return v; } });
    return q;
  };

  /**
   * Порядок вопросов: «взамен повторного» — сразу после владений и до компетентности, её выбирают и из взятого взамен.
   * @param {any[]} q выборы уровня, как их дал формат
   */
  const inOrder = (q) => {
    const dup = q.filter((d) => d.what);
    if (!dup.length) return q;
    const rest = q.filter((d) => !d.what), at = rest.findIndex((d) => wantsProf(d.from));
    return [...rest.slice(0, at < 0 ? rest.length : at), ...dup, ...(at < 0 ? [] : rest.slice(at))];
  };
  /** Почему спрашивают замену: что пришло второй раз. @param {any} d */
  const twiceWords = (d) => {
    const names = [...new Set(d.what)].map((id) => `«${nameOf(d.from, /** @type {string} */ (id))}»`).join(', ');
    const [one, many, other] = d.from.skills ? ['Навык', 'Эти навыки', 'навык'] : ['Владение', 'Эти владения', 'инструмент'];
    return d.what.length > 1 ? `${many} у вас уже есть: ${names}. По правилам вместо каждого повтора берут любой другой ${other}.`
      : `${one} ${names} у вас уже есть. По правилам вместо повтора берут любой другой ${other}.`;
  };

  /** Вопрос по выбору формата. @param {any} hero @param {LevelDraft} dr @param {any} d @param {any} wk @returns {Question} */
  const dueQuestion = (hero, dr, d, wk) => {
    const f = d.from;
    const raw = dr.picks[d.id];
    const value = f.feats ? featOf(raw) : raw;
    const have = asList(value).length;
    const bad = badOf(hero, dr, d, wk);
    /** @type {any} */
    const q = {
      id: d.id, kind: 'pick', title: titleOf(d), n: d.n, value, rec: null, need: true, done: have === d.n && !bad,
      todo: bad || (have === d.n ? undefined : d.n - have === 1 ? (d.n === 1 ? 'Выберите вариант.' : 'Выберите ещё один вариант.') : `Выберите ещё ${d.n - have}.`),
      src: srcOf(d.id), data: d,
      ...(bad ? { bad } : {}),
      ...(d.what ? { about: twiceWords(d) } : {}),
      ...(!bad && onlyWay(hero, d) ? { auto: true } : {}),
      // выбор из своей книги заклинаний (Фирменное заклинание): экран скажет, что вписать в книгу, если выбирать не из чего
      ...(f.spells?.book ? { ofBook: Array.isArray(f.spells.lvl) ? f.spells.lvl : [] } : {}),
    };
    lazy(q, 'options', () => optionsOf(hero, dr, d));
    // стол чего-то не берёт, а без этого выбирать не из чего: сказать об этом у вопроса
    return hero.house?.mix && !d.what ? lazy(q, 'about', () => (q.options.some((/** @type {Option} */ o) => recOf(f, o.id)?.off) ? EVEN : undefined)) : q;
  };

  /** Характеристики записи до нового уровня (без вещей и эффектов: увеличение считается от них) и предел: 20, у эпического дара 30. @param {any} hero @param {number} [max] */
  const scoresNow = (hero, max = 20) => ({ scores: /** @type {Record<string, number>} */ (was(hero).scores), cap: Object.fromEntries(D.ABILITIES.map((a) => [a, max])) });

  /** Прибавка этого уровня уже есть в числах, которые игрок вписал при создании (build.sum): уровень отменили и берут снова. @param {any} hero */
  const inNums = (hero) => hero.build.sum === true && (hero.build.now ?? 1) > hero.build.lv.length;

  /** Вопрос «увеличение характеристик или черта». @param {any} hero @param {LevelDraft} dr @param {any} d @param {any} wk @returns {Question} */
  const asiQuestion = (hero, dr, d, wk) => {
    const { scores, cap } = scoresNow(hero);
    const v = dr.picks[d.id];
    const counted = inNums(hero);
    let done = false;
    const bad = v?.feat ? badOf(hero, dr, d, wk) : undefined;
    if (v?.feat) done = !bad; // «+1 к чему» у полуторной черты — свой вопрос (plus)
    else if (v?.ab) {
      const sum = Object.values(v.ab).reduce((/** @type {number} */ s, /** @type {any} */ x) => s + x, 0);
      done = counted || sum === 2 && Object.entries(v.ab).every(([a, x]) => scores[a] + /** @type {number} */ (x) <= cap[a]);
    }
    const left = 2 - Object.values(v?.ab || {}).reduce((/** @type {number} */ s, /** @type {any} */ x) => s + x, 0);
    /** @type {any} */
    const q = {
      id: d.id, kind: 'asi', title: R.common.get(d.of)?.n || 'Увеличение характеристик', n: 2, value: v, rec: null, need: true, done,
      options: D.ABILITIES.map((a) => ({ id: a, n: D.ABILITY_NAMES[a], ok: !counted && scores[a] < cap[a], v: scores[a], why: counted ? 'уже в ваших числах' : scores[a] >= cap[a] ? `уже ${cap[a]}, выше нельзя` : undefined })),
      cap, data: d, src: srcOf(d.id), ...(bad ? { bad } : {}), ...(d.of && d.of !== 'asi' ? { boon: true } : {}), ...(counted ? { counted } : {}),
      todo: done ? undefined : bad || (left === 1 ? 'Осталось ещё +1.' : `Раздайте +2: одной характеристике +2 или двум по +1${featsOn(hero, R) ? '. Или возьмите черту.' : '.'}`),
    };
    return lazy(q, 'feats', () => {
      if (!featsOn(hero, R)) return [];
      const cands = [...R.feats.values()].filter((x) => allowed(hero, x)).map((x) => ({ id: x.id, n: x.n }));
      const no = rejectedOne(hero, dr, `.${d.id}`, cands, (t, c) => {
        const rec = R.feats.get(c.id);
        t.picks[d.id] = rec?.asi ? { feat: c.id, ab: plusFirst(hero, rec) } : { feat: c.id };
      });
      const fit = cands.filter((c) => !no.has(c.id)).map((c) => ({ ...c, ok: true }));
      // уровень эпического дара: сначала сами дары, остальные черты тоже можно
      const boon = (/** @type {any} */ c) => R.feats.get(c.id)?.cat === 'epic';
      return d.of && d.of !== 'asi' ? [...fit.filter(boon).map((c) => ({ ...c, top: true })), ...fit.filter((c) => !boon(c))] : fit;
    });
  };

  /** Полуторная черта: «+1 к чему». @param {any} hero @param {LevelDraft} dr @param {any} d @returns {Question|null} */
  const plusQuestion = (hero, dr, d) => {
    const raw = dr.picks[d.id];
    const f = R.feats.get(featOf(raw) || '');
    if (!f?.asi) return null;
    const { scores, cap } = scoresNow(hero, f.asi.max);
    const from = asiFrom(f.asi, R, was(hero));
    const v = raw && typeof raw === 'object' ? raw.ab : undefined;
    const done = !!v && Object.keys(v).length === f.asi.n && Object.keys(v).every((a) => from.includes(a));
    return {
      id: `plus:${d.id}`, kind: 'plus', title: f.n, feat: f.id, n: f.asi.n, value: v, rec: null, need: true, data: d,
      // характеристику 20 выбрать можно: прибавка пропадёт, но от выбранной зависит сама черта (Устойчивый, Затронутый феями)
      options: from.map((/** @type {string} */ a) => ({ id: a, n: D.ABILITY_NAMES[a], ok: true, v: scores[a], ...(scores[a] >= cap[a] ? { why: `уже ${cap[a]}, не вырастет` } : {}) })),
      done, todo: done ? undefined : 'Выберите, что поднимает черта.',
    };
  };

  /** Умения расы и предыстории с прибавками к характеристикам: ответ о них лежит среди ответов создания. @param {any} hero @returns {any[]} */
  const bornPlus = (hero) => {
    if (hero.build.sum) return []; // числа вписаны готовыми: прибавки создания в них уже есть
    const b = hero.build, race = R.races.get(b.race);
    return [race, race?.subs?.find((/** @type {any} */ s) => s.id === b.sub), R.backgrounds.get(b.bg)].flatMap((x) => x?.feats || []).filter((f) => f.asi);
  };
  /** Прибавки создания, о которых ещё не сказано: их стала давать предыстория (или снова раса). Ответ — сколько к чему. @param {any} hero @returns {Question[]} */
  const bornAsks = (hero) => {
    const { scores, cap } = scoresNow(hero);
    return bornPlus(hero).filter((f) => !plusFits(f.asi, hero.build.picks?.[f.id])).map((f) => ({
      id: `plus:${f.id}`, kind: 'plus', title: f.n, n: f.asi.n, ...(f.asi.flex ? { flex: true } : {}), value: undefined, rec: null, need: true, done: false,
      options: f.asi.from.map((/** @type {string} */ a) => ({ id: a, n: D.ABILITY_NAMES[a], ok: true, v: scores[a], ...(scores[a] >= cap[a] ? { why: `уже ${cap[a]}, не вырастет` } : {}) })),
      todo: 'Выберите, что растёт.',
    }));
  };

  /**
   * Варианты, право на которые пропало от замен этого уровня («Если из-за этого вы больше не подходите для воззвания, тут же
   * замените его»). То, что не подходило и раньше, не трогаем.
   * @param {any} hero @param {LevelDraft} dr @returns {Array<{ch: string, id: string}>}
   */
  const stale = (hero, dr) => {
    if (!Object.values(dr.swap).some((s) => s?.in)) return [];
    const old = new Set(was(hero).unfit.map((/** @type {any} */ x) => x.id));
    const free = Object.fromEntries(Object.entries(dr.swap).filter(([c]) => !c.includes('@')));
    return walk(hero, { ...dr, swap: free }).w.unfit.filter((/** @type {any} */ x) => !old.has(x.id) && R.choices.get(x.ch)?.c.swap);
  };

  /**
   * За уровень меняют что-то одно: какие замены делят одну на всех. «Универсальность чародея» — метамагия ИЛИ заговор;
   * заклинания мистического рыцаря любой школы и его школ — одна на двоих.
   * @param {any} hero @param {LevelDraft} dr @param {string} c
   */
  const swapGroup = (hero, dr, c) => {
    const ch = R.choices.get(c);
    if (!ch) return sharedSwap(R, c, was(hero).owned) || c;
    if (ch.c.swapWith) return ch.c.swapWith;
    const ways = asList(ch.c.swap);
    if (!ways.includes('asi-tce') || ways.includes('level') || (ways.includes('learn') && dues(hero, dr).some((d) => d.id === c))) return c;
    return 'versatility';
  };

  /**
   * Замены при новом уровне: что из выбранного раньше можно поменять (заклинания у знающих, воззвания, приёмы…) и какие
   * заклинания умения («Псионические заклинания») можно заменить своими. Необязательные вопросы.
   * @param {any} hero @param {LevelDraft} dr @param {any[]} q выборы этого уровня
   * @returns {Question[]}
   */
  const swapQuestions = (hero, dr, q) => {
    const w0 = was(hero);
    const k = nextK(hero, dr.cls);
    /** @type {Question[]} */
    const out = [];
    /** @param {string} cid @param {string} title @param {any} from @param {string[]} had @param {(out: string) => Option[]} make */
    const put = (cid, title, from, had, make) => {
      const sw = dr.swap[cid];
      /** @type {any} */
      const one = {
        id: `swap:${cid}`, kind: 'swap', title, n: 1, need: false, rec: null, src: srcOf(cid), data: { id: cid, from, cls: dr.cls, k },
        value: sw || null, done: !sw || (!!sw.out && !!sw.in), ...insteadOf(hero, dr, cid),
        from: had.map((x) => ({ id: x, n: nameOf(from, x), ok: true, ...(from.spells ? { lvl: R.spells.get(x)?.lvl } : {}) })),
        todo: sw && !sw.in ? 'Выберите, на что заменить.' : undefined,
      };
      out.push(lazy(one, 'options', () => make(sw?.out || had[0])));
    };
    for (const [cid, had] of w0.picked) {
      const ch = R.choices.get(cid);
      if (!ch || cid === `${dr.cls}-skills` || !had.length) continue;
      const ways = Array.isArray(ch.c.swap) ? ch.c.swap : ch.c.swap ? [ch.c.swap] : [];
      // чей выбор — как в формате: класс, вариант внутри класса, черта (её меняют на новом уровне любого класса)
      const own = ch.owner?.kind === 'feat' || (ch.owner?.cls || w0.owned.find((/** @type {any} */ x) => x.kind === 'option' && x.id === ch.owner?.id)?.cls) === dr.cls;
      const hasAsi = q.some((d) => d.from?.asi);
      if (!own || !(ways.includes('level') || (ways.includes('learn') && q.some((d) => d.id === cid)) || (ways.includes('asi') && hasAsi) || (ways.includes('asi-tce') && hasAsi && opt(hero, 'swaps')))) continue;
      const to = ch.c.swapFrom || ch.c.from;
      const d = { id: cid, n: 1, from: to, cls: ch.owner?.cls || dr.cls, k };
      // «Тайны магии» меняют на заклинание барда; заговор из них заклинанием не сменить
      const may = ch.c.swapFrom ? had.filter((x) => R.spells.get(x)?.lvl) : had;
      if (may.length) put(cid, ch.c.n || cid, ch.c.from, may, swapTo(cid, d, had));
    }
    // право на вариант пропало: выбрать другой обязательно
    for (const x of stale(hero, dr)) {
      const ch = R.choices.get(x.ch);
      if (dr.swap[x.ch]?.out === x.id) continue;
      const key = `${x.ch}@${x.id}`;
      const d = { id: x.ch, n: 1, from: ch?.c.from, cls: ch?.owner?.cls || dr.cls, k };
      put(key, ch?.c.n || x.ch, ch?.c.from, [x.id], swapTo(key, d, w0.picked.get(x.ch) || [], true));
      const one = out[out.length - 1];
      one.need = true;
      one.done = !!dr.swap[key]?.in;
      if (!one.done) { one.value = { out: x.id }; one.todo = `«${nameOf(ch?.c.from, x.id)}» больше не подходит: выберите замену`; }
    }
    /** На что меняют; must — ответить обязательно. @param {string} key @param {any} d @param {string[]} had @param {boolean} [must] @returns {(out: string) => Option[]} */
    function swapTo(key, d, had, must) {
      const cid = d.id;
      return (outId) => {
        const taken = [...had, ...asList(dr.picks[cid]), ...Object.entries(dr.swap).filter(([c]) => c !== key && c.split('@')[0] === cid).map(([, s]) => s.in)];
        return enough((even) => candidates(hero, dr, d, even && must).filter((/** @type {any} */ c) => !taken.includes(c.id)), 1, (cands) => {
          // заклинания формат проверяет одним проходом (они ни от чего не зависят), варианты с требованиями — по одному
          const no = d.from.spells ? new Map() : rejectedOne(hero, dr, 'swap', cands, (t, c) => { t.swap[key] = { out: outId, in: c.id }; });
          const know = d.from.spells ? new Set(before(hero).spells.map((/** @type {any} */ s) => s.id)) : null;
          const dull = useless(hero, { ...dr, swap: { ...dr.swap, [key]: { out: outId, in: '' } } }, d, cands);
          for (const id of twiceIn(before(hero).spells, d)) dull.set(id, 'у вас уже есть');
          const out = cands.filter((/** @type {any} */ c) => !no.has(c.id)).map((/** @type {any} */ c) => ({ ...c, ok: !dull.has(c.id) && !deadEnd(hero, dr, d, c.id), ...(dull.has(c.id) ? { why: dull.get(c.id) } : know?.has(c.id) ? { why: 'у вас уже есть' } : {}) }));
          return { free: out.filter((/** @type {Option} */ o) => o.ok).length, out };
        });
      };
    }
    // заклинания, которые дало умение: меняют на другое того же круга из названных школ и списков
    for (const o of w0.owned) {
      if (o.cls !== dr.cls || !['class', 'subclass', 'option'].includes(o.kind)) continue;
      const gs = (o.f.spells || []).filter((/** @type {any} */ g) => g.swap && (g.at ?? 1) <= k);
      if (!gs.length) continue;
      const map = w0.gswap.get(o.id) || new Map();
      const now = gs.map((/** @type {any} */ g) => map.get(g.id) ?? g.id);
      put(o.id, gs.some((/** @type {any} */ g) => g.swap.with) ? `${o.f.n} (вместо обычной замены)` : o.f.n, { spells: {} }, now, (outId) => {
        const g = gs[now.indexOf(outId)] || gs[0];
        // замена общая с обычной («Божественная душа»): круг любой, на который есть ячейки
        if (g.swap.with) {
          const know = new Set(before(hero).spells.map((/** @type {any} */ s) => s.id));
          return candidates(hero, dr, { id: o.id, n: 1, from: { spells: { lists: g.swap.lists, lvl: 'slot' } }, cls: dr.cls, k })
            .filter((/** @type {any} */ c) => !now.includes(c.id)).map((/** @type {any} */ c) => ({ ...c, ok: !know.has(c.id), ...(know.has(c.id) ? { why: 'уже знаете' } : {}) }));
        }
        const lvl = R.spells.get(outId)?.lvl;
        const know = new Set(before(hero).spells.map((/** @type {any} */ s) => s.id));
        return [...R.spells.values()]
          .filter((s) => s.lvl === lvl && allowed(hero, s) && !now.includes(s.id))
          .filter((s) => !g.swap.schools || g.swap.schools.includes(s.school))
          .filter((s) => !g.swap.lists || onList(hero, s, g.swap.lists))
          .sort((a, b) => String(a.n).localeCompare(String(b.n), 'ru'))
          .map((s) => ({ id: s.id, n: s.n, lvl: s.lvl, ok: !know.has(s.id), ...(know.has(s.id) ? { why: 'уже знаете' } : {}) }));
      });
    }
    return out;
  };

  /** Другая замена, которую эта снимет. @param {any} hero @param {LevelDraft} dr @param {string} c @returns {{instead?: string}} */
  const insteadOf = (hero, dr, c) => {
    if (dr.swap[c] || c.includes('@')) return {};
    const o = Object.keys(dr.swap).find((x) => !x.includes('@') && dr.swap[x]?.in && swapGroup(hero, dr, x) === swapGroup(hero, dr, c));
    return o ? { instead: R.choices.get(o)?.c.n || was(hero).owned.find((/** @type {any} */ x) => x.id === o)?.f.n || '' } : {};
  };

  /**
   * Что можно было бы сменить на этом уровне, если мастер разрешит замены: вопросы, которых сейчас нет.
   * @param {any} hero @param {LevelDraft} dr @returns {Question[]}
   */
  const offer = (hero, dr) => {
    if (opt(hero, 'swaps')) return [];
    return keep(hero, 'offer' + JSON.stringify(entryOf(dr)), () => {
      const may = { ...hero, house: { ...hero.house, opt: { ...hero.house?.opt, swaps: true } } };
      const now = new Set(questions(hero, dr).map((q) => q.id));
      return questions(may, dr).filter((q) => q.kind === 'swap' && !now.has(q.id));
    });
  };

  /**
   * Замены на уровне, который уже взят (мастер разрешил их позже, или игрок о них не знал). Меняется только замена и
   * выборы, которые она открыла; хиты, характеристики и прежние ответы стоят.
   * @param {any} hero @param {number} n уровень героя
   */
  const past = (hero, n) => keep(hero, 'past' + n, () => {
    const e = hero.build.lv[n - 1];
    /** Герой, каким он был перед этим уровнем. @type {any} */
    const then = { ...hero, build: { ...hero.build, lv: hero.build.lv.slice(0, n - 1) } };
    const end = was(hero);
    /** Что у героя сейчас по выбору c, без того, что взяла сама эта замена. @param {string} c @param {any} sw */
    const later = (c, sw) => (end.picked.get(c) || []).filter((/** @type {string} */ x) => x !== sw?.in);
    /** @param {LevelDraft} dr */
    const list = (dr) => questions(then, dr).filter((q) => (q.kind === 'swap' ? true : q.id !== 'hp' && q.kind !== 'sub' && q.kind !== 'asi' && q.kind !== 'plus' && !q.auto && (e.picks?.[q.id] === undefined || (/** @type {any} */ (q).about && !q.done)))).map((q) => {
      // взамен повторного берут то, чего у героя нет и теперь: навык со следующих уровней второй раз не взять
      if (q.kind !== 'swap' && /** @type {any} */ (q).about) {
        const now = before(hero), own = asList(e.picks?.[q.id]), skills = !!(/** @type {any} */ (q).data.from.skills);
        const has = (/** @type {string} */ id) => !own.includes(id) && (skills ? (now.skills?.[id]?.prof ?? 0) >= 1 : !!now.prof?.tools?.includes(id));
        return lazy({ ...q }, 'options', () => q.options.map((o) => (o.ok && has(o.id) ? { ...o, ok: false, why: 'уже владеете' } : o)));
      }
      if (q.kind !== 'swap' || !q.from) return q;
      const c = q.id.slice(5).split('@')[0];
      const old = (e.swap || []).find((/** @type {any} */ x) => x.c === c);
      const have = new Set([...later(c, old), ...(old ? [old.out] : [])]);
      // заменённое позже уже не поменять, а взятое позже второй раз не взять
      const one = { ...q, from: R.choices.has(c) ? q.from.filter((x) => have.has(x.id)) : q.from };
      const src = q;
      return lazy(one, 'options', () => src.options.filter((o) => !R.choices.has(c) || !later(c, old).includes(o.id)));
    }).filter((q) => q.kind !== 'swap' || q.from?.length);
    return {
      hero: then, entry: e,
      start: () => start(then, e.cls, e, true),
      questions: list,
      /** @param {LevelDraft} dr */
      finish: (dr) => {
        const left = list(dr).find((q) => q.need && !q.done);
        const now = entryOf(dr);
        /** @type {any} */
        const entry = { ...e, picks: now.picks || {} };
        if (now.swap) entry.swap = now.swap; else delete entry.swap;
        if (!Object.keys(entry.picks).length) delete entry.picks;
        if (left) return { entry, problems: [`${left.title}: ${left.todo || 'выберите ответ'}`] };
        const old = new Set(checkHero(hero, R));
        const bad = checkHero({ ...hero, build: { ...hero.build, lv: hero.build.lv.map((/** @type {any} */ x, /** @type {number} */ i) => (i === n - 1 ? entry : x)) } }, R).filter((x) => x.startsWith('build') && !old.has(x));
        return { entry, problems: bad.length ? ['Эта замена не сходится с тем, что вы выбрали на следующих уровнях: выберите другую'] : [], raw: bad };
      },
    };
  });

  /** Имя варианта по id. @param {any} from @param {string} id */
  const nameOf = (from, id) => {
    if (from?.spells) return R.spells.get(id)?.n || id;
    if (from?.grp) return R.options.get(id)?.n || id;
    if (from?.opts) return from.opts.find((/** @type {any} */ o) => o.id === id)?.n || id;
    if (from?.skills) return D.SKILLS[id]?.n || id;
    if (from?.langs) return D.LANGS[id] || id;
    if (from?.tools) return R.items.get(id)?.n || id;
    if (from?.feats || from?.asi) return R.feats.get(id)?.n || id;
    if (from?.creatures) return R.creatures.get(id)?.n || id;
    if (from?.dmg) return /** @type {Record<string, string>} */ (D.DAMAGE)[id] || id;
    return id;
  };

  // ——— вопросы ———
  /** Все вопросы нового уровня по порядку. @param {any} hero @param {LevelDraft} dr @returns {Question[]} */
  const questions = (hero, dr) => keep(hero, 'q' + JSON.stringify(dr), () => {
    const cls = R.classes.get(dr.cls);
    const k = nextK(hero, dr.cls);
    /** @type {Question[]} */
    const qs = [];
    // хиты
    const avg = Math.floor(cls.hd / 2) + 1;
    const onlyAvg = !!hero.house?.rules?.hp_avg;
    qs.push({
      id: 'hp', kind: 'hp', title: 'Хиты нового уровня', n: 1, value: dr.hp, rec: 'avg', need: true, die: cls.hd, roll: dr.roll,
      done: dr.hp !== null,
      options: [
        { id: 'avg', n: `Среднее: ${avg}`, ok: true, v: avg },
        { id: 'roll', n: dr.roll ? `Выпало: ${dr.roll}` : `Бросить к${cls.hd}`, ok: !onlyAvg, why: onlyAvg ? 'Мастер велел брать среднее.' : undefined, v: dr.roll ?? undefined },
      ],
      todo: dr.hp === null ? 'Возьмите среднее или бросьте кость.' : undefined,
    });
    // подкласс
    if (k === cls.sub.at) {
      const subs = subsOf(hero, cls.id);
      qs.push({
        id: 'sub', kind: 'sub', title: cls.sub.n, n: 1, value: dr.sub, rec: null, need: true, done: !!dr.sub,
        options: subs.map((s) => ({ id: s.id, n: s.n, ok: true })), ...(subs.some((s) => s.off) ? { about: EVEN } : {}),
        todo: dr.sub ? undefined : 'Выберите, куда растёт ваш класс.',
      });
      if (!dr.sub) return qs; // выборы подкласса появятся после выбора
    }
    qs.push(...pickQuestions(hero, dr));
    return qs;
  });
  /** Вопросы о выборах: уровня или создания. @param {any} hero @param {LevelDraft} dr @returns {Question[]} */
  const pickQuestions = (hero, dr) => {
    /** @type {Question[]} */
    const qs = [];
    const wk = walk(hero, dr);
    const q = inOrder(planOf(hero, dr, wk.w));
    for (const d of q) {
      if (d.from?.asi) qs.push(asiQuestion(hero, dr, d, wk));
      else {
        qs.push(dueQuestion(hero, dr, d, wk));
        if (d.from?.feats) {
          const p = plusQuestion(hero, dr, d);
          if (p) qs.push(p);
        }
      }
      const raw = dr.picks[d.id];
      if (d.from?.asi && raw?.feat) {
        const p = plusQuestion(hero, dr, d);
        if (p) qs.push(p);
      }
    }
    if (!dr.born) qs.push(...swapQuestions(hero, dr, q));
    return qs;
  };

  /**
   * Что ещё бывает, но мир героя этого не предлагает (как outside в create.js): экран показывает отдельно, взять можно.
   * @param {any} hero @param {LevelDraft} dr @param {string} id вопрос @param {'options'|'feats'} [what] feats — черты вместо характеристик
   * @returns {Option[]}
   */
  const outside = (hero, dr, id, what = 'options') => {
    if (!campaignOf(R, hero.camp)) return [];
    /** @param {any} h @returns {Option[]} */
    const opts = (h) => /** @type {any} */ (questions(h, dr).find((q) => q.id === id))?.[what] || [];
    const own = new Set(opts(hero).map((o) => o.id));
    return opts(anywhere(hero)).filter((o) => !own.has(o.id));
  };

  // ——— ответы ———
  /**
   * Ответ на вопрос. hp: 'avg' | 'roll' (выпавшее) | число (бросили за столом); sub: id; выбор: id или список;
   * asi: {ab:{…}} или {feat}; plus:<id>: {ab:{…}}; swap:<id>: {out, in} или null.
   * @param {any} hero @param {LevelDraft} dr @param {string} id @param {any} v @returns {LevelDraft}
   */
  const answer = (hero, dr, id, v) => {
    /** @type {LevelDraft} */
    const t = { ...dr, picks: { ...dr.picks }, swap: { ...dr.swap } };
    if (id === 'hp') {
      const hd = R.classes.get(t.cls)?.hd || 0;
      const only = !!hero.house?.rules?.hp_avg;
      if (v === 'avg') { t.hp = 'avg'; delete t.own; }
      else if (v === 'roll' && t.roll) { t.hp = t.roll; delete t.own; }
      else if (Number.isInteger(v) && v >= 1 && v <= hd && !only) { t.hp = v; if (v === t.roll) delete t.own; else t.own = true; }
      return t;
    }
    if (id === 'sub') {
      if (t.sub !== v) t.picks = {};
      t.sub = v || null;
      return prune(hero, t);
    }
    if (id.startsWith('plus:')) {
      const key = id.slice(5);
      const fid = featOf(t.picks[key]);
      if (!fid) return t;
      const isAsi = !!dues(hero, t).find((d) => d.id === key)?.from?.asi;
      t.picks[key] = v && Object.keys(v).length ? { feat: fid, ab: v } : isAsi ? { feat: fid } : fid;
      return t;
    }
    if (id.startsWith('swap:')) {
      const key = id.slice(5);
      if (v && (v.out || v.in)) {
        t.swap[key] = { out: v.out, in: v.in };
        // одна замена за уровень на всех: выбрали эту — та снимается; готовую снимает только готовая: до этого ничего не решено
        if (!key.includes('@')) for (const other of Object.keys(t.swap)) if (other !== key && (v.in || !t.swap[other].in) && !other.includes('@') && swapGroup(hero, t, other) === swapGroup(hero, t, key)) delete t.swap[other];
      }
      else delete t.swap[key];
      return prune(hero, t);
    }
    const d = dues(hero, t).find((x) => x.id === id);
    if (!d) return t;
    if (v === undefined || v === null || (Array.isArray(v) && !v.length)) delete t.picks[id];
    else if (d.from?.asi) t.picks[id] = v.feat ? withOnly(v.feat) : { ab: v.ab || {} };
    else if (d.from?.feats) t.picks[id] = typeof v === 'string' && onlyAb(v) ? withOnly(v) : v;
    else t.picks[id] = d.n === 1 && Array.isArray(v) ? v[0] : v;
    return prune(hero, t);
  };

  /** Прибавка черты, где выбирать нечего (Артистичный: только Харизма). @param {string} fid @returns {Record<string, number>|null} */
  const onlyAb = (fid) => {
    const a = R.feats.get(fid)?.asi;
    return a && a.from.length === a.n ? Object.fromEntries(a.from.map((/** @type {string} */ x) => [x, 1])) : null;
  };
  /** @param {string} fid */
  const withOnly = (fid) => ({ feat: fid, ...(onlyAb(fid) ? { ab: onlyAb(fid) } : {}) });

  /**
   * Выбор, где выбирать нечего: вариантов ровно столько, сколько нужно (второй вариант — из необязательного правила,
   * а мастер его не включил). Такой ответ ставится сам, и экран о нём не спрашивает.
   * @param {any} hero @param {any} d @returns {string[]|null}
   */
  const onlyWay = (hero, d) => {
    if (!d.from?.opts) return null;
    const ids = enough((even) => d.from.opts.filter((/** @type {any} */ o) => allowed(hero, o, even)), d.n).map((/** @type {any} */ o) => o.id);
    return ids.length === d.n ? ids : null;
  };

  /** Убрать ответы на выборы, которых больше нет, и ответить там, где выбирать нечего. @param {any} hero @param {LevelDraft} dr */
  const prune = (hero, dr) => {
    // ответ открывает новый выбор, а тот — следующий: пока есть что менять
    for (let i = 0; i < 6; i++) {
      const now = dues(hero, dr);
      const ids = new Set([...now.map((d) => d.id), ...(dr.born ? bornPlus(hero).map((f) => f.id) : [])]);
      const gone = Object.keys(dr.picks).filter((key) => !ids.has(key));
      for (const key of gone) delete dr.picks[key];
      let put = false;
      for (const d of now) {
        const way = dr.picks[d.id] === undefined ? onlyWay(hero, d) : null;
        if (way) { dr.picks[d.id] = d.n === 1 ? way[0] : way; put = true; }
        if (d.from?.asi && dr.picks[d.id] === undefined && !dr.born && inNums(hero)) { dr.picks[d.id] = { ab: {} }; put = true; }
        // черта другого года стала поднимать характеристику, и выбирать не из чего: «+1» встаёт сам
        const fid = d.from?.asi || d.from?.feats ? featOf(dr.picks[d.id]) : undefined, ab = fid && onlyAb(fid);
        if (ab && JSON.stringify(dr.picks[d.id]?.ab) !== JSON.stringify(ab)) { dr.picks[d.id] = { feat: fid, ab }; put = true; }
      }
      if (!gone.length && !put) break;
    }
    // вынужденная замена больше не нужна: дар договора оставили прежним или сменили это же воззвание сами
    const forced = Object.keys(dr.swap).filter((c) => c.includes('@'));
    if (forced.length) {
      const need = new Set(stale(hero, dr).filter((x) => dr.swap[x.ch]?.out !== x.id).map((x) => `${x.ch}@${x.id}`));
      for (const c of forced) if (!need.has(c)) delete dr.swap[c];
    }
    return dr;
  };

  /**
   * Бросок кости хитов без ядра (создание героя сразу высоким уровнем, проверки): один раз за уровень. На листе кость
   * бросает ядро (level.roll) — кубик летит на экране, выпавшее ложится в запись героя.
   * @param {any} hero @param {LevelDraft} dr @param {(n: number) => number} [src] кубик: 0…n−1
   */
  const rollHp = (hero, dr, src = cryptoSource) => {
    if (dr.roll || hero.house?.rules?.hp_avg) return dr;
    const hd = R.classes.get(dr.cls).hd;
    const roll = src(hd) + 1;
    return { ...dr, roll, hp: roll };
  };

  // ——— что нового ———
  /**
   * Что изменится в листе от нового уровня (grown.js). Ответов ещё нет — то, что даст сам уровень.
   * @param {any} hero @param {LevelDraft} dr @returns {import('./grown.js').Grown | null}
   */
  const diff = (hero, dr) => keep(hero, 'diff' + JSON.stringify(entryOf(dr)), () => {
    const b = after(hero, dr);
    return b ? grown(before(hero), b, { rules: R, cls: dr.cls, k: nextK(hero, dr.cls), chosen: chosenSpells(hero, dr) }) : null;
  });
  /** Модификатор Телосложения своего тела: в облике зверя хиты уровня всё равно свои. @param {any} hero @param {any} sheet лист этого героя */
  const conOf = (hero, sheet) => (hero.state?.form ? derive({ ...hero, state: { ...hero.state, form: undefined } }, R) : sheet).mod?.con ?? 0;
  /**
   * Из чего складывается прибавка хитов уровня. got — кость; con — Телосложение за этот уровень; past — Телосложение выросло,
   * и прошлые уровни прибавили задним числом; more — остальное: умения, черты, раса. Хиты не выбраны — как при среднем.
   * @param {any} hero @param {LevelDraft} dr @returns {{got: number, con: number, past: number, more: number} | null}
   */
  const hpParts = (hero, dr) => {
    const a = before(hero), b = after(hero, dr);
    if (!b) return null;
    const c0 = conOf(hero, a), c1 = conOf(withLevel(hero, dr), b);
    /** Хиты одного уровня, как в листе (derive.js): хотя бы 1. @param {any} e @param {number} i @param {number} con */
    const one = (e, i, con) => Math.max(1, bare(e, i) + con);
    const bare = (/** @type {any} */ e, /** @type {number} */ i) => { const hd = R.classes.get(e.cls)?.hd ?? 0; return i === 0 ? hd : e.hp === 'avg' ? hdAvg(hd) : Number(e.hp) || 0; };
    const lv = hero.build.lv, got = bare(entryOf(dr), lv.length);
    const con = one(entryOf(dr), lv.length, c1) - got;
    const past = lv.reduce((/** @type {number} */ s, /** @type {any} */ e, /** @type {number} */ i) => s + one(e, i, c1) - one(e, i, c0), 0);
    return { got, con, past, more: b.hp.max - a.hp.max - got - con - past };
  };
  /** Заклинания, выбранные в черновике рукой. @param {any} hero @param {LevelDraft} dr @returns {string[]} */
  const chosenSpells = (hero, dr) => [...Object.values(dr.picks).flatMap((v) => asList(v).filter((x) => typeof x === 'string')), ...Object.values(dr.swap).map((s) => s?.in)].filter((id) => R.spells.has(id));

  /**
   * Что изменит один ответ: разница листа с ним и без него.
   * @param {any} hero @param {LevelDraft} dr @param {string} id @param {any} v @returns {import('./grown.js').Grown | null}
   */
  const effect = (hero, dr, id, v) => keep(hero, `eff${id}=${JSON.stringify(v)}` + JSON.stringify(entryOf(dr)), () => {
    const a = after(hero, without(dr, id));
    const b = after(hero, answer(hero, dr, id, v));
    return a && b ? grown(a, b, { rules: R }) : null;
  });

  /**
   * Что даёт новый уровень, коротко: умения, хиты было → стало, бонус мастерства, ячейки.
   * @param {any} hero @param {LevelDraft} dr
   */
  const gains = (hero, dr) => {
    const k = nextK(hero, dr.cls);
    const g = diff(hero, dr);
    const slots = (/** @type {any} */ s) => (s?.slots || []).map((/** @type {any} */ x) => x.max);
    const a = before(hero), b = after(hero, dr) || a;
    return {
      cls: dr.cls, k, lvl: hero.build.lv.length + 1,
      feats: (g?.feats || []).map((f) => ({ id: f.id, n: f.n, from: f.kind === 'race' ? 'race' : f.kind === 'subclass' ? /** @type {string} */ (subOf(hero, dr, f.cls)) : f.cls || f.from })),
      hp: { from: a.hp.max, to: b.hp.max, sure: dr.hp !== null },
      pb: { from: a.pb, to: b.pb },
      slots: { from: slots(a), to: slots(b) },
      pact: g?.pact ? { n: g.pact.n.to, lvl: g.pact.lvl.to } : null,
    };
  };

  /**
   * Запись уровня и что в ней не так. problems пусто → можно отдавать в ядро (level.up {entry}).
   * @param {any} hero @param {LevelDraft} dr
   */
  const finish = (hero, dr) => keep(hero, 'fin' + JSON.stringify(dr), () => {
    const qs = questions(hero, dr);
    const left = qs.filter((x) => x.need && !x.done);
    const entry = entryOf(dr);
    if (left.length) return { entry, problems: left.map((x) => `${x.title}: ${x.todo || 'выберите ответ'}`) };
    const old = new Set(checkHero(hero, R));
    const here = `build.lv[${hero.build.lv.length}]`;
    // смотрим на саму запись: состояние (подготовленное, книгу, действующее) под новый уровень подгонит ядро (core/level-fit.js)
    const errs = checkHero(withLevel(hero, dr), R).filter((e) => e.startsWith(here) || (e.startsWith('build') && !old.has(e)));
    return { entry, problems: errs.map((e) => {
      // на экран не попадают пути записи: «build.lv[13].picks…» → какой ответ поменять
      const at = /\.picks\.([\w-]+)/.exec(e)?.[1];
      const q = qs.find((x) => x.id === at) || (/\.swap\[/.test(e) ? qs.find((x) => x.kind === 'swap' && x.value) : undefined);
      return `${q?.title || 'Новый уровень'}: ответ не сходится с правилами, выберите другой`;
    }), raw: errs };
  });

  /**
   * Вопросы уже взятых уровней, на которые ответа ещё нет: правила стола поменялись, и умение с прежнего уровня теперь просит
   * выбрать («Первобытное знание»: навык; «Освоенное оружие»: умение уже первого уровня; черта 2024 года: «+1 к чему»).
   * lvl 0 — ответы создания (черта варианта человека). set — ответы, где выбирать не из чего: их не спрашивают, но отдают вместе
   * со всеми. Всё уходит вместе с решением: table.set {…, picks: {уровень: {выбор: ответ}}}; ответ на plus:<выбор> ложится в сам
   * выбор, {feat, ab} (lateAnswer).
   * @param {any} hero герой, каким он станет @returns {Array<{lvl: number, qs: Question[], set: Record<string, any>}>}
   */
  const late = (hero) => [null, ...hero.build.lv].flatMap((/** @type {any} */ e, /** @type {number} */ lvl) => {
    const then = lvl ? { ...hero, build: { ...hero.build, lv: hero.build.lv.slice(0, lvl - 1) } } : hero, was0 = (lvl ? e : hero.build).picks || {};
    const dr = lvl ? start(then, e.cls, e, true) : prune(hero, { v: 1, born: true, cls: '', hp: 'avg', roll: null, sub: null, picks: structuredClone(was0), swap: {} });
    // взятая черта остаётся, даже если её требование теперь другое: заново спрашивают не её, а только то, чего не хватает
    const qs = (lvl ? questions(then, dr) : [...bornAsks(hero), ...pickQuestions(hero, dr)]).filter((q) => q.need && !q.done && (q.kind === 'plus' || (q.kind === 'pick' && !(q.data?.from?.feats && q.value))));
    const set = Object.fromEntries(Object.entries(dr.picks).filter(([k, v]) => JSON.stringify(v) !== JSON.stringify(was0[k])));
    return qs.length || Object.keys(set).length ? [{ lvl, qs, set }] : [];
  });

  /** @type {{rules: any, classes: typeof classes, start: typeof start, questions: typeof questions, outside: typeof outside, answer: typeof answer, rollHp: typeof rollHp, rolled: typeof rolled, gains: typeof gains, diff: typeof diff, hpParts: typeof hpParts, effect: typeof effect, before: typeof before, after: typeof after, finish: typeof finish, offer: typeof offer, past: typeof past, late: typeof late, nameOf: typeof nameOf, nextK: typeof nextK}} */
  const L = { rules: R, classes, start, questions, outside, answer, rollHp, rolled, gains, diff, hpParts, effect, before, after, finish, offer, past, late, nameOf, nextK };
  // у героя может быть свой стол (правила 2024 года у одной вещи, книга, которую не берут): уровень считают по его набору
  if (R.table) for (const [k, f] of Object.entries(L)) {
    if (typeof f !== 'function' || k === 'nameOf') continue;
    /** @type {any} */ (L)[k] = (/** @type {any} */ hero, /** @type {any[]} */ ...a) => {
      const own = tableOf(R, hero);
      return own === R ? /** @type {any} */ (f)(hero, ...a) : /** @type {any} */ (tableLeveler(own))[k](hero, ...a);
    };
  }
  return L;
}

/** Механика уровня каждого стола: она помнит посчитанное. @type {WeakMap<object, any>} */
const byTable = new WeakMap();
/**
 * Чего решение стола ещё просит: вопросы (late) и ответы, которые уже есть. Ответ открывает новый вопрос (другой список в
 * «Посвящённом в магию» — его заговоры), поэтому после каждого ответа спрашивают снова. Где выбирать не из чего, ответ встаёт сам.
 * Что герой не выбрал ещё до решения, сюда не входит: об этом спрашивают в других местах.
 * @param {any} rules @param {any} hero герой сейчас @param {{edition?: string, house?: any}} turn каким станет стол (Tables.turn)
 * @param {Record<string, any>} [picks] уже отвеченное {уровень: {выбор: ответ}}
 * @returns {{picks: Record<string, any>, late: Array<{lvl: number, qs: Question[]}>, then: any}}
 */
export function tableAsks(rules, hero, turn, picks = {}) {
  const L = tableLeveler(rules), had = new Set(L.late(hero).flatMap((x) => x.qs.map((q) => `${x.lvl} ${q.id} ${q.n}`)));
  for (let i = 0; ; i++) {
    const then = withPicks({ ...hero, ...turn }, picks), all = L.late(then);
    const own = all.filter((x) => Object.keys(x.set).length);
    if (!own.length || i > 5) return { picks, then, late: all.map((x) => ({ lvl: x.lvl, qs: x.qs.filter((q) => !had.has(`${x.lvl} ${q.id} ${q.n}`)) })).filter((x) => x.qs.length) };
    picks = { ...picks };
    for (const { lvl, set } of own) picks[lvl] = { ...picks[lvl], ...set };
  }
}

/**
 * Ответ на вопрос из late так, как он лежит в записи: [выбор, ответ]. У «+1 к чему» он живёт в самом выборе черты, у прибавок создания —
 * сам по себе. Характеристика, названная дважды, растёт на 2.
 * @param {Question} q @param {string[]} v выбранное @returns {[string, any]}
 */
export const lateAnswer = (q, v) => {
  if (q.kind !== 'plus') return [q.id, q.n === 1 ? v[0] : v];
  /** @type {Record<string, number>} */
  const ab = {};
  for (const a of v) ab[a] = (ab[a] || 0) + 1;
  return [q.id.slice(5), q.feat ? { feat: q.feat, ab } : ab];
};

/** @param {any} rules @returns {ReturnType<typeof leveler>} */
export function tableLeveler(rules) {
  let L = byTable.get(rules);
  if (!L) byTable.set(rules, (L = leveler(rules)));
  return L;
}
