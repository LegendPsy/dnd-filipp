// Путь выбора второго класса: какой класс нажали, такой у героя и появился. «Нажала Бард, выбрала заклинания, готово»
// (Алексей 2027-01-02); отдельного шага «разрешить» нет, слово мастера записывает сам взятый уровень.
// Поломка 2027-01-02: мастер разрешил барда, игрок «всё повыбирала», а второй уровень остался следопытом. Причины:
//  1. нажали на класс, которого пока нельзя, — выбранным молча оставался свой, и зелёная «Дальше» вела в него;
//  2. «Мастер разрешил» → «Второй класс» ставил галочку «Бард» и молчал, что уровня барда нет;
//  3. отменили уровень ради второго класса — окно открывалось на ответах прежнего класса.
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { startServer } from '../helpers/server.js';
import { launch, watchErrors, waitReady } from '../helpers/browser.js';
import { openLevel, levelAt, walkLevel } from '../helpers/level.js';
import { badTouch } from '../helpers/touch.js';
import { newHero, C } from '../helpers/new-hero.js';

/** @type {Awaited<ReturnType<typeof startServer>>} */ let server;
/** @type {import('playwright').Browser} */ let browser;
before(async () => { server = await startServer(); browser = await launch(); });
after(async () => { await browser?.close(); await server?.close(); });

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
/** Классы взятых уровней. @param {import('playwright').Page} page @returns {Promise<string[]>} */
const levels = (page) => page.evaluate(() => /** @type {any} */ (globalThis).APP_SHEET.journal.hero.build.lv.map((/** @type {any} */ e) => e.cls));
/** @param {import('playwright').Locator} l */
const words = async (l) => (await l.innerText()).replace(/\s+/g, ' ').trim();
const TOP = '.drawer.is-in:not(.is-behind)';
/** Следопыт 1 уровня, Харизма 8. @param {boolean} [multi] второй класс за столом берут */
const ranger = (multi = false) => newHero('ranger', multi ? { house: { opt: { multi: true } } } : {});
/** @param {import('playwright').Page} page */
const shut = async (page) => { await page.locator('.lv-x').click(); await page.locator('.lv-layer').waitFor({ state: 'hidden' }); };
/** Страница «Второй класс» в «Мастер разрешил». @param {import('playwright').Page} page */
async function gmPage(page) {
  await page.click('.hero-top .ft-gear');
  await page.click('.lr-door[data-door="gm"]');
  await page.locator(`${TOP} .pk-row[data-gm="cls"]`).click();
  await page.locator(`${TOP} .drawer-title`, { hasText: 'Второй класс' }).waitFor();
}

/** Классы и решения мастера о классах. @param {import('playwright').Page} page @returns {Promise<any>} */
const gmNow = (page) => page.evaluate(() => /** @type {any} */ (globalThis).APP_SHEET.journal.hero.build.gm || null);

test('нажали «Бард» при Харизме 8, выбрали заклинания — готово: слово мастера пишется само, вместе с уровнем', async () => {
  const { page, done } = await stand(ranger());
  const bard = page.locator('.lv-page [data-id="bard"]'), mine = page.locator('.lv-page [data-id="ranger"]'), go = page.locator('.lv-dock .lv-go');
  await openLevel(page);
  await page.locator('.lv-whose').click();
  assert.equal(await words(go), 'Дальше: следопыт', 'кнопка называет класс');
  await bard.click();
  assert.deepEqual([await bard.getAttribute('aria-pressed'), await mine.getAttribute('aria-pressed')], ['true', 'false']);
  assert.match(await words(page.locator('.lv-dock')), /По книге нужно: Харизма 13 \(у вас 8\)\. Мастер разрешил\? Тогда берите\. Дальше: бард$/);
  assert.deepEqual(await badTouch(page), []);
  // закрыли посередине: класс на месте, а разрешения без уровня не осталось
  await shut(page);
  assert.equal(await gmNow(page), null);
  await openLevel(page);
  assert.equal(await words(go), 'Дальше: бард');
  assert.equal((await walkLevel(page, { keep: true })).no, '');
  assert.equal(await words(go), 'Взять 2 уровень: бард');
  await go.click();
  await page.locator('.lv-layer').waitFor({ state: 'hidden' });
  assert.deepEqual(await levels(page), ['ranger', 'bard']);
  assert.deepEqual(await gmNow(page), [{ k: 'cls', id: 'bard', v: 1, at: 1 }]);
  await done();
});

test('«Мастер разрешил» → «Второй класс»: нажали на класс — и сразу берут его уровень, новый или вместо последнего', async () => {
  for (const size of [{ width: 320, height: 568 }, { width: 390, height: 664 }]) {
    const { page, done } = await stand(ranger(), size);
    await openLevel(page);
    assert.equal((await walkLevel(page)).no, '');
    assert.deepEqual(await levels(page), ['ranger', 'ranger']);
    await gmPage(page);
    await page.locator(`${TOP} .ft-card[data-id="bard"]`).click();
    const redo = page.locator(`${TOP} [data-take="redo"]`);
    assert.match(await words(redo), /^Переделать 2 уровень Станет: Следопыт 1, бард 1 Уйдёт: Боевой стиль, .* Придёт: .*вдохновение барда.*заговоры: 2, заклинания: 4$/);
    assert.match(await words(page.locator(`${TOP} [data-take="new"]`)), /^Взять новый, 3 уровень Станет: Следопыт 2, бард 1 /);
    assert.deepEqual(await badTouch(page), []);
    await redo.click();
    await page.locator('.lv-layer.is-open .lv-page').waitFor();
    assert.equal((await levelAt(page)).go, 'Дальше: бард');
    assert.equal((await walkLevel(page)).no, '');
    assert.deepEqual(await levels(page), ['ranger', 'bard']);
    await gmPage(page);
    assert.match(await words(page.locator(TOP)), /Взяты по слову мастера Бард мастер разрешил/);
    await done();
  }
});

test('разрешили раньше, а уровня нет (запись до 2027-01-02): сказано «не взят», нажал — взял', async () => {
  const h = ranger(true);
  h.build.gm = [{ k: 'cls', id: 'bard', v: 1, at: 1 }];
  const { page, done } = await stand(h);
  await gmPage(page);
  const bard = page.locator(`${TOP} .ft-card[data-id="bard"]`);
  assert.equal(await words(bard), 'Бард разрешён, не взят');
  await bard.click();
  await page.locator(`${TOP} [data-take="new"]`).click();
  await page.locator('.lv-layer.is-open .lv-page').waitFor();
  assert.equal((await walkLevel(page)).no, '');
  assert.deepEqual(await levels(page), ['ranger', 'bard']);
  await done();
});

test('взяли не тем классом: на ступени «Пути героя» уровень отдают другому', async () => {
  const { page, done } = await stand(ranger());
  await openLevel(page);
  assert.equal((await walkLevel(page)).no, '');
  await page.locator('.hero-top .who').first().click();
  await page.locator('.pt-row[data-lvl="2"]').click();
  await page.locator('[data-recls="2"]').click();
  await page.getByText('Выбрать класс', { exact: true }).last().click();
  await page.locator('.lv-layer.is-open .lv-page').waitFor();
  assert.equal((await levelAt(page)).title, 'Чей 2 уровень?');
  await page.locator('.lv-page [data-id="bard"]').click();
  assert.equal((await walkLevel(page)).no, '');
  assert.deepEqual(await levels(page), ['ranger', 'bard']);
  await done();
});

test('уровень отменили: где второй класс берут, снова спрашивают «чей», прежние ответы ждут у своего класса', async () => {
  const { page, done } = await stand(ranger(true));
  await openLevel(page);
  assert.equal((await walkLevel(page)).no, '');
  await page.locator('.hero-top .who').first().click();
  await page.locator('.pt-down').click();
  await page.getByText('Отменить уровень', { exact: true }).last().click();
  await page.locator('.pt-note').waitFor();
  await page.locator('.pt-acts .lv-go').click();
  await page.locator('.lv-layer.is-open .lv-page').waitFor();
  assert.equal((await levelAt(page)).title, 'Чей 2 уровень?');
  await page.locator('.lv-page [data-id="druid"]').click();
  await page.locator('.lv-page [data-id="ranger"]').click();
  await page.locator('.lv-dock .lv-go').click();
  assert.equal((await levelAt(page)).wait, false, 'хиты следопыта уже выбраны');
  await done();
});

test('любой второй класс: какой нажали, такой и взяли; имя на кнопке помещается на узком телефоне', async () => {
  const all = [...C.rules.classes.keys()];
  for (const cls of all) {
    const { page, done } = await stand(newHero(cls === 'fighter' ? 'rogue' : 'fighter', { house: { opt: { multi: true } } }), { width: 320, height: 568 });
    const first = (await levels(page))[0];
    await openLevel(page);
    await page.locator('.lv-whose').click();
    const t = page.locator(`.lv-page [data-id="${cls}"]`);
    await t.click();
    assert.equal((await walkLevel(page, { keep: true })).no, '', cls);
    const go = page.locator('.lv-dock .lv-go');
    assert.equal(await words(go), `Взять 2 уровень: ${C.rules.classes.get(cls).n.toLowerCase()}`);
    assert.ok(await go.evaluate((e) => e.scrollWidth <= e.clientWidth + 1 && e.getBoundingClientRect().right <= innerWidth), `${cls}: слова помещаются`);
    await go.click();
    await page.locator('.lv-layer').waitFor({ state: 'hidden' });
    assert.deepEqual(await levels(page), [first, cls]);
    await done();
  }
});
