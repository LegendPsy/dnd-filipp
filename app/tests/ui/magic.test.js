// Правая шторка «Умения и магия» (Алексей 2026-12-12/13): свайп влево открывает, вправо закрывает. Листы высотой
// в экран, ничего не вылезает; от трёх листов закладки, повторное нажатие по открытой закрепляет (шторка открывается
// на ней), ещё раз — снимает. Шестерёнка слева вверху: три раскладки (по цене хода — по умолчанию, по видам, плотно).
// Умения без кнопки: в «По цене хода» на листе «Свободно», в остальных — последним листом «Особенности». Волшебник с огромной книгой (?hero=bigwiz): книга продолжается на нескольких листах.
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

/** Жест пальцем по листу. @param {import('playwright').Page} page */
const swipe = (page, x0, x1, y0 = 400) => page.evaluate(([x0, x1, y0]) => {
  const t = /** @type {Element} */ (document.elementFromPoint(x0, y0));
  const at = (/** @type {number} */ x) => new Touch({ identifier: 1, target: t, clientX: x, clientY: y0 });
  t.dispatchEvent(new TouchEvent('touchstart', { bubbles: true, touches: [at(x0)], changedTouches: [at(x0)] }));
  t.dispatchEvent(new TouchEvent('touchend', { bubbles: true, touches: [], changedTouches: [at(x1)] }));
}, [x0, x1, y0]);

/** Открыть шторку. @param {import('playwright').Page} page @param {number} w */
async function openMagic(page, w) {
  await swipe(page, w - 40, w - 260);
  await page.locator('.mg-layer.is-open').waitFor();
  await page.waitForTimeout(350);
}

/** Листы, которые не влезли или вылезли вбок. @param {import('playwright').Page} page */
const overflow = (page) => page.$$eval('.mg-page', (ps) => ps.filter((p) => p.scrollHeight > p.clientHeight + 1 || p.scrollWidth > p.clientWidth + 1)
  .map((p) => p.querySelector('.mg-title')?.textContent));

/** Номер открытого листа. @param {import('playwright').Page} page */
const pageNow = (page) => page.locator('.mg-body').evaluate((b) => Math.round(b.scrollTop / b.clientHeight));

for (const ph of PHONES) {
  test(`умения и магия: ${ph.name} — по цене хода, ничего не вылезает, особенности на «Свободно»`, async () => {
    const ctx = await browser.newContext({ ...ph.options, hasTouch: true });
    const page = await ctx.newPage();
    const errors = watchErrors(page);
    await page.goto(server.appUrl + 'stand/sheet/?tab=fight');
    await waitReady(page);
    const w = ph.options.viewport?.width || 360;
    await openMagic(page, w);
    assert.equal(await page.locator('.mg').getAttribute('data-layout'), 'cost');
    const titles = await page.$$eval('.mg-page .mg-title', (hs) => hs.map((h) => h.textContent));
    assert.deepEqual(titles.slice(0, 3), ['Действием', 'Бонусным действием', 'Реакцией']);
    assert.ok(titles.includes('Предметы'));
    // особенности — на листе «Свободно» (по смыслу то же), отдельного листа нет
    assert.ok(!titles.includes('Особенности'));
    assert.ok(await page.locator('.mg-page:has(.mg-title:text-is("Без траты действия")) .mg-ft').count() > 0, 'особенности на листе «Свободно»');
    assert.deepEqual(await overflow(page), []);
    // Щит — реакция, Туманный шаг — бонусное
    assert.equal(await page.locator('.mg-page:has(.mg-title:text-is("Реакцией")) .mg-sp[data-spell="shield"]').count(), 1);
    assert.equal(await page.locator('.mg-page:has(.mg-title:text-is("Бонусным действием")) .mg-sp[data-spell="misty-step"]').count(), 1);
    await page.screenshot({ path: join(OUT_DIR, `magic-${ph.file}.png`) });
    // нажатие по заклинанию — сначала описание
    await page.locator('.mg-sp[data-spell="fireball"]').tap();
    await page.locator('.drawer-layer.is-open').waitFor();
    assert.match(String(await page.textContent('.drawer')), /Огненный шар/);
    await page.tap('.drawer-close');
    await page.waitForSelector('.drawer-layer', { state: 'hidden' });
    // свайп вправо закрывает и не открывает левую
    await swipe(page, 60, 300);
    await page.waitForTimeout(400);
    assert.equal(await page.locator('.mg-layer.is-open').count(), 0);
    assert.equal(await page.locator('.side-layer.is-open').count(), 0);
    assert.deepEqual(errors, []);
    await ctx.close();
  });
}

for (const ph of PHONES.filter((p) => /SE|14/.test(p.name))) {
  test(`умения и магия: ${ph.name} — книга волшебника, закладки, закрепление, шестерёнка`, async () => {
    const ctx = await browser.newContext({ ...ph.options, hasTouch: true });
    const page = await ctx.newPage();
    const errors = watchErrors(page);
    await page.goto(server.appUrl + 'stand/sheet/?tab=char&hero=bigwiz');
    await waitReady(page);
    const w = ph.options.viewport?.width || 360;
    await openMagic(page, w);
    const n = await page.locator('.mg-page').count();
    assert.ok(n >= 6, `листов ${n}`);
    assert.equal(await page.locator('.mg-tab').count(), n, 'закладка на каждый лист');
    assert.ok(await page.locator('.mg-page[data-kind="book"]').count() >= 3, 'книга на нескольких листах');
    assert.deepEqual(await overflow(page), []);
    // закладки целиком на экране
    const off = await page.$$eval('.mg-tab', (ts) => ts.filter((t) => t.getBoundingClientRect().bottom > innerHeight + 0.5).length);
    assert.equal(off, 0);
    // закладки снизу в один ряд, под листами, целиком по ширине; вместо подписи — знак (Алексей 2026-12-14)
    const tb = await page.evaluate(() => {
      const body = /** @type {HTMLElement} */ (document.querySelector('.mg-body')).getBoundingClientRect();
      const ts = [...document.querySelectorAll('.mg-tab')].map((t) => ({ r: t.getBoundingClientRect(), ic: !!t.querySelector('.mg-tab-f > *'), txt: (t.querySelector('.mg-tab-n')?.textContent || '').length, label: t.getAttribute('aria-label') }));
      return { below: ts.every((t) => t.r.top >= body.bottom - 1), row: new Set(ts.map((t) => Math.round(t.r.top))).size, inside: ts.every((t) => t.r.left >= 0 && t.r.right <= innerWidth + 0.5),
        icons: ts.every((t) => t.ic), short: ts.every((t) => t.txt <= 6), labels: ts.every((t) => !!t.label), wide: Math.min(...ts.map((t) => t.r.width)) };
    });
    assert.ok(tb.below && tb.row === 1 && tb.inside, JSON.stringify(tb));
    assert.ok(tb.icons && tb.short && tb.labels, JSON.stringify(tb));
    assert.ok(tb.wide >= 28, `закладка уже пальца: ${tb.wide}`);
    // переход по закладке, закрепление повторным нажатием
    // по пути к дальнему листу промежуточные закладки не загораются (Алексей 2026-12-13: «перемигивают»)
    await page.evaluate(() => {
      const w = /** @type {any} */ (window);
      w.__lit = [];
      w.__mo = new MutationObserver((ms) => ms.forEach((m) => {
        const t = /** @type {HTMLElement} */ (m.target);
        if (t.classList.contains('is-on')) w.__lit.push([...(t.parentElement?.children || [])].indexOf(t));
      }));
      document.querySelectorAll('.mg-tab').forEach((t) => w.__mo.observe(t, { attributes: true, attributeFilter: ['class'] }));
    });
    await page.locator('.mg-tab').nth(4).tap();
    await page.waitForTimeout(1000);
    assert.equal(await pageNow(page), 4);
    const lit = await page.evaluate(() => { const w = /** @type {any} */ (window); w.__mo.disconnect(); return [...new Set(w.__lit)]; });
    assert.deepEqual(lit, [4], `загорались закладки ${lit}`);
    await page.locator('.mg-tab').nth(4).tap();
    assert.equal(await page.locator('.mg-tab.is-pin').count(), 1);
    await page.screenshot({ path: join(OUT_DIR, `magic-book-${ph.file}.png`) });
    await swipe(page, 60, 300);
    await page.waitForTimeout(400);
    await openMagic(page, w);
    assert.equal(await pageNow(page), 4, 'открылась на закреплённой');
    // ещё раз по закреплённой — снять
    await page.locator('.mg-tab').nth(4).tap();
    assert.equal(await page.locator('.mg-tab.is-pin').count(), 0);
    // описание заклинания из книги
    await page.locator('.mg-bk').first().tap();
    await page.locator('.drawer-layer.is-open').waitFor();
    assert.match(String(await page.textContent('.drawer')), /в книге, не подготовлено/);
    await page.tap('.drawer-close');
    await page.waitForSelector('.drawer-layer', { state: 'hidden' });
    // шестерёнка: три раскладки, выбор запоминается
    await page.locator('.mg-gear').tap();
    await page.locator('.drawer-layer.is-open').waitFor();
    assert.equal(await page.locator('.mg-lay').count(), 3);
    assert.equal(await page.locator('.mg-lay.is-on').getAttribute('data-layout'), 'cost');
    await page.locator('.mg-lay[data-layout="kind"]').tap();
    await page.waitForSelector('.drawer-layer', { state: 'hidden' });
    assert.equal(await page.locator('.mg').getAttribute('data-layout'), 'kind');
    assert.equal(await page.locator('.mg-page .mg-title').first().textContent(), 'Умения');
    assert.deepEqual(await overflow(page), []);
    await page.locator('.mg-gear').tap();
    await page.locator('.mg-lay[data-layout="dense"]').tap();
    await page.waitForSelector('.drawer-layer', { state: 'hidden' });
    const dense = await page.locator('.mg-page').count();
    assert.ok(dense < n, `плотно листов меньше: ${dense} из ${n}`);
    assert.deepEqual(await overflow(page), []);
    assert.equal(await page.evaluate(() => sessionStorage.getItem('magic-layout')), 'dense');
    // и в «Плотно» закладки видны и закрепляются
    assert.equal(await page.locator('.mg-tab').count(), dense);
    await page.locator('.mg-tab').nth(1).tap();
    await page.waitForTimeout(700);
    await page.locator('.mg-tab').nth(1).tap();
    assert.equal(await page.locator('.mg-tab.is-pin').count(), 1);
    assert.deepEqual(errors, []);
    await ctx.close();
  });
}

test('умения и магия: «Плотно» у чародея — два листа, закладки видны и закрепляются', async () => {
  const ph = PHONES[1];
  const ctx = await browser.newContext({ ...ph.options, hasTouch: true });
  const page = await ctx.newPage();
  const errors = watchErrors(page);
  await page.addInitScript(() => sessionStorage.setItem('magic-layout', 'dense'));
  await page.goto(server.appUrl + 'stand/sheet/?tab=char');
  await waitReady(page);
  await openMagic(page, ph.options.viewport?.width || 360);
  const n = await page.locator('.mg-page').count();
  assert.ok(n >= 2, `листов ${n}`);
  assert.equal(await page.locator('.mg-tab').count(), n);
  await page.locator('.mg-tab').nth(n - 1).tap();
  await page.waitForTimeout(700);
  await page.locator('.mg-tab').nth(n - 1).tap();
  assert.equal(await page.locator('.mg-tab.is-pin').count(), 1);
  await swipe(page, 60, 300);
  await page.waitForTimeout(400);
  await openMagic(page, ph.options.viewport?.width || 360);
  assert.equal(await pageNow(page), n - 1, 'открылась на закреплённой');
  await page.screenshot({ path: join(OUT_DIR, `magic-dense-${ph.file}.png`) });
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('умения и магия в облике зверя: заклинаний нет, особенности зверя есть, вышла из облика — всё вернулось', async () => {
  const ph = PHONES[1];
  const ctx = await browser.newContext({ ...ph.options, hasTouch: true });
  const page = await ctx.newPage();
  const errors = watchErrors(page);
  await page.goto(server.appUrl + 'stand/sheet/?hero=druid&tab=fight');
  await waitReady(page);
  const w = ph.options.viewport?.width || 360;
  await openMagic(page, w);
  const spellsBefore = await page.locator('.mg-sp').count();
  assert.ok(spellsBefore > 0, 'у друида есть заклинания');
  await swipe(page, 60, 300);
  await page.waitForTimeout(400);
  await page.click('.fm-go');
  await page.fill('.gr-find', 'медведь');
  await page.click('.fm-c[data-creature="black-bear"]');
  await page.click('.drawer-close');
  await page.waitForSelector('.drawer-layer', { state: 'hidden' });
  await openMagic(page, w);
  assert.equal(await page.locator('.mg-sp').count(), 0, 'в Диком облике заклинания не накладываются');
  assert.equal(await page.locator('.mg-bk').count(), 0);
  assert.match(String(await page.locator('.mg-page').first().locator('.mg-note').textContent()), /В облике: Чёрный медведь\. Заклинания вернутся/);
  assert.ok(await page.locator('.mg-ft.is-beast').count() > 0, 'особенности зверя');
  // умения класса остаются (Дикий облик сам — умение друида)
  assert.ok(await page.locator('.mg-act, .mg-chip').count() > 0);
  assert.deepEqual(await overflow(page), []);
  await page.screenshot({ path: join(OUT_DIR, `magic-form-${ph.file}.png`) });
  await swipe(page, 60, 300);
  await page.waitForTimeout(400);
  // вернуть свой облик — заклинания снова на месте
  await page.click('.fm-row');
  await page.locator('.drawer-layer.is-open').waitFor();
  await page.click('.drawer .go:has-text("Вернуть свой облик")');
  await page.waitForSelector('.drawer-layer', { state: 'hidden' });
  await openMagic(page, w);
  assert.equal(await page.locator('.mg-sp').count(), spellsBefore);
  assert.equal(await page.locator('.mg-ft.is-beast').count(), 0);
  assert.deepEqual(errors, []);
  await ctx.close();
});
