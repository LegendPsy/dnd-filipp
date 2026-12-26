// Справка по нажатию (Алексей 2026-12-14): «я забыл, что на меня наложили — хочу нажать на название и почитать
// развёрнуто; в описании нажать на „без сознания“ — и снова описание; „Назад“ ровно на шаг».
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { join } from 'node:path';
import { startServer } from '../helpers/server.js';
import { launch, watchErrors, waitReady, OUT_DIR, closedItself, still } from '../helpers/browser.js';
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

const SE = PHONES.find((p) => p.file === 'iphone-se') ?? PHONES[0];
/** Слово отвечает подсказкой у слова; «Подробнее» открывает страницу правила. @param {import('playwright').Page} page */
const hintMore = async (page) => {
  await page.locator('.card-hint.is-in').waitFor();
  await page.waitForTimeout(350); // подсказка раскрылась
  await page.locator('.card-hint.is-in .card-hint-more').click();
};
/** @param {import('playwright').Page} page */
const title = (page) => page.textContent('.drawer-title');

/** Отметили, и окно ушло само; что действует, открывают плиткой «Действует сейчас». @param {import('playwright').Page} page */
async function nowAgain(page) {
  await closedItself(page);
  await still(page);
  await page.locator('.ft-now').first().click();
}

test('«Действует сейчас»: название наложенного открывает описание, в нём слова нажимаются, «Назад» по шагу', async () => {
  const ctx = await browser.newContext(SE.options);
  const page = await ctx.newPage();
  const errors = watchErrors(page);
  await page.goto(server.appUrl + 'stand/sheet/?tab=fight');
  assert.equal(await waitReady(page), '1');

  // на меня наложили Благословение
  await page.locator('.foot-onme').click();
  await page.locator('.drawer .ft-bact[data-onme="bless"] .ft-bact-h').click();
  await page.locator('.drawer .go', { hasText: 'Наложено на меня' }).click();
  await nowAgain(page);
  const card = page.locator('.drawer .ft-act', { hasText: 'Благословение' }).first();
  await card.waitFor();
  assert.equal(await title(page), 'Действует сейчас');

  // название — кнопка справки
  const name = card.locator('.desc-link');
  assert.equal(await name.textContent(), 'Благословение');
  await name.click();
  await page.waitForFunction(() => document.querySelector('.drawer-title')?.textContent === 'Благословение');
  const text = await page.locator('.drawer-body').innerText();
  assert.match(text, /к4/, 'полное описание заклинания');
  assert.match(text, /Длительность/, 'основа заклинания строками');
  await page.screenshot({ path: join(OUT_DIR, 'desc-1-bless.png') });

  // в описании концентрация — правило по нажатию
  const conc = page.locator('.drawer-body [data-desc="rule:conc"]').first();
  if (await conc.count()) {
    await conc.click();
    await hintMore(page);
    await page.waitForFunction(() => document.querySelector('.drawer-title')?.textContent === 'Концентрация');
    // на странице правила его собственное слово не нажимается (никуда не ведёт)
    assert.equal(await page.locator('.drawer-body [data-desc="rule:conc"]').count(), 0);
    await page.tap('.drawer-up');
    assert.equal(await title(page), 'Благословение');
  }
  await page.tap('.drawer-up');
  assert.equal(await title(page), 'Действует сейчас');
  // дальше «Назад» ведёт туда, откуда пришли в «Действует сейчас» (это уже не справка)
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('подсказка у слова не гаснет от прокрутки, которая закончилась до нажатия; уехало слово — гаснет', async () => {
  const ctx = await browser.newContext(SE.options);
  const page = await ctx.newPage();
  await page.goto(server.appUrl + 'stand/sheet/?tab=fight');
  assert.equal(await waitReady(page), '1');
  await page.locator('.foot-onme').click();
  await page.locator('.drawer .ft-bact[data-onme="bless"] .ft-bact-h').click();
  await page.locator('.drawer .go', { hasText: 'Наложено на меня' }).click();
  await nowAgain(page);
  await page.locator('.drawer .ft-act', { hasText: 'Благословение' }).first().locator('.desc-link').click();
  await page.waitForFunction(() => document.querySelector('.drawer-title')?.textContent === 'Благословение');
  await page.locator('.drawer-body [data-desc="rule:conc"]').first().waitFor();
  // событие прокрутки браузер присылает позже самой прокрутки: на медленном телефоне оно приходит уже после нажатия
  const open = await page.evaluate(async () => {
    const w = /** @type {HTMLElement} */ (document.querySelector('.drawer-body [data-desc="rule:conc"]'));
    w.click();
    document.querySelector('.drawer-body')?.dispatchEvent(new Event('scroll'));
    await new Promise((r) => setTimeout(r, 400));
    return document.querySelectorAll('.card-hint.is-in').length;
  });
  assert.equal(open, 1, 'слово на месте — подсказка на месте');
  const left = await page.evaluate(async () => {
    const w = /** @type {HTMLElement} */ (document.querySelector('.drawer-body [data-desc="rule:conc"]'));
    w.style.position = 'relative'; w.style.top = '30px'; // слово уехало от подсказки
    document.querySelector('.drawer-body')?.dispatchEvent(new Event('scroll'));
    await new Promise((r) => setTimeout(r, 400));
    return document.querySelectorAll('.card-hint.is-in').length;
  });
  assert.equal(left, 0, 'слово уехало — подсказка ушла');
  await ctx.close();
});

test('состояние на герое в «Действует сейчас» открывает своё правило', async () => {
  const ctx = await browser.newContext(SE.options);
  const page = await ctx.newPage();
  const errors = watchErrors(page);
  await page.goto(server.appUrl + 'stand/sheet/?tab=fight');
  assert.equal(await waitReady(page), '1');
  await page.locator('.foot-onme').click();
  await page.locator('.drawer .ft-bact[data-onme="hold-person"] .ft-bact-h').click();
  await page.locator('.drawer .go', { hasText: 'Наложено на меня' }).click();
  await nowAgain(page);
  const card = page.locator('.drawer .ft-act', { hasText: 'Парализованный' });
  await card.waitFor();
  await card.locator('.desc-link').click();
  await hintMore(page);
  await page.waitForFunction(() => document.querySelector('.drawer-title')?.textContent === 'Парализованный');
  // в правиле «Парализованный» есть «недееспособный» — ещё шаг вглубь
  await page.locator('.drawer-body [data-tip="incapacitated"]').first().click();
  await hintMore(page);
  await page.waitForFunction(() => document.querySelector('.drawer-title')?.textContent === 'Недееспособный');
  await page.tap('.drawer-up');
  assert.equal(await title(page), 'Парализованный');
  await page.tap('.drawer-up');
  assert.equal(await title(page), 'Действует сейчас');
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('«Название» в кавычках и правила словами в тексте нажимаются; незнакомое в кавычках — простой текст', async () => {
  const ctx = await browser.newContext(SE.options);
  const page = await ctx.newPage();
  const errors = watchErrors(page);
  await page.goto(server.appUrl + 'stand/sheet/?tab=fight');
  assert.equal(await waitReady(page), '1');
  const got = await page.evaluate(async (url) => {
    const m = await import(url);
    const box = document.createElement('div');
    box.append(m.markText('Не рассеивается заклинанием «Рассеивание магии», держится концентрацией; «Неведомое слово» и «отравленный» — до короткого отдыха, Атака по возможности.'));
    return [...box.querySelectorAll('[data-desc], [data-tip]')].map((n) => /** @type {HTMLElement} */ (n).dataset.desc || 'tip:' + /** @type {HTMLElement} */ (n).dataset.tip);
  }, server.appUrl + 'engine/ui/marks.js');
  assert.ok(got.includes('spell:dispel-magic'), got.join(' '));
  assert.ok(got.includes('rule:conc'), got.join(' '));
  assert.ok(got.includes('tip:poisoned'), got.join(' '));
  assert.ok(got.includes('rule:short'), got.join(' '));
  assert.ok(got.includes('rule:opportunity'), got.join(' '));
  assert.equal(got.length, 5, got.join(' '));
  assert.deepEqual(errors, []);
  await ctx.close();
});
