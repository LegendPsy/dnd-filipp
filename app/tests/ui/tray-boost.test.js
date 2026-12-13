// Лоток бросков (Алексей 2026-12-13): снизу зона «что можно применить к этому броску», пока кубик в руке;
// применённое тратится один раз и бросок идёт с ним (два к20 при преимуществе); наклон телефона катает кубик,
// пока его не тронул палец; настройка «Катать кубик наклоном телефона» выключает это.
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { startServer } from '../helpers/server.js';
import { launch, watchErrors, waitReady } from '../helpers/browser.js';
import { PHONES } from '../helpers/phones.js';

/** @type {Awaited<ReturnType<typeof startServer>>} */ let server;
/** @type {import('playwright').Browser} */ let browser;
before(async () => {
  server = await startServer();
  browser = await launch({ tray: true });
});
after(async () => {
  await browser?.close();
  await server?.close();
});

/** @param {import('playwright').Page} page @param {string} skill */
async function rollFromSide(page, skill) {
  await page.evaluate(() => {
    const t = /** @type {Element} */ (document.elementFromPoint(40, 400));
    const at = (/** @type {number} */ x) => new Touch({ identifier: 1, target: t, clientX: x, clientY: 400 });
    t.dispatchEvent(new TouchEvent('touchstart', { bubbles: true, touches: [at(40)], changedTouches: [at(40)] }));
    t.dispatchEvent(new TouchEvent('touchend', { bubbles: true, touches: [], changedTouches: [at(260)] }));
  });
  await page.locator('.side-layer.is-open').waitFor();
  await page.locator(`.side-r[data-skill="${skill}"]`).click();
  await page.locator('.tray-layer.is-open').waitFor();
  await page.waitForFunction(() => /** @type {any} */ (window).APP_TRAY?.holding, null, { timeout: 8000 });
}
/** Наклон телефона: сначала ровно, потом на gamma градусов вправо. @param {import('playwright').Page} page @param {number} gamma */
async function tilt(page, gamma) {
  for (let k = 0; k < 30; k++) {
    await page.evaluate((c) => window.dispatchEvent(Object.assign(new Event('deviceorientation'), { beta: 0, gamma: c })), k ? gamma : 0);
    await page.waitForTimeout(25);
  }
}
const trayDice = (/** @type {import('playwright').Page} */ page) => page.evaluate(() => /** @type {any} */ (window).APP_TRAY.dice);

/** @param {any} ph */
async function open(ph) {
  const ctx = await browser.newContext({ ...ph.options, hasTouch: true });
  // датчик наклона «разрешён» (как после нажатия «Разрешить» на iPhone)
  await ctx.addInitScript(() => { if (window.DeviceOrientationEvent) /** @type {any} */ (DeviceOrientationEvent).requestPermission = async () => 'granted'; });
  const page = await ctx.newPage();
  const errors = watchErrors(page);
  await page.goto(server.appUrl + 'stand/sheet/?tab=talk');
  await waitReady(page);
  return { ctx, page, errors };
}

for (const ph of PHONES.filter((p) => /SE|Pixel/.test(p.name)).slice(0, 2)) {
  test(`лоток: ${ph.name} — зона под лотком, Поток хаоса применён до броска, наклон катает, палец выключает`, async () => {
    const { ctx, page, errors } = await open(ph);
    await rollFromSide(page, 'insight');
    // лоток короче, зона снизу; в ней Поток хаоса с тем, что он даст
    const cv = /** @type {any} */ (await page.locator('.tray-cv').boundingBox());
    const zone = /** @type {any} */ (await page.locator('.tray-zone').boundingBox());
    const vh = /** @type {any} */ (page.viewportSize()).height;
    assert.ok(zone.height >= vh * 0.2 && zone.height <= vh * 0.36, `зона ${zone.height} из ${vh}`);
    assert.ok(cv.y + cv.height <= zone.y + 1, 'лоток над зоной');
    const item = page.locator('.tb-item[data-key="act:tides-of-chaos"]');
    assert.match(await item.innerText(), /Поток хаоса[\s\S]*преимущество[\s\S]*тратит: 1 использование/);
    // нажатие — описание и «Применить»
    await item.click();
    assert.ok((await page.locator('.tb-desc-t').innerText()).length > 20, 'есть описание');
    assert.match(await page.locator('.tb-desc-c').innerText(), /Тратит: 1 использование\. Вернётся: продолжительный отдых/);
    await page.locator('.tb-apply').click();
    // горсть: два к20 (преимущество), использование потрачено
    await page.waitForFunction(() => /** @type {any} */ (window).APP_TRAY.dice.filter((/** @type {any} */ d) => d.state !== 'out').length === 2, null, { timeout: 5000 });
    assert.match(await page.locator('.tb-item.is-on').innerText(), /применено/);
    // наклон: кубики ложатся на дно и катятся
    await tilt(page, 40);
    await page.waitForFunction(() => /** @type {any} */ (window).APP_TRAY.leaning, null, { timeout: 3000 });
    const rolled = await trayDice(page);
    assert.ok(rolled.every((/** @type {any} */ d) => d.state === 'roll'), JSON.stringify(rolled));
    // палец коснулся — наклон больше не влияет, бросок нажатием
    const s0 = await page.evaluate(() => /** @type {any} */ (window).APP_TRAY.screenOf(0));
    await page.mouse.click(cv.x + s0[0], cv.y + s0[1]);
    assert.equal(await page.evaluate(() => /** @type {any} */ (window).APP_TRAY.leaning), false);
    await page.waitForFunction(() => /** @type {any} */ (window).APP_TRAY.dice.length && /** @type {any} */ (window).APP_TRAY.dice.every((/** @type {any} */ d) => d.state === 'rest'), null, { timeout: 10000 });
    // итог в шторке — бросок с двумя к20; зона говорит, что было применено
    assert.match(await page.locator('.side-out-d').innerText(), /не в счёт/);
    assert.match(await page.locator('.tray-zone').innerText(), /В этом броске: Поток хаоса/);
    // кубики легли — внизу «Закрыть», оно закрывает окно
    assert.equal(await page.locator('.tray-foot-b').innerText(), 'Закрыть');
    await page.locator('.tray-foot-b').click();
    await page.waitForFunction(() => !document.querySelector('.tray-layer.is-open'));
    assert.deepEqual(errors, []);
    await ctx.close();
  });
}

test('лоток: «Отменить бросок» до броска — Поток хаоса не потрачен, броска не было; «После броска» отдельной ячейкой', async () => {
  const { ctx, page, errors } = await open(PHONES[0]);
  await rollFromSide(page, 'insight');
  assert.match(await page.locator('.tb-after').innerText(), /После броска можно[\s\S]*Волшебное указание[\s\S]*тратит: 1 · Единицы чародейства/);
  await page.locator('.tb-item[data-key="act:tides-of-chaos"]').click();
  await page.locator('.tb-apply').click();
  await page.waitForFunction(() => /** @type {any} */ (window).APP_TRAY.dice.filter((/** @type {any} */ d) => d.state !== 'out').length === 2, null, { timeout: 5000 });
  assert.equal(await page.locator('.tray-foot-b').innerText(), 'Отменить бросок');
  await page.locator('.tray-foot-b').click();
  await page.waitForFunction(() => !document.querySelector('.tray-layer.is-open'));
  assert.match(await page.locator('.side-out').innerText(), /Бросок отменён/);
  // снова тот же бросок: Поток хаоса на месте, 1 из 1
  await page.locator('.side-r[data-skill="insight"]').click();
  await page.waitForFunction(() => /** @type {any} */ (window).APP_TRAY?.holding, null, { timeout: 8000 });
  assert.match(await page.locator('.tb-item[data-key="act:tides-of-chaos"]').innerText(), /1 из 1/);
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('лоток: настройка выключена — наклон не катает; бросок без умений — спокойная строка', async () => {
  const ph = PHONES[0];
  const { ctx, page, errors } = await open(ph);
  await page.evaluate(() => localStorage.setItem('app-lean', '0'));
  await rollFromSide(page, 'athletics');
  await tilt(page, 45);
  await page.waitForTimeout(300);
  assert.equal(await page.evaluate(() => /** @type {any} */ (window).APP_TRAY.leaning), false);
  assert.ok((await trayDice(page)).every((/** @type {any} */ d) => d.state === 'hand'));
  // «Мастер сказал: преимущество» — в руке второй к20; «Обычно» — снова один
  const inHand = () => page.evaluate(() => /** @type {any} */ (window).APP_TRAY.dice.filter((/** @type {any} */ d) => d.state !== 'out').length);
  await page.locator('.tb-mode-b.is-adv').click();
  await page.waitForFunction(() => /** @type {any} */ (window).APP_TRAY.dice.filter((/** @type {any} */ d) => d.state !== 'out').length === 2, null, { timeout: 5000 });
  await page.locator('.tb-mode-b:not(.is-adv):not(.is-dis)').click();
  await page.waitForFunction(() => /** @type {any} */ (window).APP_TRAY.dice.filter((/** @type {any} */ d) => d.state !== 'out').length === 1, null, { timeout: 5000 });
  assert.equal(await inHand(), 1);
  // урон и прочие броски не к20: в зоне одна строка
  await page.evaluate(() => /** @type {any} */ (window).APP_TRAY_WIN.show([{ t: 'roll', kind: 'dmg', total: 4, mod: 0, dice: [{ d: 6, v: 4 }] }]));
  await page.waitForTimeout(200);
  assert.match(await page.locator('.tray-zone').innerText(), /ничего не влияет/);
  assert.deepEqual(errors, []);
  await ctx.close();
});
