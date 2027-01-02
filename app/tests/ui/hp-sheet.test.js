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
import { launch, watchErrors, still, OUT_DIR } from '../helpers/browser.js';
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
  await page.locator(`.drawer .mode-sw-b:has-text("${name}")`).click();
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
  // предложения — те же плитки, что на «Бое»; нажатие открывает ту же карточку, применили — окна закрылись
  const rows = () => page.locator('.drawer [data-can]').evaluateAll((es) => es.map((e) => /** @type {HTMLElement} */ (e).dataset.can));
  /** @param {string} id @param {string} name вкладка окна хитов */
  const use = async (id, name) => {
    if (!await page.isVisible('.drawer .mode-sw[data-modes="hp"]')) { await page.locator('.vit-hp').first().click(); await page.waitForTimeout(300); await tab(page, name); }
    const list = await rows();
    if (!list.includes(id)) return list;
    await page.locator(`.drawer [data-can="${id}"] .ft-card`).click();
    await page.locator('.drawer .use-btn').first().click();
    await page.waitForFunction(() => !document.querySelector('.app-notice:not(.is-off)'), null, { timeout: 5000 });
    await page.waitForTimeout(500);
    // карточка с вопросом о ячейке в проверках без окна бросков остаётся с итогом: закрыть
    if (await page.locator('.drawer-layer.is-open').count()) { await page.locator('.drawer-layer.is-open .drawer-close').click(); await page.waitForSelector('.drawer-layer', { state: 'hidden' }); }
    await still(page);
    return null;
  };
  assert.deepEqual(await rows(), ['cure-wounds', 'healing-word', 'preserve-life', 'potion-of-healing-use', 'spell-scroll-1st-level-use']);
  assert.match(await page.locator('.drawer [data-can="spell-scroll-1st-level-use"] .ft-can-w').innerText(), /Свиток: /, 'что за заклинание в свитке');
  const cur = async () => Number(((await page.locator('.vit-hp').first().innerText()).match(/\d+/) || [0])[0]);
  // зелье: два раза, потом плитки нет
  for (let i = 0; i < 2; i++) {
    const was = await cur();
    await use('potion-of-healing-use', 'Вылечили');
    assert.ok(await cur() > was, 'зелье лечит');
  }
  // ячейки: шесть «Лечений ран» (4 первого круга, 2 второго) — потом обоих заклинаний нет
  for (let i = 0; i < 6; i++) await use('cure-wounds', 'Вылечили');
  const left = /** @type {string[]} */ (await use('cure-wounds', 'Вылечили'));
  assert.ok(!left.includes('potion-of-healing-use'), 'зелий не осталось — плитки нет');
  assert.ok(!left.includes('cure-wounds') && !left.includes('healing-word'), `ячеек нет, а заклинания остались: ${left}`);
  assert.ok(!left.includes('preserve-life'), '«Сохранение жизни» поднимает только до половины хитов, а их уже больше');
  // временные хиты: зелье героизма даёт 10
  await tab(page, 'Временные');
  assert.deepEqual(await rows(), ['potion-of-heroism-use']);
  await use('potion-of-heroism-use', 'Временные');
  await page.locator('.vit-hp').first().click();
  await page.waitForTimeout(300);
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

test('погиб, стабилен, при смерти: шапка, окно «Хиты» и «Бой» говорят одно и то же (ПГ-8)', async () => {
  const ctx = await browser.newContext(PHONES[3].options);
  const page = await ctx.newPage();
  const errors = watchErrors(page);
  await openHp(page, 'life');
  await page.locator('.drawer .drawer-close').click();
  /** @param {any} cmd */
  const play = async (cmd) => { await page.evaluate((c) => { const { ctx: x } = /** @type {any} */ (globalThis).APP_SHEET; x.play(c); x.redraw(); }, cmd); await page.waitForTimeout(150); };
  const open = async () => { await page.locator('.vit-hp').first().click(); await page.waitForSelector('.drawer-layer.is-open'); await page.waitForTimeout(350); return page.locator('.drawer').innerText(); };
  const shut = async () => { await page.locator('.drawer .drawer-close').click(); await page.waitForSelector('.drawer-layer', { state: 'hidden' }); };
  const hint = () => page.locator('.hero-top .hp-hint').innerText();
  const max = await page.evaluate(() => /** @type {any} */ (globalThis).APP_SHEET.ctx.sheet.hp.max);

  await play({ t: 'hp.damage', n: max });
  assert.match(await hint(), /спасбросок от смерти/);
  assert.match(await open(), /Меня стабилизировали/);
  await shut();
  await play({ t: 'death.stable' });
  assert.match(await hint(), /вы стабильны/);
  const calm = await open();
  assert.match(calm, /Вы стабильны/);
  assert.equal(await page.locator('.drawer .hp-pane .go').count(), 0, 'бросать нечего');
  await shut();

  await play({ t: 'hp.damage', n: max * 3 });
  assert.match(await hint(), /герой погиб/);
  await page.locator('.ft-down', { hasText: 'Герой погиб' }).waitFor({ timeout: 3000 });
  const dead = await open();
  assert.match(dead, /Герой погиб/);
  assert.doesNotMatch(dead, /Спасбросок от смерти|стабилизировали|Ранили|Вылечили/);
  await page.screenshot({ path: join(OUT_DIR, 'hp-dead.png') });
  await page.locator('.drawer', { hasText: 'Меня воскресил мастер' }).waitFor();
  await page.locator('.drawer button', { hasText: 'отменить последний шаг' }).click();
  await page.waitForTimeout(300);
  assert.match(await page.locator('.drawer').innerText(), /Последний шаг отменён/);
  await page.locator('.hero-top .hp-hint', { hasText: 'вы стабильны' }).waitFor({ timeout: 3000 });
  assert.deepEqual(errors, []);
  await ctx.close();
});

// Учебная тревога 2027-01-02: «Временные» могли записаться лечением, и ни одна проверка этого не замечала
test('окно хитов: «Временные» пишутся временными хитами, а не лечением', async () => {
  const ctx = await browser.newContext(PHONES[1].options);
  const page = await ctx.newPage();
  const errors = watchErrors(page);
  await openHp(page, 'life');
  const hp = () => page.evaluate(() => { const h = /** @type {any} */ (window).APP_SHEET.journal.hero.state.hp; return [h.cur, h.temp || 0]; });
  const [cur, temp] = await hp();
  await tab(page, 'Временные');
  await page.locator('.drawer .hp-pane input').first().fill(String(temp + 7));
  await page.locator('.drawer .hp-pane .go').click();
  await page.waitForSelector('.drawer-layer', { state: 'hidden' });
  assert.deepEqual(await hp(), [cur, temp + 7]);
  await page.locator('.vit-hp small', { hasText: `+${temp + 7}` }).waitFor({ timeout: 15000 }); // шапка: число встаёт, когда эффект долетел
  assert.deepEqual(errors, []);
  await ctx.close();
});
