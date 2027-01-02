// ЭКРАНЫ, НА КОТОРЫХ СМОТРЯТ СКИН: один список на все проверки вида (frame-safe, skin-look). Появилось новое окно или
// состояние — дописать строку сюда, и его обойдут все. Какие скины нарисованы целиком, проверки узнают сами.
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { CLASS_SKINS } from '../../engine/ui/skin.js';

/** @param {string} f */
export const read = (f) => readFileSync(fileURLToPath(new URL(`../../${f}`, import.meta.url)), 'utf8');
/** Скины, у которых рамы нарисованы (у остальных прямая линия кодом). */
export const DRAWN = CLASS_SKINS.filter((s) => /--p-card:\s*url/.test(read(`skins/${s}/skin.css`)));

/** @typedef {import('playwright').Page} Page */
/** Провести пальцем. @param {Page} page @param {number} from @param {number} to */
export async function swipe(page, from, to) {
  const c = await page.context().newCDPSession(page), y = 300;
  await c.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: from, y }] });
  for (let i = 1; i <= 8; i++) { await c.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x: from + (to - from) * i / 8, y }] }); await page.waitForTimeout(16); }
  await c.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
  await page.waitForTimeout(600);
}
/** @param {string} sel @returns {(p: Page) => Promise<void>} */
export const tap = (sel) => async (p) => { await p.locator(sel).first().tap({ timeout: 9000 }); await p.waitForTimeout(700); };
/** Отметить состояние и дождаться конца его сцены. @param {string} n @returns {(p: Page) => Promise<void>} */
export const cond = (n) => async (p) => {
  await p.locator('.foot-cond').tap();
  await p.locator('.cond-tile').filter({ hasText: n }).first().tap();
  await p.locator('.drawer .go:not(.go-soft)').last().tap();
  await p.locator('.foot-cond .foot-on').waitFor();
  await p.waitForTimeout(4200);
};
/** @param {string} word @returns {(p: Page) => Promise<void>} */
export const tapWord = (word) => async (p) => { await p.locator('.is-open button').filter({ hasText: word }).first().tap({ timeout: 9000 }); await p.waitForTimeout(700); };
export const left = (/** @type {Page} */ p) => swipe(p, 60, (p.viewportSize()?.width || 390) - 40);
export const right = (/** @type {Page} */ p) => swipe(p, (p.viewportSize()?.width || 390) - 60, 50);

/** Что открыть: имя, герой стенда, вкладка, нажатия. @type {[string, string, string, ((p: Page) => Promise<void>)[]][]} */
export const SCREENS = [
  ['«Персонаж»', '', 'char', []],
  ['«Бой»', '', 'fight', []],
  ['«Бой» друида', 'druid', 'fight', []],
  ['«Предметы»', '', 'bag', []],
  ['«Партия»', '', 'party', []],
  ['все броски', '', 'fight', [left]],
  ['броски с преимуществом', '', 'fight', [left, tap('.side-layer .mode-sw-b >> nth=1')]],
  ['умения и магия', '', 'fight', [right]],
  ['«Состояния»', '', 'char', [tap('.foot-cond')]],
  ['бросок с помехой', '', 'fight', [cond('Отравленный'), async (p) => p.locator('.ft-card').filter({ hasText: 'Огненный снаряд' }).first().tap(), async (p) => p.waitForTimeout(900)]],
  ['«Броски» существа', 'familiar', 'summon', [tap('.foot-roll')]],
  ['«Запасы»', '', 'char', [tap('.foot-stocks')]],
  ['«Де/бафф»', '', 'char', [tap('.foot-onme')]],
  ['«Отдых»', '', 'char', [tap('.rest-moon')]],
  ['хиты', '', 'char', [tap('.hero-top .vit-hp')]],
  ['карточка плитки «Боя»', '', 'fight', [tap('.ft-fields .ft-card, .fight .ft-card')]],
  ['окно числа', '', 'char', [tap('.num-t')]],
  ['окно вещи', '', 'bag', [tap('.ft-card')]],
  ['карточка заклинания', '', 'fight', [right, tapWord('Огненный снаряд')]],
  ['«Настройки»', '', 'char', [tap('.ft-gear')]],
  ['«Кубики»', '', 'char', [tap('.ft-gear'), tapWord('Кубики')]],
  ['«Вид листа»', '', 'char', [tap('.ft-gear'), tapWord('Вид листа')]],
];
