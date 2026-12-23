// «Экипировка» версии 2.0 (engine/ui/tabs/gear2.js) и примерка (tryon.js):
//  — шесть мест одного размера, плитки лотков размером с «Бой», ничего не обрезано и не наезжает (тела всех видов);
//  — место открывает своё окно, примерка в нём равна тому, что выходит после нажатия;
//  — настройка: ромбы по занятым местам, свободные гнёзда одной плиткой, нажатие настраивает;
//  — примерка не меняет героя и не выдаёт скрытое проклятие; нынешний вид не затронут.
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { startServer } from '../helpers/server.js';
import { launch, watchErrors, waitReady } from '../helpers/browser.js';
import { PHONES } from '../helpers/phones.js';
import { scanTouch, MIN_FONT, MIN_TAP } from '../helpers/touch.js';
import { scanLook } from '../helpers/sweep.js';

/** @type {Awaited<ReturnType<typeof startServer>>} */ let server;
/** @type {import('playwright').Browser} */ let browser;

before(async () => { server = await startServer(); browser = await launch({ ui: '2' }); });
after(async () => { await browser?.close(); await server?.close(); });

/** @param {string} q @param {{ph?: typeof PHONES[number], own?: any, b?: import('playwright').Browser}} [o] */
async function open(q, o = {}) {
  const ctx = await (o.b || browser).newContext({ ...(o.ph || PHONES[2]).options, hasTouch: true });
  if (o.own) await ctx.addInitScript((h) => { /** @type {any} */ (globalThis).APP_STAND_HERO = h; }, o.own);
  const page = await ctx.newPage();
  const errors = watchErrors(page);
  await page.goto(server.appUrl + 'stand/sheet/?' + q);
  await waitReady(page);
  return { ctx, page, errors };
}

/** @param {any[]} items */
const hero = (items) => ({
  fmt: 1, id: 'gear2-hero', edition: '2014', books: 'all', who: { name: 'Герой' },
  build: { gen: 'array', base: { str: 15, dex: 14, con: 13, int: 10, wis: 12, cha: 8 }, race: 'human', bg: 'acolyte', picks: {}, lv: Array.from({ length: 5 }, (_, i) => ({ cls: 'fighter', hp: i ? 'avg' : 'max', picks: {} })) },
  state: { hp: { cur: 30, temp: 0 } }, bag: { items },
});
/** @param {import('playwright').Page} page @param {string} sel */
const sizes = (page, sel) => page.$$eval(sel, (xs) => [...new Set(xs.map((e) => { const r = e.getBoundingClientRect(); return `${r.width.toFixed(1)}×${r.height.toFixed(1)}`; }))]);

test('все тела на четырёх телефонах, два шрифта: места одного размера, плитки как на «Бое», ничего не обрезано', async () => {
  /** @type {string[]} */
  const bad = [];
  for (const ph of PHONES) {
    const f = await open('tab=fight&hero=hoard', { ph });
    const fight = (await sizes(f.page, '.fight .ft-fields .ft-card[data-tile]'))[0];
    await f.ctx.close();
    for (const who of ['', 'hoard', 'centaur', 'tortle', 'fairy', 'gnome', 'swash', 'berserk']) for (const font of ['', 'wide']) {
      const name = `${ph.name} ${who || 'чародей'} ${font}`;
      const { ctx, page, errors } = await open('tab=gear' + (who ? `&hero=${who}` : ''), { ph });
      if (font) {
        await page.addStyleTag({ content: '*{font-family:"DejaVu Sans","Verdana" !important}' });
        await page.evaluate(() => dispatchEvent(new Event('resize')));
        await page.waitForTimeout(80);
      }
      const slots = await sizes(page, '.g2-slot');
      if (slots.length !== 1 || await page.locator('.g2-slot').count() !== 6) bad.push(`${name}: места ${slots.join()}`);
      const things = await sizes(page, '.g2-tray .b2-it');
      if (things.some((x) => x !== fight)) bad.push(`${name}: плитки ${things.join()}, на «Бое» ${fight}`);
      bad.push(...(await page.$$eval('.g2-slot', (xs) => xs.filter((x) => {
        const n = /** @type {HTMLElement} */ (x.querySelector('.g2-n')), h = /** @type {HTMLElement | null} */ (x.querySelector('.g2-h')), c = /** @type {HTMLElement} */ (x.querySelector('.g2-cap'));
        return n.scrollWidth > n.clientWidth + 0.5 || n.scrollHeight > n.clientHeight + 3 || (h && h.scrollWidth > h.clientWidth + 0.5) || c.scrollWidth > c.clientWidth + 0.5 || x.scrollHeight > x.clientHeight + 1;
      }).map((x) => /** @type {HTMLElement} */ (x).innerText.replace(/\n/g, ' | ')))).map((x) => `${name}: не вошло «${x}»`));
      /** @type {Set<string>} */
      const seen = new Set();
      for (const y of [0, 9999]) {
        await page.evaluate((t) => { /** @type {Element} */ (document.querySelector('.g2-body')).scrollTop = t; }, y);
        for (const x of [...await page.evaluate(scanLook), ...await page.evaluate(scanTouch, { minFont: MIN_FONT, minTap: MIN_TAP })]) seen.add(`${name}: ${x.kind} ${x.sel} «${x.text}» ${x.v}`);
      }
      bad.push(...seen, ...errors.map((e) => `${name}: ${e}`));
      await ctx.close();
    }
  }
  assert.deepEqual(bad, []);
});

test('примерка в окне места равна тому, что вышло; сама она ничего не меняет', async () => {
  const own = hero([{ uid: 'a', id: 'chain-mail' }, { uid: 'b', id: 'shield' }, { uid: 'd', id: 'leather-armor', eq: 'armor' }]);
  const { ctx, page, errors } = await open('tab=gear', { own });
  await page.locator('.g2-slot[data-place="off"]').tap();
  await page.waitForTimeout(350);
  const row = page.locator('.gr-pick-r[data-uid="b"]');
  const text = (await row.innerText()).replace(/\s+/g, ' ');
  const m = /КД (\d+) → (\d+)/.exec(text);
  assert.ok(m, text);
  assert.equal(Number(m[2]), Number(m[1]) + 2);
  assert.match(await page.locator('.g2-slot[data-place="off"]').innerText(), /Свободна/, 'пока не нажали, рука пуста');
  await row.tap();
  await page.waitForTimeout(250);
  assert.match(await page.locator('.g2-slot[data-place="off"]').innerText(), /Щит/);
  await page.locator('.drawer-close').first().tap();
  await page.waitForTimeout(400);
  await page.locator('.g2-slot[data-kind="protect"]').tap();
  await page.waitForTimeout(350);
  await page.locator('.gq-place[data-place="armor"]').tap();
  await page.waitForTimeout(350);
  const next = (await page.locator('.gr-pick-r[data-uid="a"]').innerText()).replace(/\s+/g, ' ');
  assert.match(next, new RegExp(`КД ${m[2]} → 18`), 'прежняя примерка сбылась, следующая считает от неё');
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('двуручное занимает обе руки: второе место говорит об этом и не нажимается', async () => {
  const { ctx, page } = await open('tab=gear', { own: hero([{ uid: 'g', id: 'greatsword', eq: 'both' }]) });
  assert.match(await page.locator('.g2-slot[data-place="main"]').innerText(), /Обе руки/);
  assert.equal(await page.locator('button.g2-slot[data-place="off"]').count(), 0);
  assert.equal(await page.locator('.g2-slot').count(), 6);
  await ctx.close();
});

test('настройка: ромбы, одна свободная плитка, нажатие настраивает', async () => {
  const own = hero([{ uid: 'r', id: 'ring-of-protection', eq: 'ring1' }, { uid: 'c', id: 'cloak-of-protection', eq: 'cloak', att: true }]);
  const { ctx, page, errors } = await open('tab=gear', { own });
  const lit = () => page.locator('.g2-pips .is-on').count();
  assert.equal(await lit(), 1);
  assert.equal(await page.locator('.g2-pips .tk-mk-att').count(), 3);
  assert.equal(await page.locator('[data-sec="attune"] .g2-free').count(), 1);
  await page.locator('[data-sec="attune"] .g2-free').tap();
  await page.waitForTimeout(350);
  const row = page.locator('.gr-pick-r[data-uid="r"]');
  assert.match((await row.innerText()).replace(/\s+/g, ' '), /КД \d+ → \d+/);
  await row.tap();
  await page.waitForTimeout(250);
  assert.equal(await lit(), 2);
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('плитка вещи на «Экипировке» и в «Предметах» одна и та же', async () => {
  const read = async (/** @type {string} */ tab) => {
    const { ctx, page } = await open(`tab=${tab}&hero=hoard`);
    const m = await page.$$eval('.b2-it', (xs) => Object.fromEntries(xs.map((x) => [/** @type {HTMLElement} */ (x).dataset.uid, /** @type {HTMLElement} */ (x).innerText + x.className])));
    await ctx.close();
    return m;
  };
  const bag = await read('bag'), gear = await read('gear');
  assert.ok(Object.keys(gear).length > 3);
  for (const [uid, t] of Object.entries(gear)) assert.equal(t, bag[uid]);
});

test('нынешний вид прежний', async () => {
  const b1 = await launch({ ui: '1' });
  const { page } = await open('tab=gear&hero=hoard', { b: b1 });
  assert.equal(await page.locator('.g2').count(), 0);
  assert.equal(await page.locator('.gq-doll .gr-ac').count(), 1);
  await page.locator('.gq-doll [data-place="main"]').tap();
  await page.waitForTimeout(400);
  assert.equal(await page.locator('.try-row, .gr-held-t').count(), 0);
  await b1.close();
});
