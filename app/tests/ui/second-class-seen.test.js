// Взятый второй класс виден и записан (Алексей 2027-01-02). Случай подруги: следопыт 1 уровня берёт уровень барда нажатиями.
//  1. «Играю»: всё взятое видно сразу и после перезапуска: в правой шторке и на «Бое», где плитки расставлены своей рукой.
//  2. «Просто посмотреть»: нажатия не сохраняются, и раньше уровень молча пропадал. Теперь лист спрашивает, «Настройки» говорят правду.
//  3. Все классы вторыми: каждое заклинание и умение второго класса видно в правой шторке.
// Числа и запись у всех 156 пар смотрит tests/create/second-class-kept.test.js.
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { join } from 'node:path';
import { startServer } from '../helpers/server.js';
import { launch, watchErrors, waitReady, OUT_DIR } from '../helpers/browser.js';
import { PHONES } from '../helpers/phones.js';
import { openRight } from '../helpers/magic.js';
import { openLevel, walkLevel } from '../helpers/level.js';
import { badTouch } from '../helpers/touch.js';
import { leveler } from '../../engine/create/levelup.js';
import { derive } from '../../engine/core/derive.js';
import { C, mixHero } from '../helpers/new-hero.js';

const R = C.rules, L = leveler(R);
const SUBS = [...R.subclasses.values()].filter((/** @type {any} */ s) => !s.archive);
const one = (/** @type {string} */ c) => SUBS.find((s) => s.cls === c).id;
/** @type {Awaited<ReturnType<typeof startServer>>} */ let server;
/** @type {import('playwright').Browser} */ let browser;
before(async () => { server = await startServer(); browser = await launch(); });
after(async () => { await browser?.close(); await server?.close(); });

const low = (/** @type {string} */ s) => String(s || '').replace(/\u00ad/g, '').replace(/\s+/g, ' ').toLowerCase();
/** @param {import('playwright').Page} page */
const ready = (page) => page.evaluate(() => { /** @type {any} */ (globalThis).APP_TRAY_OFF = true; });

/** Приложение со следопытом 1 уровня; сервера нет. @param {boolean} view открыть «Просто посмотреть» */
async function ranger(view) {
  const born = { ...mixHero(L, [[one('ranger'), 1]]), prefs: { fight: { action: ['atk:unarmed'] } } };
  const ctx = await browser.newContext({ ...PHONES[0].options, hasTouch: true, serviceWorkers: 'block', reducedMotion: 'reduce' });
  await ctx.route(/supabase\.co/, (r) => r.abort());
  await ctx.routeWebSocket(/supabase\.co/, (ws) => { ws.close().catch(() => {}); });
  const page = await ctx.newPage(), all = watchErrors(page);
  await page.goto(server.appUrl);
  await waitReady(page);
  const id = await page.evaluate(async ([h, view]) => {
    // @ts-ignore: адрес внутри страницы
    const { createHero } = await import('./engine/store/session.js');
    const s = createHero(h, { kv: localStorage, tab: sessionStorage });
    s.close();
    if (view) localStorage.removeItem('app-play:' + s.id);
    return s.id;
  }, /** @type {const} */ ([born, view]));
  const open = async () => { await page.goto(`${server.appUrl}?h=${id}`); await waitReady(page); await ready(page); };
  await open();
  if (view) await page.locator('.ask-look').click();
  await page.locator('.hero-top').waitFor();
  return {
    page, open,
    lv: () => page.evaluate((k) => JSON.parse(localStorage.getItem('app-hero:' + k) || '').hero.build.lv.map((/** @type {any} */ e) => e.cls), id),
    hero: () => page.evaluate((k) => JSON.parse(localStorage.getItem('app-hero:' + k) || '').hero, id),
    tab: async (/** @type {string} */ t) => { await page.locator(`.tab[data-tab="${t}"]`).click(); await page.waitForTimeout(200); },
    end: async () => { assert.deepEqual(all.filter((x) => !/ERR_FAILED|WebSocket|Failed to load/.test(x)), []); await ctx.close(); },
  };
}
/** Взять уровень барда нажатиями. @param {Awaited<ReturnType<typeof ranger>>} a */
async function bard(a) {
  if (!await a.page.locator('.lv-plus').isVisible()) await a.tab('char'); // второе нажатие перевернуло бы на «Отыгрыш»
  await openLevel(a.page);
  await a.page.evaluate(() => {
    const own = document.querySelector('.lv-page[data-kind="class"]');
    if (!own) /** @type {HTMLElement} */ (document.querySelector('.lv-layer [data-allow="multi"]')).click();
  });
  await a.page.locator('.lv-page [data-id="bard"]').click();
  assert.equal((await walkLevel(a.page)).no, '');
}
/** Правая шторка в самом приложении: пальцем влево. @param {import('playwright').Page} page */
async function swipeRight(page) {
  await page.evaluate(() => {
    const w = innerWidth, t = /** @type {Element} */ (document.elementFromPoint(w - 40, 400));
    const at = (/** @type {number} */ x) => new Touch({ identifier: 1, target: t, clientX: x, clientY: 400 });
    t.dispatchEvent(new TouchEvent('touchstart', { bubbles: true, touches: [at(w - 40)], changedTouches: [at(w - 40)] }));
    t.dispatchEvent(new TouchEvent('touchend', { bubbles: true, touches: [], changedTouches: [at(w - 260)] }));
  });
  await page.locator('.mg2-layer.is-open').waitFor();
  await page.waitForTimeout(450);
}
/** Чего второго класса не видно в правой шторке. @param {import('playwright').Page} page @param {any} hero @param {string} cls */
async function unseen(page, hero, cls) {
  const sh = derive(hero, R);
  if (await page.evaluate(() => !!(/** @type {any} */ (globalThis).APP_SHEET))) await openRight(page);
  else await swipeRight(page);
  const right = low(await page.locator('.mg2-layer').innerText());
  await page.mouse.click(20, 400);
  await page.locator('.mg2-layer.is-open').waitFor({ state: 'hidden' });
  const names = [
    ...sh.spells.filter((/** @type {any} */ s) => s.cls === cls).map((/** @type {any} */ s) => R.spells.get(s.id).n),
    // имя умения с уточнением («Наложение рук: лечение») шторка показывает одной плиткой
    ...sh.acts.filter((/** @type {any} */ a) => a.src?.cls === cls || a.src?.owner?.id === cls).map((/** @type {any} */ a) => (a.n || a.src.n).split(':')[0]),
  ];
  return { names, off: names.filter((n) => !right.includes(low(n))) };
}

test('следопыт берёт барда: всё видно сразу, после перезапуска и на «Бое» со своими плитками', async () => {
  const a = await ranger(false);
  await bard(a);
  for (const when of ['сразу', 'после перезапуска']) {
    if (when !== 'сразу') await a.open();
    assert.deepEqual(await a.lv(), ['ranger', 'bard'], when);
    const { names, off } = await unseen(a.page, await a.hero(), 'bard');
    assert.ok(names.length >= 6, `${when}: 2 заговора и 4 заклинания`);
    assert.deepEqual(off, [], when);
    await a.tab('fight');
    const keys = (await a.hero()).prefs.fight.action;
    assert.equal(keys[0], 'atk:unarmed', 'выбранное игроком первое');
    const fight = low(await a.page.locator('.fight').innerText());
    assert.ok(fight.includes('без оружия') && keys.length > 1, `${when}: ${keys}`);
    assert.ok(names.some((n) => fight.includes(low(n))), `${when}: новое стоит на «Бое»`);
  }
  await a.end();
});

test('«Просто посмотреть»: взятый уровень не пропадает молча, лист спрашивает; «Настройки» говорят, что не сохраняется', async () => {
  const a = await ranger(true), ask = a.page.locator('.app-notice-card');
  await bard(a);
  await ask.waitFor();
  assert.match(low(await ask.innerText()), /сохранить изменения\? 2 уровень · следопыт 1, бард 1 .*пропадут/);
  await a.page.waitForTimeout(400);
  await a.page.screenshot({ path: join(OUT_DIR, 'view-ask.png') });
  assert.deepEqual(await a.lv(), ['ranger'], 'пока не ответили, записан прежний');
  // «просто смотрю»: дальше смотрит, «Настройки» говорят правду
  await ask.locator('.ask-no').click();
  await ask.waitFor({ state: 'detached' });
  await a.page.locator('.hero-top .ft-gear').click();
  assert.match(await a.page.locator('.lr-door[data-door="hero"]').innerText(), /Просмотр: не сохраняется/);
  await a.page.locator('.lr-door[data-door="hero"]').click();
  await a.page.locator('.set-play').waitFor();
  await a.page.waitForTimeout(400);
  assert.deepEqual(await badTouch(a.page), []);
  await a.page.screenshot({ path: join(OUT_DIR, 'view-settings.png') });
  // передумал: изменённое не выбрасывают без спроса
  await a.page.locator('.set-play').click();
  await ask.waitFor();
  assert.match(low(await ask.innerText()), /оставить изменения\?/);
  await ask.locator('.ask-yes').click();
  await a.page.waitForFunction(() => Object.keys(localStorage).some((k) => k.startsWith('app-play:')));
  assert.deepEqual(await a.lv(), ['ranger', 'bard']);
  await a.open();
  assert.deepEqual(await a.lv(), ['ranger', 'bard']);
  assert.equal(await ask.count(), 0);
  await a.end();
});

/** Лист на стенде: чего из класса cls не видно. @param {any} h @param {string} cls */
async function onStand(h, cls) {
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true, reducedMotion: 'reduce' });
  await ctx.addInitScript((x) => { /** @type {any} */ (globalThis).APP_STAND_HERO = x; }, h);
  const page = await ctx.newPage(), errors = watchErrors(page);
  await page.goto(`${server.appUrl}stand/sheet/?tab=fight`);
  await waitReady(page);
  const r = await unseen(page, h, cls);
  assert.deepEqual(errors, []);
  await ctx.close();
  return r;
}
test('каждый класс вторым: в правой шторке видно всё то же, что у героя одного этого класса', async () => {
  for (const b of new Set(SUBS.map((s) => s.cls))) {
    const a = b === 'ranger' ? 'bard' : 'ranger';
    // обмен ячеек, вливания и подобное живут в своих окнах: они названы не все и у одного класса
    const alone = new Set((await onStand(mixHero(L, [[one(b), 3]]), b)).off), two = await onStand(mixHero(L, [[one(a), 1], [one(b), 3]]), b);
    assert.ok(two.names.length > alone.size, `${b}: есть на что смотреть`);
    assert.deepEqual(two.off.filter((n) => !alone.has(n)), [], `${a} 1 + ${b} 3`);
  }
});
