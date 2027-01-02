// Воровские рефлексы (вор 17, правила 2014): в первом раунде два хода. До второго должна вести монета хода, и раунд при нём
// остаётся первым (находка ПВ-20: кнопка «Второй ход» была, но её окно само закрывалось, а монета сразу начинала раунд 2).
import { test, before, after } from 'node:test';
import { startServer } from '../helpers/server.js';
import { launch } from '../helpers/browser.js';
import { openHero } from '../helpers/hero-page.js';
import { rogueHero } from '../helpers/rogues.js';

/** @type {Awaited<ReturnType<typeof startServer>>} */ let server;
/** @type {import('playwright').Browser} */ let browser;
before(async () => { server = await startServer(); browser = await launch(); });
after(async () => { await browser?.close(); await server?.close(); });

/** Вор в бою. @param {number} n */
async function thief(n) {
  const { page, end } = await openHero(browser, server, rogueHero(n, 'thief'), 'thief-second');
  await page.locator('.tabbar .tab', { hasText: 'Бой' }).click();
  await page.locator('.ft-start').click();
  const coin = page.locator('.ft-turn-coin');
  await coin.waitFor({ state: 'attached' }); // под окном монета ещё не «прилетела»: её ставит эффект начала боя
  return { page, end, coin, sheet: page.locator('.drawer'), says: (/** @type {RegExp} */ re) => page.waitForFunction((s) => new RegExp(s).test(document.querySelector('.ft-turn-coin')?.getAttribute('aria-label') || ''), re.source) };
}

test('вор 17: бой начинается словами о двух ходах, монета ведёт ко второму ходу, раунд остаётся первым', async () => {
  const { page, end, coin, sheet, says } = await thief(17);
  await sheet.getByText(/в первом раунде у вас два хода/).waitFor();
  await sheet.getByRole('button', { name: 'Закончить ход' }).click();
  await says(/Раунд 1\. Ожидание/);
  await page.waitForSelector('.drawer-layer', { state: 'hidden' });
  await coin.click();
  await sheet.getByRole('button', { name: 'Второй ход' }).click();
  await says(/Раунд 1\. Ваш ход/);
  await page.waitForSelector('.drawer-layer', { state: 'hidden' });
  // второй ход был: дальше монета снова простая, и раунд второй
  await coin.click();
  await says(/Раунд 1\. Ожидание/);
  await coin.click();
  await says(/Раунд 2\. Ваш ход/);
  await end();
});

test('вор 17 пропустил второй ход: «Мой ход в раунде 2»; вору 16 монета окна не открывает', async () => {
  const a = await thief(17);
  await a.sheet.getByRole('button', { name: 'Закончить ход' }).click();
  await a.page.waitForSelector('.drawer-layer', { state: 'hidden' });
  await a.coin.click();
  await a.sheet.getByRole('button', { name: 'Мой ход в раунде 2' }).click();
  await a.says(/Раунд 2\. Ваш ход/);
  await a.end();
  const b = await thief(16);
  await b.coin.click();
  await b.says(/Раунд 1\. Ожидание/);
  await b.coin.click();
  await b.says(/Раунд 2\. Ваш ход/);
  await b.end();
});
