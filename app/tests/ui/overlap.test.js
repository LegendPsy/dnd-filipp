// Блоки окна не наезжают друг на друга (Алексей 2026-12-19, снимок: «Текст смотри глючит»).
// Свиток 6 круга у волшебника 20 ур.: список заклинаний с потолком высоты не прокручивался, 35 строк легли поверх
// «Цены и продажи». Общий сканер наезда живёт в tests/helpers/sweep.js (вид overlap) и работает во всех обходах
// (sweep, sweep-screens, sweep-drawers); здесь окно свитка, до которого обход нажатиями не доходит.
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { startServer } from '../helpers/server.js';
import { launch, watchErrors, waitReady } from '../helpers/browser.js';
import { PHONES } from '../helpers/phones.js';
import { scanLook } from '../helpers/sweep.js';

/** @type {Awaited<ReturnType<typeof startServer>>} */ let server;
/** @type {import('playwright').Browser} */ let browser;
before(async () => { server = await startServer(); browser = await launch(); });
after(async () => { await browser?.close(); await server?.close(); });

const phone = PHONES[0];
test(`окно свитка без записи: длинный список заклинаний прокручивается и ни на что не ложится — ${phone.name}`, async () => {
  const ctx = await browser.newContext(phone.options);
  const page = await ctx.newPage();
  const errors = watchErrors(page);
  await page.goto(server.appUrl + 'stand/sheet/?tab=bag&hero=wiz20');
  assert.equal(await waitReady(page), '1');
  await page.click('.b2-add');
  await page.fill('.bg-find', 'свиток заклинания (6 круг)');
  await page.click('.bg-pick-r[data-id="spell-scroll-6th-level"]');
  await page.click('.drawer .go.go-soft');
  await page.waitForFunction(() => /в сумке/.test(document.querySelector('.bg-out')?.textContent || ''));
  await page.click('.drawer-close');
  await page.waitForSelector('.drawer-layer[hidden]', { state: 'attached' });
  await page.locator('.b2-it', { hasText: 'Свиток заклинания' }).first().click();
  const list = page.locator('.bg-pick-short');
  await list.scrollIntoViewIfNeeded();
  const m = await list.evaluate((e) => ({ rows: e.children.length, sh: e.scrollHeight, ch: e.clientHeight }));
  assert.ok(m.rows > 10 && m.sh > m.ch, `список длиннее окна (${m.rows} строк, ${m.sh} в ${m.ch})`);
  const bad = (await page.evaluate(scanLook)).filter((x) => x.kind === 'overlap');
  assert.deepEqual(bad, [], 'блоки окна свитка наехали друг на друга');
  // последнюю строку можно достать прокруткой самого списка
  await list.evaluate((e) => { e.scrollTop = e.scrollHeight; });
  const last = await list.evaluate((e) => { const r = /** @type {Element} */ (e.lastElementChild).getBoundingClientRect(), b = e.getBoundingClientRect(); return r.bottom <= b.bottom + 1; });
  assert.ok(last, 'последняя строка списка видна после прокрутки');
  assert.deepEqual(errors, []);
  await ctx.close();
});
