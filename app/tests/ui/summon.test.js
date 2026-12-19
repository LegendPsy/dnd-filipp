// Вкладка «Призванные» (C7) на стенде: тестовая друидка Круга дикого огня (?hero=druid), облик «Ночь и свеча».
//  — четыре телефона и широкий экран: ничего не прокручивается и не вылезает за край, ошибок нет;
//    видны ход, хиты героя, оба призванных и чем призвать;
//  — дух зверя: атака (бросок, «Попал», урон), урон по нему и «Отменить», состояние «Сбитый с ног»;
//  — дух дикого огня ждёт приказа: в свой ход «Отдать приказ» тратит бонусное действие;
//  — «Отпустить» убирает карточку; ушёл последний призванный — вкладка «Призванные» убирается, открыт «Бой».
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { join } from 'node:path';
import { startServer } from '../helpers/server.js';
import { launch, watchErrors, waitReady, OUT_DIR } from '../helpers/browser.js';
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

/** Что вылезает за край или прокручивается (шторка не в счёт). @param {import('playwright').Page} page */
const overflow = (page) => page.evaluate(() => {
  /** @type {string[]} */
  const bad = [];
  const doc = document.documentElement;
  if (doc.scrollHeight > innerHeight + 1 || doc.scrollWidth > innerWidth + 1) bad.push('страница');
  for (const e of document.querySelectorAll('.sheet-pane, .fight, .ft-top, .ft-round, .ft-gem, .ft-ic, .ft-vit, .tile, .ft-side, .ft-block, .ft-grid, .ft-card, .tab')) {
    if (!e.matches('.ft-ic, .ft-fcoin, .ft-cls-pool, .mg-gear, .vit-ac, .side-i') && (e.scrollHeight > e.clientHeight + 1 || e.scrollWidth > e.clientWidth + 1)) bad.push(`${e.className} ширина ${e.scrollWidth}/${e.clientWidth} высота ${e.scrollHeight}/${e.clientHeight}`);
    const r = e.getBoundingClientRect();
    if (r.right > innerWidth + 0.5 || r.bottom > innerHeight + 0.5) bad.push('за краем: ' + e.className);
  }
  return bad;
});

/** @param {import('playwright').Page} page */
const settle = async (page) => {
  await page.waitForSelector('.ft-side[data-fit="1"]', { state: 'attached' });
  await page.evaluate(() => document.fonts.ready);
  await page.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));
  await page.waitForSelector('.ft-side[data-fit="1"]', { state: 'attached' });
};

for (const phone of [...PHONES, { name: 'широкий экран', file: 'wide', options: { viewport: { width: 1280, height: 800 } } }]) {
  test(`призванные: ${phone.name} — всё на одном экране, без ошибок`, async () => {
    const ctx = await browser.newContext(phone.options);
    const page = await ctx.newPage();
    const errors = watchErrors(page);
    await page.goto(url);
    assert.equal(await waitReady(page), '1');
    await settle(page);
    assert.deepEqual(await overflow(page), []);
    for (const sel of ['.ft-turn-coin', '.vit-hp', '.sm-card[data-uid="s1"]', '.sm-card[data-uid="s2"]', '.sm-call .ft-card']) {
      assert.ok(await page.isVisible(sel), `видно: ${sel}`);
    }
    assert.match(String(await page.textContent('.sm-card[data-uid="s1"]')), /Дух зверя.*30\/30.*КД 13/);
    // Пылающий шар — заклинание круга Дикого огня, с волны 4 он тоже живёт как призванный
    assert.equal(await page.locator('.sm-call .ft-card').count(), 5, 'Призыв зверя, Призыв животных, Пылающий шар, Дух дикого огня, Дикий спутник');
    assert.equal(await page.locator('.sm-call .ft-card[data-spell="flaming-sphere"]').count(), 1);
    await page.screenshot({ path: join(OUT_DIR, `summon-${phone.file}.png`) });
    assert.deepEqual(errors, []);
    await ctx.close();
  });
}

test('призванные: атака, урон, состояние, приказ, отпустить — через ядро', async () => {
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

  // Дух зверя (земля): Терзание +6 (Мудрость 15 → +2, мастерство +3, ещё +1? — как считает ядро), «Попал», урон
  // «1» на кубике — промах без кнопки «Попал»: закрыть шторку и бросить заново (кубик настоящий)
  for (let tries = 0; ; tries++) {
    await page.tap('.sm-card[data-uid="s1"]');
    if (!tries) await page.screenshot({ path: join(OUT_DIR, 'summon-sheet-act.png') });
    await page.tap('.drawer .sm-atk >> nth=0 >> .go');
    const hit = Number(await page.textContent('.drawer .ft-roll-v'));
    assert.ok(hit >= 1 && hit <= 30, `бросок атаки ${hit}`);
    if (!(await page.isVisible('.drawer .ft-note:has-text("1 на кубике")')) || tries > 8) break;
    await closeDrawer();
  }
  if (await page.isVisible('.drawer .go:has-text("Попал")')) await page.tap('.drawer .go:has-text("Попал")');
  else await page.tap('.drawer .go:has-text("Бросить урон крита")');
  const dmg = Number(await page.textContent('.drawer .ft-roll-v'));
  assert.ok(dmg >= 4, `урон 1к8 + 4 + 2, выпало ${dmg}`);

  // Хиты: ранили на 12 → 18 из 30, «Отменить» возвращает 30
  await page.tap('.drawer .mode-b[data-mode="hp"]');
  await page.fill('.drawer .ft-input-n >> nth=0', '12');
  await page.tap('.drawer .go:has-text("Записать урон")');
  assert.match(String(await page.textContent('.drawer .sm-note')), /Урон 12\. Осталось 18 хитов/);
  await page.screenshot({ path: join(OUT_DIR, 'summon-sheet-hp.png') });
  await closeDrawer();
  assert.match(String(await page.textContent('.sm-card[data-uid="s1"]')), /18\/30/);
  await page.tap('.ft-undo'); // одно нажатие возвращает шаг, как в листах Филиппа и Арадии
  assert.match(String(await page.textContent('.sm-card[data-uid="s1"]')), /30\/30/);

  // Состояние: «Сбитый с ног» видно на карточке
  await page.tap('.sm-card[data-uid="s1"]');
  await page.tap('.drawer .mode-b[data-mode="cond"]');
  await page.tap('.drawer .ft-chip[data-cond="prone"]');
  assert.equal(await page.getAttribute('.drawer .ft-chip[data-cond="prone"]', 'aria-pressed'), 'true');
  await closeDrawer();
  assert.match(String(await page.textContent('.sm-card[data-uid="s1"]')), /сбитый с ног/);

  // Бой: начать, мой ход; дух дикого огня ждёт приказа, приказ тратит бонусное действие
  // с «Призванных»: на «Бой», второе нажатие включает бой и ход, обратно
  await page.tap('.tab[data-tab="fight"]');
  await page.tap('.tab[data-tab="fight"]');
  await page.tap('.tab[data-tab="summon"]');
  assert.match(String(await page.textContent('.sm-card[data-uid="s2"]')), /ждёт приказа/);
  await page.tap('.sm-card[data-uid="s2"]');
  await page.tap('.drawer .sm-turn .go');
  assert.match(String(await page.textContent('.drawer .sm-note')), /Приказ отдан/);
  await closeDrawer();
  assert.equal(await page.locator('.ft-gem[data-gem="bonus"].is-spent').count(), 1);
  assert.match(String(await page.textContent('.sm-card[data-uid="s2"]')), /приказ отдан/);

  // Отпустить духа дикого огня: карточка уходит
  await page.tap('.sm-card[data-uid="s2"]');
  await page.tap('.drawer .sm-end');
  await closeDrawer();
  assert.equal(await page.locator('.sm-card[data-uid="s2"]').count(), 0);

  // Отпустить последнего (дух зверя): вкладка «Призванные» убирается, открыт «Бой» (Алексей 2026-12-12)
  assert.equal(await page.isVisible('.tab[data-tab="summon"]'), true);
  await page.tap('.sm-card[data-uid="s1"]');
  await page.tap('.drawer .sm-end');
  await closeDrawer();
  await page.waitForSelector('.tab[data-tab="summon"]', { state: 'hidden' });
  assert.equal(await page.getAttribute('.sheet-pane', 'data-tab'), 'fight');
  assert.equal(await page.getAttribute('.tab.is-on', 'data-tab'), 'fight');

  assert.deepEqual(errors, []);
  await ctx.close();
});
