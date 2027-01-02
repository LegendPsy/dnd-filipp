// @ts-check
// Выбор, который меняют после продолжительного отдыха, и выбор, который герой ещё не сделал (последняя сверка, шаг 7).
//
// Три вида:
//   long — у выбора swap: 'long' (время года эладрина, вид урона доспеха, заклинание в хранилище): новый ответ лежит в
//          state.pick, ответ уровня не тронут. Открыт, пока не начался день (state.pickOpen), как подготовка заклинаний;
//   one  — умение разрешает сменить одно из выбранного (Feature.rest {swap: id выбора}, «Формулы заговоров»): меняется
//          сам ответ в записи уровня, один раз за отдых; rest.all — сменить можно всё выбранное, по одному, пока не начался день;
//   none — на выбор ещё не ответили: герой собран раньше, чем этот выбор появился в правилах. Отвечают когда угодно,
//          ответ ложится на своё место в записи уровня.
// Варианты проверяет формат (walkHero): правила выбора здесь не повторяются.

import * as D from '../format/dict.js';
import { walkHero } from '../format/hero.js';
import { mayTake, tableOf } from '../format/allow.js';
import { beings } from '../format/kin.js';

/** @typedef {import('./ctx.js').Ctx} Ctx */
/**
 * @typedef {{c: string, n: string, kind: 'long'|'one'|'none', now: string[], names: string[], need: number, open: boolean,
 *   from: any, at?: number, all?: true}} RestPick
 *   all — сменить можно не одно, а всё выбранное (one);
 *   now — что выбрано, names — это же словами, need — сколько ответов не хватает (none), at — место: 0 создание, i — уровень
 */

/** Отчёт прохода: ошибки с адресом. */
class Errs {
  constructor() {
    /** @type {Array<[string, string]>} */
    this.list = [];
  }
  /** @param {string} p @param {string} m */
  add(p, m) {
    this.list.push([p, m]);
  }
}
/** @param {any} hero @param {any} rules */
const walk = (hero, rules) => {
  const r = new Errs();
  return { w: walkHero(hero, rules, /** @type {any} */ (r)), errs: r.list };
};
/** @param {any} v @returns {string[]} */
const asList = (v) => (v === undefined || v === null ? [] : Array.isArray(v) ? v : [v]);
/** @param {any} c @param {string} way */
const swaps = (c, way) => asList(c?.swap).includes(way);

/** Имя варианта словами. @param {any} rules @param {any} from @param {string} id */
export function pickName(rules, from, id) {
  if (from?.opts) return from.opts.find((/** @type {any} */ o) => o.id === id)?.n ?? id;
  if (from?.spells) return rules.spells.get(id)?.n ?? id;
  if (from?.grp) return rules.options.get(id)?.n ?? id;
  if (from?.dmg) return /** @type {Record<string, string>} */ (D.DAMAGE)[id] ?? id;
  if (from?.skills) return /** @type {any} */ (D.SKILLS)[id]?.n ?? id;
  if (from?.langs) return /** @type {any} */ (D.LANGS)[id] ?? id;
  if (from?.tools) return rules.items.get(id)?.n ?? id;
  if (from?.creatures) return rules.creatures.get(id)?.n ?? id;
  return id;
}

/** Имя выбора: своё, а у выбора с тем же именем, что у варианта, — имя умения. @param {any} rules @param {string} id */
const choiceName = (rules, id) => rules.choices.get(id)?.c.n || (id.endsWith('-skills') ? 'Навыки класса' : id);

/** Место ответов: 0 — создание, i — уровень i. @param {any} build @param {number} at */
const picksAt = (build, at) => (at ? build.lv[at - 1].picks : build.picks) || {};

/**
 * Что герой может выбрать заново после отдыха и чего ещё не выбрал.
 * @param {any} hero @param {any} rulesIn @returns {RestPick[]}
 */
export function restPicks(hero, rulesIn) {
  const rules = tableOf(rulesIn, hero);
  const { w } = walk(hero, rules);
  const open = hero.state?.pickOpen || [];
  /** @type {RestPick[]} */
  const out = [];
  const put = (/** @type {string} */ c, /** @type {any} */ from, /** @type {Partial<RestPick>} */ x) => {
    const now = w.picked.get(c) || [];
    out.push({ c, n: choiceName(rules, c), kind: 'long', now: [...now], names: now.map((id) => pickName(rules, from, id)), need: 0, open: open.includes(c), from, ...x });
  };
  // не выбранное: увеличение характеристик и черту спрашивает только новый уровень
  w.plan.forEach((q, at) => {
    const have = picksAt(hero.build, at);
    for (const d of q) {
      if (d.asi || d.from.asi || d.from.feats || d.late || hero.state?.pick?.[d.id] !== undefined) continue;
      const need = d.n - asList(have[d.id]).length;
      if (need > 0) put(d.id, d.from, { kind: 'none', need, open: true, at });
    }
  });
  const missing = new Set(out.map((x) => x.c));
  for (const [c] of w.picked) {
    const ch = rules.choices.get(c)?.c;
    // выбор внутри выбора (заклинание в карте Картоманта) — тоже свой вопрос: список сменили, сменится и он
    if (!ch || !swaps(ch, 'long') || missing.has(c)) continue;
    // подходит один вариант (Картомант одного класса): менять не на что, строки нет
    if (ch.from.opts && ch.from.opts.filter((/** @type {any} */ o) => clsFits(w, ch.from, o.id)).length < 2) continue;
    put(c, ch.from, {});
  }
  for (const o of w.owned) {
    const c = o.f.rest?.swap;
    if (c && w.picked.get(c)?.length) put(c, rules.choices.get(c).c.from, { kind: 'one', n: o.f.n, ...(o.f.rest.all ? { all: true } : {}) });
  }
  return out;
}

/** Все записи, откуда вообще можно выбирать: негодное отсеет формат. @param {any} hero @param {any} rules @param {any} f from выбора @returns {string[]} */
function pool(hero, rules, f) {
  const ok = (/** @type {any} */ x) => mayTake(hero, rules, x);
  if (f.opts) return f.opts.filter(ok).map((/** @type {any} */ x) => x.id);
  if (f.grp) return [...rules.options.values()].filter((x) => x.grp === f.grp && ok(x)).map((x) => x.id);
  if (f.spells) return [...rules.spells.values()].filter((x) => ok(x) && !(Array.isArray(f.spells.lvl) && !f.spells.lvl.includes(x.lvl))).sort((a, b) => a.lvl - b.lvl || String(a.n).localeCompare(String(b.n), 'ru')).map((x) => x.id);
  if (f.skills) return f.skills === 'any' ? Object.keys(D.SKILLS) : f.skills;
  if (f.langs) return f.langs === 'any' ? Object.keys(D.LANGS) : f.langs;
  if (f.tools) return [...rules.items.values()].filter((x) => x.cat === 'tool').map((x) => x.id);
  if (f.dmg) return f.dmg;
  if (f.creatures) return beings(rules, f.creatures).filter((x) => x.type === f.creatures.type).map((x) => x.id);
  return [];
}

/** Требование варианта «есть такой класс или умение» (списки Картоманта). @param {any} w @param {any} f @param {string} id */
function clsFits(w, f, id) {
  const ok = (/** @type {any} */ p) => !p || ((!p.cls || p.cls.some((/** @type {string} */ x) => w.levels[x] > 0))
    && (!p.has || p.has.some((/** @type {string} */ x) => w.owned.some((/** @type {any} */ o) => o.id === x)))
    && (!p.or || p.or.some(ok)));
  return ok(f.opts?.find((/** @type {any} */ o) => o.id === id)?.pre);
}

/**
 * Что можно выбрать: один пробный проход со всеми вариантами сразу, негодные формат называет по имени.
 * @param {any} hero @param {any} rules @param {(ids: string[]) => any} put герой с такими ответами @param {any} f @param {string[]} taken уже выбранное
 * @returns {string[]}
 */
function fits(hero, rules, put, f, taken) {
  const all = pool(hero, rules, f).filter((/** @type {string} */ id) => !taken.includes(id));
  if (!all.length) return [];
  const { w, errs } = walk(put(all), rules);
  const bad = new Set();
  for (const [p, m] of errs) if (/^(state|build)\./.test(p)) for (const x of m.match(/«[^»]+»/g) || []) bad.add(x.slice(1, -1));
  return all.filter((/** @type {string} */ id) => !bad.has(id) && clsFits(w, f, id));
}

/** Навык, язык, инструмент или заклинание, которое у героя уже есть, второй раз не нужно. @param {any} sh лист @param {any} f @param {string[]} ids */
function fresh(sh, f, ids) {
  const has = (/** @type {string} */ id) => (f.spells ? sh.spells?.some((/** @type {any} */ x) => x.id === id && x.how !== 'list') : f.skills ? (sh.skills?.[id]?.prof ?? 0) >= 1 : f.langs ? sh.langs?.includes(id) : f.tools ? sh.prof?.tools?.includes(id) : false);
  const left = ids.filter((id) => !has(id));
  return left.length ? left : ids;
}

/** Герой с ответами в state.pick. @param {any} hero @param {Record<string, any>} add */
const withDay = (hero, add) => ({ ...hero, state: { ...hero.state, pick: { ...(hero.state?.pick || {}), ...add } } });
/** Герой с ответами на своём месте в записи уровня. @param {any} hero @param {number} at @param {Record<string, any>} add */
function withBuild(hero, at, add) {
  const b = hero.build, picks = { ...picksAt(b, at), ...add };
  return { ...hero, build: at ? { ...b, lv: b.lv.map((/** @type {any} */ e, /** @type {number} */ i) => (i === at - 1 ? { ...e, picks } : e)) } : { ...b, picks } };
}

/**
 * Поменять в записи уровней одно выбранное на другое там, где оно взято в последний раз.
 * @param {any} hero @param {string} c @param {string} out @param {string} into
 */
function swapIn(hero, c, out, into) {
  const h = structuredClone(hero);
  for (let i = h.build.lv.length - 1; i >= 0; i--) {
    const e = h.build.lv[i];
    const s = (e.swap || []).find((/** @type {any} */ x) => x.c === c && x.in === out);
    if (s) {
      if (s.out === into) e.swap = e.swap.filter((/** @type {any} */ x) => x !== s);
      else s.in = into;
      if (!e.swap.length) delete e.swap;
      return h;
    }
    const a = e.picks?.[c];
    if (asList(a).includes(out)) {
      e.picks[c] = Array.isArray(a) ? a.map((x) => (x === out ? into : x)) : into;
      return h;
    }
  }
  return h;
}

/**
 * pick.set {c, opts}: сделать или сменить выбор c. Чего не хватает, ядро спрашивает по одному: opts.out — что убрать (one),
 * opts.v, v2, v3… — ответы по порядку: сам выбор, потом выборы внутри взятого варианта.
 * @param {Ctx} c @param {any} cmd
 */
export function pickSet(c, cmd) {
  const e = restPicks(c.h, c.rules).find((x) => x.c === cmd.c);
  if (!e) return c.no('none', 'Такого выбора у героя сейчас нет');
  if (!e.open) c.no('rest', 'Сменить можно после долгого отдыха, пока не начался день', { go: 'rest.long' });
  const opts = cmd.opts || {};
  const words = (/** @type {any} */ f, /** @type {string[]} */ ids) => Object.fromEntries(ids.map((id) => [id, pickName(c.rules, f, id)]));
  let k = 0;
  /** Следующий ответ. @param {string} n вопрос @param {any} f @param {string[]} from */
  const ask = (n, f, from) => {
    const field = k ? `v${k + 1}` : 'v';
    k++;
    if (!from.length) c.no('none', `«${e.n}»: сейчас выбирать не из чего`);
    const v = opts[field];
    if (v === undefined || !from.includes(v)) c.no('need', n, { need: { field, n, from, pick: e.c, words: words(f, from), ...(f.spells ? { spells: true } : f.dmg ? { dmg: true } : {}) } });
    return /** @type {string} */ (v);
  };
  if (e.kind === 'one') {
    if (!e.now.includes(opts.out)) c.no('need', `${e.n}: что убрать?`, { need: { field: 'out', n: 'Убрать', from: e.now, pick: e.c, words: words(e.from, e.now), ...(e.from.spells ? { spells: true } : {}) } });
    // пробуют на первом уровне с этим выбором: все варианты сразу в его ответе
    const at = c.h.build.lv.findIndex((/** @type {any} */ x) => x.picks?.[e.c]) + 1;
    const v = ask(`${e.n}: что взять вместо «${pickName(c.rules, e.from, opts.out)}»?`, e.from, fresh(c.sheet(), e.from, fits(c.h, c.rules, (ids) => withBuild(c.h, at, { [e.c]: ids }), e.from, e.now)));
    c.h.build = swapIn(c.h, e.c, opts.out, v).build;
    if (!e.all) c.st.pickOpen = c.st.pickOpen.filter((/** @type {string} */ x) => x !== e.c);
    if (!c.st.pickOpen.length) delete c.st.pickOpen;
    c.emit('pick', { c: e.c, v });
    c.dirty();
    return;
  }
  /** @type {Record<string, any>} */
  const add = {};
  const day = e.kind === 'long';
  const put = (/** @type {Record<string, any>} */ x) => (day ? withDay(c.h, { ...add, ...x }) : withBuild(c.h, /** @type {number} */ (e.at), { ...add, ...x }));
  /** @param {string} id @param {any} from @param {string[]} got */
  const choices = (id, from, got) => {
    const ids = fits(c.h, c.rules, (x) => put({ [id]: x }), from, day ? [...got, ...e.now] : got);
    return day && from.spells ? ids : fresh(c.sheet(), from, ids);
  };
  /** @param {string} id @param {any} from @param {number} n @param {string[]} had @param {string} title */
  const answer = (id, from, n, had, title) => {
    const got = [...had];
    for (let i = 0; i < n; i++) got.push(ask(n > 1 ? `${title}: ещё ${n - i}` : title, from, choices(id, from, got)));
    add[id] = got.length > 1 ? got : got[0];
    for (const x of got.slice(had.length)) {
      const rec = from.opts?.find((/** @type {any} */ o) => o.id === x) || (from.grp ? c.rules.options.get(x) : null);
      for (const ch of rec?.choose || []) answer(ch.id, ch.from, typeof ch.count === 'number' ? ch.count : 1, [], ch.n || title);
    }
  };
  const at = picksAt(c.h.build, e.at ?? 0);
  answer(e.c, e.from, day ? 1 : e.need, day ? [] : asList(at[e.c]), e.n);
  if (day) c.st.pick = { ...(c.st.pick || {}), ...add };
  else c.h.build = put({}).build;
  c.emit('pick', { c: e.c, v: asList(add[e.c]).at(-1) });
  c.dirty();
}

/** После продолжительного отдыха всё, что им меняют, снова можно выбрать; выбранное действием (Спиритический сеанс) забыто. @param {Ctx} c */
export function openPicks(c) {
  for (const id of Object.keys(c.st.pick || {})) if (swaps(c.rules.choices.get(id)?.c, 'act')) delete c.st.pick[id];
  if (c.st.pick && !Object.keys(c.st.pick).length) delete c.st.pick;
  const ids = restPicks(c.h, c.rules).filter((x) => x.kind !== 'none').map((x) => x.c);
  if (ids.length) c.st.pickOpen = ids;
  else delete c.st.pickOpen;
}

/** Уровень отменён: выбранное после отдыха, чего на этом уровне нет или что стало не по силам, уходит. @param {Ctx} c */
export function fitPicks(c) {
  if (!c.st.pick && !c.st.pickOpen) return;
  for (let go = true; go && c.st.pick;) {
    const { w, errs } = walk(c.h, c.rules);
    const bad = Object.keys(c.st.pick).filter((id) => !w.picked.has(id) || errs.some(([p]) => p === `state.pick.${id}`));
    go = bad.length > 0;
    const pick = Object.fromEntries(Object.entries(c.st.pick).filter(([id]) => !bad.includes(id)));
    if (Object.keys(pick).length) c.st.pick = pick;
    else delete c.st.pick;
  }
  const have = new Set(restPicks(c.h, c.rules).map((x) => x.c));
  const open = (c.st.pickOpen || []).filter((/** @type {string} */ id) => have.has(id));
  if (open.length) c.st.pickOpen = open;
  else delete c.st.pickOpen;
}

/** Выбор, который делает само умение (swap: 'act'; Спиритический сеанс): спросить и вернуть ответ. @param {Ctx} c @param {any} a @param {any} opts */
export function actPick(c, a, opts) {
  const ch = c.rules.choices.get(a.pick).c;
  const max = a.pickMax === undefined ? 9 : c.num(a.pickMax) ?? 9;
  const from = fits(c.h, c.rules, (ids) => withDay(c.h, { [a.pick]: ids }), ch.from, []).filter((id) => !ch.from.spells || c.rules.spells.get(id).lvl <= max);
  if (!from.length) c.no('none', `«${a.n || ch.n}»: сейчас выбирать не из чего`);
  if (!from.includes(opts.v)) c.no('need', `${ch.n}: какое?`, { need: { field: 'v', n: ch.n, from, words: Object.fromEntries(from.map((id) => [id, pickName(c.rules, ch.from, id)])), ...(ch.from.spells ? { spells: true } : {}) } });
}
