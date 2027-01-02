// Герой начинает не с 1 уровня (ui/create/raise.js): вопрос в создании, потом уровни подряд в одном окне.
//  — пока не взят последний, листа не видно нигде: ни на телефоне, ни на широком экране (Алексей 2026-12-27: «я нажал с
//    3-го уровня, а мне открылся 1-го»); рядом на широком «Ваш герой»; лист открывается сразу на выбранном уровне;
//  — перезагрузка посреди уровней открывает то же место; «Назад» ведёт по уровням до самого создания; кость хитов бросают;
//  — готовящий заклинания выбирает их в конце под новый уровень;
//  — второй класс, который мастер разрешил и без 13, на месте и после нового ответа в создании.
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { join } from 'node:path';
import { startServer } from '../helpers/server.js';
import { launch, watchErrors, waitReady, OUT_DIR } from '../helpers/browser.js';
import { PHONES } from '../helpers/phones.js';
import { walkLevel } from '../helpers/level.js';
import { creator } from '../../engine/create/create.js';
import { rules2014 } from '../../rules/2014/index.js';
import { quick } from '../../rules/2014/create/quick.js';

/** @typedef {import('playwright').Page} Page */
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

const SMALL = /** @type {any} */ (PHONES.find((p) => /se/i.test(p.file)) || PHONES[0]).options;
const C = creator(rules2014(), { quick });

/** Черновик, где отвечено всё, кроме уровня. @param {string} cls @param {number} lvl */
function draft(cls, lvl) {
  let d = C.answer(C.start(), 'level', lvl);
  for (let i = 0; i < 160; i++) {
    const q = C.questions(d).find((x) => x.need && !x.done);
    if (!q) return d;
    const ok = q.options.filter((x) => x.ok).map((x) => x.id);
    const v = q.id === 'class' ? cls : q.kind === 'text' ? 'Мирра' : q.kind === 'yesno' ? true : q.rec ?? (q.kind === 'plus' ? Object.fromEntries(ok.slice(0, q.n).map((x) => [x, 1])) : q.n > 1 ? ok.slice(0, q.n) : ok[0]);
    d = C.answer(d, q.id, v);
  }
  throw new Error('черновик не собрался');
}

/** @param {any} options @param {any} saved */
async function open(options, saved, b = browser) {
  const ctx = await b.newContext(options);
  const page = await ctx.newPage();
  page.setDefaultTimeout(12000);
  const errors = watchErrors(page);
  await page.addInitScript((s) => { if (!localStorage.getItem('app-create-draft') && !sessionStorage.getItem('put')) { localStorage.setItem('app-create-draft', s); sessionStorage.setItem('put', '1'); } }, JSON.stringify(saved));
  await page.goto(server.appUrl + 'stand/create/');
  assert.equal(await waitReady(page), '1');
  return { ctx, page, errors };
}
/** @param {Page} page */
const title = (page) => page.locator('.lv-title .step-h-n').innerText();
/** Видно ли хоть что-то от листа. @param {Page} page */
const sheetSeen = (page) => page.evaluate(() => [...document.querySelectorAll('.sheet-pane, .hero-top, .tabbar, .w-hero, .w-right')].filter((x) => /** @type {any} */ (x).checkVisibility({ visibilityProperty: true })).map((x) => x.className));
/** Не вылезло ли что за край и на месте ли кнопки. @param {Page} page */
const layout = (page) => page.evaluate(() => {
  const bad = [];
  if (document.documentElement.scrollWidth > innerWidth + 1 || document.documentElement.scrollHeight > innerHeight + 1) bad.push('страница прокручивается');
  for (const e of document.querySelectorAll('.lv-title > *, .lv-way, .lv-acts, .lv-acts > *')) {
    const r = e.getBoundingClientRect();
    if (r.left < -.5 || r.right > innerWidth + .5 || r.bottom > innerHeight + .5) bad.push('за краем: ' + e.className);
  }
  const t = document.querySelector('.lv-title .step-h')?.getBoundingClientRect(), m = document.querySelector('.lv-title .mk-menu')?.getBoundingClientRect();
  if (t && m && t.right > m.left + .5) bad.push('заголовок под кнопкой «В меню»');
  if (t && m && t.width < m.width) bad.push('кнопка «В меню» шире заголовка');
  return bad;
});

/** Дойти до «Взять», отвечая первым, что годится. @param {Page} page @param {string[]} bad */
async function answer(page, bad) {
  const r = await walkLevel(page, { keep: true, each: async () => { bad.push(...await layout(page), ...(await sheetSeen(page)).map((x) => 'виден лист: ' + x)); } });
  assert.equal(r.no, '');
}
/** Взять уровень и дождаться следующего. @param {Page} page */
async function take(page) {
  const was = await page.locator('.lv').getAttribute('aria-label');
  await page.locator('.lv-go').click();
  await page.waitForFunction((x) => !document.querySelector('.lv') || document.querySelector('.drawer-layer.is-open') || (document.querySelector('.lv')?.getAttribute('aria-label') !== x && !document.querySelector('.lv-layer.is-taking')), was);
}

for (const [where, options] of /** @type {[string, any][]} */ ([['маленький телефон', SMALL], ['планшет стоя', { viewport: { width: 820, height: 1180 } }], ['компьютер', { viewport: { width: 1360, height: 800 } }]])) {
  test(`чародей с 3 уровня, ${where}: листа не видно до конца, открывается сразу 3 уровень`, async () => {
    const { ctx, page, errors } = await open(options, { d: draft('sorcerer', 1), cur: 'level' });
    /** @type {string[]} */
    const bad = [];
    assert.equal(await page.locator('.step-h-n').innerText(), 'С какого уровня начинаете?');
    assert.equal(await page.locator('.mk-lv').count(), 20);
    assert.equal(await page.locator('.mk-lv[data-lvl="1"]').evaluate((b) => b.classList.contains('is-on')), true);
    await page.locator('.mk-lv[data-lvl="3"]').click();
    await page.screenshot({ path: join(OUT_DIR, `raise-${where}-1.png`) });
    await page.locator('.mk-step').last().click();
    while (!/уровень/.test(await page.locator('.mk-next').innerText())) await page.locator('.mk-next').click();
    assert.equal(await page.locator('.mk-next').innerText(), 'Дальше: 2 уровень');
    await page.locator('.mk-next').click();
    assert.equal(await title(page), 'Что даёт 2 уровень');
    assert.equal(await page.locator('.lv-x').count(), 0);
    const side = page.locator('.lv-side');
    assert.equal(await side.isVisible(), !options.isMobile, '«Ваш герой» рядом только на широком');
    await answer(page, bad);
    await take(page);
    assert.equal(await title(page), 'Что даёт 3 уровень');
    assert.equal(await page.locator('.lv-two .is-on').innerText().then((t) => /Среднее/.test(t)), true, '«Среднее» помнится');
    if (!options.isMobile) assert.match(await side.innerText(), /Мирра[\s\S]*1\s*готово\s*2\s*готово\s*3\s*выбираете сейчас/);
    await page.screenshot({ path: join(OUT_DIR, `raise-${where}-2.png`) });
    await answer(page, bad);
    await page.locator('.lv-go').click();
    await page.waitForFunction(() => document.documentElement.dataset.made === '1');
    assert.match(await page.locator('.who-lvl').first().innerText(), /3\s*уровень/);
    assert.deepEqual([...new Set(bad)], []);
    assert.deepEqual(errors, []);
    await ctx.close();
  });
}

test('перезагрузка, «Назад» и новый ответ в создании: уровни на месте', async () => {
  const { ctx, page, errors } = await open(SMALL, { d: draft('sorcerer', 4), cur: 'done' });
  await page.locator('.mk-next').click();
  await answer(page, []);
  await take(page);
  await answer(page, []);
  const third = await page.locator('.lv-page').innerText();
  await page.reload();
  await waitReady(page);
  assert.equal(await title(page), 'Итог: 3 уровень');
  assert.equal(await page.locator('.lv-page').innerText(), third, 'после перезагрузки те же ответы');
  await take(page);
  assert.equal(await title(page), 'Что даёт 4 уровень');
  await page.locator('.lv-back').click();
  assert.equal(await title(page), 'Итог: 3 уровень');
  // назад по шагам до самого создания
  for (let i = 0; i < 20 && await page.locator('.lv').count(); i++) await page.locator('.lv-back').click();
  assert.equal(await page.locator('.mk-next').innerText(), 'Дальше: 2 уровень');
  // «В меню» есть и на уровнях
  await page.locator('.mk-next').click();
  assert.equal(await title(page), 'Итог: 2 уровень');
  await page.locator('.mk-menu').click();
  assert.equal(await page.evaluate(() => document.documentElement.dataset.menu), '1');
  // меньше уровней: последний ждёт нажатия со своими выборами
  await page.locator('.lv-go').click();
  await page.waitForFunction(() => document.querySelector('.lv')?.getAttribute('aria-label') === '3 уровень');
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('второй класс без 13: мастер разрешил, в создании сменили имя — и класс, и разрешение на месте', async () => {
  const { ctx, page, errors } = await open(SMALL, { d: draft('fighter', 3), cur: 'done' });
  const next = page.locator('.mk-next');
  await next.click();
  await page.locator('.lv-link[data-allow="multi"]').click();
  await page.locator('.lv-page [data-id="sorcerer"]').click({ force: true });
  assert.match(await page.locator('.lv-dock').innerText(), /Чародей\.\s*Нужно: Харизма 13/);
  await page.locator('.lv-link[data-allow="cls"]').click();
  await answer(page, []);
  await take(page);
  assert.equal(await title(page), 'Чей 3 уровень?');
  for (let i = 0; i < 20 && await page.locator('.lv').count(); i++) await page.locator('.lv-back').click();
  await page.locator('.mk-step[data-step="name"]').click();
  await page.locator('input:visible').first().fill('Другое имя');
  for (let i = 0; i < 12 && await next.innerText() !== 'Дальше: 2 уровень'; i++) await next.click();
  await next.click();
  assert.equal(await title(page), 'Итог: 2 уровень');
  assert.match(await page.locator('.lv-title').innerText(), /Чародей.*: 1 уровень класса/);
  await take(page);
  const h = await page.evaluate(() => JSON.parse(localStorage.getItem('app-create-draft') || '').up.hero);
  assert.deepEqual([h.who.name, h.build.lv.map((/** @type {any} */ e) => e.cls)], ['Другое имя', ['fighter', 'sorcerer']]);
  assert.deepEqual(h.build.gm, [{ k: 'cls', id: 'sorcerer', v: 1, at: 1 }]);
  await answer(page, []);
  await page.locator('.lv-go').click();
  await page.waitForFunction(() => document.documentElement.dataset.made === '1');
  // у готового героя решение лежит там же, где все слова мастера
  await page.locator('.hero-top .ft-gear').click();
  await page.locator('.lr-door[data-door="gm"]').click();
  assert.match(await page.locator('.pk-row[data-gm="cls"]').innerText(), /Второй класс\s*Разрешил: Чародей/);
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('кость хитов и жрец на компьютере: бросок лотком, отмены клавишами нет, заклинания готовят под новый уровень', { timeout: 90000 }, async () => {
  const b = await launch({ tray: true });
  try {
    const { ctx, page, errors } = await open({ viewport: { width: 1360, height: 800 } }, { d: draft('cleric', 3), cur: 'done' }, b);
    await page.locator('.mk-next').click();
    await page.locator('.lv-two .ft-card').nth(1).click();
    await page.locator('.r2-layer.is-open').waitFor();
    // карточка броска ждёт справа: слева всё молчит, иначе «Взять уровень» взял бы среднее, а бросок повис бы до следующего
    assert.deepEqual(await page.evaluate(() => [...document.querySelectorAll('.lv button')].filter((b) => { const r = b.getBoundingClientRect(), t = document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2); return r.width > 2 && t && b.contains(t); }).map((b) => b.textContent)), []);
    await page.locator('.r2-layer button:not([disabled])').filter({ hasText: 'Готово' }).click({ timeout: 40000 });
    await page.waitForFunction(() => !document.querySelector('.r2-layer.is-open'));
    const roll = (await page.locator('.lv-two .ft-card').nth(1).innerText()).match(/Выпало: (\d)/)?.[1];
    assert.ok(roll, 'выпавшее стоит на плитке');
    await page.keyboard.press('Control+z'); // листа ещё нет, отменять нечего
    assert.match(await page.locator('.lv-two .ft-card').nth(1).innerText(), new RegExp(`Выпало: ${roll}`));
    await answer(page, []);
    await take(page);
    await answer(page, []);
    await page.locator('.lv-go').click();
    await page.locator('.drawer-title', { hasText: 'Подготовка заклинаний' }).waitFor();
    assert.deepEqual(await sheetSeen(page), []);
    assert.equal(await page.locator('.lv-go').isVisible(), false, 'взятый уровень второй раз взять не зовут');
    assert.match(await page.locator('.lv-plan').innerText(), /3\s*готово/);
    await page.screenshot({ path: join(OUT_DIR, 'raise-prep.png') });
    await page.locator('.drawer .go', { hasText: 'Готово' }).click();
    await page.waitForFunction(() => document.documentElement.dataset.made === '1');
    assert.match(await page.locator('.who-lvl').first().innerText(), /3\s*уровень/);
    assert.deepEqual(errors, []);
    await ctx.close();
  } finally { await b.close(); }
});
