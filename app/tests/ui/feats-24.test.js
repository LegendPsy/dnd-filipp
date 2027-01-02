// @ts-check
// Черты 2024 года на экране: то, чего в окнах раньше не было.
//  — «Бдительный»: обмен инициативой предлагает само окно броска, число союзника вписывают там же;
//  — «Дар боевого мастерства»: после «Мимо» промах становится попаданием, дальше сразу урон;
//  — «Ходок туманов»: окно отдыха спрашивает, далеко ли прошлый ночлег;
//  — «Ремесленник»: поделка лежит в сумке и сама говорит, когда развалится.
// Числа и сроки — tests/rules/feats-24*.test.js.
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { launch, waitReady, watchErrors } from '../helpers/browser.js';
import { startServer } from '../helpers/server.js';
import { PHONES } from '../helpers/phones.js';
import { hero, run, FIGHT } from '../rules/feats24-hero.js';

/** @type {Awaited<ReturnType<typeof startServer>>} */ let server;
/** @type {import('playwright').Browser} */ let browser;
before(async () => { [server, browser] = await Promise.all([startServer(), launch({ tray: true, leave: true })]); });
after(async () => { await browser?.close(); await server?.close(); });

const top = '.drawer.is-in:not(.is-behind)';
/** @param {any} h @param {string} [tab] */
async function open(h, tab = 'fight') {
  const ctx = await browser.newContext({ ...PHONES[0].options, serviceWorkers: 'block', reducedMotion: 'reduce' });
  ctx.setDefaultTimeout(8000);
  await ctx.addInitScript((x) => { /** @type {any} */ (globalThis).APP_STAND_HERO = x; }, h);
  const page = await ctx.newPage(), errors = watchErrors(page);
  await page.goto(`${server.appUrl}stand/sheet/?tab=${tab}&roll=auto`, { timeout: 30_000 });
  await waitReady(page);
  return { page, done: async () => { assert.deepEqual(errors, []); await ctx.close(); } };
}
const state = (/** @type {import('playwright').Page} */ page) => page.evaluate(() => /** @type {any} */ (globalThis).APP_SHEET.journal.hero.state);
/** Кнопка или плитка целиком на экране и не мельче 44. @param {import('playwright').Locator} x @param {import('playwright').Page} page */
async function onScreen(x, page) {
  const b = await x.boundingBox(), v = /** @type {any} */ (page.viewportSize());
  assert.ok(b && b.x >= 0 && b.y >= 0 && b.x + b.width <= v.width + 1 && b.y + b.height <= v.height + 1 && b.height >= 43, `на экране: ${JSON.stringify(b)}`);
}

test('«Бдительный»: после броска инициативы обмен с союзником стоит в окне броска; без числа не уходит', async () => {
  const { page, done } = await open(hero('alert'));
  await page.locator('.ft-start').click();
  await page.getByText('Бросить инициативу').click();
  const swap = page.locator('.tb-more-i', { hasText: 'поменяться' });
  await swap.waitFor();
  await onScreen(swap, page);
  await swap.click();
  const go = page.locator('.tb-apply'), num = page.locator('.ft-num .fld-num');
  await onScreen(num, page);
  await onScreen(go, page);
  await go.click();
  assert.match(await page.locator('.tb-no').innerText(), /Впишите число/);
  const was = (await state(page)).turn.init;
  await num.fill('27');
  await go.click();
  await page.waitForFunction((n) => document.body.innerText.includes(`ваша инициатива 27, у союзника ${n}`), was);
  assert.equal((await state(page)).turn.init, 27);
  assert.equal(await page.locator('.tb-more-i', { hasText: 'поменяться' }).count(), 0, 'второй раз не предлагает');
  await done();
});

test('«Новобранец»: инициативу бросают из левой шторки, клич стоит в том же окне броска', async () => {
  const { page, done } = await open(hero('purple-dragon-rook', { picks: { 'purple-dragon-rook-skill': ['insight'] } }));
  await page.locator('.ft-start').click();
  await page.evaluate(() => /** @type {any} */ (globalThis).APP_SHEET.ctx.openSide());
  await page.locator('.side-layer.is-open').waitFor();
  await page.locator('.s2-top .side-r, .s2-top button').first().click();
  await page.locator('.tb-more-i', { hasText: 'Клич' }).click();
  await page.locator('.tb-apply').click();
  await page.waitForFunction(() => /** @type {any} */ (globalThis).APP_SHEET.journal.hero.state.res?.['rook-rallying-cry'] === 1);
  await done();
});

test('«Дар боевого мастерства»: «Мимо», дар, и сразу бросок урона', async () => {
  const h = run(hero('boon-of-combat-prowess', { ab: 'str', n: 19, items: [['longsword', 'main']] }), FIGHT).hero;
  const { page, done } = await open(h);
  await page.locator('.ft-card', { hasText: 'Длинный меч' }).first().click();
  await page.locator(`${top} .go`).last().click();
  const miss = page.getByText('Мимо', { exact: true }).locator('visible=true');
  await miss.or(page.getByText('Критическое попадание')).first().waitFor();
  // 20 на кубике (1 из 20; чемпиона тут нет): промаха не бывает, показывать нечего
  if (!await miss.count()) { await done(); return; }
  await miss.click();
  const boon = page.locator('.tb-more-i', { hasText: 'Дар боевого' });
  await boon.waitFor();
  assert.doesNotMatch(await boon.innerText(), /провал/);
  await boon.click();
  await page.locator('.tb-apply').click();
  await page.getByText('Бросить урон').locator('visible=true').first().waitFor();
  await page.waitForFunction(() => document.body.innerText.includes('Промах стал попаданием'));
  await done();
});

test('«Ходок туманов»: окно отдыха говорит про спасбросок рядом с ночлегом, вдали его нет', async () => {
  const { page, done } = await open(hero('mist-walker'));
  await page.locator('.rest-moon').first().click();
  await page.locator(`${top} .rs-tile[data-rest=short]`).click();
  const far = page.locator(`${top} .mode-sw-b`, { hasText: 'Дальше' });
  await onScreen(far, page);
  assert.match(await page.innerText(top), /сначала спасбросок Телосложения, Сл \d+/);
  await far.click();
  assert.match(await page.innerText(top), /отдых обычный/);
  await done();
});

test('«Ремесленник»: поделка в сумке сама говорит, когда развалится', async () => {
  let h = hero('crafter', { picks: { 'crafter-tools': ['carpenters-tools', 'smiths-tools', 'leatherworkers-tools'] }, items: [['smiths-tools']] });
  h = run(h, [{ t: 'rest.long' }, { t: 'use', act: 'crafter-make', opts: { give: 'grappling-hook' } }]).hero;
  const { page, done } = await open(h, 'bag');
  await page.locator('.tab-body, main').first().getByText('Крюк-кошка').first().click();
  await page.locator(top).getByText('Ваша поделка: развалится').waitFor();
  await done();
});
