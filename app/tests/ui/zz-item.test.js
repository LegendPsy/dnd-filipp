// @ts-nocheck ВРЕМЕННАЯ ПРОБА, в main не вливать.
// Окно применения версии 2.0 (Алексей 2026-12-23: «когда я начинаю использовать что-то, например заклинание Палящий луч,
// то всё должно постоянно на одном экране сохранять всё, что связано с этим заклинанием… не должно быть так, что ты
// используешь что-то для усиления броска, а потом у тебя всё закрывается… если ты не завершил применение, а ты нажал
// на закрыть, то нужно предупредить… не должно быть так, что две кнопки на экране делают одно и то же… плитки везде
// должны быть одинаковые»). Код: engine/ui/roll2.js (окно), engine/ui/sheet.js (память кубиков, «Отменить всё»),
// engine/ui/tabs/fight.js (шаги атаки, лучей, заклинаний и умений).
// С 2026-12-25 бросок начинается прямо с карточки описания («Бросить 1к20 + 7»), а окно держит карточку в руке: шапка с
// плиткой и шагами внутри неё. Лучи и вместе, и по одному разбирают по одному: карточка всегда про один луч.
//  — от нажатия до урона одно окно: оно ни разу не закрывается, карточка под ним не нужна;
//  — у каждого дела на экране одна кнопка; «Готово» одно и появляется только в конце (рядом «Отменить всё»: нажали не то);
//  — закрыть незаконченное нельзя молча: вопрос «Продолжить / Отменить всё / Оборвать здесь»;
//  — «Отменить всё» возвращает потраченное, кубики после него ложатся теми же числами;
//  — усиление броска окно не закрывает и чужих кубиков не трогает: у каждого луча свой кубик;
//  — сверху та же плитка, что на «Бое»; всё помещается на всех телефонах;
//  — так же идут дела призванных существ и вещи из сумки (зелье, палочка с зарядами): после «Готово»
//    закрывается и шторка вещи (Алексей 2026-12-23), после «Отменить всё» она остаётся на месте.
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { startServer } from '../helpers/server.js';
import { launch, watchErrors, waitReady, openTab, closedItself } from '../helpers/browser.js';
import { PHONES } from '../helpers/phones.js';
import { FIXTURE } from '../../stand/sheet/fixture.js';

/** @type {Awaited<ReturnType<typeof startServer>>} */ let server;
/** @type {import('playwright').Browser} */ let browser;

before(async () => {
  server = await startServer();
  browser = await launch({ tray: true, hold: true });
});
after(async () => {
  await browser?.close();
  await server?.close();
});

const SE = PHONES.find((p) => p.file === 'iphone-se') ?? PHONES[0];

/**
 * Кубики ядра по заказу: 'mid' — без 1 и 20 (к20 даёт 11, 12, 13…), 'crit' — всегда наибольшее.
 * @param {import('playwright').BrowserContext} ctx @param {'mid'|'crit'} how
 */
const fixDice = (ctx, how) => ctx.addInitScript((/** @type {string} */ how) => {
  let k = 0;
  const real = crypto.getRandomValues.bind(crypto);
  crypto.getRandomValues = (/** @type {any} */ a) => {
    if (!(a instanceof Uint32Array) || a.length !== 1) return real(a);
    a[0] = how === 'crit' ? 19 : 10 + (k++ % 7);
    return a;
  };
}, how);

/** @param {import('playwright').Page} page @returns {Promise<number>} сколько раз кубики уже легли */
const lands = (page) => page.evaluate(() => /** @type {any} */ (window).APP_ROLL2_LANDS || 0);

/** Дождаться нового итога: кубики легли ещё раз после `was`. @param {import('playwright').Page} page @param {number} was */
async function landed(page, was) {
  await page.waitForFunction((was) => {
    const w = /** @type {any} */ (window);
    return (w.APP_ROLL2_LANDS || 0) > was && !w.APP_TRAY?.busy && !!document.querySelector('.r2-res.is-shown');
  }, was, { timeout: 30000 }).catch(async (e) => {
    const s1 = await state(page);
    await page.waitForTimeout(1500);
    throw new Error(`${e.message}\n${e.stack}\nСОСТОЯНИЕ ${s1}\nЧЕРЕЗ 1,5 с ${await state(page)}`);
  });
}

/** Кубик в руке («Бросаю сам») — нажать по полю, рука бросает сама. @param {import('playwright').Page} page */
async function throwDice(page) {
  await page.waitForFunction(() => {
    const t = /** @type {any} */ (window).APP_TRAY;
    return t?.holding && t.dice.some((/** @type {any} */ d) => d.state === 'hand') && !t.dice.some((/** @type {any} */ d) => d.state === 'in');
  }, null, { timeout: 15000 });
  const st = /** @type {{x: number, y: number, width: number, height: number}} */ (await page.locator('.r2-stage').boundingBox());
  await page.mouse.click(st.x + st.width / 2, st.y + st.height * 0.8);
}

/** Числа кубиков на листе по порядку. @param {import('playwright').Page} page @returns {Promise<number[]>} */
const diceValues = (page) => page.evaluate(() => /** @type {any} */ (window).APP_TRAY.dice.map((/** @type {any} */ d) => d.value));

/**
 * Ответ про луч на карточке. Карточка сменила луч, и четверть секунды ответа не ждёт: второе касание того же нажатия
 * не отвечает и про следующий. @param {import('playwright').Page} page @param {'Попал'|'Мимо'} word
 */
async function answer(page, word) {
  await page.waitForTimeout(300);
  await page.locator('.r2-foot .r2-step', { hasText: word }).click();
}

/** Ответ мастера про луч: коснуться его кубика (числа), потом «Попал» или «Мимо». @param {import('playwright').Page} page @param {number} k @param {boolean} hit */
async function say(page, k, hit) {
  await page.locator('.r2-row .r2-row-t').nth(k - 1).click();
  await page.locator('.r2-zone', { hasText: `Луч ${k}: назовите мастеру` }).waitFor();
  await answer(page, hit ? 'Попал' : 'Мимо');
}

/** Слова у дорожки шагов: что с каждым лучом. @param {import('playwright').Page} page */
const track = (page) => page.locator('.r2-track .st-node').allInnerTexts().then((t) => t.map((x) => x.replace(/\s+/g, ' ').trim()));

/** Удар оружием с карточки на «Бое». @param {import('playwright').Page} page */
async function strike(page) {
  await page.locator('.ft-fields .ft-card[data-atk]').first().click();
  await page.locator('.drawer .ft-flow .r3-go').click();
}

/** Подписи кнопок внизу окна. @param {import('playwright').Page} page */
const foot = (page) => page.locator('.r2-foot .r2-btn').allInnerTexts();

/** Окно и карточка под ним ушли. @param {import('playwright').Page} page */
async function allClosed(page) {
  await page.waitForFunction(() => /** @type {HTMLElement} */ (document.querySelector('.r2-layer')).hidden, null, { timeout: 15000 });
  await page.waitForSelector('.drawer-layer', { state: 'hidden' });
}

/** Сколько ячеек II круга потрачено. @param {import('playwright').Page} page */
const spent2 = (page) => page.locator('.ft-slotbar .tk-slot >> nth=1 >> .pip.is-spent').count();

/**
 * Страница листа в версии 2.0. @param {{hero?: string, roll?: 'auto'|'self', phone?: any, dice?: 'mid'|'crit', insp?: boolean}} [o] insp — у героя есть вдохновение
 */
async function open(o = {}) {
  const ctx = await browser.newContext({ ...(o.phone || SE).options, hasTouch: true });
  await ctx.addInitScript(spy);
  if (o.dice) await fixDice(ctx, o.dice);
  if (o.insp) {
    const h = /** @type {any} */ (structuredClone(FIXTURE.hero));
    h.state.insp = 1;
    await ctx.addInitScript((x) => { /** @type {any} */ (globalThis).APP_STAND_HERO = x; }, h);
  }
  const page = await ctx.newPage();
  const errors = watchErrors(page);
  await page.goto(`${server.appUrl}stand/sheet/?${o.hero ? `hero=${o.hero}&` : ''}tab=fight&roll=${o.roll || 'auto'}`);
  await waitReady(page);
  return { ctx, page, errors };
}

/** «Палящий луч» ячейкой II круга: три луча. @param {import('playwright').Page} page @param {'all'|'one'} [way] */
async function castRays(page, way = 'all') {
  const n = await lands(page);
  await page.locator('.ft-fields .ft-card[data-atk="scorching-ray"]').click();
  await page.locator(way === 'all' ? '.drawer .r3-all' : '.drawer .r3-go').click();
  await page.locator('.r2-layer.is-open.is-use').waitFor();
  await landed(page, n);
}

/**
 * Ничего не наезжает и не мельчит в окне применения: шапка, итог, панель, кнопки, вопрос при закрытии.
 * @param {import('playwright').Page} page @param {string} at
 */
async function fits(page, at) {
  // карточка поднимается из руки за треть секунды: меряем, когда она встала
  await page.waitForFunction(() => {
    const w = /** @type {any} */ (window), t = /** @type {Element} */ (document.querySelector('.r2-panel')).getBoundingClientRect().top;
    const same = w.PANEL_TOP === t; w.PANEL_TOP = t; return same;
  }, null, { polling: 120, timeout: 5000 });
  const m = await page.evaluate(() => {
    const box = (/** @type {Element|null} */ e) => {
      const r = /** @type {Element} */ (e).getBoundingClientRect();
      return { top: r.top, bottom: r.bottom, left: r.left, right: r.right, h: r.height, w: r.width };
    };
    const q = (/** @type {string} */ s) => document.querySelector(s);
    const shown = (/** @type {Element} */ e) => { const r = e.getBoundingClientRect(); return r.width > 0 && r.height > 0; };
    const quit = /** @type {HTMLElement} */ (q('.r2-quit'));
    return {
      vw: innerWidth, vh: innerHeight,
      head: box(q('.r2-head')), panel: box(q('.r2-panel')), foot: box(q('.r2-foot')), dock: box(q('.r2-dock')), zone: box(q('.r2-zone')),
      tile: q('.r2-tile .ft-card') ? box(q('.r2-tile .ft-card')) : box(q('.r2-title')),
      res: box(q('.r2-res')), rows: [...document.querySelectorAll('.r2-row')].map(box),
      taps: [...document.querySelectorAll('.r2-foot .r2-btn, .r2-x, .r2-dock button, .r2-quit-b')].filter(shown).map((b) => ({ ...box(b), n: (b.textContent || b.className).trim().slice(0, 24) })),
      small: [...document.querySelectorAll('.r2-stage *, .r2-dock *, .r2-foot *, .r2-quit *')].filter((n) => n.children.length === 0 && (n.textContent || '').trim() && shown(n) && parseFloat(getComputedStyle(n).fontSize) < 11).map((n) => (n.textContent || '').trim().slice(0, 20)),
      cut: [...document.querySelectorAll('.r2-foot .r2-btn')].filter((b) => b.scrollWidth > b.clientWidth + 1).map((b) => (b.textContent || '').trim()),
      quit: quit.hidden ? null : box(q('.r2-quit-card')),
    };
  });
  assert.ok(m.tile.left >= 0 && m.tile.right <= m.vw + 1 && m.tile.h >= 14, `${at}: плитка (или имя дела) в шапке целиком на экране`);
  assert.ok(m.tile.bottom <= m.head.bottom + 1, `${at}: шапка не вылезает за свою строку`);
  assert.ok(m.head.top >= m.panel.top && m.head.bottom <= m.panel.bottom, `${at}: шапка внутри карточки в руке`);
  for (const r of m.rows) assert.ok(r.top >= 0 && r.bottom <= m.panel.top + 1 && r.left >= 0 && r.right <= m.vw + 1, `${at}: строка броска на листе над карточкой (${Math.round(r.top)}…${Math.round(r.bottom)}, панель с ${Math.round(m.panel.top)})`);
  if (!m.rows.length) assert.ok(m.res.bottom <= m.panel.top + 1, `${at}: итог не заходит на панель`);
  assert.ok(m.panel.bottom <= m.vh + 1 && m.foot.bottom <= m.vh + 1, `${at}: панель и кнопки целиком на экране`);
  assert.ok(m.dock.h === 0 || (m.dock.top >= m.zone.bottom - 1 && m.dock.bottom <= m.foot.top + 1), `${at}: шаг стоит между зоной усилений и кнопками`);
  assert.deepEqual(m.small, [], `${at}: текста мельче 11 точек нет`);
  assert.deepEqual(m.cut, [], `${at}: подписи кнопок не обрезаны`);
  for (const b of m.taps) {
    assert.ok(b.h >= 44 && b.w >= 44, `${at}: «${b.n}» не меньше 44 точек (${Math.round(b.w)}×${Math.round(b.h)})`);
    assert.ok(b.left >= 0 && b.right <= m.vw + 1, `${at}: «${b.n}» целиком на экране`);
  }
  if (m.quit) assert.ok(m.quit.top >= 0 && m.quit.bottom <= m.vh && m.quit.left >= 0 && m.quit.right <= m.vw, `${at}: вопрос целиком на экране`);
}

const state = (/** @type {any} */ page) => page.evaluate(() => {
      const w = /** @type {any} */ (window), T = w.APP_TRAY, l = /** @type {any} */ (document.querySelector('.r2-layer'));
      return JSON.stringify({
        now: Math.round(performance.now()), raf: w.RAF, lands: w.APP_ROLL2_LANDS, open: w.APP_TRAY_WIN?.isOpen, hidden: l.hidden, cls: l.className, st: l.querySelector('.r2-foot')?.dataset.st,
        foot: [...l.querySelectorAll('.r2-foot button')].map((b) => b.textContent), dock: l.querySelector('.r2-dock')?.textContent, res: l.querySelector('.r2-res')?.className,
        busy: T?.busy, holding: T?.holding, dice: T?.dice?.map((/** @type {any} */ d) => `${d.state}:${d.value}`), drawer: [...document.querySelectorAll('.drawer-layer')].map((x) => `${/** @type {any} */ (x).hidden} ${x.className} ${(x.textContent || '').slice(0, 300)}`),
        ev: (w.APP_SHEET?.journal?.log || w.APP_SHEET?.journal?.steps || []).length, clicks: w.CLICKS,
      });
    });
const spy = () => {
      const w = /** @type {any} */ (window);
      w.CLICKS = [];
      for (const t of ['pointerdown', 'click']) addEventListener(t, (e) => {
        const g = /** @type {Element} */ (e.target);
        w.CLICKS.push(`${Math.round(performance.now())} ${t} ${g.getAttribute?.('class')} «${(g.textContent || '').slice(0, 24)}»`);
        if (w.CLICKS.length > 14) w.CLICKS.shift();
      }, true);
      const tick = () => { w.RAF = (w.RAF || 0) + 1; requestAnimationFrame(tick); };
      requestAnimationFrame(tick);
    };
const once = async () => {
  const { ctx, page, errors } = await open({ dice: 'mid', phone: PHONES[0] });
  /** @param {string} q @param {string} id */
  const addItem = async (q, id) => {
    await page.click('.b2-add');
    await page.fill('.bg-find', q);
    await page.click(`.bg-pick-r[data-id="${id}"]`);
    await page.click('.drawer .go.go-soft');
    await page.waitForFunction(() => /в сумке/.test(document.querySelector('.bg-out')?.textContent || ''));
    await closedItself(page);
  };
  const potions = () => page.evaluate(() => (/** @type {any} */ (window).APP_SHEET.journal.hero.bag.items || []).filter((/** @type {any} */ x) => x.id === 'potion-of-healing').reduce((/** @type {number} */ s, /** @type {any} */ x) => s + (x.n || 1), 0));
  const gone = () => page.waitForFunction(() => /** @type {HTMLElement} */ (document.querySelector('.r2-layer')).hidden, null, { timeout: 15000 });
  await openTab(page, 'bag');
  await addItem('зелье лечения', 'potion-of-healing');
  await addItem('волшебная палочка огненных шаров', 'wand-of-fireballs');

  // зелье: сверху плитка вещи, итог словами в панели, внизу «Отменить всё» и «Готово»
  await page.click('.b2-it >> text=Зелье лечения');
  const drink = page.locator('.drawer [data-act="potion-of-healing-use"]');
  let n = await lands(page);
  await drink.click();
  await page.locator('.r2-layer.is-open.is-use').waitFor();
  await landed(page, n);
  assert.match(await page.locator('.r2-tile .ft-card-nm').innerText(), /Зелье лечения/);
  const said = await page.locator('.r2-dock').innerText();
  assert.match(said, /Вы восстановили \d+ хит/);
  assert.deepEqual(await foot(page), ['Отменить всё', 'Готово']);
  assert.equal(await potions(), 0);
  await fits(page, 'зелье');
  // выпили не то: зелье вернулось, шторка вещи на месте и без пометки «восстановили»
  await page.locator('.r2-undo').click();
  await gone();
  assert.equal(await potions(), 1, 'зелье вернулось в сумку');
  await drink.waitFor();
  assert.doesNotMatch(await page.locator('.drawer').last().innerText(), /Вы восстановили/);
  // снова: кубики легли теми же числами
  n = await lands(page);
  await drink.click();
  await landed(page, n);
  assert.equal(await page.locator('.r2-dock').innerText(), said, 'после «Отменить всё» кубики те же');
  await page.locator('.r2-done').click();
  await gone();
  assert.equal(await potions(), 0);
  // применили — закрылась и шторка вещи (Алексей 2026-12-23: «чтобы все после использования закрывались»)
  await page.waitForSelector('.drawer-layer', { state: 'hidden' });

  // палочка: взять в руку, настроиться, «Огненный шар» за 3 заряда
  await openTab(page, 'gear');
  await page.waitForSelector('.gear');
  await page.click('.g2-free[data-hand="main"]');
  await page.waitForSelector('.drawer-layer.is-open');
  const uid = await page.$eval('.gr-pick-r >> text=огненных шаров', (e) => /** @type {HTMLElement} */ (e.closest('.gr-pick-r')).dataset.uid);
  await page.click(`.gr-pick-r[data-uid="${uid}"]`);
  await page.click('.pk-go');
  // взял — окно ушло; настройка и заряды в карточке самой вещи
  await closedItself(page);
  await page.click('.b2-it[data-hand="main"]');
  await page.locator('.drawer').getByRole('button', { name: 'Настроиться' }).click();
  await closedItself(page);
  await page.click('.b2-it[data-hand="main"]');
  await page.waitForSelector('.ch-spell');
  n = await lands(page);
  await page.click('.ch-spell .go >> text=3 заряда · V круг');
  await page.locator('.r2-layer.is-open.is-use').waitFor();
  await landed(page, n);
  assert.match(await page.locator('.r2-tile .ft-card-nm').innerText(), /Огненный шар/);
  assert.match(await page.locator('.r2-dock').innerText(), /Огненный шар: наложено, V круг, Сл 15\. Урон \d+\./);
  assert.deepEqual(await foot(page), ['Отменить всё', 'Готово']);
  await fits(page, 'палочка');
  await page.locator('.r2-done').click();
  await gone();
  await page.waitForSelector('.drawer-layer', { state: 'hidden' });
  await page.click('.b2-it[data-hand="main"]');
  await page.waitForFunction(() => /Заряды: 4 из 7/.test(document.querySelector('.ch-box')?.textContent || ''));
  // «Отменить всё» возвращает заряды
  n = await lands(page);
  await page.click('.ch-spell .go >> text=2 заряда · IV круг');
  await landed(page, n);
  await page.locator('.r2-undo').click();
  await gone();
  await page.waitForFunction(() => /Заряды: 4 из 7/.test(document.querySelector('.ch-box')?.textContent || ''));
  assert.deepEqual(errors, []);
  await ctx.close();
};

test('проба: палочка целиком', { timeout: 1200000 }, async () => {
  const t0 = Date.now(), bad = [], ms = [];
  while (Date.now() - t0 < 840000 && bad.length < 2) {
    const a = Date.now();
    try { await once(); ms.push(Math.round((Date.now() - a) / 1000)); } catch (e) { bad.push(String(e.message)); console.log('СБОЙ ' + e.message); }
  }
  console.log(`ИТОГ целиком: прошло ${ms.length}, сбоев ${bad.length}, секунды ${ms.join(' ')}`);
  assert.equal(bad.length, 0);
});
