// @ts-check
// Удалённые герои: 30 дней их можно вернуть, потом они стираются (решение Алексея 2026-12-27, находка СД-11).
//
// Крестик на главной делает одно из двух:
//   своего героя (его здесь создали или им здесь играли) удаляет и отсюда, и с сервера: там он помечен удалённым, 30 дней его
//     отдаёт app_hero_back, потом сервер стирает его насовсем;
//   чужого (по ссылке открыли посмотреть) убирает только с этого устройства: у хозяина он остаётся (находка СД-2).
//
// Сети нет → герой ждёт в копии на телефоне, и сервер узнаёт об удалении, когда связь появится (sendGone). Копия уходит с телефона,
// только когда на сервере есть всё, что было в ней: вернуть можно всегда, и последний шаг не теряется.
//
// Герой аккаунта, удалённый на другом устройстве, попадает сюда же (tookAway, зовёт mine.js).
//
// Ключи: app-gone — список [{id, name, line, cls, at, own, sent, rev, test}], новые сверху; app-gone-hero:<id> — копия (запись local.js
// без прошлых шагов).

import { KEY, MODE_KEY, readLocal, removeLocal, writeLocal, isOwn } from './local.js';

/** Сколько дней удалённого можно вернуть. Столько же держит сервер (app_gone_over в tools/sql/app-heroes.sql). */
export const GONE_DAYS = 30;
const DAY = 24 * 60 * 60 * 1000;

/**
 * @typedef {import('./local.js').KV} KV
 * @typedef {import('./cloud.js').Cloud} Cloud
 *
 * @typedef {Object} Gone
 * @property {string} id
 * @property {string} name
 * @property {string} [line]  уровень и класс словами: «3 уровень · Варвар»
 * @property {string} [cls]   главный класс (значок)
 * @property {number} at      когда удалён (мс)
 * @property {boolean} own    удаляем и на сервере
 * @property {boolean} sent   сервер об удалении знает
 * @property {number} rev     ревизия на сервере; 0 — сервер героя не видел
 * @property {string} [test]  имя тестового героя
 *
 * @typedef {{kv: KV, tab?: KV, cloud?: Cloud | null, now?: () => number}} Env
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

/** @param {KV} kv @returns {Gone[]} */
const all = (kv) => {
  const v = read(kv, KEY.gone);
  return Array.isArray(v) ? v.filter((x) => x && typeof x.id === 'string') : [];
};
/** @param {KV} kv @param {string} id @param {Partial<Gone> | null} more null — вычеркнуть */
function patch(kv, id, more) {
  write(kv, KEY.gone, all(kv).flatMap((x) => (x.id !== id ? [x] : more ? [{ ...x, ...more }] : [])));
  if (!more) write(kv, KEY.goneHero(id), null);
}
/** @param {KV} kv @param {string} id */
const listed = (kv, id) => all(kv).find((x) => x.id === id);

/** Герой снова на устройстве: открыли по ссылке. @param {KV} kv @param {string} id */
const back = (kv, id) => !!readLocal(kv, id);

/** Удалён ли здесь этот герой насовсем (по ссылке он не откроется, пока его не вернули). @param {KV} kv @param {string} id */
export const isGone = (kv, id) => !!listed(kv, id)?.own && !back(kv, id);

/** Сколько дней ещё можно вернуть: 30 в день удаления, 1 в последний. @param {Gone} x @param {number} t */
export const daysLeft = (x, t) => Math.ceil((x.at + GONE_DAYS * DAY - t) / DAY);

/**
 * Удалённые, которых ещё можно вернуть. У кого срок вышел, того здесь больше нет: и строки, и копии.
 * @param {Env} env @returns {Gone[]}
 */
export function listGone(env) {
  const { kv } = env, t = now(env), out = [];
  for (const x of all(kv)) {
    if (back(kv, x.id)) patch(kv, x.id, null);
    else if (x.own && !x.rev && !read(kv, KEY.goneHero(x.id))) patch(kv, x.id, null); // копию вытеснили живые герои, а сервер его не видел
    else if (daysLeft(x, t) <= 0 && (x.sent || !x.own)) patch(kv, x.id, null);
    // срок вышел, а сервер об удалении так и не узнал: строки уже нет, но сказать ему надо
    else if (daysLeft(x, t) > 0) out.push(x);
  }
  return out;
}

/** Удалит ли крестик героя и с сервера. @param {KV} kv @param {string} id */
export const goesFromServer = (kv, id) => isOwn(kv, id, readLocal(kv, id));

/**
 * Удалить героя: с этого устройства сразу, с сервера — sendGone. Открытую сессию сначала закрыть, иначе следующий шаг запишет
 * героя обратно. @param {string} id @param {Env} env @param {{line?: string, cls?: string, test?: string}} [o]
 */
export function dropHero(id, env, o = {}) {
  const { kv } = env;
  const rec = readLocal(kv, id);
  if (rec) {
    const own = goesFromServer(kv, id);
    /** @type {Gone} */
    const x = { id, name: String(rec.hero.who?.name || ''), at: now(env), own, sent: false, rev: rec.rev, ...o };
    const list = [x, ...all(kv).filter((y) => y.id !== id)];
    const { past, nums, ...copy } = rec;
    try { kv.removeItem(KEY.prev(id)); } catch {} // место под копию
    const keep = () => (!own || write(kv, KEY.goneHero(id), { ...copy, past: [] })) && write(kv, KEY.gone, list);
    const kept = keep();
    removeLocal(kv, id);
    if (!kept) keep();
  } else removeLocal(kv, id);
  write(kv, MODE_KEY.play(id), null);
  if (env.tab) write(env.tab, MODE_KEY.tab(id), null);
}

/**
 * Героя аккаунта удалили на другом устройстве: здесь он тоже уходит в «Удалённые». keep — на сервере есть не всё, что здесь: копия
 * остаётся. @param {Env} env @param {string} id @param {{name?: string, at: number, rev: number, keep?: boolean, line?: string, cls?: string}} o
 * @returns {boolean} изменилось ли что-нибудь
 */
export function tookAway({ kv }, id, o) {
  const rec = readLocal(kv, id), { keep, ...x } = o;
  if (!rec && listed(kv, id)) return false;
  if (rec) {
    const { past, nums, ...copy } = rec;
    if (keep && !write(kv, KEY.goneHero(id), { ...copy, past: [] })) return false; // некуда положить копию: герой пока остаётся здесь
    removeLocal(kv, id);
    write(kv, MODE_KEY.play(id), null);
  }
  const name = String(rec?.hero.who?.name || o.name || '');
  return write(kv, KEY.gone, [{ ...x, id, name, own: true, sent: true }, ...all(kv).filter((y) => y.id !== id)].sort((a, b) => b.at - a.at));
}

/**
 * Открытый герой удалён на другом устройстве, и его решили не возвращать: сервер об удалении знает, копия остаётся, если он видел
 * не всё. @param {string} id @param {Env} env @param {{line?: string, cls?: string}} [o]
 */
export function dropHere(id, env, o = {}) {
  const rec = readLocal(env.kv, id);
  tookAway(env, id, { at: now(env), rev: rec?.rev || 0, keep: !!rec && (rec.dirty || !!rec.box?.wait?.length), ...o });
  if (env.tab) write(env.tab, MODE_KEY.tab(id), null);
}

/** Героя вернули на другом устройстве: здесь он больше не удалённый. @param {KV} kv @param {string} id */
export const unGone = (kv, id) => patch(kv, id, null);

/** Вышли из аккаунта: удалённые, о которых сервер знает, уходят с устройства вместе с героями. @param {KV} kv */
export function dropAccount(kv) {
  for (const x of all(kv)) if (x.own && x.sent && !x.test) patch(kv, x.id, null);
}

/** @type {Promise<void> | null} */
let sending = null;

/**
 * Сказать серверу об удалённых, о ком он ещё не знает. Героя с несохранёнными шагами сначала досылаем: вернётся он целиком.
 * Нет связи — остаётся как есть, позовут снова (главная, открытый герой, появилась сеть).
 * @param {Env} env
 */
export function sendGone(env) {
  sending ??= send(env).finally(() => { sending = null; });
  return sending;
}

/** @param {Env} env */
async function send({ kv, cloud }) {
  if (!cloud?.remove) return;
  for (const { id } of all(kv).filter((x) => x.own && !x.sent)) {
    if (back(kv, id)) continue;
    const rec = read(kv, KEY.goneHero(id));
    let whole = !!rec && !rec.box?.wait?.length; // действия с казной, которые ждут связи, сервер героя не хранит
    if (rec?.hero && (rec.dirty || !rec.rev)) {
      const r = await cloud.save(id, rec.hero, rec.rev || 0);
      if (!r.ok && !r.firm) return;
      if (!listed(kv, id)) continue; // пока ждали ответ, героя вернули
      if (r.ok) {
        write(kv, KEY.goneHero(id), { ...rec, rev: r.rev, dirty: false });
        patch(kv, id, { rev: r.rev });
      } else whole = false; // сервер последних шагов не берёт: они остаются здесь
    }
    const r = await cloud.remove(id);
    if (!r.ok && !r.firm) return;
    if (!listed(kv, id)) continue;
    patch(kv, id, { sent: true });
    if (whole) write(kv, KEY.goneHero(id), null);
  }
}

/**
 * Вернуть удалённого на это устройство. Есть копия — сразу, без сети; нет — с сервера.
 * @param {string} id @param {Env} env
 * @returns {Promise<{ok: true} | {ok: false, why: 'net' | 'gone' | 'room' | 'old'}>} gone — на сервере его уже нет; room — на телефоне
 *   кончилось место; old — сервер возвращать ещё не умеет
 */
export async function backHero(id, env) {
  const { kv, cloud } = env, x = listed(kv, id);
  const put = (/** @type {any} */ rec) => {
    if (!writeLocal(kv, id, { ...rec, past: [], at: now(env), ...(x?.own ? { own: true } : {}) }).ok) return /** @type {const} */ ({ ok: false, why: 'room' });
    patch(kv, id, null);
    return /** @type {const} */ ({ ok: true });
  };
  const rec = read(kv, KEY.goneHero(id));
  if (rec?.hero) {
    // копия уйдёт на сервер при первом же открытии (dirty). Пометку «удалён» снимает только app_hero_back: зовём сейчас,
    // а дошло ли, проверит первое сохранение (back, session.js и mine.js)
    const r = put({ ...rec, dirty: true, ...(x?.rev ? { back: true } : {}), ...(rec.num ? { nums: [] } : {}) });
    if (r.ok && x?.rev) void cloud?.back?.(id);
    return r;
  }
  const r = x?.own ? await cloud?.back?.(id) : await cloud?.load(id);
  if (!r) return { ok: false, why: 'net' };
  if (!r.ok) return { ok: false, why: r.status === 404 ? 'old' : 'net' };
  if (!r.found) return { ok: false, why: 'gone' };
  return put({ hero: r.hero, rev: r.rev, dirty: false });
}
