// Тестовые герои для проверки окон: открываются только адресом ?sample=<имя>. На главной их не предлагаем (Алексей 2026-12-27: теперь
// в приложении настоящие герои): отметка «удалён» лежала на одном устройстве, и на другом они появлялись снова.
// Адрес сохраняет копию героя на телефон (и на сервер) как обычного героя и открывает его лист (?h=<код>); копия стоит во «Всех
// героях», в «Тестовых», пока её не удалили, и повторный адрес открывает её же. Данные героев лежат в samples/ и грузятся по адресу.

// В аккаунт они не идут: у каждого устройства свои копии (heroCloud).

import { listLocal } from '../store/local.js';
import { makeCloud } from '../store/cloud.js';
import { signedRpc } from '../store/account.js';

/** Имя в адресе → загрузка героя. */
export const SAMPLES = /** @type {Record<string, {load: () => Promise<any>}>} */ ({
  wiz20: { load: async () => (await import('../../samples/wiz20.js')).WIZ20 },
  art20: { load: async () => (await import('../../samples/art20.js')).ART20 },
  druid14: { load: async () => (await import('../../samples/druid14.js')).DRUID14 },
  sorc5: { load: async () => (await import('../../samples/sorc5.js')).SORC5 },
  tembel: { load: async () => (await import('../../samples/tembel.js')).TEMBEL },
});

/** Ключ на телефоне: какой код получила копия тестового героя. @param {string} name */
const keyOf = (name) => 'app-sample:' + name;

/**
 * Код уже сохранённой копии тестового героя, если она ещё на телефоне.
 * @param {string} name @param {Storage} kv
 * @returns {string | null}
 */
export function sampleId(name, kv) {
  let id = null;
  try {
    id = kv.getItem(keyOf(name));
  } catch {}
  if (!id) return null;
  return listLocal(/** @type {any} */ (kv)).some((h) => h.id === id) ? id : null;
}

/** Копия ли это тестового героя. @param {string} id @param {Storage} kv */
export function isSample(id, kv) {
  try {
    return Object.keys(SAMPLES).some((k) => kv.getItem(keyOf(k)) === id);
  } catch {
    return false;
  }
}

/** Сервер героев: своих сохраняем и берём от имени вошедшего, тестовых без имени. @param {Storage} kv @returns {import('../store/cloud.js').Cloud} */
export function heroCloud(kv) {
  const mine = makeCloud({ rpc: signedRpc({ kv }) }), plain = makeCloud();
  const of = (/** @type {string} */ id) => (isSample(id, kv) ? plain : mine);
  return {
    ...mine,
    save: (id, hero, base) => of(id).save(id, hero, base),
    load: (id, have) => of(id).load(id, have),
    remove: (id) => /** @type {any} */ (of(id)).remove(id),
    back: (id) => /** @type {any} */ (of(id)).back(id),
  };
}

/**
 * Сохранить копию тестового героя (или найти прежнюю) и вернуть её код.
 * @param {string} name @param {{kv: Storage, tab?: Storage, cloud?: any}} env
 * @returns {Promise<string | null>} null — такого тестового героя нет или на телефоне кончилось место
 */
export async function makeSample(name, env) {
  const s = SAMPLES[name];
  if (!s) return null;
  const have = sampleId(name, env.kv);
  if (have) return have;
  const { createHero } = await import('../store/session.js');
  const sess = createHero(await s.load(), env);
  if (!sess) return null;
  await sess.flush().catch(() => {});
  sess.close();
  try {
    env.kv.setItem(keyOf(name), sess.id);
  } catch {}
  return sess.id;
}
