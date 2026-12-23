// Разметка важного в описаниях (engine/ui/marks.js) на стенде, iPhone SE:
//  — «Снаряд хаоса»: атака дважды подчёркнута, урон своим знаком, перечень видов урона каждый своим цветом,
//    в шапке ромб действия и «мгновенно», в тексте «мгновенно» не помечается;
//  — шторка вещи и умения не падают; ничего не вылезает за край шторки;
//  — состояние в тексте нажимается: открывается его правило, «Назад» возвращает прошлую шторку;
//  — «Когда кончается» отдельной плашкой.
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

const SE = /** @type {import('../helpers/phones.js').Phone} */ (PHONES.find((p) => p.file === 'iphone-se'));

/** Что в шторке шире её самой. @param {import('playwright').Page} page */
const wide = (page) => page.evaluate(() => {
  const d = /** @type {HTMLElement} */ (document.querySelector('.drawer-body'));
  const w = d.getBoundingClientRect().right + 0.5;
  return [...d.querySelectorAll('.mk, .mk-end')].filter((e) => e.getBoundingClientRect().right > w).map((e) => e.textContent);
});

test('разметка: «Снаряд хаоса» — урон, перечень видов, атака, шапка', async () => {
  const ctx = await browser.newContext(SE.options);
  const page = await ctx.newPage();
  const errors = watchErrors(page);
  await page.goto(server.appUrl + 'stand/sheet/?tab=fight');
  assert.equal(await waitReady(page), '1');
  await page.waitForSelector('.ft-side[data-fit="1"]', { state: 'attached' });
  await page.locator('.ft-card', { hasText: 'Снаряд хаоса' }).first().click();
  await page.waitForSelector('.drawer-layer.is-open');
  await page.waitForTimeout(350);
  const body = page.locator('.drawer-body');
  assert.equal(await body.locator('.drawer-text .mk-atk').first().textContent(), 'бросьте атаку заклинанием на расстоянии');
  assert.equal(await body.locator('.mk-d').filter({ hasText: '2к8 + 1к6' }).count(), 2, 'урон и в фактах, и в тексте');
  const kinds = await body.locator('.drawer-text .mk-t').evaluateAll((a) => a.map((e) => e.className.replace('mk mk-t mk-', '').replace(' mk-desc', '')));
  assert.deepEqual(kinds, ['acid', 'cold', 'fire', 'force', 'elec', 'poi', 'psy', 'snd']);
  assert.equal(await body.locator('.drawer-text .mk-t[data-desc="dmg:fire"]').count(), 1, 'вид урона в перечне открывает свой вид');
  assert.equal(await page.locator('.drawer-sub .mk-ta .cost-action').count(), 1, 'в шапке ромб действия');
  assert.equal(await body.locator('.tk-facts .mk-dur', { hasText: 'мгновенно' }).count(), 1);
  assert.equal(await body.locator('.drawer-text .mk-dur', { hasText: 'мгновенно' }).count(), 0);
  assert.deepEqual(await wide(page), []);
  await page.screenshot({ path: join(OUT_DIR, 'marks-chaos-bolt.png') });
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('разметка: состояние по нажатию, «Назад», плашка «Когда кончается»', async () => {
  const ctx = await browser.newContext(SE.options);
  const page = await ctx.newPage();
  const errors = watchErrors(page);
  await page.goto(server.appUrl + 'stand/sheet/?tab=fight');
  assert.equal(await waitReady(page), '1');
  await page.waitForSelector('.ft-side[data-fit="1"]', { state: 'attached' });
  await page.locator('.ft-card', { hasText: 'Огненный снаряд' }).first().click();
  await page.waitForSelector('.drawer-layer.is-open');
  // в открытую шторку дописываем текст тем же модулем, что пишут все описания
  await page.evaluate(async () => {
    const { markInto } = await import(new URL('../../engine/ui/marks.js', document.baseURI).href);
    markInto(/** @type {HTMLElement} */ (document.querySelector('.drawer-body')),
      'Цель {r|делает спасбросок Мудрости}; при провале она очарована на час и получает {h|1к8} временных хитов.\n{e|Когда кончается: через час.}');
  });
  const body = page.locator('.drawer-body');
  assert.equal(await body.locator('.mk-save').last().textContent(), 'делает спасбросок Мудрости');
  assert.equal(await body.locator('.mk-end .mk-end-h').last().textContent(), 'Когда кончается');
  assert.equal(await body.locator('.mk-end').last().locator('.mk-dur').count(), 1, 'в плашке «через час» помечено');
  await body.locator('button.mk-cnd[data-tip="charmed"]').scrollIntoViewIfNeeded();
  await page.waitForTimeout(200); // прокрутка убирает подсказку: сначала докатить, потом нажать
  await body.locator('button.mk-cnd[data-tip="charmed"]').click();
  await page.locator('.card-hint.is-in').waitFor();
  await page.waitForTimeout(350); // подсказка раскрылась
  await page.locator('.card-hint.is-in .card-hint-more').click(); // слово отвечает подсказкой, «Подробнее» — страница правила
  await page.waitForFunction(() => document.querySelector('.drawer-title')?.textContent === 'Очарованный');
  await page.locator('.drawer-up').click();
  await page.waitForFunction(() => document.querySelector('.drawer-title')?.textContent === 'Огненный снаряд');
  // вернулась та же страница, а не собранная заново: дописанный текст на месте
  assert.equal(await body.locator('.mk-end .mk-end-h').last().textContent(), 'Когда кончается');
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('разметка: свои тексты без меток тоже размечаются', async () => {
  const ctx = await browser.newContext(SE.options);
  const page = await ctx.newPage();
  await page.goto(server.appUrl + 'stand/sheet/?tab=fight');
  assert.equal(await waitReady(page), '1');
  const got = await page.evaluate(async () => {
    const { markInto } = await import(new URL('../../engine/ui/marks.js', document.baseURI).href);
    const box = document.createElement('div');
    markInto(box, 'Бонусным действием вы получаете сопротивление к урону огнём на 1 минуту; атаки по вам с помехой. Ячейка 2 круга тратится. Существо в сфере радиусом 20 футов получает 3к6 колющего урона. Эффект кончается, если вы теряете концентрацию.');
    return [...box.querySelectorAll('.mk, .mk-end')].map((e) => e.className.replace(/^mk /, '').replace(' mk-desc', '') + '|' + e.textContent);
  });
  assert.deepEqual(got, [
    'mk-time mk-tb|Бонусным действием',
    'mk-res mk-fire|сопротивление к урону огнём',
    'mk-dur|на 1 минуту',
    'mk-dis|с помехой',
    'mk-cost|Ячейка 2 круга тратится',
    'mk-area|сфере радиусом 20 футов',
    'mk-d mk-pierce|3к6 колющего урона',
    'mk-end|Когда кончаетсяЭффект кончается, если вы теряете концентрацию.',
    'mk-dur mk-conc|концентрацию',
  ]);
  await ctx.close();
});

test('разметка: кнопки видов урона в «Ранили» и сопротивление на «Персонаже» — знак вида, без цвета', async () => {
  const ctx = await browser.newContext(SE.options);
  const page = await ctx.newPage();
  const errors = watchErrors(page);
  await page.goto(server.appUrl + 'stand/sheet/?tab=fight');
  assert.equal(await waitReady(page), '1');
  await page.locator('.hero-top .vit-hp').first().click();
  await page.waitForSelector('.drawer-layer.is-open');
  const chips = await page.locator('.ft-types .ft-chip').evaluateAll((a) => a.map((b) => `${/** @type {HTMLElement} */ (b).dataset.dmg}:${b.classList.contains('mk-tag')}:${!!b.querySelector('svg.mk-g')}`));
  assert.equal(chips.length, 13);
  for (const c of chips) assert.match(c, /^[a-z]+:true:true$/);
  // вид урона различается только знаком: цветом не выделяем (Алексей 2026-12-13, цвет теперь у запасов)
  const colors = await page.locator('.ft-types .ft-chip').evaluateAll((a) => new Set(a.map((b) => getComputedStyle(b).color)).size);
  assert.equal(colors, 1);
  await page.screenshot({ path: join(OUT_DIR, 'marks-hurt-chips.png') });
  await page.goto(server.appUrl + 'stand/sheet/?tab=char');
  assert.equal(await waitReady(page), '1');
  assert.equal(await page.locator('.p2-top .mk-tag[data-dmg="fire"] svg.mk-g').count() >= 1, true, 'сопротивление огню: знак огня');
  assert.deepEqual(errors, []);
  await ctx.close();
});
