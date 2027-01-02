// «Меня ранили»: Парирование и похожие реакции отмечают вместе с уроном, кость вычитается сама (Алексей 2026-12-24).
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { join } from 'node:path';
import { startServer } from '../helpers/server.js';
import { launch, watchErrors, OUT_DIR, closedItself } from '../helpers/browser.js';
import { throwDice } from '../helpers/roll.js';
import { PHONES } from '../helpers/phones.js';

/** @type {Awaited<ReturnType<typeof startServer>>} */ let server;
/** @type {import('playwright').Browser} */ let browser;

before(async () => {
  server = await startServer();
  browser = await launch({ tray: true, leave: true });
});
after(async () => {
  await browser?.close();
  await server?.close();
});

const hero = (/** @type {string} */ cls, /** @type {string} */ sub, /** @type {number} */ L, /** @type {Record<number, any>} */ picks = {}) => ({
  fmt: 1, id: 'stand-less', edition: '2014', books: 'all', who: { name: 'Вэл' },
  build: {
    gen: 'array', base: { str: 13, dex: 15, con: 14, int: 12, wis: 10, cha: 8 }, race: 'human', bg: 'acolyte', picks: {},
    lv: Array.from({ length: L }, (_, i) => ({ cls, hp: i ? 'avg' : 'max', ...(i === 2 ? { sub } : {}), picks: picks[i + 1] || {} })),
  },
  state: { hp: { cur: 24, temp: 0 } }, bag: { items: [{ uid: 's1', id: 'rapier', eq: 'main' }] },
});

/** @param {any} h */
async function open(h) {
  const ctx = await browser.newContext({ ...PHONES[1].options, hasTouch: true });
  await ctx.addInitScript((x) => { /** @type {any} */ (window).APP_STAND_HERO = x; }, h);
  const page = await ctx.newPage();
  const errors = watchErrors(page);
  await page.goto(server.appUrl + 'stand/sheet/?tab=fight&roll=self');
  await page.waitForSelector('html[data-ready="1"]', { state: 'attached' });
  await page.evaluate(() => document.fonts.ready);
  await page.locator('.vit-hp').click();
  await page.waitForSelector('.drawer-layer.is-open');
  await page.waitForTimeout(400);
  return { ctx, page, errors };
}
const st = (/** @type {import('playwright').Page} */ page) => page.evaluate(() => {
  const j = /** @type {any} */ (window).APP_SHEET.journal;
  return { hp: j.hero.state.hp.cur, res: j.hero.state.res || {}, last: (j.hero.log || []).at(-1) };
});

test('Парирование: отметил, записал урон, кость брошена и вычтена, хиты верные', async () => {
  const { ctx, page, errors } = await open(hero('fighter', 'battle-master', 3, { 3: { maneuvers: ['parry', 'riposte', 'trip-attack'], 'student-of-war': 'smiths-tools' } }));
  const chip = page.locator('.drawer [data-modes="dodge"] .mode-sw-b[data-act="man-parry"]');
  assert.equal(await chip.count(), 1);
  assert.match(await chip.innerText(), /Парирование: урон меньше на 1к8 \+ 3, тратит реакцию/);
  assert.match(await page.locator('.drawer .ft-dodge-if').innerText(), /рукопашная атака/);
  assert.equal(await page.locator('.drawer .ft-before [data-can="man-parry"]').count(), 0, 'второй кнопки того же нет');
  await page.locator('.drawer .hp-pane input').first().fill('15');
  await chip.click();
  assert.ok(await chip.evaluate((e) => e.classList.contains('is-on')));
  await page.screenshot({ path: join(OUT_DIR, 'less-1.png') });
  await page.locator('.drawer .hp-pane .go').click();
  await throwDice(page);
  await page.waitForTimeout(500);
  await page.screenshot({ path: join(OUT_DIR, 'less-2.png') });
  const s = await st(page);
  assert.equal(s.last.of, 'man-parry');
  assert.equal(s.hp, 24 - Math.max(0, 15 - s.last.total));
  assert.equal(s.res['superiority-dice'], 1);
  assert.match(await page.locator('body').innerText(), new RegExp(`Урон меньше на ${s.last.total}: получено ${15 - s.last.total}`));
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('Медленное падение: без кубика, число вычтено, окно ушло само', async () => {
  const { ctx, page, errors } = await open(hero('monk', 'way-of-the-open-hand', 5));
  assert.equal(await page.locator('.drawer [data-modes="dodge"] .mode-sw-b').count(), 2, 'Отражение снарядов и Медленное падение');
  await page.locator('.drawer .hp-pane input').first().fill('28');
  await page.locator('.drawer [data-modes="dodge"] .mode-sw-b[data-act="slow-fall"]').click();
  await page.locator('.drawer .hp-pane .go').click();
  await closedItself(page);
  assert.equal((await st(page)).hp, 21);
  assert.deepEqual(errors, []);
  await ctx.close();
});

// Учебная тревога 2027-01-02: ответ «удался / провален» мог не дойти до счёта, и ни одна проверка этого не замечала
test('Увёртливость: ответ про спасбросок доходит до счёта, удался — урона нет, провален — половина', async () => {
  for (const [v, lost] of /** @type {[string, number][]} */ ([['ok', 0], ['fail', 7]])) {
    const { ctx, page, errors } = await open(hero('rogue', 'swashbuckler', 7));
    await page.locator('.drawer .hp-pane input').first().fill('15');
    await page.locator('.drawer [data-modes="half"] .mode-sw-b').click();
    await page.locator(`.drawer [data-modes="dex"] .mode-sw-b[data-mode="${v}"]`).click();
    await page.locator('.drawer .hp-pane .go').click();
    await closedItself(page);
    assert.equal((await st(page)).hp, 24 - lost, `спасбросок: ${v}`);
    assert.deepEqual(errors, []);
    await ctx.close();
  }
});
