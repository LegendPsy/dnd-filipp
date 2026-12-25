// «Экипировка»: что у героя в деле (engine/ui/tabs/gear2.js), и примерка (tryon.js):
//  — плитки всех трёх блоков размером с «Бой», места настройки одного размера, ничего не обрезано и не наезжает;
//  — вещь стоит на экране одной плиткой; под именем надетой вещи всегда сказано, что она даёт;
//  — окно «Надеть» и карточка вещи примеряют честно; примерка не меняет героя;
//  — мест настройки столько, сколько можно герою: занятое, ждущее, свободное.
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { startServer } from '../helpers/server.js';
import { launch, watchErrors, waitReady, still } from '../helpers/browser.js';
import { PHONES } from '../helpers/phones.js';
import { scanTouch, SCAN } from '../helpers/touch.js';
import { scanLook } from '../helpers/sweep.js';
import { rules2014 } from '../../rules/2014/index.js';

/** @type {Awaited<ReturnType<typeof startServer>>} */ let server;
/** @type {import('playwright').Browser} */ let browser;

before(async () => { server = await startServer(); browser = await launch(); });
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

test('герои с разными вещами на четырёх телефонах, два шрифта: плитки как на «Бое», ничего не обрезано', async () => {
  /** @type {string[]} */
  const bad = [];
  for (const ph of PHONES) {
    const f = await open('tab=fight&hero=hoard', { ph });
    const fight = (await sizes(f.page, '.fight .ft-fields .ft-card[data-tile]'))[0];
    await f.ctx.close();
    for (const who of ['', 'hoard', 'art20', 'centaur', 'tortle', 'berserk']) for (const font of ['', 'wide']) {
      const name = `${ph.name} ${who || 'чародей'} ${font}`;
      const { ctx, page, errors } = await open('tab=gear' + (who ? `&hero=${who}` : ''), { ph });
      if (font) {
        await page.addStyleTag({ content: '*{font-family:"DejaVu Sans","Verdana" !important}' });
        await page.evaluate(() => dispatchEvent(new Event('resize')));
        await page.waitForTimeout(80);
      }
      for (const b of await page.locator('.g2 .pk-fold').all()) await b.tap();
      await page.waitForTimeout(80);
      if ((await page.$$eval('.g2-sec', (xs) => xs.map((x) => /** @type {HTMLElement} */ (x).dataset.sec))).join() !== 'ready,worn,attune') bad.push(`${name}: блоки не те`);
      const slots = await sizes(page, '.g2-slot');
      if (slots.length !== 1) bad.push(`${name}: места настройки ${slots.join()}`);
      const things = await sizes(page, '.g2 :is(.b2-it, .b2-empty)');
      if (things.length !== 1 || things[0] !== fight) bad.push(`${name}: плитки ${things.join()}, на «Бое» ${fight}`);
      const uids = await page.$$eval('.g2 .b2-it', (xs) => xs.map((x) => /** @type {HTMLElement} */ (x).dataset.uid));
      if (new Set(uids).size !== uids.length) bad.push(`${name}: вещь стоит дважды`);
      bad.push(...(await page.$$eval('.g2-slot, .g2 .b2-it, .g2 .b2-edit, .g2 .part-h', (xs) => xs.filter((x) => {
        const cut = (/** @type {Element | null} */ e) => !!e && (e.scrollWidth > e.clientWidth + 0.5 || e.scrollHeight > e.clientHeight + 3);
        return cut(x.querySelector('.ft-card-nm')) || cut(x.querySelector('.ft-card-h:not(.is-gone)')) || x.scrollWidth > x.clientWidth + 1;
      }).map((x) => /** @type {HTMLElement} */ (x).innerText.replace(/\n/g, ' | ')))).map((x) => `${name}: не вошло «${x}»`));
      const end = await page.evaluate(() => /** @type {Element} */ (document.querySelector('.g2-body')).scrollHeight);
      /** @type {Set<string>} */
      const seen = new Set();
      for (let y = 0; y < end; y += 300) {
        await page.evaluate((t) => { /** @type {Element} */ (document.querySelector('.g2-body')).scrollTop = t; }, y);
        for (const x of [...await page.evaluate(scanLook), ...await page.evaluate(scanTouch, SCAN)].filter((v) => !v.sel.includes('who-name'))) seen.add(`${name}: ${x.kind} ${x.sel} «${x.text}» ${x.v}`);
      }
      bad.push(...seen, ...errors.map((e) => `${name}: ${e}`));
      await ctx.close();
    }
  }
  assert.deepEqual(bad, []);
});

test('под именем любой надетой вещи видно, что она даёт или чем мешает (самый узкий телефон)', async () => {
  const items = rules2014().items.filter((/** @type {any} */ r) => ['ring', 'wondrous', 'armor'].includes(r.cat) && r.when !== 'carried' && r.when !== 'held')
    .map((/** @type {any} */ r, /** @type {number} */ i) => ({ uid: `w${i}`, id: r.id, eq: 'worn', ...(r.magic?.attune ? { att: true } : {}) }));
  assert.ok(items.length > 200);
  const { ctx, page, errors } = await open('tab=gear', { ph: PHONES[0], own: hero(items) });
  const mute = await page.$$eval('[data-sec="worn"] .b2-it', (xs) => xs.filter((x) => {
    const h = /** @type {HTMLElement} */ (x.querySelector('.ft-card-h'));
    return h.dataset.all && !h.textContent;
  }).map((x) => `${x.querySelector('.ft-card-nm')?.textContent}: ${/** @type {HTMLElement} */ (x.querySelector('.ft-card-h')).dataset.all}`));
  assert.deepEqual(mute, []);
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('«Надеть»: ни одна плитка не молчит, даже когда места колец заняты (самый узкий телефон)', async () => {
  const { ctx, page, errors } = await open('tab=gear&hero=hoard', { ph: PHONES[0] });
  await page.locator('[data-sec="worn"] .b2-edit').tap();
  await page.waitForTimeout(400);
  const mute = await page.$$eval('.gr-pick-r', (xs) => xs.filter((x) => !x.querySelector('.ft-card-h')?.textContent).map((x) => x.textContent));
  assert.deepEqual(mute, []);
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('«Надеть»: примерка равна тому, что вышло; сама она ничего не меняет', async () => {
  const own = hero([{ uid: 'a', id: 'chain-mail' }, { uid: 'd', id: 'leather-armor', eq: 'armor' }, { uid: 'r', id: 'abacus' }]);
  const { ctx, page, errors } = await open('tab=gear', { own });
  const ac = async () => Number((await page.locator('.vit-ac').first().innerText()).match(/\d+/)?.[0]);
  const was = await ac();
  await page.locator('[data-sec="worn"] .b2-edit').tap();
  await page.waitForTimeout(350);
  assert.equal(await page.locator('.gr-pick-r').count(), 1, 'счёты не надевают');
  const text = (await page.locator('.gr-pick-r[data-uid="a"]').innerText()).replace(/\s+/g, ' ');
  const m = /КД (\d+) → (\d+)/.exec(text);
  assert.ok(m, text);
  assert.equal(Number(m[1]), was);
  assert.equal(await ac(), was, 'пока не нажали, доспех прежний');
  await page.locator('.gr-pick-r[data-uid="a"]').tap();
  assert.equal(await ac(), was, 'отметили, но ещё не надели');
  await page.locator('.pk-go').tap();
  await page.waitForTimeout(300);
  if (await page.locator('.drawer-layer.is-open').count()) await page.locator('.drawer-close').first().tap();
  await still(page);
  assert.equal(await ac(), Number(m[2]));
  assert.deepEqual(await page.$$eval('[data-sec="worn"] .b2-it', (xs) => xs.map((x) => /** @type {HTMLElement} */ (x).dataset.uid)), ['a']);
  assert.match(await page.locator('[data-sec="worn"] .b2-it').innerText(), /помеха Скрытности/, 'чем доспех мешает, видно сразу');
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('двуручное занимает обе руки: второе место говорит об этом и не нажимается', async () => {
  const { ctx, page } = await open('tab=gear', { own: hero([{ uid: 'g', id: 'greatsword', eq: 'both' }]) });
  assert.match(await page.locator('[data-sec="ready"]').innerText(), /Обе руки/);
  assert.equal(await page.locator('button[data-hand="off"]:not(:disabled)').count(), 0);
  assert.match(await page.locator('[data-hand="off"]').innerText(), /обе руки заняты/);
  await ctx.close();
});

test('настройка: занятое, ждущее и свободное место; настроиться можно из карточки', async () => {
  const own = hero([{ uid: 'r', id: 'ring-of-protection', eq: 'ring1' }, { uid: 'c', id: 'cloak-of-protection', eq: 'cloak', att: true }]);
  const { ctx, page, errors } = await open('tab=gear', { own });
  const lit = () => page.locator('.g2-pips .is-on').count();
  assert.equal(await lit(), 1);
  assert.deepEqual(await page.$$eval('.g2-slot', (xs) => xs.map((x) => (x.classList.contains('is-att') ? 'on' : x.classList.contains('is-wait') ? 'wait' : 'free'))), ['on', 'wait', 'free']);
  await page.locator('.g2-slot.is-wait').tap();
  await page.waitForTimeout(350);
  assert.match((await page.locator('.it-try').innerText()).replace(/\s+/g, ' '), /С настройкой: КД \d+ → \d+/);
  await page.locator('.drawer .it-wear', { hasText: 'Настроиться' }).tap();
  await page.waitForTimeout(300);
  if (await page.locator('.drawer-layer.is-open').count()) await page.locator('.drawer-close').first().tap();
  await still(page);
  assert.equal(await lit(), 2);
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('настройка: места кончились — в заголовке, сколько вещей ждёт', async () => {
  const { ctx, page } = await open('tab=gear&hero=hoard');
  assert.equal(await page.locator('.g2-slot').count(), 3);
  assert.equal(await page.locator('.g2-slot.is-wait').count(), 0);
  assert.match(await page.locator('.g2-full').innerText(), /ждут \d+/);
  await ctx.close();
});

test('ниже есть ещё — внизу стрелка и тающий край; долистали — их нет', async () => {
  const worn = ['ring-of-protection', 'ring-of-swimming', 'cloak-of-protection', 'boots-of-elvenkind', 'amulet-of-health', 'gauntlets-of-ogre-power', 'helm-of-telepathy'];
  const at = ['ring1', 'ring2', 'cloak', 'feet', 'neck', 'hands', 'head'];
  const own = hero([...worn.map((id, i) => ({ uid: 'w' + i, id, eq: at[i] })), ...['longsword', 'longbow', 'dagger', 'handaxe', 'javelin', 'mace', 'spear'].map((id, i) => ({ uid: 'r' + i, id, rdy: true }))]);
  for (const ph of PHONES.slice(0, 3)) {
    const { ctx, page } = await open('tab=gear', { ph, own });
    const look = () => page.evaluate(() => {
      const b = /** @type {HTMLElement} */ (document.querySelector('.g2-body')); const m = /** @type {HTMLElement} */ (b.querySelector('.melt-sign'));
      const r = m.getBoundingClientRect(), v = b.getBoundingClientRect();
      return { sign: getComputedStyle(m).visibility, seen: r.top > v.top && r.bottom < v.bottom, cls: ['has-up', 'has-more'].filter((c) => b.classList.contains(c)).join() };
    });
    await page.waitForTimeout(80);
    assert.deepEqual(await look(), { sign: 'visible', seen: true, cls: 'has-more' }, ph.name);
    await page.evaluate(() => { const b = /** @type {HTMLElement} */ (document.querySelector('.g2-body')); b.scrollTop = b.scrollHeight; });
    await page.waitForTimeout(80);
    const z = await look();
    assert.deepEqual([z.sign, z.cls], ['hidden', 'has-up'], ph.name);
    await ctx.close();
  }
});

test('плитка вещи на «Экипировке» и в «Предметах» одна и та же', async () => {
  const read = async (/** @type {string} */ tab) => {
    const { ctx, page } = await open(`tab=${tab}&hero=hoard`);
    const m = await page.$$eval('.b2-it', (xs) => Object.fromEntries(xs.map((x) => [/** @type {HTMLElement} */ (x).dataset.uid, /** @type {HTMLElement} */ (x).querySelector('.ft-card-nm')?.textContent?.replace(/\u00AD/g, '') + ' | ' + /** @type {HTMLElement} */ (x.querySelector('.ft-card-h')).dataset.all + ' | ' + x.className])));
    await ctx.close();
    return m;
  };
  const bag = await read('bag'), gear = await read('gear');
  assert.ok(Object.keys(gear).length > 3);
  for (const [uid, t] of Object.entries(gear)) assert.equal(t, bag[uid]);
});
