// Окно «Класс доспеха» на стенде (Алексей 2026-12-13): щит в шапке открывает список всего, что поднимает КД.
//  — у тестового чародея: Щит (реакцией, КД станет 17), укрытие наполовину и на три четверти, Уклонение;
//  — «Укрытие наполовину» → «Встать за укрытие»: КД в шапке 14, пункт в «Уже действует», «Закончить» возвращает 12;
//  — Щит открывает свою шторку заклинания с кнопками ячеек;
//  — на телефонах ничего не вылезает по ширине, ошибок страницы нет.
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

/** @param {import('playwright').Page} page @param {string} title */
const drawer = async (page, title) => {
  await page.locator('.drawer-title', { hasText: title }).waitFor();
  await page.waitForTimeout(300);
};

test('щит КД: список того, что поднимает КД, укрытие одним нажатием', async () => {
  const page = await (await browser.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true })).newPage();
  const errors = watchErrors(page);
  await page.goto(server.appUrl + 'stand/sheet/?tab=fight');
  await waitReady(page);
  await page.click('.vit-ac');
  await drawer(page, 'Класс доспеха');
  const rows = await page.locator('.drawer .ac-up').allTextContents().then((l) => l.map((t) => t.replace(/\u00ad/g, '')));
  assert.ok(rows.some((t) => /Щит/.test(t) && /17/.test(t)), `Щит со «станет 17»: ${rows.join(' | ')}`);
  assert.ok(rows.some((t) => /Укрытие наполовину/.test(t) && /14/.test(t)));
  assert.ok(rows.some((t) => /Укрытие на три четверти/.test(t) && /17/.test(t)));
  assert.ok(rows.some((t) => /Уклонение/.test(t)));
  // реакция — первая группа
  assert.match(await page.locator('.drawer .ac-group .part-h').first().textContent() || '', /Реакцией/);
  await page.screenshot({ path: join(OUT_DIR, 'ac-list.png') });

  await page.click('.drawer .ac-up[data-up="basic:cover-half"] button');
  await drawer(page, 'Укрытие наполовину');
  await page.click('.drawer .use-btn');
  // применили — закрылось всё, через что шли (Алексей 2026-12-23); новое число видно на щите, а в окне — отметка
  await page.locator('.drawer-layer').waitFor({ state: 'hidden' });
  await still(page);
  assert.match(await page.locator('.vit-ac').textContent() || '', /14/);
  await page.click('.vit-ac');
  await drawer(page, 'Класс доспеха');
  assert.match(await page.locator('.drawer-sub').textContent() || '', /14/);
  assert.match(await page.locator('.drawer .ac-on').textContent() || '', /Укрытие наполовину/);
  await page.screenshot({ path: join(OUT_DIR, 'ac-cover-on.png') });
  await page.click('.drawer .ac-on .go');
  // укрытие убрано, окно ушло: щит показывает 12
  await closedItself(page);
  await page.locator('.drawer-layer').waitFor({ state: 'hidden' });
  await still(page);
  assert.match(await page.locator('.vit-ac').textContent() || '', /12/);
  await page.click('.vit-ac');
  await drawer(page, 'Класс доспеха');

  await page.click('.drawer .ac-up[data-up="spell:shield"] button');
  await drawer(page, 'Щит');
  assert.ok(await page.locator('.drawer .go').count() > 0, 'кнопки наложения');
  assert.deepEqual(errors, []);
  await page.close();
});

test('окно КД помещается по ширине на всех телефонах', async () => {
  for (const ph of PHONES) {
    const page = await (await browser.newContext(ph.options)).newPage();
    const errors = watchErrors(page);
    await page.goto(server.appUrl + 'stand/sheet/');
    await waitReady(page);
    await page.click('.vit-ac');
    await drawer(page, 'Класс доспеха');
    await page.screenshot({ path: join(OUT_DIR, `ac-${ph.file}.png`) });
    const wide = await page.evaluate(() => [...document.querySelectorAll('.drawer .ac-up, .drawer .ac-up *')]
      .filter((n) => n.getBoundingClientRect().right > innerWidth + 1).map((n) => n.className));
    assert.deepEqual(wide, [], `${ph.name}: вылезает по ширине`);
    assert.deepEqual(errors, []);
    await page.close();
  }
});

test('волшебный щит и доспех: одна вещь — одна строка со всей прибавкой, имя без повтора (ВП-58)', async () => {
  const page = await browser.newPage();
  await page.goto(server.appUrl + 'stand/sheet/?tab=fight');
  await waitReady(page);
  const got = await page.evaluate(async () => {
    const { acParts } = await import(new URL('../../engine/ui/tabs/gear.js', location.href).href);
    const sheet = { acParts: [{ what: 'armor', v: 18, src: { n: 'Латы' } }, { what: 'shield', v: 2, src: { uid: 'a', n: 'Щит +3' } }, { what: 'mod', v: 3, src: { uid: 'a', n: 'Щит +3' } }, { what: 'mod', v: 1, src: { n: 'Кольцо защиты' } }] };
    return acParts({ sheet, hero: { bag: { items: [] } }, rules: {} }).map((/** @type {any[]} */ x) => x.slice(0, 2));
  });
  assert.deepEqual(got, [['Латы', '18'], ['Щит +3', '+5'], ['Кольцо защиты', '+1']]);
  await page.close();
});
