// СЛОВА НЕ ЗАЕЗЖАЮТ НА РАМУ (Алексей 2027-01-01: «если мы используем не прямые углы, то отступ больше делать, чтобы так
// не было, а если не влазит текст и не красиво переносить, то сокращать»).
//  — у скина с нарисованными рамами каждая рама называет свою кромку: --safe-x-имя и --safe-y-имя рядом с --p-имя;
//  — на экране слова и знаки каждой детали держатся внутри этой кромки, на узком телефоне и на обычном;
//  — то, что не вошло, стало мельче или короче, но не обрезано.
// Упало у нового скина: замерь кромку по рисунку (skins/README.md, «Кромка рамы»). Упало у новой детали: её поле должно
// быть padding: max(своё, var(--fx)).
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { startServer } from '../helpers/server.js';
import { launch, waitReady } from '../helpers/browser.js';
import { scanFrames } from '../helpers/frame-safe.js';
import { CLASS_SKINS } from '../../engine/ui/skin.js';

/** @param {string} f */
const read = (f) => readFileSync(fileURLToPath(new URL(`../../${f}`, import.meta.url)), 'utf8');
/** Скины, у которых рамы нарисованы (у остальных прямая линия кодом). */
const DRAWN = CLASS_SKINS.filter((s) => /--p-card:\s*url/.test(read(`skins/${s}/skin.css`)));

/** @type {Awaited<ReturnType<typeof startServer>>} */ let server;
/** @type {import('playwright').Browser} */ let browser;
before(async () => { server = await startServer(); browser = await launch({ tray: true, hold: true }); });
after(async () => { await browser?.close(); await server?.close(); });

test('каждая нарисованная рама называет свою кромку', () => {
  const css = read('engine/ui/cover.css') + read('engine/ui/kit.css');
  const frames = [...new Set([...css.matchAll(/--safe-x-([\w-]+)\)/g)].map((m) => m[1]))];
  assert.ok(frames.length > 30, String(frames.length));
  assert.ok(DRAWN.includes('carnival'));
  /** @type {string[]} */ const bad = [];
  for (const s of DRAWN) {
    const t = read(`skins/${s}/skin.css`);
    for (const f of frames) if (new RegExp(`--p-${f}:\\s*url`).test(t)) for (const a of ['x', 'y']) if (!new RegExp(`--safe-${a}-${f}:\\s*[\\d.]+px`).test(t)) bad.push(`${s}: у рамы --p-${f} нет --safe-${a}-${f}`);
  }
  assert.deepEqual(bad, []);
});

/** @typedef {import('playwright').Page} Page */
/** Провести пальцем. @param {Page} page @param {number} from @param {number} to */
async function swipe(page, from, to) {
  const c = await page.context().newCDPSession(page), y = 300;
  await c.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: from, y }] });
  for (let i = 1; i <= 8; i++) { await c.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x: from + (to - from) * i / 8, y }] }); await page.waitForTimeout(16); }
  await c.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
  await page.waitForTimeout(600);
}
/** @param {string} sel @returns {(p: Page) => Promise<void>} */
const tap = (sel) => async (p) => { await p.locator(sel).first().tap({ timeout: 9000 }); await p.waitForTimeout(700); };
/** Отметить состояние и дождаться конца его сцены. @param {string} n @returns {(p: Page) => Promise<void>} */
const cond = (n) => async (p) => {
  await p.locator('.foot-cond').tap();
  await p.locator('.cond-tile').filter({ hasText: n }).first().tap();
  await p.locator('.drawer .go:not(.go-soft)').last().tap();
  await p.locator('.foot-cond .foot-on').waitFor();
  await p.waitForTimeout(4200);
};
/** @param {string} word @returns {(p: Page) => Promise<void>} */
const tapWord = (word) => async (p) => { await p.locator('.is-open button').filter({ hasText: word }).first().tap({ timeout: 9000 }); await p.waitForTimeout(700); };
const left = (/** @type {Page} */ p) => swipe(p, 60, (p.viewportSize()?.width || 390) - 40);
const right = (/** @type {Page} */ p) => swipe(p, (p.viewportSize()?.width || 390) - 60, 50);

/** Что открыть: имя, герой стенда, вкладка, нажатия. @type {[string, string, string, ((p: Page) => Promise<void>)[]][]} */
const SCREENS = [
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

for (const skin of DRAWN) {
  for (const width of [360, 402]) {
    test(`слова и знаки внутри рам: ${skin}, ширина ${width}`, async () => {
      /** @type {string[]} */ const near = [];
      /** @type {string[]} */ const empty = [];
      const queue = [...SCREENS];
      const worker = async () => {
        for (let s = queue.shift(); s; s = queue.shift()) {
          const [name, hero, tab, steps] = s;
          const ctx = await browser.newContext({ viewport: { width, height: width < 380 ? 640 : 874 }, hasTouch: true, isMobile: true, serviceWorkers: 'block' });
          const page = await ctx.newPage();
          await page.goto(`${server.appUrl}stand/sheet/?tab=${tab}&skin=${skin}${hero && `&hero=${hero}`}`);
          await waitReady(page);
          await page.evaluate(() => document.fonts.ready);
          await page.waitForTimeout(400);
          for (const step of steps) await step(page);
          const got = await page.evaluate(scanFrames, 1);
          if (!got.seen) empty.push(name);
          near.push(...got.near.map((t) => `${name}: ${t}`));
          await ctx.close();
        }
      };
      await Promise.all([worker(), worker(), worker()]);
      assert.deepEqual(near, [], 'слово или знак на кромке рамы');
      assert.deepEqual(empty, [], 'на экране не нашлось ни одной нарисованной рамы');
    });
  }
}

test('слово не вошло: короче, но полное остаётся для чтения, и возвращается на широком экране', async () => {
  const ctx = await browser.newContext({ viewport: { width: 360, height: 640 }, hasTouch: true, isMobile: true, serviceWorkers: 'block' });
  const page = await ctx.newPage();
  await page.goto(`${server.appUrl}stand/sheet/?tab=fight&skin=carnival`);
  await waitReady(page);
  await left(page);
  const words = () => page.evaluate(() => [...document.querySelectorAll('.side-layer .side-r-t')].map((t) => ({ t: (t.textContent || '').replace(/\u00AD/g, ''), full: /** @type {HTMLElement} */ (t).title })));
  const small = await words();
  const care = small.find((w) => w.full === 'Уход за животными');
  assert.equal(care?.t, 'Уход за жив.');
  assert.ok(!small.some((w) => /…/.test(w.t)));
  await ctx.close();
});

test('«Состояния»: любое включённое состояние и счёт «+4» внутри рамы', async () => {
  // wide: на другом устройстве те же буквы бывают чуть шире, запас обязан быть
  for (const width of [320, 360, 390]) for (const wide of [0, 0.3]) {
    const ctx = await browser.newContext({ viewport: { width, height: 740 }, hasTouch: true, isMobile: true, serviceWorkers: 'block' });
    const page = await ctx.newPage();
    await page.goto(`${server.appUrl}stand/sheet/?tab=char&skin=carnival`);
    await waitReady(page);
    if (wide) await page.addStyleTag({ content: `.foot-row .foot-on, .foot-row .foot-on.is-line { letter-spacing: ${wide}px !important }` });
    const bad = await page.evaluate(async () => {
      await document.fonts.ready;
      const { statesBtn } = await import(/** @type {any} */ (new URL('../../engine/ui/foot.js', location.href).href));
      const { CONDITIONS } = await import(/** @type {any} */ (new URL('../../engine/format/dict.js', location.href).href));
      /** @type {string[]} */ const out = [];
      for (const n of [...Object.values(CONDITIONS).filter((x) => x !== 'Истощение'), 'Истощение 3']) for (const more of [0, 4]) {
        const b = statesBtn([n, ...Array(more).fill('x')], () => {});
        /** @type {Element} */ (document.querySelector('.foot-cond')).replaceWith(b);
        await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
        const box = b.querySelector('.foot-t'), fy = parseFloat(getComputedStyle(b).getPropertyValue('--fy'));
        const r = b.getBoundingClientRect(), t = box.getBoundingClientRect();
        if (box.scrollWidth > box.clientWidth + .5 || t.top - r.top < fy - 1 || r.bottom - t.bottom < fy - 1) out.push(`${n} +${more}: ${b.innerText.replace(/\s+/g, ' ')}`);
        if (more && !/\+4/.test(b.textContent)) out.push(`${n}: пропал счёт`);
      }
      return out;
    });
    assert.deepEqual(bad, [], `ширина ${width}, буквы шире на ${wide}`);
    await ctx.close();
  }
});

test('перевёрнутая вкладка показывает рисунок открытой стороны', async () => {
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true, serviceWorkers: 'block' });
  const page = await ctx.newPage();
  await page.goto(`${server.appUrl}stand/sheet/?tab=char&skin=carnival`);
  await waitReady(page);
  const pics = () => page.evaluate(() => ['.tab-ic', '.tab-rev'].map((s) => getComputedStyle(/** @type {Element} */ (document.querySelector(`.tab[data-tab="char"] ${s}`))).backgroundImage.match(/tab-\w+/)?.[0]));
  assert.deepEqual(await pics(), ['tab-char', 'tab-talk']);
  await page.locator('.tab[data-tab="char"]').tap();
  await page.waitForTimeout(900);
  assert.deepEqual(await pics(), ['tab-talk', 'tab-char']);
  await ctx.close();
});
