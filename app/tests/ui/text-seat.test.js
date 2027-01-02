// ПОСАДКА СЛОВ И ЦИФР (Алексей 2027-01-02: «цифры на камне расположены некрасиво, а это в принципе про тему расположения
// текста на наших плитках… с учётом того, что мы будем придумывать скины»).
// frame-safe.test.js смотрит, что слова не заходят на раму. Она пропустила «15» у нижнего края камня по двум причинам: у таблички
// броска рама не назвала свою кромку, и проверка её молча обходила; а «стоит ли посередине» не смотрел никто. Здесь смотрим:
//  — у каждой рамы в стилях есть кромка: безымянных больше нет;
//  — цифры каждого скина стоят посередине своей строки (иначе: tools/font-seat.py);
//  — середина букв совпадает с серединой того, что видно глазу, на экранах и на табличке броска.
// Правила: skins/README.md, «Посадка слов и цифр».
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { startServer } from '../helpers/server.js';
import { launch, waitReady } from '../helpers/browser.js';
import { scanSeats } from '../helpers/frame-safe.js';
import { CLASS_SKINS } from '../../engine/ui/skin.js';

/** @param {string} f */
const read = (f) => readFileSync(fileURLToPath(new URL(`../../${f}`, import.meta.url)), 'utf8');
const DRAWN = CLASS_SKINS.filter((s) => /--p-card:\s*url/.test(read(`skins/${s}/skin.css`)));
/** Одна строка посередине: число, кнопка, плитка с именем. Остальное нарочно стоит не посередине (заголовок сверху, знак над словом). */
const CENTRED = /^\.(ft-card|cond-tile|go|foot-b|num-t|side-r|purse|pk-row|roll|mode-sw-b|tag|k-step|num-b|r2-total|st-node|tk-lvl)(\.|$)/;
/** Сколько точек глаз ещё считает серединой: у числа строже, у слов хвостики букв тянут вниз. @param {string} word */
const near = (word) => (/\p{L}/u.test(word) ? 2.3 : 1.6);

/** @type {Awaited<ReturnType<typeof startServer>>} */ let server;
/** @type {import('playwright').Browser} */ let browser;
before(async () => { server = await startServer(); browser = await launch({ tray: true }); });
after(async () => { await browser?.close(); await server?.close(); });

test('табличка броска называет свою кромку в каждом рисованном скине', () => {
  for (const s of DRAWN) {
    const t = read(`skins/${s}/skin.css`);
    if (/--p-total:\s*url/.test(t)) for (const a of ['x', 'y']) assert.match(t, new RegExp(`--safe-${a}-total:\\s*[\\d.]+px`), `${s}: нет --safe-${a}-total`);
  }
});

for (const skin of DRAWN) {
  test(`слова и цифры посередине: ${skin}`, async () => {
    /** @type {string[]} */ const bad = [];
    /** @param {string} tab @param {(p: import('playwright').Page) => Promise<void>} [go] @param {string} [must] */
    const look = async (tab, go, must) => {
      const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true, serviceWorkers: 'block' });
      // на единице табличка нарочно лежит наискось, её посадку так не смерить: кубик всегда один
      await ctx.addInitScript(() => { const was = crypto.getRandomValues.bind(crypto); crypto.getRandomValues = (a) => { was(a); if (a instanceof Uint32Array) a.fill(14); return a; }; });
      const page = await ctx.newPage();
      await page.goto(`${server.appUrl}stand/sheet/?tab=${tab}&skin=${skin}`);
      await waitReady(page);
      await page.evaluate(() => document.fonts.ready);
      if (tab === 'char') {
        const off = await page.evaluate(() => {
          const pen = /** @type {CanvasRenderingContext2D} */ (document.createElement('canvas').getContext('2d'));
          pen.font = `700 100px ${getComputedStyle(/** @type {Element} */ (document.querySelector('.sheet'))).getPropertyValue('--f-num')}`;
          const m = pen.measureText('0');
          return (m.fontBoundingBoxAscent - m.fontBoundingBoxDescent) / 2 - (m.actualBoundingBoxAscent - m.actualBoundingBoxDescent) / 2;
        });
        if (Math.abs(off) > 2) bad.push(`шрифт цифр: середина цифр в стороне от середины строки на ${off.toFixed(1)} % (tools/font-seat.py)`);
      }
      await go?.(page);
      const got = await page.evaluate(scanSeats);
      assert.ok(got.seen > 3, `${tab}: рам не нашлось`);
      if (must) assert.ok(got.seats.some((s) => s.name.startsWith(must)), `${must} не на экране`);
      for (const s of got.seats) if (CENTRED.test(s.name) && Math.abs(s.dy) > near(s.word)) bad.push(`${tab} ${s.name} ${s.w}×${s.h} «${s.word}»: ${s.dy > 0 ? 'ниже' : 'выше'} середины на ${Math.abs(s.dy)}`);
      await ctx.close();
    };
    await Promise.all([
      look('char'), look('fight'), look('bag'),
      look('fight', async (p) => {
        await p.locator('.ft-card').filter({ hasText: 'Огненный снаряд' }).first().tap();
        await p.locator('.is-open .go').last().tap();
        await p.locator('.r2-res.is-shown .r2-total').waitFor({ timeout: 20000 });
        await p.waitForFunction(() => { const r = document.querySelector('.r2-total')?.getBoundingClientRect(), k = r && `${r.top}|${r.height}`, w = /** @type {any} */ (globalThis), same = w.seatWas === k; w.seatWas = k; return same; }, null, { polling: 400 });
      }, '.r2-total'),
    ]);
    assert.deepEqual([...new Set(bad)], []);
  });
}
