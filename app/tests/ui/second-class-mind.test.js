// Второй класс руками человека, который передумывает и не знает правил (Алексей 2027-01-02: «чтобы в дальнейшем вообще
// никаких таких проблем не было»). Три причины, найденные такой игрой:
//  1. «Отдать другому классу» сначала снимало уровень, а потом спрашивало класс: закрыл окно — уровень молча пропал;
//  2. класс, который готовит заклинания на день (волшебник, жрец, друид, паладин, изобретатель), приходил с пустым днём:
//     шесть заклинаний в книге, а на «Бое» и в шторке ни одного и ни слова почему;
//  3. у старых уровней «Отдать другому классу» нет, и не сказано, куда идти.
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { startServer } from '../helpers/server.js';
import { launch, watchErrors, waitReady } from '../helpers/browser.js';
import { openLevel, levelAt, walkLevel } from '../helpers/level.js';
import { badTouch } from '../helpers/touch.js';
import { newHero, mixHero, C } from '../helpers/new-hero.js';
import { leveler } from '../../engine/create/levelup.js';

/** @type {Awaited<ReturnType<typeof startServer>>} */ let server;
/** @type {import('playwright').Browser} */ let browser;
before(async () => { server = await startServer(); browser = await launch(); });
after(async () => { await browser?.close(); await server?.close(); });

const MULTI = { house: { opt: { multi: true } } };
/** @param {any} h @param {{width: number, height: number}} [size] */
async function stand(h, size = { width: 390, height: 664 }) {
  const ctx = await browser.newContext({ viewport: size, hasTouch: true, isMobile: true, reducedMotion: 'reduce' });
  await ctx.addInitScript((x) => { /** @type {any} */ (globalThis).APP_STAND_HERO = x; }, h);
  const page = await ctx.newPage();
  const errors = watchErrors(page);
  await page.goto(`${server.appUrl}stand/sheet/?tab=char`);
  assert.equal(await waitReady(page), '1');
  return { page, done: async () => { assert.deepEqual(errors, []); await ctx.close(); } };
}
/** @typedef {import('playwright').Page} Page */
/** @param {Page} page @returns {Promise<any>} */
const hero = (page) => page.evaluate(() => structuredClone(/** @type {any} */ (globalThis).APP_SHEET.journal.hero));
/** @param {Page} page @returns {Promise<string[]>} */
const levels = async (page) => (await hero(page)).build.lv.map((/** @type {any} */ e) => e.cls);
const TOP = '.drawer.is-in:not(.is-behind)';
/** @param {Page} page */
const shut = async (page) => { await page.locator('.lv-x').click(); await page.locator('.lv-layer').waitFor({ state: 'hidden' }); };
/** Ступень «Пути героя». @param {Page} page @param {number} n */
async function stair(page, n) {
  if (!await page.locator(`${TOP} .pt-row`).count()) await page.locator('.hero-top .who').first().click();
  await page.locator(`${TOP} .pt-row[data-lvl="${n}"]`).click();
  await page.locator(`${TOP} .drawer-title`, { hasText: `${n} уровень` }).waitFor();
}
/** @param {Page} page @param {number} n */
async function give(page, n) {
  await stair(page, n);
  await page.locator(`[data-recls="${n}"]`).click();
  await page.locator('.lv-layer.is-open .lv-page').waitFor();
  assert.equal((await levelAt(page)).title, `Чей ${n} уровень?`);
}

test('начали отдавать уровень другому классу и закрыли на любом шаге: уровень, хиты и выборы прежние, начатое ждёт', async () => {
  const L = leveler(C.rules), h = mixHero(L, [['champion', 3]]);
  const { page, done } = await stand(h);
  const was = await hero(page);
  await give(page, 3);
  await page.locator('.lv-page [data-id="wizard"]').click();
  for (const step of ['new', 'wizard-cantrips', 'wizard-spellbook', 'end']) {
    const r = step === 'end' ? await walkLevel(page, { keep: true }) : await walkLevel(page, { stop: step });
    assert.equal(r.no, '', step);
    await shut(page);
    const now = await hero(page);
    assert.deepEqual([now.build, now.state], [was.build, was.state], `закрыли на «${step}»`);
    await give(page, 3);
    assert.equal(await page.locator('.lv-page [data-id="wizard"]').getAttribute('aria-pressed'), 'true', 'начатый класс ждёт');
  }
  assert.equal((await walkLevel(page, { day: true })).no, '');
  assert.deepEqual(await levels(page), ['fighter', 'fighter', 'wizard']);
  await page.locator(`${TOP} .drawer-title`, { hasText: 'Подготовка заклинаний' }).waitFor();
  await page.keyboard.press('Escape');
  await done();
});

test('взятый не тем классом уровень возвращается одним «Отменить», а не пропадает наполовину', async () => {
  const { page, done } = await stand(newHero('ranger', MULTI));
  await openLevel(page);
  assert.equal((await walkLevel(page)).no, '');
  const was = await hero(page);
  await give(page, 2);
  await page.locator('.lv-page [data-id="fighter"]').click();
  assert.equal((await walkLevel(page)).no, '');
  assert.deepEqual(await levels(page), ['ranger', 'fighter']);
  await page.locator('.hero-top').getByLabel(/^Отменить/).click();
  assert.deepEqual((await hero(page)).build, was.build);
  await done();
});

test('«Мастер разрешил» → «Переделать уровень» и закрыли: прежний уровень на месте', async () => {
  const { page, done } = await stand(mixHero(leveler(C.rules), [['champion', 3]]));
  await page.click('.hero-top .ft-gear');
  await page.click('.lr-door[data-door="gm"]');
  await page.locator(`${TOP} .pk-row[data-gm="cls"]`).click();
  await page.locator(`${TOP} .ft-card[data-id="bard"]`).click();
  await page.locator(`${TOP} [data-take="redo"]`).click();
  await page.locator('.lv-layer.is-open .lv-page').waitFor();
  assert.equal((await levelAt(page)).go, 'Дальше: бард');
  await shut(page);
  assert.deepEqual(await levels(page), ['fighter', 'fighter', 'fighter']);
  await done();
});

test('старый и первый уровень: сказано, какой уровень отдать, и кнопка ведёт к нему', async () => {
  for (const size of [{ width: 320, height: 568 }, { width: 390, height: 664 }]) {
    const { page, done } = await stand(mixHero(leveler(C.rules), [['champion', 4]]), size);
    for (const n of [2, 1]) {
      await stair(page, n);
      const text = (await page.locator(TOP).innerText()).replace(/\s+/g, ' ');
      assert.match(text, n > 1 ? /Нужен другой класс\? Отдайте ему последний уровень, 4-й\./ : /Первый класс у героя навсегда\. Нужен ещё один\? Отдайте ему последний уровень, 4-й\./);
      assert.deepEqual(await badTouch(page), []);
      await page.locator('[data-to-top="4"]').click();
      await page.locator('[data-recls="4"]').waitFor();
      await page.locator(`${TOP} .drawer-close, ${TOP} [aria-label="Закрыть"]`).first().click();
      await page.locator('.drawer-layer.is-open').waitFor({ state: 'hidden' });
    }
    await done();
  }
});

test('класс, который готовит заклинания, пришёл вторым: день собирают сразу, готовое видно; закрыли — шторка зовёт выбрать', async () => {
  const all = [...C.rules.classes.values()].filter((c) => ['prepared', 'book'].includes(c.cast?.kind)).map((c) => c.id);
  assert.deepEqual([...all].sort(), ['artificer', 'cleric', 'druid', 'paladin', 'wizard']);
  for (const cls of all) {
    const { page, done } = await stand(newHero('fighter', MULTI));
    await openLevel(page);
    if ((await levelAt(page)).kind !== 'class') await page.locator('.lv-whose').click();
    await page.locator(`.lv-page [data-id="${cls}"]`).click();
    assert.equal((await walkLevel(page, { day: true })).no, '', cls);
    // паладин колдует со 2 уровня класса: окно дня приходит вместе с ячейками
    if (cls === 'paladin') {
      assert.equal(await page.locator(`${TOP} .drawer-title`, { hasText: 'Подготовка' }).count(), 0);
      await openLevel(page);
      await page.locator('.lv-page [data-id="paladin"]').click();
      assert.equal((await walkLevel(page, { day: true })).no, '', cls);
    }
    const title = page.locator(`${TOP} .drawer-title`, { hasText: 'Подготовка заклинаний' });
    await title.waitFor();
    assert.deepEqual(await badTouch(page), []);
    await page.keyboard.press('Escape');
    await page.locator('.drawer.is-in').waitFor({ state: 'detached' }).catch(() => {});
    await page.evaluate(() => /** @type {any} */ (globalThis).APP_SHEET.openMagic?.() ?? /** @type {any} */ (globalThis).APP_SHEET.ctx?.openMagic());
    const day = page.locator('.m2-day').first();
    await day.waitFor();
    assert.match((await day.innerText()).replace(/\s+/g, ' '), /^Выбрать на день .+: 0 из \d+$/, cls);
    await day.click();
    await title.waitFor();
    const one = page.locator(`${TOP} .pr-cls [data-id]`).first(), id = await one.getAttribute('data-id');
    await one.click();
    await page.locator(`${TOP} .go`, { hasText: 'Готово' }).click();
    assert.deepEqual((await hero(page)).state.prep, { [cls]: [id] }, cls);
    await done();
  }
});
