// @ts-check
// Всё о герое в одном месте (Алексей 2026-12-15: «приложение само учитывает весь контекст героя, ему можно доверять»).
// Экраны не собирают сами по кусочкам, а спрашивают здесь:
//  - castWays(sheet, rules, spellId) — все способы, которыми ЭТОТ герой может наложить заклинание сейчас
//    (ячейкой, ячейкой договора, бесплатным разом с запасом, без ячейки, ритуалом, вещью, единицами чародейства);
//  - rollSources(sheet, rules, query) — всё, что у героя касается броска к20: постоянные прибавки и преимущества,
//    прибавки с условием («против яда»), умения и вещи, которые можно применить, заклинания, которые дают усиление.
// Проверка tests/core/gather.test.js сверяет это с самим ядром (cast принимает каждый способ, и других нет)
// на всех тестовых героях: если ядро научится новому, а здесь его нет, проверка краснеет.

import { slotOwn, ritualsOf, quickRitual } from './ritual.js';
import { ownersOf } from './whose.js';
import { rollKeys } from './rolls.js';
import { PACT_RES } from './derive.js';
import { AFTER_ROLL } from './offers.js';
import { ownEff } from './onme.js';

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
 * @property {boolean} [quick]   ритуал за обычное время («Быстрый ритуал»): можно и в бою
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
 * cls — чьё заклинание, если его знают два класса (whose.js ownersOf): тогда способы этого класса, и команда его называет.
 * Раз от расы или черты и вещь ничьи: они остаются, у них свои числа. Ячейки общие: договора годятся любому своему заклинанию,
 * обычные — заклинаниям колдуна (PHB, гл. 6, «Магия договора»).
 * @param {any} sh лист героя (derive)
 * @param {any} rules собранные правила
 * @param {string} id заклинание
 * @param {string} [cls]
 * @returns {CastWay[]}
 */
export function castWays(sh, rules, id, cls) {
  const rec = rules.spells.get(id);
  if (!rec) return [];
  /** @type {CastWay[]} */
  const out = [];
  const mine = (sh.spells || []).filter((/** @type {any} */ s) => s.id === id && (cls === undefined || s.cls === cls));
  const who = cls === undefined ? {} : { cls };
  // врождённое не от класса-хозяина (раса, черта): его раз можно потратить, чьим бы классом ни накладывали
  const rest = cls === undefined ? [] : ownersOf(sh, id).map((s) => s.cls);
  const all = [...mine, ...(cls === undefined ? [] : (sh.spells || []).filter((/** @type {any} */ s) => s.id === id && s.how === 'innate' && !rest.includes(s.cls)))];
  const whoOf = (/** @type {any} */ s) => (mine.includes(s) ? who : {});
  // врождённое, которое можно и ячейкой героя (черта «Затронутый феями» по книге): поле slots
  const classOwn = slotOwn;
  if (rec.lvl === 0) {
    if (mine.length) out.push({ via: 'free', n: 'заговор, без ячейки', cmd: { t: 'cast', spell: id, via: 'free', ...who }, ok: true });
  } else {
    // обычной ячейкой: своё у класса, а заклинание колдуна — если обычные ячейки у героя есть (мультикласс)
    const have = (sh.slots || []).filter((/** @type {any} */ y) => y.lvl >= rec.lvl && y.max > 0);
    const pact = sh.pact?.n > 0 && mine.some(classOwn);
    if (mine.some(classOwn) && (have.length || !pact)) {
      const lvls = have.filter((/** @type {any} */ y) => y.left > 0).map((/** @type {any} */ y) => y.lvl);
      out.push({
        via: 'slot', n: 'ячейкой', lvl: rec.lvl, lvls, left: have.reduce((n, /** @type {any} */ y) => n + y.left, 0), max: have.reduce((n, /** @type {any} */ y) => n + y.max, 0),
        cmd: { t: 'cast', spell: id, via: 'slot', slot: lvls[0] ?? rec.lvl, ...who }, ok: lvls.length > 0,
      });
    }
    // ячейкой договора: своё заклинание любого класса, круг всегда круг договора; у заклинания колдуна это способ по умолчанию
    if (pact) {
      out.push({ via: 'pact', n: 'ячейкой договора', lvl: sh.pact.lvl, left: sh.pact.left, max: sh.pact.max ?? sh.pact.n, res: PACT_RES,
        cmd: { t: 'cast', spell: id, via: 'pact', ...who }, ok: sh.pact.left > 0 && sh.pact.lvl >= rec.lvl });
    }
    // без ячейки, сколько угодно (Мастерство заклинателя, умения «по желанию»)
    const free = all.find((/** @type {any} */ s) => s.how === 'innate' && !s.res && s.ritual !== 'only');
    if (free) out.push({ via: 'free', n: 'без ячейки', from: fromName(sh, free), lvl: free.slot ?? rec.lvl, cmd: { t: 'cast', spell: id, via: 'free', ...whoOf(free) }, ok: true });
    // бесплатный раз до отдыха — у каждого источника свой счёт (раса и черта)
    for (const s of all.filter((/** @type {any} */ x) => x.res)) {
      const r = sh.res?.[s.res];
      if (!r || out.some((w) => w.via === 'res' && w.res === s.res)) continue;
      out.push({ via: 'res', n: 'бесплатный раз', from: fromName(sh, s), res: s.res, left: r.left, max: r.max, lvl: s.slot ?? rec.lvl,
        cmd: { t: 'cast', spell: id, via: 'res', res: s.res, ...whoOf(s) }, ok: r.left > 0 });
    }
    // за единицы чародейства и подобное (Grant.payAlt)
    const alt = all.find((/** @type {any} */ s) => s.payAlt);
    if (alt) {
      const at = Math.max(0, ...alt.payAlt.map((/** @type {any} */ p) => p.at ?? 0));
      const p = alt.payAlt[0] || {};
      const r = p.res ? sh.res?.[p.res] : null;
      // цена числом или «по кругу заклинания» (n: 'slot' — Псионическое чародейство: столько единиц, какой круг)
      const price = typeof p.n === 'number' ? p.n : p.n === 'slot' ? rec.lvl : undefined;
      // запас за ячейку своего круга (Cost.as): круг заклинания — её, а цены «столько-то» нет, это одна ячейка
      const as = p.as;
      if (as === undefined || as >= rec.lvl) out.push({ via: 'alt', n: as !== undefined ? 'отдельной ячейкой' : r?.n ? `за ${String(r.n).toLowerCase()}` : 'другой ценой', from: fromName(sh, alt), res: p.res, price: as === undefined ? price : undefined, ...(as === undefined ? {} : { lvl: as }), at: at || undefined,
        left: r?.left, max: r?.max, cmd: { t: 'cast', spell: id, via: 'alt', ...whoOf(alt) }, ok: (sh.levels?.[alt.cls] ?? 0) >= at && (!r || r.left >= (price ?? 1)) });
    }
  }
  // ритуалом: класс накладывает ритуалы (известное или подготовленное), волшебник — прямо из книги (ritual.js)
  const rites = ritualsOf(sh, rules, rec, cls);
  if (rites.length) {
    out.push({ via: 'ritual', n: rites[0].book ? 'ритуалом из книги' : 'ритуалом', cmd: { t: 'cast', spell: id, via: 'ritual', ...who }, ok: true });
    // «Быстрый ритуал» (Орден писцов): за обычное время, раз до продолжительного отдыха
    const qs = rites.map((x) => quickRitual(sh, x)).filter(Boolean), q = qs.find((x) => x.left > 0) ?? qs[0];
    if (q) out.push({ via: 'ritual', quick: true, n: 'быстрым ритуалом', from: q.src?.n, res: q.id, left: q.left, max: q.max, cmd: { t: 'cast', spell: id, via: 'ritual', quick: true, ...who }, ok: q.left > 0 });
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
const ROLL_MOD = /^(adv|dis|noadv)\.|^(roll|total)\.min\.|^(save|check|skill)\.|^init$/;
const NOT_ROLL = /^(save|check|skill)\.(prof|exp|or|half|fail)/;

/**
 * Подходит ли ключ изменения к этому броску.
 * @param {string} k @param {import('./rolls.js').RollQuery} q @param {string[]} keys
 */
export function keyFits(k, q, keys) {
  if (typeof k !== 'string' || !ROLL_MOD.test(k) || NOT_ROLL.test(k)) return false;
  let m = /^(?:adv|dis|noadv)\.(.+)$/.exec(k);
  if (m) return keys.includes(m[1]);
  m = /^(?:roll|total)\.min\.(.+)$/.exec(k);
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

/** Хуки «после броска»: переброс, кость, ещё к20, провал стал успехом. */
const AFTER_HOOKS = new Set(['reroll-fail', 'add-to-roll', 'lucky', 'roll-pass', 'roll-twenty']);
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
    // Знамение решают до броска: оно меняет сам к20, а не итог
    const now = effFits(def.eff, q, keys) || a.id === 'portent-self';
    const after = AFTER_HOOKS.has(def.hook) && (whens.length === 0 || whens.some((w) => (WHEN_KINDS[w] || []).includes(q.kind)));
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
 *   | {k: 'hp'} | {k: 'item', n: number} | {k: 'gold', n: number}} Spend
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
  // внутри оплаченных ударов (Шквал) своей цены нет
  const list = a.flow ? [] : a.pay || def?.pay || [];
  const res = sh?.res || {};
  /** @type {Spend[]} */
  const out = [];
  const num = (/** @type {any} */ v, /** @type {number | null} */ d) => (v === undefined ? d : typeof v === 'number' ? v : null);
  if (a.res && res[a.res] && !list.some((p) => /** @type {string[]} */ ([]).concat(p?.res ?? []).includes(a.res))) out.push({ k: 'use', id: a.res, r: res[a.res] });
  for (const p of list) {
    if (!p) continue;
    if (p.res) {
      // запас на выбор из нескольких (кости превосходства разных источников): первый, что есть у героя
      const id = /** @type {string[]} */ ([].concat(p.res, p.also ?? [])).find((x) => res[x]) ?? [].concat(p.res)[0];
      out.push({ k: 'res', id, r: res[id] ?? null, n: num(p.n, 1) });
    } else if (p.slot !== undefined) {
      const min = p.slot === 'any' ? 1 : Number(p.slot) || 1;
      out.push({ k: 'slot', min, ok: ((p.own ? sh?.slots : sh?.slotsPay ?? sh?.slots) || []).some((/** @type {any} */ s) => s.lvl >= min && s.left > 0) });
    } else if (p.hd !== undefined) out.push({ k: 'hd', n: Number(p.hd) || 1 });
    else if (p.charges !== undefined && p.gain) { /* вещь заряды получает (сменили ячейку, снарядили магазин): это не трата */ }
    else if (p.charges !== undefined) out.push({ k: 'charges', n: num(p.charges, 1), left: a.item ? sh?.charges?.[a.item]?.left ?? null : null });
    else if (p.hp !== undefined) out.push({ k: 'hp' });
    else if (p.item !== undefined) out.push({ k: 'item', n: num(p.item, 1) ?? 1 });
    else if (p.gp !== undefined) out.push({ k: 'gold', n: p.gp });
  }
  return out;
}

/** Свои броски, к которым умение можно применить после броска (чужие броски — «Подчинение удачи» — в шторке не к месту). */
export const ROLL_WHEN = ['fail-check', 'fail-save', 'check-or-save', 'check', 'save'];
const WHEN_TEXT = /** @type {Record<string, string>} */ ({
  'fail-check': 'после проваленной проверки', 'fail-save': 'после проваленного спасброска', 'check-or-save': 'к проверке или спасброску',
  check: 'к проверке', save: 'к спасброску',
});
/** Изменения, которые меняют к20 своих проверок и спасбросков: преимущество, «не ниже», прибавка, ещё к20, знамение (атаки — на «Бою»). */
export const NOW_MOD = /^(adv\.(d20|check|save|skill|init|death)|roll\.min\.|luck\.|fate\.|(save|check|skill)\.(all|str|dex|con|int|wis|cha|[a-z-]+)$|(save|check|skill)\.(prof|exp|or)\.[a-z-]+$|ab\.(str|dex|con|int|wis|cha)(\.min)?$|init$)/;
export const NOT_NOW = /^(save|check|skill)\.(half|fail)/;

/** Все изменения эффекта, вместе с вариантами на выбор (Усиление характеристики: у каждого варианта свои). @param {any} eff */
export const effMods = (eff) => /** @type {any[]} */ ([...(eff?.mods || []), ...(eff?.pick || []).flatMap((/** @type {any} */ p) => p.mods || [])]);

/**
 * Помогает ли эффект своему броску к20 проверки или спасброска (минусы — Порча, Проклятие — не помогают;
 * эффект на чужих — eff.them, на цель атаки — eff.hit/eff.foe — не свой).
 * Один признак на шторку, лоток и проверку полноты (tests/core/boost-audit.test.js).
 * @param {any} eff
 */
export function helpsOwnRoll(eff) {
  if (!eff || eff.them || eff.hit || eff.foe) return false;
  return effMods(eff).some((m) => typeof m.k === 'string' && NOW_MOD.test(m.k) && !NOT_NOW.test(m.k) && !String(m.v ?? '').trim().startsWith('-'));
}

/** Способ, которым заклинание накладывается на себя по нажатию: сначала бесплатное, потом ячейка (самая дешёвая), договор, за единицы. @param {import('../core/gather.js').CastWay[]} ways */
const selfWay = (ways) => {
  const rank = /** @type {Record<string, number>} */ ({ free: 0, res: 1, slot: 2, pact: 3, alt: 4 });
  return ways.filter((w) => w.ok && w.via in rank).sort((a, b) => rank[a.via] - rank[b.via])[0];
};

/**
 * @typedef {{id: string, n: string, when: string, left?: number, max?: number, now: boolean, item: boolean, res?: string,
 *   kind: 'act'|'spell'|'portent', spell?: string, lvl?: number, cmd?: any, nums?: number[], conc?: boolean, on?: boolean, lack?: string,
 *   cost?: string, free?: string, no?: string}} RollAct  cost — цена хода (рамка плитки), free — запас бесплатного раза заклинания;
 */

/**
 * Всё, что герой может применить к своим броскам (тред «Включать усиления бросков одним нажатием», 2026-12-15).
 * Раньше сюда попадали только умения и вещи с готовым эффектом; заклинания и умения со своей механикой (Знамение)
 * не собирались вовсе — их не было в шторке. Теперь три источника:
 * • умения и вещи: эффект помогает броску (helpsOwnRoll) — now, нажатие включает; Знамение — числом;
 * • заклинания, которые герой может наложить сейчас (sheet.spells), с таким эффектом — now, нажатие накладывает на себя;
 * • «после броска» (переброс, кость, ещё к20, провал стал успехом) — само предложит себя под броском.
 * Умение вещи подписано именем вещи («Зелье героизма»), а не действием («Выпить»).
 * @param {any} rules @param {any} sheet @param {any} [hero] герой (числа знамений, что уже действует)
 * @returns {RollAct[]}
 */
export function rollActs(rules, sheet, hero) {
  /** @type {RollAct[]} */
  const out = [];
  const st = hero?.state || {};
  const on = new Set((st.act || []).map((/** @type {any} */ a) => a.id));
  for (const a of sheet.acts || []) {
    const def = rules.acts?.get?.(a.id)?.a;
    // auto — само, без нажатия; special — многодневное (изучить книгу): это не усиление броска
    if (!def || def.cost === 'auto' || def.cost === 'special') continue;
    // запас — свой (a.res) или тот, которым платит умение (Везунчик: pay очко удачи); раньше брался только свой, и у Везунчика запаса не было видно
    const resId = a.res || /** @type {any[]} */ (def.pay || a.pay || []).find((p) => p?.res)?.res || a.id;
    const res = sheet.res?.[resId];
    const item = a.src?.kind === 'item';
    const n = (item ? a.src.n : def.n) || def.n || a.src?.n || a.id;
    // no — в этом облике нельзя: пометка есть только в листе шторок (forms.js heroSheet)
    const base = { id: a.id, n, left: res?.left, max: res?.max, item, res: res ? resId : undefined, cost: def.cost, ...(a.no ? { no: a.no } : {}) };
    // Знамение школы Прорицания: своё число вместо к20 следующего броска
    if (def.hook === 'portent' && a.id === 'portent-self') {
      out.push({ ...base, kind: 'portent', when: 'к броску', now: true, nums: [...(st.dice?.portent || [])] });
      continue;
    }
    // умение, которое накладывает заклинание (Теневые искусства монаха: Бесследное передвижение), помогает броску его эффектом
    const nowMod = helpsOwnRoll(def.eff) || (!!def.spell && helpsOwnRoll(ownEff(rules.spells?.get?.(def.spell))));
    const when = /** @type {string[]} */ ([]).concat(def.when ?? []).find((w) => ROLL_WHEN.includes(w));
    const after = !!when && (def.hook === 'reroll-fail' || AFTER_ROLL.has(def.hook));
    if (!(nowMod && !when) && !after) continue;
    out.push({ ...base, kind: 'act', when: when ? WHEN_TEXT[when] : 'к броску', now: nowMod && !when, cmd: { t: 'use', act: a.id } });
  }
  // заклинания, которые можно наложить сейчас и которые помогают своему броску (Указание, Благословение, Ускорение…)
  const seen = new Set();
  for (const sp of sheet.spells || []) {
    if (seen.has(sp.id)) continue;
    const rec = rules.spells?.get?.(sp.id);
    if (!rec || !helpsOwnRoll(ownEff(rec))) continue;
    // «только на других» (Охраняющая связь: +1 к спасброскам получает тот, кого связали, а не заклинатель) — своему броску не помогает
    if (rec.tgt?.self === false) continue;
    // реакция на своё событие (Искусная острота: чужой бросок удался) перед своим броском не накладывается: её предложит само событие
    if (rec.time === 'reaction' && rec.when && !/** @type {string[]} */ ([]).concat(rec.when).some((w) => ROLL_WHEN.includes(w))) continue;
    seen.add(sp.id);
    // чем накладывается — из общего списка способов ядра (castWays), как на «Бое» и в правой шторке
    const way = selfWay(castWays(sheet, rules, rec.id));
    /** @type {any} */
    const cmd = way ? { ...way.cmd, opts: { self: true } } : { t: 'cast', spell: rec.id, opts: { self: true } };
    const free = way?.via === 'res' ? way : undefined;
    const lack = rec.lvl && !way ? 'нет ячеек' : undefined;
    out.push({ id: 'spell:' + rec.id, n: rec.n, kind: 'spell', spell: rec.id, lvl: rec.lvl, when: 'к броску', now: true, item: false, cmd, conc: !!(rec.eff?.conc || rec.conc), on: on.has(rec.id), lack, cost: rec.time, free: free?.res, ...(sp.no && sheet.spells.every((/** @type {any} */ x) => x.id !== sp.id || x.no) ? { no: sp.no } : {}) });
  }
  // уже действует и помогает броскам, а кнопки нет: зелье выпито (вещи в сумке больше нет), заклинание наложил союзник
  for (const a of st.act || []) {
    if (a.left === 'roll' || out.some((x) => x.id === a.id || x.spell === a.id)) continue;
    const spell = a.src === 'spell' || (a.src === 'other' && a.spell) ? rules.spells?.get?.(a.spell || a.id) : undefined;
    const r = spell ? undefined : rules.acts?.get?.(a.id);
    const eff = spell ? ownEff(spell) : r?.a?.eff;
    if (!helpsOwnRoll(eff)) continue;
    const n = spell?.n || (r?.owner?.kind === 'item' ? rules.items?.get?.(r.owner.id)?.n : r?.a?.n) || a.id;
    out.push({ id: a.id, n, kind: spell ? 'spell' : 'act', spell: spell?.id, when: 'к броску', now: true, item: r?.owner?.kind === 'item', on: true });
  }
  return out;
}


// ——— что применить к броску: один список для лотка и левой шторки (тред 2026-12-20) ———
// Раньше шторка (side.js rollActs) и лоток (tray-boost boostModel) собирали «что можно к броску» каждый своим обходом
// листа; ядро, научившись новому, доходило до одного и не доходило до другого. Теперь обход один, здесь:
// rollActs — всё, что герой может применить к своим броскам (для шторки, без вопроса «к какому»);
// rollOffers — то же для конкретного броска q (лоток): те же заклинания, а умения — все, что что-то меняют (лоток сам
// примеряет каждое на копии героя и оставляет только то, что меняет именно этот бросок).

/** Слова «когда» умений, которые применяют только на отдыхе: к броску не предлагаются. */
export const REST_WHEN = /^rest-(long|short)$/;

/**
 * Умения и вещи, которые лоток примеряет к броску: любое с эффектом (или заклинанием), не «само», не «после броска»
 * (те предлагаются, когда кубики легли) и не дело отдыха.
 * @param {any} sh @param {any} rules
 */
export function tryActs(sh, rules) {
  const out = [];
  for (const a of sh.acts || []) {
    const def = rules.acts?.get?.(a.id)?.a;
    if (!def || def.cost === 'auto' || def.cost === 'special') continue;
    if (/** @type {string[]} */ ([]).concat(def.when ?? []).some((w) => REST_WHEN.test(w))) continue;
    if (!def.eff && !def.spell) continue;
    if (def.hook === 'reroll-fail' || AFTER_ROLL.has(def.hook)) continue;
    out.push({ a, def });
  }
  return out;
}

/**
 * Список «что применить к броску» для лотка: умения на примерку + заклинания на себя (те же, что в левой шторке).
 * @param {any} sh @param {any} rules @param {any} hero
 */
export function rollOffers(sh, rules, hero) {
  return { acts: tryActs(sh, rules), spells: rollActs(rules, sh, hero).filter((a) => a.kind === 'spell') };
}
