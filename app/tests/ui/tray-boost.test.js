// Лоток бросков (Алексей 2026-12-13): снизу зона «что можно применить к этому броску», пока кубик в руке;
// применённое тратится один раз и бросок идёт с ним (два к20 при преимуществе). Наклон телефона убран
// (Алексей 2026-12-13: «не понравилось, убрать полностью»).
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { startServer } from '../helpers/server.js';
import { launch, watchErrors, waitReady, tapInMagic } from '../helpers/browser.js';
import { PHONES } from '../helpers/phones.js';
import { NOTICE, openUse } from '../helpers/notice.js';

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
const trayDice = (/** @type {import('playwright').Page} */ page) => page.evaluate(() => /** @type {any} */ (window).APP_TRAY.dice);

/** @param {any} ph */
async function open(ph) {
  const ctx = await browser.newContext({ ...ph.options, hasTouch: true });
  const page = await ctx.newPage();
  const errors = watchErrors(page);
  await page.goto(server.appUrl + 'stand/sheet/?tab=talk');
  await waitReady(page);
  return { ctx, page, errors };
}

for (const ph of PHONES.filter((p) => /SE|Pixel/.test(p.name)).slice(0, 2)) {
  test(`лоток: ${ph.name} — зона под лотком, Поток хаоса применён до броска, бросок нажатием`, async () => {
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
    // бросок нажатием, когда рука донесла второй кубик
    await page.waitForFunction(() => /** @type {any} */ (window).APP_TRAY.dice.filter((/** @type {any} */ d) => d.state === 'hand').length === 2, null, { timeout: 5000 });
    const s0 = await page.evaluate(() => /** @type {any} */ (window).APP_TRAY.screenOf(0));
    await page.mouse.click(cv.x + s0[0], cv.y + s0[1]);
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
  assert.equal(await page.locator('.tb-item[data-key="act:tides-of-chaos"] .rs-left').getAttribute('aria-label'), 'осталось 1 из 1');
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('лоток: «Мастер сказал» добавляет и убирает второй к20; бросок без умений — спокойная строка', async () => {
  const ph = PHONES[0];
  const { ctx, page, errors } = await open(ph);
  await rollFromSide(page, 'athletics');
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

test('лоток: «После броска можно» — название нажимается, описание в зоне, слово в нём — ещё шаг, «Назад» по шагу', async () => {
  const { ctx, page, errors } = await open(PHONES[0]);
  await rollFromSide(page, 'insight');
  const row = page.locator('.tb-after button.tb-after-r', { hasText: 'Волшебное указание' });
  await row.click();
  await page.waitForFunction(() => document.querySelector('.tb-desc-n')?.textContent === 'Волшебное указание');
  assert.match(await page.locator('.tb-desc-t').innerText(), /к20|кость|переброс|бросок/i, 'описание умения');
  // в описании «Потока хаоса» (из списка) слово-правило открывается здесь же
  await page.locator('.tb-read-back').click();
  assert.equal(await page.locator('.tb-after').count(), 1, '«Назад» вернул зону как была');
  await page.locator('.tb-item[data-key="act:tides-of-chaos"]').click();
  const link = page.locator('.tb-desc-t [data-desc]').first();
  assert.ok(await link.count(), 'в описании есть нажимаемое слово');
  const name = await link.innerText();
  await link.click();
  await page.waitForFunction((n) => document.querySelector('.tb-desc-n')?.textContent !== 'Поток хаоса', name);
  assert.equal(await page.locator('.drawer-layer.is-open').count(), 0, 'шторка под лотком не открылась');
  await page.locator('.tb-read-back').click();
  assert.equal(await page.locator('.tb-desc-n').innerText(), 'Поток хаоса');
  assert.equal(await page.locator('.tb-apply').count(), 1, 'кнопка «Применить» на месте');
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('лоток: применил Поток хаоса — «Мастер сказал» сам горит «Преимущество» с именем умения; «Обычно» снимает его', async () => {
  const { ctx, page, errors } = await open(PHONES[0]);
  await rollFromSide(page, 'insight');
  assert.equal(await page.locator('.tb-mode-b.is-on').innerText(), 'Обычно');
  await page.locator('.tb-item[data-key="act:tides-of-chaos"]').click();
  await page.locator('.tb-apply').click();
  await page.waitForFunction(() => /** @type {any} */ (window).APP_TRAY.dice.filter((/** @type {any} */ d) => d.state !== 'out').length === 2, null, { timeout: 5000 });
  // горит то, с чем бросок пойдёт на самом деле (Алексей 2026-12-14: «включил поток хаоса, а на преимущество не переключилось»)
  await page.locator('.tb-mode-b.is-adv.is-on.is-auto').waitFor();
  assert.match(await page.locator('.tb-mode-b.is-on .tb-mode-by').innerText(), /Поток хаоса/);
  // имя умения не вылезает за кнопку
  const fits = await page.locator('.tb-mode-b.is-on').evaluate((b) => [...b.children].every((k) => k.getBoundingClientRect().right <= b.getBoundingClientRect().right + 1));
  assert.ok(fits, 'имя внутри кнопки');
  // «Обычно» — передумал: умение снято (вернулось), в руке снова один к20
  await page.locator('.tb-mode-b:not(.is-adv):not(.is-dis)').click();
  await page.waitForFunction(() => /** @type {any} */ (window).APP_TRAY.dice.filter((/** @type {any} */ d) => d.state !== 'out').length === 1, null, { timeout: 5000 });
  assert.equal(await page.locator('.tb-mode-b.is-on').innerText(), 'Обычно');
  assert.equal(await page.locator('.tb-item[data-key="act:tides-of-chaos"] .rs-left').getAttribute('aria-label'), 'осталось 1 из 1');
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('лоток: Поток хаоса включён заранее в шторке — в лотке сразу горит «Преимущество»', async () => {
  const { ctx, page, errors } = await open(PHONES[3]);
  await rollFromSide(page, 'insight');
  await page.locator('.tray-foot-b').click();
  await page.waitForFunction(() => !document.querySelector('.tray-layer.is-open'));
  const pill = page.locator('.side-act[data-act="tides-of-chaos"]');
  if (!(await pill.isVisible())) await page.locator('.side-go').click();
  await pill.click();
  await page.locator('.si-do').click();
  await page.locator('.side-act.is-armed[data-act="tides-of-chaos"]').waitFor();
  if (await page.locator('.side-go').isVisible() && await page.locator('.side-body.is-p2').count()) await page.locator('.side-go').click();
  await page.locator('.side-r[data-skill="insight"]').click();
  await page.waitForFunction(() => /** @type {any} */ (window).APP_TRAY?.holding, null, { timeout: 8000 });
  await page.locator('.tb-mode-b.is-adv.is-on').waitFor();
  assert.match(await page.locator('.tb-mode-b.is-on').innerText(), /Преимущество[\s\S]*Поток хаоса/);
  assert.deepEqual(errors, []);
  await ctx.close();
});

// Вопрос в лотке (Алексей 2026-12-15): прибавка с условием, которое знает только игрок, спрашивается до броска —
// «Против: заклинания? Да / Нет». «Да» — тот же бросок заново с преимуществом (два к20), «Нет» снова его снимает.
test('лоток: волшебник 20 — Мантия архимага спрашивает «против заклинания?», «Да» даёт два к20', async () => {
  const ph = /** @type {any} */ (PHONES.find((p) => /SE/.test(p.name)));
  const ctx = await browser.newContext({ ...ph.options, hasTouch: true });
  const page = await ctx.newPage();
  const errors = watchErrors(page);
  await page.goto(server.appUrl + 'stand/sheet/?hero=wiz20&tab=talk');
  await waitReady(page);
  await page.evaluate(() => {
    const t = /** @type {Element} */ (document.elementFromPoint(40, 400));
    const at = (/** @type {number} */ x) => new Touch({ identifier: 1, target: t, clientX: x, clientY: 400 });
    t.dispatchEvent(new TouchEvent('touchstart', { bubbles: true, touches: [at(40)], changedTouches: [at(40)] }));
    t.dispatchEvent(new TouchEvent('touchend', { bubbles: true, touches: [], changedTouches: [at(260)] }));
  });
  await page.locator('.side-layer.is-open').waitFor();
  await page.locator('.side-ab[data-ab="wis"] .is-save').click();
  await page.locator('.tray-layer.is-open').waitFor();
  await page.waitForFunction(() => /** @type {any} */ (window).APP_TRAY?.holding, null, { timeout: 8000 });
  const row = page.locator('.tb-ask').filter({ hasText: 'Мантия архимага' });
  assert.match(await row.innerText(), /Против: заклинания[\s\S]*\?[\s\S]*преимущество/);
  const live = () => page.evaluate(() => /** @type {any} */ (window).APP_TRAY.dice.filter((/** @type {any} */ d) => d.state !== 'out').length);
  assert.equal(await live(), 1);
  await row.locator('.tb-ask-yes').click();
  await page.waitForFunction(() => /** @type {any} */ (window).APP_TRAY.dice.filter((/** @type {any} */ d) => d.state !== 'out').length === 2, null, { timeout: 5000 });
  const on = page.locator('.tb-ask.is-yes');
  assert.match(await on.innerText(), /Мантия архимага/);
  assert.equal(await page.locator('.tb-mode-b.is-on').getAttribute('class').then((c) => /is-adv/.test(String(c))), true, 'горит «Преимущество»');
  // «Нет» снимает: снова один к20
  await on.locator('.tb-ask-no').click();
  await page.waitForFunction(() => /** @type {any} */ (window).APP_TRAY.dice.filter((/** @type {any} */ d) => d.state !== 'out').length === 1, null, { timeout: 5000 });
  // «Нет» на вопрос без ответа — строка уходит, бросок не меняется
  await page.locator('.tb-ask').filter({ hasText: 'Мантия архимага' }).locator('.tb-ask-no').click();
  assert.equal(await page.locator('.tb-ask').filter({ hasText: 'Мантия архимага' }).count(), 0);
  assert.deepEqual(errors, []);
  await ctx.close();
});

// Лучи и урон заклинаний в лотке (Алексей 2026-12-20: лоток «не всё собирает из ядра»): Палящий луч «все сразу» — это
// атаки заклинанием, к ним до броска то же, что к атаке оружием (Поток хаоса — первому лучу), а не «ничего не влияет».
test('лоток: Палящий луч все сразу — Поток хаоса до броска даёт первому лучу второй к20, лучи в шторке по журналу', async () => {
  const ph = /** @type {any} */ (PHONES.find((p) => /SE/.test(p.name)));
  const ctx = await browser.newContext({ ...ph.options, hasTouch: true });
  const page = await ctx.newPage();
  const errors = watchErrors(page);
  await page.goto(server.appUrl + 'stand/sheet/?tab=fight');
  await waitReady(page);
  await page.waitForTimeout(500);
  if (await page.isVisible('.ft-fields .ft-card[data-atk="scorching-ray"]')) await page.tap('.ft-fields .ft-card[data-atk="scorching-ray"]');
  else await tapInMagic(page, 'Палящий луч');
  if (await page.isVisible('.drawer .mode-b[data-way="all"]')) await page.tap('.drawer .mode-b[data-way="all"]');
  await openUse(page, 'tap');
  await page.tap(`${NOTICE} .slot-tile[data-lvl="2"]`);
  await page.locator('.tray-layer.is-open').waitFor();
  await page.waitForFunction(() => /** @type {any} */ (window).APP_TRAY?.holding, null, { timeout: 8000 });
  const live = () => page.evaluate(() => /** @type {any} */ (window).APP_TRAY.dice.filter((/** @type {any} */ d) => d.state !== 'out').length);
  assert.equal(await live(), 3, 'три луча — три к20');
  assert.doesNotMatch(await page.locator('.tray-zone').innerText(), /ничего не влияет/);
  const item = page.locator('.tb-item[data-key="act:tides-of-chaos"]');
  assert.match(await item.innerText(), /Поток хаоса[\s\S]*преимущество/);
  await item.click();
  await page.locator('.tb-apply').click();
  await page.waitForFunction(() => /** @type {any} */ (window).APP_TRAY.dice.filter((/** @type {any} */ d) => d.state !== 'out').length === 4, null, { timeout: 5000 });
  assert.match(await page.locator('.tb-item.is-on').innerText(), /применено/);
  // заклинание наложено заново с Потоком хаоса: в шторке снова три луча, ячейка потрачена одна
  assert.equal(await page.locator('.drawer .ft-ray').count(), 3);
  assert.deepEqual(errors, []);
  await ctx.close();
});
