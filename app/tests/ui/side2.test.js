// Левая шторка «Все броски» в версии 2.0 (engine/ui/side2.js; Алексей 2026-12-23: «плитки не наши… вкладки с плитками
// навыков конфликтуют»):
//  — 31 бросок плитками одного размера, все на первом экране без прокрутки на любом телефоне;
//  — плитка усиления ровно того же размера, что на «Бое»;
//  — у героев всех 13 классов на 1, 11 и 20 уровне ничего не обрезано и не наезжает, всё нажимается пальцем;
//  — режим броска: нажатие включает, второе гасит; усиление «на следующий бросок» зажигает его само;
//  — итог броска встаёт внизу и не закрывает ни режим, ни плитки; «Что это?» объясняет и бросает;
//  — облик зверя назван, инициатива на своём месте.
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { startServer } from '../helpers/server.js';
import { launch, watchErrors, waitReady, drawerStill, beShape } from '../helpers/browser.js';
import { PHONES } from '../helpers/phones.js';
import { scanTouch, SCAN } from '../helpers/touch.js';
import { scanLook } from '../helpers/sweep.js';
import { walk } from '../rules/helpers.js';
import { rules2014 } from '../../rules/2014/index.js';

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

/** Открыть шторку жестом у героя стенда. @param {import('playwright').Browser} b @param {typeof PHONES[number]} ph @param {{hero?: string, own?: any, side?: string}} [o] */
async function openSide(b, ph, o = {}) {
  const ctx = await b.newContext({ ...ph.options, hasTouch: true });
  if (o.own) await ctx.addInitScript((h) => { /** @type {any} */ (globalThis).APP_STAND_HERO = h; }, o.own);
  const page = await ctx.newPage();
  const errors = watchErrors(page);
  await page.goto(server.appUrl + 'stand/sheet/?tab=fight' + (o.hero ? `&hero=${o.hero}` : '') + (o.side ? `&side=${o.side}` : ''));
  await waitReady(page);
  await swipeOpen(page);
  return { ctx, page, errors };
}

/** @param {import('playwright').Page} page */
async function swipeOpen(page) {
  await page.evaluate(() => {
    const t = /** @type {Element} */ (document.elementFromPoint(100, 400));
    const at = (/** @type {number} */ x) => new Touch({ identifier: 1, target: t, clientX: x, clientY: 400 });
    t.dispatchEvent(new TouchEvent('touchstart', { bubbles: true, touches: [at(100)], changedTouches: [at(100)] }));
    t.dispatchEvent(new TouchEvent('touchend', { bubbles: true, touches: [], changedTouches: [at(300)] }));
  });
  await page.locator('.side-layer.is-open').waitFor();
  await page.waitForTimeout(350);
}

/** Что не так с бросками: размеры, первый экран, наезды имени на число. @param {import('playwright').Page} page */
const rolls = (page) => page.evaluate(() => {
  const size = (/** @type {Element} */ e) => { const r = e.getBoundingClientRect(); return `${r.width.toFixed(1)}×${r.height.toFixed(1)}`; };
  const all = [...document.querySelectorAll('.side2 .side-r')];
  const view = /** @type {Element} */ (document.querySelector('.side-body')).getBoundingClientRect();
  const fight = document.querySelector('.fight .ft-fields .ft-card[data-tile]');
  const boosts = [...document.querySelectorAll('.side2 .side-act')];
  const text = (/** @type {Element} */ n) => { const r = document.createRange(); r.selectNodeContents(n); return [...r.getClientRects()]; };
  return {
    n: all.length,
    sizes: [...new Set(all.map(size))],
    below: all.filter((b) => b.getBoundingClientRect().bottom > view.bottom + 0.5).map((b) => b.textContent),
    fight: fight ? size(fight) : '',
    boosts: [...new Set(boosts.map(size))],
    // на плитке только имя и число: подпись «Инт», «Лов» у навыков мешала (Алексей 2026-12-24)
    extra: all.filter((b) => b.querySelector('.num-u, .num-m, .num-s')).map((b) => b.textContent),
    cross: all.filter((b) => {
      const box = b.getBoundingClientRect();
      const t = /** @type {HTMLElement} */ (b.querySelector('.side-r-t'));
      return text(t).some((r) => r.right > box.right - 1) || t.getBoundingClientRect().bottom > /** @type {Element} */ (b.querySelector('.side-r-v')).getBoundingClientRect().top + 1 || t.scrollHeight > t.clientHeight + 3;
    }).map((b) => b.textContent),
  };
});

for (const side of ['kinds', 'blocks']) test(`${side === 'blocks' ? 'по характеристикам' : 'по видам'}: герои всех классов на 1, 11 и 20 уровне: одна плитка, все броски на первом экране, ничего не обрезано`, async () => {
  const bundle = rules2014();
  /** @type {string[]} */
  const bad = [];
  let n = 0;
  for (const cls of bundle.classes) {
    const subs = bundle.subclasses.filter((/** @type {any} */ s) => s.cls === cls.id);
    /** @type {Map<number, any>} */
    const heroes = new Map();
    walk(subs[1 % subs.length].id, bundle, (l, hero) => { if ([1, 11, 20].includes(l)) heroes.set(l, { ...structuredClone(hero), who: { name: 'Герой' } }); }, cls.id);
    for (const [lvl, own] of heroes) {
      // 1 и 11 уровень на разных телефонах, у соседнего порядка — со сдвигом
      const ph = PHONES[((n += 1) + (side === 'blocks' ? 2 : 0)) % PHONES.length];
      const who = `${cls.n} ${lvl}, ${ph.name}`;
      const { ctx, page, errors } = await openSide(browser, ph, { own, side });
      // каждый третий герой — широким шрифтом, как на сборке GitHub и на части Android
      if (n % 3 === 0) {
        await page.addStyleTag({ content: '*{font-family:"DejaVu Sans","Verdana" !important}' });
        await page.evaluate(() => dispatchEvent(new Event('resize')));
        await page.waitForTimeout(80);
      }
      const r = await rolls(page);
      if (r.n !== 31) bad.push(`${who}: бросков ${r.n}`);
      if (r.sizes.length !== 1) bad.push(`${who}: плитки разного размера ${r.sizes.join(', ')}`);
      if (r.below.length) bad.push(`${who}: не на первом экране ${r.below.join(', ')}`);
      if (r.cross.length) bad.push(`${who}: название и число мешают друг другу: ${r.cross.join(', ')}`);
      if (r.extra.length) bad.push(`${who}: у броска лишняя подпись: ${r.extra.join(', ')}`);
      if (r.boosts.length > 1 || (r.boosts.length && r.fight && r.boosts[0] !== r.fight)) bad.push(`${who}: усиления ${r.boosts.join(', ')}, на «Бое» ${r.fight}`);
      /** @type {Set<string>} */
      const seen = new Set();
      for (const top of [0, 9999]) {
        await page.evaluate((y) => { /** @type {HTMLElement} */ (document.querySelector('.side-body')).scrollTop = y; }, top);
        for (const x of [...await page.evaluate(scanLook), ...await page.evaluate(scanTouch, SCAN)]) {
          const k = `${x.kind} ${x.sel} «${x.text}» ${x.v}`;
          if (!seen.has(k)) { seen.add(k); bad.push(`${who}: ${k}`); }
        }
      }
      for (const e of errors) bad.push(`${who}: ${e}`);
      await ctx.close();
    }
  }
  assert.deepEqual(bad, []);
});

test('режим броска: нажатие включает, второе гасит; виды бросков различаются; кружков «i» нет', async () => {
  const { ctx, page, errors } = await openSide(browser, PHONES[0]);
  const adv = page.locator('.s2-top .mode-sw-b[data-mode="1"]');
  assert.equal(await page.locator('.s2-top .mode-sw-b').count(), 2, 'две кнопки: «Обычный» — это когда не горит ни одна');
  assert.equal(await page.locator('.s2-top .mode-sw-b.is-on').count(), 0);
  await adv.click();
  assert.equal(await adv.getAttribute('aria-pressed'), 'true');
  await page.locator('.side-r[data-skill="stealth"]').click();
  assert.match(await page.locator('.side-out .tot-s').innerText(), /\d+.*\d+/, 'бросок с преимуществом: два кубика');
  assert.equal(await page.locator('.s2-top .mode-sw-b.is-on').count(), 0, 'режим действует на один бросок и гаснет сам');
  await adv.click();
  await adv.click();
  assert.equal(await page.locator('.s2-top .mode-sw-b.is-on').count(), 0, 'второе нажатие гасит');
  assert.deepEqual(await page.$$eval('.s2-sec', (ss) => ss.map((s) => [/** @type {HTMLElement} */ (s).dataset.sec, s.querySelectorAll('.side-r').length])), [['check', 6], ['save', 6], ['skill', 18]]);
  assert.equal(await page.locator('.side .side-i').count(), 0);
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('итог броска внизу: режим и плитки открыты', async () => {
  for (const ph of PHONES) {
    const { ctx, page } = await openSide(browser, ph);
    await page.locator('.side-r.is-save[data-k="roll.save-dex-"]').click();
    assert.equal(await page.locator('.side-out .tot-m').innerText(), 'Спасбросок: Ловкость');
    const hid = await page.evaluate(() => {
      const f = /** @type {Element} */ (document.querySelector('.side-float')).getBoundingClientRect();
      return [...document.querySelectorAll('.side2 :is(.side-r, .mode-sw-b)')].filter((b) => b.getBoundingClientRect().bottom > f.top + 0.5).map((b) => b.textContent);
    });
    assert.deepEqual(hid, [], `${ph.name}: итог ничего не закрывает`);
    await ctx.close();
  }
});

test('усиление: «Усиления» докатывают, плитка открывает окно, включённое видно наверху и внизу и снимается', async () => {
  const { ctx, page, errors } = await openSide(browser, PHONES[0]);
  await page.locator('.s2-boosts').click();
  await page.waitForTimeout(600);
  assert.equal(await page.locator('.side.is-low').count(), 1, 'внизу теперь «К броскам»');
  const pill = page.locator('.side-act', { hasText: 'Поток хаоса' });
  const left = () => pill.locator('.rs-left').getAttribute('aria-label');
  // усиление сначала читается: «Закрыть» без последствий
  await pill.click();
  await page.locator('.side-info-sheet .si-do').waitFor();
  await page.locator('.side-info-sheet .drawer-close').click();
  await page.waitForFunction(() => !document.querySelector('.side-info-sheet'));
  await page.waitForTimeout(500); // карточка ещё уходит створками: нажатие сквозь неё сдвинуло бы лист
  assert.equal(await page.locator('.side-act.is-armed').count(), 0, 'после «Закрыть» ничего не включилось');
  assert.equal(await left(), 'осталось 1 из 1');
  await pill.click();
  await page.locator('.si-do').click();
  await page.waitForTimeout(300);
  await page.locator('.s2-boosts').click();
  await page.waitForTimeout(600);
  assert.match(await page.locator('.s2-boosts').innerText(), /включено/);
  assert.match(await page.locator('.s2-top .mode-sw-b[data-mode="1"].is-on').innerText(), /Поток хаоса/);
  assert.equal(await page.locator('.side-r[data-adv="1"]').count(), 31, 'у каждого броска знак преимущества');
  await page.locator('.s2-top .mode-sw-b[data-mode="1"]').click();
  assert.equal(await page.locator('.s2-top .mode-sw-b.is-on').count(), 0, 'нажатие сняло усиление');
  assert.doesNotMatch(await page.locator('.s2-boosts').innerText(), /включено/);
  assert.equal(await left(), 'осталось 1 из 1', 'передумал — использование вернулось');
  // включил и бросил: два к20, усиление потрачено, режим погас
  await page.locator('.s2-boosts').click();
  await page.waitForTimeout(600);
  await pill.click();
  await page.locator('.si-do').click();
  await page.waitForTimeout(300);
  await page.locator('.s2-boosts').click();
  await page.waitForTimeout(600);
  await page.locator('.side-r[data-skill="stealth"]').click();
  assert.match(await page.locator('.side-out .tot-s').innerText(), /не в счёт/, 'бросили два к20');
  assert.equal(await page.locator('.s2-top .mode-sw-b.is-on').count(), 0);
  assert.equal(await page.locator('.side-r[data-adv="1"]').count(), 0);
  assert.equal(await left(), 'осталось 0 из 1');
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('«Что это?»: разделы и знаки словами, строка открывает характеристику, оттуда можно бросить', async () => {
  const { ctx, page, errors } = await openSide(browser, PHONES[1]);
  await page.locator('.s2-help').click();
  assert.equal(await page.locator('.pk-row').count(), 8, 'что значат плитки, инициатива и шесть характеристик');
  await page.locator('.pk-row', { hasText: 'Ловкость' }).last().click();
  await page.waitForTimeout(400);
  await page.getByRole('button', { name: /Бросить: Скрытность/ }).click();
  assert.equal(await page.locator('.side-out .tot-m').innerText(), 'Скрытность');
  assert.deepEqual(errors, []);
  await ctx.close();
});

for (const side of ['kinds', 'blocks']) test(`облик зверя (${side}): зверь назван, числа его, все броски на первом экране`, async () => {
  for (const ph of [PHONES[0], PHONES[2]]) {
    const { ctx, page, errors } = await openSide(browser, ph, { hero: 'druid', side });
    const str = page.locator('.side2 .is-check').first();
    const before = await str.getAttribute('data-score');
    await page.mouse.click(ph.options.viewport ? ph.options.viewport.width - 10 : 350, 300);
    await page.waitForTimeout(400);
    await beShape(page, 'black-bear', { find: 'медведь' });
    await page.waitForTimeout(500);
    await swipeOpen(page);
    assert.equal((await page.locator('.part-h-t').innerText()).replace(/\u00a0/g, ' '), 'в облике «Чёрный медведь»');
    assert.equal(await str.getAttribute('data-score'), '15');
    assert.notEqual(before, '15');
    const r = await rolls(page);
    assert.deepEqual([r.n, r.sizes.length, r.below, r.cross], [31, 1, [], []]);
    assert.deepEqual(errors, []);
    await ctx.close();
  }
});

test('порядок бросков выбирается в «Настройках» и переживает перезагрузку', async () => {
  const ctx = await browser.newContext({ ...PHONES[1].options, hasTouch: true });
  const page = await ctx.newPage();
  const errors = watchErrors(page);
  await page.goto(server.appUrl + 'stand/sheet/?tab=fight');
  await waitReady(page);
  await page.click('.hero-top .ft-gear');
  assert.equal(await page.getAttribute('.set-side .mode-sw-b[data-mode="kinds"]', 'aria-checked'), 'true');
  await drawerStill(page, '.set-side');
  for (const b of await page.locator('.set-side .mode-sw-b').all()) {
    const r = /** @type {{height: number}} */ (await b.boundingBox());
    assert.ok(r.height >= 44);
    assert.equal(await b.evaluate((x) => x.scrollWidth > x.clientWidth + 1), false, 'подпись не обрезана');
  }
  await page.locator('.set-side .mode-sw-b', { hasText: 'Блоками' }).click();
  await page.click('.drawer-close');
  await page.waitForTimeout(400);
  await swipeOpen(page);
  const blocks = () => page.$$eval('.s2-block', (bs) => bs.map((b) => [/** @type {HTMLElement} */ (b).dataset.ab, b.querySelectorAll('.side-r').length]));
  assert.deepEqual(await blocks(), [['str', 3], ['dex', 5], ['con', 2], ['int', 7], ['wis', 7], ['cha', 6]]);
  assert.equal(await page.evaluate(() => localStorage.getItem('app-side-way')), 'blocks');
  assert.deepEqual(errors, []);
  await ctx.close();
  // новый запуск с тем же выбором
  const again = await browser.newContext({ ...PHONES[1].options, hasTouch: true });
  await again.addInitScript(() => localStorage.setItem('app-side-way', 'blocks'));
  const p2 = await again.newPage();
  await p2.goto(server.appUrl + 'stand/sheet/?tab=fight');
  await waitReady(p2);
  await swipeOpen(p2);
  assert.equal(await p2.locator('.s2-block').count(), 6);
  await again.close();
});

// Алексей 2026-12-26: улучшенное «Стекло» — «вариант, который можно выбрать в настройках», и «насколько все ломается, не ломается»
test('вид приложения меняется в «Настройках» сразу, переживает перезагрузку и ничего не двигает', async () => {
  const ctx = await browser.newContext({ ...PHONES[1].options, hasTouch: true });
  const page = await ctx.newPage();
  const errors = watchErrors(page);
  const open = async () => { await page.goto(server.appUrl + 'stand/sheet/?tab=fight'); await waitReady(page); };
  const boxes = () => page.$$eval('.hero-top *, .sheet-pane:not([hidden]) *, .tabbar *', (es) => es.map((e) => { const r = e.getBoundingClientRect(); return [Math.round(r.x), Math.round(r.y), Math.round(r.width), Math.round(r.height)].join(' '); }));
  const heart = () => page.$eval('.hp-seal', (e) => getComputedStyle(e).backgroundImage);
  await page.addInitScript(() => { if (!sessionStorage.getItem('was')) { sessionStorage.setItem('was', '1'); localStorage.setItem('app-skin', 'glass'); } }); // прежний ключ: выбор, сделанный до смены основного вида
  await open();
  const was = await boxes();
  assert.ok(was.length > 100);
  assert.match(await heart(), /skins\/cut\/img/, 'основной вид «Огранка», и у тех, кто раньше выбирал «Стекло»');
  assert.ok(!(await page.$eval('.ft-card', (e) => getComputedStyle(e).backgroundImage)).includes('116deg'), 'косого отблеска на плитках нет');
  await page.click('.hero-top .ft-gear');
  await drawerStill(page, '.set-skin');
  await page.locator('.set-skin .mode-sw-b', { hasText: 'Стекло' }).click();
  assert.ok(!(await heart()).includes('url('), 'лист под окном переоделся сразу');
  await open();
  assert.ok(!(await heart()).includes('url('), 'после перезагрузки выбор на месте');
  assert.deepEqual(await boxes(), was, 'размеры и места те же');
  await page.click('.hero-top .ft-gear');
  await drawerStill(page, '.set-skin');
  await page.locator('.set-skin .mode-sw-b', { hasText: 'Огранка' }).click();
  assert.match(await heart(), /skins\/cut\/img/, 'и обратно');
  assert.deepEqual(errors, []);
  await ctx.close();
});
