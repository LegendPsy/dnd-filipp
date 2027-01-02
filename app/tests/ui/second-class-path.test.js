// Путь выбора второго класса: чего игрок хотел, то у героя и появилось, а если нельзя — ему это сказано, и дальше не пускают.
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

test('нажали на класс, которого пока нельзя: не выбран никакой, уровень своего класса молча не взять', async () => {
  const { page, done } = await stand(ranger());
  const bard = page.locator('.lv-page [data-id="bard"]'), mine = page.locator('.lv-page [data-id="ranger"]'), go = page.locator('.lv-dock .lv-go');
  await openLevel(page);
  await page.locator('.lv-whose').click();
  assert.equal(await words(go), 'Дальше: следопыт', 'кнопка называет класс');
  await bard.click({ force: true });
  assert.equal(await mine.getAttribute('aria-pressed'), 'false');
  assert.equal(await words(go), 'Выберите класс');
  await go.click();
  assert.equal((await levelAt(page)).kind, 'class', 'дальше не пускает');
  // обошли узлом дорожки и ответили на всё: «Взять» всё равно вернёт к вопросу
  await page.locator('.lv-way .st-node[data-step="new"]').click();
  await page.locator('.lv-two .ft-card', { hasText: 'Среднее' }).click();
  for (let i = 0; i < 12 && (await levelAt(page)).kind !== 'class'; i++) {
    const at = await levelAt(page);
    if (at.wait) await page.locator('.lv-page [data-id]:not(.is-on):not(.is-off)').first().click(); else await go.click();
  }
  assert.equal((await levelAt(page)).kind, 'class');
  assert.deepEqual(await levels(page), ['ranger']);
  // вышли посередине: вопрос ждёт
  await shut(page);
  await openLevel(page);
  await page.locator('.lv-way .st-node[data-step="class"]').click();
  assert.match(await words(page.locator('.lv-dock')), /^Бард\. Нужно: Харизма 13/);
  // передумали и взяли свой: это выбор, и он слышен
  await mine.click();
  assert.equal(await words(go), 'Дальше: следопыт');
  await bard.click({ force: true });
  await page.locator('.lv-dock .lv-link[data-allow="cls"]').click();
  assert.equal(await words(go), 'Дальше: бард');
  assert.equal((await walkLevel(page, { keep: true })).no, '');
  assert.equal(await words(go), 'Взять 2 уровень: бард');
  await go.click();
  await page.locator('.lv-layer').waitFor({ state: 'hidden' });
  assert.deepEqual(await levels(page), ['ranger', 'bard']);
  await done();
});

test('хотели барда, разрешили его в «Настройках»: окно уровня открывается уже с ним', async () => {
  const { page, done } = await stand(ranger(true));
  await openLevel(page);
  await page.locator('.lv-whose').click();
  await page.locator('.lv-page [data-id="bard"]').click({ force: true });
  await shut(page);
  await gmPage(page);
  await page.locator(`${TOP} .ft-card[data-id="bard"]`).click();
  assert.match(await words(page.locator(`${TOP} .gm-next`)), /^Бард: мастер разрешил, но уровня у героя ещё нет\. .* Взять 2 уровень$/);
  await page.locator(`${TOP} .gm-next .lv-go`).click();
  await page.locator('.lv-layer.is-open .lv-page').waitFor();
  assert.equal((await levelAt(page)).go, 'Дальше: бард');
  await done();
});

test('«Мастер разрешил» → «Второй класс»: сказано, что уровня ещё нет, и взятый уровень переделывают на месте', async () => {
  for (const size of [{ width: 320, height: 568 }, { width: 390, height: 664 }]) {
    const { page, done } = await stand(ranger(), size);
    await openLevel(page);
    assert.equal((await walkLevel(page)).no, '');
    assert.deepEqual(await levels(page), ['ranger', 'ranger']);
    await gmPage(page);
    await page.locator(`${TOP} .go`, { hasText: 'Мастер разрешил' }).click(); // правила «второй класс» ещё не включали
    await page.locator(`${TOP} .ft-card[data-id="bard"]`).click();
    assert.deepEqual(await badTouch(page), []);
    for (const b of await page.locator(`${TOP} .gm-next .go`).all()) assert.ok(await b.evaluate((e) => e.scrollWidth <= e.clientWidth + 1), 'слова помещаются');
    await page.locator(`${TOP} .gm-next .pt-down`).click();
    await page.getByText('Переделать', { exact: true }).last().click();
    await page.locator('.lv-layer.is-open .lv-page').waitFor();
    assert.deepEqual(await levels(page), ['ranger']);
    assert.equal((await levelAt(page)).go, 'Дальше: бард');
    assert.equal((await walkLevel(page)).no, '');
    assert.deepEqual(await levels(page), ['ranger', 'bard']);
    await gmPage(page);
    assert.doesNotMatch(await words(page.locator(`${TOP}`)), /уровня у героя ещё нет/);
    await done();
  }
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
    await t.click({ force: true });
    if (await t.getAttribute('aria-disabled')) await page.locator('.lv-dock .lv-link[data-allow="cls"]').click();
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
