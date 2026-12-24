// Удобства по образцу Foundry (2026-12-12) на экране: «Любимого» на «Бое» нет (2026-12-20), история бросков, «На меня наложили…»,
// защита в «Меня ранили», вместилища в «Предметах», подсказки правил. «Бой» не уходит за край.
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { join } from 'node:path';
import { startServer } from '../helpers/server.js';
import { launch, watchErrors, waitReady, OUT_DIR } from '../helpers/browser.js';
import { PHONES } from '../helpers/phones.js';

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

/** «Бой» не уходит за край. @param {import('playwright').Page} page */
const fits = (page) => page.evaluate(() => {
  /** @type {string[]} */
  const bad = [];
  // лист листается внутри себя (.p2-top), сам он и низ с «Отдыхом» стоят на месте
  for (const e of document.querySelectorAll('.sheet-pane, .p2, .p2-now')) {
    if (e.scrollHeight > e.clientHeight + 1) bad.push('прокрутка: ' + e.className);
    if (e.getBoundingClientRect().bottom > innerHeight + 0.5) bad.push('за краем: ' + e.className);
  }
  return bad;
});

for (const ph of PHONES) {
  test(`«Любимого» на «Бое» нет: ${ph.name} — ни звёздочки у «Начать бой», ни строки, экран не прокручивается`, async () => {
    const ctx = await browser.newContext({ ...ph.options, hasTouch: true });
    const page = await ctx.newPage();
    const errors = watchErrors(page);
    await page.goto(server.appUrl + 'stand/sheet/?tab=fight');
    await waitReady(page);
    // Алексей 2026-12-20: звёздочку «Закрепить любимое» и строку любимого с «Боя» убрать целиком, место отдано полю
    assert.equal(await page.locator('.ft-pin-add, .pin-add, .ft-pins').count(), 0, 'на «Бое» нет звёздочки и строки «Любимое»');
    assert.equal(await page.locator('.ft-top3.has-star').count(), 0);
    // на месте звёздочки — кнопка «Ничего не действует» / «Держу: …» до правого края ряда
    const gap = await page.evaluate(() => {
      const row = /** @type {Element} */ (document.querySelector('.ft-top3')).getBoundingClientRect();
      const nw = /** @type {Element} */ (document.querySelector('.ft-top3 .ft-now')).getBoundingClientRect();
      return row.right - nw.right;
    });
    assert.ok(gap < 4, `справа в ряду кнопка того, что действует, до края (зазор ${gap.toFixed(1)})`);
    await page.waitForTimeout(300);
    assert.deepEqual(await fits(page), []);
    assert.equal(await page.locator('.p2 .pins, .p2 [data-pin]').count(), 0, 'на «Персонаже» любимого нет (Алексей 2026-12-19)');
    await page.screenshot({ path: join(OUT_DIR, `foundry-no-pins-${ph.name.replace(/\W+/g, '-')}.png`) });
    assert.deepEqual(errors, []);
    await ctx.close();
  });
}

test('история бросков: бросок навыка попадает в историю с итогом и временем', async () => {
  const ph = PHONES[0];
  const ctx = await browser.newContext({ ...ph.options, hasTouch: true });
  const page = await ctx.newPage();
  const errors = watchErrors(page);
  await page.goto(server.appUrl + 'stand/sheet/?tab=fight');
  await waitReady(page);
  // подсказка правила внизу шторки «Меня ранили» (строки «Любимое» на «Бое» больше нет, 2026-12-20)
  await page.locator('.vit-hp').click();
  await page.locator('.drawer .tip-link', { hasText: 'Сопротивление, иммунитет, уязвимость' }).click();
  assert.match(await page.locator('.drawer').innerText(), /округление вниз/);
  await page.locator('.drawer-close').click();
  await page.waitForTimeout(350);
  // «История» открывается из окна бросков (в шторке бросков её нет): включаем окно, бросаем из левой шторки
  await page.evaluate(() => { delete (/** @type {any} */ (window)).APP_TRAY_OFF; });
  await page.evaluate(() => {
    const t = /** @type {Element} */ (document.elementFromPoint(40, 400));
    const at = (/** @type {number} */ x) => new Touch({ identifier: 1, target: t, clientX: x, clientY: 400 });
    t.dispatchEvent(new TouchEvent('touchstart', { bubbles: true, touches: [at(40)], changedTouches: [at(40)] }));
    t.dispatchEvent(new TouchEvent('touchend', { bubbles: true, touches: [], changedTouches: [at(260)] }));
  });
  await page.locator('.side-layer.is-open .side-r[data-skill="stealth"]').click();
  // кубик летит от кнопки «Бросить»; лёг — в окне броска кнопка «История»
  await page.locator('.r2-foot .r2-throw').click();
  await page.locator('.r2-res.is-shown').waitFor({ timeout: 15000 });
  await page.waitForFunction(() => !(/** @type {any} */ (window).APP_TRAY.busy));
  await page.locator('.r2-hist').click();
  await page.locator('.hist-r').first().waitFor();
  const first = await page.locator('.hist-r').first().innerText();
  assert.match(first, /Проверка: Скрытность/);
  // откуда итог, как под лотком (2026-12-19): что выпало и сложение
  assert.match(first, /к20: выпало \d+/);
  assert.match(first.replace(/\u00a0/g, ' '), /Итого: .+ = \d+/);
  assert.match(first, /\d{1,2}:\d\d/, 'время броска');
  await page.screenshot({ path: join(OUT_DIR, 'foundry-history.png') });
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('бой: «На меня наложили» Благословение и урон огнём у тифлинга — защита видна до и после', async () => {
  const ph = PHONES[0];
  const ctx = await browser.newContext({ ...ph.options, hasTouch: true });
  const page = await ctx.newPage();
  const errors = watchErrors(page);
  await page.goto(server.appUrl + 'stand/sheet/?tab=fight');
  await waitReady(page);
  // ничего не действует — строки «Действует» нет, вход в «На меня наложили» — своя кнопка внизу «Боя»
  assert.equal(await page.locator('.ft-now:not(.is-empty)').count(), 0);
  await page.locator('.foot-onme').click();
  await page.locator('.drawer .ft-bact[data-onme="bless"] .ft-bact-h').click();
  await page.locator('.drawer .ft-onme-d .fld').fill('Жрец');
  await page.locator('.drawer .go', { hasText: 'Наложено на меня' }).click();
  await page.locator('.drawer .ft-act', { hasText: 'Благословение' }).waitFor();
  const card = await page.locator('.drawer .ft-act', { hasText: 'Благословение' }).innerText();
  assert.match(card, /наложил Жрец/);
  assert.match(card, /концентрацию держит он/);
  await page.screenshot({ path: join(OUT_DIR, 'foundry-others.png') });
  // меня ранили огнём
  await page.locator('.drawer-close').click();
  await page.waitForTimeout(350);
  await page.locator('.vit-hp').click();
  await page.locator('.drawer .mode-sw-b[data-dmg="fire"]').click();
  assert.match(await page.locator('.drawer .ft-def').innerText(), /Сопротивление к виду «огонь» \(Адское сопротивление\): урон вдвое меньше/);
  assert.equal(await page.locator('.drawer .mode-sw-b[data-dmg="fire"]').getAttribute('data-def'), 'res');
  await page.locator('.drawer .fld-num').fill('11');
  await page.screenshot({ path: join(OUT_DIR, 'foundry-hurt.png') });
  await page.locator('.drawer .go', { hasText: 'Записать урон' }).click();
  await page.locator('.drawer', { hasText: 'Получено 5' }).waitFor();
  assert.match(await page.locator('.drawer').innerText(), /урон уменьшен вдвое/);
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('предметы: стрелы… кинжалы в рюкзак — видно под рюкзаком, груз и подсказка', async () => {
  const ph = PHONES[0];
  const ctx = await browser.newContext({ ...ph.options, hasTouch: true });
  const page = await ctx.newPage();
  const errors = watchErrors(page);
  await page.goto(server.appUrl + 'stand/sheet/?tab=bag');
  await waitReady(page);
  // набор путешественника → разобрать: появится рюкзак
  await page.locator('.b2-it', { hasText: 'Набор путешественника' }).click();
  await page.locator('.drawer .go', { hasText: 'Разобрать набор' }).click();
  await page.locator('.b2-it', { hasText: 'Рюкзак' }).waitFor();
  await page.locator('.b2-it', { hasText: 'Кинжал' }).click();
  await page.locator('.drawer .it-care-f').click();
  await page.locator('.drawer .bg-box', { hasText: 'Положить в «Рюкзак»' }).click();
  await page.locator('.drawer .bg-box', { hasText: 'Достать из «Рюкзак»' }).waitFor();
  await page.locator('.drawer-close').click();
  await page.waitForTimeout(350);
  const inside = page.locator('.b2-it', { hasText: 'Кинжал' });
  await inside.waitFor();
  assert.match(await inside.innerText(), /в «Рюкзак»/);
  const pack = page.locator('.b2-it', { has: page.locator('.ft-card-nm', { hasText: /^Рюкзак/ }) });
  assert.match(await pack.innerText(), /внутри \d+/);
  await pack.click();
  assert.match((await page.locator('.drawer-body').innerText()).replace(/\u00a0/g, ' '), /влезает 30 фунтов[\s\S]*Сейчас[\s\S]*2 фунта/);
  await page.screenshot({ path: join(OUT_DIR, 'foundry-bag.png') });
  assert.deepEqual(errors, []);
  await ctx.close();
});
