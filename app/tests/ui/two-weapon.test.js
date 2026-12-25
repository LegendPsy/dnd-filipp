// Бой двумя оружиями на стенде: два кинжала из одной стопки в две руки («Экипировка»), потом на «Бое»
// вторая рука ждёт атаки основной рукой, а после неё шторка сама предлагает «Ударить второй рукой» бонусным действием.
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { join } from 'node:path';
import { startServer } from '../helpers/server.js';
import { launch, watchErrors, waitReady, closedItself, OUT_DIR } from '../helpers/browser.js';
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

test('два кинжала: стопка делится на две руки, второй удар бонусным действием после основного', async () => {
  const phone = PHONES.find((p) => p.file === 'iphone-se') ?? PHONES[0];
  const ctx = await browser.newContext(phone.options);
  // к20 без 1 и 20: всегда есть «Попал» и «Мимо»
  await ctx.addInitScript(() => {
    let k = 0;
    const real = crypto.getRandomValues.bind(crypto);
    crypto.getRandomValues = (/** @type {any} */ a) => {
      if (!(a instanceof Uint32Array) || a.length !== 1) return real(a);
      a[0] = 10 + (k++ % 7);
      return a;
    };
  });
  const page = await ctx.newPage();
  const errors = watchErrors(page);
  await page.goto(server.appUrl + 'stand/sheet/?tab=gear');
  assert.equal(await waitReady(page), '1');
  await page.waitForSelector('.g2');
  const close = async () => {
    await page.locator('.drawer-close').first().click();
    await page.waitForSelector('.drawer-layer[hidden]', { state: 'attached' });
  };

  // кинжал из стопки в основную руку; второй кинжал остаётся в сумке и берётся во вторую
  await page.click('[data-hand="main"]');
  await page.click('.gr-pick-r[data-uid="t3"]');
  await page.click('.pk-go');
  await closedItself(page);
  await page.click('[data-hand="off"]');
  await page.waitForSelector('.drawer-layer.is-open');
  const rest = await page.$$eval('.gr-pick-r', (els) => els.map((e) => /** @type {HTMLElement} */ (e)).find((e) => e.dataset.uid !== 't3' && /Кинжал/.test(e.textContent || ''))?.dataset.uid);
  assert.ok(rest && rest !== 't3', 'второй кинжал — отдельной строкой');
  await page.click(`.gr-pick-r[data-uid="${rest}"]`);
  await page.click('.pk-go');
  // взял, окно ушло; как бить второй рукой, сказано в окне этой руки
  await closedItself(page);
  await page.click('[data-hand="off"]');
  await page.click('.it-swap');
  await page.waitForSelector(`.gr-held[data-uid="${rest}"]`);
  assert.match(await page.textContent('.gr-twf') || '', /бонусным действием/);
  await close();
  assert.match(await page.textContent('[data-hand="main"]') || '', /Кинжал/);
  assert.match(await page.textContent('[data-hand="off"]') || '', /Кинжал/);

  // бой, мой ход
  await page.click('.tab[data-tab="fight"]');
  await page.waitForSelector('.ft-side[data-fit="1"]', { state: 'attached' });
  await page.tap('.tab[data-tab=\"fight\"]'); // уже на «Бое»: повторное нажатие включает бой и ход

  // вторая рука: знак бонусного действия, ждёт атаки основной рукой
  const off = page.locator(`.ft-card[data-atk="${rest}"]`);
  // после включения боя лист перерисовался: карточки раскладываются заново в следующем кадре
  await page.waitForSelector('.ft-side[data-fit="1"]', { state: 'attached' });
  // знака на кнопке не видно — цену хода показывает оранжевая рамка (Алексей 2026-12-14); знак остаётся в разметке
  await page.waitForSelector(`.ft-card[data-atk="${rest}"] .cost-bonus`, { state: 'attached' });
  assert.equal(await off.locator('.cost-bonus').count(), 1);
  assert.equal(await off.evaluate((e) => getComputedStyle(e).borderTopColor), 'rgb(233, 161, 92)', 'рамка бонусного — оранжевая');
  assert.match(String(await off.getAttribute('class')), /is-spent/);
  await off.tap();
  assert.match(await page.textContent('.drawer') || '', /после атаки основной рукой/);
  // «Атаковать основной рукой» открывает основной кинжал
  await page.tap('.drawer .go:has-text("Атаковать основной рукой")');
  await page.tap('.drawer .ft-flow .r3-go');
  await page.tap('.drawer .go:has-text("Мимо")');
  await page.tap(`.drawer [data-twf="${rest}"]`);
  await page.tap('.drawer .ft-flow .r3-go');
  await page.waitForSelector('.drawer .tot-v');
  await page.screenshot({ path: join(OUT_DIR, 'two-weapon-second.png') });
  await close();
  // потрачены и действие, и бонусное действие
  assert.equal(await page.locator('.ft-gem[data-gem="action"].is-spent').count(), 1);
  assert.equal(await page.locator('.ft-gem[data-gem="bonus"].is-spent').count(), 1);
  assert.deepEqual(errors, []);
  await ctx.close();
});
