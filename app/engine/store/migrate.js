// @ts-check
// Смена версий своего формата героя (поле hero.fmt).
//
// Сохранения игроков святы (завет 19): запись старого формата при открытии поднимается шаг за шагом
// до нынешнего, ничего не выбрасывая. Запись НОВЕЕ, чем знает приложение (телефон ещё не обновился,
// а герой пришёл с другого устройства), не трогаем: её можно смотреть, но не перезаписывать.

/** Нынешний формат героя. Тот же номер проверяет engine/format/hero.js (hero.fmt). */
export const FMT = 1;

/**
 * Шаги подъёма: STEPS[n] берёт героя формата n и возвращает формата n + 1.
 * Новый формат: поднять FMT, дописать сюда шаг и тест в tests/store/migrate.test.js.
 * @type {Record<number, (hero: any) => any>}
 */
export const STEPS = {};

/**
 * Поднять героя до нынешнего формата.
 * @param {any} hero
 * @returns {{hero: any, changed: boolean, newer?: boolean, bad?: string}}
 *   changed — подняли (запись надо сохранить); newer — формат новее приложения (только смотреть);
 *   bad — запись не похожа на героя.
 */
export function upgrade(hero) {
  if (!hero || typeof hero !== 'object' || Array.isArray(hero)) return { hero, changed: false, bad: 'не запись героя' };
  const f = hero.fmt;
  if (!Number.isInteger(f) || f < 1) return { hero, changed: false, bad: 'нет номера формата (fmt)' };
  if (f > FMT) return { hero, changed: false, newer: true };
  let h = hero;
  for (let n = f; n < FMT; n++) {
    const step = STEPS[n];
    if (!step) return { hero, changed: false, bad: `нет шага подъёма с формата ${n}` };
    h = step(structuredClone(h));
    h.fmt = n + 1;
  }
  return { hero: h, changed: h !== hero };
}
