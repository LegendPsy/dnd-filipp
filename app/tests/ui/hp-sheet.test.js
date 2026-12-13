// Окно хитов (сердце в шапке) на стенде, жрица Жизни 3 уровня (?hero=life), Алексей 2026-12-13:
//  — «Ранили», «Вылечили», «Временные» одной высоты на любом телефоне: при переключении ничего не прыгает,
//    главная кнопка внизу на одном месте;
//  — на «Вылечили» и «Временные» — что герой может сделать для себя сам, только то, на что есть ресурс:
//    зелье выпито — строки нет, ячейки кончились — заклинаний нет;
//  — свободное место больше двух строк занимает тихий рисунок, меньше — рисунка нет.
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { join } from 'node:path';
import { startServer } from '../helpers/server.js';
import { launch, watchErrors, OUT_DIR } from '../helpers/browser.js';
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

/** @param {import('playwright').Page} page @param {string} hero */
const openHp = async (page, hero) => {
  await page.goto(server.appUrl + `stand/sheet/?tab=fight${hero ? `&hero=${hero}` : ''}`);
  await page.waitForSelector('html[data-ready="1"]', { state: 'attached' });
  await page.evaluate(() => document.fonts.ready);
  await page.locator('.vit-hp').click();
  await page.waitForSelector('.drawer-layer.is-open');
  await page.waitForTimeout(350);
};
/** @param {import('playwright').Page} page @param {string} name */
const tab = async (page, name) => {
  await page.locator(`.drawer .mode-b:text-is("${name}")`).click();
  await page.waitForTimeout(350);
};
/** Высота шторки и место главной кнопки. @param {import('playwright').Page} page */
const box = (page) => page.evaluate(() => {
  const d = /** @type {HTMLElement} */ (document.querySelector('.drawer')).getBoundingClientRect();
  const g = /** @type {HTMLElement} */ (document.querySelector('.drawer .hp-pane .go')).getBoundingClientRect();
  return { h: Math.round(d.height), top: Math.round(d.top), go: Math.round(g.top) };
});

for (const phone of PHONES) {
  for (const hero of ['life', '']) {
    test(`окно хитов: ${phone.name}, ${hero || 'чародей'} — три вкладки одной высоты, кнопка на месте`, async () => {
      const ctx = await browser.newContext(phone.options);
      const page = await ctx.newPage();
      const errors = watchErrors(page);
      await openHp(page, hero);
      const seen = [];
      for (const name of ['Ранили', 'Вылечили', 'Временные', 'Ранили']) {
        await tab(page, name);
        seen.push({ name, ...(await box(page)) });
        assert.equal(await page.locator('.drawer .hp-pane').count(), 1, 'видна одна вкладка, лишние убраны');
      }
      const h = seen.map((x) => x.h);
      const go = seen.map((x) => x.go);
      assert.ok(Math.max(...h) - Math.min(...h) <= 1, `высоты разные: ${JSON.stringify(seen)}`);
      assert.ok(Math.max(...go) - Math.min(...go) <= 1, `кнопка прыгает: ${JSON.stringify(seen)}`);
      if (hero) await page.screenshot({ path: join(OUT_DIR, `hp-sheet-${phone.file}.png`) });
      assert.deepEqual(errors, []);
      await ctx.close();
    });
  }
}

test('окно хитов: лечение для себя — только с ресурсом, нажатие лечит', async () => {
  const ctx = await browser.newContext(PHONES[3].options);
  const page = await ctx.newPage();
  const errors = watchErrors(page);
  await openHp(page, 'life');
  await tab(page, 'Вылечили');
  const rows = () => page.locator('.drawer [data-care]').evaluateAll((es) => es.map((e) => /** @type {HTMLElement} */ (e).dataset.care));
  assert.deepEqual(await rows(), ['cure-wounds', 'healing-word', 'preserve-life', 'potion-of-healing-use', 'spell-scroll-1st-level-use']);
  // зелье: два раза, потом строки нет
  for (let i = 0; i < 2; i++) {
    await page.locator('.drawer [data-care="potion-of-healing-use"] .ft-chip').click();
    await page.waitForTimeout(200);
    assert.match(await page.locator('.drawer .ft-note').first().textContent() || '', /Зелье лечения: \+\d+ хит/);
  }
  assert.ok(!(await rows()).includes('potion-of-healing-use'), 'зелий не осталось — строки нет');
  // ячейки: шесть «Лечений ран» (4 первого круга, 2 второго) — потом обоих заклинаний нет
  for (let i = 0; i < 6; i++) {
    await page.locator('.drawer [data-care="cure-wounds"] .ft-chip').first().click();
    await page.waitForTimeout(150);
  }
  const left = await rows();
  assert.ok(!left.includes('cure-wounds') && !left.includes('healing-word'), `ячеек нет, а заклинания остались: ${left}`);
  assert.ok(left.includes('preserve-life'), '«Сохранение жизни» тратит канал, не ячейку');
  // временные хиты: зелье героизма даёт 10
  await tab(page, 'Временные');
  assert.deepEqual(await rows(), ['potion-of-heroism-use']);
  await page.locator('.drawer [data-care="potion-of-heroism-use"] .ft-chip').click();
  await page.waitForTimeout(200);
  assert.match(await page.locator('.drawer-sub').textContent() || '', /временные 10/);
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('окно хитов: рисунок только на свободном месте больше двух строк', async () => {
  const ctx = await browser.newContext(PHONES[3].options);
  const page = await ctx.newPage();
  await openHp(page, '');
  await tab(page, 'Вылечили');
  const art = () => page.evaluate(() => {
    const a = /** @type {SVGElement|null} */ (document.querySelector('.drawer .hp-art'));
    const f = /** @type {HTMLElement|null} */ (document.querySelector('.drawer .hp-free'));
    return { shown: !!a && getComputedStyle(a).display !== 'none', free: f ? f.clientHeight : 0 };
  });
  const a = await art();
  // у чародея лечиться нечем: под полем числа много места — росток виден
  assert.ok(a.free > 54 && a.shown, JSON.stringify(a));
  await ctx.close();
});
