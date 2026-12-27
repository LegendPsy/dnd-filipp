// @ts-check
// АККАУНТ: вход через Google. Пароль видит только Google, почту хранит вход Supabase (схема auth), у героя на сервере только
// номер хозяина (tools/sql/app-account.sql).
//
// Как проходит вход, без библиотек:
//   1. loginUrl → вся страница уходит на accounts.google.com, человек выбирает аккаунт;
//   2. Google возвращает на наш адрес, ответ (id_token) лежит после «#», на сервер сайта он не попадает → takeBack;
//   3. enter меняет ответ на вход Supabase: короткий ключ (час) и длинный, которым ключ обновляется сам (token).
//
// СО ЗНАЧКА НА АЙФОНЕ страница Google открывается маленьким окошком внутри приложения и зависает на пароле (проба на айфоне
// Алексея 2026-12-27). Поэтому вход идёт в браузере, а память у браузера и у значка разная. Значок придумывает ключ
// (openDoor), в адрес для браузера уходит только его отпечаток; браузер оставляет ответ Google на сервере «у двери» (leaveAtDoor),
// значок забирает его своим ключом и входит сам (knock). На обоих экранах одно и то же число (doorNumber): человек видит, что
// впускает именно себя.
//
// Ключи: app-account — кто вошёл; app-login — начатый вход; app-door — значок ждёт браузер.

import { SERVER, WAIT_MS, makeRpc, picMark } from './cloud.js';

/** Имя приложения у Google (Client ID). Не секрет: оно видно в адресе страницы входа. */
export const CLIENT = '140971784311-o74ojf5q9d80gkk4lrk0s11bbjviuhmp.apps.googleusercontent.com';
const GOOGLE = 'https://accounts.google.com/o/oauth2/v2/auth';
const KEY = { me: 'app-account', login: 'app-login', door: 'app-door' };
/** Сколько ответ ждёт у двери (столько же держит сервер). */
export const DOOR_MS = 10 * 60_000;
/** За сколько до конца обновляем короткий ключ. */
const EARLY_MS = 60_000;

/**
 * @typedef {import('./local.js').KV} KV
 * @typedef {import('./cloud.js').Fail} Fail
 * @typedef {{kv: KV, fetch?: typeof fetch, now?: () => number, url?: string, key?: string, wait?: number}} Env
 *
 * @typedef {Object} Me
 * @property {string} id      номер хозяина на сервере
 * @property {string} name
 * @property {string} mail
 * @property {string} access  короткий ключ
 * @property {string} refresh длинный ключ
 * @property {number} until   до какого времени годится короткий (мс)
 * @property {boolean} [again] вход больше не действует: войти ещё раз
 *
 * @typedef {{ok: true} | {ok: false, why: 'net' | 'cancel' | 'other' | 'refused'}} Entered
 *   net — нет связи; cancel — человек передумал; other — ответ не на эту попытку; refused — Google или сервер не пустил
 */

/** @param {Env} env */
const now = (env) => (env.now ? env.now() : Date.now());
/** @param {KV} kv @param {string} k */
function read(kv, k) {
  try {
    return JSON.parse(kv.getItem(k) || 'null');
  } catch {
    return null;
  }
}
/** @param {KV} kv @param {string} k @param {any} v null — убрать */
function write(kv, k, v) {
  try {
    if (v == null) kv.removeItem(k);
    else kv.setItem(k, JSON.stringify(v));
    return true;
  } catch {
    return false;
  }
}
const random = (n = 32) => Array.from(globalThis.crypto.getRandomValues(new Uint8Array(n)), (b) => b.toString(16).padStart(2, '0')).join('');

/** Кто вошёл на этом устройстве. @param {KV} kv @returns {Me | null} */
export function me(kv) {
  const m = read(kv, KEY.me);
  return m && typeof m.id === 'string' && typeof m.refresh === 'string' ? m : null;
}

/** Забыть вошедшего на этом устройстве (героев убирает mine.js). @param {KV} kv */
export const forget = (kv) => void write(kv, KEY.me, null);

/** Запрос ко входу Supabase. @param {Env} env @param {string} path @param {any} body @param {string} [token] @returns {Promise<{ok: true, data: any} | {ok: false, status: number}>} */
async function auth(env, path, body, token) {
  const f = env.fetch ?? globalThis.fetch, ctl = new AbortController();
  const timer = setTimeout(() => ctl.abort(), env.wait ?? WAIT_MS);
  try {
    const r = await f(`${env.url ?? SERVER.url}/auth/v1/${path}`, {
      method: 'POST', signal: ctl.signal, body: JSON.stringify(body),
      headers: { apikey: env.key ?? SERVER.key, 'Content-Type': 'application/json', ...(token ? { Authorization: 'Bearer ' + token } : {}) },
    });
    if (!r.ok) return { ok: false, status: r.status };
    return { ok: true, data: r.status === 204 ? null : await r.json() };
  } catch {
    return { ok: false, status: 0 };
  } finally {
    clearTimeout(timer);
  }
}

/** Записать вход из ответа Supabase. @param {Env} env @param {any} d @param {Me | null} [was] */
function keep(env, d, was) {
  const u = d.user || {}, x = u.user_metadata || {};
  return write(env.kv, KEY.me, {
    id: u.id || was?.id, name: String(x.name || x.full_name || was?.name || ''), mail: String(u.email || was?.mail || ''),
    access: d.access_token, refresh: d.refresh_token, until: now(env) + (Number(d.expires_in) || 3600) * 1000,
  });
}

// ── вход ──

/**
 * Начать вход: адрес страницы Google. back — куда вернуться (адрес приложения без знаков после «?»), door — вход для значка,
 * to — что стояло после «?» (приглашение в партию): вернуть на место.
 * @param {Env} env @param {string} back @param {{door?: string, to?: string}} [o]
 */
export async function loginUrl(env, back, o = {}) {
  const state = random(16), nonce = random(16);
  write(env.kv, KEY.login, { state, nonce, at: now(env), ...o });
  // Google кладёт в ответ отпечаток, а сам nonce знает только этот телефон: чужой ответ сюда не подложить
  return `${GOOGLE}?${new URLSearchParams({
    client_id: CLIENT, redirect_uri: back, response_type: 'id_token', scope: 'openid email profile', state, nonce: /** @type {string} */ (await picMark(nonce)), prompt: 'select_account',
  })}`;
}

/**
 * Вернулись от Google: разобрать то, что после «#». null — это не ответ Google.
 * @param {Env} env @param {string} hash
 * @returns {{ok: true, token: string, nonce: string, door?: string, to?: string} | {ok: false, why: 'cancel' | 'other' | 'refused', door?: string, to?: string} | null}
 */
export function takeBack(env, hash) {
  const b = new URLSearchParams(hash.replace(/^#/, ''));
  if (!b.has('state') || !(b.has('id_token') || b.has('error'))) return null;
  const l = read(env.kv, KEY.login);
  if (!l || b.get('state') !== l.state) return { ok: false, why: 'other' };
  write(env.kv, KEY.login, null);
  const { door, to } = l;
  const token = b.get('id_token');
  if (!token) return { ok: false, why: b.get('error') === 'access_denied' ? 'cancel' : 'refused', door, to };
  return { ok: true, token, nonce: l.nonce, door, to };
}

/** Войти с ответом Google. @param {Env} env @param {{token: string, nonce: string}} g @returns {Promise<Entered>} */
export async function enter(env, g) {
  const r = await auth(env, 'token?grant_type=id_token', { provider: 'google', id_token: g.token, nonce: g.nonce });
  if (!r.ok) return { ok: false, why: r.status >= 400 && r.status < 500 && r.status !== 429 ? 'refused' : 'net' };
  return r.data?.access_token && r.data.refresh_token && r.data.user?.id && keep(env, r.data) ? { ok: true } : { ok: false, why: 'refused' };
}

// ── вход со значка на айфоне ──

/** Значок ждёт браузер: ключ, отпечаток для адреса, число. @param {string} key */
async function doorOf(key) {
  const door = /** @type {string} */ (await picMark(key));
  return { key, door, number: doorNumber(door) };
}
/** Число, одинаковое на обоих экранах: от 10 до 99. @param {string} door */
export const doorNumber = (door) => 10 + (parseInt(door.slice(0, 8), 16) % 90);

/** Приготовить дверь (или вернуть уже открытую). @param {Env} env @param {{fresh?: boolean}} [o] */
export async function openDoor(env, o = {}) {
  const d = read(env.kv, KEY.door);
  if (!o.fresh && d?.key && now(env) - d.at < DOOR_MS) return { ...await doorOf(d.key), went: !!d.went };
  const key = random();
  write(env.kv, KEY.door, { key, at: now(env) });
  return { ...await doorOf(key), went: false };
}
/** Человек ушёл в браузер: теперь есть чего ждать. @param {Env} env */
export function wentOut(env) {
  const d = read(env.kv, KEY.door);
  if (d?.key) write(env.kv, KEY.door, { key: d.key, at: now(env), went: true });
}
/** Ждёт ли значок браузер. @param {Env} env */
export function waiting(env) {
  const d = read(env.kv, KEY.door);
  return !!d?.went && now(env) - d.at < DOOR_MS;
}
/** Больше не ждать. @param {Env} env */
export const shutDoor = (env) => void write(env.kv, KEY.door, null);

/** Браузер: оставить ответ Google у двери. @param {Env} env @param {string} door @param {{token: string, nonce: string}} g @returns {Promise<Entered>} */
export async function leaveAtDoor(env, door, g) {
  const r = await makeRpc(env)('app_door_put', { p_door: door, p_token: g.token, p_nonce: g.nonce });
  return r.ok ? { ok: true } : { ok: false, why: r.firm ? 'refused' : 'net' };
}
/** Значок: забрать ответ и войти. null — в браузере ещё не вошли. @param {Env} env @returns {Promise<Entered | null>} */
export async function knock(env) {
  const d = read(env.kv, KEY.door);
  if (!d?.key) return null;
  const r = d.got ? { ok: /** @type {const} */ (true), data: d.got } : await makeRpc(env)('app_door_take', { p_key: d.key });
  if (!r.ok) return r.firm ? { ok: false, why: 'refused' } : null;
  if (!r.data?.token) return null;
  // ответ забирается один раз: пропала связь посреди входа, он не теряется
  write(env.kv, KEY.door, { ...d, got: r.data });
  const e = await enter(env, r.data);
  if (e.ok || e.why !== 'net') shutDoor(env);
  return e;
}

// ── ключ для запросов ──

/** Очередь этой вкладки, если браузер не умеет общую. @type {Promise<any>} */
let last = Promise.resolve();
/** Одна очередь на все вкладки: длинный ключ одноразовый, обновлять его дважды сразу нельзя. @template T @param {() => Promise<T>} fn @returns {Promise<T>} */
function alone(fn) {
  if (globalThis.navigator?.locks) return /** @type {Promise<T>} */ (globalThis.navigator.locks.request('app-account', fn));
  const r = last.then(fn);
  last = r.catch(() => {});
  return r;
}

/**
 * Короткий ключ вошедшего: null — никто не вошёл; Fail — взять не вышло (нет сети или вход больше не действует).
 * @param {Env} env @param {string} [bad] ключ, который сервер не принял: взять другой
 * @returns {Promise<string | Fail | null>}
 */
export async function token(env, bad) {
  const good = (/** @type {Me} */ m) => m.access !== bad && m.until - now(env) > EARLY_MS;
  const m0 = me(env.kv);
  if (!m0) return null;
  if (m0.again) return AGAIN;
  if (good(m0)) return m0.access;
  return alone(async () => {
    const m = me(env.kv); // пока ждали очереди, могла обновить соседняя вкладка
    if (!m) return null;
    if (m.again) return AGAIN;
    if (good(m)) return m.access;
    const r = await auth(env, 'token?grant_type=refresh_token', { refresh_token: m.refresh });
    const cur = me(env.kv);
    if (cur?.refresh !== m.refresh) return cur && !cur.again ? cur.access : AGAIN; // пока сервер отвечал, вышли или вошли заново
    if (r.ok && r.data?.access_token) {
      keep(env, r.data, m);
      return r.data.access_token;
    }
    if (r.ok || (r.status >= 400 && r.status < 500 && r.status !== 429 && r.status !== 408)) {
      write(env.kv, KEY.me, { ...m, again: true });
      return AGAIN;
    }
    return { ok: false, why: 'нет сети' };
  });
}
/** @type {Fail} */
const AGAIN = { ok: false, why: 'вход больше не действует', status: 401, firm: true, own: 'sign' };

/** Вызов функции сервера от имени вошедшего; никто не вошёл — как раньше, без имени. @param {Env} env @returns {import('./cloud.js').Rpc} */
export function signedRpc(env) {
  const rpc = makeRpc(env);
  return async (fn, body) => {
    for (let bad = '', i = 0; ; i++) {
      const t = await token(env, bad);
      if (t && typeof t !== 'string') return t;
      const r = await rpc(fn, body, t || undefined);
      if (r.ok || r.status !== 401 || !t || i) {
        if (!r.ok && r.own === 'left') forget(env.kv);
        return r;
      }
      bad = t;
    }
  };
}

/** Выйти: этот вход больше не действует и на сервере. everywhere — на всех устройствах. @param {Env} env @param {{everywhere?: boolean}} [o] */
export async function leave(env, o = {}) {
  const t = await token(env);
  if (typeof t === 'string') await auth(env, 'logout?scope=' + (o.everywhere ? 'global' : 'local'), {}, t);
  forget(env.kv);
}
