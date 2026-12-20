// Расходники (этап И8) на стенде листа: зелье пьётся кнопкой, свиток выбирает заклинание и сгорает.
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { startServer } from '../helpers/server.js';
import { launch, watchErrors, waitReady, showMagic } from '../helpers/browser.js';
import { PHONES } from '../helpers/phones.js';

/** @type {Awaited<ReturnType<typeof startServer>>} */ let server;
/** @type {import('playwright').Browser} */ let browser;
before(async () => { server = await startServer(); browser = await launch(); });
after(async () => { await browser?.close(); await server?.close(); });

/** @param {import('playwright').Page} page @param {string} q @param {string} id */
const addItem = async (page, q, id) => {
  await page.click('.bg-add');
  await page.fill('.bg-find', q);
  await page.click(`.bg-pick-r[data-id="${id}"]`);
  await page.click('.drawer .go.go-soft');
  await page.waitForFunction(() => /в сумке/.test(document.querySelector('.bg-out')?.textContent || ''));
  await page.click('.drawer-close');
  await page.waitForSelector('.drawer-layer[hidden]', { state: 'attached' });
};

const phone = PHONES[0];
test(`зелье лечения пьётся кнопкой и уходит из сумки: ${phone.name}`, async () => {
  const ctx = await browser.newContext(phone.options);
  const page = await ctx.newPage();
  const errors = watchErrors(page);
  await page.goto(server.appUrl + 'stand/sheet/?tab=bag');
  assert.equal(await waitReady(page), '1');
  await page.waitForSelector('.bag');
  await addItem(page, 'зелье лечения', 'potion-of-healing');
  await page.click('.bg-it >> text=Зелье лечения');
  await page.click('.drawer-acts .go[data-act="potion-of-healing-use"]');
  await page.waitForSelector('.drawer-body');
  assert.match(await page.textContent('.drawer-body') || '', /Вы восстановили \d+/);
  assert.equal(await page.locator('.bg-it >> text=Зелье лечения').count(), 0);
  await page.click('.drawer-close');
  assert.deepEqual(errors, []);
  await ctx.close();
});

// Алексей 2026-12-14: в правой шторке, лист «Предметы», у расходника число штук рядом с названием, а не на кнопке
// «Использовать» (иначе кажется, что тратятся все разом).
test('правая шторка: у расходника число штук рядом с названием, кнопка «Использовать» без числа', async () => {
  const ph = PHONES[2];
  const ctx = await browser.newContext({ ...ph.options, hasTouch: true });
  const page = await ctx.newPage();
  const errors = watchErrors(page);
  const w = ph.options.viewport?.width || 390;
  await page.goto(server.appUrl + 'stand/sheet/?tab=fight');
  assert.equal(await waitReady(page), '1');
  await page.evaluate(([x0, x1]) => {
    const t = /** @type {Element} */ (document.elementFromPoint(x0, 400));
    const at = (/** @type {number} */ x) => new Touch({ identifier: 1, target: t, clientX: x, clientY: 400 });
    t.dispatchEvent(new TouchEvent('touchstart', { bubbles: true, touches: [at(x0)], changedTouches: [at(x0)] }));
    t.dispatchEvent(new TouchEvent('touchend', { bubbles: true, touches: [], changedTouches: [at(x1)] }));
  }, [w - 40, w - 260]);
  await page.locator('.mg-layer.is-open').waitFor();
  const card = page.locator('.mg-item-one', { hasText: 'Арбалетные болты' }).first();
  await showMagic(card);
  assert.equal((await card.locator('.ft-card-nm').innerText()).replace(/\s+/g, ' ').trim(), 'Арбалетные болты · 20');
  // плитка вещи (Алексей 2026-12-19: «в 2 столбика плиткой»): имя и число на одной плитке, без кнопки-дубля названия
  assert.equal(await card.locator('.mg-chip').count(), 0, 'нет кнопки, повторяющей название');
  assert.equal((await card.locator('.ft-card-h').innerText()).trim(), '', 'подпись кнопки не повторяет имя');
  // потратили один — число меньше
  await card.click();
  const use = page.locator('.drawer .go', { hasText: 'Использовать' }).first();
  if (await use.count()) await use.click();
  await page.click('.drawer-close').catch(() => {});
  await page.waitForTimeout(300);
  assert.match(await page.locator('.mg-item-one', { hasText: 'Арбалетные болты' }).first().locator('.ft-card-nm').innerText(), /· 19$/);
  assert.deepEqual(errors, []);
  await ctx.close();
});
