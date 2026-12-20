// «Чем наложить» на «Бое» берёт способы из общего списка ядра castWays (engine/core/gather.js; Алексей 2026-12-18:
// «Бой» не должен пропускать бесплатный раз или посох). Волшебник 20 уровня на стенде (?hero=wiz20):
//  — Огненный шар: бесплатный раз «Фирменное заклинание», ячейки по кругам и Посох силы плиткой «Вещью»;
//  — Туманный шаг: без ячейки (Мастерство заклинателя), бесплатный раз черты, ячейки;
//  — нажатие на Посох силы тратит 5 зарядов посоха, а не ячейку и не бесплатный раз.
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { join } from 'node:path';
import { startServer } from '../helpers/server.js';
import { launch, watchErrors, waitReady, OUT_DIR } from '../helpers/browser.js';
import { PHONES } from '../helpers/phones.js';

/** @type {Awaited<ReturnType<typeof startServer>>} */ let server;
/** @type {import('playwright').Browser} */ let browser;
before(async () => { server = await startServer(); browser = await launch(); });
after(async () => { await browser?.close(); await server?.close(); });

/** Свайп по экрану. @param {import('playwright').Page} page @param {number} from @param {number} to */
const swipe = (page, from, to) => page.evaluate(([a, b]) => {
  const t = /** @type {Element} */ (document.elementFromPoint(a, 400));
  const at = (/** @type {number} */ x) => new Touch({ identifier: 1, target: t, clientX: x, clientY: 400 });
  t.dispatchEvent(new TouchEvent('touchstart', { bubbles: true, touches: [at(a)], changedTouches: [at(a)] }));
  t.dispatchEvent(new TouchEvent('touchend', { bubbles: true, touches: [], changedTouches: [at(b)] }));
}, [from, to]);

/** Открыть шторку заклинания: карточкой на «Бое», а если её там нет — из правой шторки. @param {import('playwright').Page} page @param {string} id */
async function openSpell(page, id) {
  const card = page.locator(`.fight .ft-card[data-spell="${id}"]`).first();
  if (await card.count()) { await card.click(); return; }
  await swipe(page, 335, 115);
  await page.locator('.mg-layer.is-open').waitFor();
  await page.waitForTimeout(300);
  await page.evaluate((x) => /** @type {HTMLElement} */ (document.querySelector(`.mg-sp[data-spell="${x}"]`)).click(), id);
}

/** Подписи плиток «чем наложить» в верхней шторке. @param {import('playwright').Page} page */
const tiles = (page) => page.locator('.drawer .tk-cast .way-tile b').allTextContents();

test('волшебник 20: Огненный шар и Туманный шаг — все способы плитками, посох тратит свои заряды', async () => {
  const ph = PHONES[1];
  const ctx = await browser.newContext({ ...ph.options, hasTouch: true });
  const page = await ctx.newPage();
  const errors = watchErrors(page);
  await page.goto(server.appUrl + 'stand/sheet/?tab=fight&hero=wiz20');
  await waitReady(page);
  await page.waitForTimeout(300);

  await openSpell(page, 'fireball');
  await page.locator('.drawer .tk-cast .slot-pick').waitFor();
  const fb = await tiles(page);
  assert.ok(fb.some((t) => /^Своим запасом · Фирменное заклинание/.test(t)), fb.join(' | '));
  assert.ok(fb.includes('Посох силы'), fb.join(' | '));
  assert.ok(await page.locator('.drawer .tk-cast .slot-tile[data-lvl="3"]').count() === 1);
  await page.locator('.drawer .tk-cast').scrollIntoViewIfNeeded();
  await page.screenshot({ path: join(OUT_DIR, 'cast-ways-fireball.png') });
  await page.locator('.drawer .tk-cast .way-tile', { hasText: 'Посох силы' }).click();
  await page.waitForTimeout(300);
  // наложено посохом: в шторке итог, ошибок «что сделать» нет; заново открыть — у посоха 15 зарядов из 20
  assert.equal(await page.locator('.drawer .ft-lack').count(), 0);
  await page.keyboard.press('Escape');
  await page.waitForTimeout(300);
  await openSpell(page, 'fireball');
  await page.locator('.drawer .tk-cast .slot-pick').waitFor();
  const staff = String(await page.locator('.drawer .tk-cast .way-tile', { hasText: 'Посох силы' }).textContent());
  assert.match(staff, /Осталось 15 из 20/, staff);
  await page.keyboard.press('Escape');

  await page.goto(server.appUrl + 'stand/sheet/?tab=fight&hero=wiz20');
  await waitReady(page);
  await openSpell(page, 'misty-step');
  await page.locator('.drawer .tk-cast .slot-pick').waitFor();
  const ms = await tiles(page);
  assert.ok(ms.some((t) => /^Без ячейки · Мастерство заклинателя/.test(t)), ms.join(' | '));
  // Алексей 2026-12-19: слова «Бесплатно» нет, сказано точно, что не тратится ячейка заклинаний; круг без усиления
  const full = await page.locator('.drawer .tk-cast .way-tile').allTextContents();
  assert.ok(full.some((t) => /^Своим запасом · Затронутый феями.*Ячейка заклинаний не тратится, тратится раз в день от черты/.test(t)), full.join(' | '));
  assert.ok(full.some((t) => /только II кругом: усилить нельзя/.test(t)), full.join(' | '));
  assert.ok(!full.some((t) => /Бесплатно|своим кругом/.test(t)), full.join(' | '));
  await page.locator('.drawer .tk-cast').scrollIntoViewIfNeeded();
  await page.screenshot({ path: join(OUT_DIR, 'cast-ways-misty.png') });
  // «Затронутый феями» тоже нажимается
  assert.equal(await page.locator('.drawer .tk-cast .way-tile [data-desc]', { hasText: 'Затронутый феями' }).count(), 1);
  // нажатие на «Мастерство заклинателя» внутри плитки открывает описание умения, заклинание не накладывается
  const mastery = page.locator('.drawer .tk-cast .way-tile [data-desc]', { hasText: 'Мастерство заклинателя' });
  assert.equal(await mastery.count(), 1);
  await mastery.click();
  await page.waitForTimeout(400);
  const top = String(await page.locator('.drawer').last().textContent());
  assert.match(top, /Мастерство заклинателя/, top.slice(0, 300));
  assert.doesNotMatch(top, /У вашего героя: чем наложить/, top.slice(0, 300));
  await page.screenshot({ path: join(OUT_DIR, 'cast-ways-mastery-desc.png') });
  assert.deepEqual(errors, []);
  await ctx.close();
});
