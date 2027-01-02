// Открыть готового героя в приложении на одном телефоне и читать окно словами: общее для проверок «обещал — показал».
import assert from 'node:assert/strict';
import { join } from 'node:path';
import { watchErrors, waitReady, OUT_DIR } from './browser.js';
import { PHONES } from './phones.js';

const SE = /** @type {any} */ (PHONES.find((p) => p.file === 'iphone-se'));
export const plain = (/** @type {string} */ s) => s.replace(/\u00ad/g, '').replace(/\s+/g, ' ');

/** Открыть героя в приложении. @param {import('playwright').Browser} browser @param {{appUrl: string}} server @param {any} hero @param {string} [name] начало имени снимка */
export async function openHero(browser, server, hero, name = 'items-promise') {
  const ctx = await browser.newContext({ ...SE.options, serviceWorkers: 'block' });
  // до сервера проверка не доходит: ни запросом, ни каналом звонков
  await ctx.route(/supabase\.co/, (r) => r.abort());
  await ctx.routeWebSocket(/supabase\.co/, (w) => { w.close().catch(() => {}); });
  const page = await ctx.newPage();
  const errors = watchErrors(page);
  await ctx.addInitScript(() => { /** @type {any} */ (globalThis).APP_MUST_LOGIN = false; /** @type {any} */ (globalThis).APP_TRAY_OFF = true; });
  await page.goto(server.appUrl);
  await waitReady(page);
  const id = await page.evaluate(async (h) => {
    // @ts-ignore — путь страницы приложения
    const { createHero } = await import('./engine/store/session.js');
    const x = createHero(h, { kv: localStorage, tab: sessionStorage });
    x.close();
    return x.id;
  }, hero);
  await page.goto(`${server.appUrl}?h=${id}`);
  await waitReady(page);
  const win = page.locator('.drawer.is-in').last();
  return {
    page, win,
    text: async () => plain(await win.innerText()),
    all: async () => plain(await page.locator('body').innerText()),
    tab: async (/** @type {string} */ t) => { await page.click(`.tab[data-tab="${t}"]`); await page.waitForTimeout(250); },
    item: async (/** @type {string} */ uid) => { await page.click(`.b2-it[data-uid="${uid}"]`); await win.waitFor(); await page.waitForTimeout(350); },
    ask: (/** @type {RegExp} */ re) => page.locator('.app-notice').last().getByRole('button', { name: re }).first(),
    shot: (/** @type {string} */ n) => page.screenshot({ path: join(OUT_DIR, `${name}-${n}.png`) }),
    end: async () => { assert.deepEqual(errors.filter((e) => !/Failed to load resource/.test(e)), []); await ctx.close(); },
  };
}
