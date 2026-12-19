// Тестовые герои для проверки окон на телефоне (просьба Алексея 2026-12-14): на главной кнопка, адрес ?sample=<имя>.
// Нажатие сохраняет копию героя на телефон (и на сервер) как обычного героя и открывает его лист (?h=<код>);
// дальше он живёт в списке героев: уровень, отдых, вещи сохраняются. Повторное нажатие открывает ту же копию,
// пока её не удалили. Данные героев лежат в samples/ и грузятся только по нажатию.

import { listLocal } from '../store/local.js';

/** Имя для кнопки → загрузка записи героя. */
export const SAMPLES = /** @type {Record<string, {n: string, load: () => Promise<any>}>} */ ({
  wiz20: { n: 'Тестовый волшебник 20 уровня', load: async () => (await import('../../samples/wiz20.js')).WIZ20 },
  art20: { n: 'Тестовый изобретатель 20 уровня', load: async () => (await import('../../samples/art20.js')).ART20 },
  sorc5: { n: 'Тестовый чародей 5 уровня', load: async () => (await import('../../samples/sorc5.js')).SORC5 },
  tembel: { n: 'Тембель, варвар 3 уровня', load: async () => (await import('../../samples/tembel.js')).TEMBEL },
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

/**
 * Сохранить копию тестового героя (или найти прежнюю) и вернуть её код.
 * @param {string} name @param {{kv: Storage, tab?: Storage, cloud?: any}} env
 * @returns {Promise<string | null>} null — такого тестового героя нет
 */
export async function makeSample(name, env) {
  const s = SAMPLES[name];
  if (!s) return null;
  const have = sampleId(name, env.kv);
  if (have) return have;
  const { createHero } = await import('../store/session.js');
  const sess = createHero(await s.load(), env);
  await sess.flush().catch(() => {});
  sess.close();
  try {
    env.kv.setItem(keyOf(name), sess.id);
  } catch {}
  return sess.id;
}
