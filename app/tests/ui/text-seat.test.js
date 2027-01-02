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
import { walk } from '../rules/helpers.js';
import { rules2014 } from '../../rules/2014/index.js';
import { openLevel, walkLevel } from '../helpers/level.js';
import { crooked, scanSeats } from '../helpers/frame-safe.js';
import { CLASS_SKINS } from '../../engine/ui/skin.js';

/** @param {string} f */
const read = (f) => readFileSync(fileURLToPath(new URL(`../../${f}`, import.meta.url)), 'utf8');
const DRAWN = CLASS_SKINS.filter((s) => /--p-card:\s*url/.test(read(`skins/${s}/skin.css`)));

/** Чародей перед 4 уровнем: в окне уровня и заклинания, и характеристики. @type {any} */ let HERO = null;
walk('wild-magic', rules2014(), (l, x) => { if (l === 3) HERO = structuredClone(x); }, 'sorcerer');
HERO.who = { name: 'Проба' };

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
      bad.push(...crooked(got.seats).map((t) => `${tab} ${t}`));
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

  // 2027-01-02, второе окно компьютера: каменные плитки касались боками, а третья строка чародея ложилась на светящийся край
  test(`компьютер: плитки «Боя» не касаются, третья строка не на краю: ${skin}`, async () => {
    const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, serviceWorkers: 'block' });
    const page = await ctx.newPage();
    await page.goto(`${server.appUrl}stand/sheet/?hero=sorcerer&tab=fight&skin=${skin}`);
    await waitReady(page);
    await page.evaluate(() => document.fonts.ready);
    await page.waitForTimeout(600);
    const got = await page.evaluate(() => {
      const all = [...document.querySelectorAll('.sheet-pane .ft-card')].map((e) => ({ e, r: e.getBoundingClientRect() })).filter((x) => x.r.width > 20);
      /** @type {string[]} */ const bad = [];
      for (const { e, r } of all) {
        const name = e.querySelector('.ft-card-nm')?.textContent?.slice(0, 20), cs = getComputedStyle(e), h = e.querySelector('.ft-card-h:not(.is-gone)')?.getBoundingClientRect();
        for (const q of all) if (q.r.left >= r.right - 1 && Math.abs(q.r.top - r.top) < 4 && q.r.left - r.right < 8) bad.push(`«${name}»: до соседа справа ${(q.r.left - r.right).toFixed(1)}`);
        const need = (parseFloat(cs.getPropertyValue('--fy')) || 0) + (parseFloat(cs.getPropertyValue('--card-lip')) || 0) / 2 - 1.2;
        if (h?.height && r.bottom - h.bottom < need) bad.push(`«${name}»: под третьей строкой ${(r.bottom - h.bottom).toFixed(1)} из ${need}`);
      }
      return { seen: all.length, bad };
    });
    assert.ok(got.seen > 10, 'плиток не нашлось');
    assert.deepEqual(got.bad, []);
    await ctx.close();
  });

  // робот нашёл то, куда проверка не заходила (2027-01-02): в «Характеристиках» окна уровня пустая третья строка толкала слова вверх
  test(`окно уровня, каждый шаг посередине: ${skin}`, async () => {
    /** @type {string[]} */ const bad = [], tall = [], pale = [];
    const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true, serviceWorkers: 'block', reducedMotion: 'reduce' });
    await ctx.addInitScript((h) => { /** @type {any} */ (globalThis).APP_STAND_HERO = h; }, HERO);
    const page = await ctx.newPage();
    await page.goto(`${server.appUrl}stand/sheet/?tab=char&skin=${skin}`);
    await waitReady(page);
    await page.evaluate(() => document.fonts.ready);
    await openLevel(page);
    const was = await walkLevel(page, { keep: true, each: async (at, how) => {
      const got = await page.evaluate(scanSeats);
      bad.push(...crooked(got.seats).map((t) => `${at.id || at.kind} ${how}: ${t}`));
      if (at.id === 'asi') pale.push(...await page.evaluate(() => [...document.querySelectorAll('.lv-ab .is-up')].filter((e) => {
        const t = document.createElement('i'); t.style.color = 'var(--c-ab-adv, var(--mk-adv))'; e.parentElement?.append(t);
        const want = getComputedStyle(t).color; t.remove();
        return getComputedStyle(e).color !== want;
      }).map((e) => e.textContent || '')));
      if (at.id === 'asi') tall.push(await page.evaluate(() => [...document.querySelectorAll('.lv-ab')].map((e) => Math.round(/** @type {HTMLElement} */ (e).offsetHeight)).join(' ')));
    } });
    assert.equal(was.no, '');
    assert.ok(tall.length > 1, `шага с характеристиками не было: ${was.path}`);
    assert.deepEqual([...new Set(bad)], []);
    assert.equal(new Set(tall.join(' ').split(' ')).size, 1, `плитки характеристик меняют высоту от третьей строки: ${tall.join(' | ')}`);
    assert.deepEqual(pale, [], 'выросшее число не своего зелёного: на светлой плитке его не прочесть');
    await ctx.close();
  });
}
