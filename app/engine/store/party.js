// @ts-check
// Партия на сервере (правая шторка «Партия», 2026-12-12): несколько героев разных игроков, общая казна и запасы.
// Схема и функции сервера: tools/sql/app-party.sql (app_party_mine / make / join / leave / change / drop / recode / pic / pics).
//
// Партию находят по коду из 6 знаков (без похожих 0/O, 1/I/L). Код героя (32 знака) соратникам не уходит:
// сервер отдаёт только карточки (cardOf: что игрок открыл) и место участника в партии (seat). Когда спрашивать новое и
// отдавать свою карточку, решает party-sync.js; о новом сервер звонит сам (live.js); портреты возит party-pics.js.
//
// Сеть не обязательна: ошибки возвращаются как {ok:false, why}, последняя увиденная партия лежит на телефоне.

import { makeRpc, cloudId } from './cloud.js';
import { normCode, showCode } from './party-code.js';
import { CONDITIONS, LANGS } from '../format/dict.js';
import { derive } from '../core/derive.js';
import { seeOf, thingOf, actKey, itemKey, isHidden } from '../core/see.js';
import { thingName } from '../core/spend.js';

export { normCode, showCode };

/** Сколько героев может быть в партии. */
export const PARTY_MAX = 8;

/** Больше этого карточка не бывает: сервер берёт до 4 КБ, а больше выбрасывает целиком. */
export const CARD_MAX = 3000;
/** Места «в руках» (format/hero.js, eq), остальные «надето». */
const HANDS = ['main', 'off', 'both', 'shield'];
const short = (/** @type {any} */ s, n = 40) => String(s).slice(0, n);
const bytes = (/** @type {any} */ x) => new TextEncoder().encode(JSON.stringify(x)).length;

/**
 * Карточка героя для соратников: только то, что игрок открыл (core/see.js). Закрытое не попадает сюда вовсе, значит, и на сервер:
 * соратники не могут его ни увидеть, ни заметить, что оно изменилось. Имя, класс, уровень и раса видны всегда; записи никогда.
 * Действие своей вещи (зелье, кольцо, свиток) — это «Вещи», а не «Бой». НОВОЕ ПОЛЕ карточки: решить, к какому разделу оно
 * относится, и дописать tests/store/party-card.test.js.
 * @param {any} hero @param {any} sheet посчитанный лист @param {any} rules
 */
export function cardOf(hero, sheet, rules) {
  const see = seeOf(hero);
  /** @type {any} */
  const card = {
    n: short(hero.who?.name || 'Герой'),
    cls: short(Object.entries(sheet.levels || {}).map(([id, lv]) => `${rules.classes?.get?.(id)?.n || id} ${lv}`).join(', '), 60),
    lvl: sheet.lvl || 1,
  };
  const race = rules.races?.get?.(hero.build?.race)?.n;
  if (race) card.race = short(race);
  if (see.fight) fightOn(card, hero, sheet, rules, see.things);
  if (see.things) thingsOn(card, hero, sheet, rules);
  if (see.me) {
    const langs = langsOn(hero, sheet, rules, see);
    if (langs.length) card.langs = langs.slice(0, 12).map((/** @type {string} */ x) => /** @type {any} */ (LANGS)[x] || x);
    if (hero.who?.look) card.look = short(hero.who.look, 400);
  }
  // не помещается: сначала уходит длинное и второстепенное, хиты и состояния остаются
  for (const k of ['look', 'worn', 'hands', 'eff', 'langs', 'cond']) {
    while (bytes(card) > CARD_MAX && card[k]?.length) card[k] = typeof card[k] === 'string' ? '' : card[k].slice(0, -1);
    if (card[k] && !card[k].length) delete card[k];
  }
  return card;
}

/** «Бой»: хиты, состояния, что действует и от кого. @param {any} card @param {any} hero @param {any} sheet @param {any} rules @param {boolean} things открыты ли вещи */
function fightOn(card, hero, sheet, rules, things) {
  const st = hero.state || {};
  /** Видно ли партии: своя вещь только при открытых вещах, спрятанное никогда. @param {any} a */
  const open = (a) => (things || !thingOf(a, rules)) && !isHidden(hero, actKey(a, rules));
  const name = (/** @type {any} */ a) => {
    const id = a.spell || (a.src === 'spell' ? a.id : '');
    // у вещи умение зовётся «Выпить», а действует зелье
    return thingName(rules, a) || a.n || (id ? rules.spells?.get?.(id)?.n : a.src === 'basic' ? '' : rules.acts?.get?.(a.id)?.a?.n) || '';
  };
  card.hp = [sheet.hp?.cur ?? 0, sheet.hp?.max ?? 0, sheet.hp?.temp || 0];
  if (st.death?.dead) card.down = 'dead';
  else if (st.death?.stable && card.hp[0] <= 0) card.down = 'stable';
  const cond = (st.cond || []).map((/** @type {any} */ c) => /** @type {any} */ (CONDITIONS)[c.id] || c.id);
  if (st.exh) cond.push(`Истощение ${st.exh}`);
  if (cond.length) card.cond = [...new Set(cond)].slice(0, 16);
  const acts = st.act || [];
  if (st.form) {
    const by = acts.find((/** @type {any} */ a) => a.id === st.form.via) || { id: st.form.via, src: rules.acts?.get?.(st.form.via)?.owner?.kind === 'item' ? 'item' : 'act' };
    if (open(by)) {
      card.form = short(rules.creatures?.get?.(st.form.id)?.n || st.form.id);
      // ранят сейчас облик, а не самого героя: видно и его хиты, иначе друзьям не понять, кого лечить
      const f = st.form.hp && sheet.form?.hp;
      if (f) card.fhp = [f.cur ?? 0, f.max ?? 0, f.temp || 0];
    }
  }
  // держит концентрацией: видно, что именно (старые приложения читают это поле как «да»)
  const held = st.conc && acts.find((/** @type {any} */ a) => a.conc && a.id === st.conc.id);
  if (st.conc && open(held || { id: st.conc.id, src: 'spell' })) card.conc = short(held ? name(held) : rules.spells?.get?.(st.conc.id)?.n || '') || 1;
  // действует на самого героя: чужое с именем того, кто наложил, и своё, кроме того, что лежит на других
  const eff = acts.filter((/** @type {any} */ a) => a !== held && open(a) && name(a) && (a.src === 'other' || (a.opts?.self !== false && !a.opts?.foe)))
    .map((/** @type {any} */ a) => ({ id: a.spell || a.id, n: short(name(a)), ...(a.by ? { by: short(a.by) } : {}) }));
  if (eff.length) card.eff = eff.slice(0, 12);
}

/**
 * Лист без спрятанного: что вещь или эффект дают числом или языком, тоже не выдаёт их. Прятать нечего — тот же лист.
 * @param {any} hero @param {any} sheet @param {any} rules @param {(it: any) => boolean} item какую вещь оставить @param {(a: any) => boolean} act какой эффект
 */
function without(hero, sheet, rules, item, act) {
  const all = hero.bag?.items || [], acts = hero.state?.act || [];
  const items = all.filter(item), own = acts.filter(act);
  if (own.length === acts.length && !all.some((/** @type {any} */ it) => it.eq !== undefined && !items.includes(it))) return sheet;
  return derive({ ...hero, bag: { ...hero.bag, items }, state: { ...hero.state, act: own } }, rules);
}

/** «О герое»: языки. Язык от вещи виден вместе с вещами, от эффекта — вместе с боем. @param {any} hero @param {any} sheet @param {any} rules @param {ReturnType<typeof seeOf>} see @returns {string[]} */
function langsOn(hero, sheet, rules, see) {
  if (!sheet.langs?.length) return [];
  return without(hero, sheet, rules, (it) => see.things && !isHidden(hero, itemKey(it)),
    (a) => (thingOf(a, rules) ? see.things : see.fight) && !isHidden(hero, actKey(a, rules))).langs || [];
}

/** «Вещи и деньги»: КД, что в руках и надето, кошелёк. @param {any} card @param {any} hero @param {any} sheet @param {any} rules */
function thingsOn(card, hero, sheet, rules) {
  const all = hero.bag?.items || [], secret = all.filter((/** @type {any} */ it) => isHidden(hero, itemKey(it)));
  // спрятанное кольцо не выдаёт себя и числом: КД считается так, будто его нет
  card.ac = without(hero, sheet, rules, (it) => !secret.includes(it), (a) => !isHidden(hero, actKey(a, rules))).ac ?? 10;
  const name = (/** @type {any} */ it) => short(it.hid ? 'Неизученная вещь' : (it.id !== undefined && rules.items?.get?.(it.id)?.n) || it.name || 'Вещь', 60);
  const list = (/** @type {(it: any) => boolean} */ f) => all.filter((/** @type {any} */ it) => !secret.includes(it) && f(it)).map(name).slice(0, 12);
  const hands = list((it) => HANDS.includes(it.eq) || (it.rdy && it.eq === undefined)), worn = list((it) => it.eq !== undefined && !HANDS.includes(it.eq));
  if (hands.length) card.hands = hands;
  if (worn.length) card.worn = worn;
  card.money = Object.fromEntries(Object.entries(hero.bag?.money || {}).filter(([, v]) => v));
}

/** Ключ вещи в запасах на сервере не длиннее этого (app_party, поле k). */
const KEY_MAX = 80;

/**
 * Вещь героя в общих запасах: ключ и имя. Сервер хранит у вещи только ключ, id, имя и число, а свиток без своего заклинания
 * и палочка без своих потраченных зарядов уже другие вещи (ОЩ-49). Поэтому всё это дописано к ключу («spell-scroll-3~sp=fireball»):
 * такие вещи и лежат отдельно от обычных, а разбирает ключ stockIn, когда вещь берут обратно.
 * @param {any} it вещь сумки @param {any} rules @returns {{k: string, name: string}}
 */
export function stockOf(it, rules) {
  if (it.id === undefined) return { k: 'n:' + String(it.name).toLowerCase(), name: it.name };
  const n = rules.items?.get?.(it.id)?.n || it.id;
  const sp = it.sp !== undefined ? rules.spells?.get?.(it.sp)?.n : undefined;
  const own = /** @type {[string, any][]} */ ([['sp', sp && it.sp], ['ch', it.ch || undefined], ['base', it.base]]).filter(([, v]) => v !== undefined && v !== false).map(([x, v]) => `~${x}=${v}`);
  let k = it.id;
  for (const x of own) if (k.length + x.length <= KEY_MAX) k += x;
  return { k, name: short(`${n}${sp ? `: ${sp}` : ''}${it.ch ? `, зарядов потрачено ${it.ch}` : ''}`, 60) };
}

/** Вещь из запасов обратно в сумку: поля команды item.add. @param {{k: string, id?: string}} x @param {any} rules @returns {any} */
export function stockIn(x, rules) {
  /** @type {any} */
  const out = { id: x.id };
  for (const part of String(x.k ?? '').split('~').slice(1)) {
    const [f, v] = part.split('=');
    if (f === 'ch' && /^\d+$/.test(v)) out.ch = Number(v);
    else if (f === 'sp' && rules.spells?.has?.(v)) out.sp = v;
    else if (f === 'base' && rules.items?.has?.(v)) out.base = v;
  }
  return out;
}

/**
 * @typedef {{me: boolean, card: any, seat?: string, off?: string | null, pic?: string, ver?: number}} Member  seat — место в партии (прежний сервер
 *   его не знает); off — с каких пор нет связи; pic — отпечаток маленького портрета; ver — версия своей карточки (только у себя)
 * @typedef {{code: string, name: string, money: Record<string, number>, stock: Array<{k: string, id?: string, name: string, n: number, it?: any}>, whole?: boolean,
 *            log: Array<{who: string, what: string, at: string}>, rev: number, ch?: string, members: Member[], mail?: Mail[]}} Party  rev — версия всего видимого; ch — канал звонков (live.js); stock[].it — вещь целиком, если она не такая, как новая (whole.js); whole — сервер умеет хранить такие
 * @typedef {{id: string, to: string, toN: string, by: string, byN: string, it: any, n: number, at: string, got?: boolean, lost?: boolean}} Mail  вещь от друга другу: видна
 *   только им двоим; to, by — места в партии; got — уже у получателя; lost — друг вышел из партии и сам её не заберёт
 * @typedef {{money?: Record<string, number>, stock?: {k: string, id?: string, name?: string, d: number, it?: any}, hand?: {to: string, it: any, n: number}, fetch?: string, name?: string, note?: string, party?: string}} Change
 * @typedef {{ok: true, party: Party | null, no?: string, dup?: boolean, same?: boolean, off?: (string | null)[]} | import('./cloud.js').Fail} PartyAnswer
 *   dup — действие с этим номером уже было; same — нового нет (party пуст), off — с каких пор каждый без связи (null — на связи)
 */

/** @param {any} p @returns {p is Party} */
const looksParty = (p) => !!p && typeof p === 'object' && typeof p.code === 'string' && Array.isArray(p.members);
/** Партия ли это; карточки соратников заодно приводятся к своему виду. @param {any} p @returns {p is Party} */
const isParty = (p) => {
  if (!looksParty(p)) return false;
  p.members = p.members.filter((m) => m && typeof m === 'object');
  for (const m of p.members) m.card = cardIn(m.card);
  return true;
};

const isStr = (/** @type {any} */ v) => typeof v === 'string', isNum = (/** @type {any} */ v) => Number.isFinite(v);
const isHp = (/** @type {any} */ v) => Array.isArray(v) && v.length >= 2 && v.every(isNum);
const strings = (/** @type {any} */ v) => Array.isArray(v) && v.every(isStr);
/** Каким бывает поле карточки (cardOf). @type {Record<string, (v: any) => boolean>} */
const CARD = {
  n: isStr, cls: isStr, race: isStr, look: isStr, down: isStr, form: isStr, lvl: isNum, ac: isNum, hp: isHp, fhp: isHp,
  cond: strings, langs: strings, hands: strings, worn: strings, conc: (v) => isStr(v) || v === 1 || v === true,
  eff: (v) => Array.isArray(v) && v.every((x) => x && isStr(x.n)),
  money: (v) => !!v && typeof v === 'object' && Object.values(v).every(isNum),
};
/**
 * Карточка, пришедшая с сервера: он проверяет только размер. Поле не того вида выбрасываем, остальное показываем: одна испорченная
 * карточка не должна закрывать партию всем (СД-12). Незнакомое поле (друг на более новой версии) не трогаем.
 * @param {any} card
 */
export function cardIn(card) {
  if (!card || typeof card !== 'object' || Array.isArray(card)) return {};
  return Object.fromEntries(Object.entries(card).filter(([k, v]) => (CARD[k] ? CARD[k](v) : v !== null)));
}

/**
 * Связь с партией на сервере.
 * @param {{url?: string, key?: string, fetch?: typeof fetch, wait?: number, rpc?: (fn: string, body: any) => Promise<any>}} [o]
 */
export function makeParty(o = {}) {
  const rpc = o.rpc ?? makeRpc(o);
  /** Сервер прежнего вида: версий не знает. */
  let plain = false;

  /** @param {string} fn @param {any} body @returns {Promise<PartyAnswer>} */
  async function call(fn, body) {
    const r = await rpc(fn, body);
    if (!r.ok) return r;
    const d = r.data;
    if (d === null || d === undefined) return { ok: true, party: null };
    if (isParty(d)) return { ok: true, party: d };
    if (d.same) return { ok: true, party: null, same: true, off: Array.isArray(d.off) ? d.off : [] };
    const dup = d.dup ? { dup: true } : {};
    if (d.no) return { ok: true, party: isParty(d.state) ? d.state : null, no: String(d.no), ...dup };
    if (d.dup) return { ok: true, party: isParty(d.state) ? d.state : null, ...dup };
    if (isParty(d.state)) return { ok: true, party: d.state };
    return { ok: false, why: 'непонятный ответ сервера' };
  }

  /** @param {string} hero */
  const only = (hero) => (cloudId(hero) ? null : /** @type {PartyAnswer} */ ({ ok: true, party: null, no: 'hero' }));

  return {
    /**
     * Моя партия (и свежая карточка, если дана). have — что телефон уже показывает: нового нет, ответ короткий (same).
     * @param {string} hero @param {any} [card] @param {{code: string, rev: number} | null} [have] @param {number} [ver] версия карточки
     * @returns {Promise<PartyAnswer>}
     */
    mine: async (hero, card, have, ver) => {
      const no = only(hero);
      if (no) return no;
      const body = { p_hero: hero, p_card: card ?? null };
      const more = { ...(have ? { p_code: have.code, p_rev: have.rev } : {}), ...(card && ver !== undefined ? { p_ver: ver } : {}) };
      if (!plain && Object.keys(more).length) {
        const r = await call('app_party_mine', { ...body, ...more });
        if (r.ok || r.status !== 404) return r;
        plain = true;
      }
      return call('app_party_mine', body);
    },
    /** Собрать новую. @param {string} hero @param {any} card @param {string} [name] */
    make: async (hero, card, name = '') => only(hero) || call('app_party_make', { p_hero: hero, p_card: card, p_name: name }),
    /** Войти по коду. @param {string} hero @param {string} code @param {any} card */
    join: async (hero, code, card) => {
      const c = normCode(code);
      if (!c) return /** @type {PartyAnswer} */ ({ ok: true, party: null, no: 'code' });
      return only(hero) || call('app_party_join', { p_hero: hero, p_code: c, p_card: card });
    },
    /** Выйти. @param {string} hero @returns {Promise<{ok: true, left: boolean} | import('./cloud.js').Fail>} */
    leave: async (hero) => {
      if (!cloudId(hero)) return { ok: true, left: false };
      const r = await rpc('app_party_leave', { p_hero: hero });
      return r.ok ? { ok: true, left: r.data === true } : r;
    },
    /** Убрать соратника из партии; его герой цел. @param {string} hero @param {string} seat */
    drop: async (hero, seat) => only(hero) || call('app_party_drop', { p_hero: hero, p_seat: seat }),
    /** Новый код партии: прежний больше не пускает. was — код, который видел игрок: он уже другой — ничего не меняется. @param {string} hero @param {string} was */
    recode: async (hero, was) => only(hero) || call('app_party_recode', { p_hero: hero, p_code: was }),
    /** Свой маленький портрет для соратников; null — портрета нет. @param {string} hero @param {string | null} pic @param {string | null} mark */
    pic: (hero, pic, mark) => rpc('app_party_pic', { p_hero: hero, p_pic: pic, p_mark: mark }),
    /** Маленькие портреты соратников: отпечаток → картинка. @param {string} hero @param {string[]} want */
    pics: (hero, want) => rpc('app_party_pics', { p_hero: hero, p_want: want }),
    /** Изменить казну, запасы или имя. op — номер действия (post.js): с ним повтор ничего не изменит. @param {string} hero @param {Change} ch @param {string} [op] */
    change: async (hero, ch, op) => only(hero) || call('app_party_change', { p_hero: hero, p_ch: ch, ...(op ? { p_op: op } : {}) }),
  };
}

/** Ключ последней увиденной партии на телефоне. @param {string} hero */
export const PARTY_KEY = (hero) => `app-party:${hero}`;
/** Ключ партии, из которой героя убрали. @param {string} hero */
export const LOST_KEY = (hero) => `app-party-lost:${hero}`;
