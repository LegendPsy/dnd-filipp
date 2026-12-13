// «Броски» призванного и дрейк с эхом на стенде (тред «Доделать призванных: броски, дрейк и эхо», 2026-12-13).
//  — следопыт Наездник на дрейке (?hero=drake): у дрейка вкладка «Броски», шесть спасбросков и шесть проверок с полными
//    названиями помещаются на четырёх телефонах без прокрутки; спасбросок катится в лоток и пишет итог;
//    у волка Восприятие «на нюх» и «на слух» с преимуществом;
//  — воин Рыцарь эха 18 уровня (?hero=echo): два эха, «Броски» только со спасбросками, «создание умения» в «Сведениях».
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

/** Открыть стенд и шторку призванного по имени. @param {import('playwright').Page} page @param {string} hero @param {string} name */
async function openSum(page, hero, name) {
  await page.goto(server.appUrl + `stand/sheet/?hero=${hero}&tab=summon`);
  await waitReady(page);
  await page.waitForSelector('.ft-side[data-fit="1"]', { state: 'attached' });
  await page.locator('.sm-card', { hasText: name }).first().click();
  await page.waitForSelector('.drawer .ft-seg');
}

/** Шторка целиком на экране: ничего не вылезает вбок, кнопки не обрезаны. @param {import('playwright').Page} page */
const drawerBad = (page) => page.evaluate(() => {
  /** @type {string[]} */
  const bad = [];
  for (const e of document.querySelectorAll('.drawer .sm-roll, .drawer .sm-skill, .drawer .mode-b')) {
    const r = e.getBoundingClientRect();
    if (r.right > innerWidth + 0.5 || r.left < -0.5) bad.push('за краем: ' + e.textContent);
    if (e.scrollWidth > e.clientWidth + 1) bad.push('не влезает: ' + e.textContent);
  }
  return bad;
});

for (const phone of PHONES) {
  test(`${phone.name}: «Броски» дрейка и волка`, async () => {
    const ctx = await browser.newContext(phone.options);
    const page = await ctx.newPage();
    const errors = watchErrors(page);
    await openSum(page, 'drake', 'Дрейк');
    const tabs = await page.locator('.drawer .ft-seg .mode-b').allTextContents();
    assert.deepEqual(tabs, ['Действовать', 'Броски', 'Хиты', 'Состояния', 'Сведения']);
    await page.locator('.drawer .mode-b[data-mode="roll"]').click();
    await page.waitForSelector('.drawer .sm-roll[data-save="dex"]');
    assert.equal(await page.locator('.drawer .sm-roll[data-save]').count(), 6);
    assert.equal(await page.locator('.drawer .sm-roll[data-check]').count(), 6);
    assert.match(await page.locator('.drawer .sm-roll[data-save="con"]').innerText(), /Телосложение/);
    assert.deepEqual(await drawerBad(page), []);
    await page.screenshot({ path: join(OUT_DIR, `summon-rolls-${phone.file}.png`) });
    // спасбросок Ловкости: итог словами (лоток в этих проверках выключен, его проверка ниже)
    await page.locator('.drawer .sm-roll[data-save="dex"]').click();
    await page.waitForSelector('.drawer .sm-note');
    assert.match(await page.locator('.drawer .sm-note').innerText(), /Спасбросок Ловкости: \d+/);
    // волк: Восприятие на нюх с преимуществом
    await openSum(page, 'drake', 'Волк');
    await page.locator('.drawer .mode-b[data-mode="roll"]').click();
    const nose = page.locator('.drawer .sm-skill[data-sense="smell"]');
    assert.match(await nose.innerText(), /на нюх/);
    await nose.click();
    await page.waitForSelector('.drawer .sm-note');
    assert.match(await page.locator('.drawer .sm-note').innerText(), /преимущество: Острые чувства/);
    if (phone.file === 'galaxy-s8') await page.screenshot({ path: join(OUT_DIR, `summon-rolls-wolf-${phone.file}.png`) });
    assert.deepEqual(errors, []);
    await ctx.close();
  });
}

test('спасбросок призванного катится в 3D-лотке', async () => {
  const b = await launch({ tray: true });
  const ctx = await b.newContext(PHONES[2].options);
  const page = await ctx.newPage();
  const errors = watchErrors(page);
  await openSum(page, 'drake', 'Дрейк');
  await page.locator('.drawer .mode-b[data-mode="roll"]').click();
  await page.locator('.drawer .sm-roll[data-save="wis"]').click();
  await page.locator('.tray-layer.is-open').waitFor();
  await page.waitForFunction(() => /** @type {any} */ (window).APP_TRAY?.dice?.length === 1, null, { timeout: 8000 });
  await page.waitForTimeout(2500);
  await page.screenshot({ path: join(OUT_DIR, 'summon-rolls-tray.png') });
  assert.deepEqual(errors, []);
  await b.close();
});

test('Рыцарь эха: два эха, только спасброски, «создание умения»', async () => {
  const ctx = await browser.newContext(PHONES[0].options);
  const page = await ctx.newPage();
  const errors = watchErrors(page);
  await openSum(page, 'echo', 'Эхо');
  assert.equal(await page.locator('.sm-card', { hasText: 'Эхо' }).count(), 2);
  await page.locator('.drawer .mode-b[data-mode="roll"]').click();
  assert.equal(await page.locator('.drawer .sm-roll[data-save]').count(), 6);
  assert.equal(await page.locator('.drawer .sm-roll[data-check]').count(), 0);
  assert.match(await page.locator('.drawer').innerText(), /проверок не делает/);
  await page.screenshot({ path: join(OUT_DIR, 'summon-rolls-echo.png') });
  await page.locator('.drawer .mode-b[data-mode="info"]').click();
  assert.match(await page.locator('.drawer').innerText(), /создание умения/);
  assert.deepEqual(errors, []);
  await ctx.close();
});
