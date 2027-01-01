// Метамагия и «Перегрузка» выбираются на самом заклинании (2026-12-14): раньше кнопка «Использовать» у варианта
// метамагии тратила единицы чародейства и ничего не меняла. Теперь над кнопками «Наложить» — переключатели
// «Изменить заклинание»; в описании варианта — подсказка, где его включить. Волшебник Воплощения: Перегрузка
// первый раз бесплатно, второй — ранит. Телефон 390 и маленький 360.
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { startServer } from '../helpers/server.js';
import { launch, watchErrors, waitReady, tapInMagic } from '../helpers/browser.js';
import { castRoll } from '../helpers/notice.js';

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

/** Кнопка целиком на экране. @param {import('playwright').Locator} b @param {number} w */
async function fits(b, w) {
  await b.scrollIntoViewIfNeeded();
  const box = await b.boundingBox();
  assert.ok(box && box.x >= 0 && box.x + box.width <= w + 1, 'кнопка целиком на экране');
  assert.ok((box?.height ?? 0) >= 36, 'кнопку легко нажать пальцем');
}

for (const [w, h] of [[390, 844], [360, 640]]) {
  test(`чародей: Ускоренное заклинание переключателем на заклинании, экран ${w}×${h}`, async () => {
    const page = await browser.newPage({ viewport: { width: w, height: h }, hasTouch: true });
    const errors = watchErrors(page);
    await page.goto(server.appUrl + 'stand/sheet/?tab=fight');
    await waitReady(page);
    await page.locator('.ft-card', { hasText: 'Снаряд хаоса' }).first().click();
    const d = page.locator('.drawer');
    // метамагия отмечается на самой карточке, рядом с кругом ячейки, над кнопкой «Бросить» (2026-12-25)
    const chip = d.locator('[data-modes="with"] .mode-sw-b[data-with="quickened"]');
    await fits(chip, w);
    assert.match(await chip.locator('.mode-sw-n').textContent() || '', /^Ускоренное$/);
    assert.match(await chip.locator('.mode-sw-by').textContent() || '', /^2 единицы$/);
    await chip.click();
    await castRoll(page, 1);
    await d.locator('.act-with').waitFor();
    assert.match(await d.locator('.act-with').textContent() || '', /Ускоренное заклинание/);
    assert.deepEqual(errors, []);
    await page.close();
  });
}

test('описание варианта метамагии в правой шторке: вместо пустой кнопки — где его включить', async () => {
  const page = await browser.newPage({ viewport: { width: 390, height: 844 }, hasTouch: true });
  const errors = watchErrors(page);
  await page.goto(server.appUrl + 'stand/sheet/?tab=fight');
  await waitReady(page);
  await page.evaluate(([x0, x1, y0]) => {
    const t = /** @type {Element} */ (document.elementFromPoint(x0, y0));
    const at = (/** @type {number} */ x) => new Touch({ identifier: 1, target: t, clientX: x, clientY: y0 });
    t.dispatchEvent(new TouchEvent('touchstart', { bubbles: true, touches: [at(x0)], changedTouches: [at(x0)] }));
    t.dispatchEvent(new TouchEvent('touchend', { bubbles: true, touches: [], changedTouches: [at(x1)] }));
  }, [350, 130, 400]);
  await page.locator('.mg-layer.is-open').waitFor();
  const card = page.locator('.mg-layer .ft-card', { hasText: 'Ускоренное' }).first();
  await card.scrollIntoViewIfNeeded();
  await card.click();
  const d = page.locator('.drawer');
  await d.locator('.act-with').waitFor();
  assert.equal(await d.locator('.go', { hasText: 'Использовать' }).count(), 0, 'пустой кнопки больше нет');
  assert.deepEqual(errors, []);
  await page.close();
});

test('волшебник Воплощения: Перегрузка — урон по максимуму, со второго раза ранит', async () => {
  const page = await browser.newPage({ viewport: { width: 390, height: 844 }, hasTouch: true });
  const errors = watchErrors(page);
  await page.goto(server.appUrl + 'stand/sheet/?hero=evoker&tab=fight');
  await waitReady(page);
  for (const k of [1, 2]) {
    await page.locator('.ft-card', { hasText: 'Волшебная стрела' }).first().click();
    const d = page.locator('.drawer');
    await d.locator('[data-modes="with"] .mode-sw-b[data-with="overchannel"]').click();
    await castRoll(page, 1);
    await d.locator('.act-with').waitFor();
    const t = await d.locator('.act-with').textContent() || '';
    assert.match(t, /Перегрузка: урон по максимуму/);
    if (k === 1) assert.doesNotMatch(t, /ранила/);
    else assert.match(t, /Перегрузка ранила вас: \d+ некротического урона/);
    await page.locator('.drawer-close').first().click();
  }
  assert.deepEqual(errors, []);
  await page.close();
});

test('вещи с таблицами: Палочка чудес — строка таблицы словами, Щупальце-жезл — три атаки', async () => {
  const page = await browser.newPage({ viewport: { width: 360, height: 640 }, hasTouch: true });
  const errors = watchErrors(page);
  await page.goto(server.appUrl + 'stand/sheet/?hero=evoker&tab=fight');
  await waitReady(page);
  const open = async (/** @type {string} */ n) => {
    const card = page.locator('.ft-card', { hasText: n }).first();
    if (await card.count()) { await card.click(); return; }
    await tapInMagic(page, n);
  };
  await open('Случайное чудо');
  // что полетит, сказано на кнопке; какая строка выпадет, кнопка не выдаёт
  const go = page.locator('.drawer .r3-go').first();
  assert.match(await go.innerText(), /^Бросить 1к100/);
  await fits(go, 360);
  await go.click();
  await page.locator('.drawer .ft-note', { hasText: /Выпало \d+\. По таблице: / }).waitFor();
  await page.locator('.drawer-close').first().click();
  await open('Щупальца');
  assert.match(await go.innerText(), /^Бросить 3 × 1к20/);
  await go.click();
  await page.locator('.drawer .ft-note', { hasText: /Атаки: \d+.*; \d+.*; \d+/ }).waitFor();
  assert.deepEqual(errors, []);
  await page.close();
});
