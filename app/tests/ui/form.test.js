// ОБЛИК НА ЛИСТЕ (Алексей 2026-12-23): принял облик — окна закрылись, лист перевернулся, и лист стал листом облика:
// шапка, звериное сердце, поля «Боя» и все вкладки. Чего в этом теле нельзя, того на вкладках нет. Снимается малым
// знаком в шапке, с последствиями и согласием; при любом выходе лист переворачивается обратно.
// Боковые шторки остаются шторками героя: состав тот же, что без облика, а чего нельзя, то тускло и ведёт к «Снять облик».
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { join } from 'node:path';
import { startServer } from '../helpers/server.js';
import { launch, watchErrors, waitReady, OUT_DIR, beShape, leaveShape, turned, openTab, still } from '../helpers/browser.js';
import { openRight } from '../helpers/magic.js';
import { scanLook } from '../helpers/sweep.js';
import { badTouch } from '../helpers/touch.js';
import { rules2014 } from '../../rules/2014/index.js';
import { makeRules } from '../../engine/format/check.js';
import { derive } from '../../engine/core/derive.js';
import { DRUID14 } from '../../samples/druid14.js';
import { WIZ20 } from '../../samples/wiz20.js';

/** @type {Awaited<ReturnType<typeof startServer>>} */ let server;
/** @type {import('playwright').Browser} */ let browser;
const rules = makeRules(rules2014());

before(async () => {
  server = await startServer();
  browser = await launch();
});
after(async () => {
  await browser?.close();
  await server?.close();
});

/** Герой уже в облике. @param {any} hero @param {string} id @param {string} via */
function shaped(hero, id, via, hp = 0) {
  const h = structuredClone(hero);
  h.state = { ...h.state, form: { id, via, hp: { cur: hp || 60, temp: 0 }, left: '1 h' }, ...(rules.spells.has(via) ? { conc: { id: via } } : {}) };
  return h;
}

/**
 * Лист героя на телефоне. @param {any} hero
 * @param {{tab?: string, w?: number, h?: number, calm?: boolean}} [o]
 */
async function open(hero, o = {}) {
  const ctx = await browser.newContext({ viewport: { width: o.w || 390, height: o.h || 844 }, hasTouch: true, isMobile: true, reducedMotion: o.calm ? 'reduce' : 'no-preference' });
  await ctx.addInitScript((h) => { /** @type {any} */ (globalThis).APP_STAND_HERO = h; }, hero);
  const page = await ctx.newPage();
  const errors = watchErrors(page);
  await page.goto(server.appUrl + `stand/sheet/?tab=${o.tab || 'fight'}`);
  await waitReady(page);
  if (!o.tab || o.tab === 'fight') await page.locator('.ft-fields[data-fit="1"]').waitFor();
  return { ctx, page, errors };
}

/**
 * Записать, как лист сменился: у зверя и звёздного облика свой живой эффект (fx: его имя, n: чей лист под ним; Алексей
 * 2026-12-25 «Берем все»), остальные облики переворачиваются (t: какая сторона). open — что лежало на листе в первый миг.
 * @param {import('playwright').Page} page
 */
const watchTurn = (page) => page.evaluate(() => {
  const w = /** @type {any} */ (globalThis);
  w.turns = [];
  const pane = /** @type {HTMLElement} */ (document.querySelector('.sheet-pane')), app = /** @type {HTMLElement} */ (document.querySelector('.sheet'));
  const open = () => document.querySelectorAll('.drawer-layer.is-open, .mg2-layer.is-open, .side-layer.is-open').length;
  new MutationObserver((l) => {
    if (l.some((m) => [...m.addedNodes].some((x) => x instanceof Element && x.matches('.live-fx')))) w.turns.push({ fx: app.dataset.live, n: pane.querySelector('.ch-name')?.textContent, open: open() });
  }).observe(app, { childList: true });
  new MutationObserver(() => {
    const t = pane.dataset.turn;
    if (t !== 'up' && t !== 'down') return;
    const side = t === 'up' ? document.querySelector('.is-old-side') : pane;
    w.turns.push({ t, n: side?.querySelector('.ch-name')?.textContent, open: open() });
  }).observe(pane, { attributes: true, attributeFilter: ['data-turn'] });
});
/** @param {import('playwright').Page} page */
const turnsOf = (page) => page.evaluate(() => /** @type {any} */ (globalThis).turns);

/** Плитки четырёх полей «Боя». @param {import('playwright').Page} page @returns {Promise<string[]>} */
const fields = (page) => page.$$eval('.sheet-pane .ft-fields .ft-card-nm', (l) => l.map((x) => (x.textContent || '').replace(/\u00ad/g, '')));

/** Провести пальцем по листу. @param {import('playwright').Page} page @param {number} x0 @param {number} x1 */
async function swipe(page, x0, x1) {
  const cdp = await page.context().newCDPSession(page);
  const y = 420;
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: x0, y }] });
  for (let i = 1; i <= 8; i++) await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x: x0 + ((x1 - x0) * i) / 8, y }] });
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
  await page.waitForTimeout(450);
}

test('Дикий облик: лист героя рвётся, под ним волк; снял — шкура соскальзывает; у каждой стороны свои плитки', async () => {
  const { ctx, page, errors } = await open(DRUID14);
  assert.equal(await page.locator('.fm-off').count(), 0, 'в своём теле снимать нечего');
  const mine = await fields(page);
  await watchTurn(page);
  await beShape(page, 'wolf', { find: 'волк' });
  assert.deepEqual(await turnsOf(page), [{ fx: 'form.beast', n: 'Волк', open: 0 }], 'окна закрылись, под листом героя уже волк');
  assert.equal(await page.locator('.vit-hp.is-beast, .hero-top.is-form .vit-hp').count(), 1);
  assert.match(await page.locator('.vit-hp').textContent() || '', /11/);
  assert.match(await page.locator('.vit-ac').textContent() || '', /13/);
  assert.match(await page.locator('.hero-top .hp-hint').textContent() || '', /свои/);
  const wolf = await fields(page);
  assert.ok(wolf.includes('Укус'), 'атака волка');
  assert.equal(await page.locator('.ft-fields .sm2-cap').count(), 0, 'волк бьёт один раз');
  assert.notDeepEqual(wolf, mine);
  await page.screenshot({ path: join(OUT_DIR, 'form-1-wolf.png') });

  // окно: последствия и согласие; закрыл — ничего не случилось
  await page.locator('.hero-top .fm-off').click();
  await page.locator('.drawer-title', { hasText: 'Снять облик?' }).waitFor();
  const words = await page.locator('.drawer-layer.is-open .drawer').innerText();
  for (const re of [/Хиты\s+Станут вашими: \d+ из \d+/, /Вернётся\s+Заклинания, умения, вещи/, /Чтобы превратиться снова/]) assert.match(words, re);
  assert.deepEqual(await page.locator('.drawer-layer.is-open .ask-acts .go').allInnerTexts(), ['Остаться', 'Снять облик'], 'два ответа рядом');
  await page.waitForTimeout(350);
  await page.screenshot({ path: join(OUT_DIR, 'form-2-ask.png') });
  await page.click('.drawer-close');
  await page.locator('.drawer-layer').waitFor({ state: 'hidden' });
  assert.equal(await page.locator('.fm-off').count(), 1, 'передумал — облик на месте');

  await page.evaluate(() => { /** @type {any} */ (globalThis).turns.length = 0; });
  await leaveShape(page);
  assert.deepEqual(await turnsOf(page), [{ fx: 'form.off', n: 'Тестовый друид', open: 0 }]);
  assert.deepEqual(await fields(page), mine, 'вернулись свои плитки');
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('облик уходит на виду при любом выходе: хиты облика кончились, шаг отменили', async () => {
  const { ctx, page, errors } = await open(shaped(DRUID14, 'giant-scorpion', 'wild-shape', 3));
  await watchTurn(page);
  await page.click('.vit-hp');
  await page.locator('.drawer-layer.is-open').waitFor();
  await page.locator('.drawer-layer.is-open .fld-num').fill('10');
  await page.locator('.drawer-layer.is-open .hp-pane .go').first().click();
  await page.locator('.fm-off').waitFor({ state: 'detached' });
  await turned(page);
  assert.deepEqual(await turnsOf(page), [{ fx: 'form.off', n: 'Тестовый друид', open: 0 }], 'облик не выдержал удара');
  assert.equal(await page.locator('.drawer-layer.is-open').count(), 0);
  await page.click('.hero-top .ft-undo');
  await page.locator('.fm-off').waitFor();
  await turned(page);
  assert.deepEqual((await turnsOf(page)).slice(1).map((/** @type {any} */ x) => [x.t, x.n]), [['up', 'Тестовый друид'], ['down', 'Гигантский скорпион']], 'отменили — лист перевернулся, снова скорпион');
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('облик без шкуры (огненный элементаль) переворачивает лист', async () => {
  const { ctx, page, errors } = await open(shaped(DRUID14, 'fire-elemental', 'wild-shape'));
  await watchTurn(page);
  await leaveShape(page);
  assert.deepEqual((await turnsOf(page)).map((/** @type {any} */ x) => [x.t, x.n]), [['up', 'Огненный элементаль'], ['down', 'Тестовый друид']]);
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('«меньше движения»: лист просто уже другой', async () => {
  const { ctx, page, errors } = await open(shaped(DRUID14, 'giant-scorpion', 'wild-shape'), { calm: true });
  await watchTurn(page);
  await leaveShape(page);
  assert.deepEqual(await turnsOf(page), []);
  assert.equal(await page.locator('.ch-name').textContent(), 'Тестовый друид');
  assert.deepEqual(errors, []);
  await ctx.close();
});

// чужое тело по трём разным правилам: Дикий облик (ум свой, без заклинаний), Превращение (всё чужое), Изменение формы
// (умения и заклинания с собой); и дикий облик 18 уровня, где друид уже колдует
const BODIES = /** @type {[string, any, string, string][]} */ ([
  ['друид 14, скорпион', DRUID14, 'giant-scorpion', 'wild-shape'],
  ['друид 14, огненный элементаль', DRUID14, 'fire-elemental', 'elemental-wild-shape'],
  ['волшебник 20, мамонт превращением', WIZ20, 'mammoth', 'polymorph'],
  ['волшебник 20, воздушный мирмидон', WIZ20, 'air-myrmidon', 'shapechange'],
]);
/** Плитки открытой шторки: имя и тусклая ли (умение, которым облик и принят, вместо этого говорит «действует»). @param {import('playwright').Page} page @param {string} at @returns {Promise<{n: string, dim: boolean}[]>} */
const tilesOf = (page, at) => page.$$eval(`${at} .ft-card`, (l) => l.map((x) => ({ n: (x.querySelector('.ft-card-nm')?.textContent || '').replace(/\u00ad/g, ''), dim: x.classList.contains('is-spent') || x.querySelector('.ft-card-h')?.textContent === 'действует' })));
/** Обе шторки по очереди: look зовётся на каждой открытой. @param {import('playwright').Page} page @param {number} w @param {(at: string) => Promise<void>} look */
async function sides(page, w, look) {
  await openTab(page, 'fight');
  await page.waitForTimeout(300);
  await swipe(page, 60, w - 20);
  const left = await tilesOf(page, '.side-body');
  await look('левая шторка');
  await page.keyboard.press('Escape');
  await page.mouse.click(w - 8, 300);
  await page.waitForTimeout(450);
  await openRight(page);
  const right = await tilesOf(page, '.mg2-body');
  await look('правая шторка');
  return { left, right };
}

for (const [name, base, id, via] of BODIES) test(`вкладки становятся листом облика, шторки остаются шторками героя: ${name}`, async () => {
  const hero = shaped(base, id, via);
  const s = /** @type {any} */ (derive(hero, rules));
  const being = /** @type {any} */ (rules.creatures.get(id)).n;
  /** Чего в этом теле нельзя, поимённо: заклинания, умения, вещи и пассивные умения. */
  const names = new Set([...s.acts.filter((/** @type {any} */ a) => a.ok !== false), ...s.attacks, ...s.feats.filter((/** @type {any} */ f) => !f.no), ...s.spells.flatMap((/** @type {any} */ b) => b.list || [])].map((x) => x.n));
  const eyes = Object.keys(s.form.senses).some((k) => k.startsWith('dark')) ? ['Тёмное зрение'] : []; // у самого существа оно своё
  const gone = [...new Set([...s.off, ...s.feats.filter((/** @type {any} */ f) => f.no)].map((/** @type {any} */ x) => x.n))].filter((n) => n && !names.has(n) && !eyes.includes(n));
  if (via !== 'shapechange') assert.ok(gone.length > 3, 'есть что прятать на вкладках');
  for (const [w, h] of [[390, 844], [360, 640]]) {
    const { ctx, page, errors } = await open(hero, { w, h });
    const look = async (/** @type {string} */ at) => {
      const lines = new Set((await page.locator('.sheet').innerText()).replace(/\u00ad/g, '').split('\n').map((x) => x.trim()));
      assert.deepEqual(gone.filter((n) => lines.has(n)), [], `${w}, ${at}: на листе то, чего в облике нельзя`);
      assert.deepEqual([...await page.evaluate(scanLook), ...await badTouch(page)], [], `${w}, ${at}: ничего не обрезано и не наезжает`);
    };
    for (const tab of ['fight', 'char', 'talk', 'bag', 'gear']) {
      await openTab(page, tab);
      await page.waitForTimeout(350);
      assert.equal((await page.locator('.sheet-pane .ch-name').textContent())?.replace(/\u00ad/g, ''), being, `${tab}: в шапке существо`);
      assert.equal(await page.locator('.hero-top .fm-off').count(), 1, `${tab}: снять облик можно отсюда`);
      await look(tab);
      if (tab === 'fight' && id === 'giant-scorpion') assert.equal((await page.locator('.ft-field[data-field="action"] .sm2-cap').innerText()).replace(/\u00a0/g, ' '), 'За одно действие: 2 × Клешня и Жало');
      if (tab === 'char') {
        assert.match(await page.locator('.p2-abs .p2-cell').first().innerText(), new RegExp(`Сила\\s+${s.form.scores.str}\\b`), 'Сила существа');
      }
    }
    // шторки: состав тот же, что у героя без облика; нельзя — тускло
    const self = await open(base, { w, h });
    const mine = await sides(self.page, w, async () => {});
    await self.ctx.close();
    const now = await sides(page, w, async (at) => {
      if (at === 'левая шторка') assert.equal((await page.locator('.part-h-t').innerText()).replace(/\u00a0/g, ' '), `в облике «${being}»`);
      assert.deepEqual([...await page.evaluate(scanLook), ...await badTouch(page)], [], `${w}, ${at}: ничего не обрезано и не наезжает`);
    });
    const names2 = (/** @type {{n: string}[]} */ l) => l.map((x) => x.n);
    assert.deepEqual(names2(now.left), names2(mine.left), `${w}: в левой шторке всё, что было`);
    assert.deepEqual(names2(now.right), names2(mine.right), `${w}: в правой шторке всё, что было`);
    const cant = new Set(gone);
    assert.deepEqual([...now.left, ...now.right].filter((x) => cant.has(x.n) && !x.dim).map((x) => x.n), [], `${w}: чего в облике нельзя, то тускло`);
    // тусклая плитка говорит, что сделать, и ведёт к окну снятия облика
    const dead = now.right.find((x) => cant.has(x.n) && x.dim);
    if (dead) {
      await page.locator('.mg2-body .ft-card.is-spent').filter({ has: page.locator('.ft-card-nm', { hasText: dead.n }) }).first().click();
      const fix = page.locator('.drawer-layer.is-open .fix');
      assert.match(await fix.innerText(), /[Сс]нимите/, dead.n);
      assert.equal(await page.locator('.drawer-layer.is-open .use-btn').count(), 0, 'две кнопки об одном не стоят');
      await fix.locator('.fix-go', { hasText: 'Снять облик' }).click();
      await page.locator('.drawer-title', { hasText: 'Снять облик?' }).waitFor();
      await page.locator('.drawer-layer.is-open [data-cmd="form.leave"]').click();
      await page.locator('.fm-off').waitFor({ state: 'detached' });
    }
    assert.deepEqual(errors, []);
    await ctx.close();
  }
});

test('вещи в диком облике: слились с телом или надеты — выбор на «Экипировке», «Предметы» говорят, где вещи', async () => {
  const { ctx, page, errors } = await open(shaped(DRUID14, 'ape', 'wild-shape'), { tab: 'gear' });
  assert.match(await page.locator('.fm-where').innerText(), /слились с телом/i);
  assert.ok(await page.locator('.fm-where-i svg > *').count() > 0, 'знак нарисован');
  assert.equal(await page.locator('.g2-slot').count(), 0, 'мест, на которых ничего нельзя, нет');
  await page.locator('.fm-things .msw-b, .fm-things button', { hasText: 'Надеты' }).click();
  await page.locator('.fm-worn .ft-card').first().waitFor();
  assert.match(await page.locator('.fm-where').innerText(), /Надетое работает само/);
  await page.screenshot({ path: join(OUT_DIR, 'form-3-worn.png') });
  await openTab(page, 'bag');
  assert.match(await page.locator('.fm-where').innerText(), /Сумка на вас/);
  assert.equal(await page.locator('.b2-it').count(), 0);
  await leaveShape(page);
  assert.ok(await page.locator('.b2-it').count() > 0, 'в своём теле вещи снова в сумке');
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('своё тело с новыми силами («Звёздный облик»): на листе сложилось созвездие, лицо и хиты свои, знак тот же', async () => {
  for (const [w, h] of [[390, 844], [360, 640]]) {
    const ctx = await browser.newContext({ viewport: { width: w, height: h }, hasTouch: true, isMobile: true });
    const page = await ctx.newPage();
    const errors = watchErrors(page);
    await page.goto(server.appUrl + 'stand/sheet/?hero=stars&tab=fight');
    await waitReady(page);
    await page.locator('.ft-fields[data-fit="1"]').waitFor();
    const mine = await fields(page), who = await page.locator('.ch-name').textContent();
    await watchTurn(page);
    // созвездия зажигают в окне «Звёздная карта», его открывает полоса
    await page.locator('.ft-cls .ps-bar.is-star').click();
    await page.locator('.drawer-layer.is-open .use-btn').click();
    await page.locator('.fm-off').first().waitFor();
    await turned(page);
    assert.deepEqual((await turnsOf(page)).map((/** @type {any} */ x) => x.fx), ['form.stars'], 'один раз');
    assert.equal(await page.locator('.ch-name').textContent(), who);
    // низ рамки сердца пустой: само остриё кончается раньше
    const heart = await page.locator('.hero-top .hs-heart, .hero-top .vit-heart, .hero-top .hp-seal').first().boundingBox();
    const off = await page.locator('.hero-top .fm-off').boundingBox();
    assert.ok(heart && off && off.y >= heart.y + heart.height - 8, `${w}: знак под сердцем, а не на нём`);
    assert.deepEqual([...await page.evaluate(scanLook), ...await badTouch(page)], [], `${w}: ничего не наезжает`);
    await leaveShape(page);
    assert.deepEqual(await fields(page), mine);
    assert.deepEqual(errors, []);
    await ctx.close();
  }
});

test('Круг Луны: облик действием, бонусным действием и облик элементаля открываются со своих плиток', async () => {
  for (const [name, some, way] of /** @type {[RegExp, RegExp, string][]} */ ([[/^Дикий облик$/, /Опасность/, 'Действием'], [/^Дикий облик$/, /Опасность/, 'Бонусным'], [/^Облик элементаля$/, /Элементаль|элементаль/, '']])) {
    const { ctx, page, errors } = await open(DRUID14);
    assert.equal(await page.locator('.ft-cls .ft-card', { hasText: 'Лечение ячейкой в облике' }).count(), 0, 'в своём теле это умение места не занимает');
    // на «Бое» стоит столько, сколько влезло; все умения класса открывает знак класса
    await page.click('.ft-cls-mark');
    const card = page.locator('.drawer-layer.is-open .ft-pick-cell, .drawer-layer.is-open .ft-pick-scroll .ft-card').filter({ has: page.locator('.ft-card-nm', { hasText: name }) }).first();
    await card.click();
    // одно умение — одна плитка: чем превратиться, выбирают переключателем внутри (Алексей 2026-12-23)
    if (way) await page.locator('.drawer-layer.is-open .mode-sw[data-modes="way"] .mode-sw-b', { hasText: way }).click();
    await page.locator('.drawer-layer.is-open .use-btn', { hasText: 'Выбрать облик' }).click();
    await page.locator('.fm-c').first().waitFor();
    assert.match(await page.locator('.fm-out').innerText(), some, String(name));
    await page.locator('.fm-c').first().click();
    await page.locator('.pk-go').click();
    await page.locator('.fm-off').first().waitFor();
    await turned(page);
    assert.deepEqual(errors, []);
    await ctx.close();
  }
});
