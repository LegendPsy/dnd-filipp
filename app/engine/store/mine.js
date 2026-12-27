// @ts-check
// МОИ ГЕРОИ: список героев аккаунта один и тот же на всех устройствах, главный он на сервере (Алексей 2026-12-27: «все всегда
// на сервере… если ты его удалил, то и на телефоне уже ничего не будет тогда»). На устройстве лежит рабочая копия: с ней можно
// играть без интернета, а сервер её правит. Сверка идёт на главной: при открытии, возвращении и когда появилась сеть.
//
// Одна сверка (syncMine):
//   1. досылаем своё: удалённых без связи (gone.js) и несохранённые шаги — до того, как спрашивать;
//   2. app_mine: герои этого устройства переходят в аккаунт, в ответ весь список;
//   3. удалённых на другом устройстве убираем отсюда в «Удалённые». Стираем только по ясному ответу «удалён»: сервер промолчал или
//      героя не знает — копия остаётся. Есть шаги, которых сервер не взял, — копия тоже остаётся, под «Вернуть»;
//   4. недостающих и более новых скачиваем. Не скачался — на главной он виден строкой из списка и откроется с сервера.
// Герой другого аккаунта (его открывали по ссылке, или на устройстве сменили аккаунт) остаётся, как лежал: на главной он отдельно.
//
// Тестовые герои (guest) в аккаунт не идут: они живут на своём устройстве.
//
// Ключ: app-mine — {heroes: [{id, n, cls, at}], other: [id]}, каким список был при последней сверке.

import { KEY, MODE_KEY, isOwn, listLocal, mineList, newerBox, readLocal, removeLocal, writeLocal } from './local.js';
import { dropAccount, isGone, listGone, sendGone, tookAway, unGone } from './gone.js';
import { leave, me, forget } from './account.js';

/**
 * @typedef {import('./local.js').KV} KV
 * @typedef {import('./cloud.js').Cloud} Cloud
 * @typedef {import('./local.js').Row} Row
 *
 * @typedef {Object} Env
 * @property {KV} kv
 * @property {Cloud} cloud
 * @property {() => number} [now]
 * @property {(id: string) => boolean} [guest]  тестовый герой
 * @property {(cls: string[]) => {line: string, cls: string}} [words]  уровень и класс словами для «Удалённых»
 *
 * @typedef {'net' | 'sign' | 'left' | 'server'} Why  net — нет связи; sign — вход больше не действует; left — аккаунт удалён
 */

/** Герои, которые есть в аккаунте, а на устройство ещё не скачались. @param {KV} kv @returns {Row[]} */
export function notHere(kv) {
  const here = new Set(listLocal(kv).map((x) => x.id));
  return mineList(kv).heroes.filter((x) => !here.has(x.id) && !isGone(kv, x.id));
}

/** @type {Promise<{ok: true, changed: boolean} | {ok: false, why: Why}> | null} */
let running = null;

/** Сверить героев устройства с аккаунтом. Одна сверка за раз. changed — список на экране надо нарисовать заново. @param {Env} env */
export function syncMine(env) {
  running ??= sync(env).finally(() => { running = null; });
  return running;
}

/** Не дошло до сервера: шаги или дела с партией. @param {import('./local.js').Saved | null} rec */
const owes = (rec) => !!rec && (rec.dirty || !rec.rev || !!rec.box?.wait?.length);

/** @param {Env} env @returns {Promise<{ok: true, changed: boolean} | {ok: false, why: Why}>} */
async function sync(env) {
  const { kv, cloud } = env, guest = env.guest ?? (() => false);
  if (!me(kv) || !cloud.mine) return { ok: false, why: 'sign' };
  const mine = () => listLocal(kv).map((x) => x.id).filter((id) => !guest(id));
  let changed = false;

  await sendGone(env);
  for (const id of mine()) if (isOwn(kv, id, readLocal(kv, id))) await push(env, id);

  // за время ответа здесь могут удалить героя или вернуть его: судим только о том, что было до вопроса
  const ids = mine(), sent = new Set(listGone(env).filter((x) => x.own && x.sent).map((x) => x.id));
  const r = await cloud.mine(ids.filter((id) => isOwn(kv, id, readLocal(kv, id))), ids);
  if (!r.ok) {
    if (r.own === 'left') clear(env);
    return { ok: false, why: r.own === 'left' ? 'left' : r.own ? 'sign' : r.status ? 'server' : 'net' };
  }

  const by = new Map(r.heroes.map((h) => [h.id, h]));
  for (const id of ids) {
    const h = by.get(id), rec = readLocal(kv, id);
    if (!rec) continue;
    if (h?.gone || r.over.includes(id)) {
      if (rec.back) continue; // вернули здесь, а сервер об этом ещё не слышал
      tookAway(env, id, { at: h?.gone || now(env), rev: h?.rev || rec.rev, keep: owes(rec) || !h, ...words(env, h?.cls || classes(rec.hero)) });
      changed = true;
    } else if (h && !rec.own) again(kv, id, { ...rec, own: true });
  }

  for (const h of r.heroes) {
    if (h.gone) {
      if (!ids.includes(h.id)) changed = tookAway(env, h.id, { name: h.n, at: h.gone, rev: h.rev, ...words(env, h.cls) }) || changed;
      continue;
    }
    if (sent.has(h.id) && isGone(kv, h.id)) unGone(kv, h.id); // вернули на другом устройстве
    if (isGone(kv, h.id)) continue;
    const rec = readLocal(kv, h.id);
    if (rec ? rec.dirty || h.rev <= rec.rev : ids.includes(h.id)) continue;
    if (await take(env, h)) changed = true;
  }

  const next = JSON.stringify({ heroes: r.heroes.filter((h) => !h.gone).map(({ id, n, cls, at }) => ({ id, n, cls, at })), other: r.other });
  let was = null;
  try {
    was = kv.getItem(KEY.mine);
    if (was !== next) kv.setItem(KEY.mine, next);
  } catch {}
  return { ok: true, changed: changed || was !== next };
}

/** @param {Env} env */
const now = (env) => (env.now ? env.now() : Date.now());
/** @param {any} hero @returns {string[]} */
const classes = (hero) => (Array.isArray(hero?.build?.lv) ? hero.build.lv.map((/** @type {any} */ l) => l?.cls) : []);
/** @param {Env} env @param {string[]} cls */
const words = (env, cls) => env.words?.(cls) ?? {};
/** Поправить запись героя, не трогая времени: в списке он остаётся на своём месте. @param {KV} kv @param {string} id @param {import('./local.js').Saved} rec */
const again = (kv, id, rec) => writeLocal(kv, id, rec);

/** Дослать то, чего сервер не видел: что героя вернули и последние шаги. @param {Env} env @param {string} id */
async function push({ kv, cloud }, id) {
  const rec = readLocal(kv, id);
  if (!rec || (!rec.dirty && rec.rev && !rec.back)) return;
  if (rec.back) {
    const b = await cloud.back?.(id);
    if (!b || (!b.ok && !b.firm)) return;
  }
  const r = await cloud.save(id, rec.hero, rec.rev);
  const cur = readLocal(kv, id);
  if (!r.ok || r.over || !cur) return;
  const same = cur.at === rec.at && cur.steps === rec.steps; // пока сервер отвечал, героем могли сыграть в соседней вкладке
  again(kv, id, { ...cur, back: undefined, rev: r.rev, dirty: !same, steps: same ? 0 : cur.steps });
}

/** Скачать героя из аккаунта. @param {Env} env @param {import('./cloud.js').Mine} h */
async function take({ kv, cloud }, h) {
  const had = readLocal(kv, h.id);
  const r = await cloud.load(h.id, had ? { rev: had.rev, hero: had.hero } : undefined);
  if (!r.ok || !r.found || r.same) return false;
  const cur = readLocal(kv, h.id);
  if (cur ? cur.dirty || r.rev <= cur.rev : isGone(kv, h.id)) return false;
  return writeLocal(kv, h.id, { hero: r.hero, past: [], rev: r.rev, dirty: false, at: h.at, own: true, ...newerBox(cur?.box) }).ok;
}

/** Убрать героев аккаунта с устройства; у кого на сервере не всё, тот остаётся. @param {Env} env */
function clear({ kv }) {
  for (const { id } of mineList(kv).heroes) {
    if (owes(readLocal(kv, id))) continue;
    removeLocal(kv, id);
    kv.removeItem(MODE_KEY.play(id));
  }
  dropAccount(kv);
  kv.removeItem(KEY.mine);
}

/**
 * Выйти на этом устройстве: сначала всё досылаем, потом герои отсюда уходят. stuck — у кого до сервера дошло не всё: выйти нельзя.
 * @param {Env} env @returns {Promise<{ok: true} | {ok: false, why: Why | 'stuck', names?: string[]}>}
 */
export async function leaveMine(env) {
  const r = await syncMine(env);
  if (!r.ok && r.why !== 'sign') return r;
  const names = mineList(env.kv).heroes.flatMap((h) => (owes(readLocal(env.kv, h.id)) ? [h.n || 'Герой без имени'] : []));
  if (names.length) return { ok: false, why: 'stuck', names };
  clear(env);
  await leave(env);
  return { ok: true };
}

/** Удалить аккаунт: на сервере герои помечены удалёнными на 30 дней, отсюда уходят сразу. @param {Env} env @returns {Promise<{ok: true} | {ok: false, why: Why}>} */
export async function quitMine(env) {
  const s = await syncMine(env);
  if (!s.ok) return s;
  const r = await env.cloud.quit?.();
  if (!r?.ok) return { ok: false, why: r?.own ? 'sign' : r?.status ? 'server' : 'net' };
  clear(env);
  forget(env.kv);
  return { ok: true };
}
