// Углы портрета в шапке героя (Алексей 2026-12-14): шестерёнка «Настройки» слева сверху, «?» справа сверху, отмена слева
// снизу, щит класса доспеха справа снизу и на треть меньше прежнего. В облике зверя свой портрет не на углу, а маленьким
// медальоном у своих хитов. Шестерёнка открывает шторку «Настройки» с кнопкой «Выйти в начальное меню».
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { join } from 'node:path';
import { startServer } from '../helpers/server.js';
import { launch, watchErrors, waitReady, OUT_DIR, beShape } from '../helpers/browser.js';

/** @type {Awaited<ReturnType<typeof startServer>>} */ let server;
/** @type {import('playwright').Browser} */ let browser;

before(async () => {
  server = await startServer();
  browser = await launch();
});
after(async () => {
  await browser?.close();
  await server?.close();
});

/** @param {import('playwright').Page} page @param {string} sel */
const box = async (page, sel) => /** @type {{x:number,y:number,width:number,height:number}} */ (await page.locator(sel).first().boundingBox());

/** Углы на своих местах и ничего не наезжает друг на друга. @param {import('playwright').Page} page @param {string} at */
async function corners(page, at) {
  const pic = await box(page, '.hero-top .ch-pic');
  const gear = await box(page, '.hero-top .ft-gear');
  const help = await box(page, '.hero-top .ft-help');
  const undo = await box(page, '.hero-top .ft-undo');
  const ac = await box(page, '.hero-top .vit-ac');
  const mid = (/** @type {any} */ b) => ({ x: b.x + b.width / 2, y: b.y + b.height / 2 });
  const p = mid(pic);
  assert.ok(mid(gear).x < p.x && mid(gear).y < p.y, `${at}: шестерёнка слева сверху`);
  assert.ok(mid(help).x > p.x && mid(help).y < p.y, `${at}: «?» справа сверху`);
  assert.ok(mid(undo).x < p.x && mid(undo).y > p.y, `${at}: отмена слева снизу`);
  assert.ok(mid(ac).x > p.x && mid(ac).y > p.y, `${at}: щит справа снизу`);
  const all = { gear, help, undo, ac };
  const names = Object.keys(all);
  for (let i = 0; i < names.length; i++) for (let k = i + 1; k < names.length; k++) {
    const a = /** @type {any} */ (all)[names[i]], b = /** @type {any} */ (all)[names[k]];
    const hit = a.x < b.x + b.width && b.x < a.x + a.width && a.y < b.y + b.height && b.y < a.y + a.height;
    assert.ok(!hit, `${at}: ${names[i]} и ${names[k]} наезжают друг на друга`);
  }
  // щит на треть меньше прежнего (было 40–48 точек в ширину) и держит пропорцию щита, не капсула (айфон 2026-12-14)
  assert.ok(ac.width <= 34, `${at}: ширина щита ${ac.width}`);
  assert.ok(ac.height <= ac.width * 1.3, `${at}: щит вытянут ${ac.width}×${ac.height}`);
  // кнопки углов не уходят за экран
  for (const [n, b] of Object.entries(all)) assert.ok(b.x >= 0 && b.y >= 0, `${at}: ${n} за краем экрана`);
}

test('углы портрета: шестерёнка, «?», отмена, щит; настройки; облик зверя', async () => {
  for (const vp of [{ width: 390, height: 844 }, { width: 360, height: 640 }]) {
    const page = await (await browser.newContext({ viewport: vp, hasTouch: true })).newPage();
    const errors = watchErrors(page);
    await page.goto(server.appUrl + 'stand/sheet/?hero=druid&tab=char');
    await waitReady(page);
    await corners(page, `${vp.width}: Персонаж`);
    assert.equal(await page.locator('.hero-top .ft-me').count(), 0, 'без облика медальона нет');

    // шестерёнка → «Настройки» с одной кнопкой
    await page.click('.hero-top .ft-gear');
    await page.locator('.drawer-title', { hasText: 'Настройки' }).waitFor();
    assert.equal((await page.locator('.set-home').textContent())?.trim(), 'Выйти в начальное меню');
    await page.waitForTimeout(400);
    await page.screenshot({ path: join(OUT_DIR, `corners-settings-${vp.width}.png`) });
    await page.click('.drawer-close');
    await page.waitForTimeout(300);

    // облик зверя: свой портрет медальоном у своих хитов, не на углу
    await page.click('.tabbar .tab[data-tab="fight"]');
    await page.waitForTimeout(150);
    await beShape(page, 'black-bear', { find: 'медведь' });
    await page.waitForTimeout(400);
    await corners(page, `${vp.width}: облик зверя`);
    assert.equal(await page.locator('.hero-top .ch-pic .ft-me').count(), 0, 'медальон не на портрете');
    assert.equal(await page.locator('.hero-top .hp-hint .ft-me').count(), 1, 'медальон у своих хитов');
    // знак «Снять облик» под сердцем: сам крупнее пальца, ни на сердце, ни на строку героя не наезжает
    const off = await page.locator('.hero-top .fm-off').boundingBox(), own = await page.locator('.hero-top .hp-hint').evaluate((e) => { const r = document.createRange(); r.selectNodeContents(e); return r.getBoundingClientRect().toJSON(); });
    assert.ok(off && off.width >= 44 && off.height >= 44, 'знак нажимается');
    assert.ok(own.bottom <= off.y + 1 || own.right <= off.x + 1, `знак не на строке своих хитов: ${own.right} и ${off.x}`);
    assert.match(await page.locator('.hero-top .hp-hint').textContent() || '', /свои 38 \/ 38/);
    await page.locator('.hero-top').screenshot({ path: join(OUT_DIR, `corners-form-${vp.width}.png`) });
    assert.deepEqual(errors, []);
    await page.close();
  }
});

test('волшебник 20 уровня на ширине айфона: шапка и 20 костей хитов внутри плиток', async () => {
  for (const vp of [{ width: 428, height: 926 }, { width: 375, height: 667 }]) {
    const page = await (await browser.newContext({ viewport: vp, hasTouch: true })).newPage();
    const errors = watchErrors(page);
    await page.goto(server.appUrl + 'stand/sheet/?hero=wiz20&tab=char');
    await waitReady(page);
    await corners(page, `${vp.width}: волшебник 20`);
    await page.locator('.foot-stocks').click();
    await page.locator('.drawer-layer .p2-st').first().waitFor();
    const over = await page.evaluate(() => [...document.querySelectorAll('.drawer-layer .p2-st')].map((b) => {
      const r = b.getBoundingClientRect();
      return [...b.querySelectorAll('.pip')].filter((p) => p.getBoundingClientRect().right > r.right + .5).length;
    }).reduce((a, x) => a + x, 0));
    assert.equal(over, 0, `${vp.width}: знаки запаса вылезли за плитку`);
    await page.screenshot({ path: join(OUT_DIR, `corners-wiz20-${vp.width}.png`) });
    assert.deepEqual(errors, []);
    await page.close();
  }
});

test('длинное имя: не мельче 11 точек, в две строки, шапка той же высоты (ПГ-14)', async () => {
  for (const vp of [{ width: 390, height: 844 }, { width: 320, height: 568 }, { width: 1440, height: 900 }]) {
    /** @type {number[]} */
    const tops = [];
    for (const name of ['Мирра', 'Александр-Максимилиан Громовержец Третий', 'Достопочтенныйгромовержецоченьдлинноеимя']) {
      const page = await (await browser.newContext({ viewport: vp, reducedMotion: 'reduce' })).newPage();
      const errors = watchErrors(page);
      await page.goto(server.appUrl + 'stand/sheet/?hero=druid&tab=char');
      await waitReady(page);
      await page.evaluate((n) => { const { ctx } = /** @type {any} */ (globalThis).APP_SHEET; ctx.hero.who.name = n; ctx.redraw(); }, name);
      await page.waitForFunction((n) => document.querySelector('.hero-top .ch-name')?.textContent === n, name);
      await page.waitForTimeout(300);
      const at = `${vp.width}, ${name}`;
      const px = await page.locator('.hero-top .ch-name').evaluate((e) => parseFloat(getComputedStyle(e).fontSize));
      assert.ok(px >= 10.99, `${at}: ${px} точек`);
      const n = await box(page, '.hero-top .ch-name'), heart = await box(page, '.hero-top .hp-seal'), bar = await box(page, '.hero-top .hp-bar');
      assert.ok(n.x + n.width <= heart.x + 1, `${at}: имя под сердцем`);
      assert.ok(n.y >= 0 && n.y + n.height <= bar.y + 1, `${at}: имя на полосе хитов`);
      tops.push((await box(page, '.hero-top')).height);
      assert.deepEqual(errors, []);
      await page.context().close();
    }
    assert.equal(new Set(tops).size, 1, `${vp.width}: высота шапки ${tops}`);
  }
});
