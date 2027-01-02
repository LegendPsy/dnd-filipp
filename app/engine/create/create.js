// Создание героя (этап E1): черновик, вопросы по девяти шагам, ответы, советы, честные броски, итоговая запись.
// Без DOM и без случайности внутри: кубик приходит снаружи (src), как в ядре.
// Что выбирать, говорит формат (heroPlan), правильность — checkHero: создание правил не дублирует.
//
//   const c = creator(bundle, { quick });
//   let d = c.start({ books: 'all', house: {} });
//   c.questions(d)            → вопросы по порядку шагов, у каждого варианты, совет, ответ
//   d = c.answer(d, 'class', 'sorcerer')
//   d = c.advise(d, 'scores')  → ответ советом: сменится класс или раса, совет пересчитается (ответ игрока — никогда)
//   d = c.roll(d)             → бросок 4к6 ×6 (один раз; переиграть нельзя)
//   c.status(d)               → шаги (мир и девять шагов героя): пропущен, готов, что осталось
//   c.finish(d)               → { hero, problems } — запись для store.createHero

import * as D from '../format/dict.js';
import { makeRules, eachFeature } from '../format/check.js';
import { newOnList, walkHero, heroPlan, checkHero, castOf, maxSpellLvl, raceLangs, grpFits } from '../format/hero.js';
import { derive } from '../core/derive.js';
import { cryptoSource } from '../core/dice.js';
import { stepsOf } from './steps.js';
import { enough, EVEN, mayTake, offered, shown, tableOf, campaignOf } from '../format/allow.js';
import { beings } from '../format/kin.js';
import { GEN, rollSix, poolOf, spread, buySuggest, scoresProblem } from './scores.js';
import { gearQuestions, gearItems, hasCoins, parseMoney, rollGold as rollGoldDice, handsFor } from './equip.js';
import { prepPlan } from './prep.js';
import { uselessOf, wantsProf, NEED_PROF } from './useless.js';

/** Вопрос, где вариант один. */
const ONLY = 'Черта здесь одна, выбирать не нужно. Прочтите, что она даёт, и нажмите «Дальше».';
/** Характеристика заклинаний черты или расы. */
const HIGHEST = 'Берите ту, что у героя будет выше: от неё зависит, как часто эти заклинания срабатывают.';
/** Выбирают характеристику заклинаний (rules/2014/feats/parts.js, abPick). @param {any} d */
const abChoice = (d) => d.n === 1 && d.from?.opts?.length > 1 && d.from.opts.every((/** @type {any} */ o) => o.data?.ab && o.id === `${d.id}-${o.data.ab}`);

/** Какое оружие советовать из «любого»: по пользе новичку, одноручное раньше. */
const GEAR_PREF = ['longsword', 'warhammer', 'rapier', 'mace', 'spear', 'handaxe', 'shortsword', 'quarterstaff', 'light-crossbow'];

/** Отчёт для пробного прохода формата (ошибки нужны, только чтобы понять, годится ли вариант). */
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
 * off — стол этого не берёт, но без него отвечать нечем (allow.js, enough)
 * @typedef {{id: string, n: string, ok: boolean, why?: string, off?: boolean}} Option
 * @typedef {{
 *   id: string, step: import('./steps.js').StepId, kind: string, title: string, n: number,
 *   options: Option[], value: any, rec: any, need: boolean, done: boolean, ask?: string, todo?: string, about?: string, flex?: boolean, from?: any, cls?: string, far?: Option[]
 * }} Question
 * Стол на выбор в первом вопросе: id, имя, слова; edition и house — его правила. Список даёт экран (ui/create/desks.js), без него вопроса нет.
 * @typedef {{id: string, n: string, s?: string, edition?: string, house: any}} Desk
 * @typedef {{
 *   v: 1, desk?: string|null, books: 'all'|string[], house: any, camp?: string|null,
 *   cls: string|null, sub: string|null, race: string|null, rsub: string|null, bg: string|null,
 *   gen: string|null, base: Record<string, number>|null, rolls: Array<{dice:number[], drop:number, total:number}>|null,
 *   picks0: Record<string, any>, picks1: Record<string, any>,
 *   gear: {mode: 'kit'|'gold'|null, pick: Record<string, any>, gold: {dice:number[], gp:number}|null},
 *   name: string, portrait: string|null, vibe?: boolean|null, prep?: Record<string, string[]>,
 *   adv?: Record<string, 0|1>, lvl?: number, sum?: boolean, edition?: string
 * }} Draft adv — чей ответ: 1 поставил совет, 0 дал (или убрал) сам игрок; lvl — с какого уровня начинает (нет — с 1); sum — вписанные числа уже готовые;
 *   edition — основа правил стола (нет — как у набора), исключения из неё лежат в house.mix
 */

/** Последний уровень героя. */
export const MAX_LVL = D.XP_LEVELS.length;

/**
 * @param {any} from правила: набор (RulesBundle) или уже собранные (makeRules, makeTables) @param {{quick?: Record<string, any>, desks?: Desk[]}} [opt]
 */
export function creator(from, opt = {}) {
  const set = from?.classes instanceof Map ? from : makeRules(from);
  if (!set.table) return creating(set, opt);
  // у черновика свой стол (house.mix, edition): вопросы задаёт набор, собранный для него
  /** @type {WeakMap<object, ReturnType<typeof creating>>} */
  const by = new WeakMap();
  const at = (/** @type {any} */ dr) => {
    const r = tableOf(set, dr);
    let C = by.get(r);
    if (!C) by.set(r, (C = creating(r, opt)));
    return C;
  };
  const C = at({});
  /** @type {ReturnType<typeof creating>} */
  const out = { ...C, start: (o) => at(o || {}).start(o), rulesOf: (dr) => at(dr).rules };
  for (const k of /** @type {const} */ (['questions', 'outside', 'advise', 'roll', 'status', 'stops', 'finish', 'preview', 'heroOf'])) {
    /** @type {any} */ (out)[k] = (/** @type {Draft} */ dr, /** @type {any[]} */ ...a) => /** @type {any} */ (at(dr))[k](dr, ...a);
  }
  // новые правила: ответы, которых за этим столом больше нет, снимаются, советы пересматриваются
  const reseat = (/** @type {Draft} */ d0, /** @type {any} */ house, /** @type {any} */ edition, /** @type {any} */ desk, /** @type {0|1} */ by = 0) => {
    const { edition: _e, ...rest } = structuredClone(d0);
    const dr = { ...rest, ...(edition ? { edition } : {}), house: house || {} };
    return at(dr).answer(dr, 'table', desk, by);
  };
  out.table = (d0, cmd) => reseat(d0, set.table?.set(d0, cmd), d0.edition, 'own');
  out.answer = (d0, id, v, by) => {
    const desk = id === 'table' ? opt.desks?.find((x) => x.id === v) : undefined;
    return desk ? reseat(d0, structuredClone(desk.house), desk.edition, v, by) : at(d0).answer(d0, id, v, by);
  };
  return out;
}

/** Создание по одному собранному набору. @param {any} rules @param {{quick?: Record<string, any>, desks?: Desk[]}} opt */
function creating(rules, opt) {
  const bundle = rules.bundle;
  /** Советы класса: у записи другого года свои, остальным — общие (opt.quick). @param {string | null | undefined} cls @returns {any} */
  const quickOf = (cls) => rules.classes.get(cls || '')?.quick || opt.quick?.[cls || ''];
  /** Прибавки и черту даёт предыстория: о ней спрашивают раньше расы. */
  const bgFirst = rules.play?.origin === 'bg';

  // ——— откуда каждый выбор: шаг и имя ———
  /** @type {Map<string, {c: any, step: import('./steps.js').StepId}>} */
  const choices = new Map();
  /** @param {any[]|undefined} list @param {import('./steps.js').StepId} step */
  const addChoices = (list, step) => {
    for (const c of list || []) if (!choices.has(c.id)) choices.set(c.id, { c, step });
  };
  for (const r of bundle.races || []) {
    addChoices(r.choose, 'race');
    for (const s of r.subs || []) addChoices(s.choose, 'race');
  }
  for (const g of bundle.backgrounds || []) addChoices(g.choose, 'past');
  eachFeature(bundle, (f, owner) => {
    /** @type {Record<string, import('./steps.js').StepId>} */
    const by = { race: 'race', bg: 'past', class: 'class', subclass: 'source' };
    addChoices(f.choose, by[owner.kind] || 'class');
  });

  /**
   * На каком шаге спрашивать выбор. Выбор внутри выбора (руна у черты) спрашивают там же, где сам выбор: иначе вопрос
   * появлялся на шаге, который игрок уже прошёл.
   * @param {any} d Due @param {any[]} all все выборы черновика @returns {import('./steps.js').StepId}
   */
  const stepOf = (d, all) => {
    const f = d.from || {};
    if (f.spells) return 'magic';
    if (f.skills || f.langs || f.tools || wantsProf(f)) return 'skills';
    if (d.cls && d.id === `${d.cls}-skills`) return 'skills';
    const up = d.up && all.find((x) => x.id === d.up);
    if (up) return stepOf(up, all);
    return choices.get(d.id)?.step || (d.cls ? 'class' : 'race');
  };
  /** Выборы по порядку, вложенные сразу за своим. @param {any[]} all */
  const nested = (all) => {
    /** @type {any[]} */
    const out = [];
    /** @param {any} d */
    const add = (d) => {
      out.push(d);
      for (const x of all) if (x.up === d.id && x.lv === d.lv) add(x);
    };
    for (const d of all) if (!d.up) add(d);
    return out;
  };
  /** @param {any} d Due */
  const titleOf = (d) => {
    if (d.cls && d.id === `${d.cls}-skills`) return 'Навыки класса';
    return choices.get(d.id)?.c.n || d.id;
  };

  /** Мир героя прячет запись (её нет в выборах вовсе). @param {Draft} dr @param {any} rec @param {string} [inherit] @param {string} [race] @param {boolean} [even] и то, чего стол не берёт */
  const inCamp = (dr, rec, inherit, race, even) => shown(dr, rules, rec, { inherit, race, even });
  /** Тот же черновик без мира: мир прячет, но не запрещает (взять чужое можно с согласия мастера). @param {Draft} dr @returns {Draft} */
  const anywhere = (dr) => (dr.camp ? { ...dr, camp: null } : dr);
  const hasCamps = (rules.campaigns?.size || 0) > 1;

  /** Запись включена: книга, необязательное правило, мир героя. @param {Draft} dr @param {any} rec @param {string} [inherit] @param {boolean} [even] */
  const allowed = (dr, rec, inherit, even) => mayTake(dr, rules, rec, { inherit, even });
  /**
   * Кто ты (класс, подкласс, раса, разновидность, предыстория): на такой вопрос отвечают обязательно, пустым стол его не оставит.
   * @param {Draft} dr @param {any[]} recs @param {(r: any) => {inherit?: string, race?: string}} [o] @returns {Option[]}
   */
  const offer = (dr, recs, o = () => ({})) => enough((even) => recs.filter((r) => inCamp(dr, r, o(r).inherit, o(r).race, even))
    .map((r) => ({ id: r.id, n: r.n, ok: allowed(dr, r, o(r).inherit, even), ...(r.off ? { off: true } : {}) })));
  /** @param {Draft} dr @param {string | null | undefined} cls */
  const subsOf = (dr, cls) => offer(dr, [...rules.subclasses.values()].filter((s) => s.cls === cls));
  /** @param {Draft} dr @param {any} race */
  const kinsOf = (dr, race) => offer(dr, race?.subs || [], () => ({ inherit: race.book, race: race.id }));
  /** @param {Draft} dr */
  const classesOf = (dr) => offer(dr, [...rules.classes.values()]);
  /** @param {Draft} dr */
  const racesOf = (dr) => offer(dr, [...rules.races.values()], (r) => ({ race: r.id }));
  /** @param {Draft} dr */
  const bgsOf = (dr) => offer(dr, [...rules.backgrounds.values()]);

  // ——— черновик → запись героя ———
  /** Числа вписаны готовыми: в них уже есть и раса, и уровни (format/hero.js, inBase). @param {Draft} dr */
  const ownNums = (dr) => dr.gen === 'manual' && !!dr.sum;
  /** @param {Draft} dr @param {boolean} [real] */
  const heroOf = (dr, real) => {
    /** @type {Record<string, number>} */
    const ten = {};
    for (const a of D.ABILITIES) ten[a] = 10;
    /** @type {any} */
    const lv1 = dr.cls ? { cls: dr.cls, hp: 'max', picks: dr.picks1 } : null;
    if (lv1 && dr.sub) lv1.sub = dr.sub;
    /** @type {any} */
    const build = {
      gen: dr.gen && dr.base ? dr.gen : 'manual', base: dr.base || ten,
      race: dr.race || '', bg: dr.bg || '', picks: dr.picks0, lv: lv1 ? [lv1] : [],
    };
    if (dr.rsub) build.sub = dr.rsub;
    if (ownNums(dr)) { build.now = dr.lvl ?? 1; build.sum = true; }
    /** @type {any} */
    const who = { name: dr.name || (real ? '' : 'черновик') };
    if (dr.portrait) who.portrait = dr.portrait;
    /** @type {any} */
    const hero = {
      fmt: 1, id: 'new', edition: rules.edition, books: dr.books, who, build,
      state: { hp: { cur: 0, temp: 0 } }, bag: { items: [], money: {} },
    };
    if (dr.house && Object.keys(dr.house).length) hero.house = dr.house;
    if (dr.camp && rules.campaigns?.has(dr.camp)) hero.camp = dr.camp;
    return hero;
  };

  /** Выборы формата одним списком: lv 0 — при создании (раса, предыстория), 1 — на 1 уровне класса. @param {any[][]} plan @returns {any[]} */
  const duesOf = (plan) => [0, 1].flatMap((lv) => (plan[lv] || []).map((d) => ({ ...d, lv })));
  /** @param {Draft} dr */
  const dues = (dr) => {
    const all = duesOf(heroPlan(heroOf(dr), rules));
    return { d0: all.filter((d) => !d.lv), d1: all.filter((d) => d.lv) };
  };

  // ——— чем герой уже владеет ———
  /** Род владения: выбор, умение, что говорить, ключ замены повтора. */
  const KINDS = /** @type {const} */ ({
    skill: { from: 'skills', mod: /^skill\.prof\.([a-z]+)$/, dup: 'dup-skill' },
    tool: { from: 'tools', mod: /^prof\.tool\.([a-z-]+)$/, dup: 'dup-tool' },
    lang: { from: 'langs', mod: /^lang\.([a-z-]+)$/, dup: '' },
  });
  /** @param {any} d Due @param {keyof typeof KINDS} kind */
  const isKind = (d, kind) => !!d.from?.[KINDS[kind].from] || (kind === 'skill' && d.cls && d.id === `${d.cls}-skills`);
  /**
   * Откуда у героя владения и языки (без ответа на вопрос skip): id → источник словами. Источники те же, что у самого
   * формата: класс, предыстория, раса и всё, что дали умения и черты.
   * @param {Draft} dr @param {keyof typeof KINDS} kind @param {string} [skip]
   */
  const hadOf = (dr, kind, skip) => {
    const K = KINDS[kind];
    /** @type {Map<string, string>} */
    const had = new Map();
    const race = dr.race ? rules.races.get(dr.race) : null;
    const rsub = race?.subs?.find((/** @type {any} */ s) => s.id === dr.rsub);
    const bg = dr.bg ? rules.backgrounds.get(dr.bg) : null;
    const cls = dr.cls ? rules.classes.get(dr.cls) : null;
    const w = walkHero(heroOf(dr), rules, new Sink());
    if (kind === 'lang') for (const l of raceLangs(race, rsub)) had.set(l, `уже знаете: ${race.n}`);
    if (kind === 'tool') for (const x of cls?.prof?.tools || []) had.set(x, `даёт класс «${cls.n}»`);
    for (const x of bg?.[K.from] || []) had.set(x, kind === 'lang' ? `уже знаете: ${bg.n}` : `даёт предыстория «${bg.n}»`);
    for (const o of w.owned) {
      if (skip && o.ch === skip) continue;
      for (const m of o.f.mods || []) {
        const x = K.mod.exec(m.k);
        if (x && !m.if) had.set(x[1], `даёт «${o.f.n}»`);
      }
    }
    for (const d of duesOf(w.plan)) {
      if (d.id === skip || !isKind(d, kind)) continue;
      for (const x of asList((d.lv ? dr.picks1 : dr.picks0)[d.id])) had.set(x, `уже выбран: «${titleOf(d)}»`);
    }
    if (K.dup && skip !== K.dup) for (const x of asList(dr.picks0[K.dup])) had.set(x, 'уже выбран взамен повтора');
    return { had, dups: kind === 'lang' ? 0 : w.dups[kind] };
  };

  // ——— варианты выбора ———
  /**
   * Предыстория, чьи вещи и деньги получит герой: своя, а у «Своей предыстории» (kit) — выбранная ответом gear:kit.
   * @param {Draft} dr @returns {any}
   */
  const kitOf = (dr) => {
    const bg = dr.bg ? rules.backgrounds.get(dr.bg) : null;
    return bg?.kit ? rules.backgrounds.get(dr.gear.pick['gear:kit']) || null : bg;
  };
  /** Чьё снаряжение можно взять в «Свою предысторию». @param {Draft} dr */
  const kits = (dr) => enough((even) => [...rules.backgrounds.values()].filter((g) => !g.kit && allowed(dr, g, undefined, even)));

  /** Кандидаты выбора по его источнику. @param {Draft} dr @param {any} d @param {boolean} [even] и то, чего стол не берёт @returns {any[]} */
  const candidates = (dr, d, even) => {
    const f = d.from;
    // вариант со своей книгой (умение чужой предыстории) виден там же, где видна эта книга
    if (f.opts) return f.opts.filter((/** @type {any} */ o) => allowed(dr, o, undefined, even)).map((/** @type {any} */ o) => ({ id: o.id, n: o.n }));
    if (f.grp) return [...rules.options.values()].filter((o) => o.grp === f.grp && grpFits(f, o.id, dr.cls ? { [dr.cls]: 1 } : {}, o) && allowed(dr, o, undefined, even)).map((o) => ({ id: o.id, n: o.n }));
    if (f.skills) return (f.skills === 'any' ? Object.keys(D.SKILLS) : f.skills).map((/** @type {string} */ s) => ({ id: s, n: D.SKILLS[s]?.n || s }));
    if (f.langs) return (f.langs === 'any' ? D.ANY_LANGS : f.langs).map((/** @type {string} */ s) => ({ id: s, n: D.LANGS[s] || s }));
    if (f.tools) {
      return offered(rules.items, even)
        .filter((it) => it.cat === 'tool' && (Array.isArray(f.tools) ? f.tools.includes(it.id) : f.tools === 'any' || it.kind === f.tools))
        .map((it) => ({ id: it.id, n: it.n }));
    }
    if (f.dmg) return f.dmg.map((/** @type {string} */ t) => ({ id: t, n: /** @type {Record<string,string>} */ (D.DAMAGE)[t] || t }));
    if (f.feats) {
      return [...rules.feats.values()]
        .filter((x) => (f.feats === 'any' || f.feats.includes(x.id)) && allowed(dr, x, undefined, even))
        .map((x) => ({ id: x.id, n: x.n }));
    }
    if (f.creatures) return beings(rules, f.creatures).filter((c) => c.type === f.creatures.type).map((c) => ({ id: c.id, n: c.n }));
    if (f.spells) {
      let lvls = Array.isArray(f.spells.lvl) ? f.spells.lvl : [];
      if (f.spells.lvl === 'slot' || f.spells.lvl === 'slot+0') {
        const max = maxSpellLvl(castOf(rules, d.cls || '', dr.sub || undefined), d.cls ? rules.classes.get(d.cls) : null, d.k);
        lvls = Array.from({ length: max }, (_, i) => i + 1);
        if (f.spells.lvl === 'slot+0') lvls.unshift(0);
      }
      const h = heroOf(dr), listed = newOnList(h, rules, d, walkHero(h, rules, new Sink()));
      return [...rules.spells.values()]
        .filter((s) => lvls.includes(s.lvl) && allowed(dr, s, undefined, even) && listed(s))
        .sort((a, b) => a.lvl - b.lvl || String(a.n).localeCompare(String(b.n), 'ru'))
        .map((s) => ({ id: s.id, n: s.n, lvl: s.lvl }));
    }
    return [];
  };

  /**
   * Годится ли каждый кандидат: пробный проход формата с этим ответом.
   * @param {Draft} dr @param {any} d @param {Array<{id:string, value?:any}>} cands
   * @returns {Set<string>} id, которые формат отверг
   */
  const rejected = (dr, d, cands) => {
    const out = new Set();
    const f = d.from;
    if (f.skills || f.langs || f.dmg) return out; // список точный, проверять нечего
    for (const c of cands) {
      /** @type {Draft} */
      const t = { ...dr, picks0: { ...dr.picks0 }, picks1: { ...dr.picks1 } };
      (d.lv ? t.picks1 : t.picks0)[d.id] = c.value !== undefined ? c.value : d.n === 1 ? c.id : [c.id];
      const sink = new Sink();
      walkHero(heroOf(t), rules, sink);
      const mark = `«${c.id}»`;
      if (sink.errs.some((e) => e.includes(`.${d.id}`) && e.includes(mark))) out.add(c.id);
    }
    return out;
  };

  /** Запись ответа, о которой решает стол. @param {any} f from выбора @param {any} id @returns {any} */
  const recOf = (f, id) => (f?.opts ? f.opts.find((/** @type {any} */ o) => o.id === id)
    : (f?.feats ? rules.feats : f?.spells ? rules.spells : f?.grp ? rules.options : f?.tools ? rules.items : undefined)?.get(id));
  /** Ответ на выбор списком. @param {any} v */
  const asList = (v) => (v === undefined || v === null ? [] : Array.isArray(v) ? v : [v]);
  /** id черты из ответа: 'lucky' или {feat:'observant', ab:{…}}. @param {any} v @returns {string|undefined} */
  const featId = (v) => (typeof v === 'string' ? v : v && typeof v === 'object' && !Array.isArray(v) ? v.feat : undefined);
  /** Выбор черты требует черт, а их в наборе нет: такую расу или предысторию пока не выбрать. @param {any} rec */
  const wantsFeat = (rec) => {
    const own = [...(rec?.choose || []), ...(rec?.feats || []).flatMap((/** @type {any} */ f) => f.choose || [])];
    return own.some((c) => c.from?.feats && candidatesOfFeats(c.from.feats) === 0);
  };
  /** @param {'any'|string[]} list */
  const candidatesOfFeats = (list) => [...rules.feats.values()].filter((x) => list === 'any' || list.includes(x.id)).length;
  /** Закрыть вариант, которому нужны ещё не внесённые черты. @param {Option} o @param {any} rec @returns {Option} */
  const noFeat = (o, rec) => (o.ok && wantsFeat(rec) ? { ...o, ok: false, why: 'Черты ещё не внесены в приложение: выберите другой вариант, этот откроется вместе с ними.' } : o);
  /** Хранить: один — строкой, несколько — списком. @param {any} d @param {string[]} list */
  const store = (d, list) => (d.n === 1 ? list[0] : list);

  /** Порядок характеристик по важности для класса. @param {Draft} dr */
  const abOrder = (dr) => {
    const q = quickOf(dr.cls);
    if (q?.ab) return q.ab;
    const c = dr.cls ? rules.classes.get(dr.cls) : null;
    /** @type {string[]} */
    const first = [];
    if (c?.cast?.ab) first.push(c.cast.ab);
    for (const a of Object.keys(c?.multi?.need?.score || {})) if (!first.includes(a)) first.push(a);
    for (const a of ['con', 'dex', 'wis', 'str', 'int', 'cha']) if (!first.includes(a)) first.push(a);
    return first;
  };

  /**
   * Совет для выбора формата.
   * @param {Draft} dr @param {any} d @param {Option[]} opts
   */
  const adviceFor = (dr, d, opts) => {
    const f = d.from;
    const ok = opts.filter((o) => o.ok);
    if (f.spells) {
      const own = quickOf(d.cls);
      const want = [...(own?.spells || []), ...(own?.more || [])];
      // сначала то, чего у героя ещё нет (заговор «Свет» Домен света даёт сам)
      const pick = want.filter((/** @type {string} */ id) => ok.some((o) => o.id === id && !o.why));
      return pick.length >= d.n ? store(d, pick.slice(0, d.n)) : null;
    }
    if (f.skills || (d.cls && d.id === `${d.cls}-skills`)) {
      const order = abOrder(dr);
      const want = quickOf(d.cls)?.skills || [];
      const sorted = [...ok].sort((a, b) => {
        const wa = want.includes(a.id) ? 0 : 1, wb = want.includes(b.id) ? 0 : 1;
        if (wa !== wb) return wa - wb;
        return order.indexOf(D.SKILLS[a.id]?.ab) - order.indexOf(D.SKILLS[b.id]?.ab);
      });
      return sorted.length >= d.n ? store(d, sorted.slice(0, d.n).map((o) => o.id)) : null;
    }
    if (wantsProf(f)) {
      const order = abOrder(dr), want = quickOf(dr.cls)?.skills || [];
      /** @param {Option} o */
      const skill = (o) => /^skill\.exp\.(.+)$/.exec(f.opts.find((/** @type {any} */ x) => x.id === o.id)?.mods?.[0]?.k)?.[1] || '';
      /** @param {Option} o */
      const rank = (o) => (want.includes(skill(o)) ? want.indexOf(skill(o)) : 100 + (order.indexOf(D.SKILLS[skill(o)]?.ab) + 7) % 7);
      return ok.length >= d.n ? store(d, [...ok].sort((a, b) => rank(a) - rank(b)).slice(0, d.n).map((o) => o.id)) : null;
    }
    if (f.langs || f.tools) return ok.length >= d.n ? store(d, ok.slice(0, d.n).map((o) => o.id)) : null;
    if ((f.feats || f.opts?.length === 1) && ok.length === 1) return ok[0].id; // черта названа прямо — выбирать не из чего
    if (abChoice(d)) {
      // та, от которой колдует класс; иначе та, которую подняли предыстория или раса; иначе первая по важности для класса
      const cast = rules.classes.get(dr.cls)?.cast?.ab, order = abOrder(dr), pluses = Object.values(dr.picks0).filter((v) => v && typeof v === 'object' && !Array.isArray(v));
      const up = (/** @type {string} */ a) => pluses.reduce((n, v) => n + (Number(/** @type {any} */ (v)[a]) || 0), 0);
      const rank = (/** @type {Option} */ o) => { const a = o.id.slice(d.id.length + 1); return (a === cast ? 0 : 100) + (3 - up(a)) * 10 + order.indexOf(a); };
      return [...ok].sort((a, b) => rank(a) - rank(b))[0]?.id ?? null;
    }
    return null; // кто ты (происхождение, стиль, вид урона) — решает игрок
  };

  /** Заклинания, которые у героя есть и без ответа на выбор d: id → его характеристика заклинаний. @param {Draft} dr @param {any} d */
  const knownSpells = (dr, d) => {
    /** @type {Map<string, string|undefined>} */
    const out = new Map();
    for (const s of sheetWithout(dr, d)?.spells || []) out.set(s.id, s.ab);
    return out;
  };
  /** Лист черновика без ответа на выбор d (черновик неполный и лист не посчитался — null). @param {Draft} dr @param {any} d @returns {any} */
  const sheetWithout = (dr, d) => {
    const key = d.lv ? 'picks1' : 'picks0';
    const { [d.id]: _own, ...rest } = dr[key];
    try {
      return derive(heroOf({ ...dr, [key]: rest }), rules);
    } catch {
      return null;
    }
  };

  /**
   * Кандидаты, которые правила разрешают и которые не заводят в тупик, и почему нельзя дать тот или иной ответ.
   * @param {Draft} dr @param {any} d @returns {{cands: any[], why: Map<string, string>}}
   */
  const fitting = (dr, d) => {
    /** @type {Map<string, string>} */
    const why = new Map();
    const cands = enough((even) => candidates(dr, d, even), d.n, (list) => {
      const bad = rejected(dr, d, list);
      const out = list.filter((c) => !bad.has(c.id) && !deadEnd(dr, d, c.id));
      for (const [id, x] of blocked(dr, d, out)) why.set(id, x);
      return { free: out.filter((c) => !why.has(c.id)).length, out };
    });
    return { cands, why };
  };
  /**
   * Вариант задаёт свой вопрос, а отвечать на него нечем: черта из книги, которой в этом мире нет.
   * @param {Draft} dr @param {any} d @param {string} id
   */
  const deadEnd = (dr, d, id) => {
    return (recOf(d.from, id)?.choose || []).some((/** @type {any} */ c) => c.from?.feats && !candidates(dr, { ...d, from: c.from }, true).length);
  };
  /**
   * Что выбрать нельзя и почему: этим герой уже владеет, это уже знает, компетентность без владения. Заклинание закрыто,
   * когда такое же с той же характеристикой уже есть: второе место ничего не даст.
   * @param {Draft} dr @param {any} d @param {Array<{id: string}>} cands @returns {Map<string, string>}
   */
  const blocked = (dr, d, cands) => {
    for (const kind of /** @type {Array<keyof typeof KINDS>} */ (Object.keys(KINDS))) if (isKind(d, kind)) return hadOf(dr, kind, d.id).had;
    const f = d.from || {};
    if (f.spells) {
      const know = knownSpells(dr, d);
      const own = rules.choices.get(d.id)?.c.ab;
      const ab = D.ABILITIES.includes(own) ? own : d.cls ? castOf(rules, d.cls, dr.sub || undefined)?.ab : undefined;
      return new Map(cands.filter((c) => ab && know.get(c.id) === ab).map((c) => [c.id, 'у вас уже есть']));
    }
    if (!f.dmg && !f.opts?.some((/** @type {any} */ o) => o.mods?.some((/** @type {any} */ m) => /^(skill|tool)\./.test(m.k)))) return new Map();
    const sh = sheetWithout(dr, d);
    return sh ? uselessOf(f, cands, sh) : new Map();
  };

  /**
   * Черта, которую обещает предыстория, уже пришла от расы: выбирать нечего, но сказать об этом надо.
   * @param {any} d @param {any[]} all @returns {Question}
   */
  const gotQuestion = (d, all) => ({
    id: d.id, step: stepOf(d, all), kind: 'pick', from: d.from, title: titleOf(d), n: 0, rec: null, need: true, done: true, value: undefined,
    options: d.from.feats.map((/** @type {string} */ id) => ({ id, n: rules.feats.get(id)?.n || id, ok: false, why: 'у вас уже есть' })),
    about: 'Эта черта у вас уже есть, а взять её можно один раз. Хотите две разные: выберите другую черту у расы.',
  });

  /**
   * Вопрос по выбору формата.
   * @param {Draft} dr @param {any} d @param {any[]} all все выборы черновика @returns {Question}
   */
  const dueQuestion = (dr, d, all) => {
    if (d.got) return gotQuestion(d, all);
    // то, что правила не разрешают (не тот список, книга выключена), не показываем вовсе
    const { cands, why } = fitting(dr, d);
    // свободных не хватает (нужны два языка из трёх, а два герой знает): повтор книга не запрещает, выбирать есть из чего
    const lack = cands.filter((c) => !why.has(c.id)).length < d.n && !wantsProf(d.from);
    const know = d.from?.spells ? knownSpells(dr, d) : null;
    const opts = cands.map((c) => {
      /** @type {Option} */
      const o = { ...c, ok: true };
      if (why.has(c.id)) {
        o.ok = lack;
        o.why = /** @type {string} */ (why.get(c.id));
      } else if (know?.has(c.id)) o.why = 'у вас уже есть';
      return o;
    });
    const raw = (d.lv ? dr.picks1 : dr.picks0)[d.id];
    const value = d.from?.feats ? featId(raw) : raw;
    const have = asList(value).length;
    return {
      id: d.id, cls: d.cls, step: stepOf(d, all), kind: 'pick', from: d.from, title: titleOf(d), n: d.n, options: opts, value,
      rec: adviceFor(dr, d, opts), need: true, done: have === d.n,
      todo: have === d.n ? undefined : d.n - have === 1 ? 'Выберите ещё один вариант.' : `Выберите ещё ${d.n - have}.`,
      // предыстория даёт именно эту черту: выбора нет, но что она даёт, прочесть надо здесь
      ...(cands.some((c) => recOf(d.from, c.id)?.off) ? { about: EVEN } : d.from?.feats && opts.length === 1 && !d.cls ? { about: ONLY } : abChoice(d) ? { about: HIGHEST } : {}),
    };
  };

  /**
   * Полуторная черта (+1 к характеристике и умение): после выбора черты — вопрос «+1 к чему».
   * @param {Draft} dr @param {any} d @param {import('./steps.js').StepId} step @returns {Question|null}
   */
  const halfFeatQuestion = (dr, d, step) => {
    const raw = (d.lv ? dr.picks1 : dr.picks0)[d.id];
    const f = rules.feats.get(featId(raw) || '');
    if (!f?.asi) return null;
    const v = raw && typeof raw === 'object' ? raw.ab : undefined;
    const order = abOrder(dr);
    const recAb = [...f.asi.from].sort((a, b) => order.indexOf(a) - order.indexOf(b)).slice(0, f.asi.n);
    return {
      id: `plus:${d.id}`, step, kind: 'plus', title: f.n, n: f.asi.n, value: v,
      rec: Object.fromEntries(recAb.map((a) => [a, 1])), need: true, flex: false,
      options: f.asi.from.map((/** @type {string} */ a) => ({ id: a, n: D.ABILITY_NAMES[a], ok: true })),
      done: !!v && Object.keys(v).length === f.asi.n,
    };
  };

  /**
   * Одно и то же владение пришло дважды (PHB, гл. 4): вместо повтора берут любое другое того же рода.
   * @param {Draft} dr @param {'skill'|'tool'} kind @returns {Question|null}
   */
  const dupQuestion = (dr, kind) => {
    const id = KINDS[kind].dup;
    const { had, dups } = hadOf(dr, kind, id);
    if (dups < 1) return null;
    const v = dr.picks0[id];
    const order = abOrder(dr);
    const all = kind === 'skill' ? Object.keys(D.SKILLS).map((s) => ({ id: s, n: D.SKILLS[s].n })) : enough((even) => candidates(dr, { from: { tools: 'any' } }, even), dups, (l) => ({ free: l.filter((o) => !had.has(o.id)).length, out: l }));
    const options = all.map((/** @type {{id: string, n: string}} */ o) => ({ ...o, ok: !had.has(o.id), why: had.get(o.id) }));
    const ok = options.filter((/** @type {Option} */ o) => o.ok);
    if (kind === 'skill') ok.sort((/** @type {Option} */ a, /** @type {Option} */ b) => order.indexOf(D.SKILLS[a.id].ab) - order.indexOf(D.SKILLS[b.id].ab));
    return {
      id, step: 'skills', kind: 'pick', from: { [KINDS[kind].from]: 'any' }, title: D.DUP_CHOICES[id].n, n: dups, value: v,
      rec: ok.slice(0, dups).map((/** @type {Option} */ o) => o.id), need: true, options, done: asList(v).length === dups,
      about: `${kind === 'skill' ? 'Один и тот же навык пришёл' : 'Владение одним и тем же инструментом пришло'} дважды. По правилам вместо повтора берут любой другой.`,
    };
  };

  // ——— вопросы ———
  /** Все вопросы черновика в порядке шагов. @param {Draft} dr @returns {Question[]} */
  const questions = (dr) => {
    /** @type {Question[]} */
    const qs = [];
    /** @param {Omit<Question, 'done'> & {done?: boolean}} q */
    const push = (q) => qs.push({ done: q.value !== undefined && q.value !== null && q.value !== '', ...(q.options.some((o) => o.off) ? { about: EVEN } : {}), ...q });
    const cls = dr.cls ? rules.classes.get(dr.cls) : null;
    const race = dr.race ? rules.races.get(dr.race) : null;
    const bg = dr.bg ? rules.backgrounds.get(dr.bg) : null;
    const { d0, d1 } = dues(dr);
    const all = nested([...d0, ...d1]);
    const pickQs = all.flatMap((d) => {
      const q = dueQuestion(dr, d, all);
      const half = d.from?.feats ? halfFeatQuestion(dr, d, q.step) : null;
      return half ? [q, half] : [q];
    });
    /** @param {string} step */
    const picksOf = (step) => pickQs.filter((q) => q.step === step);

    // 0 правила: от них зависит, что предложат все следующие вопросы
    if (opt.desks) {
      push({
        id: 'table', step: hasCamps ? 'world' : 'class', kind: 'table', title: 'Правила', ask: 'По каким правилам играет ваша компания?', n: 1, value: dr.desk ?? null,
        rec: null, need: true, options: opt.desks.map((x) => ({ id: x.id, n: x.n, s: x.s, ok: true })),
      });
    }
    // 0 мир: что мастер разрешает (только если в правилах есть миры)
    if (hasCamps) {
      push({
        id: 'camp', step: 'world', kind: 'camp', title: 'Мир или приключение', n: 1, value: dr.camp ?? null, rec: 'any', need: true,
        options: [...rules.campaigns.values()].map((c) => ({ id: c.id, n: c.n, ok: true })),
      });
    }
    // с какого уровня: обычно с первого, поэтому ответ уже стоит; уровни выше спрашивают тут же (now.js)
    push({
      id: 'level', step: hasCamps ? 'world' : 'class', kind: 'level', title: 'Начальный уровень', ask: 'С какого уровня начинаете?', n: 1, value: dr.lvl ?? 1, rec: null, need: true,
      options: Array.from({ length: MAX_LVL }, (_, i) => ({ id: String(i + 1), n: String(i + 1), ok: true })),
    });
    // 1 класс
    push({
      id: 'class', step: 'class', kind: 'class', title: 'Класс', n: 1, value: dr.cls, rec: null, need: true,
      options: classesOf(dr),
    });
    qs.push(...picksOf('class'));
    // 2 источник силы (подкласс на 1 уровне)
    if (cls && cls.sub.at === 1) {
      push({
        id: 'sub', step: 'source', kind: 'sub', title: cls.sub.n, n: 1, value: dr.sub, rec: null, need: true,
        options: subsOf(dr, cls.id),
      });
      qs.push(...picksOf('source'));
    }
    /** Прибавки на выбор от расы и предыстории. О них спрашивают после чисел: видно, что поднимаешь, а в готовых числах они уже есть. @type {Question[]} */
    const later = [];
    /** «+2 и +1 на выбор»: прибавки, которые раздаёт игрок. @param {any[]} feats умения расы или предыстории @param {import('./steps.js').StepId} step откуда прибавка */
    const pluses = (feats, step) => {
      for (const f of feats) {
        if (!f.asi || ownNums(dr)) continue;
        const v = dr.picks0[f.id];
        const order = abOrder(dr);
        const top = [...f.asi.from].sort((a, b) => order.indexOf(a) - order.indexOf(b));
        later.push({
          id: `plus:${f.id}`, step: 'abilities', kind: 'plus', title: f.n, n: f.asi.n, value: v,
          // предыстория поднимает главное сразу на 2: с ней это единственная прибавка к главной характеристике класса
          rec: step === 'past' && f.asi.flex ? { [top[0]]: 2, [top[1]]: 1 } : Object.fromEntries(top.slice(0, f.asi.n).map((a) => [a, 1])), need: true,
          options: f.asi.from.map((/** @type {string} */ a) => ({ id: a, n: D.ABILITY_NAMES[a], ok: true })),
          flex: !!f.asi.flex,
          done: !!v && (Object.keys(v).length === f.asi.n || (!!f.asi.flex && Object.keys(v).length === 2)),
        });
      }
    };
    // 3 род
    const askRace = () => {
      push({
        id: 'race', step: 'race', kind: 'race', title: 'Раса', n: 1, value: dr.race, rec: null, need: true,
        options: racesOf(dr).map((o) => noFeat(o, rules.races.get(o.id))),
      });
      if (race?.subs?.length) {
        push({
          id: 'race-sub', step: 'race', kind: 'race-sub', title: 'Разновидность', n: 1, value: dr.rsub, rec: null, need: true,
          options: kinsOf(dr, race),
        });
      }
      const rsub = race?.subs?.find((/** @type {any} */ s) => s.id === dr.rsub);
      pluses([...(race?.feats || []), ...(rsub?.feats || [])], 'race');
      qs.push(...picksOf('race'));
    };
    // прошлое
    const askPast = () => {
      const qbg = quickOf(dr.cls)?.bg;
      push({
        id: 'bg', step: 'past', kind: 'bg', title: 'Предыстория', n: 1, value: dr.bg,
        rec: qbg && rules.backgrounds.has(qbg) && allowed(dr, rules.backgrounds.get(qbg)) ? qbg : null, need: true,
        options: bgsOf(dr).map((o) => noFeat(o, rules.backgrounds.get(o.id))),
      });
      pluses(bg?.feats || [], 'past');
      qs.push(...picksOf('past'));
    };
    // откуда прибавки, о том и спрашивают раньше: предыстория или раса
    if (bgFirst) askPast();
    askRace();
    // 4 характеристики
    push({
      id: 'gen', step: 'abilities', kind: 'gen', title: 'Как получить характеристики', n: 1, value: dr.gen, rec: 'array', need: true,
      options: Object.entries(GEN).map(([id, g]) => ({ id, n: g.n, ok: true, why: g.about })),
    });
    if (dr.gen) {
      const pool = poolOf(dr.gen, dr.rolls || undefined);
      const order = abOrder(dr);
      const rec = dr.gen === 'buy' ? buySuggest(order) : pool ? spread(pool, order) : null;
      const prob = scoresProblem(dr.gen, dr.base, dr.rolls || undefined);
      push({
        id: 'scores', step: 'abilities', kind: 'scores', title: 'Характеристики', n: 6, value: dr.base, rec, need: true,
        options: D.ABILITIES.map((a) => ({ id: a, n: D.ABILITY_NAMES[a], ok: true })),
        done: !prob, todo: prob || undefined, about: dr.gen === 'roll' && !dr.rolls ? 'Бросьте кубики.' : undefined,
      });
    }
    qs.push(...later);
    // 5 прошлое
    if (!bgFirst) askPast();
    // 6 умения
    // компетентность — после всего, чем герой владеет: удвоить можно только своё
    qs.push(...picksOf('skills').filter((q) => !wantsProf(q.from)));
    for (const kind of /** @type {Array<'skill'|'tool'>} */ (['skill', 'tool'])) {
      const q = dupQuestion(dr, kind);
      if (q) push(q);
    }
    qs.push(...picksOf('skills').filter((q) => wantsProf(q.from)));
    // 7 магия
    qs.push(...picksOf('magic'));
    // заклинания на первый день у готовящих классов (жрец, друид, волшебник, изобретатель): иначе новый герой
    // начинает с «подготовлено 0» и готовит только после «Отдохнуть ночь»
    for (const p of prepPlans(dr)) {
      const n = Math.min(p.max, p.options.length);
      if (n < 1) continue;
      const v = asList(dr.prep?.[p.cls]);
      push({
        id: `prep:${p.cls}`, step: 'magic', kind: 'pick', title: 'Заклинания на первый день', n, value: v.length ? v : undefined,
        rec: prepAdvice(p, n), need: true, done: v.length === n,
        options: p.options.map((o) => ({ id: o.id, n: o.n, lvl: o.lvl, ok: true })),
        todo: v.length === n ? undefined : n - v.length === 1 ? 'Выберите ещё одно заклинание.' : `Выберите ещё ${n - v.length}.`,
        about: [
          `${p.n} каждое утро выбирает, какие заклинания готовы на день; утром после долгого отдыха выбор можно поменять.`,
          p.always.length ? `Всегда готовы и в счёт не идут: ${p.always.map((s) => s.n).join(', ')}.` : '',
        ].filter(Boolean).join(' '),
      });
    }
    // 8 снаряжение
    if (cls) {
      // деньги — один из вариантов самого набора: отдельно о них не спрашивают
      if (!hasCoins(cls.equip)) push({
        id: 'gear-mode', step: 'gear', kind: 'gear-mode', title: 'Снаряжение', n: 1, value: dr.gear.mode, rec: 'kit', need: true,
        options: [
          { id: 'kit', n: 'Набор класса и предыстории', ok: true },
          { id: 'gold', n: `Золото вместо набора (${cls.gold || '—'})`, ok: !!cls.gold },
        ],
      });
      if (gearMode(dr) === 'kit') {
        if (bg?.kit) {
          const v = dr.gear.pick['gear:kit'];
          const q0 = quickOf(dr.cls)?.bg;
          const from = kits(dr);
          push({
            id: 'gear:kit', step: 'gear', kind: 'bg', title: 'Снаряжение какой предыстории', n: 1, value: v,
            rec: from.some((g) => g.id === q0) ? q0 : from[0]?.id ?? null, need: true, options: from.map((g) => ({ id: g.id, n: g.n, ok: true })),
          });
        }
        const shut = shutGear(dr);
        for (const [src, list] of /** @type {Array<[string, any[]]>} */ ([['cls', cls.equip || []], ['bg', kitOf(dr)?.equip || []]])) {
          for (const g of gearQuestions(src, list, dr.gear.pick, rules, dr.picks0)) {
            const v = dr.gear.pick[g.id];
            push({
              id: g.id, step: 'gear', kind: g.kind === 'or' ? 'gear-or' : 'gear-any', title: g.kind === 'or' ? 'Что из этого' : 'Какую вещь', n: 1,
              value: v, rec: gearRec({ ...g, options: g.options.filter((o) => !shut.has(`${g.id}=${o.id}`)) }), need: true,
              options: g.options.map((o) => ({ ...o, ok: !shut.has(`${g.id}=${o.id}`), why: shut.get(`${g.id}=${o.id}`) })),
              todo: g.options.length ? undefined : 'Таких вещей пока нет в правилах приложения.',
            });
          }
        }
      }
      if (gearMode(dr) === 'gold') {
        push({
          id: 'gold', step: 'gear', kind: 'gold', title: 'Начальное золото', n: 1, value: dr.gear.gold, rec: null, need: true, options: [],
          todo: dr.gear.gold ? undefined : 'Бросьте кубики золота.',
        });
      }
    }
    // 9 имя
    push({ id: 'name', step: 'name', kind: 'text', title: 'Имя', n: 1, value: dr.name, rec: null, need: true, options: [], todo: dr.name ? undefined : 'Напишите имя.' });
    push({ id: 'portrait', step: 'name', kind: 'portrait', title: 'Портрет', n: 1, value: dr.portrait, rec: null, need: false, options: [] });

    for (const q of qs) if (!q.done && !q.todo && q.need) q.todo = q.n > 1 && q.kind !== 'scores' ? `Выберите ${q.n}.` : 'Выберите ответ.';
    return qs;
  };

  /**
   * Что ещё бывает, но мир героя этого не предлагает: те же варианты вопроса без мира. Экран показывает их отдельно («Не из этого
   * мира»), взять можно: мастер вправе разрешить. Советы их не предлагают.
   * @param {Draft} dr @param {string} id вопрос @returns {Option[]}
   */
  const outside = (dr, id) => {
    if (!dr.camp || !campaignOf(rules, dr.camp)) return [];
    /** @param {Draft} x */
    const opts = (x) => questions(x).find((q) => q.id === id)?.options || [];
    const own = new Set(opts(dr).map((o) => o.id));
    return opts(anywhere(dr)).filter((o) => !own.has(o.id));
  };

  /** Чем герой владеет: класс вместе с доменом, расой и чертой. @param {Draft} dr @returns {{armor: string[], weapons: string[]}} */
  const profsOf = (dr) => {
    try {
      return derive(heroOf(dr), rules).prof;
    } catch {
      return (dr.cls && rules.classes.get(dr.cls)?.prof) || { armor: [], weapons: [] };
    }
  };
  /**
   * Варианты набора класса, которые книга даёт только владеющим («кольчуга, если владеете»): «вопрос=вариант» → почему закрыт.
   * @param {Draft} dr @returns {Map<string, string>}
   */
  const shutGear = (dr) => {
    /** @type {Map<string, string>} */
    const out = new Map();
    const p = profsOf(dr);
    ((dr.cls && rules.classes.get(dr.cls)?.equip) || []).flat().forEach((/** @type {any} */ e, /** @type {number} */ i) => {
      (e.or || []).forEach((/** @type {any[]} */ alt, /** @type {number} */ j) => {
        for (const x of alt) {
          const it = x.id ? rules.items.get(x.id) : null;
          const no = it?.cat === 'armor' ? !p.armor.includes(it.armor?.cat) : it?.cat === 'shield' ? !p.armor.includes('shield')
            : it?.cat === 'weapon' ? !p.weapons.includes(it.weapon.cat) && !p.weapons.includes(it.id) : false;
          if (no) out.set(`gear:cls:${i}=${j}`, 'вы этим не владеете');
        }
      });
    });
    return out;
  };

  /** Набор или золото вместо него. Деньги внутри набора — значит, набор. @param {Draft} dr */
  const gearMode = (dr) => (hasCoins(dr.cls ? rules.classes.get(dr.cls)?.equip : []) ? 'kit' : dr.gear.mode);

  /** Совет для «любое оружие»: одноручное, которое идёт со щитом (иначе первым по алфавиту выходила алебарда). @param {any} g */
  const gearRec = (g) => {
    const ids = g.options.map((/** @type {any} */ o) => o.id);
    if (g.kind !== 'or') for (const w of GEAR_PREF) if (ids.includes(w)) return w;
    return ids[0] ?? null;
  };

  // ——— заклинания на первый день ———
  /** Готовящие классы черновика (пусто, пока класс не выбран или лист не считается). @param {Draft} dr */
  const prepPlans = (dr) => {
    if (!dr.cls) return [];
    try {
      return prepPlan(heroOf(dr), rules);
    } catch {
      return [];
    }
  };
  /** Совет: сначала заклинания из quick[класс].prep по порядку, недостающее — по списку. @param {any} p @param {number} n */
  const prepAdvice = (p, n) => {
    const ids = p.options.map((/** @type {any} */ o) => o.id);
    const want = (quickOf(p.cls)?.prep || []).filter((/** @type {string} */ x) => ids.includes(x));
    const rest = ids.filter((/** @type {string} */ x) => !want.includes(x));
    return [...want, ...rest].slice(0, n);
  };

  // ——— ответы ———
  /** Новый черновик. @param {{books?: 'all'|string[], house?: any, camp?: string, edition?: string}} [o] @returns {Draft} */
  const start = (o = {}) => ({
    ...(o.edition ? { edition: o.edition } : {}),
    v: 1, books: o.books || 'all', house: o.house || {}, camp: o.camp && rules.campaigns?.has(o.camp) ? o.camp : null,
    cls: null, sub: null, race: null, rsub: null, bg: null, gen: null, base: null, rolls: null,
    picks0: {}, picks1: {}, gear: { mode: null, pick: {}, gold: null }, name: '', portrait: null, prep: {}, adv: {},
  });

  /** Ответ выбора, которого в мире героя или за этим столом нет (черта, заклинание, вариант). @param {Draft} dr @param {any} d Due @param {any} id */
  const hiddenPick = (dr, d, id) => {
    const rec = typeof id === 'string' ? recOf(d.from, id) : null;
    return !!rec && !allowed(dr, rec) && !fitting(dr, d).cands.some((c) => c.id === id);
  };

  /**
   * Убрать ответы, которые после изменения больше не нужны или больше не годятся.
   * @param {Draft} dr @param {string} [just] вопрос, на который только что ответили: его слово последнее
   * @param {boolean} [moved] сменился мир: снимается и то, чего в новом нет. В прежнем мире взятое с согласия мастера остаётся
   */
  const prune = (dr, just, moved) => {
    const seen = () => (moved ? dr : anywhere(dr));
    for (let pass = 0; pass < 3; pass++) {
      const { d0, d1 } = dues(dr);
      let changed = false;
      for (const [picks, list, extra] of /** @type {Array<[Record<string, any>, any[], string[]]>} */ ([
        [dr.picks0, d0, bornAsi(dr).map((f) => f.id).concat('dup-skill', 'dup-tool')],
        [dr.picks1, d1, []],
      ])) {
        for (const key of Object.keys(picks)) {
          const d = list.find((x) => x.id === key);
          if (!d) {
            if (!extra.includes(key)) {
              delete picks[key];
              changed = true;
            }
            continue;
          }
          if (d.from?.feats) {
            const fid = featId(picks[key]) || '';
            if (hiddenPick(seen(), d, fid)) {
              delete picks[key];
              changed = true;
              continue;
            }
            if (rejected(dr, d, [{ id: fid, value: picks[key] }]).has(fid) && rejected(dr, d, [{ id: fid }]).has(fid)) {
              delete picks[key];
              changed = true;
            }
            continue;
          }
          const bad = rejected(dr, d, asList(picks[key]).map((id) => ({ id })));
          for (const x of asList(picks[key])) if (hiddenPick(seen(), d, x)) bad.add(x);
          // сменился домен, раса или навык: компетентность без владения и заклинание, которое герой теперь знает и так
          if (d.id !== just && (wantsProf(d.from) || d.from?.spells)) {
            for (const [x, why] of blocked(dr, d, asList(picks[key]).map((id) => ({ id })))) if (d.from.spells || why === NEED_PROF) bad.add(x);
          }
          const keep = asList(picks[key]).filter((x) => !bad.has(x)).slice(0, d.n);
          if (keep.length !== asList(picks[key]).length) {
            changed = true;
            if (keep.length) picks[key] = store(d, keep);
            else delete picks[key];
          }
        }
      }
      // прибавки, которых новая предыстория не даёт: у неё свои три характеристики
      for (const { id, asi } of bornAsi(dr)) {
        const v = dr.picks0[id];
        if (!v || Object.keys(v).every((a) => asi.from.includes(a))) continue;
        delete dr.picks0[id];
        changed = true;
      }
      // замены повторов: столько, сколько повторов, и только то, чего у героя теперь нет из другого места
      for (const kind of /** @type {Array<'skill'|'tool'>} */ (['skill', 'tool'])) {
        const id = KINDS[kind].dup;
        if (dr.picks0[id] === undefined) continue;
        const { had, dups } = hadOf(dr, kind, id);
        const keep = asList(dr.picks0[id]).filter((x) => !had.has(x)).slice(0, dups);
        if (keep.length === asList(dr.picks0[id]).length) continue;
        changed = true;
        if (keep.length) dr.picks0[id] = keep;
        else delete dr.picks0[id];
      }
      if (!changed) break;
    }
    // снаряжение: ответы на вопросы, которых больше нет
    const cls = dr.cls ? rules.classes.get(dr.cls) : null;
    const live = new Set();
    for (const key of shutGear(dr).keys()) {
      const [id, j] = key.split('=');
      if (dr.gear.pick[id] === j) for (const k of Object.keys(dr.gear.pick)) if (k === id || k.startsWith(`${id}.`)) delete dr.gear.pick[k];
    }
    if (dr.bg && rules.backgrounds.get(dr.bg)?.kit && kits(seen()).some((g) => g.id === dr.gear.pick['gear:kit'])) live.add('gear:kit');
    else delete dr.gear.pick['gear:kit'];
    for (const [src, list] of /** @type {Array<[string, any[]]>} */ ([['cls', cls?.equip || []], ['bg', kitOf(dr)?.equip || []]])) {
      for (const g of gearQuestions(src, list, dr.gear.pick, rules, dr.picks0)) {
        if (dr.gear.pick[g.id] !== undefined && !g.options.some((o) => o.id === String(dr.gear.pick[g.id]))) delete dr.gear.pick[g.id];
        live.add(g.id);
      }
    }
    for (const k of Object.keys(dr.gear.pick)) if (!live.has(k)) delete dr.gear.pick[k];
    // заклинания на первый день: другой класс, другая книга, меньше лимит — лишнее снимается
    if (dr.prep && Object.keys(dr.prep).length) {
      const plans = prepPlans(seen());
      /** @type {Record<string, string[]>} */
      const keep = {};
      for (const [k, list] of Object.entries(dr.prep)) {
        const p = plans.find((x) => x.cls === k);
        if (!p) continue;
        const ok = new Set(p.options.map((o) => o.id));
        const v = asList(list).filter((x) => ok.has(x)).slice(0, p.max);
        if (v.length) keep[k] = v;
      }
      dr.prep = keep;
    }
    return dr;
  };

  /** Выбор черты по id (для вопроса «+1» полуторной черты). @param {Draft} dr @param {string} id */
  const featChoice = (dr, id) => {
    const { d0: q0, d1: q1 } = dues(dr);
    const d = [...q0, ...q1].find((x) => x.id === id && x.from?.feats);
    return d ? { d, picks: d.lv ? dr.picks1 : dr.picks0 } : null;
  };

  /** Умения расы и предыстории с прибавками на выбор: ответ лежит под их id. @param {Draft} dr @returns {any[]} */
  const bornAsi = (dr) => {
    const race = dr.race ? rules.races.get(dr.race) : null;
    const rsub = race?.subs?.find((/** @type {any} */ s) => s.id === dr.rsub);
    return [race, rsub, dr.bg ? rules.backgrounds.get(dr.bg) : null].flatMap((x) => x?.feats || []).filter((f) => f.asi);
  };

  /** Ответ, который сейчас лежит в черновике (нет ответа — undefined). @param {Draft} dr @param {string} id */
  const given = (dr, id) => {
    const fid = id.startsWith('plus:') ? id.slice(5) : '';
    /** @type {any} */
    let v;
    if (fid) {
      v = dr.picks0[fid] ?? dr.picks1[fid];
      if (rules.feats.has(featId(v) || '')) v = v?.ab;
    } else if (id === 'table') v = dr.desk;
    else if (id === 'scores') v = dr.base;
    else if (id === 'gear-mode') v = dr.gear.mode;
    else if (id.startsWith('gear:')) v = dr.gear.pick[id];
    else if (id.startsWith('prep:')) v = dr.prep?.[id.slice(5)];
    else if (id === 'bg' || id === 'gen' || id === 'camp') v = dr[id];
    else v = dr.picks0[id] ?? dr.picks1[id];
    return v ?? undefined;
  };

  /** После этих ответов прежние советы могут уже не подходить: герой стал другим. */
  const WHO = new Set(['camp', 'table', 'class', 'sub', 'race', 'race-sub', 'bg']);

  /**
   * Ответить на вопрос. Возвращает новый черновик (старый не меняется).
   * @param {Draft} d0 @param {string} id @param {any} value @param {0|1} [by] 1 — отвечает совет, а не игрок
   * @returns {Draft}
   */
  const answer = (d0, id, value, by = 0) => {
    let dr = put(d0, id, value);
    const adv = /** @type {Record<string, 0|1>} */ (dr.adv = { ...(dr.adv || {}), [id]: by });
    // ответ ушёл сам вместе со своим вопросом: на новый вопрос снова отвечает совет
    for (const k of Object.keys(adv)) if (k !== id && given(d0, k) !== undefined && given(dr, k) === undefined) delete adv[k];
    if (!WHO.has(id)) return dr;
    // то, что поставил совет, а не игрок, остаётся советом: варвар не получает характеристики волшебника
    for (const k of Object.keys(adv).filter((x) => adv[x] && x !== id)) {
      const q = questions(dr).find((x) => x.id === k);
      if (!q || same(q.rec, q.value) || (q.kind === 'scores' && !q.rec)) continue;
      dr = put(dr, k, q.rec);
      if (dr.adv && given(dr, k) === undefined) delete dr.adv[k];
    }
    return dr;
  };
  /** @param {any} a @param {any} b */
  const same = (a, b) => JSON.stringify(sorted(a)) === JSON.stringify(sorted(b));
  /** @param {any} v */
  const sorted = (v) => (Array.isArray(v) ? [...v].sort() : v && typeof v === 'object' ? Object.entries(v).sort() : v ?? null);

  /**
   * Поставить совет ответом, если игрок к вопросу ещё не прикасался (убрал сам — второй раз не ставим).
   * @param {Draft} d0 @param {string} id @returns {Draft}
   */
  const advise = (d0, id) => {
    if (d0.adv?.[id] !== undefined || given(d0, id) !== undefined) return d0;
    const q = questions(d0).find((x) => x.id === id);
    return !q || q.kind === 'gold' || q.rec === null || q.rec === undefined ? d0 : answer(d0, id, q.rec, 1);
  };

  /** То, чего в новом мире (за новым столом) нет, снимается: класс, подкласс, раса, разновидность, предыстория. @param {Draft} dr @param {boolean} [same] мир прежний, сменился только стол */
  const fitWorld = (dr, same) => {
    const at = same ? anywhere(dr) : dr;
    const race = dr.race ? rules.races.get(dr.race) : null;
    /** @param {Option[]} list @param {string | null} id */
    const gone = (list, id) => !!id && !list.some((o) => o.id === id);
    if (gone(classesOf(at), dr.cls)) {
      dr.cls = null;
      dr.sub = null;
      dr.picks1 = {};
      dr.gear = { mode: dr.gear.mode, pick: {}, gold: null };
    }
    // подкласс берут позже (класс другого года): при создании его больше не спрашивают
    if (gone(subsOf(at, dr.cls), dr.sub) || rules.classes.get(dr.cls || '')?.sub.at !== 1) dr.sub = null;
    if (race && gone(racesOf(at), race.id)) {
      dr.race = null;
      dr.rsub = null;
    } else if (gone(kinsOf(at, race), dr.rsub)) dr.rsub = null;
    if (gone(bgsOf(at), dr.bg)) dr.bg = null;
  };

  /** Записать ответ и убрать то, что после него не годится. @param {Draft} d0 @param {string} id @param {any} value @returns {Draft} */
  const put = (d0, id, value) => {
    const dr = structuredClone(d0);
    const none = value === null || value === undefined || value === '';
    let moved = false;
    switch (id) {
      case 'level': {
        const n = Number(value);
        if (!Number.isInteger(n) || n < 1 || n > MAX_LVL) throw new Error(`уровня «${value}» не бывает`);
        dr.lvl = n;
        break;
      }
      case 'camp': {
        if (!none && !rules.campaigns?.has(value)) throw new Error(`мира «${value}» нет в правилах`);
        moved = dr.camp !== (none ? null : value);
        dr.camp = none ? null : value;
        if (moved) fitWorld(dr);
        break;
      }
      // правила стола поменяла сама команда (reseat выше): здесь снимается то, чего за этим столом нет
      case 'table':
        if (opt.desks) dr.desk = none ? null : value;
        fitWorld(dr, true);
        break;
      case 'class':
        if (dr.cls !== value) {
          dr.cls = none ? null : value;
          dr.sub = null;
          dr.picks1 = {};
          dr.gear = { mode: dr.gear.mode, pick: {}, gold: null };
        }
        break;
      case 'sub': dr.sub = none ? null : value; break;
      case 'race':
        if (dr.race !== value) {
          dr.race = none ? null : value;
          dr.rsub = null;
        }
        break;
      case 'race-sub': dr.rsub = none ? null : value; break;
      case 'gen':
        if (dr.gen !== value) {
          dr.gen = none ? null : value;
          // «числа уже есть» — по умолчанию готовые. У черновика, начатого раньше, пометки нет: его числа по-прежнему «до прибавок»
          if (value === 'manual' && dr.sum === undefined) dr.sum = true;
          if (dr.base && scoresProblem(/** @type {string} */ (dr.gen), dr.base, dr.rolls || undefined)) dr.base = null;
        }
        break;
      case 'scores': dr.base = none ? null : { ...value }; break;
      case 'sum': dr.sum = !!value; break; // вписанные числа: готовые или до прибавок
      case 'bg': dr.bg = none ? null : value; break;
      case 'gear-mode': dr.gear.mode = none ? null : value; break;
      case 'name': dr.name = String(value ?? '').trim().slice(0, 60); break;
      case 'portrait': dr.portrait = none ? null : String(value); break;
      case 'vibe': break; // старый вопрос про вибрацию (вибрации в приложении нет, 2026-12-12): ответ не нужен
      case 'gold': throw new Error('золото не выбирают, его бросают: roll(d, "gold")');
      default:
        if (id.startsWith('plus:') && featChoice(dr, id.slice(5))) {
          const fid = id.slice(5);
          const { picks } = /** @type {{picks:Record<string, any>}} */ (featChoice(dr, fid));
          const f = rules.feats.get(featId(picks[fid]) || '');
          if (!f?.asi) throw new Error(`вопроса «${id}» сейчас нет: черта ещё не выбрана или не даёт +1`);
          const ab = none ? null : Object.fromEntries(asList(Array.isArray(value) ? value : typeof value === 'string' ? [value] : Object.keys(value)).map((a) => [a, 1]));
          picks[fid] = ab ? { feat: f.id, ab } : f.id;
        } else if (id.startsWith('plus:')) {
          const fid = id.slice(5);
          if (!bornAsi(dr).some((f) => f.id === fid)) throw new Error(`вопроса «${id}» сейчас нет`);
          if (none) delete dr.picks0[fid];
          else if (!Array.isArray(value) && value && typeof value === 'object') dr.picks0[fid] = Object.fromEntries(Object.entries(value).map(([a, n]) => [a, n === 2 ? 2 : 1]));
          else dr.picks0[fid] = Object.fromEntries(asList(Array.isArray(value) ? value : Object.keys(value)).map((a) => [a, 1]));
        } else if (id.startsWith('gear:')) {
          if (none) delete dr.gear.pick[id];
          else dr.gear.pick[id] = String(value);
          // другой набор — другие вопросы под теми же номерами: прежние ответы не годятся
          if (id === 'gear:kit') for (const k of Object.keys(dr.gear.pick)) if (k.startsWith('gear:bg:')) delete dr.gear.pick[k];
          for (const k of Object.keys(dr.gear.pick)) if (k.startsWith(id + '.')) delete dr.gear.pick[k];
        } else if (id.startsWith('prep:')) {
          const cls = id.slice(5);
          const p = prepPlans(anywhere(dr)).find((x) => x.cls === cls);
          if (!p) throw new Error(`вопроса «${id}» сейчас нет`);
          const ok = new Set(p.options.map((o) => o.id));
          const list = [...new Set(asList(value))].filter((x) => ok.has(x)).slice(0, p.max);
          dr.prep = { ...(dr.prep || {}) };
          if (none || !list.length) delete dr.prep[cls];
          else dr.prep[cls] = list;
        } else if (id === 'dup-skill' || id === 'dup-tool') {
          if (none) delete dr.picks0[id];
          else dr.picks0[id] = asList(value);
        } else {
          const { d0: q0, d1: q1 } = dues(dr);
          const d = [...q0, ...q1].find((x) => x.id === id);
          if (!d) throw new Error(`вопроса «${id}» сейчас нет`);
          const picks = d.lv ? dr.picks1 : dr.picks0;
          if (none || !asList(value).length) delete picks[id];
          else if (d.from?.feats) {
            // черта: строкой; если та же полуторная черта уже с прибавкой, прибавка остаётся
            const fid = featId(value);
            picks[id] = value && typeof value === 'object' ? value : featId(picks[id]) === fid ? picks[id] : fid;
          } else picks[id] = store(d, asList(value));
        }
    }
    return prune(dr, id, moved);
  };

  /**
   * Честный бросок: 'scores' — шесть раз 4к6 (один раз за черновик), 'gold' — начальное золото класса (один раз).
   * Повторный вызов ничего не перебрасывает: переиграть бросок нельзя.
   * @param {Draft} d0 @param {'scores'|'gold'} what @param {import('../core/dice.js').Source32} [src]
   * @returns {Draft}
   */
  const roll = (d0, what = 'scores', src = cryptoSource) => {
    const dr = structuredClone(d0);
    if (what === 'scores') {
      if (!dr.rolls) {
        dr.rolls = rollSix(src);
        if (dr.gen === 'roll') {
          dr.base = null;
          if (dr.adv) delete dr.adv.scores;
        }
      }
      return dr;
    }
    const cls = dr.cls ? rules.classes.get(dr.cls) : null;
    if (!cls?.gold) throw new Error('у класса нет начального золота');
    if (!dr.gear.gold) dr.gear.gold = rollGoldDice(cls.gold, src);
    return dr;
  };

  /** Девять шагов: пропущен ли, готов ли, что осталось сделать. @param {Draft} dr */
  const status = (dr) => {
    const qs = questions(dr);
    const cls = dr.cls ? rules.classes.get(dr.cls) : null;
    const steps = stepsOf(rules).map((s) => {
      const mine = qs.filter((q) => q.step === s.id);
      const skip = (s.id === 'world' && !hasCamps) || (s.id === 'grow' && (dr.lvl ?? 1) < 2) || (!!cls && !mine.length && (s.id === 'source' || s.id === 'magic'));
      const left = mine.filter((q) => q.need && !q.done);
      return { id: s.id, n: s.n, q: s.q, skip, done: skip || (mine.length > 0 && !left.length), left: left.map((q) => q.id) };
    });
    const next = qs.find((q) => q.need && !q.done) || null;
    return { steps, next, ready: !next };
  };

  /**
   * Готовая запись героя. problems пусто — можно сохранять через store.createHero.
   * @param {Draft} dr
   * @returns {{hero: any, problems: string[]}}
   */
  const finish = (dr) => {
    const st = status(dr);
    if (!st.ready) {
      const qs = questions(dr).filter((q) => q.need && !q.done);
      return { hero: null, problems: qs.map((q) => `${q.title}: ${q.todo || 'выберите ответ'}`) };
    }
    const hero = heroOf(dr, true);
    const cls = rules.classes.get(/** @type {string} */ (dr.cls));
    const bg = kitOf(dr);
    const profs = profsOf(dr);
    // вещи и деньги
    /** @type {any[]} */
    const items = [];
    /** @type {Record<string, number>} */
    const money = {};
    if (gearMode(dr) === 'gold') money.gp = /** @type {any} */ (dr.gear.gold).gp;
    else {
      for (const [src, list] of /** @type {Array<[string, any[]]>} */ ([['cls', cls.equip || []], ['bg', bg?.equip || []]])) {
        for (const it of gearItems(src, list, dr.gear.pick, dr.picks0)) {
          if (it.gp) { money.gp = (money.gp || 0) + it.gp; continue; }
          /** @type {any} */
          const b = { uid: `g${items.length + 1}`, ...it };
          if (b.n === 1) delete b.n;
          const rec = b.id ? rules.items.get(b.id) : null;
          if (rec?.cat === 'armor' && profs.armor.includes(rec.armor?.cat) && !items.some((x) => x.eq === 'armor')) b.eq = 'armor';
          if (rec?.cat === 'shield' && profs.armor.includes('shield') && !items.some((x) => x.eq === 'shield')) b.eq = 'shield';
          items.push(b);
        }
      }
      for (const [k, v] of Object.entries(parseMoney(bg?.gold))) money[k] = (money[k] || 0) + v;
    }
    handsFor(items, rules, cls, profs);
    hero.bag = { items, money };
    const sheet = derive(hero, rules);
    hero.state = { hp: { cur: sheet.hp.max, temp: 0 } };
    /** @type {Record<string, string[]>} */
    const prep = {};
    for (const p of prepPlans(anywhere(dr))) {
      const ok = new Set(p.options.map((o) => o.id));
      const v = asList(dr.prep?.[p.cls]).filter((x) => ok.has(x)).slice(0, p.max);
      if (v.length) prep[p.cls] = v;
    }
    if (Object.keys(prep).length) hero.state.prep = prep;
    return { hero, problems: checkHero(hero, rules) };
  };

  /**
   * Что мешает создать героя: вопросы без ответа, а когда ответы есть все — вопросы, чьи ответы не приняла проверка формата.
   * Пусто — герой создастся. Экрану итога: кнопка не должна молчать.
   * @param {Draft} dr @returns {Question[]}
   */
  const stops = (dr) => {
    const qs = questions(dr);
    const left = qs.filter((q) => q.need && !q.done);
    if (left.length) return left;
    const { problems } = finish(dr);
    /** @type {Array<[RegExp, string]>} */
    const by = [[/^build\.lv\[0\]\.sub/, 'sub'], [/^build\.sub/, 'race-sub'], [/^build\.race/, 'race'], [/^build\.bg/, 'bg'], [/^build\.(base|gen)/, 'scores'],
      [/^hero\.who/, 'name'], [/^(bag|state)/, 'gear-mode']];
    const ids = new Set(problems.map((p) => {
      const pick = /\.picks\.([^:.[]+)/.exec(p)?.[1];
      return (pick && qs.find((q) => q.id === pick || q.id === `plus:${pick}`)?.id) || by.find(([re]) => re.test(p))?.[1] || 'class';
    }));
    const bad = qs.filter((q) => ids.has(q.id));
    return bad.length || !problems.length ? bad : qs.filter((q) => q.id === 'class');
  };

  /**
   * Лист по черновику, как он есть сейчас (для экранов: итог характеристик с прибавками расы, хиты, класс доспеха).
   * Черновик неполный — лист может не посчитаться: тогда null. full — готовый герой с вещами (когда все ответы есть).
   * @param {Draft} dr @param {{full?: boolean}} [o]
   */
  const preview = (dr, o = {}) => {
    try {
      // итог создания: с вещами (доспех, щит, оружие в руках), чтобы класс доспеха совпал с листом
      if (o.full) {
        const f = finish(dr);
        if (f.hero) return derive(f.hero, rules);
      }
      return derive(heroOf(dr), rules);
    } catch {
      return null;
    }
  };

  /** Правила этого черновика: экран берёт записи отсюда. @type {(dr: Draft) => any} */
  const rulesOf = () => rules;
  /** Решение стола в черновике: {k, v} или {list} (как table.set). Без справочника столов решать нечем. @type {(dr: Draft, cmd: {k?: string, v?: string, list?: any[]}) => Draft} */
  const table = (dr) => dr;
  /** Домашнее правило в черновике, как house.set. @type {(dr: Draft, kind: 'opt'|'rules', k: string, on: boolean) => Draft} */
  const house = (dr) => dr;
  return { heroOf, rules, rulesOf, table, house, start, questions, outside, answer, advise, roll, status, stops, finish, preview };
}
