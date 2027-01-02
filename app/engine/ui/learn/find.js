// Как шаг урока находит своё место на настоящем листе: по словам на экране, а не по устройству разметки.
// Слово на кнопке поменяли — проверка learn.test.js упадёт и назовёт урок.

/** @param {Element} e */
export function shown(e) {
  const r = e.getBoundingClientRect();
  if (e.closest('details:not([open]) > :not(summary)')) return false; // свёрнутое: место есть, но его не видно
  return r.width > 0 && r.height > 0 && r.right > 1 && r.left < innerWidth - 1 && getComputedStyle(e).visibility !== 'hidden';
}
/** Место есть, а не видно: ушло под нижний ряд кнопок или под «Читать целиком». @param {Element} e */
export function under(e) {
  const r = e.getBoundingClientRect(), t = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2);
  return !!t && !e.contains(t) && !t.contains(e) && !t.closest('.learn');
}
/** Место сейчас закрыто целиком: поверх него шторка, где ещё играет эффект. @param {Element} e */
export function covered(e) {
  const r = e.getBoundingClientRect();
  return [0.2, 0.5, 0.8].every((k) => {
    const t = document.elementsFromPoint(r.left + r.width * k, r.top + r.height / 2).find((x) => !x.closest('.learn'));
    return !!t && !e.contains(t) && !t.contains(e);
  });
}
/** Слова элемента без невидимых переносов. @param {Element} e */
export const wordsOf = (e) => (e.textContent || '').replace(/\u00ad/g, '').replace(/\s+/g, ' ').trim();
/** @param {string} s @returns {HTMLElement | null} */
export const q = (s) => /** @type {HTMLElement[]} */ ([...document.querySelectorAll(s)]).find(shown) || null;
/** Видимый элемент с этими словами (или подписью для чтеца экрана). @param {string} sel @param {string} words */
export const has = (sel, words) => () => /** @type {HTMLElement[]} */ ([...document.querySelectorAll(sel)]).find((e) => shown(e) && `${wordsOf(e)}|${e.getAttribute('aria-label') || ''}`.includes(words)) || null;
/** Плитка по имени: в открытом окне, иначе на вкладке. @param {string} n */
export const tile = (n) => () => {
  const all = /** @type {HTMLElement[]} */ ([...document.querySelectorAll('.ft-card')]).filter((e) => shown(e) && wordsOf(e.querySelector('.ft-card-nm') || e).startsWith(n));
  return all.find((e) => e.closest('.drawer.is-in')) || all[0] || null;
};
/** Знаки на плитке: круг, чем платят, концентрация, владение. Шаг о знаке (Step.sign) обводит плитку, а стрелку ставит точно к нему. */
export const LVL = '.tk-lvl', PAY = '.ft-res', KEEP = '.ft-conc', PROF = '.prof';
/** Ячейки на листе и столбик одного круга. */
export const SLOTS = '.tk-slots';
/** @param {string} n римская цифра круга */
export const col = (n) => () => /** @type {HTMLElement[]} */ ([...document.querySelectorAll('.tk-slots .tk-slot')]).find((e) => shown(e) && wordsOf(e) === n) || null;
/** Поле «Боя» целиком и его монета. @param {'action'|'bonus'|'reaction'} k */
export const field = (k) => `.ft-field.is-${k}`;
export const COIN = '.ft-fcoin';
/** Место вокруг: поле плитки, строка числа. @param {() => Element | null} f @param {string} sel */
export const around = (f, sel) => () => f()?.closest(sel) || null;
const TOP = '.drawer-layer .drawer.is-in, .app-notice, .lv-layer, .r2-layer.is-open';
/** Кнопка верхнего окна по словам. @param {string} words */
export const btnOf = (words) => () => {
  const all = /** @type {HTMLElement[]} */ ([...document.querySelectorAll('.go, .foot-b, .lnk, .edit-b, .more-b, .add-b, .app-notice .ft-card, .app-notice .pk-row')]).filter((e) => shown(e) && wordsOf(e).includes(words));
  return all.find((e) => e.closest('.r2-layer .r2-foot')) || all.find((e) => e.closest('.app-notice')) || all.find((e) => e.closest(TOP)) || all[0] || null;
};
/** Половинка переключателя. @param {string} words */
export const half = (words) => has('.mode-sw-b', words);
/** Строка списка. @param {string} words */
export const row = (words) => has('.pk-row', words);
/** Нижняя вкладка. @param {string} words */
export const tab = (words) => has('.tab', words);
/** Нижний ряд героя: «Де/бафф», «Состояния», «Запасы». @param {string} words */
export const foot = (words) => has('.foot-b', words);
/** Компьютер: это лежит на листе открытым, и кнопки у него нет (desk-open.js). @param {'stocks'|'basics'|'conds'} id */
export const openOf = (id) => q(`.op-b[data-open="${id}"]`);
export const x = '.drawer.is-in .drawer-close';
export const heart = '.vit-hp';
/** Что на герое действует: строка на «Бое». */
export const now = '.ft-now';
/** Самое малое место с этими словами. @param {string} words @param {string} [inSel] где искать */
export const text = (words, inSel = '.drawer.is-in, .sheet') => () => {
  for (const box of document.querySelectorAll(inSel)) {
    const all = /** @type {HTMLElement[]} */ ([...box.querySelectorAll('*')]).filter((e) => wordsOf(e).includes(words) && shown(e) && !e.closest('.learn'));
    const e = all[all.length - 1];
    if (e) return /^(B|SPAN|I|SMALL|BUTTON)$/.test(e.tagName) && e.parentElement && e.parentElement.getBoundingClientRect().height < 90 ? e.parentElement : e;
  }
  return null;
};
