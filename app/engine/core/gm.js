// @ts-check
// «Мастер разрешил»: что мастер дал или забрал у этого героя сверх книги (Алексей 2026-12-27). Запись — build.gm,
// строки и их проверка — format/gm.js, окно — ui/gm.js.
//
// Здесь три дела:
//   1) «стекло» для счёта листа (gmLens): derive пропускает через него каждое владение героя вместе с источником.
//      Стекло запоминает, кто что дал, убирает забранное и добавляет разрешённое. У героя без решений стекла нет вовсе,
//      и лист считается той же дорогой, что и раньше;
//   2) вид для окна (gmView): как есть, как было бы по книге, чем отличается;
//   3) команды gm.set и gm.reset. Решение никогда не ломает героя: прежние уровни остаются сыгранными, как были.
//
// Заклинание от мастера — такое же, как у класса: те же ячейки и числа, но сверх известных и подготовленных, и всегда под рукой.
//
// Вещи и состояния сюда не входят: мастер решает о самом герое, а владение от надетой перчатки уйдёт с ней само.

import * as D from '../format/dict.js';
import { gmIsNum, gmKey, gmKnown, gmNow, gmTook, OWN_N_MAX } from '../format/gm.js';
import { walkHero } from '../format/hero.js';
import { derive } from './derive.js';
import { fitLevel } from './level-fit.js';

/** @typedef {import('./ctx.js').Ctx} Ctx */
/** @typedef {import('../format/gm.js').GmRow} GmRow */
/** Кто дал владение и кто компетентность; up — кто даёт владение, а владеющему компетентность. @typedef {{prof: string[], exp: string[], up?: string[]}} GmBy */
/** Чем герой отличается от книги: now — сейчас, was — по правилам (0 нет, 1 владеет, 2 компетентность или само число). @typedef {{k: string, id: string, now: number, was: number}} GmDiff */

/** Хозяин прибавок мастера: так он назван в «из чего сложено». */
export const GM_SRC = { kind: 'over', id: 'gm', n: 'Мастер разрешил' };

/** Изменения, которые дают владение: prof.armor.light, skill.prof.stealth, skill.exp.stealth, save.prof.wis, lang.elvish. */
const OWN_MOD = /^(?:prof\.(armor|weapon|tool)|(skill|save)\.prof|(skill)\.exp|(lang)|(skill)\.up)\.(.+)$/;

/** Ступень: 0 нет, 1 владеет, 2 компетентность. @param {string} k @param {GmBy|undefined} by @param {GmRow|undefined} [g] решение мастера */
function levelOf(k, by, g) {
  const prof = (g?.v ?? 0) > 0 || !!by?.prof.some((s) => !gmTook(g, s));
  if (!prof) return 0;
  // «а если уже владеете — компетентность»: владение должно прийти ещё от кого-то
  const more = by?.up?.some((s) => !gmTook(g, s, true)) && ((g?.v ?? 0) > 0 || by.prof.filter((s) => !gmTook(g, s)).length > 1);
  return k === 'skill' && (g?.v === 2 || more || by?.exp.some((s) => !gmTook(g, s, true))) ? 2 : 1;
}

/**
 * Стекло, через которое лист видит решения мастера. Решений нет и окно не спрашивало — null: считать нечего.
 * @param {any} rows build.gm @param {boolean} [ask] нужно и без решений (окну: откуда каждое владение)
 */
export function gmLens(rows, ask = false) {
  if (!ask && !(Array.isArray(rows) && rows.length)) return null;
  const now = gmNow(rows);
  /** @type {Map<string, GmBy>} */
  const by = new Map();
  /** Владение от источника: запомнить и сказать, забрал ли его мастер. @param {string} key @param {string} src @param {boolean} [exp] */
  const took = (key, src, exp = false) => {
    let s = by.get(key);
    if (!s) by.set(key, (s = { prof: [], exp: [] }));
    const list = exp ? s.exp : s.prof;
    if (!list.includes(src)) list.push(src);
    return gmTook(now.get(key), src, exp);
  };
  return {
    now,
    by,
    took,
    /** То же про изменение умения. @param {string} mod ключ из dict.MODS @param {string} src */
    tookMod: (mod, src) => {
      const m = OWN_MOD.exec(mod);
      if (!m) return false;
      const key = `${m[1] || m[2] || m[3] || m[4] || m[5]}.${m[6]}`, gone = took(key, src, !!m[3]);
      if (m[5]) { const s = /** @type {GmBy} */ (by.get(key)); (s.up ||= []).push(src); }
      return gone;
    },
    /** Что мастер разрешил. @param {string} k @returns {string[]} */
    given: (k) => [...now.values()].filter((g) => g.k === k && g.v > 0).map((g) => g.id),
    /** Мастер дал компетентность в навыке. @param {string} id */
    expert: (id) => now.get(`skill.${id}`)?.v === 2,
    /** Прибавки к числам листа обычными изменениями. */
    nums: [...now.values()].filter((g) => g.k === 'num' && g.v && Object.hasOwn(D.GM_NUMS, g.id)).map((g) => ({ k: g.id, v: g.v })),
    /**
     * Чем герой отличается от книги. @param {Record<string, number>} scores характеристики героя @param {() => Record<string, number>} book они же без решений мастера
     * @returns {GmDiff[]}
     */
    told(scores, book) {
      /** @type {GmDiff[]} */
      const out = [];
      const was = [...now.values()].some((g) => g.k === 'ab') ? book() : scores;
      for (const g of now.values()) {
        const d = g.k === 'ab' ? { now: scores[g.id], was: was[g.id] } : g.k === 'num' ? { now: g.v, was: 0 }
          : { now: levelOf(g.k, by.get(gmKey(g)), g), was: levelOf(g.k, by.get(gmKey(g))) };
        if (d.now !== d.was) out.push({ k: g.k, id: g.id, ...d });
      }
      return out;
    },
  };
}

/** Отчёт прохода, который только считает ошибки. */
class Count {
  constructor() {
    /** @type {string[]} */
    this.errs = [];
  }
  /** @param {string} path @param {string} msg */
  add(path, msg) {
    this.errs.push(`${path}: ${msg}`);
  }
}
/** Проход героя с другими решениями мастера. @param {any} hero @param {any} rules @param {GmRow[]} rows */
function walkWith(hero, rules, rows) {
  const r = new Count();
  const { gm, ...build } = hero.build;
  const w = walkHero({ ...hero, build: rows.length ? { ...build, gm: rows } : build }, rules, /** @type {any} */ (r));
  return { w, errs: r.errs };
}

/** Характеристики героя без решений мастера. @param {any} hero @param {any} rules @returns {Record<string, number>} */
export const bookScores = (hero, rules) => walkWith(hero, rules, []).w.scores;

/**
 * Герой глазами мастера: каждое владение и число — как сейчас и как по книге.
 * Свой облик и без наложенного: зверь и заклинания меняют лист на время, а мастер решает о самом герое.
 * @param {any} hero @param {any} rules собранные правила
 */
export function gmView(hero, rules) {
  const lens = /** @type {NonNullable<ReturnType<typeof gmLens>>} */ (gmLens(hero.build.gm, true));
  const { form, act, cond, ...state } = hero.state || {};
  const sheet = derive({ ...hero, state }, rules, { gm: lens });
  const { w } = walkWith(hero, rules, Array.isArray(hero.build.gm) ? hero.build.gm : []);
  const book = bookScores(hero, rules);
  /** @param {string} k @param {string} id @returns {{now: number, was: number}} */
  const state1 = (k, id) => {
    if (k === 'ab') return { now: w.scores[id], was: book[id] };
    const g = lens.now.get(`${k}.${id}`);
    if (k === 'num') return { now: g?.v ?? 0, was: 0 };
    return { now: levelOf(k, lens.by.get(`${k}.${id}`), g), was: levelOf(k, lens.by.get(`${k}.${id}`)) };
  };
  return {
    sheet,
    state: state1,
    /** Кто дал владение и компетентность по книге. @param {string} k @param {string} id @returns {GmBy} */
    by: (k, id) => lens.by.get(`${k}.${id}`) || { prof: [], exp: [] },
    /** Чем отличается от книги, по порядку решений. @type {GmDiff[]} */
    list: sheet.gm || [],
    /** Всё, чем герой владеет сейчас. @param {string} k @returns {string[]} */
    have: (k) => [...new Set([...[...lens.by.keys()].filter((x) => x.startsWith(k + '.')).map((x) => x.slice(k.length + 1)), ...lens.given(k)])].filter((id) => state1(k, id).now > 0),
    /** Черты, чьё требование больше не выполнено. @type {Array<{id: string, n: string}>} */
    lost: w.lost.map((f) => ({ id: f.id, n: f.n })),
    /** Навыки, где компетентность осталась, а владения нет: удваивать ей нечего. @type {string[]} */
    idle: Object.keys(D.SKILLS).filter((id) => state1('skill', id).now === 0 && lens.by.get(`skill.${id}`)?.exp.some((s) => !gmTook(lens.now.get(`skill.${id}`), s, true))),
  };
}

/** Одинаковые имена, как их пишет человек: без регистра, лишних пробелов и «ё». @param {string} s */
const plain = (s) => s.trim().replace(/\s+/g, ' ').toLowerCase().replace(/ё/g, 'е');

/** Инструмент по id или по названию: книжный узнаётся, остальное — свой, под своим именем. @param {any} rules @param {GmRow[]} rows @param {string} v */
function toolId(rules, rows, v) {
  if (rules.items.get(v)?.cat === 'tool') return v;
  const n = plain(v);
  for (const it of rules.items.values()) if (it.cat === 'tool' && plain(it.n) === n) return it.id;
  return rows.find((g) => g.k === 'tool' && plain(g.id) === n)?.id ?? v.trim().replace(/\s+/g, ' ');
}

/**
 * Записать решение так, чтобы ни один прежний уровень не сломался. Пробуем по порядку: строка не нужна (стало как в книге);
 * поправить прежнюю на её же уровне; новое решение с нынешнего уровня, а прежнее остаётся историей.
 * @param {Ctx} c @param {string} k @param {string} id @param {number} v что должно получиться @returns {boolean} получилось
 */
function settle(c, k, id, v) {
  const b = c.h.build, lvl = b.lv.length, key = `${k}.${id}`;
  /** @type {GmRow[]} */
  const rows = Array.isArray(b.gm) ? b.gm : [];
  const mine = rows.filter((g) => gmKey(g) === key), rest = rows.filter((g) => gmKey(g) !== key);
  const last = mine[mine.length - 1];
  const view = gmView(c.h, c.rules);
  const by = view.by(k, id);
  const had = new Set(walkWith(c.h, c.rules, rows).errs);
  /** @param {number} at @returns {GmRow} */
  const row = (at) => {
    if (gmIsNum(k)) return { k, id, v: k === 'num' ? v : (last?.v ?? 0) + v - view.state(k, id).now, at };
    const from = v === 0 ? [...new Set([...by.prof, ...by.exp])] : v === 1 ? [...by.exp, ...(by.up || [])] : [];
    return { k, id, v, at, ...(from.length ? { from: [...from] } : {}) };
  };
  const tries = [rest];
  if (last) tries.push([...rest, ...mine.slice(0, -1), row(last.at)]);
  if (k !== 'num') tries.push([...rest, ...mine.filter((g) => g.at < lvl), row(lvl)]);
  else if (!last) tries.push([...rest, row(lvl)]);
  for (const list of tries) {
    const { w, errs } = walkWith(c.h, c.rules, list);
    const g = gmNow(list).get(key);
    const got = k === 'ab' ? w.scores[id] : k === 'num' ? g?.v ?? 0 : levelOf(k, by, g);
    if (got !== v || errs.some((e) => !had.has(e))) continue;
    if (list.length) b.gm = list;
    else delete b.gm;
    c.dirty();
    return true;
  }
  return false;
}

/**
 * Решение меняет максимум хитов (Телосложение, сами хиты) и пределы: нынешние хиты сдвигаются вместе с максимумом, лишнее
 * в подготовленном и потраченном подгоняется, как при новом и отменённом уровне. @param {Ctx} c @param {() => void} run
 */
function around(c, run) {
  const before = c.sheet().hp.max, was = scoresNow(c);
  run();
  const d = c.sheet().hp.max - before, hp = c.st.hp;
  // при смерти прибавка к максимуму в чувство не приводит
  if (hp.cur > 0 && d) hp.cur = Math.max(1, hp.cur + d);
  const now = scoresNow(c);
  if (D.ABILITIES.some((a) => now[a] < was[a])) fitLevel(c);
}
/** Свои характеристики героя сейчас, вместе с решениями мастера. @param {Ctx} c @returns {Record<string, number>} */
const scoresNow = (c) => walkWith(c.h, c.rules, Array.isArray(c.h.build.gm) ? c.h.build.gm : []).w.scores;

/**
 * gm.set {k, id, v}: мастер решил, как должно быть. v — ступень владения (0, 1, 2), сама характеристика (1–30) или прибавка к числу.
 * @param {Ctx} c @param {any} cmd
 */
export function gmSet(c, cmd) {
  const { k, v } = cmd;
  const id = k === 'tool' ? toolId(c.rules, c.h.build.gm || [], cmd.id) : cmd.id;
  if (k === 'tool' && !id) c.no('bad', 'Напишите название инструмента');
  if (k === 'tool' && id.length > OWN_N_MAX) c.no('long', `Сократите название до ${OWN_N_MAX} знаков: сейчас ${id.length}`);
  if (!gmKnown(k, id, c.rules)) c.no('bad', 'Выберите из списка');
  if (k === 'ab' && (v < 1 || v > 30)) c.no('max', 'Характеристика бывает от 1 до 30');
  if (k === 'num' && Math.abs(v) > D.GM_NUMS[id].max) c.no('max', `Больше ${D.GM_NUMS[id].max} не прибавить`);
  if (!gmIsNum(k) && (v < 0 || v > (k === 'skill' ? 2 : 1))) c.no('bad', 'Выберите из списка');
  around(c, () => {
    if (!settle(c, k, id, v)) c.no('gm', 'Прежние уровни героя собраны иначе. Отмените последний уровень в «Пути героя» и возьмите его заново', { go: 'grow' });
  });
  const s = gmView(c.h, c.rules).state(k, id);
  c.out.gm = id; // инструмент назвали словами: экрану нужно знать, который это
  c.emit('house', { k: `gm.${k}.${id}`, on: s.now !== s.was });
}

/** gm.reset: всё снова как в книге. Прежние уровни и выборы, сделанные с разрешения, остаются. @param {Ctx} c */
export function gmReset(c) {
  const b = c.h.build;
  if (!b.gm?.length) return;
  around(c, () => {
    const had = new Set(walkWith(c.h, c.rules, b.gm).errs);
    if (!walkWith(c.h, c.rules, []).errs.some((e) => !had.has(e))) {
      delete b.gm;
      c.dirty();
      return;
    }
    for (const { k, id } of [...gmNow(b.gm).values()]) {
      const s = gmView(c.h, c.rules).state(k, id);
      if (s.now !== s.was) settle(c, k, id, s.was);
    }
  });
  c.emit('house', { k: 'gm', on: false });
}

/** Уровень отменили: решения, принятые на нём, остаются в силе с нынешнего. @param {any} build @param {number} lvl */
export function gmClamp(build, lvl) {
  if (!Array.isArray(build.gm) || !build.gm.some((/** @type {GmRow} */ g) => g.at > lvl)) return;
  /** @type {Map<string, GmRow>} */
  const out = new Map();
  for (const g of build.gm) {
    const at = Math.min(g.at, lvl), key = `${gmKey(g)}@${at}`;
    out.delete(key); // о том же и на том же уровне: в силе последнее
    out.set(key, at === g.at ? g : { ...g, at });
  }
  build.gm = [...out.values()];
}
