// «Крупно и под палец» (отчёт проверки 2026-12-18, шаг 5): на каждом экране текст не мельче 11 точек, а всё нажимаемое
// попадается пальцем: сама кнопка или её невидимая зона ≥ 44 точек по обеим сторонам (tests/helpers/touch.js).
// Исключение для декоративного: атрибут data-small с причиной. Новый экран — добавьте его в SCENES.
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { startServer } from '../helpers/server.js';
import { launch, watchErrors, waitReady } from '../helpers/browser.js';
import { PHONES } from '../helpers/phones.js';
import { badTouch, scanTouch } from '../helpers/touch.js';

/** @type {Awaited<ReturnType<typeof startServer>>} */ let server;
/** @type {import('playwright').Browser} */ let browser;
before(async () => { server = await startServer(); browser = await launch(); });
after(async () => { await browser?.close(); await server?.close(); });

/** Жест пальцем по листу. @param {import('playwright').Page} page */
const swipe = (page, x0, x1, y0 = 400) => page.evaluate(([x0, x1, y0]) => {
  const t = /** @type {Element} */ (document.elementFromPoint(x0, y0));
  const at = (/** @type {number} */ x) => new Touch({ identifier: 1, target: t, clientX: x, clientY: y0 });
  t.dispatchEvent(new TouchEvent('touchstart', { bubbles: true, touches: [at(x0)], changedTouches: [at(x0)] }));
  t.dispatchEvent(new TouchEvent('touchend', { bubbles: true, touches: [], changedTouches: [at(x1)] }));
}, [x0, x1, y0]);

/** Своя запись на «Отыгрыше» через окно (как игрок). @param {import('playwright').Page} page @param {string} cat @param {string} n */
const addNote = async (page, cat, n) => {
  await page.tap('.rl-add');
  await page.waitForSelector('.rl-form');
  const ready = page.locator(`.rl-form .mode-sw-b[data-cat="${cat}"]`);
  if (await ready.count()) await ready.tap();
  else {
    await page.locator('.rl-form .mode-sw-b', { hasText: 'Своя' }).tap();
    await page.fill('.drawer.is-in [name="cat"]', cat);
  }
  await page.fill('.drawer.is-in [name="n"]', n);
  await page.fill('.drawer.is-in [name="text"]', 'Текст записи.');
  await page.locator('.drawer.is-in .go', { hasText: 'Сохранить' }).tap();
  await page.waitForSelector('.drawer-layer', { state: 'hidden' });
};
/** @param {import('playwright').Page} page */
const someNotes = async (page) => {
  await addNote(page, 'Люди', 'Трактирщик Орм');
  await addNote(page, 'Люди', 'Капитан стражи');
  await addNote(page, 'Слухи', 'Башня у реки');
};

/** @typedef {(page: import('playwright').Page, w: number) => Promise<void>} Step */
/** @type {[string, string, Step?][]} */
const SCENES = [
  ...['char', 'talk', 'fight', 'bag', 'gear', 'party'].map((t) => /** @type {[string, string]} */ ([`вкладка ${t}`, `tab=${t}`])),
  ...['char', 'fight', 'bag', 'gear'].map((t) => /** @type {[string, string]} */ ([`друидка, вкладка ${t}`, `hero=druid&tab=${t}`])),
  ['большая сумка', 'hero=hoard&tab=bag'],
  ['окно «Состояния»', 'tab=char', async (page) => {
    await page.tap('.foot-cond');
    await page.locator('.cond-tiles').waitFor();
    await page.tap('.cond-tile[data-cond="poisoned"]');
    await page.waitForTimeout(350);
  }],
  ['правая шторка', 'tab=fight', async (page, w) => {
    await swipe(page, w - 40, w - 260);
    await page.locator('.mg-layer.is-open').waitFor();
    await page.waitForTimeout(350);
  }],
  ['мои записи', 'tab=talk', someNotes],
  ['окно записи', 'tab=talk', async (page) => {
    await someNotes(page);
    await page.tap('.rl-row >> nth=0');
    await page.waitForSelector('.rp-del');
    await page.waitForTimeout(350);
  }],
  ['новая запись', 'tab=talk', async (page) => {
    await someNotes(page);
    await page.tap('.rl-add');
    await page.waitForSelector('.rl-form');
    await page.waitForTimeout(350);
  }],
  ['левая шторка', 'tab=talk', async (page) => {
    await swipe(page, 40, 260);
    await page.waitForTimeout(400);
  }],
  ['окно усиления', 'tab=talk', async (page) => {
    await swipe(page, 40, 260);
    await page.locator('.side[data-fit="1"]').waitFor();
    await page.locator('.s2-boosts').click();
    await page.waitForTimeout(600);
    await page.locator('.side-act').first().click();
    await page.locator('.side-info-sheet').waitFor();
    await page.waitForTimeout(400);
  }],
];

for (const ph of PHONES) {
  test(`текст от 11 точек, нажимаемое под палец 44: ${ph.name}`, async () => {
    const ctx = await browser.newContext({ ...ph.options, hasTouch: true });
    const page = await ctx.newPage();
    const errors = watchErrors(page);
    const w = ph.options.viewport?.width || 360;
    /** @type {string[]} */
    const fails = [];
    for (const [name, q, step] of SCENES) {
      await page.goto(server.appUrl + 'stand/sheet/?' + q);
      assert.equal(await waitReady(page), '1');
      await page.waitForTimeout(200);
      if (step) await step(page, w);
      // одна кнопка «Закрыть» на виду (Алексей 2026-12-19: два «Закрыть» в одном окне лишние)
      const closes = await page.getByRole('button', { name: 'Закрыть', exact: true }).evaluateAll((bs) => bs.filter((b) => {
        const r = b.getBoundingClientRect();
        return r.width > 0 && r.height > 0 && document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2) === b;
      }).length);
      if (closes > 1) fails.push(`${name}: «Закрыть» ${closes} раза`);
      for (const b of await badTouch(page)) fails.push(`${name}: ${b.kind === 'font' ? 'мелкий текст' : 'мелкая кнопка'} ${b.sel} «${b.text}» ${b.v}`);
    }
    assert.deepEqual(fails, []);
    assert.deepEqual(errors, []);
    await ctx.close();
  });
}

test('проверка ловит мелкий текст и тесную кнопку, но пропускает кнопку с широкой невидимой зоной', async () => {
  const page = await browser.newPage();
  await page.setContent(`<p style="font-size:9px">мелко</p>
    <button id="a" style="width:30px;height:30px;margin:60px">а</button>
    <button id="b" style="position:relative;width:30px;height:30px;margin:60px">б<span style="position:absolute;inset:-10px"></span></button>`);
  const bad = await page.evaluate(scanTouch, { minFont: 11, minTap: 44 });
  assert.ok(bad.some((x) => x.kind === 'font' && x.v === '9.00'), 'мелкий текст найден');
  assert.ok(bad.some((x) => x.kind === 'tap' && x.text === 'а'), 'тесная кнопка найдена');
  assert.ok(!bad.some((x) => x.kind === 'tap' && x.text.startsWith('б')), 'кнопка с зоной вокруг цела');
  await page.close();
});
