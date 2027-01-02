// Компьютер: четыре окна одной ширины, у каждой вкладки два окна в середине (Алексей 2027-01-02).
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { startServer } from '../helpers/server.js';
import { launch } from '../helpers/browser.js';

/** @type {any} */ let server;
/** @type {any} */ let browser;
before(async () => { server = await startServer(); browser = await launch({ tray: true, hold: true }); });
after(async () => { await browser?.close(); await server?.close(); });

/** @param {string} q @param {number} [w] @param {number} [h] */
async function open(q, w = 1920, h = 950) {
  const ctx = await browser.newContext({ viewport: { width: w, height: h } }), page = await ctx.newPage();
  /** @type {string[]} */ const errors = [];
  page.on('pageerror', (/** @type {Error} */ e) => errors.push(e.message));
  page.setDefaultTimeout(6000);
  await page.goto(server.appUrl + 'stand/sheet/?' + q);
  await page.waitForSelector('html[data-ready="1"]');
  await page.waitForSelector('.w-right .ft-card');
  await page.waitForTimeout(300);
  return { ctx, page, errors };
}
/** Видимая рамка. @param {any} page @param {string} s */
const box = (page, s) => page.locator(s).filter({ visible: true }).first().boundingBox();

test('четыре окна одной ширины, второе окно есть у каждой вкладки', async () => {
  for (const [w, h] of [[1280, 720], [1920, 950]]) {
    const { ctx, page, errors } = await open('tab=fight&hero=druid', w, h);
    for (const [tab, second] of [['fight', '.op-b[data-open="stocks"]'], ['char', '.rl'], ['bag', '.b2-list'], ['summon', '.sm2-side [data-save]'], ['party', '.party-side .purse']]) {
      await page.click(`.tabbar .tab[data-tab="${tab}"]`);
      await page.waitForSelector(`.w-p2 ${second}`);
      const r = await page.evaluate(() => ['.side-layer.is-docked', '.sheet-pane:not(.w-p2)', '.w-p2', '.w-right'].map((s) => { const b = /** @type {Element} */ (document.querySelector(s)).getBoundingClientRect(); return [b.left, b.right]; }));
      const ws = r.map(([l, q]) => q - l);
      assert.ok(Math.max(...ws) - Math.min(...ws) <= 1, `${w} ${tab}: ширина окон ${ws}`);
      for (let i = 1; i < 4; i++) assert.ok(r[i][0] >= r[i - 1][1], `${w} ${tab}: окна не наезжают`);
      const out = await page.evaluate(() => [...document.querySelectorAll('.sheet-pane :is(.ft-card, .num-t, .foot-b, .cond-tile, .bar-p, .go)')].filter((n) => { const b = n.getBoundingClientRect(), p = /** @type {Element} */ (n.closest('.sheet-pane')).getBoundingClientRect(); return b.width && (b.left < p.left - 1 || b.right > p.right + 1); }).map((n) => n.textContent));
      assert.deepEqual(out, [], `${w} ${tab}: ничего не торчит за край окна`);
    }
    assert.deepEqual(errors, []);
    await ctx.close();
  }
});

test('«Бой»: открыт блок — его кнопки нет; не вошёл — кнопка на месте; окно не листается', async () => {
  for (const [w, h] of [[1280, 720], [1536, 864], [1920, 950]]) {
    const { ctx, page } = await open('tab=fight&hero=druid', w, h);
    const r = await page.evaluate(() => {
      const on = (/** @type {string} */ s) => [...document.querySelectorAll(s)].some((n) => n.getClientRects().length);
      const p = /** @type {HTMLElement} */ (document.querySelector('.w-p2'));
      return { pairs: [['stocks', '.foot-stocks'], ['basics', '.ft-basic'], ['conds', '.foot-cond']].map(([k, b]) => [k, on(`.op-b[data-open="${k}"]`), on(b)]), over: p.scrollHeight - p.clientHeight };
    });
    for (const [k, open1, key] of r.pairs) assert.notEqual(open1, key, `${w}×${h}: «${k}» либо открыто, либо за кнопкой`);
    assert.ok(r.pairs[0][1], `${w}×${h}: запасы открыты всегда`);
    assert.ok(r.over <= 1, `${w}×${h}: второе окно не листается`);
    await ctx.close();
  }
});

test('описание и бросок ложатся в соседнее окно, нажатая плитка на виду', async () => {
  const { ctx, page, errors } = await open('tab=fight');
  const left = await box(page, '.sheet-pane:not(.w-p2)'), right = await box(page, '.w-p2');
  const near = async (/** @type {string} */ tap, /** @type {any} */ to, /** @type {string} */ layer) => {
    await page.locator(tap).filter({ visible: true }).first().click();
    await page.waitForSelector(layer);
    await page.waitForTimeout(450);
    const b = await box(page, layer);
    assert.ok(b.x >= to.x - 1 && b.x + b.width <= to.x + to.width + 1, `${tap}: ${b.x} в окне ${to.x}`);
    await page.keyboard.press('Escape');
    await page.waitForTimeout(450);
  };
  await near('.ft-fields .ft-card', right, '.drawer.is-in');
  await near('.op-basics .ft-card', left, '.drawer.is-in');
  await near('.w-right .ft-card', right, '.drawer.is-in');
  await near('.side-layer .side-r', left, '.r2-layer.is-open');
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('состояние включается и снимается одним нажатием; при 0 хитов и в облике лист цел', async () => {
  const { ctx, page, errors } = await open('tab=fight&hero=druid');
  const t = page.locator('.op-conds [data-cond="poisoned"]');
  const has = () => page.evaluate(() => !!(/** @type {any} */ (window).APP_SHEET.journal.hero.state.cond || []).some((/** @type {any} */ c) => c.id === 'poisoned'));
  await t.click({ position: { x: 14, y: 12 } });
  await page.waitForSelector('.op-conds [data-cond="poisoned"].is-on');
  assert.equal(await has(), true);
  await page.waitForTimeout(1800);
  await t.click({ position: { x: 14, y: 12 } });
  await page.waitForSelector('.op-conds [data-cond="poisoned"]:not(.is-on)');
  assert.equal(await has(), false);
  await page.evaluate(() => { const c = /** @type {any} */ (window).APP_SHEET.ctx; c.play({ t: 'hp.damage', n: 38 }); c.redraw(); });
  await page.waitForTimeout(600);
  assert.ok(await page.locator('.op-b[data-open="stocks"]').isVisible());
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.waitForTimeout(600);
  const pane = await box(page, '.side-layer.is-docked'), hint = await box(page, '.hp-hint');
  assert.ok(hint.x + hint.width <= pane.x + pane.width, '0 хитов: подпись не выходит из своего окна');
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('существо: итог броска появляется, только когда кубик ушёл', async () => {
  const { ctx, page } = await open('tab=summon&hero=druid');
  await page.locator('.sm2-side [data-save="str"]').click();
  await page.waitForSelector('.r2-layer.is-open');
  await page.waitForTimeout(500);
  assert.equal(await page.locator('.sm2-side .sm-note').count(), 0, 'до броска числа нет');
  await ctx.close();
});

test('самый узкий экран: окно уже телефона, и узкие правила телефона работают: обмен единиц на ячейки входит целиком, имя нажимается', async () => {
  const { ctx, page, errors } = await open('tab=fight', 1280, 800);
  await page.locator('.ft-cls .ft-card', { hasText: 'Чародейство' }).click();
  await page.waitForSelector('.drawer.is-in .sb-rows');
  await page.waitForTimeout(500);
  const out = await page.evaluate(() => { const r = /** @type {Element} */ (document.querySelector('.drawer.is-in')).getBoundingClientRect(); return [...document.querySelectorAll('.drawer.is-in .sb :is(.sb-field, .sb-row, .sb-nest)')].filter((n) => n.getBoundingClientRect().right > r.right || !n.getBoundingClientRect().width).length; });
  assert.equal(out, 0, 'лунки внутри окна');
  await page.keyboard.press('Escape');
  await page.waitForTimeout(500);
  const hit = await page.evaluate(() => { const n = /** @type {Element} */ (document.querySelector('.ch-who')), r = n.getBoundingClientRect(); return n.contains(document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2)); });
  assert.ok(hit, 'середина имени нажимает имя, а не сердце');
  assert.deepEqual(errors, []);
  await ctx.close();
});
