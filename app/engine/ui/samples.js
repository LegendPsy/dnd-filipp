// Тестовые герои для проверки окон на телефоне (просьба Алексея 2026-12-14): на главной кнопка, адрес ?sample=<имя>.
// Нажатие сохраняет копию героя на телефон (и на сервер) как обычного героя и открывает его лист (?h=<код>);
// дальше он живёт в списке героев: уровень, отдых, вещи сохраняются. Повторное нажатие открывает ту же копию,
// пока её не удалили. Данные героев лежат в samples/ и грузятся только по нажатию.

// В аккаунт они не идут: у каждого устройства свои копии (heroCloud).

import { listLocal } from '../store/local.js';
import { makeCloud } from '../store/cloud.js';
import { signedRpc } from '../store/account.js';

/** Имя → подпись кнопки (n), имя и строка «уровень · подкласс» для окна «Готовые герои», главный класс (значок), загрузка. */
export const SAMPLES = /** @type {Record<string, {n: string, name: string, line: string, cls: string, load: () => Promise<any>}>} */ ({
  wiz20: { n: 'Тестовый волшебник 20 уровня', name: 'Тестовый волшебник', line: '20 уровень · Волшебник', cls: 'wizard', load: async () => (await import('../../samples/wiz20.js')).WIZ20 },
  art20: { n: 'Тестовый изобретатель 20 уровня', name: 'Тестовый изобретатель', line: '20 уровень · Изобретатель', cls: 'artificer', load: async () => (await import('../../samples/art20.js')).ART20 },
  druid14: { n: 'Тестовый друид 14 уровня', name: 'Тестовый друид', line: '14 уровень · Друид', cls: 'druid', load: async () => (await import('../../samples/druid14.js')).DRUID14 },
  sorc5: { n: 'Тестовый чародей 5 уровня', name: 'Тестовый чародей', line: '5 уровень · Чародей', cls: 'sorcerer', load: async () => (await import('../../samples/sorc5.js')).SORC5 },
  tembel: { n: 'Тембель, варвар 3 уровня', name: 'Тембель', line: '3 уровень · Варвар', cls: 'barbarian', load: async () => (await import('../../samples/tembel.js')).TEMBEL },
});

/** Ключ на телефоне: какой код получила копия тестового героя. @param {string} name */
const keyOf = (name) => 'app-sample:' + name;

/** Ключ на телефоне: тестового героя удалили крестиком, в списке его больше нет (вернуть — кнопкой в «Удалённых» или адресом ?sample=<имя>). */
const goneKey = (/** @type {string} */ name) => 'app-sample-gone:' + name;

/** @param {string} name @param {Storage} kv */
export function sampleGone(name, kv) {
  try {
    return kv.getItem(goneKey(name)) === '1';
  } catch {
    return false;
  }
}

/** @param {string} name @param {Storage} kv */
export function hideSample(name, kv) {
  try {
    kv.setItem(goneKey(name), '1');
  } catch {}
}

/** Удалённого тестового героя вернули: он снова в списке «Тестовые». @param {string} name @param {Storage} kv */
export function showSample(name, kv) {
  try {
    kv.removeItem(goneKey(name));
  } catch {}
}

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
  try {
    env.kv.removeItem(goneKey(name));
  } catch {}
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
