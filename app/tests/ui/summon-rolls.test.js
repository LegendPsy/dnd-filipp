// «Броски» призванного и дрейк с эхом на стенде (тред «Доделать призванных: броски, дрейк и эхо», 2026-12-13).
//  — следопыт Наездник на дрейке (?hero=drake): «Броски» дрейка открывают левую шторку на нём (показ 2026-12-24), шесть спасбросков и шесть проверок с полными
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

/** Открыть стенд, выбрать призванного по имени и открыть его окно. @param {import('playwright').Page} page @param {string} hero @param {string} name @param {string} [mode] */
async function openSum(page, hero, name, mode = 'roll') {
  await page.goto(server.appUrl + `stand/sheet/?hero=${hero}&tab=summon`);
  await waitReady(page);
  await page.waitForSelector('.sm2-head');
  const tab = page.locator('.sm2-tab', { hasText: name });
  if (await tab.count()) await tab.first().click();
  await page.locator('.sm2-head', { hasText: name }).waitFor();
  await page.locator(`.sm2-foot [data-mode="${mode}"]`).click();
  // у дрейка своя сторона левой шторки, у остальных окно
  await page.waitForSelector(hero === 'drake' && name === 'Дрейк' && mode === 'roll' ? '.drake-rolls' : '.drawer-layer.is-open');
}

/** Шторка целиком на экране: ничего не вылезает вбок, кнопки не обрезаны. @param {import('playwright').Page} page */
const drawerBad = (page) => page.evaluate(() => {
  /** @type {string[]} */
  const bad = [];
  // у плитки броска зона нажатия шире самой плитки (::after), поэтому мерим её подпись
  for (const e of document.querySelectorAll('.drawer .side-r-t, .drawer .mode-sw-b, .drake-rolls .side-r-t, .drake-rolls .mode-sw-b, .drake-whose .mode-sw-b')) {
    const r = e.getBoundingClientRect();
    if (r.right > innerWidth + 0.5 || r.left < -0.5) bad.push('за краем: ' + e.textContent);
    const box = e.closest('.side-r')?.getBoundingClientRect();
    if (box && r.right > box.right + 0.5) bad.push('вылезает из плитки: ' + e.textContent);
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
    assert.deepEqual(await page.locator('.sm2-foot button').allTextContents(), ['Броски›', 'Состояния›', 'О существе›']);
    await page.waitForSelector('.drake-rolls .side-r[data-save="dex"]');
    await page.waitForTimeout(500); // шторка доехала
    assert.equal(await page.locator('.drake-rolls .side-r[data-save]').count(), 6);
    assert.equal(await page.locator('.drake-rolls .side-r.is-check').count(), 6);
    // на узкой плитке вместо переноса сокращение, полное слово остаётся подсказкой (engine/ui/fit-words.js)
    const con = page.locator('.drake-rolls .side-r[data-save="con"] .side-r-t');
    const word = (await con.innerText()).replace(/\u00ad/g, '');
    assert.ok(word === 'Телосложение' || (/^Телосл(ож)?\.$/.test(word) && await con.getAttribute('title') === 'Телосложение'), word);
    assert.deepEqual(await drawerBad(page), []);
    await page.screenshot({ path: join(OUT_DIR, `summon-rolls-${phone.file}.png`) });
    // спасбросок Ловкости: итог словами (лоток в этих проверках выключен, его проверка ниже)
    await page.locator('.drake-rolls .side-r[data-save="dex"]').click();
    await page.waitForSelector('.drake-rolls .sm-note');
    assert.match(await page.locator('.drake-rolls .sm-note').innerText(), /Спасбросок Ловкости: \d+/);
    // волк: Восприятие на нюх с преимуществом
    await openSum(page, 'drake', 'Волк');
    const nose = page.locator('.drawer .side-r[data-sense="smell"]');
    assert.match(await nose.innerText(), /на нюх/);
    await nose.click();
    await page.waitForSelector('.drawer .sm-note');
    assert.match(await page.locator('.drawer .sm-note').innerText(), /преимущество: Острые чувства/);
    if (phone.file === 'galaxy-s8') await page.screenshot({ path: join(OUT_DIR, `summon-rolls-wolf-${phone.file}.png`) });
    assert.deepEqual(errors, []);
    await ctx.close();
  });
}

test('спасбросок призванного катится кубиком на листе', async () => {
  const b = await launch({ tray: true });
  const ctx = await b.newContext(PHONES[2].options);
  const page = await ctx.newPage();
  const errors = watchErrors(page);
  await openSum(page, 'drake', 'Дрейк');
  await page.locator('.drake-rolls .side-r[data-save="wis"]').click();
  await page.locator('.r2-layer.is-open').waitFor();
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
  assert.equal(await page.evaluate(() => /** @type {any} */ (window).APP_SHEET.journal.hero.state.sum.length), 2);
  assert.equal(await page.locator('.drawer .side-r[data-save]').count(), 6);
  assert.equal(await page.locator('.drawer .side-r.is-check').count(), 0);
  assert.match(await page.locator('.drawer').innerText(), /проверок не делает/);
  await page.screenshot({ path: join(OUT_DIR, 'summon-rolls-echo.png') });
  await openSum(page, 'echo', 'Эхо', 'info');
  assert.match(await page.locator('.drawer').innerText(), /создание умения/);
  assert.deepEqual(errors, []);
  await ctx.close();
});
