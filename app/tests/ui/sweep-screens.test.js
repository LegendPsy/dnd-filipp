// Обход экранов вне листа (Fable, 2026-12-19): главная, создание героя. Обход героев (sweep.test.js) смотрит
// только лист; на этих экранах жили кнопки ниже 44 точек («Начать заново», поиск), обрезанная подсказка поля кода и тупик:
// у волшебника 20 уровень упирался в пустое окно «выбери 2» без единого слова.
//  1. Главная: пустая, с открытым полем кода, с ошибкой кода — ничего не обрезано, всё под палец.
//  2. Создание героя: все шаги у четырёх классов (воин, жрец, монах, волшебник) под теми же сканерами.
//  3. Скорость меньше из-за тяжёлого доспеха — окно «Скорость» говорит почему.
// Новый уровень у каждого из 13 классов, с 1 до 20, — level-all.test.js.
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { startServer } from '../helpers/server.js';
import { launch, waitReady } from '../helpers/browser.js';
import { PHONES } from '../helpers/phones.js';
import { scanTouch, MIN_FONT, MIN_TAP } from '../helpers/touch.js';
import { scanLook, ALLOW } from '../helpers/sweep.js';
import { walk } from '../rules/helpers.js';
import { rules2014 } from '../../rules/2014/index.js';

/** @type {Awaited<ReturnType<typeof startServer>>} */ let server;
/** @type {import('playwright').Browser} */ let browser;
before(async () => { server = await startServer(); browser = await launch(); });
after(async () => { await browser?.close(); await server?.close(); });

const PH = PHONES[0]; // Galaxy S8, 360 точек
const bundle = rules2014();
/** Не находка на этих экранах: то же, что в окнах, и номер сборки на главной. */
const OK = [...ALLOW, ['latin', /^div\.version$/, 'номер сборки на главной']];

/** Находки экрана. @param {import('playwright').Page} page @param {string} where @param {Map<string, string>} bad */
async function scan(page, where, bad) {
  // имена и подписи плиток подбираются к следующему кадру (picks.js settle): смотреть то, что видит глаз, а не до него
  await page.evaluate(() => new Promise((done) => { requestAnimationFrame(() => requestAnimationFrame(done)); }));
  for (const x of [...await page.evaluate(scanLook), ...await page.evaluate(scanTouch, { minFont: MIN_FONT, minTap: MIN_TAP })]) {
    if (OK.some(([k, re]) => k === x.kind && /** @type {RegExp} */ (re).test(x.sel))) continue;
    const k = `${x.kind} | ${x.sel}`;
    if (!bad.has(k)) bad.set(k, `${k}: «${x.text}» ${x.v} — ${where}`);
  }
  // подсказка в поле не должна обрезаться: её не дочитать
  for (const t of await page.evaluate(() => [...document.querySelectorAll('input[placeholder]')].filter((e) => e.getBoundingClientRect().width > 0 && !(/** @type {HTMLInputElement} */ (e)).value).map((e) => {
    const i = /** @type {HTMLInputElement} */ (e);
    const cs = getComputedStyle(i);
    const c = document.createElement('canvas').getContext('2d');
    if (!c) return '';
    c.font = `${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`;
    const room = i.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight);
    return c.measureText(i.placeholder).width > room + 1 ? i.placeholder : '';
  }).filter(Boolean))) bad.set('placeholder ' + t, `подсказка поля обрезана: «${t}» — ${where}`);
}

test('главная: пустая, поле кода, ошибка кода — ничего не обрезано, всё под палец', async () => {
  const ctx = await browser.newContext({ ...PH.options, hasTouch: true });
  await ctx.route(/supabase\.co/, (r) => r.abort());
  const page = await ctx.newPage();
  /** @type {Map<string, string>} */
  const bad = new Map();
  await page.goto(server.appUrl);
  assert.equal(await waitReady(page), '1');
  await scan(page, 'главная пустая', bad);
  await page.locator('.home-ready').tap();
  await page.locator('.home-shelf.is-open').waitFor();
  await page.waitForTimeout(400);
  await scan(page, 'главная, шторка «Готовые герои»', bad);
  await page.locator('.home-open-go').tap();
  await page.locator('input').first().waitFor();
  await scan(page, 'главная, поле кода', bad);
  await page.locator('input').first().fill('абракадабра');
  await page.keyboard.press('Enter');
  await page.waitForTimeout(300);
  await scan(page, 'главная, неверный код', bad);
  assert.deepEqual([...bad.values()], []);
  await ctx.close();
});

for (const cls of ['fighter', 'cleric', 'monk', 'wizard']) {
  test(`создание героя: на каждом шаге ничего не обрезано, всё под палец — ${cls}`, { timeout: 180000 }, async () => {
    const ctx = await browser.newContext({ ...PH.options, hasTouch: true });
    ctx.setDefaultTimeout(5000);
    const page = await ctx.newPage();
    /** @type {Map<string, string>} */
    const bad = new Map();
    await page.goto(server.appUrl + 'stand/create/?new=1');
    await waitReady(page);
    const kindOf = () => page.evaluate(() => /** @type {HTMLElement} */ (document.querySelector('.mk-body')).dataset.kind);
    let k = 0;
    for (; k < 60; k++) {
      const kind = await kindOf();
      await scan(page, `создание, шаг ${k + 1} «${kind}»`, bad);
      if (kind === 'done') break;
      if (kind === 'class') await page.locator(`.mk-opt[data-id="${cls}"]`).click();
      else if (kind === 'text') await page.locator('.mk-input').fill('Проверочный Герой');
      for (let j = 0; j < 8 && await page.locator('.mk-next').isDisabled(); j++) await page.locator('.mk-opt:not(.is-off):not(.is-on), .mk-scores button:not([disabled])').first().click();
      assert.equal(await page.locator('.mk-next').isDisabled(), false, `застряли на «${kind}»: ${await page.locator('.mk-todo').textContent()}`);
      // слова под списком: окно описания под теми же сканерами
      const info = page.locator('.mk-say button.pk-say').first();
      if (k < 4 && await info.count()) {
        await info.click();
        await page.waitForTimeout(350);
        await scan(page, `создание, шаг ${k + 1} «${kind}», описание`, bad);
        await page.locator('.drawer-close').last().click();
        await page.waitForTimeout(250);
      }
      await page.locator('.mk-next').click();
    }
    assert.equal(await kindOf(), 'done', 'дошли до итога');
    assert.deepEqual([...bad.values()], []);
    await ctx.close();
  });
}

test('скорость меньше из-за тяжёлого доспеха: окно «Скорость» говорит почему и что сделать', async () => {
  const subs = bundle.subclasses.filter((/** @type {any} */ s) => s.cls === 'wizard');
  /** @type {any} */
  let hero = null;
  walk(subs[0].id, bundle, (l, h) => { if (l === 1) hero = structuredClone(h); }, 'wizard');
  // латы на волшебнике с Силой 8
  hero.bag = { ...(hero.bag || {}), items: [...(hero.bag?.items || []), { uid: 'sweep-plate', id: 'plate-armor', eq: 'armor' }] };
  const ctx = await browser.newContext({ ...PH.options, hasTouch: true });
  await ctx.addInitScript((h) => { /** @type {any} */ (globalThis).APP_STAND_HERO = h; }, hero);
  const page = await ctx.newPage();
  await page.goto(server.appUrl + 'stand/sheet/?tab=char');
  assert.equal(await waitReady(page), '1');
  assert.match(await page.locator('.p2-cell[data-k="speed"]').innerText(), /20/);
  await page.locator('.p2-cell[data-k="speed"]').click();
  const why = page.locator('.drawer [data-why="speed-armor"]');
  await why.waitFor();
  assert.match(await why.innerText(), /меньше на 10 футов.*не хватает Силы.*«Экипировка»/s);
  await ctx.close();
});
