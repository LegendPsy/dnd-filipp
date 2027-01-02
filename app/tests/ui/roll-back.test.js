// «Назад» в окне бросков (Алексей 2026-12-20): «Если тебе уже выпало 7, ты нажимаешь назад… "Ой, я забыл сделать
// преимуществом". И ты снова кидаешь кубик, но уже с преимуществом, то один из твоих кубиков будет 7». Назад — не
// переброс: лист возвращается к тому, что было до броска, а выпавшие кубики ложатся снова теми же числами.
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { join } from 'node:path';
import { startServer } from '../helpers/server.js';
import { launch, watchErrors, waitReady, OUT_DIR } from '../helpers/browser.js';
import { PHONES } from '../helpers/phones.js';
import { FIXTURE } from '../../stand/sheet/fixture.js';
import { throwDice, rollGone, idleRoll, inHand } from '../helpers/roll.js';

/** @type {Awaited<ReturnType<typeof startServer>>} */ let server;
/** @type {import('playwright').Browser} */ let browser;

before(async () => {
  server = await startServer();
  browser = await launch({ tray: true, hold: true });
});
after(async () => {
  await browser?.close();
  await server?.close();
});

/** @param {import('playwright').Page} page */
async function openSide(page) {
  await page.evaluate(() => {
    const t = /** @type {Element} */ (document.elementFromPoint(40, 400));
    const at = (/** @type {number} */ x) => new Touch({ identifier: 1, target: t, clientX: x, clientY: 400 });
    t.dispatchEvent(new TouchEvent('touchstart', { bubbles: true, touches: [at(40)], changedTouches: [at(40)] }));
    t.dispatchEvent(new TouchEvent('touchend', { bubbles: true, touches: [], changedTouches: [at(260)] }));
  });
  await page.locator('.side-layer.is-open').waitFor();
}


/** Числа к20 последнего броска в журнале героя. @param {import('playwright').Page} page */
const lastD20 = (page) => page.evaluate(() => {
  const log = /** @type {any} */ (window).APP_SHEET?.journal.hero.log || [];
  const e = log[log.length - 1];
  return { id: e?.id, n: log.length, dice: (e?.dice || []).filter((/** @type {any} */ d) => d.d === 20).map((/** @type {any} */ d) => d.v) };
});

for (const ph of [PHONES[0], PHONES[1]]) {
  test(`окно броска, «Назад» (${ph.name}): лист как до броска, с преимуществом один к20 тот же; переброс после — уже новый`, async () => {
    const ctx = await browser.newContext({ ...ph.options, hasTouch: true });
    const page = await ctx.newPage();
    const errors = watchErrors(page);
    await page.goto(server.appUrl + 'stand/sheet/?tab=talk&roll=self');
    await waitReady(page);
    const n0 = await page.evaluate(() => (/** @type {any} */ (window).APP_SHEET?.journal.hero.log || []).length);
    await openSide(page);
    const key = await page.locator('.side-r[data-k*="athletics"], .side-r[data-k*="skill"]').first().getAttribute('data-k');
    const row = page.locator(`.side-r[data-k="${key}"]`);
    // до броска отменять нечего: там крестик
    await row.click();
    await page.locator('.r2-layer.is-open').waitFor();
    await idleRoll(page);
    assert.ok(await page.locator('.r2-back').count() === 0, 'до броска «Отменить» не видно');
    await throwDice(page);
    const first = await lastD20(page);
    assert.equal(first.dice.length, 1, JSON.stringify(first));
    const back = page.locator('.r2-back');
    assert.ok(await back.isVisible(), '«Отменить» рядом с «Готово»');
    // кнопки одной высоты, внутри экрана, не наезжают
    const boxes = await page.evaluate(() => [...document.querySelectorAll('.r2-foot .r2-btn')].map((b) => {
      const r = b.getBoundingClientRect();
      return { l: r.left, r: r.right, h: r.height, w: b.scrollWidth <= b.clientWidth + 1 };
    }));
    assert.equal(boxes.length, 2, JSON.stringify(boxes));
    assert.ok(boxes[0].r <= boxes[1].l, 'не наезжают');
    assert.ok(boxes.every((b) => b.h >= 44 && b.w && b.l >= 0 && b.r <= (ph.options.viewport?.width ?? 0)), JSON.stringify(boxes));
    await page.screenshot({ path: join(OUT_DIR, `roll-back-1-${ph.name}.png`) });
    await back.click();
    await rollGone(page);
    // броска не было: журнал как до нажатия
    assert.equal((await lastD20(page)).n, n0, 'бросок ушёл из журнала');
    // «Ой, забыл преимущество»: включить и бросить снова
    if (!(await page.locator('.side-layer.is-open').count())) await openSide(page);
    await page.locator('.s2-top .mode-sw-b', { hasText: 'Преимущество' }).click();
    await page.locator(`.side-r[data-k="${key}"]`).click();
    await page.locator('.r2-layer.is-open').waitFor();
    await inHand(page, 2);
    assert.match(await page.locator('.r2-ui').innerText(), /те же/, 'сказано, что кубики те же');
    await throwDice(page);
    const second = await lastD20(page);
    assert.equal(second.dice.length, 2, JSON.stringify(second));
    assert.equal(second.dice[0], first.dice[0], `первый к20 тот же: ${first.dice} → ${second.dice}`);
    await page.screenshot({ path: join(OUT_DIR, `roll-back-2-${ph.name}.png`) });
    // закрыли — бросок окончательный
    await page.locator('.r2-done').click();
    await rollGone(page);
    assert.deepEqual(errors, []);
    await ctx.close();
  });
}

test('отменённое число ждёт только в своём ходу: в следующем к20 новый; окно волны называет число этого стола', async () => {
  const ctx = await browser.newContext({ ...PHONES[0].options, hasTouch: true });
  await ctx.addInitScript((h) => {
    /** @type {any} */ (globalThis).APP_STAND_HERO = h;
    const real = crypto.getRandomValues.bind(crypto);
    crypto.getRandomValues = (/** @type {any} */ a) => {
      if (!(a instanceof Uint32Array) || a.length !== 1) return real(a);
      a[0] = (/** @type {any} */ (window).FEED ?? 4) - 1;
      return a;
    };
  }, structuredClone(FIXTURE.hero));
  const page = await ctx.newPage();
  const errors = watchErrors(page);
  await page.goto(server.appUrl + 'stand/sheet/?tab=char&roll=self');
  await waitReady(page);
  const play = (/** @type {any[]} */ ...l) => page.evaluate((l) => l.forEach((c) => { const r = /** @type {any} */ (window).APP_SHEET.ctx.play(c); if (r.no) throw new Error(r.no.n); }), l);
  /** К20 на волну из «Запасов»: выпавшее число и крупная строка окна. @param {number} v что дал бы новый кубик */
  const wave = async (v) => {
    await page.evaluate((x) => { /** @type {any} */ (window).FEED = x; }, v);
    await page.click('.foot-stocks');
    await page.click('.drawer-layer .p2-st[data-res="own-surge"]');
    await page.locator('.drawer .r3-go').click();
    await page.locator('.r2-layer.is-open').waitFor();
    await throwDice(page);
    const r = { v: (await lastD20(page)).dice[0], say: await page.locator('.r2-mean').last().innerText() };
    await page.locator('.r2-undo').click();
    await rollGone(page);
    await page.evaluate(() => /** @type {any} */ (window).APP_SHEET.ctx.drawer.hide());
    return r;
  };
  await play({ t: 'fight.start' }, { t: 'turn.start' });
  assert.deepEqual(await wave(7), { v: 7, say: 'Волны нет: она только на единице' });
  assert.equal((await wave(12)).v, 7, 'тот же ход: отмена не даёт перебросить');
  await play({ t: 'turn.end' }, { t: 'turn.start' });
  assert.equal((await wave(12)).v, 12, 'новый ход: кубик новый');
  assert.deepEqual(errors, []);
  await ctx.close();
});
