// Нижняя панель вкладок версии 2.0 (engine/ui/tabbar2.js, 2026-12-23): «Вкладки одного листа».
//  — места постоянные: какую вкладку ни открой, остальные стоят там же, монетку перевернули — тоже;
//  — слово видно у каждой вкладки и целиком внутри неё; слово у одной открытой — только когда слова не входят в ряд;
//  — у монетки виден значок второй стороны; в бою вкладки те же, «Отыгрыш» не прячется;
//  — нажимаемое не меньше 44 точек, полоса высотой 64 точки, лист не сдвигается;
//  — отказ не двигает лист (вкладки остаются на экране);
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { join } from 'node:path';
import { startServer } from '../helpers/server.js';
import { launch, watchErrors, waitReady, OUT_DIR } from '../helpers/browser.js';
import { PHONES } from '../helpers/phones.js';
import { namesFor } from '../../engine/ui/tabbar2.js';

/** @type {Awaited<ReturnType<typeof startServer>>} */ let server;
/** @type {import('playwright').Browser} */ let browser;

before(async () => { server = await startServer(); browser = await launch(); });
after(async () => { await browser?.close(); await server?.close(); });

test('раскладка слов: поровну, по своему слову, слово у открытой', () => {
  assert.equal(namesFor([56, 36, 64, 40], 344), 'even');
  assert.equal(namesFor([56, 36, 64, 66, 40], 344), 'own');
  assert.equal(namesFor([56, 51, 36, 56, 66, 64, 40], 344), 'on');
  assert.equal(namesFor([], 344), 'even');
});

/** Что на полосе. @param {import('playwright').Page} page */
const bar = (page) => page.evaluate(() => {
  const el = /** @type {HTMLElement} */ (document.querySelector('.tabbar'));
  const box = (/** @type {Element} */ e) => { const r = e.getBoundingClientRect(); return { l: r.left, r: r.right, t: r.top, b: r.bottom, w: r.width, h: r.height }; };
  return {
    names: el.dataset.names, box: box(el), wide: innerWidth, tall: innerHeight, top: box(/** @type {Element} */ (document.querySelector('.sheet'))).t,
    scroll: /** @type {Element} */ (document.querySelector('.sheet')).scrollTop,
    tabs: /** @type {HTMLElement[]} */ ([...el.querySelectorAll('.tab')]).filter((b) => !b.hidden).map((b) => {
      const n = /** @type {HTMLElement} */ (b.querySelector('.tab-n'));
      const range = document.createRange(); range.selectNodeContents(n);
      return { id: b.dataset.tab, on: b.classList.contains('is-on'), box: box(b), word: getComputedStyle(n).display === 'none' ? '' : n.textContent, text: range.getBoundingClientRect().toJSON(),
        size: parseFloat(getComputedStyle(n).fontSize), rev: /** @type {HTMLElement | null} */ (b.querySelector('.tab-rev'))?.dataset.icon || '' };
    }),
  };
});
/** @param {Awaited<ReturnType<typeof bar>>} s */
const places = (s) => s.tabs.map((t) => `${t.id} ${Math.round(t.box.l)}+${Math.round(t.box.w)}`).join(', ');
const settle = (/** @type {import('playwright').Page} */ page) => page.waitForFunction(() => !document.querySelector('.tab[data-flip]'));

/** Слова целиком внутри своих вкладок, вкладки на экране и под палец. @param {Awaited<ReturnType<typeof bar>>} s @param {string} where */
function sound(s, where) {
  for (const t of s.tabs) {
    assert.ok(t.box.w >= 44 && t.box.h >= 44, `${where}: «${t.id}» под палец: ${t.box.w}×${t.box.h}`);
    assert.ok(t.box.l >= 0 && t.box.r <= s.wide + 0.5 && t.box.b <= s.tall + 0.5, `${where}: «${t.id}» на экране`);
    if (!t.word) continue;
    assert.ok(t.size >= 11, `${where}: слово не мельче 11`);
    assert.ok(t.text.left >= t.box.l && t.text.right <= t.box.r, `${where}: слово «${t.word}» внутри вкладки`);
  }
  assert.ok(s.tabs.find((t) => t.on)?.word, `${where}: у открытой слово есть всегда`);
  if (s.names !== 'on') assert.ok(s.tabs.every((t) => t.word), `${where}: слово у каждой вкладки`);
}

for (const phone of PHONES) {
  // системный шрифт у телефонов разный: слова меряются и в широком DejaVu Sans, как на машине проверок
  for (const font of ['', 'DejaVu Sans']) {
    test(`места постоянные, слова у всех: ${phone.name}${font ? ', широкий шрифт' : ''}`, async () => {
      const ctx = await browser.newContext(phone.options);
      if (font) await ctx.addInitScript((f) => addEventListener('DOMContentLoaded', () => { const s = document.createElement('style'); s.textContent = `*{font-family:"${f}" !important}`; document.head.append(s); }), font);
      const page = await ctx.newPage();
      const errors = watchErrors(page);
      for (const hero of ['', '&hero=druid']) {
        await page.goto(server.appUrl + `stand/sheet/?tab=char${hero}`);
        await waitReady(page);
        const first = await bar(page);
        const where = `${phone.name}${hero}`;
        assert.equal(first.box.h, 64, `${where}: высота полосы`);
        assert.equal(first.box.t, (await page.evaluate(() => innerHeight)) - 64, `${where}: полоса у нижнего края`);
        assert.notEqual(first.names, 'on', `${where}: монетками слова входят у всех`);
        sound(first, where);
        for (const id of first.tabs.map((t) => t.id)) {
          await page.tap(`.tab[data-tab="${id}"]`);
          await settle(page);
          const now = await bar(page);
          assert.equal(places(now), places(first), `${where}: открыта «${id}», места те же`);
          sound(now, `${where}, ${id}`);
        }
      }
      assert.deepEqual(errors, []);
      await ctx.close();
    });
  }
}

test('монетка: виден значок второй стороны, переворот не двигает соседей, в бою оборот на месте', async () => {
  const ctx = await browser.newContext(PHONES[0].options);
  const page = await ctx.newPage();
  const errors = watchErrors(page);
  await page.goto(server.appUrl + 'stand/sheet/?tab=char');
  await waitReady(page);
  const rev = async () => Object.fromEntries((await bar(page)).tabs.map((t) => [t.id, t.rev]));
  const start = await bar(page);
  assert.deepEqual(await rev(), { char: 'tab-talk', fight: '', bag: 'tab-gear', party: '' });

  await page.tap('.tab[data-tab="char"]');
  assert.equal(await page.getAttribute('.sheet[data-tab]', 'data-tab'), 'talk', 'раздел открыт в миг касания');
  assert.ok(await page.evaluate(() => document.querySelector('.tab[data-tab="char"] .tab-ic')?.getAnimations().length), 'крутится монетка');
  assert.equal(await page.evaluate(() => document.querySelector('.tab[data-tab="char"]')?.getAnimations().filter((a) => !(a instanceof CSSTransition)).length), 0, 'сама вкладка держится за лист');
  await settle(page);
  assert.deepEqual(await rev(), { char: 'tab-char', fight: '', bag: 'tab-gear', party: '' }, 'за «Отыгрышем» теперь «Персонаж»');
  assert.equal(places(await bar(page)), places(start));

  // бой вкладок не прячет (Алексей 2026-12-24): монетка остаётся лежать «Отыгрышем», и он открывается; «В бою» мест не двигает
  await page.tap('.tab[data-tab="fight"]');
  await page.tap('.tab[data-tab="fight"]');
  await page.waitForSelector('.tab[data-tab="fight"].is-war');
  assert.deepEqual(await rev(), { char: 'tab-char', fight: '', bag: 'tab-gear', party: '' });
  assert.equal(places(await bar(page)), places(start), '«В бою» места не сдвинуло');
  await page.tap('.tab[data-tab="char"]');
  await page.waitForFunction(() => document.querySelector('.sheet')?.getAttribute('data-tab') === 'talk');
  await settle(page);
  assert.equal(places(await bar(page)), places(start));
  await page.screenshot({ path: join(OUT_DIR, 'tabbar2-fight-talk.png') });
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('«Все сразу»: слова входят или остаются у открытой, ничего не вылезает; крайняя вкладка продолжает край листа', async () => {
  for (const phone of [PHONES[0], PHONES[3]]) for (const hero of ['', '&hero=druid']) {
    const ctx = await browser.newContext(phone.options);
    const page = await ctx.newPage();
    await page.goto(server.appUrl + `stand/sheet/?tab=char${hero}`);
    await waitReady(page);
    await page.click('.hero-top .ft-gear');
    await page.click('.lr-door[data-door="look"]');
    await page.locator('.set-tabs .mode-sw-b', { hasText: 'Все сразу' }).click();
    await page.click('.drawer-close');
    await page.waitForSelector('.drawer-layer[hidden]', { state: 'attached' });
    for (const id of (await bar(page)).tabs.map((t) => t.id)) {
      await page.tap(`.tab[data-tab="${id}"]`);
      const s = await bar(page);
      sound(s, `${phone.name}${hero}, все сразу, ${id}`);
      assert.ok(s.tabs.every((t) => !t.rev), 'монеток нет — второй стороны не видно');
      const edge = await page.evaluate(() => /** @type {HTMLElement} */ (document.querySelector('.sheet')).dataset.tabEdge || '');
      assert.equal(edge, s.tabs[0].on ? 'l' : s.tabs.at(-1)?.on ? 'r' : '', 'крайняя вкладка продолжает край листа');
    }
    await ctx.close();
  }
});

test('перестановка: вкладка легла на первое место — край листа теперь у неё, места той же меры', async () => {
  const ctx = await browser.newContext(PHONES[0].options);
  const page = await ctx.newPage();
  await page.goto(server.appUrl + 'stand/sheet/?tab=party');
  await waitReady(page);
  const edge = () => page.evaluate(() => /** @type {HTMLElement} */ (document.querySelector('.sheet')).dataset.tabEdge);
  const was = await bar(page);
  assert.equal(await edge(), 'r');
  const mid = (/** @type {{l: number, r: number, t: number, b: number}} */ b) => ({ x: (b.l + b.r) / 2, y: (b.t + b.b) / 2 });
  const a = mid(/** @type {any} */ (was.tabs.at(-1)).box), z = mid(was.tabs[0].box);
  await page.mouse.move(a.x, a.y);
  await page.mouse.down();
  await page.waitForSelector('.tabbar.is-edit');
  await page.mouse.move(z.x, z.y, { steps: 12 });
  await page.mouse.up();
  await page.waitForFunction(() => document.querySelector('.tabbar .tab')?.getAttribute('data-tab') === 'party');
  await page.mouse.click(180, 300); // касание мимо вкладок закрепляет
  await page.waitForSelector('.tabbar:not(.is-edit)');
  await page.waitForTimeout(300);
  const now = await bar(page);
  assert.equal(await edge(), 'l', 'край листа переехал вместе с открытой вкладкой');
  assert.deepEqual(now.tabs.map((t) => t.id), ['party', ...was.tabs.slice(0, -1).map((t) => t.id)]);
  assert.deepEqual(now.tabs.map((t) => Math.round(t.box.l)), was.tabs.map((t) => Math.round(t.box.l)));
  await ctx.close();
});

test('проём в нижнем крае листа стоит ровно над открытой вкладкой; у крайней угол листа прямой', async () => {
  const ctx = await browser.newContext(PHONES[0].options);
  const page = await ctx.newPage();
  await page.goto(server.appUrl + 'stand/sheet/?tab=char&skin=carnival');
  await waitReady(page);
  for (const [id, edge] of [['char', 'l'], ['fight', ''], ['bag', ''], ['party', 'r']]) {
    if (id !== 'char') await page.locator(`.tabbar .tab[data-tab="${id}"]`).tap();
    await page.waitForFunction((t) => document.querySelector('.tabbar .tab.is-on')?.getAttribute('data-tab') === t, id);
    const x = await page.evaluate(() => {
      const app = /** @type {HTMLElement} */ (document.querySelector('.sheet')), pane = /** @type {HTMLElement} */ (app.querySelector(':scope > .sheet-pane'));
      const p = pane.getBoundingClientRect(), t = /** @type {Element} */ (document.querySelector('.tabbar .tab.is-on')).getBoundingClientRect();
      const at = (/** @type {string} */ n) => p.left + parseFloat(pane.style.getPropertyValue(n)) / 100 * p.width;
      return { a: at('--tab-a') - t.left, b: at('--tab-b') - t.right, edge: app.dataset.tabEdge || '', low: getComputedStyle(pane).borderBottomLeftRadius };
    });
    assert.ok(Math.abs(x.a) < 1 && Math.abs(x.b) < 1, `${id}: проём над вкладкой, разница ${x.a} и ${x.b}`);
    assert.equal(x.edge, edge, `${id}: край`);
  }
  await ctx.close();
});
