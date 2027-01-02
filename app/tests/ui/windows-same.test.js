// ОКНА СОБРАНЫ ИЗ ОБЩИХ ДЕТАЛЕЙ (обход вида 2027-01-02, находки ВП-12…17, 23, 28): окно броска, окна-вопросы и экраны вне листа
// выглядят так же, как все остальные. Плитка в любом окне телефона той же ширины, что на «Бое», и стоит в тех же двух столбцах.
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { startServer } from '../helpers/server.js';
import { launch, waitReady, watchErrors } from '../helpers/browser.js';
import { PHONES } from '../helpers/phones.js';

/** @type {Awaited<ReturnType<typeof startServer>>} */ let server;
/** @type {import('playwright').Browser} */ let browser;
before(async () => { server = await startServer(); browser = await launch({ tray: true, leave: true }); });
after(async () => { await browser?.close(); await server?.close(); });

/** @param {any} phone */
async function open(phone, url = 'tab=fight&hero=wiz20') {
  const ctx = await browser.newContext(phone.options);
  ctx.setDefaultTimeout(8000);
  const page = await ctx.newPage(), errors = watchErrors(page);
  await page.goto(server.appUrl + 'stand/sheet/?' + url);
  await waitReady(page);
  const tap = (/** @type {string} */ s) => page.locator(s).first().click();
  const shut = async () => { await page.keyboard.press('Escape'); await page.waitForFunction(() => !document.querySelector('.drawer-layer.is-open')); };
  return { page, tap, shut, done: async () => { assert.deepEqual(errors, []); await ctx.close(); } };
}
/** Плитки открытого окна: левый край и ширина. @param {import('playwright').Page} page */
const tiles = (page) => page.$$eval('.drawer.is-in .ft-card[data-tile]', (xs) => xs.filter((x) => x.getClientRects().length).map((x) => ({ x: x.getBoundingClientRect().x, w: x.getBoundingClientRect().width })));
const font = (/** @type {Element} */ e) => { const s = getComputedStyle(e); return [s.fontFamily, s.fontSize, s.fontWeight, s.letterSpacing].join(' | '); };

test('плитка в окнах той же ширины, что на «Бое», столбцы на одних местах', async () => {
  for (const phone of PHONES) {
    const s = await open(phone);
    const w = await s.page.$eval('.ft-side .ft-card[data-tile]', (e) => e.getBoundingClientRect().width);
    /** @type {Record<string, number[]>} */
    const cols = {};
    for (const [n, b] of [['Общие действия', '.ft-basic'], ['Хиты', '.vit-hp'], ['Отдых', '.rest-moon'], ['Класс доспеха', '.vit-ac, [aria-label^="Класс доспеха"]'], ['Де/бафф', '.foot-b:has-text("Де/бафф")']]) {
      await s.tap(b);
      await s.page.waitForTimeout(450);
      const l = await tiles(s.page);
      assert.ok(l.length, `${phone.name}, «${n}»: плиток нет`);
      for (const t of l) assert.ok(Math.abs(t.w - w) <= 1, `${phone.name}, «${n}»: плитка ${t.w}, на «Бое» ${w}`);
      cols[n] = [...new Set(l.map((t) => Math.round(t.x)))].sort((a, c) => a - c);
      await s.shut();
    }
    const at = Object.values(cols).flat(), one = Math.min(...at), two = Math.max(...at);
    for (const x of at) assert.ok(x - one <= 2 || two - x <= 2, `${phone.name}: столбцы стоят по-разному ${JSON.stringify(cols)}`);
    await s.done();
  }
});

test('вопрос с вариантами: плитки по две в ряд, одинокая «Отмена» во всю ширину', async () => {
  const s = await open(PHONES[0]);
  await s.tap('.ft-side .ft-card:has-text("Третий глаз")');
  await s.tap('.drawer .use-btn');
  await s.page.locator('.app-notice.is-on .ask-no').waitFor();
  await s.page.waitForTimeout(350);
  const got = await s.page.evaluate(() => {
    const box = (/** @type {Element} */ e) => e.getBoundingClientRect();
    const card = /** @type {Element} */ (document.querySelector('.app-notice-in')), no = /** @type {Element} */ (card.querySelector('.ask-no'));
    return { n: card.querySelectorAll('.pk-tray .ft-card').length, big: card.querySelectorAll('.go').length, rows: new Set([...card.querySelectorAll('.ft-card')].map((e) => Math.round(box(e).y))).size,
      room: box(/** @type {Element} */ (no.parentElement)).width - box(no).width };
  });
  assert.deepEqual({ ...got, room: got.room < 2 }, { n: 4, big: 1, rows: 2, room: true });
  await s.tap('.app-notice .ft-card:has-text("Читать любой язык")');
  await s.page.waitForFunction(() => !document.querySelector('.app-notice:not(.is-off)'));
  await s.done();
});

test('выбирать ещё нечего: главная кнопка тусклая и не нажимается, выбрали — зелёная', async () => {
  const s = await open(PHONES[0]);
  const look = (/** @type {string} */ q) => s.page.$eval(q, (/** @type {any} */ e) => ({ off: e.disabled, bg: getComputedStyle(e).backgroundImage + getComputedStyle(e).backgroundColor, op: getComputedStyle(e).opacity }));
  for (const [n, b, go, pick] of [['Знамение', '.sheet-pane .ps-bar', '.drawer .use-btn', '.drawer .is-dice button'], ['Состояния', '.foot-b:has-text("Состояния")', '.cond-apply', '.cond-tile']]) {
    await s.tap(b);
    await s.page.waitForTimeout(400);
    const was = await look(go);
    await s.tap(pick);
    const now = await look(go);
    assert.ok(was.off && !now.off, `«${n}»: ${JSON.stringify([was.off, now.off])}`);
    assert.equal(was.op, '1', 'тусклая, а не полупрозрачная зелёная');
    assert.notEqual(was.bg, now.bg, `«${n}»: вид не меняется`);
    await s.shut();
  }
  await s.done();
});

test('окно броска: название теми же буквами, что у всех окон, «Готово» главная, «Отменить» тихая', async () => {
  const s = await open(PHONES[0]);
  await s.tap('.foot-b:has-text("Состояния")');
  const title = await s.page.$eval('.drawer-title', font);
  await s.shut();
  await s.page.evaluate(() => /** @type {any} */ (window).APP_SHEET.side.open());
  await s.tap('.side2 .side-r');
  await s.page.locator('.r2-done:enabled').waitFor({ timeout: 30000 });
  assert.equal(await s.page.$eval('.r2-title', font), title);
  assert.deepEqual(await s.page.$$eval('.r2-foot .go', (l) => l.map((b) => [(b.textContent || '').trim(), b.classList.contains('go-soft')])), [['Отменить', true], ['Готово', false]]);
  await s.done();
});

test('ячейки с «Боя» и из правой шторки открывают одно и то же окно', async () => {
  const s = await open(PHONES[0]);
  const read = async () => { await s.page.waitForTimeout(450); return s.page.$eval('.drawer.is-in', (e) => /** @type {HTMLElement} */ (e).innerText); };
  await s.tap('.ft-slotbar');
  const a = await read();
  await s.shut();
  await s.page.evaluate(() => /** @type {any} */ (window).APP_SHEET.magic.open());
  await s.tap('.m2-gh:has-text("круг")');
  assert.equal(await read(), a);
  assert.match(a, /^Ячейки заклинаний/);
  // правило зовётся так же, но это другая страница: прочитали и вернулись к своим ячейкам
  await s.tap('.drawer.is-in .mk-desc:has-text("Ячейки")');
  await s.tap('text=Читать целиком >> visible=true');
  const rule = await read();
  assert.notEqual(rule, a);
  assert.match(rule, /Ячейки заклинаний/);
  await s.tap('.drawer.is-in .drawer-up');
  assert.equal(await read(), a);
  await s.done();
});
