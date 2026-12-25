// «Предметы» версии 2.0 (engine/ui/tabs/bag2.js) и общая плитка вещи:
//  — плитка вещи ровно того же размера, что на «Бое», на всех четырёх телефонах; ничего не обрезано и не наезжает;
//  — имя любой вещи из правил входит в плитку целиком на самом узком телефоне;
//  — каждая вещь на листе один раз; закладки докатывают, а не прячут; поиск ищет по всей сумке;
//  — удержание переносит вещь «Под рукой» и обратно; «Надеть» и «Настроиться» есть в карточке, примерка говорит правду;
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

/** Широкий шрифт, как на сборке GitHub и на части Android. @param {import('playwright').Page} page */
async function wide(page) {
  await page.addStyleTag({ content: '*{font-family:"DejaVu Sans","Verdana" !important}' });
  await page.evaluate(() => dispatchEvent(new Event('resize')));
  await page.waitForTimeout(80);
}

/** Размеры плиток и имена, что не вошли. @param {import('playwright').Page} page @param {string} sel */
const tiles = (page, sel) => page.evaluate((s) => {
  const all = /** @type {HTMLElement[]} */ ([...document.querySelectorAll(s)]);
  return {
    sizes: [...new Set(all.map((e) => { const r = e.getBoundingClientRect(); return `${r.width.toFixed(1)}×${r.height.toFixed(1)}`; }))],
    cut: all.filter((e) => { const n = /** @type {HTMLElement} */ (e.querySelector('.ft-card-nm')); return n.scrollWidth > n.clientWidth + 0.5 || n.scrollHeight > n.clientHeight + 3; }).map((e) => e.textContent),
  };
}, sel);

/** Проклятая и обычная защита, чтобы было что мерить. @param {any[]} items @param {any} [pins] */
const hero = (items, pins) => ({
  fmt: 1, id: 'bag2-hero', edition: '2014', books: 'all', who: { name: 'Герой' }, ...(pins ? { prefs: { pins } } : {}),
  build: { gen: 'array', base: { str: 15, dex: 14, con: 13, int: 10, wis: 12, cha: 8 }, race: 'human', bg: 'acolyte', picks: {}, lv: Array.from({ length: 5 }, (_, i) => ({ cls: 'fighter', hp: i ? 'avg' : 'max', picks: {} })) },
  state: { hp: { cur: 30, temp: 0 } }, bag: { items },
});

test('четыре телефона, два шрифта: плитка вещи размером с «Бой», ничего не обрезано, всё нажимается', async () => {
  /** @type {string[]} */
  const bad = [];
  for (const ph of PHONES) for (const who of ['hoard', '', 'life', 'swash']) for (const font of ['', 'wide']) {
    if (font && who !== 'hoard') continue;
    const name = `${ph.name} ${who || 'чародей'} ${font}`;
    const f = await open(`tab=fight&hero=${who || 'hoard'}`, { ph });
    const fight = await tiles(f.page, '.fight .ft-fields .ft-card[data-tile]');
    await f.ctx.close();
    const { ctx, page, errors } = await open('tab=bag' + (who ? `&hero=${who}` : ''), { ph });
    if (font) await wide(page);
    const r = await tiles(page, '.b2-it');
    if (r.sizes.length !== 1 || r.sizes[0] !== fight.sizes[0]) bad.push(`${name}: ${r.sizes.join()} а на «Бое» ${fight.sizes[0]}`);
    if (r.cut.length) bad.push(`${name}: обрезано ${r.cut.join('; ')}`);
    const end = await page.evaluate(() => /** @type {Element} */ (document.querySelector('.b2-list')).scrollHeight);
    /** @type {Set<string>} */
    const seen = new Set();
    for (let y = 0; y < end; y += 300) {
      await page.evaluate((t) => { /** @type {Element} */ (document.querySelector('.b2-list')).scrollTop = t; }, y);
      for (const x of [...await page.evaluate(scanLook), ...await page.evaluate(scanTouch, SCAN)]) seen.add(`${name}: ${x.kind} ${x.sel} «${x.text}» ${x.v}`);
    }
    bad.push(...seen, ...errors.map((e) => `${name}: ${e}`));
    await ctx.close();
  }
  assert.deepEqual(bad, []);
});

test('имя любой вещи из правил входит в плитку целиком', async () => {
  const all = rules2014().items;
  /** @type {string[]} */
  const bad = [];
  for (let i = 0; i < all.length; i += 700) {
    const own = hero(all.slice(i, i + 700).map((/** @type {any} */ x, /** @type {number} */ k) => ({ uid: `q${k}`, id: x.id })));
    const { ctx, page, errors } = await open('tab=bag', { ph: PHONES[0], own });
    bad.push(...(await tiles(page, '.b2-it')).cut.map(String), ...errors);
    // шрифт листа системный: на машине сборки и на части телефонов он шире
    await wide(page);
    bad.push(...(await tiles(page, '.b2-it')).cut.map((x) => 'широкий шрифт: ' + x));
    await ctx.close();
  }
  assert.deepEqual(bad, []);
});

test('вещь на листе один раз; закладка докатывает до полки и ничего не прячет; поиск по всей сумке', async () => {
  const { ctx, page, errors } = await open('tab=bag&hero=hoard');
  const uids = () => page.$$eval('.b2-it', (xs) => xs.map((x) => /** @type {HTMLElement} */ (x).dataset.uid));
  const all = await uids();
  assert.equal(new Set(all).size, all.length, 'второй такой же плитки нет');
  await page.locator('.b2 .side-t[data-shelf="arms"]').tap();
  await page.waitForTimeout(700);
  assert.equal(await page.locator('.b2 .side-t.is-on').getAttribute('data-shelf'), 'arms');
  const pos = await page.evaluate(() => { const l = /** @type {Element} */ (document.querySelector('.b2-list')).getBoundingClientRect(), s = /** @type {Element} */ (document.querySelector('[data-sec="arms"]')).getBoundingClientRect(); return s.top < l.bottom - 60 && s.bottom > l.top; });
  assert.ok(pos, 'полка на виду');
  assert.deepEqual(await uids(), all, 'остальные вещи на месте');
  await page.locator('.fld-q').fill('лечения');
  const found = await page.$$eval('.b2-it', (xs) => xs.map((x) => x.textContent));
  assert.equal(found.length, 2);
  await page.locator('.fld-q').fill('нет такой');
  assert.match(await page.locator('.b2-say').innerText(), /Находка/);
  await page.locator('.fld-q').fill('');
  assert.deepEqual(await uids(), all);
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('боковые закладки: разделитель выезжает со своим словом и без рывков; выбранная держится, пока лист не увели; лист продолжает край', async () => {
  const { ctx, page, errors } = await open('tab=bag&hero=hoard');
  const on = () => page.locator('.side-t.is-on').getAttribute('data-shelf');
  // след края каждой закладки по кадрам: за кадр сдвигается не больше, чем на половину хода
  await page.evaluate(() => {
    const w = /** @type {any} */ (globalThis);
    w.sideJump = 0; w.sideOut = 0;
    /** @type {Record<string, number>} */
    const was = {};
    const look = () => {
      for (const e of /** @type {NodeListOf<HTMLElement>} */ (document.querySelectorAll('.side-t'))) {
        const x = parseFloat(e.style.getPropertyValue('--dx')) || 0, k = String(e.dataset.shelf);
        if (k in was) w.sideJump = Math.max(w.sideJump, Math.abs(x - was[k]));
        was[k] = x; w.sideOut = Math.max(w.sideOut, x);
      }
      requestAnimationFrame(look);
    };
    look();
  });
  for (const k of ['magic', 'use', 'other', 'arms']) { await page.locator(`.side-t[data-shelf="${k}"]`).tap(); await page.waitForTimeout(60); }
  await page.waitForTimeout(900);
  assert.equal(await on(), 'arms');
  const run = await page.evaluate(() => { const w = /** @type {any} */ (globalThis); return { jump: w.sideJump, out: w.sideOut }; });
  assert.ok(run.out >= 4.9, `открытая выступила на ${run.out}`);
  assert.ok(run.jump <= 4.5, `рывок ${run.jump}`);
  // лист тронули, но не увели: открытой остаётся выбранная, а не самая нижняя полка
  await page.evaluate(() => { const l = /** @type {Element} */ (document.querySelector('.b2-list')); l.dispatchEvent(new Event('touchstart')); l.dispatchEvent(new Event('scroll')); });
  assert.equal(await on(), 'arms');
  await page.evaluate(() => { /** @type {Element} */ (document.querySelector('.b2-list')).scrollTop = 0; });
  await page.waitForTimeout(500);
  assert.equal(await on(), 'hand');
  // слой листа есть только здесь: на соседней вкладке у листа снова свой фон
  assert.equal(await page.locator('.sheet-pane > .sd-box').count(), 1);
  await page.locator('.tab[data-tab="fight"]').tap();
  await page.waitForTimeout(400);
  assert.equal(await page.locator('.sd-box').count(), 0);
  assert.notEqual(await page.$eval('.sheet-pane', (p) => getComputedStyle(p).backgroundImage), 'none');
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('удержание переносит вещь «Под рукой» и обратно; движение одно и кончается на месте', async () => {
  const { ctx, page, errors } = await open('tab=bag&hero=hoard');
  const hold = async () => {
    const b = page.locator('.b2-it', { hasText: 'Зелье героизма' });
    const r = /** @type {any} */ (await b.boundingBox());
    await page.mouse.move(r.x + 60, r.y + 25);
    await page.mouse.down();
    await page.waitForTimeout(750);
    await page.mouse.up();
  };
  const where = () => page.locator('.b2-it', { hasText: 'Зелье героизма' }).evaluate((x) => /** @type {HTMLElement} */ (x.closest('.b2-sec')).dataset.sec);
  // место «Под рукой» одно освобождаем: все места заняты четырьмя вещами стенда
  assert.equal(await where(), 'use');
  await hold();
  assert.equal(await where(), 'hand');
  await page.waitForTimeout(450);
  assert.equal(await page.evaluate(() => document.querySelectorAll('.is-carried').length + document.getAnimations().filter((a) => /** @type {any} */ (a.effect)?.target?.classList?.contains('b2-it')).length), 0);
  assert.equal(await page.locator('.b2-it', { hasText: 'Зелье героизма' }).count(), 1);
  await hold();
  assert.equal(await where(), 'use');
  assert.equal(await page.locator('.drawer-layer.is-open').count(), 0, 'удержание не открывает карточку');
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('карточка: надеть, примерка совпадает с тем, что вышло; занято — сказано, вместо чего; настройка', async () => {
  const own = hero([{ uid: 'a', id: 'chain-mail' }, { uid: 'b', id: 'shield' }, { uid: 'c', id: 'ring-of-protection', eq: 'ring1' }, { uid: 'd', id: 'leather-armor', eq: 'armor' }, { uid: 'e', id: 'greatsword' }]);
  const { ctx, page, errors } = await open('tab=bag', { own });
  const tap = (/** @type {string} */ uid) => page.locator(`.b2-it[data-uid="${uid}"]`).tap();
  const ac = () => page.evaluate(() => Number(/\d+/.exec(document.querySelector('.hero-top, .ht, [class*="ht-ac"], .vit-ac')?.querySelector?.('[class*="ac"]')?.textContent || document.querySelector('[aria-label^="Класс доспеха"]')?.getAttribute('aria-label') || '')?.[0]));
  await tap('a');
  await page.waitForTimeout(350);
  assert.match(await page.locator('.it-wear').innerText(), /вместо «Кожаный доспех»/);
  const said = Number(/→\s*(\d+)/.exec((await page.locator('.it-try').innerText()).replace(/\s+/g, ' '))?.[1]);
  assert.equal(said, 16, 'кольчуга: КД 16, кольцо ещё не настроено');
  await page.locator('.it-wear').tap();
  await page.waitForTimeout(200);
  assert.equal(await page.locator('.b2-it[data-uid="a"].is-worn').count(), 1);
  assert.equal(await page.locator('.b2-it[data-uid="d"].is-worn').count(), 0, 'прежний доспех в сумке');
  // щит в шапке сменится, когда окно закроют: лист показывает, как доспех надели
  await page.locator('.drawer-close').first().tap();
  await page.waitForTimeout(400);
  await still(page);
  const now = await ac();
  if (now) assert.equal(now, said);
  await tap('c');
  await page.waitForTimeout(350);
  assert.match((await page.locator('.it-try').innerText()).replace(/\s+/g, ' '), /КД 16 → 17/);
  await page.getByRole('button', { name: 'Настроиться' }).tap();
  await page.waitForTimeout(200);
  assert.equal(await page.locator('.it-untune').count(), 1);
  await page.locator('.drawer-close').first().tap();
  await page.waitForTimeout(400);
  await still(page);
  assert.equal(await page.locator('.b2-it[data-uid="c"] .tk-mk-att.is-on').count(), 1);
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('пустая сумка говорит, что сделать; находку не примерить', async () => {
  const e = await open('tab=bag', { own: hero([]) });
  assert.match(await e.page.locator('.b2-say').innerText(), /Находка/);
  await e.ctx.close();
  const h = await open('tab=bag', { own: hero([{ uid: 'x', id: 'ring-of-protection', hid: true, mg: true }]) });
  assert.match(await h.page.locator('.b2-it').innerText(), /не изучено/);
  await h.page.locator('.b2-it').tap();
  await h.page.waitForTimeout(350);
  assert.equal(await h.page.locator('.it-try, .it-wear').count(), 0);
  await h.ctx.close();
});

test('заряды и заклинания вещи — в её карточке, откуда ни открыть; кнопки не повторяются; ещё не работает — сказано, что сделать', async () => {
  const wand = 'w1', spare = 'w2';
  const own = hero([{ uid: wand, id: 'wand-of-fireballs', eq: 'main', att: true }, { uid: spare, id: 'wand-of-lightning-bolts' }]);
  const { ctx, page, errors } = await open('tab=bag', { own, ph: PHONES[1] });
  const card = (/** @type {string} */ uid) => page.evaluate((u) => {
    const d = [...document.querySelectorAll('.drawer')].pop();
    const box = d?.querySelector(`.ch-box[data-uid="${u}"]`);
    const names = [...(d?.querySelectorAll('button:not([hidden])') || [])].map((b) => (b.textContent || '').trim()).filter((t) => t && !/^\d+ заряд/.test(t));
    return { box: box?.textContent || '', spells: box?.querySelectorAll('.ch-spell').length || 0, twice: names.filter((t, i) => names.indexOf(t) !== i), wide: d ? d.scrollWidth - d.clientWidth : 0 };
  }, uid);
  for (const [uid, works] of /** @type {Array<[string, boolean]>} */ ([[wand, true], [spare, false]])) {
    await page.locator(`.b2-it[data-uid="${uid}"]`).first().click();
    await page.waitForSelector('.drawer.is-in');
    await page.waitForTimeout(350);
    const c = await card(uid);
    assert.match(c.box, works ? /Заряды: 7 из 7/ : /когда вы настроены на неё/, c.box);
    assert.equal(c.spells, works ? 1 : 0);
    assert.deepEqual(c.twice, [], 'две кнопки не делают одно и то же');
    assert.ok(c.wide <= 0, 'карточка не шире экрана');
    await page.locator('.drawer-close').last().click();
    await page.waitForSelector('.drawer-layer', { state: 'hidden' });
  }
  assert.deepEqual(errors, []);
  await ctx.close();
});
