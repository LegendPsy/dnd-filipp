// Шторка закрывается тем же жестом, которым листаешь (Алексей 2026-12-14): текст долистан до верха, палец
// тянет дальше вниз — не текст оттягивается резинкой, а едет вся шторка; отпустил ниже трети или смахнул —
// закрылась (в стопке — шаг назад), отпустил рано — встала на место. Палец здесь настоящий: касания идут
// через Chrome DevTools, браузер сам листает текст, как на телефоне.
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { startServer } from '../helpers/server.js';
import { launch, watchErrors, waitReady } from '../helpers/browser.js';
import { PHONES } from '../helpers/phones.js';

/** @type {Awaited<ReturnType<typeof startServer>>} */ let server;
/** @type {import('playwright').Browser} */ let browser;

before(async () => {
  server = await startServer();
  browser = await launch();
});
after(async () => {
  await browser?.close();
  await server?.close();
});

/** Где стоит верхняя карточка и насколько долистан её текст. @param {import('playwright').Page} page */
const state = (page) => page.evaluate(() => {
  const sec = /** @type {HTMLElement|null} */ (document.querySelector('.drawer'));
  const body = /** @type {HTMLElement|null} */ (document.querySelector('.drawer-body'));
  return {
    gy: sec ? parseFloat(sec.style.getPropertyValue('--gy')) || 0 : 0,
    top: body ? Math.round(body.scrollTop) : 0,
    title: document.querySelector('.drawer-title')?.textContent || '',
    open: !!document.querySelector('.drawer-layer.is-open'),
  };
});

for (const ph of PHONES.filter((p) => p.file === 'iphone-se' || p.file === 'pixel-7')) {
  test(`жест вниз после прокрутки тянет шторку: ${ph.name}`, async () => {
    const ctx = await browser.newContext({ ...ph.options, hasTouch: true });
    const page = await ctx.newPage();
    const errors = watchErrors(page);
    const cdp = await ctx.newCDPSession(page);
    /** @param {'touchStart'|'touchMove'|'touchEnd'} type @param {number} x @param {number} y */
    const touch = (type, x, y) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchEnd' ? [] : [{ x, y, id: 1 }] });
    /** Ведёт палец от y0 к y1; на шаге mid снимает состояние. @param {number} x @param {number} y0 @param {number} y1 @param {{steps?: number, ms?: number, release?: boolean}} [o] */
    const drag = async (x, y0, y1, o = {}) => {
      const steps = o.steps ?? 20;
      await touch('touchStart', x, y0);
      let mid = null;
      for (let i = 1; i <= steps; i++) {
        await touch('touchMove', x, y0 + ((y1 - y0) * i) / steps);
        await page.waitForTimeout((o.ms ?? 400) / steps);
        if (i === steps) mid = await state(page);
      }
      if (o.release !== false) await touch('touchEnd', x, y1);
      return /** @type {Awaited<ReturnType<typeof state>>} */ (mid);
    };
    await page.goto(server.appUrl + 'stand/sheet/?tab=fight');
    await waitReady(page);
    await page.waitForSelector('.ft-side[data-fit="1"]', { state: 'attached' });

    // длинный текст, как у описания заклинания: дописываем абзацы, чтобы шторке было что листать
    const long = () => page.evaluate(() => {
      const b = /** @type {HTMLElement} */ (document.querySelector('.drawer-body'));
      for (let i = 0; i < 14; i++) {
        const p = document.createElement('p');
        p.className = 'drawer-text';
        p.textContent = 'Час ритуала у медной жаровни, где сгорают уголь, благовония и травы, и рядом появляется дух в облике зверька.';
        b.append(p);
      }
    });
    const open = async () => {
      await page.tap('.ft-basic');
      await page.waitForSelector('.drawer-layer.is-open');
      await page.locator('.drawer .ft-bact[data-basic="stabilize"] .ft-bact-h').tap();
      await page.waitForTimeout(400);
      await long();
      return page.evaluate(() => {
        const b = /** @type {HTMLElement} */ (document.querySelector('.drawer-body'));
        const r = b.getBoundingClientRect();
        return { x: Math.round(r.x + r.width / 2), y: Math.round(r.y + r.height / 2), h: Math.round(r.height), room: b.scrollHeight - b.clientHeight };
      });
    };
    const box = await open();
    assert.ok(box.room > 60, `в шторке есть что листать: ${box.room}`);
    const X = box.x;

    // 1. текст не у верха: палец вниз сначала листает текст, у верха подхватывает шторку
    await page.evaluate(() => { /** @type {HTMLElement} */ (document.querySelector('.drawer-body')).scrollTop = 80; });
    let s = await drag(X, box.y - box.h / 3, box.y - box.h / 3 + 60, { release: false });
    await touch('touchEnd', X, box.y);
    await page.waitForTimeout(450);
    s = await state(page);
    assert.ok(s.top < 80, `сначала листается текст: ${s.top}`);

    // 2. палец вверх (листать вниз) — шторка стоит
    await page.evaluate(() => { /** @type {HTMLElement} */ (document.querySelector('.drawer-body')).scrollTop = 0; });
    s = await drag(X, box.y + 40, box.y - 80, { release: false });
    assert.equal(s.gy, 0, 'листаешь вниз — шторка не двигается');
    await touch('touchEnd', X, box.y - 80);
    await page.waitForTimeout(450);

    // 3. долистано до верха, медленно чуть вниз и отпустил — шторка за пальцем, потом встаёт на место
    await page.evaluate(() => { /** @type {HTMLElement} */ (document.querySelector('.drawer-body')).scrollTop = 0; });
    s = await drag(X, box.y - 40, box.y + 10, { release: false, ms: 900 });
    assert.ok(s.gy > 25 && s.gy <= 50, `шторка идёт за пальцем: ${s.gy}`);
    assert.equal(s.top, 0, 'текст не оттягивается');
    await page.waitForTimeout(200);
    await touch('touchEnd', X, box.y + 10);
    await page.waitForTimeout(500);
    s = await state(page);
    assert.ok(s.open && s.gy === 0, `отпустил рано — встала на место (${s.gy})`);

    // 4. с прокрученного текста одним жестом: долистал и тянет дальше — шторка закрылась
    await page.evaluate(() => { /** @type {HTMLElement} */ (document.querySelector('.drawer-body')).scrollTop = 60; });
    await drag(X, box.y - box.h / 3, box.y + box.h / 2, { ms: 500 });
    await page.waitForTimeout(600);
    s = await state(page);
    // «Первая помощь» лежит поверх «Общих действий»: тот же жест — ровно шаг назад
    assert.equal(s.title, 'Общие действия', 'жест снял верхнюю карточку');
    // на последней карточке тот же жест закрывает шторку
    const b1 = await page.evaluate(() => Math.round(/** @type {HTMLElement} */ (document.querySelector('.drawer-head')).getBoundingClientRect().bottom + 10));
    await drag(X, b1, b1 + 220, { ms: 250, steps: 10 });
    await page.waitForTimeout(600);
    assert.equal((await state(page)).open, false, 'шторка закрылась');

    // 5. стопка: жест вниз снимает только верхнюю карточку
    await open();
    await page.locator('.drawer .ft-bact[data-basic="stabilize"] [data-tip="unconscious"]').first().tap();
    await page.waitForFunction(() => document.querySelector('.drawer-title')?.textContent === 'Бессознательный');
    await page.waitForTimeout(450);
    await long();
    const b2 = await page.evaluate(() => {
      const r = /** @type {HTMLElement} */ (document.querySelector('.drawer-body')).getBoundingClientRect();
      return { y: Math.round(r.y + 20), h: Math.round(r.height) };
    });
    await page.evaluate(() => { /** @type {HTMLElement} */ (document.querySelector('.drawer-body')).scrollTop = 0; });
    await drag(X, b2.y, b2.y + 260, { ms: 200, steps: 8 });
    await page.waitForTimeout(600);
    s = await state(page);
    assert.ok(s.open, 'стопка не закрылась целиком');
    assert.equal(s.title, 'Первая помощь', 'шаг назад к прошлой карточке');

    assert.deepEqual(errors, []);
    await ctx.close();
  });
}
