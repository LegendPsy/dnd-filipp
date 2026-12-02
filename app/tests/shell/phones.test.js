// Каркас на четырёх телефонах: открывается, без прокрутки, без ошибок,
// три открытия подряд, со второго раза без интернета.
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { join } from 'node:path';
import { startServer } from '../helpers/server.js';
import { launch, watchErrors, waitReady, waitWorker, OUT_DIR } from '../helpers/browser.js';
import { PHONES } from '../helpers/phones.js';
import { VERSION } from '../../engine/shell/version.js';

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

/** @param {import('playwright').Page} page */
const layout = (page) =>
  page.evaluate(() => {
    const el = document.scrollingElement || document.documentElement;
    const emblem = document.querySelector('.emblem')?.getBoundingClientRect();
    return {
      scrollH: el.scrollHeight,
      scrollW: el.scrollWidth,
      h: innerHeight,
      w: innerWidth,
      emblemInside: !!emblem && emblem.top >= 0 && emblem.left >= 0 && emblem.bottom <= innerHeight && emblem.right <= innerWidth,
      version: document.querySelector('.version')?.textContent ?? '',
    };
  });

for (const phone of PHONES) {
  test(`${phone.name}: открывается, без прокрутки, три раза подряд, без интернета`, async () => {
    const context = await browser.newContext(phone.options);
    const page = await context.newPage();
    const errors = watchErrors(page);

    for (let i = 1; i <= 3; i++) {
      if (i === 1) await page.goto(server.appUrl);
      else await page.reload();
      assert.equal(await waitReady(page), '1', `открытие ${i}: экран не показан`);
      const l = await layout(page);
      assert.ok(l.scrollH <= l.h, `открытие ${i}: есть прокрутка по высоте (${l.scrollH} > ${l.h})`);
      assert.ok(l.scrollW <= l.w, `открытие ${i}: есть прокрутка вбок (${l.scrollW} > ${l.w})`);
      assert.ok(l.emblemInside, `открытие ${i}: эмблема вылезла за экран`);
      assert.equal(l.version, 'сборка ' + VERSION);
    }
    await page.screenshot({ path: join(OUT_DIR, `shell-${phone.file}.png`) });

    // Без интернета: приложение уже на телефоне.
    await waitWorker(page);
    await context.setOffline(true);
    await page.reload();
    assert.equal(await waitReady(page), '1', 'без интернета экран не показан');
    const page2 = await context.newPage();
    watchErrors(page2);
    await page2.goto(server.appUrl + '?h=test-hero');
    assert.equal(await waitReady(page2), '1', 'без интернета не открылась новая вкладка');

    assert.deepEqual(errors, [], 'ошибки на странице');
    await context.close();
  });
}
