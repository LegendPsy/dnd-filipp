// @ts-check
// Копия героя на сервере: проект Supabase «dnd-heroes», свои таблицы app_heroes и app_hero_history,
// вход только через функции app_hero_save / load / delete / back (схема: tools/sql/app-heroes.sql).
// Таблицы старых листов (heroes, hero_history) приложение не читает и не пишет.
//
// Ключ публичный (publishable): он только открывает две функции. Героя находит его код (32 знака),
// поэтому код героя = ссылка для переноса на другое устройство.
//
// Сеть не обязательна: любая ошибка возвращается как {ok:false}, игра продолжается на телефоне.
// firm: true — сервер ответил «так нельзя» (4xx): повторять то же самое бесполезно. Без firm (нет сети, 5xx, 429) стоит
// попробовать позже (retry.js).
// limit — отказ по пределу сервера (tools/sql/app-limits.sql): 'many' слишком часто, 'room' на сервере мало места (оба
// пройдут позже сами), 'big' герой слишком большой (firm: поможет только сам игрок).
//
// Портрет (до 200 КБ) не ездит с каждым шагом: телефон шлёт его отпечаток, а картинку только если сервер ответил,
// что такой у него нет. Сервер прежнего вида отпечатков не знает (404) — тогда шлём героя целиком, как раньше.

export const SERVER = {
  url: 'https://obqaaghorowolxgangnb.supabase.co',
  key: 'sb_publishable_kdD3LuvbtDCukPPh-CaUQw_Xyj0sCFr',
};

/** Сколько ждать ответа сервера. */
export const WAIT_MS = 8000;

/** Код героя, который понимает сервер: 32 знака 0–9 a–f. @param {string} id */
export const cloudId = (id) => /^[0-9a-f]{32}$/.test(id);

/** Стоит ли повторить тот же запрос позже. @param {number} status */
const firmStatus = (status) => status >= 400 && status < 500 && ![408, 425, 429].includes(status);

/** Слово предела из ответа сервера. @param {any} res @returns {Promise<{limit?: Limit}>} */
async function limitOf(res) {
  if (res.status !== 429 && res.status !== 413) return {};
  try {
    const m = /^limit: (many|room|big)$/.exec((await res.json()).message);
    return m ? { limit: /** @type {Limit} */ (m[1]) } : {};
  } catch {
    return {};
  }
}

/** Отпечаток картинки, тот же, что считает сервер (app_pic_mark): sha256 текста. null — телефон считать не умеет. @param {string} text */
export async function picMark(text) {
  try {
    const b = await globalThis.crypto.subtle.digest('SHA-256', new TextEncoder().encode(text));
    return Array.from(new Uint8Array(b), (x) => x.toString(16).padStart(2, '0')).join('');
  } catch {
    return null;
  }
}

/**
 * @typedef {'many' | 'room' | 'big'} Limit
 * @typedef {{ok: false, why: string, status?: number, firm?: boolean, limit?: Limit}} Fail
 * @typedef {(fn: string, body: any) => Promise<{ok: true, data: any} | Fail>} Rpc
 *
 * @typedef {Object} Cloud
 * @property {(id: string, hero: any, base: number) => Promise<{ok: true, rev: number, conflict: boolean, ch?: string} | Fail>} save
 *   ch — канал героя, в который сервер звонит о новых сохранениях (live.js)
 * @property {(id: string, have?: {rev: number, hero: any}) => Promise<{ok: true, found: false} | {ok: true, found: true, rev: number, hero: any, same?: boolean, ch?: string} | Fail>} load
 *   have — что уже есть на телефоне: новее нет → same: true и без героя; портрет прежний → сервер его не шлёт
 * @property {(id: string) => Promise<{ok: true, found: boolean} | Fail>} [remove]  удалить: 30 дней можно вернуть, потом сервер стирает героя
 * @property {(id: string) => Promise<{ok: true, found: false} | {ok: true, found: true, rev: number, hero: any, ch?: string} | Fail>} [back]  вернуть
 *   удалённого; found: false — срок вышел
 */

/**
 * Вызов функции сервера: {ok:true, data} или {ok:false, why} (сеть не обязательна, ошибка не бросается).
 * @param {{url?: string, key?: string, fetch?: typeof fetch, wait?: number}} [o]
 * @returns {Rpc}
 */
export function makeRpc(o = {}) {
  const url = o.url ?? SERVER.url;
  const key = o.key ?? SERVER.key;
  const wait = o.wait ?? WAIT_MS;
  return async function rpc(fn, body) {
    const f = o.fetch ?? globalThis.fetch;
    if (!f) return { ok: false, why: 'нет сети' };
    const ctl = typeof AbortController === 'function' ? new AbortController() : null;
    const timer = ctl ? setTimeout(() => ctl.abort(), wait) : null;
    try {
      const res = await f(`${url}/rest/v1/rpc/${fn}`, {
        method: 'POST',
        headers: { apikey: key, 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
        signal: ctl?.signal,
      });
      if (!res.ok) return { ok: false, why: `сервер ответил ${res.status}`, status: res.status, firm: firmStatus(res.status), ...await limitOf(res) };
      return { ok: true, data: await res.json() };
    } catch {
      return { ok: false, why: 'нет сети' };
    } finally {
      if (timer) clearTimeout(timer);
    }
  };
}

/**
 * @param {{url?: string, key?: string, fetch?: typeof fetch, wait?: number, rpc?: Rpc}} [o]
 * @returns {Cloud}
 */
export function makeCloud(o = {}) {
  const rpc = o.rpc ?? makeRpc(o);
  /** Сервер прежнего вида: отпечатков не знает. */
  let plain = false;
  /** Он же не знает и короткого ответа «новее нет». */
  let long = false;
  /** Последний посчитанный отпечаток: картинка меняется редко. @type {{pic: string, mark: string | null} | null} */
  let last = null;

  /** Отпечаток портрета героя или null. @param {any} hero */
  async function markOf(hero) {
    const pic = hero?.who?.portrait;
    if (typeof pic !== 'string' || !pic) return null;
    if (last?.pic !== pic) last = { pic, mark: await picMark(pic) };
    return last.mark;
  }

  /** Героя с портретом — без картинки, с отпечатком; null — слать целиком. @param {string} id @param {any} hero @param {number} base */
  async function light(id, hero, base) {
    const mark = plain ? null : await markOf(hero);
    if (!mark) return null;
    const { portrait, ...who } = hero.who;
    const r = await rpc('app_hero_save', { p_id: id, p_data: { ...hero, who }, p_base: base || 0, p_pic: mark });
    if (!r.ok && r.status === 404) {
      plain = true;
      return null;
    }
    return r.ok && r.data?.no === 'pic' ? null : r;
  }

  /** Герой из ответа сервера (app_hero_load, app_hero_back). @param {Awaited<ReturnType<Rpc>>} r */
  function heroIn(r) {
    if (!r.ok) return r;
    if (!r.data) return /** @type {{ok: true, found: false}} */ ({ ok: true, found: false });
    const rev = Number(r.data.rev);
    const ch = r.data.ch ? { ch: r.data.ch } : {};
    if (Number.isInteger(rev) && r.data.same) return /** @type {const} */ ({ ok: true, found: true, rev, hero: null, same: true, ...ch });
    if (!Number.isInteger(rev) || !r.data.data) return /** @type {const} */ ({ ok: false, why: 'непонятный ответ сервера' });
    return /** @type {const} */ ({ ok: true, found: true, rev, hero: r.data.data, ...ch });
  }

  return {
    async save(id, hero, base) {
      if (!cloudId(id)) return { ok: false, why: 'герой только на телефоне', firm: true };
      const r = await light(id, hero, base) ?? await rpc('app_hero_save', { p_id: id, p_data: hero, p_base: base || 0 });
      if (!r.ok) return r;
      const rev = Number(r.data?.rev);
      if (!Number.isInteger(rev)) return { ok: false, why: 'непонятный ответ сервера' };
      return { ok: true, rev, conflict: !!r.data?.conflict, ...(r.data?.ch ? { ch: r.data.ch } : {}) };
    },
    async load(id, have) {
      if (!cloudId(id)) return { ok: true, found: false };
      const mark = have && !long ? await markOf(have.hero) : null;
      let r = have && !long ? await rpc('app_hero_load', { p_id: id, p_rev: have.rev, ...(mark ? { p_pic: mark } : {}) }) : null;
      if (r && !r.ok && r.status === 404) {
        long = true;
        r = null;
      }
      r ??= await rpc('app_hero_load', { p_id: id });
      const got = heroIn(r);
      return got.ok && got.found && mark && r.ok && r.data.pic === mark ? { ...got, hero: { ...got.hero, who: { ...got.hero.who, portrait: have?.hero.who.portrait } } } : got;
    },
    async remove(id) {
      if (!cloudId(id)) return { ok: true, found: false };
      const r = await rpc('app_hero_delete', { p_id: id });
      if (!r.ok) return r;
      return { ok: true, found: r.data === true };
    },
    async back(id) {
      return cloudId(id) ? heroIn(await rpc('app_hero_back', { p_id: id })) : { ok: true, found: false };
    },
  };
}
