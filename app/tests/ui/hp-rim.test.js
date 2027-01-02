// ОКАНТОВКА ПОЛОСЫ ХИТОВ ЦЕЛАЯ У КАЖДОГО СКИНА (Алексей 2027-01-02: «сверху у него есть окантовочка красивая, а снизу
// почему-то ее нету… надо для всех скинов, чтобы полоска здоровья жила вот в окантовке»).
// Было: красное в 20 точек начиналось на 3 точки ниже края и закрывало собой нижнюю кромку. Здесь: красное не выходит за
// внутренний край кромки ни с одной стороны, сколько бы хитов ни было, и у каждого скина кромка чем-то нарисована.
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { startServer } from '../helpers/server.js';
import { launch, waitReady } from '../helpers/browser.js';
import { CLASS_SKINS } from '../../engine/ui/skin.js';

/** @type {Awaited<ReturnType<typeof startServer>>} */ let server;
/** @type {import('playwright').Browser} */ let browser;
before(async () => { server = await startServer(); browser = await launch(); });
after(async () => { await browser?.close(); await server?.close(); });

test('красное лежит внутри окантовки со всех сторон, окантовка есть у всех скинов', async () => {
  const page = await browser.newPage({ viewport: { width: 390, height: 844 } });
  await page.goto(`${server.appUrl}stand/sheet/?tab=char`);
  await waitReady(page);
  const bad = await page.evaluate(async (skins) => {
    const { wearLook } = await import(new URL('../../engine/ui/skin.js', location.href).href);
    /** @type {string[]} */ const out = [];
    for (const s of skins) {
      await wearLook(s);
      const bar = /** @type {HTMLElement} */ (document.querySelector('.hero-top .hp-bar')), fill = /** @type {HTMLElement} */ (bar.querySelector('.hp-fill'));
      const st = getComputedStyle(bar), w = parseFloat(st.borderTopWidth), drawn = getComputedStyle(/** @type {HTMLElement} */ (bar.querySelector('.hp-rim'))).borderImageSource !== 'none';
      if (!(w >= 2)) out.push(`${s}: кромки нет`);
      if (!drawn && !/rgb\(/.test(st.getPropertyValue('--hp-rim'))) out.push(`${s}: кромка ничем не нарисована`);
      for (const q of ['4%', '60%', '100%']) {
        fill.style.width = q;
        const b = bar.getBoundingClientRect(), f = fill.getBoundingClientRect();
        const gaps = { сверху: f.top - b.top, снизу: b.bottom - f.bottom, слева: f.left - b.left, справа: b.right - f.right };
        for (const [side, g] of Object.entries(gaps)) if (g < w - .1) out.push(`${s}, хиты ${q}: красное закрыло кромку ${side} (${g.toFixed(1)} из ${w})`);
      }
    }
    return out;
  }, ['cut', ...CLASS_SKINS]);
  assert.deepEqual(bad, []);
  await page.close();
});
