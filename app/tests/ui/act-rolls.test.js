// Броски в умениях (Алексей 2026-12-14: кнопка, которая только списывает действие, а нужного броска не делает, — «бред»).
// Плут-дуэлянт: «Щегольство» — в описании кнопки навыка вместо «Использовать», бросок через лоток, затем «Победил / Не вышло»;
// «Не вышло» снимает эффект, действие остаётся потраченным. Варвар-берсерк: «Атака в бешенстве» — после нажатия кнопки
// рукопашных атак прямо в описании, атака уже оплачена бонусным действием. Вещи: «Конус страха» палочки показывает Сл цели,
// «Сменить план» амулета — кнопка проверки Интеллекта и итог «Успех / Провал» против Сл 15. Телефон 390 и маленький 360.
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { startServer } from '../helpers/server.js';
import { launch, watchErrors, waitReady } from '../helpers/browser.js';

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

/** Кнопка целиком на экране и под палец. @param {import('playwright').Locator} b @param {number} w */
async function fits(b, w) {
  await b.scrollIntoViewIfNeeded();
  const box = await b.boundingBox();
  assert.ok(box && box.x >= 0 && box.x + box.width <= w + 1, 'кнопка целиком на экране');
  assert.ok((box?.height ?? 0) >= 36, 'кнопку легко нажать пальцем');
}

for (const [w, h] of [[390, 844], [360, 640]]) {
  test(`Щегольство: Убеждение против Проницательности, экран ${w}×${h}`, async () => {
    const page = await browser.newPage({ viewport: { width: w, height: h }, hasTouch: true });
    const errors = watchErrors(page);
    await page.goto(server.appUrl + 'stand/sheet/?hero=swash&tab=fight');
    await waitReady(page);
    await page.locator('.ft-card', { hasText: 'Щегольство' }).first().click();
    const d = page.locator('.drawer');
    assert.equal(await d.locator('.go', { hasText: 'Использовать' }).count(), 0, 'пустой кнопки больше нет');
    assert.match(await d.textContent() || '', /Против проверки цели: Проницательность/);
    const b = d.locator('.act-rolls .roll[data-skill="persuasion"]');
    await fits(b, w);
    await b.click();
    await d.locator('.act-rolls .roll-total').waitFor();
    const lose = d.locator('.ft-chip', { hasText: 'Не вышло' });
    await lose.waitFor();
    await fits(lose, w);
    await lose.click();
    assert.match(await d.textContent() || '', /Не вышло: умение не подействовало/);
    assert.deepEqual(errors, []);
    await page.close();
  });

  test(`Атака в бешенстве: кнопки атак в описании, экран ${w}×${h}`, async () => {
    const page = await browser.newPage({ viewport: { width: w, height: h }, hasTouch: true });
    const errors = watchErrors(page);
    await page.goto(server.appUrl + 'stand/sheet/?hero=berserk&tab=fight');
    await waitReady(page);
    for (const n of ['Ярость', 'Бешенство']) {
      await page.locator('.ft-card', { hasText: n }).first().click();
      await page.locator('.drawer :is(.go, .way-tile)', { hasText: 'Использовать' }).click();
      // применили — карточка закрылась сама (Алексей 2026-12-23)
      await page.locator('.drawer-layer').waitFor({ state: 'hidden' });
    }
    await page.locator('.ft-card', { hasText: 'Атака в бешенстве' }).first().click();
    // кнопка называет следующий шаг, описание уходит, на его месте — чем бить (Алексей 2026-12-23)
    const go = page.locator('.drawer .use-btn', { hasText: 'Выбрать, чем бить' });
    await fits(go, w);
    await go.click();
    const atk = page.locator('.drawer .act-atks .ft-card', { hasText: 'Секира' });
    await atk.waitFor();
    assert.match(await page.locator('.drawer').textContent() || '', /Атака оплачена/);
    await atk.click();
    // шторка атаки: цена хода уже оплачена — «без траты действия»
    assert.match(await page.locator('.drawer .drawer-sub, .drawer header').first().textContent() || '', /без траты действия|рукопашная атака/);
    assert.deepEqual(errors, []);
    await page.close();
  });

  test(`Вещи: Сл палочки и проверка амулета, экран ${w}×${h}`, async () => {
    const page = await browser.newPage({ viewport: { width: w, height: h }, hasTouch: true });
    const errors = watchErrors(page);
    await page.goto(server.appUrl + 'stand/sheet/?hero=swash&tab=fight');
    await waitReady(page);
    await page.locator('.ft-card', { hasText: 'Конус страха' }).first().click();
    assert.match(await page.locator('.drawer .act-save').textContent() || '', /Цель бросает спасбросок Мудрости, Сл 15/);
    await page.locator('.drawer-close').first().click();
    await page.locator('.ft-card', { hasText: 'Сменить план' }).first().click();
    const b = page.locator('.drawer .act-rolls .roll[data-skill="int"]');
    assert.match(await b.textContent() || '', /Проверка Интеллекта/);
    await fits(b, w);
    await b.click();
    await page.locator('.drawer .ft-note', { hasText: /(Успех|Провал): \d+, нужно было 15/ }).waitFor();
    assert.deepEqual(errors, []);
    await page.close();
  });
}
