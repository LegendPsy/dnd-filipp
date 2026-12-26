// Облик приложения: обложка на окна. Облик = только имена и значения (skins/<имя>/skin.css), надевает их
// engine/ui/cover.css по классу skin-on, поэтому облик не двигает и не ломает окна.
// Базовый облик один, «Огранка» (Алексей 2026-12-26: «огранка это будет базовый»). На нём стоят скины классов
// (Алексей 2026-12-26: «Сделай такие скины для каждого класса»): в их файлах только то, что отличается от «Огранки».
// Скин грузится, только когда его надели: один файл и свои картинки. Как сделать ещё один: skins/README.md.

import { warmPics } from '../body/gl/pics.js';

/** Облики приложения. Первый — базовый, остальные стоят на нём. */
export const SKINS = /** @type {const} */ (['cut']);

/** Скины классов: имя = имя класса в ядре. */
export const CLASS_SKINS = /** @type {const} */ (['barbarian', 'bard', 'cleric', 'druid', 'fighter', 'monk', 'paladin', 'ranger', 'rogue', 'sorcerer', 'warlock', 'wizard', 'artificer']);

/** Какой скин класса надет; пусто — «Огранка». */
let worn = '';

/** Классы облика для корня окна. */
export function skinClass() { return 'skin-on skin-cut' + (worn ? ` skin-${worn}` : ''); }

/** Какой скин надет сейчас. */
export const skinNow = () => worn;

/**
 * Надеть скин класса (пусто или незнакомое имя — снять, останется «Огранка»). Ждёт, пока придут файл скина и его картинки,
 * и меняет обложку сразу на всём: на странице целиком (полоса под часами телефона) и на каждом открытом окне.
 * @param {string} [name]
 */
export async function wearSkin(name = '') {
  const next = /** @type {readonly string[]} */ (CLASS_SKINS).includes(name) ? name : '';
  const all = /** @type {HTMLLinkElement[]} */ ([...document.querySelectorAll('link[href*="/cut/skin.css"], link[data-skin]')]);
  if (next && !all.some((l) => l.dataset.skin === next)) {
    const l = document.createElement('link');
    l.rel = 'stylesheet';
    l.href = new URL(`../${next}/skin.css`, all[0]?.href || document.baseURI).href;
    l.dataset.skin = next;
    await new Promise((done) => { l.onload = l.onerror = done; document.head.append(l); });
    // картинки заранее, чтобы скин наделся целиком, а не по кускам; дольше трёх секунд не ждём
    await Promise.race([warmPics(), new Promise((r) => { setTimeout(r, 3000); })]);
  }
  const was = worn;
  worn = next;
  for (const e of [document.documentElement, ...document.querySelectorAll('.skin-on')]) {
    if (was) e.classList.remove(`skin-${was}`);
    if (next) e.classList.add(`skin-${next}`);
  }
  // полосу под часами Safari и Chrome красят по этой записи страницы, а не по стилям
  const bar = /** @type {HTMLMetaElement | null} */ (document.querySelector('meta[name="theme-color"]'));
  if (bar) {
    bar.dataset.own ??= bar.content; // краска самой страницы: вернётся вместе с «Огранкой»
    bar.content = (next && getComputedStyle(document.documentElement).getPropertyValue('--c-bg').trim()) || bar.dataset.own;
  }
}
