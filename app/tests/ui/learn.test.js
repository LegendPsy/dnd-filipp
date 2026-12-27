// «Обучение» за «?» на портрете (Алексей 2026-12-26: «оставляем кнопку вопросика… и там будет обучение, не в настройках»).
// Сами уроки проходят learn-phone, learn-small, learn-tablet, learn-desk. Здесь окно, вход в урок и выход из него.
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { startServer } from '../helpers/server.js';
import { launch, watchErrors, waitReady } from '../helpers/browser.js';

/** @type {Awaited<ReturnType<typeof startServer>>} */ let server;
/** @type {import('playwright').Browser} */ let browser;
before(async () => { server = await startServer(); browser = await launch(); });
after(async () => { await browser?.close(); await server?.close(); });

const TOP = '.drawer.is-in:not(.is-behind)';
async function sheet(tab = 'fight') {
  const ctx = await browser.newContext({ viewport: { width: 390, height: 780 }, hasTouch: true, isMobile: true });
  const page = await ctx.newPage();
  const errors = watchErrors(page);
  await page.goto(server.appUrl + `stand/sheet/?tab=${tab}`);
  await waitReady(page);
  return { ctx, page, errors };
}

test('«?» открывает «Обучение», в «Настройках» его нет', async () => {
  const { ctx, page, errors } = await sheet();
  await page.tap('.hero-top .ft-help');
  await page.locator(`${TOP} .drawer-title`, { hasText: 'Обучение' }).waitFor();
  for (const n of ['Играть чародеем', 'Бой и броски', 'Понимать лист', 'Между боями']) assert.equal(await page.locator(`${TOP} .lr-door`, { hasText: n }).count(), 1, n);
  for (const t of await page.locator(`${TOP} .lr-door-run small`).allTextContents()) assert.match(t, /^0 из [1-9]\d*$/, 'пустая полоска видна сразу');
  await page.tap(`${TOP} .drawer-close`);
  await page.waitForSelector('.drawer-layer[hidden]', { state: 'attached' });
  await page.tap('.hero-top .ft-gear');
  await page.locator(`${TOP} .drawer-title`, { hasText: 'Настройки' }).waitFor();
  assert.doesNotMatch(String(await page.textContent(TOP)), /Обучение/);
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('«Обучение» опоздало: поверх окна, которое открыли следом, оно не встаёт', async () => {
  const { ctx, page, errors } = await sheet();
  /** @type {() => void} */ let go = () => {};
  const held = new Promise((r) => { go = () => r(null); });
  await page.route('**/learn/window.js*', async (r) => { await held; await r.continue(); });
  await page.tap('.hero-top .ft-help');
  await page.tap('.hero-top .ft-gear');
  const title = page.locator(`${TOP} .drawer-title`);
  await title.getByText('Настройки').waitFor();
  const came = page.waitForResponse('**/learn/window.js*');
  go();
  await came;
  await page.waitForTimeout(700);
  assert.equal(await title.textContent(), 'Настройки');
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('урок: чужое не нажимается, выход возвращает своего героя и список уроков', async () => {
  const { ctx, page, errors } = await sheet('bag');
  const name = await page.textContent('.hero-top .who');
  const keep = await page.evaluate(() => JSON.stringify({ ...localStorage, 'learn-done': null }));
  await page.tap('.hero-top .ft-help');
  await page.tap(`${TOP} [data-door="sheet"]`);
  await page.locator(`${TOP} .drawer-title`, { hasText: 'Понимать лист' }).waitFor();
  await page.locator(`${TOP} .mode-sw-b`, { hasText: 'Подсказки' }).tap();
  const step = page.locator(`${TOP} .lr-step`, { hasText: 'Цвет рамки' });
  if (!(await step.getAttribute('class'))?.includes('is-open')) await step.locator('.lr-name').tap();
  await step.locator('.go').tap();
  await page.waitForSelector('.learn-bar.is-on');
  assert.notEqual(await page.textContent('.hero-top .who'), name, 'в уроке пробный герой');
  await page.waitForTimeout(700);
  await page.touchscreen.tap(195, 330); // плитка «Боя», о которой шаг не говорит
  await page.waitForTimeout(400);
  assert.equal(await page.locator('.drawer.is-in').count(), 0, 'лишнее нажатие ничего не открыло');
  assert.equal(await page.getAttribute('.learn', 'data-step'), '1');
  await page.tap('.learn-x');
  await page.locator(`${TOP} .drawer-title`, { hasText: 'Понимать лист' }).waitFor();
  assert.equal(await page.getAttribute(`${TOP} .mode-sw-b.is-on`, 'data-mode'), 'signs', 'та же тема');
  assert.equal(await page.locator('.learn').count(), 0);
  assert.equal(await page.textContent('.hero-top .who'), name, 'свой герой на месте');
  assert.equal(await page.getAttribute('.sheet', 'data-tab'), 'bag', 'та же вкладка');
  await page.tap(`${TOP} .drawer-up`);
  await page.locator(`${TOP} .drawer-title`, { hasText: 'Обучение' }).waitFor();
  assert.equal(await page.evaluate(() => JSON.stringify({ ...localStorage, 'learn-done': null })), keep, 'настройки и запись героя не тронуты');
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('урок вписывания: негодное подсказывает, своё годное подкрепляет', async () => {
  const { ctx, page, errors } = await sheet();
  await page.evaluate(async (url) => {
    const [{ runLesson }, { lessonOf }, { standRules }] = await Promise.all([import(url + 'engine/ui/learn/run.js'), import(url + 'engine/ui/learn/plan.js'), import(url + 'stand/sheet/rules.js')]);
    runLesson(/** @type {HTMLElement} */ (document.getElementById('app')), { rules: standRules(), lesson: /** @type {any} */ (lessonOf('hurt')), onEnd: () => {} });
  }, server.appUrl);
  const words = page.locator('.learn-words'), step = (/** @type {number} */ n) => page.waitForSelector(`.learn[data-step="${n}"] .learn-bar.is-on`);
  await step(1);
  assert.match(await words.innerText(), /Сейчас хиты полные: 32/, 'сначала показывает, как было');
  await page.tap('.learn-next');
  await step(2);
  await page.tap('.vit-hp');
  await step(3);
  const field = page.locator('.drawer.is-in .fld-num');
  await field.tap();
  await page.keyboard.type('500');
  await words.getByText('Возьмите до 40').waitFor();
  assert.equal(await page.locator('.learn-next').count(), 0, 'дальше с таким числом нельзя');
  for (let k = 0; k < 3; k++) await page.keyboard.press('Backspace');
  await words.getByText('Возьмите до 40').waitFor({ state: 'detached' });
  await page.keyboard.type('14');
  await page.keyboard.press('Enter');
  await words.getByText('вы вписали «14»').waitFor();
  assert.equal(await page.getAttribute('.learn', 'data-step'), '3');
  await page.tap('.learn-next');
  await step(4);
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('просили нажать, а кнопка пропала сама: урок не держит игрока, шаг решается заново', async () => {
  // так бывает с «Читать целиком»: карточка ещё укладывалась, урок попросил нажать, а кнопка оказалась не нужна
  const { ctx, page, errors } = await sheet();
  await page.evaluate(async (url) => {
    const [{ runLesson }, { standRules }] = await Promise.all([import(url + 'engine/ui/learn/run.js'), import(url + 'stand/sheet/rules.js')]);
    const gone = () => !!(/** @type {any} */ (window).GONE), ac = '.vit-ac';
    /** @type {any} */ const lesson = { id: 'own', n: 'Проба', s: '', can: '', steps: [{ say: 'Нажмите щит', at: () => (gone() ? null : document.querySelector(ac)), act: 'tap', skip: gone }, { say: 'Дальше', at: '.vit-hp' }] };
    runLesson(/** @type {HTMLElement} */ (document.getElementById('app')), { rules: standRules(), lesson, onEnd: () => {} });
  }, server.appUrl);
  await page.waitForSelector('.learn[data-step="1"] .learn-bar.is-on');
  await page.evaluate(() => { /** @type {any} */ (window).GONE = true; /** @type {HTMLElement} */ (document.querySelector('.vit-ac')).style.display = 'none'; });
  await page.waitForSelector('.learn[data-step="2"] .learn-bar.is-on', { timeout: 4000 });
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('урок про «Оформление» переодевает лист, а после урока возвращается вид игрока', async () => {
  const { ctx, page, errors } = await sheet();
  /** @type {any} */ const way = await page.evaluate(async (url) => {
    const [{ lendSettings }, { saveLook, wearSkin, wholeLook }] = await Promise.all([import(url + 'engine/ui/learn/own.js'), import(url + 'engine/ui/skin.js')]);
    const now = () => [...document.documentElement.classList].find((c) => c.startsWith('lk-shield')) || 'cut';
    await wearSkin('wizard');
    const seen = [now()], give = lendSettings();
    seen.push(now());
    saveLook('', wholeLook('paladin'));
    await wearSkin('paladin');
    seen.push(now());
    give();
    return { seen, kept: localStorage.getItem('app-dress:') };
  }, server.appUrl);
  assert.deepEqual(way, { seen: ['lk-shield-wizard', 'lk-shield-wizard', 'lk-shield-paladin'], kept: null });
  await page.waitForFunction(() => document.documentElement.classList.contains('lk-shield-wizard'));
  assert.deepEqual(errors, []);
  await ctx.close();
});
