// КАСАНИЕ НЕ МЕНЯЕТ КНОПОК НА ЭКРАНЕ (Алексей 2026-12-24, айфон: «попал или мимо луч, они не работают… работают только
// кнопки попали все или все мимо»; так же молчал «Мастер попросил к20»).
// Айфон следит за страницей от касания до конца нажатия (WebKit, ContentChangeObserver): если за это время появилось
// новое нажимаемое, он считает касание «наведением мыши» и нажатие странице не присылает. Кнопка молчит, ошибок нет.
// Другие браузеры так не делают, поэтому обычная проверка нажатием этого не видит. Здесь палец касается каждой видимой
// кнопки и отпускает БЕЗ нажатия: за это время на экране не должно появиться ни одной новой кнопки.
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { startServer } from '../helpers/server.js';
import { launch, watchErrors, waitReady, openTab } from '../helpers/browser.js';
import { PHONES } from '../helpers/phones.js';
import { SORC5 } from '../../samples/sorc5.js';
import { psiHero, elementHero, phantomHero, astralHero, foeHero, rageHero, echoHero, wardHero, drakeHero } from '../helpers/feature-heroes.js';

/** @type {Awaited<ReturnType<typeof startServer>>} */ let server;
/** @type {import('playwright').Browser} */ let browser;
before(async () => { server = await startServer(); browser = await launch({ tray: true, leave: true }); });
after(async () => { await browser?.close(); await server?.close(); });

const SE = PHONES.find((p) => p.file === 'iphone-se') ?? PHONES[0];
/** Чародей с Палящим лучом, Усиленным заклинанием и дикой магией. */
const HERO = structuredClone(SORC5);
for (const lv of HERO.build.lv) if (lv.picks?.metamagic) lv.picks.metamagic = ['twinned', 'empowered'];

/** @param {string} tab @param {any} [hero] */
async function open(tab, hero = HERO) {
  const ctx = await browser.newContext({ ...SE.options, hasTouch: true });
  await ctx.addInitScript((h) => {
    /** @type {any} */ (globalThis).APP_STAND_HERO = h;
    let k = 0;
    const real = crypto.getRandomValues.bind(crypto);
    crypto.getRandomValues = (/** @type {any} */ a) => {
      if (!(a instanceof Uint32Array) || a.length !== 1) return real(a);
      a[0] = 10 + (k++ % 7);
      return a;
    };
  }, hero);
  const page = await ctx.newPage();
  page.setDefaultTimeout(15000);
  const errors = watchErrors(page);
  await page.goto(`${server.appUrl}stand/sheet/?tab=fight&roll=auto`);
  await waitReady(page);
  if (tab !== 'fight') await openTab(page, tab);
  return { ctx, page, errors };
}

/**
 * Коснуться каждой видимой кнопки и отпустить без нажатия. Возвращает, сколько проверено и у каких появилось новое.
 * @param {import('playwright').Page} page @param {string} root
 */
const touchAll = (page, root) => page.evaluate(async (root) => {
  const CLICK = 'button, a[href], [data-press], [role="button"], input, select, textarea';
  const seen = (/** @type {Element} */ e) => {
    const r = e.getBoundingClientRect();
    return r.width > 0 && r.height > 0 && getComputedStyle(e).visibility !== 'hidden';
  };
  const now = () => new Set([...document.querySelectorAll(CLICK)].filter(seen));
  const frame = () => new Promise((ok) => { requestAnimationFrame(() => setTimeout(ok, 0)); });
  /** @type {string[]} */
  const bad = [];
  let n = 0;
  for (const b of [...document.querySelectorAll(`${root} button`)]) {
    if (!b.isConnected || !seen(b) || /** @type {HTMLButtonElement} */ (b).disabled) continue;
    n++;
    const was = now();
    const o = { bubbles: true, cancelable: true, composed: true, pointerId: 7, pointerType: 'touch', isPrimary: true, clientX: -50, clientY: -50 };
    b.dispatchEvent(new PointerEvent('pointerdown', o));
    b.dispatchEvent(new TouchEvent('touchstart', { bubbles: true, cancelable: true }));
    await frame();
    b.dispatchEvent(new PointerEvent('pointerup', o));
    b.dispatchEvent(new TouchEvent('touchend', { bubbles: true, cancelable: true }));
    await frame();
    const born = [...now()].filter((e) => !was.has(e));
    if (born.length || !b.isConnected) bad.push(`«${(b.textContent || b.getAttribute('aria-label') || b.className).trim().slice(0, 40)}»: появилось ${born.length}`);
  }
  return { n, bad };
}, root);

/** @param {import('playwright').Page} page @param {() => Promise<any>} act */
async function rolls(page, act) {
  const n = await page.evaluate(() => /** @type {any} */ (window).APP_ROLL2_LANDS || 0);
  await act();
  await page.waitForFunction((was) => {
    const w = /** @type {any} */ (window);
    return (w.APP_ROLL2_LANDS || 0) > was && !w.APP_TRAY?.busy && !!document.querySelector('.r2-res.is-shown');
  }, n, { timeout: 30000 });
  await page.waitForTimeout(400);
}

test('окно броска: касание любой кнопки ничего на экране не пересобирает, на каждом шаге Палящего луча', async () => {
  const { ctx, page, errors } = await open('fight');
  await page.locator('.ft-fields .ft-card[data-atk="scorching-ray"]').click();
  await page.waitForTimeout(400);
  const card = await touchAll(page, '.drawer');
  assert.ok(card.n >= 6, `карточка заклинания: проверено кнопок ${card.n}`);
  assert.deepEqual(card.bad, [], 'карточка заклинания: круг, усиления, «Бросить», «Все вместе»');
  await rolls(page, () => page.locator('.drawer .r3-all').click());
  const step = async (/** @type {string} */ name, /** @type {number} */ least) => {
    const r = await touchAll(page, '.r2-layer');
    assert.ok(r.n >= least, `${name}: проверено кнопок ${r.n}`);
    assert.deepEqual(r.bad, [], name);
  };
  await step('ответы по лучам', 8);
  await page.locator('.r2-row .r2-row-t').nth(1).click();
  await step('выбран другой луч', 8);
  // луч уже выбран: касание его числа показывает, из чего оно сложилось, «К броску» возвращает
  await page.locator('.r2-row .r2-row-t').nth(1).click();
  await step('откуда число', 6);
  await page.locator('.r2-zone button', { hasText: 'К броску' }).click();
  await page.locator('.r2-row .r2-row-t').first().click();
  // четверть секунды после смены луча ответ не принимается: второе касание того же нажатия не отвечает за следующий
  for (const t of ['Попал', 'Мимо', 'Попал']) { await page.locator('.r2-foot .r2-step', { hasText: t }).click(); await page.waitForTimeout(300); }
  await step('лучи отмечены', 5);
  await rolls(page, () => page.locator('.r2-foot .r2-btn', { hasText: 'Бросить урон' }).click());
  assert.equal(await page.locator('.r2-die').count(), 4, 'урон лежит, кубики нажимаются');
  await step('урон', 6);
  await page.locator('.r2-die').first().click();
  await step('выбор кубиков', 6);
  assert.deepEqual(errors, []);
  await ctx.close();
});

for (const tab of ['char', 'fight', 'bag', 'gear']) {
  test(`вкладка «${tab}»: касание кнопок не добавляет новых`, async () => {
    const { ctx, page, errors } = await open(tab);
    const r = await touchAll(page, '.sheet');
    assert.ok(r.n > 5, `проверено кнопок ${r.n}`);
    assert.deepEqual(r.bad, []);
    assert.deepEqual(errors, []);
    await ctx.close();
  });
}

test('окна псионики, стихий, безделушек, астрального тела, врагов и земель, Ярости, эха, защиты, дрейка: касание кнопок не добавляет новых', async () => {
  /** @type {[any, string[], number, string?][]} */
  const windows = [
    [HERO, ['.foot-stocks', '.drawer [data-res="own-surge"]'], 5],
    [psiHero(), ['.ps-bar'], 7],
    [psiHero(), ['.ps-bar', '.drawer .ft-card[data-act="protective-field"]'], 3],
    [elementHero(), ['.ft-card[data-act="water-whip"]'], 4],
    [phantomHero(), ['.ps-bar'], 7],
    [phantomHero(), ['.ps-bar', '.drawer .so-it >> nth=0'], 5],
    [phantomHero(), ['.ps-bar', '.drawer .ft-card[data-act="soul-trinket-question"]'], 4],
    [astralHero(), ['.ps-bar'], 4],
    [astralHero(20), ['.ps-bar'], 5],
    [foeHero(), ['.foot-stocks', '.p2-st[data-res="foes"]'], 4, 'char'],
    [rageHero(), ['button:has-text("Начать бой")', '.ft-card[data-act="rage"]', '.use-btn', '[data-gem="turn"]'], 4],
    [echoHero(20), ['.ft-card[data-act="manifest-echo"]', '.use-btn', '.vit-hp'], 2],
    [wardHero(), ['.ward-seal'], 10],
    [wardHero(), ['.ward-seal', '.drawer button:has-text("укрыть его")'], 2],
    [drakeHero(), ['.mode-sw-b[data-mode="fire"]', '.use-btn', '.sm2-head .ch-who'], 2, 'summon'],
  ];
  for (const [hero, steps, least, tab = 'fight'] of windows) {
    const { ctx, page, errors } = await open(tab, hero);
    for (const s of steps) { await page.locator(s).filter({ visible: true }).last().click(); await page.waitForTimeout(400); }
    const r = await touchAll(page, '.drawer-layer.is-open');
    assert.ok(r.n >= least, `${steps.join(' ')}: проверено кнопок ${r.n}`);
    assert.deepEqual(r.bad, [], steps.join(' '));
    assert.deepEqual(errors, []);
    await ctx.close();
  }
});
