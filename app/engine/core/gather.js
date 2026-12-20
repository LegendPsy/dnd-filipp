// @ts-check
// Всё о герое в одном месте (Алексей 2026-12-15: «приложение само учитывает весь контекст героя, ему можно доверять»).
// Экраны не собирают сами по кусочкам, а спрашивают здесь:
//  - castWays(sheet, rules, spellId) — все способы, которыми ЭТОТ герой может наложить заклинание сейчас
//    (ячейкой, ячейкой договора, бесплатным разом с запасом, без ячейки, ритуалом, вещью, единицами чародейства);
//  - rollSources(sheet, rules, query) — всё, что у героя касается броска к20: постоянные прибавки и преимущества,
//    прибавки с условием («против яда»), умения и вещи, которые можно применить, заклинания, которые дают усиление.
// Проверка tests/core/gather.test.js сверяет это с самим ядром (cast принимает каждый способ, и других нет)
// на всех тестовых героях: если ядро научится новому, а здесь его нет, проверка краснеет.

import { castOf } from '../format/hero.js';
import { rollKeys } from './rolls.js';
import { PACT_RES } from './derive.js';

/**
 * Способ наложить заклинание.
 * @typedef {Object} CastWay
 * @property {'free'|'slot'|'pact'|'res'|'alt'|'ritual'|'act'} via  то же слово, что в команде cast (act — кнопка вещи)
 * @property {string} n          как сказать игроку: «ячейкой», «без ячейки», «бесплатный раз», «Посох силы»…
 * @property {string} [from]     откуда способ: умение, черта, раса, вещь
 * @property {any} cmd           команда ядру, которая накладывает этим способом (cast или use)
 * @property {number} [lvl]      самый низкий круг (ячейка), круг договора, круг вещи
 * @property {number[]} [lvls]   круги ячеек, которые сейчас есть
 * @property {string} [res]      id запаса (бесплатный раз, единицы)
 * @property {number} [left]     сколько осталось (запас, ячейки, заряды)
 * @property {number} [max]
 * @property {number} [price]    сколько зарядов тратит вещь (или единиц за alt)
 * @property {number} [at]       alt: с какого уровня класса так можно платить
 * @property {boolean} [ok]      можно прямо сейчас (есть ячейка, остался раз, хватает зарядов)
 */

/** Название умения, черты или выбора по id записи заклинания героя. @param {any} sh @param {any} entry */
function fromName(sh, entry) {
  const by = String(entry.by || '');
  const f = (sh.feats || []).find((/** @type {any} */ x) => x.id === by || x.from === by || (by && by.startsWith(x.id + '-')));
  if (f) return f.n;
  if (entry.res && sh.res?.[entry.res]?.src?.n) return sh.res[entry.res].src.n;
  return '';
}

/**
 * Все способы, которыми герой может наложить заклинание (и те, что сейчас кончились: ok = false).
 * Пустой список — заклинания у героя нет (не подготовлено и не ритуал из книги).
 * @param {any} sh лист героя (derive)
 * @param {any} rules собранные правила
 * @param {string} id заклинание
 * @returns {CastWay[]}
 */
export function castWays(sh, rules, id) {
  const rec = rules.spells.get(id);
  if (!rec) return [];
  /** @type {CastWay[]} */
  const out = [];
  const mine = (sh.spells || []).filter((/** @type {any} */ s) => s.id === id);
  // врождённое, которое можно и ячейкой героя (черта «Затронутый феями» по книге): поле slots
  const classOwn = (/** @type {any} */ s) => s.how !== 'innate' || !!s.slots;
  const pactOwn = (/** @type {any} */ s) => classOwn(s) && castOf(rules, s.cls, sh.subs?.[s.cls])?.slots === 'pact';
  if (rec.lvl === 0) {
    if (mine.length) out.push({ via: 'free', n: 'заговор, без ячейки', cmd: { t: 'cast', spell: id, via: 'free' }, ok: true });
  } else {
    // ячейкой своего класса; заклинание колдуна — тоже обычной ячейкой, если они у героя есть (мультикласс)
    const have = (sh.slots || []).filter((/** @type {any} */ y) => y.lvl >= rec.lvl && y.max > 0);
    if (mine.some((/** @type {any} */ s) => classOwn(s) && !pactOwn(s)) || (mine.some(pactOwn) && have.length)) {
      const lvls = have.filter((/** @type {any} */ y) => y.left > 0).map((/** @type {any} */ y) => y.lvl);
      out.push({
        via: 'slot', n: 'ячейкой', lvl: rec.lvl, lvls, left: have.reduce((n, /** @type {any} */ y) => n + y.left, 0), max: have.reduce((n, /** @type {any} */ y) => n + y.max, 0),
        cmd: { t: 'cast', spell: id, via: 'slot', slot: lvls[0] ?? rec.lvl }, ok: lvls.length > 0,
      });
    }
    // ячейкой договора (колдун): круг всегда круг договора
    if (mine.some(pactOwn) && sh.pact) {
      out.push({ via: 'pact', n: 'ячейкой договора', lvl: sh.pact.lvl, left: sh.pact.left, max: sh.pact.max ?? sh.pact.n, res: PACT_RES,
        cmd: { t: 'cast', spell: id, via: 'pact' }, ok: sh.pact.left > 0 && sh.pact.lvl >= rec.lvl });
    }
    // без ячейки, сколько угодно (Мастерство заклинателя, умения «по желанию»)
    const free = mine.find((/** @type {any} */ s) => s.how === 'innate' && !s.res);
    if (free) out.push({ via: 'free', n: 'без ячейки', from: fromName(sh, free), lvl: free.slot ?? rec.lvl, cmd: { t: 'cast', spell: id, via: 'free' }, ok: true });
    // бесплатный раз до отдыха — у каждого источника свой счёт (раса и черта)
    for (const s of mine.filter((/** @type {any} */ x) => x.res)) {
      const r = sh.res?.[s.res];
      if (!r || out.some((w) => w.via === 'res' && w.res === s.res)) continue;
      out.push({ via: 'res', n: 'бесплатный раз', from: fromName(sh, s), res: s.res, left: r.left, max: r.max, lvl: s.slot ?? rec.lvl,
        cmd: { t: 'cast', spell: id, via: 'res', res: s.res }, ok: r.left > 0 });
    }
    // за единицы чародейства и подобное (Grant.payAlt)
    const alt = mine.find((/** @type {any} */ s) => s.payAlt);
    if (alt) {
      const at = Math.max(0, ...alt.payAlt.map((/** @type {any} */ p) => p.at ?? 0));
      const p = alt.payAlt[0] || {};
      const r = p.res ? sh.res?.[p.res] : null;
      // цена числом или «по кругу заклинания» (n: 'slot' — Псионическое чародейство: столько единиц, какой круг)
      const price = typeof p.n === 'number' ? p.n : p.n === 'slot' ? rec.lvl : undefined;
      out.push({ via: 'alt', n: r?.n ? `за ${String(r.n).toLowerCase()}` : 'другой ценой', from: fromName(sh, alt), res: p.res, price, at: at || undefined,
        left: r?.left, max: r?.max, cmd: { t: 'cast', spell: id, via: 'alt' }, ok: (sh.levels?.[alt.cls] ?? 0) >= at && (!r || r.left >= (price ?? 1)) });
    }
  }
  // ритуалом: класс накладывает ритуалы (известное или подготовленное), волшебник — прямо из книги
  if (rec.ritual) {
    const byCls = mine.some((/** @type {any} */ s) => classOwn(s) && (castOf(rules, s.cls, sh.subs?.[s.cls])?.ritual || s.ritual || (sh.flags?.ritualBook && s.cls)));
    const bookCls = !mine.length && rec.lvl > 0 ? (sh.spellcasting || []).find((/** @type {any} */ x) => sh.book?.[x.cls]?.includes(id)) : null;
    const byBook = !!bookCls && (castOf(rules, bookCls.cls, sh.subs?.[bookCls.cls])?.ritual === 'book' || !!sh.flags?.ritualBook);
    if (byCls || byBook) out.push({ via: 'ritual', n: byBook ? 'ритуалом из книги' : 'ритуалом', cmd: { t: 'cast', spell: id, via: 'ritual' }, ok: true });
  }
  // вещью: посох, палочка, кольцо (кнопка вещи с этим заклинанием); заряды — у вещи
  for (const a of sh.acts || []) {
    if (a.spell !== id || a.ok === false) continue;
    const ch = a.item ? sh.charges?.[a.item] : undefined;
    const pay = (a.pay || []).find((/** @type {any} */ p) => p.charges !== undefined);
    const price = pay ? (typeof pay.charges === 'number' ? pay.charges : 1) : undefined;
    const r = a.res ? sh.res?.[a.res] : sh.res?.[a.id];
    const left = ch ? ch.left : r?.left;
    out.push({
      via: 'act', n: a.src?.n || a.n, from: a.src?.n, lvl: a.slot ?? rec.lvl, price, left, max: ch ? ch.max : r?.max,
      cmd: { t: 'use', act: a.id }, ok: left === undefined || left >= (price ?? 1),
    });
  }
  return out;
}

// ——— броски ———

/** Ключ изменения меняет к20 или итог броска (не владение, не «половина», не провал сам). */
const ROLL_MOD = /^(adv|dis|noadv)\.|^roll\.min\.|^(save|check|skill)\.|^init$/;
const NOT_ROLL = /^(save|check|skill)\.(prof|exp|or|half|fail)/;

/**
 * Подходит ли ключ изменения к этому броску.
 * @param {string} k @param {import('./rolls.js').RollQuery} q @param {string[]} keys
 */
export function keyFits(k, q, keys) {
  if (typeof k !== 'string' || !ROLL_MOD.test(k) || NOT_ROLL.test(k)) return false;
  let m = /^(?:adv|dis|noadv)\.(.+)$/.exec(k);
  if (m) return keys.includes(m[1]);
  m = /^roll\.min\.(.+)$/.exec(k);
  if (m) return keys.includes(m[1]);
  if (k === 'init') return q.kind === 'init';
  m = /^(save|check|skill)\.(.+)$/.exec(k);
  if (!m) return false;
  const ab = q.kind === 'conc' ? 'con' : q.kind === 'init' ? 'dex' : q.kind === 'skill' ? keys.find((x) => x.startsWith('check-'))?.slice(6) : q.ab;
  if (m[1] === 'save') return (q.kind === 'save' || q.kind === 'conc' || q.kind === 'death') && (m[2] === 'all' || m[2] === ab || (m[2] === 'death' && q.kind === 'death'));
  if (m[1] === 'check') return (q.kind === 'check' || q.kind === 'skill' || q.kind === 'init') && (m[2] === 'all' || m[2] === ab);
  return q.kind === 'skill' && m[2] === q.skill;
}

/** Меняет ли эффект (eff заклинания или умения) этот бросок. @param {any} eff @param {any} q @param {string[]} keys */
function effFits(eff, q, keys) {
  if (!eff) return false;
  const mods = [...(eff.mods || []), ...(eff.pick || []).flatMap((/** @type {any} */ p) => p.mods || [])];
  return mods.some((/** @type {any} */ m) => keyFits(m.k, q, keys));
}

/** Хуки «после броска»: переброс, кость, ещё к20, провал стал успехом, заменить к20 знамением. */
const AFTER_HOOKS = new Set(['reroll-fail', 'add-to-roll', 'lucky', 'roll-pass', 'roll-twenty', 'portent']);
/** Броски, к которым это слово «когда» подходит (свои броски; other-roll — свой или чужой). */
const WHEN_KINDS = /** @type {Record<string, string[]>} */ ({
  'fail-check': ['check', 'skill', 'init'], 'fail-save': ['save', 'conc', 'death'], 'fail-conc': ['conc'], 'check-or-save': ['check', 'skill', 'init', 'save', 'conc', 'death'],
  check: ['check', 'skill', 'init'], save: ['save', 'conc', 'death'], 'other-roll': ['check', 'skill', 'init', 'save', 'conc', 'death', 'attack'],
  'adv-roll': ['check', 'skill', 'init', 'save', 'conc', 'death', 'attack'],
});

/**
 * Всё, что у героя касается броска к20.
 * always — действует само сейчас (числа уже в броске): постоянные прибавки, преимущество, помеха, «не ниже»;
 * ifs — с условием, которого ядро не знает («против яда», «против заклинаний»): решает игрок;
 * acts — умения и вещи, которые можно применить к броску (до или после); spells — заклинания героя, которые дают усиление.
 * @param {any} sh @param {any} rules @param {import('./rolls.js').RollQuery} q
 */
export function rollSources(sh, rules, q) {
  const keys = rollKeys(q);
  const always = (sh.changes?.all || []).filter((/** @type {any} */ e) => keyFits(e.k, q, keys) && !(e.ask || []).length)
    .map((/** @type {any} */ e) => ({ k: e.k, v: e.v, src: e.src }));
  const ifs = (sh.hints || []).filter((/** @type {any} */ h) => keyFits(h.k, q, keys)).map((/** @type {any} */ h) => ({ k: h.k, v: h.v, if: h.if, src: h.src }));
  const acts = [];
  for (const a of sh.acts || []) {
    const def = rules.acts?.get?.(a.id)?.a;
    if (!def || def.cost === 'auto' || a.ok === false) continue;
    const whens = /** @type {string[]} */ ([]).concat(def.when ?? []);
    const now = effFits(def.eff, q, keys);
    const after = AFTER_HOOKS.has(def.hook) && (whens.length === 0 || whens.some((w) => (WHEN_KINDS[w] || []).includes(q.kind)));
    if (a.id === 'portent-roll') continue;
    if (!now && !after) continue;
    const r = sh.res?.[a.res || a.id];
    acts.push({ id: a.id, n: a.src?.kind === 'item' ? a.src.n : def.n || a.n, when: now && !after ? 'now' : 'after', hook: def.hook, left: r?.left, max: r?.max, src: a.src });
  }
  const spells = [];
  const seen = new Set();
  for (const s of sh.spells || []) {
    if (seen.has(s.id)) continue;
    seen.add(s.id);
    const rec = rules.spells.get(s.id);
    if (rec && effFits(rec.eff, q, keys)) spells.push({ id: s.id, n: rec.n, conc: !!rec.conc, ways: castWays(sh, rules, s.id) });
  }
  return { keys, always, ifs, acts, spells };
}

/**
 * @typedef {{k: 'use', id: string, r: any}
 *   | {k: 'res', id: string, r: any, n: number | null}
 *   | {k: 'slot', min: number, ok: boolean}
 *   | {k: 'charges', n: number | null, left: number | null}
 *   | {k: 'hd', n: number}
 *   | {k: 'hp'} | {k: 'item', n: number}} Spend
 */

/**
 * Что тратит умение — одно место для плитки, кнопки «Использовать» и описания (Алексей 2026-12-20: «тратит ячейку
 * заклинания, а на кнопке этого нет»). Читает ту же цену (pay), по которой платит ядро (actions.js pay): запас, ячейка,
 * заряды, кости хитов, хиты, сама вещь. Свой счётчик использований (res без платы) — 'use'.
 * n = null: сколько — формула или выбор игрока. Новый вид цены, которого здесь нет, ловит tests/core/spends.test.js.
 * @param {any} sh лист @param {any} rules @param {any} a умение листа (sheet.acts) или запись правил
 * @returns {Spend[]}
 */
export function spendsOf(sh, rules, a) {
  const def = rules?.acts?.get?.(a.id)?.a;
  /** @type {any[]} */
  const list = a.pay || def?.pay || [];
  const res = sh?.res || {};
  /** @type {Spend[]} */
  const out = [];
  const num = (/** @type {any} */ v, /** @type {number | null} */ d) => (v === undefined ? d : typeof v === 'number' ? v : null);
  if (a.res && res[a.res] && !list.some((p) => /** @type {string[]} */ ([]).concat(p?.res ?? []).includes(a.res))) out.push({ k: 'use', id: a.res, r: res[a.res] });
  for (const p of list) {
    if (!p) continue;
    if (p.res) {
      // запас на выбор из нескольких (кости превосходства разных источников): первый, что есть у героя
      const id = /** @type {string[]} */ ([].concat(p.res)).find((x) => res[x]) ?? [].concat(p.res)[0];
      out.push({ k: 'res', id, r: res[id] ?? null, n: num(p.n, 1) });
    } else if (p.slot !== undefined) {
      const min = p.slot === 'any' ? 1 : Number(p.slot) || 1;
      out.push({ k: 'slot', min, ok: (sh?.slots || []).some((/** @type {any} */ s) => s.lvl >= min && s.left > 0) });
    } else if (p.hd !== undefined) out.push({ k: 'hd', n: Number(p.hd) || 1 });
    else if (p.charges !== undefined) out.push({ k: 'charges', n: num(p.charges, 1), left: a.item ? sh?.charges?.[a.item]?.left ?? null : null });
    else if (p.hp !== undefined) out.push({ k: 'hp' });
    else if (p.item !== undefined) out.push({ k: 'item', n: num(p.item, 1) ?? 1 });
  }
  return out;
}
