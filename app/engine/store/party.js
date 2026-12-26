// @ts-check
// Партия на сервере (правая шторка «Партия», 2026-12-12): несколько героев разных игроков, общая казна и запасы.
// Схема и функции сервера: tools/sql/app-party.sql (app_party_mine / make / join / leave / change).
//
// Партию находят по коду из 6 знаков (без похожих 0/O, 1/I/L). Код героя (32 знака) соратникам не уходит:
// сервер отдаёт только карточки (имя, класс, хиты, КД, состояния). Когда спрашивать новое и отдавать свою карточку,
// решает party-sync.js; о новом сервер звонит сам (live.js).
//
// Сеть не обязательна: ошибки возвращаются как {ok:false, why}, последняя увиденная партия лежит на телефоне.

import { makeRpc, cloudId } from './cloud.js';
import { CONDITIONS } from '../format/dict.js';

/** Знаки кода партии: без 0 O 1 I L. */
export const CODE_ABC = '23456789ABCDEFGHJKMNPQRSTUVWXYZ';
/** Сколько героев может быть в партии. */
export const PARTY_MAX = 8;

/** Русские буквы, похожие на латинские (игрок набрал код на русской раскладке). */
const LOOK = /** @type {Record<string, string>} */ ({
  А: 'A', В: 'B', Е: 'E', К: 'K', М: 'M', Н: 'H', Р: 'P', С: 'C', Т: 'T', Х: 'X', У: 'Y', З: '3', Б: '6', Ч: '4',
});

/**
 * Код, как его понимает сервер: заглавные латинские, без пробелов и чёрточек; русские двойники заменены.
 * @param {string} text @returns {string} шесть знаков или '' (так код не бывает)
 */
export function normCode(text) {
  const s = String(text || '').toUpperCase().replace(/[А-ЯЁ]/g, (c) => LOOK[c] || c).replace(/[^0-9A-Z]/g, '');
  return s.length === 6 && [...s].every((c) => CODE_ABC.includes(c)) ? s : '';
}

/** Код для глаз: K7M-4PX. @param {string} code */
export const showCode = (code) => (code && code.length === 6 ? `${code.slice(0, 3)}-${code.slice(3)}` : code || '');

/**
 * Карточка героя для соратников: только то, что видно за столом.
 * @param {any} hero @param {any} sheet посчитанный лист @param {any} rules
 */
export function cardOf(hero, sheet, rules) {
  const cls = Object.entries(sheet.levels || {}).map(([id, lv]) => `${rules.classes?.get?.(id)?.n || id} ${lv}`).join(', ');
  const st = hero.state || {};
  const cond = (st.cond || []).map((/** @type {any} */ c) => /** @type {any} */ (CONDITIONS)[c.id] || c.id);
  if (st.exh) cond.push(`Истощение ${st.exh}`);
  /** @type {any} */
  const card = {
    n: String(hero.who?.name || 'Герой').slice(0, 40),
    cls: cls.slice(0, 60),
    lvl: sheet.lvl || 1,
    hp: [sheet.hp?.cur ?? 0, sheet.hp?.max ?? 0, sheet.hp?.temp || 0],
    ac: sheet.ac ?? 10,
  };
  const race = rules.races?.get?.(hero.build?.race)?.n;
  if (race) card.race = String(race).slice(0, 40);
  if (cond.length) card.cond = cond.slice(0, 16);
  if (st.form) card.form = String(rules.creatures?.get?.(st.form.id)?.n || st.form.id).slice(0, 40);
  if (st.conc) card.conc = 1;
  return card;
}

/**
 * @typedef {{me: boolean, card: any, at: string, ver?: number}} Member  ver — версия своей карточки (только у себя)
 * @typedef {{code: string, name: string, money: Record<string, number>, stock: Array<{k: string, id?: string, name: string, n: number}>,
 *            log: Array<{who: string, what: string, at: string}>, rev: number, ch?: string, members: Member[]}} Party  rev — версия всего видимого; ch — канал звонков (live.js)
 * @typedef {{money?: Record<string, number>, stock?: {k: string, id?: string, name?: string, d: number}, name?: string, note?: string, party?: string}} Change
 * @typedef {{ok: true, party: Party | null, no?: string, dup?: boolean, same?: boolean, seen?: string[]} | import('./cloud.js').Fail} PartyAnswer
 *   dup — действие с этим номером уже было; same — нового нет (party пуст), seen — когда каждый был на связи
 */

/** @param {any} p @returns {p is Party} */
const isParty = (p) => !!p && typeof p === 'object' && typeof p.code === 'string' && Array.isArray(p.members);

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
    if (d.same) return { ok: true, party: null, same: true, seen: Array.isArray(d.seen) ? d.seen : [] };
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
    /** Изменить казну, запасы или имя. op — номер действия (post.js): с ним повтор ничего не изменит. @param {string} hero @param {Change} ch @param {string} [op] */
    change: async (hero, ch, op) => only(hero) || call('app_party_change', { p_hero: hero, p_ch: ch, ...(op ? { p_op: op } : {}) }),
  };
}

/** Ключ последней увиденной партии на телефоне. @param {string} hero */
export const PARTY_KEY = (hero) => `app-party:${hero}`;
