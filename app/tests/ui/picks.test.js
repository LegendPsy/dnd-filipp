// СПИСОК ВЫБОРА (engine/ui/picks.js; Алексей 2026-12-23: «просто огромные списки огромных кнопок… у нас все компактно»).
// На каждом окне, где из длинного списка берут одно или отмечают несколько, на маленьком и на обычном телефоне:
//  — плитки одного размера, по две в ряд, нажимаются (не ниже 44), имя целиком, подпись не срезана;
//  — список листается вместе с окном: второй прокрутки внутри нет, вбок ничего не едет;
//  — отмеченное собрано первой группой; поиск прячет лишнее и раскрывает свёрнутое.
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { startServer } from '../helpers/server.js';
import { launch, watchErrors, waitReady } from '../helpers/browser.js';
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

/** @typedef {import('playwright').Page} Page */
/** Окна: адрес стенда, как открыть, не меньше скольких вариантов в нём. @type {Record<string, [string, (p: Page) => Promise<any>, number]>} */
const WINDOWS = {
  'Вторая рука': ['tab=gear&hero=hoard', (p) => p.click('.g2-free[data-hand="off"]'), 5],
  'К бою': ['tab=gear&hero=hoard', (p) => p.click('[data-sec="ready"] .b2-edit'), 10],
  'Надеть': ['tab=gear&hero=hoard', (p) => p.click('[data-sec="worn"] .b2-edit'), 4],
  'Под рукой': ['tab=bag&hero=hoard', (p) => p.click('.b2-edit'), 14],
  'Дикий облик': ['tab=fight&hero=druid', (p) => p.locator('.fm-go').first().click(), 14],
  'Подготовка заклинаний': ['tab=char&hero=druid', async (p) => {
    await p.click('.p2-rest');
    await p.locator('.drawer .rest-kind[data-rest="long"] .go').click();
  }, 14],
  'Известные заклинания': ['', async (p) => {
    await p.click('.who');
    await p.click('.go:has-text("Взять 6 уровень")');
    await p.click('.gr-q[data-q="sorcerer-spells"] .gr-pick');
  }, 14],
};

/** @param {string} name @param {any} phone */
async function open(name, phone) {
  const ctx = await browser.newContext({ ...phone.options, hasTouch: true });
  ctx.setDefaultTimeout(8000);
  const page = await ctx.newPage();
  const errors = watchErrors(page);
  const [q, go] = WINDOWS[name];
  await page.goto(`${server.appUrl}stand/sheet/?${q}`);
  await waitReady(page);
  await go(page);
  await page.locator('.drawer .pk-tray .ft-card').first().waitFor();
  await page.waitForTimeout(450);
  return { page, errors, done: () => ctx.close() };
}

/** Что в списке не так. */
function scan() {
  const pk = [.../** @type {NodeListOf<HTMLElement>} */ (document.querySelectorAll('.drawer .pk-tray, .drawer .pk-rows'))];
  const cards = /** @type {HTMLElement[]} */ (pk.flatMap((p) => [...p.querySelectorAll('.ft-card')])).filter((c) => c.offsetParent);
  /** @type {string[]} */
  const bad = [];
  const cut = (/** @type {HTMLElement} */ e) => e.scrollHeight > e.clientHeight + 2 || e.scrollWidth > e.clientWidth + 1;
  const hs = new Set();
  for (const c of cards) {
    const r = c.getBoundingClientRect();
    const nm = /** @type {HTMLElement} */ (c.querySelector('.ft-card-nm'));
    const h = /** @type {HTMLElement|null} */ (c.querySelector('.ft-card-h'));
    hs.add(Math.round(r.height));
    if (r.height < 44 || r.width < 44) bad.push(`${nm.textContent}: мала для пальца`);
    if (cut(nm)) bad.push(`${nm.textContent}: имя срезано`);
    if (h && h.offsetParent && cut(h)) bad.push(`${nm.textContent}: подпись срезана «${h.textContent}»`);
    if (h && h.offsetParent && parseFloat(getComputedStyle(h).fontSize) < 11) bad.push(`${nm.textContent}: подпись мельче 11`);
    if (r.width > innerWidth * 0.6) bad.push(`${nm.textContent}: плитка во всю ширину`);
  }
  if (hs.size > 1) bad.push(`плитки разной высоты: ${[...hs]}`);
  for (const e of pk) {
    if (e.offsetParent && e.scrollHeight > e.clientHeight + 1 && /auto|scroll/.test(getComputedStyle(e).overflowY)) bad.push('внутри окна вторая прокрутка');
  }
  const body = /** @type {HTMLElement} */ (pk.map((e) => e.closest('.drawer-body')).find(Boolean));
  if (body.scrollWidth > body.clientWidth + 1) bad.push('окно едет вбок');
  return { n: cards.length, bad };
}

for (const phone of [PHONES[0], PHONES[2]]) {
  test(`окна выбора: плитки одного размера, слова целиком (${phone.name})`, async () => {
    for (const name of Object.keys(WINDOWS)) {
      const { page, errors, done } = await open(name, phone);
      const r = await page.evaluate(scan);
      assert.deepEqual(r.bad, [], name);
      assert.ok(r.n >= WINDOWS[name][2], `${name}: вариантов ${r.n}`);
      assert.deepEqual(errors, [], name);
      await done();
    }
  });
}

test('поиск прячет лишнее, пустые группы и говорит, если ничего нет', async () => {
  const { page, done } = await open('Дикий облик', PHONES[2]);
  const shown = () => page.locator('.drawer .pk .ft-card:visible').count();
  const was = await shown();
  await page.fill('.drawer .pk .b2-q', 'гигант');
  const some = await shown();
  assert.ok(some > 0 && some < was, `${was} → ${some}`);
  for (const sec of await page.locator('.drawer .pk-sec:visible').all()) assert.ok(await sec.locator('.ft-card:visible').count() > 0, 'пустая группа на виду');
  await page.fill('.drawer .pk .b2-q', 'щщщ');
  assert.equal(await shown(), 0);
  assert.ok(await page.locator('.drawer .pk-none').isVisible());
  await page.fill('.drawer .pk .b2-q', '');
  assert.equal(await shown(), was);
  await done();
});
