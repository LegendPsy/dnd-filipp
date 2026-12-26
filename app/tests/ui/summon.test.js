// Вкладка «Призванные» (C7) на стенде: тестовая друидка Круга дикого огня (?hero=druid), облик «Ночь и свеча».
//  — четыре телефона и широкий экран: ничего не прокручивается и не вылезает за край, ошибок нет;
//    видны ход, хиты героя, оба призванных и чем призвать;
//  — дух зверя: атака (бросок, «Попал», урон), урон по нему и «Отменить», состояние «Сбитый с ног»;
//  — дух дикого огня ждёт приказа: в свой ход «Отдать приказ» тратит бонусное действие;
//  — «Отозвать существо» убирает его лист; ушёл последний призванный — вкладка «Призванные» убирается, открыт «Бой».
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';

import { startServer } from '../helpers/server.js';
import { launch, watchErrors, waitReady, still } from '../helpers/browser.js';
import { PHONES } from '../helpers/phones.js';

/** @type {Awaited<ReturnType<typeof startServer>>} */ let server;
/** @type {import('playwright').Browser} */ let browser;
/** @type {string} */ let url;

before(async () => {
  server = await startServer();
  browser = await launch();
  url = server.appUrl + 'stand/sheet/?hero=druid&tab=summon';
});
after(async () => {
  await browser?.close();
  await server?.close();
});

/** @param {import('playwright').Page} page */
const settle = async (page) => {
  await page.waitForSelector('.ft-side[data-fit="1"]', { state: 'attached' });
  await page.evaluate(() => document.fonts.ready);
  await page.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));
  await page.waitForSelector('.ft-side[data-fit="1"]', { state: 'attached' });
};

test('призванные: атака, урон, состояние, приказ, отозвать — через ядро', async () => {
  const phone = PHONES.find((p) => p.file === 'iphone-se') ?? PHONES[0];
  const ctx = await browser.newContext(phone.options);
  const page = await ctx.newPage();
  const errors = watchErrors(page);
  await page.goto(url);
  await waitReady(page);
  await settle(page);
  const closeDrawer = async () => {
    await page.tap('.drawer-close');
    await page.waitForSelector('.drawer-layer', { state: 'hidden' });
  };

  const pick = (/** @type {string} */ id) => page.locator(`.sm2-tab[data-id="${id}"]`).tap();
  const [beast, fire] = await page.evaluate(() => /** @type {any} */ (window).APP_SHEET.journal.hero.state.sum.map((/** @type {any} */ s) => s.id));
  const now = () => page.locator('.sm2-now').innerText();

  // Дух зверя: атака с листа, «Попал», урон. «1» на кубике — промах без кнопки «Попал»: закрыть и бросить заново
  await pick(beast);
  assert.match(await page.locator('.sm2-head').innerText(), /Дух зверя[\s\S]*30/);
  for (let tries = 0; ; tries++) {
    await page.locator('.sm2-acts .ft-card').first().tap();
    await page.locator('.drawer .ft-flow .go').first().tap();
    const hit = Number(await page.locator('.drawer .tot-v').first().textContent());
    assert.ok(hit >= 1 && hit <= 30, `бросок атаки ${hit}`);
    if (!(await page.isVisible('.drawer .ft-note:has-text("1 на кубике")')) || tries > 8) break;
    await closeDrawer();
  }
  if (await page.isVisible('.drawer .go:has-text("Попал")')) await page.tap('.drawer .go:has-text("Попал")');
  else await page.tap('.drawer .go:has-text("Бросить урон крита")');
  const dmg = Number(await page.locator('.drawer .tot-v').first().textContent());
  assert.ok(dmg >= 4, `урон 1к8 + 4 + 2, выпало ${dmg}`);
  await closeDrawer();

  // Хиты: ранили на 12 → 18 из 30, «Отменить» возвращает 30
  await page.locator('.sm2-head .vit-hp').tap();
  await page.locator('.drawer input').first().fill('12');
  await page.locator('.drawer .go', { hasText: 'Записать урон' }).tap();
  await page.waitForFunction(() => /Урон 12/.test(document.querySelector('.sm2-now')?.textContent || ''));
  assert.match(await page.locator('.sm2-head .vit-hp').innerText(), /18/);
  await page.waitForTimeout(400); // карточка после дела уходит сама
  if (await page.isVisible('.drawer-close')) await closeDrawer();
  await page.tap('.ft-undo'); // одно нажатие возвращает шаг, как в листах Филиппа и Арадии
  await still(page); // число отщёлкивает назад, когда до него дойдёт стрелка (live/back.js)
  assert.match(await page.locator('.sm2-head .vit-hp').innerText(), /30/);

  // Состояние: «Сбитый с ног» видно внизу листа
  await page.tap('.sm2-foot [data-mode="cond"]');
  await page.tap('.drawer .cond-tile[data-cond="prone"]');
  await page.locator('.drawer .go', { hasText: 'Применить' }).tap();
  await page.waitForTimeout(400);
  if (await page.isVisible('.drawer-close')) await closeDrawer();
  assert.match(await page.locator('.sm2-foot').innerText(), /сбитый с ног/i);

  // Бой: начать, мой ход; дух дикого огня ждёт приказа, приказ тратит бонусное действие
  // с «Призванных»: на «Бой», второе нажатие включает бой и ход, обратно
  await page.tap('.tab[data-tab="fight"]');
  await page.tap('.tab[data-tab="fight"]');
  await page.tap('.tab[data-tab="summon"]');
  await pick(fire);
  assert.match(await now(), /Ждёт приказа/);
  await page.tap('.sm2-now .go[data-cmd="summon.order"]');
  await page.waitForFunction(() => /Приказ отдан/.test(document.querySelector('.sm2-now')?.textContent || ''));
  assert.equal(await page.evaluate(() => !!/** @type {any} */ (window).APP_SHEET.journal.hero.state.turn.used.bonus), true, 'бонусное действие потрачено');

  // Отозвать духа дикого огня: закладка уходит
  const end = async () => { await page.tap('.sm2-recall'); await page.locator('.drawer .sm2-way').first().tap(); await page.waitForTimeout(300); if (await page.isVisible('.drawer-close')) await closeDrawer(); };
  await end();
  assert.equal(await page.locator(`.sm2-tab[data-id="${fire}"]`).count(), 0);
  assert.match(await page.locator('.sm2-head .ch-name').innerText(), /Дух зверя/);

  // Отозвать последнего (дух зверя): вкладка «Призванные» убирается, открыт «Бой» (Алексей 2026-12-12)
  assert.equal(await page.isVisible('.tab[data-tab="summon"]'), true);
  await end();
  await page.waitForSelector('.tab[data-tab="summon"]', { state: 'hidden' });
  assert.equal(await page.getAttribute('.sheet-pane', 'data-tab'), 'fight');
  assert.equal(await page.getAttribute('.tab.is-on', 'data-tab'), 'fight');

  assert.deepEqual(errors, []);
  await ctx.close();
});
