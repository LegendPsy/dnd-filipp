// «УДВОЕННОЕ ЗАКЛИНАНИЕ» НА ЭКРАНЕ (Алексей 2026-12-27: «кидал цветной шарик удвоенным, но мне не предложило выстрел
// второй»). Включили на карточке — кнопка сразу говорит «по цели 1», после первой цели предлагается вторая, у каждой свой
// урон; вид урона выбирают один раз. Промах, который можно перебросить («Ищущее заклинание»), сначала предлагает переброс.
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { startServer } from '../helpers/server.js';
import { launch, watchErrors, waitReady } from '../helpers/browser.js';
import { PHONES } from '../helpers/phones.js';
import { SORC5 } from '../../samples/sorc5.js';

/** @type {Awaited<ReturnType<typeof startServer>>} */ let server;
/** @type {import('playwright').Browser} */ let browser;
before(async () => { server = await startServer(); browser = await launch({ tray: true, leave: true }); });
after(async () => { await browser?.close(); await server?.close(); });

const SE = PHONES.find((p) => p.file === 'iphone-se') ?? PHONES[0];
/** @param {string[]} metamagic */
const heroOf = (metamagic) => {
  const h = structuredClone(SORC5);
  for (const lv of /** @type {any[]} */ (h.build.lv)) {
    if (lv.picks?.metamagic) lv.picks.metamagic = metamagic;
    if (lv.picks?.['sorcerer-spells']?.[0] === 'magic-missile') lv.picks['sorcerer-spells'] = ['chromatic-orb'];
  }
  return h;
};

/** @param {string[]} metamagic */
async function open(metamagic) {
  const ctx = await browser.newContext({ ...SE.options, hasTouch: true });
  await ctx.addInitScript((h) => {
    /** @type {any} */ (globalThis).APP_STAND_HERO = h;
    let k = 0;
    const real = crypto.getRandomValues.bind(crypto);
    crypto.getRandomValues = (/** @type {any} */ a) => {
      if (!(a instanceof Uint32Array) || a.length !== 1) return real(a);
      a[0] = 10 + (k++ % 7);
      return a;
    };
  }, heroOf(metamagic));
  const page = await ctx.newPage();
  page.setDefaultTimeout(12000);
  const errors = watchErrors(page);
  await page.goto(`${server.appUrl}stand/sheet/?tab=fight&roll=auto`);
  await waitReady(page);
  const rolls = async (/** @type {() => Promise<any>} */ act) => {
    const n = await page.evaluate(() => /** @type {any} */ (window).APP_ROLL2_LANDS || 0);
    await act();
    await page.waitForFunction((was) => { const w = /** @type {any} */ (window); return (w.APP_ROLL2_LANDS || 0) > was && !w.APP_TRAY?.busy && !!document.querySelector('.r2-res.is-shown'); }, n, { timeout: 20000 });
  };
  const foot = (/** @type {string} */ t) => page.locator('.r2-foot .r2-btn', { hasText: t }).first();
  const log = (/** @type {string} */ kind) => page.evaluate((k) => /** @type {any} */ (window).APP_SHEET.journal.hero.log.filter((/** @type {any} */ e) => e.kind === k), kind);
  const points = () => page.evaluate(() => /** @type {any} */ (window).APP_SHEET.journal.hero.state.res?.['sorcery-points'] ?? 0);
  const shot = async (/** @type {string} */ n) => { if (process.env.SHOTS) await page.screenshot({ path: `${process.env.SHOTS}/${n}.png` }); };
  return { ctx, page, errors, rolls, foot, log, points, shot };
}

test('Цветной шарик удвоенным: вторая цель предлагается сама, урон у каждой свой', async () => {
  const { ctx, page, errors, rolls, foot, log, points, shot } = await open(['twinned', 'empowered']);
  await page.locator('.ft-fields .ft-card[data-atk="chromatic-orb"]').click();
  // алмаза в сумке нет: сначала «Чем наложить» с метамагией, потом вопрос про компонент
  await page.locator('.drawer .use-btn:visible').first().click();
  await page.locator('.app-notice.is-on [data-with="twinned"]').click();
  await page.locator('.app-notice.is-on button', { hasText: /^I круг/ }).first().click();
  // «Бросить» в окне нажимает помощник launch
  await rolls(() => page.getByRole('button', { name: /Мастер разрешил/ }).click());
  await shot('2-первая-легла');
  await foot('Попал').click();
  // вид урона спрашивают один раз
  await shot('3-вид-урона');
  await rolls(() => page.locator('.is-dmg[data-id="fire"]').last().click());
  await shot('4-урон-1');
  await rolls(() => foot('по цели 2').click());
  await shot('5-вторая-легла');
  await rolls(() => foot('Попал').click());
  await shot('6-итог');
  assert.match(await page.locator('.r2-dock .ray-sum').innerText(), /Цель 1[\s\S]*Цель 2/);
  assert.doesNotMatch(await page.locator('.r2-dock').innerText(), /луч/i);
  const dmg = await log('dmg');
  assert.equal((await log('attack')).length, 2);
  assert.equal(dmg.length, 2);
  assert.deepEqual(dmg.map((/** @type {any} */ e) => e.tags[0]), ['fire', 'fire']);
  assert.equal(await points(), 1);
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('две цели вместе: «Оба вместе» с карточки', async () => {
  const { ctx, page, errors, rolls, foot, log, shot } = await open(['twinned', 'empowered']);
  await page.locator('.ft-fields .ft-card[data-atk="fire-bolt"]').click();
  await page.locator('.drawer [data-with="twinned"]').click();
  await rolls(() => page.locator('.drawer .r3-all').click());
  await shot('7-вместе');
  assert.equal((await log('attack')).length, 2);
  await page.waitForTimeout(300);
  await page.locator('.r2-dock button', { hasText: 'Попали все' }).click();
  await rolls(() => foot('Бросить урон обеим целям').click());
  assert.equal((await log('dmg')).length, 2);
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('промах по первой цели: сначала «Ищущее заклинание», потом вторая цель', async () => {
  const { ctx, page, errors, rolls, foot, log, points, shot } = await open(['twinned', 'seeking']);
  await page.locator('.ft-fields .ft-card[data-atk="fire-bolt"]').click();
  const go = page.locator('.drawer .r3-row .use-btn');
  assert.doesNotMatch(await go.innerText(), /цели/);
  await page.locator('.drawer [data-with="twinned"]').click();
  await page.waitForFunction(() => /по цели 1/.test(document.querySelector('.drawer .r3-row .use-btn')?.textContent || ''));
  await rolls(() => go.click());
  await foot('Мимо').click();
  await page.locator('.r2-zone', { hasText: 'Ищущее' }).waitFor();
  await shot('8-промах');
  assert.match(await page.locator('.r2-foot').innerText(), /Дальше цель 2/);
  await page.locator('.r2-zone .tb-item', { hasText: 'Ищущее' }).click();
  await rolls(() => page.locator('.r2-zone .tb-apply').click());
  await shot('9-переброс');
  await rolls(() => foot('Мимо').click());
  await foot('Мимо').click();
  await page.locator('.r2-zone', { hasText: 'Ищущее' }).waitFor();
  await foot('Оставить мимо').click();
  await page.locator('.r2-dock', { hasText: 'Мимо обеих целей' }).waitFor();
  assert.equal((await log('attack')).length, 2);
  assert.equal(await points(), 3, 'единица за удвоение и две за переброс');
  assert.deepEqual(errors, []);
  await ctx.close();
});
