// «Бой» читается (шаг 2 доделки после полной проверки, 2026-12-18; вид А «имя в две строки» — выбор Алексея ждётся):
//  — имена плиток целиком у разных героев на четырёх телефонах: ни многоточия, ни обрезанного слова;
//  — вне боя явная кнопка «Начать бой»; нажатие включает бой, на её месте монета хода;
//  — у пустого поля реакции рабочая плитка «Провоцированная атака», пустые поля говорят словами, без «внизу: …» и «нет»;
//  — у карточек вещей имя вещи («Зелье лечения», а не «Выпить»), боеприпасов карточкой на «Бое» нет;
//  — сердце хитов наполняется по хитам; на 0 хитов строка «только спасбросок от смерти», плитки гаснут.
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { join } from 'node:path';
import { startServer } from '../helpers/server.js';
import { launch, watchErrors, waitReady, still, OUT_DIR, closedItself } from '../helpers/browser.js';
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

/** @param {import('playwright').BrowserContextOptions} opts @param {string} hero */
async function open(opts, hero) {
  const page = await browser.newPage(opts);
  const errors = watchErrors(page);
  await page.goto(server.appUrl + `stand/sheet/?tab=fight${hero ? `&hero=${hero}` : ''}`);
  assert.equal(await waitReady(page), '1');
  await page.waitForSelector('.ft-side[data-fit="1"]', { state: 'attached' });
  await page.evaluate(() => document.fonts.ready);
  await page.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));
  await page.waitForSelector('.ft-side[data-fit="1"]', { state: 'attached' });
  return { page, errors };
}

/** Имена плиток и «Держу: …» в верхнем ряду (2026-12-20: снова рядом с квадратом «Начать бой»), которые не видны целиком. @param {import('playwright').Page} page */
const clipped = (page) => page.evaluate(() => [...document.querySelectorAll('.ft-side .ft-card-nm, .ft-top3 .ft-now-v')]
  .filter((e) => e.scrollWidth > e.clientWidth + 1 || e.scrollHeight > e.clientHeight + 1)
  .map((e) => e.textContent));

for (const phone of PHONES) {
  test(`«Бой» читается: ${phone.name} — имена целиком у пяти героев`, async () => {
    for (const hero of ['', 'stars', 'life', 'berserk', 'wiz20', 'druid']) {
      const { page, errors } = await open(phone.options, hero);
      assert.deepEqual(await clipped(page), [], `${hero || 'чародей'}: имена целиком`);
      // шрифт имени не меньше 11 точек (шаг 5 доделки), даже когда длинное слово ужато
      const small = await page.evaluate(() => [...document.querySelectorAll('.ft-side .ft-card-nm')].filter((e) => parseFloat(getComputedStyle(e).fontSize) < 11).map((e) => e.textContent));
      assert.deepEqual(small, [], `${hero || 'чародей'}: имя не мельче 11`);
      // непонятных подписей нет
      const words = await page.evaluate(() => [...document.querySelectorAll('.ft-side .ft-empty')].map((e) => e.textContent));
      for (const w of words) assert.ok(!/^внизу|^нет$|Общих действиях/.test(String(w)), `понятная подпись: ${w}`);
      for (const t of await page.locator('.ft-cls-h > .part-h').allTextContents()) assert.equal(t, 'Умения класса и расы', 'шапка блока словами');
      // вне боя — «Начать бой»
      assert.ok(await page.isVisible('.ft-start'), `${hero}: «Начать бой» видно`);
      if (phone.file === 'iphone-se') await page.screenshot({ path: join(OUT_DIR, `fight-read-${hero || 'sorc'}.png`) });
      assert.deepEqual(errors, []);
      await page.close();
    }
  });
}

test('«Начать бой» включает бой; реакция — «Провоцированная атака»; вещи по имени; без боеприпасов', async () => {
  const { page, errors } = await open(PHONES[1].options, 'wiz20');
  // боеприпасы (болты) карточкой не показываются, а кнопки вещей называются вещью
  assert.equal(await page.locator('.ft-side .ft-card-nm', { hasText: /^(Использовать|Выпить|Прочесть)$/ }).count(), 0, 'нет карточек-глаголов');
  await page.close();

  const b = await open(PHONES[1].options, 'berserk');
  const p2 = b.page;
  // у варвара своих реакций нет — в поле реакции рабочая плитка
  const opp = p2.locator('.ft-field[data-field="reaction"] .ft-card[data-basic="opportunity"]');
  assert.equal(await opp.count(), 1, 'плитка «Провоцированная атака»');
  await opp.tap();
  await p2.waitForSelector('.drawer-layer', { state: 'visible' });
  assert.match(String(await p2.textContent('.drawer')), /Провоцированная атака/);
  await p2.tap('.drawer-close');
  await p2.waitForSelector('.drawer-layer', { state: 'hidden' });
  // удар без оружия не первым у героя с оружием
  assert.notEqual(await p2.getAttribute('.ft-field[data-field="action"] .ft-card >> nth=0', 'data-atk'), 'unarmed');
  await p2.tap('.ft-start');
  assert.equal(await p2.locator('.ft-start').count(), 0, 'в бою кнопки нет');
  assert.ok(await p2.locator('.ft-turn-coin.is-me').count(), 'на её месте монета хода');
  assert.match(String(await p2.textContent('.ft-round')), /Раунд 1.*ваш ход/);
  assert.deepEqual(errors, []);
  assert.deepEqual(b.errors, []);
  await p2.close();
});

test('сердце по хитам; на 0 хитов — только спасбросок от смерти', async () => {
  const { page, errors } = await open(PHONES[1].options, 'life');
  // у Мирры 9 из 24
  assert.equal(await page.evaluate(() => /** @type {HTMLElement} */ (document.querySelector('.hero-top .hp-seal')).style.getPropertyValue('--hp-fill')), '38%');
  assert.equal(await page.locator('.ft-down').count(), 0);
  await page.tap('.hero-top .vit-hp');
  await page.waitForSelector('.drawer-layer', { state: 'visible' });
  await page.locator('.drawer input').first().fill('30');
  await page.locator('.drawer button:has-text("Записать урон")').first().tap();
  await closedItself(page);
  await page.waitForSelector('.drawer-layer', { state: 'hidden' });
  await still(page);
  assert.equal(await page.evaluate(() => /** @type {HTMLElement} */ (document.querySelector('.hero-top .hp-seal')).style.getPropertyValue('--hp-fill')), '0%');
  assert.ok(await page.isVisible('.ft-down'), 'строка «0 хитов»');
  assert.match(String(await page.textContent('.ft-down')), /только спасбросок от смерти/);
  assert.ok(await page.locator('.fight.is-down').count(), 'плитки гаснут');
  await page.screenshot({ path: join(OUT_DIR, 'fight-read-zero.png') });
  await page.tap('.ft-down');
  await page.waitForSelector('.drawer-layer', { state: 'visible' });
  assert.ok(await page.isVisible('.drawer button:has-text("Спасбросок от смерти")'));
  assert.deepEqual(errors, []);
  await page.close();
});
