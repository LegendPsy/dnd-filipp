// Удобства по образцу Foundry (2026-12-12) на экране: строка «Любимое», история бросков, «На меня наложили…»,
// защита в «Меня ранили», вместилища в «Предметах», подсказки правил. Все 18 навыков видны и с шестью любимыми.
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

/** «Бой» с шестью плитками любимого: лист не уходит за край (любимое с 2026-12-19 только на «Бое»). @param {import('playwright').Page} page */
const fits = (page) => page.evaluate(() => {
  /** @type {string[]} */
  const bad = [];
  // листается только справочное «Языки и владения» (строки по 44 точки): всё остальное, с «Отдыхом», видно сразу
  const paneBottom = /** @type {Element} */ (document.querySelector('.sheet-pane')).getBoundingClientRect().bottom;
  const onlyProfs = [...document.querySelectorAll('.char > :not(.ch-profs)')].every((k) => k.getBoundingClientRect().bottom <= paneBottom + 0.5);
  for (const e of document.querySelectorAll('.sheet-pane, .char, .char > *')) {
    if (onlyProfs && e.matches('.sheet-pane, .char, .ch-profs')) continue;
    if (e.scrollHeight > e.clientHeight + 1) bad.push('прокрутка: ' + e.className);
    if (e.getBoundingClientRect().bottom > innerHeight + 0.5) bad.push('за краем: ' + e.className);
  }
  return bad;
});

/** Закрепить из шторки «Любимое» по подписи. @param {import('playwright').Page} page @param {string[]} names */
async function pin(page, names) {
  await page.locator('.pin-add, .ft-pin-add').first().click();
  for (const n of names) {
    await page.locator('.pins-pick .ft-chip', { hasText: new RegExp(`^${n}$`) }).first().click();
    await page.locator('.pins-pick .ft-chip.is-on', { hasText: new RegExp(`^${n}$`) }).first().waitFor();
  }
  await page.locator('.drawer-close').click();
  await page.waitForTimeout(350);
}

for (const ph of PHONES) {
  test(`любимое: ${ph.name} — шесть плиток наверху, экран не прокручивается, плитка открывает своё`, async () => {
    const ctx = await browser.newContext({ ...ph.options, hasTouch: true });
    const page = await ctx.newPage();
    const errors = watchErrors(page);
    await page.goto(server.appUrl + 'stand/sheet/?tab=fight');
    await waitReady(page);
    assert.equal(await page.locator('.ft-top3 .ft-pin-add').count(), 1, 'ничего не закреплено: звёздочка «Закрепить любимое» в верхнем ряду');
    await pin(page, ['Скрытность', 'Кинжал', 'Спасбросок Ловкости', 'Восприятие', 'Атлетика', 'Убеждение']);
    await page.waitForTimeout(250);
    assert.equal(await page.locator('.ft-pins .pin:not(.pin-add)').count(), 6);
    await page.waitForTimeout(300);
    assert.deepEqual(await fits(page), []);
    assert.equal(await page.locator('.ch-pins, .char .pins').count(), 0, 'на «Персонаже» любимого нет (Алексей 2026-12-19)');
    await page.screenshot({ path: join(OUT_DIR, `foundry-pins-${ph.name.replace(/\W+/g, '-')}.png`) });
    // плитка навыка — шторка броска с этим навыком
    await page.locator('.ft-pins .pin[data-pin="skill:stealth"]').click();
    await page.locator('.drawer .roll').first().waitFor();
    assert.match(await page.locator('.drawer').innerText(), /Скрытность/);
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
  // бросок из закреплённой плитки (на «Персонаже» бросков больше нет): шторка навыка с подсказкой правила
  await pin(page, ['Скрытность']);
  await page.locator('.ft-pins .pin[data-pin="skill:stealth"]').click();
  await page.locator('.drawer .roll', { hasText: 'Скрытность' }).click();
  // подсказка правила под бросками
  await page.locator('.drawer .tip-link', { hasText: 'Преимущество и помеха' }).click();
  assert.match(await page.locator('.drawer').innerText(), /два к20/);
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
  // нажатие по лотку: рука бросает сама; кубик лёг — под окном кнопка «История бросков»
  await page.waitForFunction(() => /** @type {any} */ (window).APP_TRAY?.dice.every((/** @type {any} */ d) => d.state === 'hand'), null, { timeout: 8000 });
  await page.locator('.tray-cv').click();
  await page.locator('.tray-sum.is-shown').waitFor({ timeout: 15000 });
  await page.locator('.tray-hist').click();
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
  assert.equal(await page.locator('.ft-now').count(), 0);
  await page.locator('.ft-onme').click();
  await page.locator('.drawer .ft-bact[data-onme="bless"] .ft-bact-h').click();
  await page.locator('.drawer .ft-onme-d .ft-input').fill('Жрец');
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
  await page.locator('.drawer .ft-chip[data-t="fire"]').click();
  assert.match(await page.locator('.drawer .ft-def').innerText(), /Сопротивление к виду «огонь» \(Адское сопротивление\): урон вдвое меньше/);
  assert.equal(await page.locator('.drawer .ft-chip[data-t="fire"]').getAttribute('data-def'), 'res');
  await page.locator('.drawer .ft-input-n').fill('11');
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
  await page.locator('.bg-it', { hasText: 'Набор путешественника' }).click();
  await page.locator('.drawer .go', { hasText: 'Разобрать набор' }).click();
  await page.locator('.bg-it', { hasText: 'Рюкзак' }).waitFor();
  await page.locator('.bg-it', { hasText: 'Кинжал' }).click();
  await page.locator('.drawer .ft-chip', { hasText: 'В «Рюкзак»' }).click();
  await page.locator('.drawer .ft-chip', { hasText: 'Достать из «Рюкзак»' }).waitFor();
  await page.locator('.drawer-close').click();
  await page.waitForTimeout(350);
  const inside = page.locator('.bg-it.is-in', { hasText: 'Кинжал' });
  await inside.waitFor();
  assert.match(await inside.innerText(), /в «Рюкзак»/);
  assert.match(await page.locator('.bg-it', { hasText: 'Рюкзак' }).first().innerText(), /внутри 2 фунта из 30 фунтов|внутри 2 фунта из 30/);
  await page.screenshot({ path: join(OUT_DIR, 'foundry-bag.png') });
  assert.deepEqual(errors, []);
  await ctx.close();
});
