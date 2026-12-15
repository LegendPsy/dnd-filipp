// Значки запасов ВЕЗДЕ (Алексей 2026-12-15: «почему здесь у меня нету ресурсов нормальных?… найди, где ещё не доделал»).
// Обход экранов нескольких героев: «Персонаж», «Бой», правая шторка (все листы), левая шторка, шторки умений с запасом.
// Падает, если видна простая точка запаса без своего значка или остаток написан словами «осталось N из M» без значков рядом.
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { startServer } from '../helpers/server.js';
import { launch, watchErrors, waitReady } from '../helpers/browser.js';
import { PHONES } from '../helpers/phones.js';

/** @type {Awaited<ReturnType<typeof startServer>>} */ let server;
/** @type {import('playwright').Browser} */ let browser;
before(async () => { server = await startServer(); browser = await launch(); });
after(async () => { await browser?.close(); await server?.close(); });

/** Что не так на экране сейчас. @param {import('playwright').Page} page @param {string} where */
const audit = (page, where) => page.evaluate((w) => {
  const vis = (/** @type {Element} */ e) => { const r = e.getBoundingClientRect(); return r.width > 0 && r.height > 0 && getComputedStyle(e).visibility !== 'hidden'; };
  const bad = [];
  // 1) камешек запаса: ячейка, кость хитов, заряд или свой значок — простой точки «прочего запаса» быть не должно
  for (const p of document.querySelectorAll('.pip')) {
    if (!vis(p)) continue;
    const c = p.classList;
    if (c.contains('rs-slot') || c.contains('rs-hd') || c.contains('rs-charge') || c.contains('rs-ic')) continue;
    bad.push(`${w}: точка без значка «${(p.closest('button, section, div')?.textContent || '').trim().slice(0, 40)}»`);
  }
  // 2) «осталось N из M» словами — рядом должны стоять значки запаса
  const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  for (let n = walker.nextNode(); n; n = walker.nextNode()) {
    if (!/осталось \d+ из \d+/.test(n.textContent || '')) continue;
    const e = /** @type {Element} */ (n.parentElement);
    if (!e || !vis(e) || e.closest('.ft-pips, .mg-pips, .rs-left')) continue;
    const row = e.closest('button, .fx-row, .side-act, .drawer-text, p, li') || e.parentElement;
    if (row?.querySelector('.pip')) continue;
    bad.push(`${w}: словами без значков «${(n.textContent || '').trim().slice(0, 50)}»`);
  }
  return bad;
}, where);

/** Свайп по экрану. @param {import('playwright').Page} page @param {number} from @param {number} to */
const swipe = (page, from, to) => page.evaluate(([a, b]) => {
  const t = /** @type {Element} */ (document.elementFromPoint(a, 400));
  const at = (/** @type {number} */ x) => new Touch({ identifier: 1, target: t, clientX: x, clientY: 400 });
  t.dispatchEvent(new TouchEvent('touchstart', { bubbles: true, touches: [at(a)], changedTouches: [at(a)] }));
  t.dispatchEvent(new TouchEvent('touchend', { bubbles: true, touches: [], changedTouches: [at(b)] }));
}, [from, to]);

const HEROES = ['', 'wiz20', 'monk20', 'berserk', 'storm', 'stars', 'druid', 'paladin', 'ranger', 'swash', 'bigwiz'];

test('значки запасов на всех экранах: нет простых точек и «осталось N из M» без значков', async () => {
  const ph = PHONES[1];
  const ctx = await browser.newContext({ ...ph.options, hasTouch: true });
  const page = await ctx.newPage();
  const errors = watchErrors(page);
  /** @type {string[]} */ const bad = [];
  for (const h of HEROES) {
    const q = h ? `&hero=${h}` : '';
    for (const tab of ['character', 'fight']) {
      await page.goto(server.appUrl + `stand/sheet/?tab=${tab}${q}`);
      await waitReady(page);
      await page.waitForTimeout(250);
      bad.push(...await audit(page, `${h || 'чародей'} · ${tab}`));
    }
    // шторки умений с запасом на «Бое»
    const cards = await page.locator('.ft-cls-pool, .ft-card.ft-cl').count();
    for (let i = 0; i < Math.min(cards, 6); i++) {
      await page.locator('.ft-cls-pool, .ft-card.ft-cl').nth(i).click();
      await page.waitForTimeout(250);
      bad.push(...await audit(page, `${h || 'чародей'} · шторка умения ${i + 1}`));
      await page.keyboard.press('Escape');
      await page.goto(server.appUrl + `stand/sheet/?tab=fight${q}`);
      await waitReady(page);
    }
    // правая шторка: каждый раздел-лента
    await swipe(page, 335, 115);
    await page.locator('.mg-layer.is-open').waitFor();
    await page.waitForTimeout(300);
    const tabs = await page.locator('.mg-layer.is-open .mg-tab').count();
    for (let i = 0; i < Math.max(tabs, 1); i++) {
      if (tabs) await page.locator('.mg-layer.is-open .mg-tab').nth(i).click();
      await page.waitForTimeout(300);
      bad.push(...await audit(page, `${h || 'чародей'} · правая шторка ${i + 1}`));
    }
    // левая шторка
    await page.goto(server.appUrl + `stand/sheet/?tab=fight${q}`);
    await waitReady(page);
    await swipe(page, 40, 300);
    await page.waitForTimeout(500);
    bad.push(...await audit(page, `${h || 'чародей'} · левая шторка`));
  }
  assert.deepEqual([...new Set(bad)], []);
  assert.deepEqual(errors, []);
  await ctx.close();
});
