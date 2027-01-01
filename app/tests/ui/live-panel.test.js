// ЖИВЫЕ ЭФФЕКТЫ В ШТОРКАХ (Алексей 2026-12-25): включили в шторке — эффект играет в её плитке, а не на листе под ней;
// знак слева живёт, пока держится; счётчик в открытом окне отвечает знаком; повторы и перерисовка следов не оставляют.
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { startServer } from '../helpers/server.js';
import { launch } from '../helpers/browser.js';
import { openAt } from '../helpers/live.js';
import { ART20 } from '../../samples/art20.js';
import { elementHero } from '../helpers/feature-heroes.js';
import { SORC5 } from '../../samples/sorc5.js';
import { knows } from '../helpers/live-part.js';

/** @type {Awaited<ReturnType<typeof startServer>>} */ let server;
/** @type {import('playwright').Browser} */ let browser;
before(async () => { server = await startServer(); browser = await launch(); });
after(async () => { await browser?.close(); await server?.close(); });

/** Открыть шторку и подвести к плитке. @param {import('playwright').Page} page @param {'side'|'magic'} panel @param {string} q */
async function openPanel(page, panel, q) {
  await page.evaluate((p) => /** @type {any} */ (window).APP_SHEET[p].open(), panel);
  await page.waitForTimeout(500);
  await page.locator(`${q}:visible`).first().evaluate((n) => n.scrollIntoView({ block: 'center' }));
  await page.waitForTimeout(100);
}
/** Включить пальцем: плитка, потом кнопки окна по порядку. @param {import('playwright').Page} page @param {string} q @param {string[]} keys @param {string} kind что должно взяться, '' — ничего */
async function tap(page, q, keys, kind) {
  await page.locator(q).first().click();
  for (const k of keys) await page.locator('button:visible').filter({ hasText: new RegExp(`^${k}`) }).last().click();
  if (!kind) { await page.waitForTimeout(500); assert.equal(await page.locator('.live-fx').count(), 0); return; }
  await page.locator('.live-fx.is-panel').waitFor({ state: 'attached' });
  assert.equal(await page.locator('.sheet').first().evaluate((n) => /** @type {HTMLElement} */ (n).dataset.livePanel), kind);
}
const over = async (/** @type {import('playwright').Page} */ page) => { await page.waitForFunction(() => !document.querySelector('.live-fx, .live-twin, .live-old')); };
const mark = (/** @type {import('playwright').Page} */ page, /** @type {string} */ q) => page.locator(`${q}:visible`).first().evaluate((n) => { const m = n.querySelector('.ft-conc.is-live, .ft-wait'); return m ? `${m.getAttribute('class')} ${getComputedStyle(m).visibility}` : ''; });

test('шторка: концентрация садится в плитку, знак в ней живёт; взяли другую — переехал', async () => {
  const { ctx, page, errors } = await openAt(browser, server, ART20, 'fight');
  const A = '.side-layer.is-open .ft-card[data-spell="aura-of-purity"]', G = '.side-layer.is-open .ft-card[data-spell="guidance"]';
  await openPanel(page, 'side', A);
  await tap(page, A, ['Включить'], 'hold');
  await over(page);
  assert.equal(await mark(page, A), 'ft-conc is-live visible');
  await tap(page, G, ['Включить', 'Сменить на'], 'hold');
  // нажали посреди сцены: остаток убран, лист такой, каким стал
  await page.waitForTimeout(150);
  await page.evaluate(() => document.querySelector('.sheet-pane')?.dispatchEvent(new PointerEvent('pointerup', { bubbles: true })));
  await over(page);
  assert.equal(await mark(page, A), '');
  assert.equal(await mark(page, G), 'ft-conc is-live visible');
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('шторка: ждущее броска и действующее показывают свой знак слева, передумали — вернулся', async () => {
  const one = await openAt(browser, server, ART20, 'fight'), L = '.side-layer.is-open .ft-card[data-act="lucky-pre"]';
  await openPanel(one.page, 'side', L);
  await tap(one.page, L, ['Включить'], 'wait');
  await over(one.page);
  assert.equal(await mark(one.page, L), 'ft-wait is-wait visible');
  await tap(one.page, L, ['Отключить'], 'back');
  await over(one.page);
  assert.equal(await mark(one.page, L), '');
  assert.deepEqual(one.errors, []);
  await one.ctx.close();

  // перерисовали посреди сцены: ни ошибок, ни следов
  const two = await openAt(browser, server, elementHero(), 'fight'), P = '.side-layer.is-open .ft-card[data-act="patient-defense"]';
  await openPanel(two.page, 'side', P);
  await tap(two.page, P, ['Включить'], 'act');
  await two.page.waitForTimeout(500);
  await two.page.evaluate(() => /** @type {any} */ (window).APP_SHEET.redraw());
  await over(two.page);
  assert.equal(await mark(two.page, P), 'ft-wait is-act visible');
  assert.deepEqual(two.errors, []);
  await two.ctx.close();
});

test('«меньше движения»: в шторке ничего не играет, знак стоит', async () => {
  const { ctx, page, errors } = await openAt(browser, server, ART20, 'fight', { reducedMotion: 'reduce' }), G = '.side-layer.is-open .ft-card[data-spell="guidance"]';
  await openPanel(page, 'side', G);
  await tap(page, G, ['Включить'], '');
  assert.equal(await mark(page, G), 'ft-conc is-live visible');
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('счётчик под пальцем: минус и плюс подряд, числа верны, строка не уезжает', async () => {
  const { ctx, page, errors } = await openAt(browser, server, ART20, 'fight');
  await page.locator('.tk-slot:visible').first().click();
  await page.waitForTimeout(600);
  const row = page.locator('.drawer.is-in .fx-row').first(), lit = () => row.locator('.pip:not(.is-spent)').count();
  const full = await lit(), y = (await row.boundingBox())?.y;
  await row.locator('button').first().click();
  await page.locator('.live-fx.is-panel').waitFor({ state: 'attached' });
  await row.locator('button').first().click();
  await over(page);
  assert.equal(await lit(), full - 2);
  await row.locator('button').last().click();
  await page.locator('.live-fx.is-panel').waitFor({ state: 'attached' });
  await over(page);
  assert.equal(await lit(), full - 1);
  assert.equal((await row.boundingBox())?.y, y);
  assert.deepEqual(errors, []);
  await ctx.close();
});

// ШИРОКИЙ ЭКРАН НАСТОЯЩИМИ НАЖАТИЯМИ (Алексей 2026-12-26: «слишком много где не работает версия на компе»). Шторки там стоят
// по бокам всегда (на планшете правая лежит страницей «Умения»), и событие искали не в той: плитка молчала. В середине открыты «Вещи»: нажатой плитки на листе нет. Команды ядра этого не видят, нажатие видит.
/** @type {[string, {width: number, height: number}][]} */
const WIDE = [['land', { width: 1180, height: 820 }], ['desk', { width: 1366, height: 800 }], ['desk', { width: 1920, height: 1080 }]];
for (const [mode, viewport] of WIDE) test(`${viewport.width}×${viewport.height}: нажатая плитка играет сама и в правой шторке, и в левой, и на «Бое»`, async () => {
  const { ctx, page, errors } = await openAt(browser, server, ART20, mode === 'desk' ? 'gear' : 'magic', { viewport, isMobile: false, hasTouch: false });
  await page.waitForSelector(`.sheet[data-wide="${mode}"]`);
  /** Рисунок взялся у нажатой плитки и убрал за собой. @param {string} q @param {string[]} keys @param {string} kind '' — играет сам лист */
  const live = async (q, keys, kind) => {
    const tile = page.locator(`${q}:visible`).first(), n = `${q}, ${mode}`;
    await tile.evaluate((x) => x.scrollIntoView({ block: 'center' }));
    await tile.click();
    for (const k of keys) await page.locator('button:visible').filter({ hasText: new RegExp(`^${k}`) }).last().click();
    await page.locator(kind ? '.live-fx.is-panel' : '.live-fx').first().waitFor({ state: 'attached', timeout: 5000 }).catch(() => assert.fail(`${n}: нажали, а эффект молчит`));
    if (kind) assert.equal(await page.locator('.sheet').first().evaluate((x) => /** @type {HTMLElement} */ (x).dataset.livePanel), kind, n);
    await over(page);
  };
  await live('.mg-layer .ft-card[data-spell="shield"]', ['Использовать', 'I круг'], 'act');
  await live('.side-layer .ft-card[data-act="lucky-pre"]', ['Включить'], 'wait');
  // после левой снова правая: приложение помнит последнее нажатие, а не первую открытую шторку
  await live('.mg-layer .ft-card[data-spell="web"]', ['Использовать', 'II круг'], 'hold');
  // выбор внутри окна (какая стихия) тоже плитка, но нажали не её
  await live('.mg-layer .ft-card[data-spell="absorb-elements"]', ['Использовать', 'I круг', 'Кислота'], 'act');
  await page.evaluate(() => /** @type {any} */ (window).APP_SHEET.ctx.go('fight'));
  await page.waitForTimeout(500);
  await live('.sheet-pane .ft-card[data-spell="shield"]', ['Использовать', 'I круг'], '');
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('компьютер, открыты «Вещи»: заклинание с броском и концентрацией из правой шторки доигрывает в своей плитке', async () => {
  const { ctx, page, errors } = await openAt(browser, server, knows(() => SORC5, 0, 'sorcerer-spells', ['witch-bolt', 'shield'])(), 'gear&roll=auto', { viewport: { width: 1366, height: 800 }, isMobile: false, hasTouch: false });
  await page.waitForSelector('.sheet[data-wide="desk"]');
  const tile = page.locator('.mg-layer .ft-card[data-spell="witch-bolt"]:visible').first();
  await tile.evaluate((x) => x.scrollIntoView({ block: 'center' }));
  await tile.click();
  // «Бросаю сам» выключен, кубики бросает приложение: сколько будет шагов (попал, крит), решают они
  const fx = page.locator('.live-fx.is-panel'), next = page.locator('button:visible').filter({ hasText: /^(Бросить|Попал|Готово)/ }).last();
  const said = page.locator('.drawer.is-in').filter({ hasText: 'Назовите урон' });
  for (let i = 0; i < 20 && !await said.count(); i++) { await page.waitForTimeout(400); if (await next.count()) await next.click({ timeout: 1500 }).catch(() => {}); }
  await page.locator('.drawer.is-in .drawer-close').click();
  // бросок кончился, и только теперь дуга: строки «Действует» на «Вещах» нет
  await fx.waitFor({ state: 'attached', timeout: 8000 });
  await over(page);
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('телефон: заклинание с броском и концентрацией из правой шторки играет в ней же, как только кончился бросок', async () => {
  // шторка после дела стоит (Алексей 2026-12-29), и сцена, ждавшая её ухода на листе, молчала бы, пока её не закроют
  const { ctx, page, errors } = await openAt(browser, server, knows(() => SORC5, 0, 'sorcerer-spells', ['witch-bolt', 'shield'])(), 'fight&roll=auto');
  await openPanel(page, 'magic', '.mg-layer .ft-card[data-spell="witch-bolt"]');
  await page.locator('.mg-layer .ft-card[data-spell="witch-bolt"]:visible').first().click();
  const fx = page.locator('.live-fx.is-panel'), next = page.locator('button:visible').filter({ hasText: /^(Использовать|Бросить|Попал|Готово)/ }).last();
  const said = page.locator('.drawer.is-in').filter({ hasText: 'Назовите урон' });
  for (let i = 0; i < 24 && !await said.count() && !await fx.count(); i++) { await page.waitForTimeout(400); if (await next.count()) await next.click({ timeout: 1500 }).catch(() => {}); }
  if (await said.count()) await page.locator('.drawer.is-in .drawer-close').click();
  await fx.waitFor({ state: 'attached', timeout: 8000 });
  await over(page);
  assert.ok(await page.evaluate(() => /** @type {any} */ (window).APP_SHEET.magic.isOpen), 'шторка закрылась сама');
  assert.deepEqual(errors, []);
  await ctx.close();
});
