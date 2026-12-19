// Повышение уровня (волна 1 списка механик): черновик нового уровня, вопросы, ответы, честный бросок хитов, запись уровня.
// Без DOM и без случайности внутри: кубик приходит снаружи (src), как в ядре.
// Что выбирать, говорит формат (walkHero → plan), годится ли запись — checkHero. Правила здесь не дублируются:
// вариант, который формат отвергает, просто не показывается.
//
//   const L = leveler(rules);
//   L.classes(hero)                 → какие классы можно взять (свой и, если мастер разрешил, второй)
//   let d = L.start(hero, 'sorcerer')
//   L.questions(hero, d)            → хиты, подкласс, выборы уровня, увеличение характеристик, замена (необязательно)
//   d = L.answer(hero, d, 'hp', 'avg')
//   d = L.rollHp(hero, d, src)      → к(кость) один раз; переиграть нельзя
//   L.gains(hero, d)                → что нового: умения, хиты, бонус мастерства, ячейки
//   L.finish(hero, d)               → { entry, problems } — запись для команды ядра level.up {entry}

import * as D from '../format/dict.js';
import { makeRules } from '../format/check.js';
import { walkHero, checkHero, castOf, maxSpellLvl } from '../format/hero.js';
import { derive } from '../core/derive.js';
import { cryptoSource } from '../core/dice.js';
import { campaignOf, campAllows } from './campaign.js';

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
}

/**
 * @typedef {{id: string, n: string, ok: boolean, why?: string, lvl?: number, v?: number}} Option
 * @typedef {{
 *   id: string, kind: 'hp'|'sub'|'pick'|'asi'|'plus'|'swap', title: string, n: number,
 *   options: Option[], value: any, rec: any, need: boolean, done: boolean, todo?: string,
 *   from?: Option[], feats?: Option[], cap?: Record<string, number>, die?: number, roll?: number|null
 *   , ofBook?: number[]
 * }} Question
 * @typedef {{
 *   v: 1, cls: string, hp: 'avg'|number|null, roll: number|null, sub: string|null,
 *   picks: Record<string, any>, swap: Record<string, {out: string, in: string}>
 * }} LevelDraft
 */

/** @param {any} v */
const asList = (v) => (v === undefined || v === null ? [] : Array.isArray(v) ? v : [v]);
/** id черты из ответа: 'lucky' или {feat:'observant', ab:{…}}. @param {any} v */
const featOf = (v) => (typeof v === 'string' ? v : v && typeof v === 'object' && !Array.isArray(v) ? v.feat : undefined);

/** @param {any} rules собранные правила (makeRules) или сам набор */
export function leveler(rules) {
  const R = rules?.classes instanceof Map ? rules : makeRules(rules);

  /** Запись включена: книга, необязательное правило, мир героя (hero.camp). @param {any} hero @param {any} rec @param {string} [inherit] */
  const allowed = (hero, rec, inherit) => {
    if (!campAllows(campaignOf(R, hero.camp), rec, { inherit })) return false;
    const bk = rec?.book || inherit;
    if (Array.isArray(hero.books) && bk && !hero.books.includes(bk)) return false;
    if (rec?.opt && hero.house?.opt?.[rec.opt] !== true) return false;
    return true;
  };
  /** @param {any} hero @param {string} o */
  const opt = (hero, o) => hero.house?.opt?.[o] === true;

  /** Запись уровня из черновика (хиты, если не выбраны, — средние: план от них не зависит). @param {LevelDraft} dr */
  const entryOf = (dr) => {
    /** @type {any} */
    const e = { cls: dr.cls, hp: dr.hp ?? 'avg' };
    if (dr.sub) e.sub = dr.sub;
    const picks = Object.fromEntries(Object.entries(dr.picks).filter(([, v]) => v !== undefined && v !== null));
    if (Object.keys(picks).length) e.picks = picks;
    const swap = Object.entries(dr.swap).filter(([, s]) => s?.out && s?.in).map(([c, s]) => ({ c, out: s.out, in: s.in }));
    if (swap.length) e.swap = swap;
    return e;
  };
  /** Герой с новым уровнем. @param {any} hero @param {LevelDraft} dr */
  const withLevel = (hero, dr) => ({ ...hero, build: { ...hero.build, lv: [...hero.build.lv, entryOf(dr)] } });

  /** Проход формата по герою с новым уровнем. @param {any} hero @param {LevelDraft} dr */
  const walk = (hero, dr) => {
    const sink = new Sink();
    const w = walkHero(withLevel(hero, dr), R, sink);
    return { w, errs: sink.errs, path: `build.lv[${hero.build.lv.length}]` };
  };

  /** Уровень этого класса после повышения. @param {any} hero @param {string} cls */
  const nextK = (hero, cls) => hero.build.lv.filter((/** @type {any} */ e) => e.cls === cls).length + 1;

  /** Подкласс класса: уже выбранный раньше или в черновике. @param {any} hero @param {LevelDraft} dr */
  const subOf = (hero, dr) => dr.sub || hero.build.lv.find((/** @type {any} */ e) => e.cls === dr.cls && e.sub)?.sub || null;

  // ——— классы ———
  /**
   * Какие классы можно взять новым уровнем. Свои классы — всегда; другой — если мастер разрешил мультикласс
   * и хватает характеристик (формат проверяет требования и нового, и всех прежних классов).
   * @param {any} hero
   * @returns {Option[] & {multi?: boolean}}
   */
  const classes = (hero) => {
    const own = [...new Set(hero.build.lv.map((/** @type {any} */ e) => e.cls))];
    /** @type {Option[]} */
    const out = [];
    for (const id of own) {
      const c = R.classes.get(id);
      if (c) out.push({ id, n: c.n, ok: true, v: nextK(hero, id) });
    }
    for (const c of R.classes.values()) {
      if (own.includes(c.id) || !allowed(hero, c)) continue;
      /** @type {Option} */
      const o = { id: c.id, n: c.n, ok: true, v: 1 };
      if (!opt(hero, 'multi')) {
        o.ok = false;
        o.why = 'Второй класс берут, только если мастер разрешил мультикласс.';
      } else {
        const { errs, path } = walk(hero, { v: 1, cls: c.id, hp: 'avg', roll: null, sub: null, picks: {}, swap: {} });
        const bad = errs.find((e) => e.startsWith(path + ':') && e.includes('мультикласс'));
        if (bad) {
          o.ok = false;
          o.why = multiWhy(hero, c.id, own);
        }
      }
      out.push(o);
    }
    return out;
  };

  /** Чего не хватает для мультикласса словами. @param {any} hero @param {string} id @param {string[]} own */
  const multiWhy = (hero, id, own) => {
    const { scores } = scoresNow(hero);
    /** @type {string[]} */
    const need = [];
    for (const cid of [...own, id]) {
      const req = R.classes.get(cid)?.multi?.need;
      for (const [ab, v] of Object.entries(req?.score || {})) if (scores[ab] < /** @type {number} */ (v)) need.push(`${D.ABILITY_NAMES[ab]} ${v}`);
      if (req?.any && !req.any.some((/** @type {any} */ x) => Object.entries(x).every(([ab, v]) => scores[ab] >= /** @type {number} */ (v)))) {
        need.push(req.any.map((/** @type {any} */ x) => Object.entries(x).map(([ab, v]) => `${D.ABILITY_NAMES[ab]} ${v}`).join(' и ')).join(' или '));
      }
    }
    return need.length ? `Не хватает характеристик: нужно ${[...new Set(need)].join(', ')}.` : 'Не хватает характеристик для второго класса.';
  };

  // ——— черновик ———
  /** @param {any} hero @param {string} cls @returns {LevelDraft} */
  const start = (hero, cls) => ({ v: 1, cls, hp: hero.house?.rules?.hp_avg ? 'avg' : null, roll: null, sub: null, picks: {}, swap: {} });

  // ——— выборы уровня ———
  /** Выборы нового уровня (Due формата). @param {any} hero @param {LevelDraft} dr @returns {any[]} */
  const dues = (hero, dr) => {
    const { w } = walk(hero, dr);
    return w.plan[hero.build.lv.length + 1] || [];
  };
  /** @param {any} d */
  const titleOf = (d) => (d.cls && d.id === `${d.cls}-skills` ? 'Навыки класса' : R.choices.get(d.id)?.c.n || d.id);

  /** Кандидаты выбора по его источнику. @param {any} hero @param {LevelDraft} dr @param {any} d */
  const candidates = (hero, dr, d) => {
    const f = d.from;
    if (f.opts) return f.opts.map((/** @type {any} */ o) => ({ id: o.id, n: o.n }));
    if (f.grp) return [...R.options.values()].filter((o) => o.grp === f.grp && (!f.only || f.only.includes(o.id)) && allowed(hero, o)).map((o) => ({ id: o.id, n: o.n }));
    if (f.skills) return (f.skills === 'any' ? Object.keys(D.SKILLS) : f.skills).map((/** @type {string} */ s) => ({ id: s, n: D.SKILLS[s]?.n || s }));
    if (f.langs) return (f.langs === 'any' ? Object.keys(D.LANGS) : f.langs).map((/** @type {string} */ s) => ({ id: s, n: D.LANGS[s] || s }));
    if (f.tools) {
      return [...R.items.values()]
        .filter((it) => it.cat === 'tool' && (Array.isArray(f.tools) ? f.tools.includes(it.id) : f.tools === 'any' || it.kind === f.tools))
        .map((it) => ({ id: it.id, n: it.n }));
    }
    if (f.dmg) return f.dmg.map((/** @type {string} */ t) => ({ id: t, n: /** @type {Record<string,string>} */ (D.DAMAGE)[t] || t }));
    if (f.feats) return [...R.feats.values()].filter((x) => (f.feats === 'any' || f.feats.includes(x.id)) && allowed(hero, x)).map((x) => ({ id: x.id, n: x.n }));
    if (f.creatures) return [...R.creatures.values()].filter((c) => c.type === f.creatures.type).map((c) => ({ id: c.id, n: c.n }));
    if (f.spells) {
      const sp = f.spells;
      let lvls = Array.isArray(sp.lvl) ? sp.lvl : null;
      if (sp.lvl === 'slot' || sp.lvl === 'slot+0') {
        const cls = d.cls || dr.cls;
        const max = maxSpellLvl(castOf(R, cls, subOf(hero, dr) || undefined), R.classes.get(cls), d.k);
        lvls = Array.from({ length: max }, (_, i) => i + 1);
        if (sp.lvl === 'slot+0') lvls.unshift(0);
      }
      const tce = opt(hero, 'tce');
      return [...R.spells.values()]
        .filter((s) => (!lvls || lvls.includes(s.lvl)) && allowed(hero, s))
        .filter((s) => !sp.ids || sp.ids.includes(s.id))
        .filter((s) => !sp.lists || sp.lists.some((/** @type {string} */ l) => s.lists?.includes(l) || (tce && s.listsOpt?.includes(l))))
        .filter((s) => !sp.school || sp.school.includes(s.school))
        .filter((s) => !sp.ritual || s.ritual)
        .sort((a, b) => a.lvl - b.lvl || String(a.n).localeCompare(String(b.n), 'ru'))
        .map((s) => ({ id: s.id, n: s.n, lvl: s.lvl }));
    }
    return [];
  };

  /**
   * Какие кандидаты формат отвергает: пробный проход с этим ответом.
   * @param {any} hero @param {LevelDraft} dr @param {string} key ответ черновика (id выбора) @param {Array<{id:string, value?:any}>} cands
   * @param {(t: LevelDraft, c: {id:string, value?:any}) => void} put
   */
  const rejectedBy = (hero, dr, key, cands, put) => {
    const out = new Set();
    for (const c of cands) {
      /** @type {LevelDraft} */
      const t = { ...dr, picks: { ...dr.picks }, swap: { ...dr.swap } };
      put(t, c);
      const { errs, path } = walk(hero, t);
      const mark = `«${c.id}»`;
      if (errs.some((e) => e.startsWith(path) && e.includes(key) && e.includes(mark))) out.add(c.id);
    }
    return out;
  };

  /** Что уже выбрано раньше в этом выборе (без нового уровня). @param {any} hero @param {string} id */
  const hadBefore = (hero, id) => {
    const w = walkHero(hero, R, new Sink());
    return /** @type {string[]} */ (w.picked.get(id) || []);
  };

  /** Навыки, которые уже есть у героя: навык → откуда. @param {any} hero */
  const skillsHad = (hero) => {
    const sh = derive(hero, R);
    /** @type {Map<string, string>} */
    const had = new Map();
    for (const [k, v] of Object.entries(sh.skills || {})) if (/** @type {any} */ (v).prof >= 1) had.set(k, 'уже владеете');
    return had;
  };

  /** Вопрос по выбору формата. @param {any} hero @param {LevelDraft} dr @param {any} d @returns {Question} */
  const dueQuestion = (hero, dr, d) => {
    const cands = candidates(hero, dr, d);
    const f = d.from;
    const exact = f.skills || f.langs || f.dmg;
    const bad = exact ? new Set() : rejectedBy(hero, dr, `.${d.id}`, cands, (t, c) => { t.picks[d.id] = d.n === 1 ? c.id : [c.id]; });
    const had = f.skills ? skillsHad(hero) : new Map();
    const opts = cands.filter((c) => !bad.has(c.id)).map((c) => {
      /** @type {Option} */
      const o = { ...c, ok: true };
      if (had.has(c.id)) {
        o.ok = false;
        o.why = had.get(c.id);
      }
      return o;
    });
    const raw = dr.picks[d.id];
    const value = f.feats ? featOf(raw) : raw;
    const have = asList(value).length;
    return {
      id: d.id, kind: 'pick', title: titleOf(d), n: d.n, options: opts, value, rec: null, need: true, done: have === d.n,
      todo: have === d.n ? undefined : d.n - have === 1 ? 'Выберите ещё один вариант.' : `Выберите ещё ${d.n - have}.`,
      // выбор из своей книги заклинаний (Фирменное заклинание): экран скажет, что вписать в книгу, если выбирать не из чего
      ...(f.spells?.book ? { ofBook: Array.isArray(f.spells.lvl) ? f.spells.lvl : [] } : {}),
    };
  };

  /** Характеристики записи до нового уровня (без вещей и эффектов: увеличение считается от них) и предел 20. @param {any} hero */
  const scoresNow = (hero) => {
    const w = walkHero(hero, R, new Sink());
    return { scores: /** @type {Record<string, number>} */ (w.scores), cap: Object.fromEntries(D.ABILITIES.map((a) => [a, 20])) };
  };

  /** Вопрос «увеличение характеристик или черта». @param {any} hero @param {LevelDraft} dr @param {any} d @returns {Question} */
  const asiQuestion = (hero, dr, d) => {
    const { scores, cap } = scoresNow(hero);
    const v = dr.picks[d.id];
    /** @type {Option[]} */
    let feats = [];
    if (opt(hero, 'feats')) {
      const cands = [...R.feats.values()].filter((x) => allowed(hero, x)).map((x) => ({ id: x.id, n: x.n }));
      const bad = rejectedBy(hero, dr, `.${d.id}`, cands, (t, c) => {
        const rec = R.feats.get(c.id);
        t.picks[d.id] = rec?.asi ? { feat: c.id, ab: Object.fromEntries(rec.asi.from.slice(0, rec.asi.n).map((/** @type {string} */ a) => [a, 1])) } : { feat: c.id };
      });
      feats = cands.filter((c) => !bad.has(c.id)).map((c) => ({ ...c, ok: true }));
    }
    let done = false;
    if (v?.feat) {
      const rec = R.feats.get(v.feat);
      done = !rec?.asi || (v.ab && Object.keys(v.ab).length === rec.asi.n);
    } else if (v?.ab) {
      const sum = Object.values(v.ab).reduce((/** @type {number} */ s, /** @type {any} */ x) => s + x, 0);
      done = sum === 2 && Object.entries(v.ab).every(([a, x]) => scores[a] + /** @type {number} */ (x) <= cap[a]);
    }
    return {
      id: d.id, kind: 'asi', title: 'Увеличение характеристик', n: 2, value: v, rec: null, need: true, done,
      options: D.ABILITIES.map((a) => ({ id: a, n: D.ABILITY_NAMES[a], ok: scores[a] < cap[a], v: scores[a], why: scores[a] >= cap[a] ? `Уже ${cap[a]}: выше нельзя.` : undefined })),
      cap, feats,
      todo: done ? undefined : v?.feat ? 'Выберите, какую характеристику поднимает черта.' : opt(hero, 'feats') ? 'Раздай +2 (одной +2 или двум по +1) или выберите черту.' : 'Раздай +2: одной характеристике +2 или двум по +1.',
    };
  };

  /** Полуторная черта: «+1 к чему». @param {any} hero @param {LevelDraft} dr @param {any} d @returns {Question|null} */
  const plusQuestion = (hero, dr, d) => {
    const raw = dr.picks[d.id];
    const f = R.feats.get(featOf(raw) || '');
    if (!f?.asi) return null;
    const { scores, cap } = scoresNow(hero);
    const v = raw && typeof raw === 'object' ? raw.ab : undefined;
    return {
      id: `plus:${d.id}`, kind: 'plus', title: f.n, n: f.asi.n, value: v, rec: null, need: true,
      options: f.asi.from.map((/** @type {string} */ a) => ({ id: a, n: D.ABILITY_NAMES[a], ok: scores[a] < cap[a], v: scores[a] })),
      done: !!v && Object.keys(v).length === f.asi.n,
      todo: v && Object.keys(v).length === f.asi.n ? undefined : 'Выберите, что поднимает черта.',
    };
  };

  /**
   * Замены при новом уровне: что из выбранного раньше можно поменять (заклинания у знающих, воззвания, приёмы…).
   * Необязательный вопрос. @param {any} hero @param {LevelDraft} dr @param {any[]} q выборы этого уровня
   * @returns {Question[]}
   */
  const swapQuestions = (hero, dr, q) => {
    const w0 = walkHero(hero, R, new Sink());
    const k = nextK(hero, dr.cls);
    const hasAsi = q.some((d) => d.from?.asi);
    /** @type {Question[]} */
    const out = [];
    for (const [cid, had] of w0.picked) {
      const ch = R.choices.get(cid);
      if (!ch || cid === `${dr.cls}-skills` || ch.owner?.cls !== dr.cls || !had.length) continue;
      const ways = Array.isArray(ch.c.swap) ? ch.c.swap : ch.c.swap ? [ch.c.swap] : [];
      const ok = ways.includes('level') || (ways.includes('learn') && q.some((d) => d.id === cid)) || (ways.includes('asi') && hasAsi) || (ways.includes('asi-tce') && hasAsi && opt(hero, 'tce'));
      if (!ok) continue;
      const d = { id: cid, n: 1, from: ch.c.from, cls: dr.cls, k };
      const sw = dr.swap[cid];
      const newPick = asList(dr.picks[cid]);
      const cands = candidates(hero, dr, d).filter((c) => !had.includes(c.id) && !newPick.includes(c.id));
      const outId = sw?.out || had[0];
      const bad = rejectedBy(hero, dr, 'swap', cands, (t, c) => { t.swap[cid] = { out: outId, in: c.id }; });
      out.push({
        id: `swap:${cid}`, kind: 'swap', title: R.choices.get(cid)?.c.n || cid, n: 1, need: false, rec: null,
        value: sw || null, done: !sw || (!!sw.out && !!sw.in),
        from: had.map((x) => ({ id: x, n: nameOf(ch.c.from, x), ok: true })),
        options: cands.filter((c) => !bad.has(c.id)).map((c) => ({ ...c, ok: true })),
        todo: sw && !sw.in ? 'Выберите, на что заменить.' : undefined,
      });
    }
    return out;
  };

  /** Имя варианта по id. @param {any} from @param {string} id */
  const nameOf = (from, id) => {
    if (from?.spells) return R.spells.get(id)?.n || id;
    if (from?.grp) return R.options.get(id)?.n || id;
    if (from?.opts) return from.opts.find((/** @type {any} */ o) => o.id === id)?.n || id;
    if (from?.skills) return D.SKILLS[id]?.n || id;
    return id;
  };

  // ——— вопросы ———
  /** Все вопросы нового уровня по порядку. @param {any} hero @param {LevelDraft} dr @returns {Question[]} */
  const questions = (hero, dr) => {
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
      qs.push({
        id: 'sub', kind: 'sub', title: cls.sub.n, n: 1, value: dr.sub, rec: null, need: true, done: !!dr.sub,
        options: [...R.subclasses.values()].filter((s) => s.cls === cls.id && allowed(hero, s)).map((s) => ({ id: s.id, n: s.n, ok: true })),
        todo: dr.sub ? undefined : 'Выберите, куда растёт ваш класс.',
      });
      if (!dr.sub) return qs; // выборы подкласса появятся после выбора
    }
    const q = dues(hero, dr);
    for (const d of q) {
      if (d.from?.asi) qs.push(asiQuestion(hero, dr, d));
      else {
        qs.push(dueQuestion(hero, dr, d));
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
    qs.push(...swapQuestions(hero, dr, q));
    return qs;
  };

  // ——— ответы ———
  /**
   * Ответ на вопрос. hp: 'avg' | 'roll' (только после броска); sub: id; выбор: id или список;
   * asi: {ab:{…}} или {feat}; plus:<id>: {ab:{…}}; swap:<id>: {out, in} или null.
   * @param {any} hero @param {LevelDraft} dr @param {string} id @param {any} v @returns {LevelDraft}
   */
  const answer = (hero, dr, id, v) => {
    /** @type {LevelDraft} */
    const t = { ...dr, picks: { ...dr.picks }, swap: { ...dr.swap } };
    if (id === 'hp') {
      if (v === 'avg') t.hp = 'avg';
      else if (v === 'roll' && t.roll) t.hp = t.roll;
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
      if (v && (v.out || v.in)) t.swap[key] = { out: v.out, in: v.in };
      else delete t.swap[key];
      return t;
    }
    const d = dues(hero, t).find((x) => x.id === id);
    if (!d) return t;
    if (v === undefined || v === null || (Array.isArray(v) && !v.length)) delete t.picks[id];
    else if (d.from?.asi) t.picks[id] = v.feat ? { feat: v.feat } : { ab: v.ab || {} };
    else t.picks[id] = d.n === 1 && Array.isArray(v) ? v[0] : v;
    return prune(hero, t);
  };

  /** Убрать ответы на выборы, которых больше нет. @param {any} hero @param {LevelDraft} dr */
  const prune = (hero, dr) => {
    const ids = new Set(dues(hero, dr).map((d) => d.id));
    for (const key of Object.keys(dr.picks)) if (!ids.has(key)) delete dr.picks[key];
    return dr;
  };

  /**
   * Бросок кости хитов: один раз за уровень (кубик честный, переиграть нельзя). Выпавшее сразу берётся ответом.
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
   * Что даёт новый уровень: умения (новые id с уровнем), хиты максимум было → стало, бонус мастерства, ячейки.
   * @param {any} hero @param {LevelDraft} dr
   */
  const gains = (hero, dr) => {
    const before = derive(hero, R);
    const k = nextK(hero, dr.cls);
    const sub = subOf(hero, dr);
    /** @type {Array<{id: string, n: string, from: string}>} */
    const feats = [];
    for (const src of [R.classes.get(dr.cls), sub ? R.subclasses.get(sub) : null]) {
      for (const id of src?.levels?.[k] || []) {
        const f = (src.feats || []).find((/** @type {any} */ x) => x.id === id) || R.common.get(id);
        if (f && allowed(hero, f, src.book) && !feats.some((x) => x.id === id)) feats.push({ id, n: f.n, from: src.id });
      }
    }
    let after = null;
    try {
      after = derive(withLevel(hero, { ...dr, hp: dr.hp ?? 'avg' }), R);
    } catch {
      after = null;
    }
    const slots = (/** @type {any} */ s) => (s?.slots || []).map((/** @type {any} */ x) => x.max);
    return {
      cls: dr.cls, k, lvl: hero.build.lv.length + 1, feats,
      hp: { from: before.hp.max, to: after?.hp.max ?? before.hp.max, sure: dr.hp !== null },
      pb: { from: before.pb, to: after?.pb ?? before.pb },
      slots: { from: slots(before), to: after ? slots(after) : slots(before) },
      pact: after?.pact ? { n: after.pact.max, lvl: after.pact.lvl } : null,
    };
  };

  /**
   * Запись уровня и что в ней не так. problems пусто → можно отдавать в ядро (level.up {entry}).
   * @param {any} hero @param {LevelDraft} dr
   */
  const finish = (hero, dr) => {
    const qs = questions(hero, dr);
    const left = qs.filter((x) => x.need && !x.done);
    const entry = entryOf(dr);
    const problems = left.length ? left.map((x) => `${x.title}: ${x.todo || 'выберите ответ'}`) : checkHero(withLevel(hero, dr), R).filter((e) => e.startsWith(`build.lv[${hero.build.lv.length}]`) || !checkHero(hero, R).includes(e));
    return { entry, problems };
  };

  return { rules: R, classes, start, questions, answer, rollHp, gains, finish };
}
