// @ts-check
// Копия героя на сервере: проект Supabase «dnd-heroes», свои таблицы app_heroes и app_hero_history,
// вход только через функции app_hero_save / app_hero_load / app_hero_delete (схема: tools/sql/app-heroes.sql).
// Таблицы старых листов (heroes, hero_history) приложение не читает и не пишет.
//
// Ключ публичный (publishable): он только открывает две функции. Героя находит его код (32 знака),
// поэтому код героя = ссылка для переноса на другое устройство.
//
// Сеть не обязательна: любая ошибка возвращается как {ok:false}, игра продолжается на телефоне.

export const SERVER = {
  url: 'https://obqaaghorowolxgangnb.supabase.co',
  key: 'sb_publishable_kdD3LuvbtDCukPPh-CaUQw_Xyj0sCFr',
};

/** Сколько ждать ответа сервера. */
export const WAIT_MS = 8000;

/** Код героя, который понимает сервер: 32 знака 0–9 a–f. @param {string} id */
export const cloudId = (id) => /^[0-9a-f]{32}$/.test(id);

/**
 * @typedef {Object} Cloud
 * @property {(id: string, hero: any, base: number) => Promise<{ok: true, rev: number, conflict: boolean} | {ok: false, why: string}>} save
 * @property {(id: string) => Promise<{ok: true, found: false} | {ok: true, found: true, rev: number, hero: any} | {ok: false, why: string}>} load
 * @property {(id: string) => Promise<{ok: true, found: boolean} | {ok: false, why: string}>} [remove]  удалить (мягко: сервер прячет запись, копия остаётся в истории)
 */

/**
 * Вызов функции сервера: {ok:true, data} или {ok:false, why} (сеть не обязательна, ошибка не бросается).
 * @param {{url?: string, key?: string, fetch?: typeof fetch, wait?: number}} [o]
 * @returns {(fn: string, body: any) => Promise<{ok: true, data: any} | {ok: false, why: string}>}
 */
export function makeRpc(o = {}) {
  const url = o.url ?? SERVER.url;
  const key = o.key ?? SERVER.key;
  const wait = o.wait ?? WAIT_MS;
  /** @param {string} fn @param {any} body @returns {Promise<{ok: true, data: any} | {ok: false, why: string}>} */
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
      if (!res.ok) return { ok: false, why: `сервер ответил ${res.status}` };
      return { ok: true, data: await res.json() };
    } catch {
      return { ok: false, why: 'нет сети' };
    } finally {
      if (timer) clearTimeout(timer);
    }
  };
}

/**
 * @param {{url?: string, key?: string, fetch?: typeof fetch, wait?: number}} [o]
 * @returns {Cloud}
 */
export function makeCloud(o = {}) {
  const rpc = makeRpc(o);

  return {
    async save(id, hero, base) {
      if (!cloudId(id)) return { ok: false, why: 'герой только на телефоне' };
      const r = await rpc('app_hero_save', { p_id: id, p_data: hero, p_base: base || 0 });
      if (!r.ok) return { ok: false, why: r.why };
      const rev = Number(r.data?.rev);
      if (!Number.isInteger(rev)) return { ok: false, why: 'непонятный ответ сервера' };
      return { ok: true, rev, conflict: !!r.data?.conflict };
    },
    async load(id) {
      if (!cloudId(id)) return { ok: true, found: false };
      const r = await rpc('app_hero_load', { p_id: id });
      if (!r.ok) return { ok: false, why: r.why };
      if (!r.data) return { ok: true, found: false };
      const rev = Number(r.data.rev);
      if (!Number.isInteger(rev) || !r.data.data) return { ok: false, why: 'непонятный ответ сервера' };
      return { ok: true, found: true, rev, hero: r.data.data };
    },
    async remove(id) {
      if (!cloudId(id)) return { ok: true, found: false };
      const r = await rpc('app_hero_delete', { p_id: id });
      if (!r.ok) return { ok: false, why: r.why };
      return { ok: true, found: r.data === true };
    },
  };
}
