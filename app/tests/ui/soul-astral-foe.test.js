// Окна безделушек души, астрального тела, избранных врагов и земель (показ одобрен Алексеем 2026-12-24):
//  — к делу с безделушкой ведут два пути, от дела и от души; отметка ничего не тратит, тратит одна кнопка внизу;
//  — руки и лик призываются вместе, под призванной частью стоит то, что она умеет;
//  — «Враги и земли» стоят плиткой на полке запасов «Персонажа», отмеченное показывает «было и стало»;
//  — бросок из окна летит в окно броска, вопли в сумму удара не идут; страница не шире самого узкого телефона.
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { startServer } from '../helpers/server.js';
import { launch, watchErrors, waitReady } from '../helpers/browser.js';
import { PHONES } from '../helpers/phones.js';
import { phantomHero, astralHero, foeHero } from '../helpers/feature-heroes.js';

/** @type {Awaited<ReturnType<typeof startServer>>} */ let server;
/** @type {import('playwright').Browser} */ let browser;
before(async () => { server = await startServer(); browser = await launch({ tray: true }); });
after(async () => { await browser?.close(); await server?.close(); });

/** @param {any} hero @param {string} [tab] */
async function open(hero, tab = 'fight') {
  const ctx = await browser.newContext({ ...PHONES[0].options, viewport: { width: 320, height: 640 }, reducedMotion: 'reduce' });
  await ctx.addInitScript((h) => {
    /** @type {any} */ (globalThis).APP_STAND_HERO = h;
    // к20 без 1 и 20: иначе удар решается сам и «Попал» не спрашивают
    let k = 0;
    const real = crypto.getRandomValues.bind(crypto);
    crypto.getRandomValues = (/** @type {any} */ a) => {
      if (!(a instanceof Uint32Array) || a.length !== 1) return real(a);
      a[0] = 10 + (k++ % 7);
      return a;
    };
  }, hero);
  const page = await ctx.newPage();
  page.setDefaultTimeout(15000);
  const errors = watchErrors(page);
  await page.goto(`${server.appUrl}stand/sheet/?tab=${tab}&roll=auto`);
  await waitReady(page);
  const vis = (/** @type {string} */ s) => page.locator(s).filter({ visible: true }).last();
  const tap = async (/** @type {string} */ s) => { await vis(s).tap(); await page.waitForTimeout(350); };
  /** Нажать и дождаться, пока кубики лягут. @param {string} s */
  const roll = async (s) => {
    const n = await page.evaluate(() => /** @type {any} */ (window).APP_ROLL2_LANDS || 0);
    await vis(s).tap();
    await page.waitForFunction((was) => {
      const w = /** @type {any} */ (window);
      return (w.APP_ROLL2_LANDS || 0) > was && !w.APP_TRAY?.busy && !!document.querySelector('.r2-res.is-shown');
    }, n, { timeout: 30000 });
    await page.waitForTimeout(300);
  };
  const state = () => page.evaluate(() => /** @type {any} */ (window).APP_SHEET.journal.hero.state);
  const narrow = async () => assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1
    && [...document.querySelectorAll('.drawer')].every((d) => d.scrollWidth <= d.clientWidth + 1)), 'окно не шире экрана');
  return { page, vis, tap, roll, state, narrow, done: async () => { assert.deepEqual(errors, []); await ctx.close(); } };
}

test('Безделушки: от дела к душе, забрать новую с именем', async () => {
  const s = await open(phantomHero());
  assert.equal(await s.page.locator('.ps-bar:visible').count(), 1);
  await s.tap('.ps-bar');
  await s.narrow();
  assert.equal(await s.page.locator('.so-grid .so-it:visible').count(), 3);
  await s.tap('.drawer .ft-card:has-text("Вопрос духу")');
  assert.ok(await s.vis('.use-btn').isDisabled(), 'сначала отметить душу');
  await s.tap('.so-it:has-text("Старый волк")');
  assert.equal((await s.state()).souls.length, 3, 'отметка ничего не тратит');
  await s.narrow();
  await s.tap('.use-btn');
  assert.deepEqual((await s.state()).souls, ['Капитан стражи', '']);
  await s.tap('.ps-bar');
  await s.tap('.use-btn:has-text("умер")');
  await s.vis('.so-inp').fill('Ведьма');
  await s.narrow();
  await s.tap('.use-btn');
  assert.deepEqual((await s.state()).souls, ['Капитан стражи', '', 'Ведьма']);
  await s.done();
});

test('Безделушки: от души к делу, вопли сразу бросают урон', async () => {
  const s = await open(phantomHero());
  await s.tap('.ps-bar');
  await s.tap('.so-it:has-text("Капитан стражи")');
  assert.ok(await s.vis('.use-btn').isDisabled());
  await s.tap('.so-it.is-deed:has-text("воплями")');
  await s.narrow();
  await s.roll('.use-btn');
  assert.deepEqual((await s.state()).souls, ['Старый волк', '']);
  await s.done();
});

test('Вопли в броске урона: спрашивают, какую душу разбить, и в сумму удара не идут', async () => {
  const s = await open(phantomHero());
  await s.tap('.ft-card:has-text("Рапира")');
  await s.roll('.drawer .use-btn');
  await s.roll('.r2-layer button:has-text("Попал")');
  await s.tap('.r2-layer .ft-card:has-text("Скрытая")');
  await s.roll('.tb-apply');
  const total = await s.vis('.r2-total').innerText();
  await s.tap('.r2-layer .ft-card:has-text("Вопли за")');
  assert.ok(await s.vis('.tb-apply').isDisabled(), 'сначала отметить душу');
  await s.tap('.r2-layer .so-it:has-text("Старый волк")');
  await s.roll('.tb-apply');
  assert.deepEqual((await s.state()).souls, ['Капитан стражи', '']);
  assert.equal(await s.vis('.r2-total').innerText(), total, 'урон другому врагу не прибавлен');
  assert.match(await s.vis('.r2-layer').innerText(), /Вопли: другому\s+врагу/i);
  await s.narrow();
  await s.done();
});

test('Астральное тело: руки и лик вместе, потом под каждой частью её дела, бросок отсюда же', async () => {
  const s = await open(astralHero());
  const ki = (/** @type {any} */ st) => st.res?.ki || 0, was = ki(await s.state());
  await s.tap('.ps-bar');
  await s.narrow();
  await s.roll('.use-btn:has-text("руки и лик")');
  const st = await s.state();
  assert.equal(ki(st), was + 2);
  assert.deepEqual(st.act.map((/** @type {any} */ a) => a.id), ['arms-of-the-astral-self', 'visage-of-the-astral-self']);
  await s.tap('.r2-foot button:has-text("Готово")');
  await s.page.waitForTimeout(600);
  assert.equal(await s.page.locator('.as-w:visible').count(), 0, 'окно закрылось вместе с броском');
  assert.equal(await s.page.locator('.ft-card:visible:has-text("Астральные руки")').count(), 1, 'удар зовётся по-новому');
  await s.tap('.ps-bar');
  await s.narrow();
  assert.equal(await s.page.locator('.as-do:visible').count(), 3);
  await s.tap('button:has-text("10 минут прошли")');
  assert.equal((await s.state()).act?.length || 0, 0);
  await s.done();
});

test('Враги и земли: плитка в «Запасах», «было и стало», бросок с двойным мастерством', async () => {
  const s = await open(foeHero(), 'char');
  await s.tap('.foot-stocks');
  await s.tap('.drawer-layer .p2-st[data-res="foes"]');
  await s.narrow();
  assert.equal(await s.page.locator('.fo-out .k-rolls:visible').count(), 0, 'без отметок бросков нет');
  await s.tap('.fo-it >> nth=0');
  await s.tap('.fo-it >> nth=-1');
  await s.narrow();
  assert.match(await s.vis('.fo-out').innerText(), /было \+\d+, преимущество/);
  await s.roll('.fo-out .k-rolls button:has-text("Выживание")');
  assert.equal(await s.page.evaluate(() => /** @type {any} */ (window).APP_SHEET.journal.hero.log.at(-1).adv), 1);
  await s.done();
});
