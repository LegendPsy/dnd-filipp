// ВЕРСИЯ 2.0: ПОРЯДОК ВНУТРИ КАРТОЧКИ (engine/ui/cards.css «Порядок внутри карточки», tabs/bag.js bodyV2 и careBar).
// Алексей 2026-12-23, снимок «Зелья лечения»: «решение подачи понравилось, но то, что внутри, оставляет желать
// лучшего… внутри тоже нужно навести порядок… место, где прям очень некрасиво». На снимке под текстом зелья стояли
// стеной золотые полосы с бледными словами («Закрепить под рукой», «Мастер говорит: вещь проклята», «Записать цену»,
// «Выбросить все»), цена с двумя абзацами и полем, и «Использовать» в самом низу.
// Здесь проверяется порядок, который это исправил:
//  1. карточка вещи: текст сверху, счёт, одна строка ухода с постоянными местами, кнопка дела на нижнем краю;
//  2. части строки ухода раскрываются по одной, переживают перерисовку и делают то же, что делали прежние кнопки;
//  3. в карточке нет золота: кнопка дела — нефрит, остальные — тихое стекло со словами цвета текста;
//  4. длинное значение факта стоит строкой, а не плашкой; край прокрутки тает;
//  5. в нынешнем виде тихая кнопка снова тихая (на стекле она была золотой с бледными словами).
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { startServer } from '../helpers/server.js';
import { launch, watchErrors, waitReady } from '../helpers/browser.js';
import { PHONES } from '../helpers/phones.js';
import { scanTouch, MIN_FONT, MIN_TAP } from '../helpers/touch.js';

/** @type {Awaited<ReturnType<typeof startServer>>} */ let server;
/** @type {import('playwright').Browser} */ let browser;
/** @type {import('playwright').Browser} */ let browserNow;
before(async () => { server = await startServer(); browser = await launch({ ui: '2' }); browserNow = await launch({ ui: '1' }); });
after(async () => { await browser?.close(); await browserNow?.close(); await server?.close(); });

const IPHONE = PHONES.find((p) => p.file === 'iphone-14') ?? PHONES[0];

/** @param {import('./../helpers/phones.js').Phone} ph @param {string} tab @param {string} [hero] @param {import('playwright').Browser} [b] */
async function openSheet(ph, tab, hero = 'wiz20', b = browser) {
  const ctx = await b.newContext({ ...ph.options, hasTouch: true });
  const page = await ctx.newPage();
  const errors = watchErrors(page);
  await page.goto(`${server.appUrl}stand/sheet/?tab=${tab}&hero=${hero}`);
  assert.equal(await waitReady(page), '1');
  return { ctx, page, errors };
}

/** Открыть вещь из списка «Предметов». @param {import('playwright').Page} page @param {string} name */
async function openItem(page, name) {
  const row = page.locator('.b2-it', { hasText: name }).first();
  await row.scrollIntoViewIfNeeded();
  await row.tap();
  await page.waitForSelector('.drawer.is-in');
  await page.waitForTimeout(350);
}

/** Нажать кнопку строки ухода. @param {import('playwright').Page} page @param {string} id */
async function fold(page, id) {
  await page.locator(`.drawer .it-care-f[data-care="${id}"]`).tap();
  await page.waitForTimeout(120);
}

/** Что и в каком порядке стоит в карточке вещи. @param {import('playwright').Page} page */
const itemInfo = (page) => page.evaluate(() => {
  const d = /** @type {HTMLElement} */ (document.querySelector('.drawer'));
  const body = /** @type {HTMLElement} */ (d.querySelector(':scope > .drawer-body'));
  const top = (/** @type {string} */ sel) => { const e = body.querySelector(sel); return e ? e.getBoundingClientRect().top : NaN; };
  const row = /** @type {HTMLElement} */ (body.querySelector('.it-care-row'));
  const btns = [...row.children].map((b) => { const r = b.getBoundingClientRect(); return { text: (b.textContent || '').trim(), top: Math.round(r.top), w: r.width, h: r.height, on: b.classList.contains('is-on') }; });
  const use = d.querySelector(':scope > .drawer-acts .use-btn')?.getBoundingClientRect();
  const r = d.getBoundingClientRect();
  return {
    facts: top('.tk-facts'), text: top('.bg-text'), count: top('.bg-count'), care: top('.it-care'),
    btns, open: [...body.querySelectorAll('.it-care-p')].filter((p) => !(/** @type {HTMLElement} */ (p)).hidden).map((p) => (/** @type {HTMLElement} */ (p)).dataset.care),
    use: use ? { top: use.top, bottom: use.bottom } : null,
    h: r.height, bottom: r.bottom, vh: innerHeight, side: d.dataset.side || '',
    // кнопки и абзацы не перемешаны: после первой кнопки ухода текста описания уже нет
    textAfterCare: [...body.querySelectorAll('.it-care ~ .drawer-text, .it-care ~ .bg-text')].length,
  };
});

/** Золото кнопки нынешнего вида (--go-bg): в карточке версии 2.0 его быть не должно. */
const GOLD = /243, 220, 171|212, 171, 104/;

for (const ph of PHONES) {
  test(`карточка вещи: текст, счёт, одна строка ухода, «Использовать» внизу — ${ph.name}`, async () => {
    const { ctx, page, errors } = await openSheet(ph, 'bag');
    await openItem(page, 'Зелье лечения');
    const c = await itemInfo(page);
    assert.ok(c.facts < c.text && c.text < c.count && c.count < c.care, `порядок: цифры → текст → счёт → уход (${[c.facts, c.text, c.count, c.care].map(Math.round)})`);
    assert.ok(c.use && c.use.top > c.care, '«Использовать» стоит под всем, на нижнем краю');
    assert.equal(c.textAfterCare, 0, 'под строкой ухода текста описания нет');
    // строка ухода: постоянные места, одна строка на любом телефоне, всё под палец
    assert.deepEqual(c.btns.map((b) => b.text), ['☆ Под рукой', 'В сумку', 'Цена', 'Ещё']);
    assert.equal(new Set(c.btns.map((b) => b.top)).size, 1, `кнопки ухода стоят в одну строку (${c.btns.map((b) => b.top)})`);
    for (const b of c.btns) assert.ok(b.h >= MIN_TAP && b.w >= MIN_TAP, `«${b.text}» под палец (${b.w}×${b.h})`);
    assert.deepEqual(c.open, [], 'пока не нажали, ничего не раскрыто');
    // зелье — короткая карточка: ей хватает места рядом со своей строкой, экран под ней виден
    assert.ok(c.h < c.vh * 0.8, `карточка зелья не на весь экран (${Math.round(c.h)} из ${c.vh})`);
    assert.ok(c.bottom <= c.vh + 0.5, 'и целиком на экране');
    const small = await page.evaluate(scanTouch, { minFont: MIN_FONT, minTap: MIN_TAP });
    assert.deepEqual(small.filter((x) => /drawer|it-care|fact|bg-/.test(x.sel)).map((x) => `${x.kind} ${x.sel} «${x.text}» ${x.v}`), [], 'в карточке всё крупно и под палец');
    assert.deepEqual(errors, []);
    await ctx.close();
  });
}

test('части строки ухода раскрываются по одной и переживают перерисовку', async () => {
  const { ctx, page, errors } = await openSheet(IPHONE, 'bag');
  await openItem(page, 'Зелье лечения');
  await fold(page, 'price');
  let c = await itemInfo(page);
  assert.deepEqual(c.open, ['price']);
  assert.equal(c.btns.find((b) => b.text === 'Цена')?.on, true, 'раскрытая кнопка подсвечена');
  assert.equal(await page.locator('.it-care-f[data-care="price"]').getAttribute('aria-expanded'), 'true');
  assert.ok(await page.locator('.it-care-p[data-care="price"] .bg-price-in').isVisible(), 'в части «Цена» поле цены');
  await fold(page, 'more');
  c = await itemInfo(page);
  assert.deepEqual(c.open, ['more'], 'раскрыта всегда одна часть');
  assert.ok(c.bottom <= c.vh + 0.5, 'карточка осталась на экране');
  // «Под рукой» перерисовывает карточку: раскрытая часть остаётся раскрытой, кнопка помечена
  await page.locator('.it-care-row .bg-pin').tap();
  await page.waitForFunction(() => document.querySelector('.drawer .it-care-row .bg-pin')?.classList.contains('is-on'));
  c = await itemInfo(page);
  assert.deepEqual(c.open, ['more']);
  assert.equal(c.btns[0].text, '★ Под рукой');
  assert.equal(await page.locator('.it-care-row .bg-pin').getAttribute('aria-pressed'), 'true');
  await fold(page, 'more');
  assert.deepEqual((await itemInfo(page)).open, [], 'второе нажатие сворачивает');
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('строка ухода делает то же, что прежние кнопки: убрать во вместилище, цена и продажа, выбросить, проклятие', async () => {
  const { ctx, page, errors } = await openSheet(IPHONE, 'bag');
  // во вместилище и обратно
  await openItem(page, 'Зелье лечения');
  await fold(page, 'box');
  await page.locator('.it-care-p[data-care="box"] .ft-chip', { hasText: 'Сумка хранения' }).tap();
  await page.waitForFunction(() => document.querySelector('.drawer .it-care-f[data-care="box"]')?.textContent === 'Достать');
  assert.deepEqual((await itemInfo(page)).open, ['box'], 'часть осталась раскрытой: видно, где вещь теперь');
  await page.locator('.it-care-p[data-care="box"] .ft-chip', { hasText: 'Достать из' }).tap();
  await page.waitForFunction(() => document.querySelector('.drawer .it-care-f[data-care="box"]')?.textContent === 'В сумку');
  // выбросить: в «Ещё», со второго нажатия
  await fold(page, 'more');
  const drop = page.locator('.it-care-p[data-care="more"] .bg-drop');
  await drop.tap();
  assert.match(await drop.textContent() || '', /Точно выбросить все 5\?/);
  await drop.tap();
  await page.waitForSelector('.drawer-layer[hidden]', { state: 'attached' });
  assert.equal(await page.locator('.b2-it', { hasText: /^Зелье лечения/ }).count(), 0, 'зелья в сумке больше нет');

  // цена и продажа: книга продаётся за половину, деньги ложатся в кошелёк
  const money0 = Number((await page.textContent('.b2-money b'))?.replace(/\s/g, ''));
  await openItem(page, 'Книга заклинаний');
  await fold(page, 'price');
  const sell = page.locator('.it-care-p[data-care="price"] .bg-sell .go:not(.go-soft)');
  assert.match(await sell.textContent() || '', /Продать за 25 золотых/);
  await sell.tap();
  await sell.tap();
  await page.waitForSelector('.drawer-layer[hidden]', { state: 'attached' });
  await page.waitForFunction((m) => Number(document.querySelector('.b2-money b')?.textContent?.replace(/\s/g, '')) === m + 25, money0);

  // проклятие: тихая кнопка в «Ещё»; сработало — предупреждение встаёт под описанием, выше счёта и ухода
  await openItem(page, 'Кольцо защиты');
  assert.deepEqual((await itemInfo(page)).btns.map((b) => b.text), ['Снять', 'Снять настройку', '☆ Под рукой', 'Цена', 'Ещё'], 'надетая вещь: «Снять» на первом месте, за ним настройка, во вместилище её не убирают');
  await fold(page, 'more');
  await page.locator('.it-care-p[data-care="more"] .bg-curse-tell').tap();
  await page.waitForSelector('.drawer-body > .bg-curse');
  const order = await page.evaluate(() => {
    const y = (/** @type {string} */ s) => /** @type {HTMLElement} */ (document.querySelector(`.drawer-body ${s}`)).getBoundingClientRect().top;
    return { curse: y('.bg-curse'), care: y('.it-care'), tell: document.querySelectorAll('.drawer .bg-curse-tell').length };
  });
  assert.ok(order.curse < order.care, 'проклятие стоит выше строки ухода');
  assert.equal(order.tell, 0, 'кнопки «Мастер говорит» больше нет');
  assert.match(await page.textContent('.drawer-sub') || '', /проклята/);
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('в карточке нет золота: дело — нефрит, остальное — тихое стекло, слова читаются', async () => {
  const { ctx, page, errors } = await openSheet(IPHONE, 'bag');
  /** Все кнопки открытой карточки: фон, цвет слов и насколько слова отличаются от фона. */
  const paint = () => page.evaluate(() => {
    const lum = (/** @type {string} */ c) => { const [r = 0, g = 0, b = 0] = (c.match(/[\d.]+/g) || []).map(Number); return (0.299 * r + 0.587 * g + 0.114 * b) / 255; };
    return [...document.querySelectorAll('.drawer :is(.go, .menu-go, .bg-step, .it-care-row > button)')].filter((b) => (/** @type {HTMLElement} */ (b)).offsetParent).map((b) => {
      const cs = getComputedStyle(b);
      return { text: (b.textContent || '').trim().slice(0, 30), main: b.matches('.go:not(.go-soft):not(.go-2)'), bg: cs.backgroundImage + ' ' + cs.backgroundColor, ink: lum(cs.color) };
    });
  });
  for (const name of ['Зелье лечения', 'Книга заклинаний', 'Набор учёного']) {
    await openItem(page, name);
    await fold(page, 'price');
    const a = await paint();
    await fold(page, 'more');
    const all = [...a, ...await paint()];
    assert.ok(all.length >= 6, `${name}: кнопки найдены (${all.length})`);
    for (const b of all) {
      assert.doesNotMatch(b.bg, GOLD, `${name}: «${b.text}» не золотая`);
      assert.ok(b.ink > 0.7, `${name}: слова «${b.text}» светлые на тёмном стекле (${b.ink.toFixed(2)})`);
      if (b.main) assert.match(b.bg, /74, 176, 136/, `${name}: кнопка дела «${b.text}» — нефрит, как «Использовать»`);
    }
    await page.locator('.drawer-close').tap();
    await page.waitForSelector('.drawer-layer[hidden]', { state: 'attached' });
  }
  // окна с главной кнопкой: «Отдых» (кнопки дела компактные и по центру); вход — нижняя строка «Персонажа» 2.0 (character2.js)
  await page.goto(`${server.appUrl}stand/sheet/?tab=char&hero=wiz20`);
  await waitReady(page);
  await page.locator('.p2-rest').tap();
  await page.waitForSelector('.drawer.is-in');
  await page.waitForTimeout(350); // карточка выдвинулась: мерить можно
  const rest = await page.evaluate(() => {
    const d = /** @type {HTMLElement} */ (document.querySelector('.drawer'));
    const body = /** @type {HTMLElement} */ (d.querySelector('.drawer-body')).getBoundingClientRect();
    return [...d.querySelectorAll('.go:not(.go-soft):not(.go-2)')].map((b) => {
      const r = b.getBoundingClientRect(), cs = getComputedStyle(b);
      return { text: (b.textContent || '').trim(), w: r.width, h: r.height, mid: Math.abs((r.left + r.right) / 2 - (body.left + body.right) / 2), bodyW: body.width, bg: cs.backgroundImage };
    });
  });
  assert.ok(rest.length >= 2, 'у «Отдыха» две кнопки дела');
  for (const b of rest) {
    assert.match(b.bg, /74, 176, 136/, `«${b.text}» — нефрит`);
    assert.ok(b.w < b.bodyW * 0.75 && b.h >= MIN_TAP, `«${b.text}» компактная (${Math.round(b.w)} из ${Math.round(b.bodyW)})`);
    assert.ok(b.mid < 2, `«${b.text}» стоит по центру`);
  }
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('длинное значение факта стоит строкой под плашками; край прокрутки тает', async () => {
  const { ctx, page, errors } = await openSheet(IPHONE, 'bag');
  // на посох ещё не настроены: перечень его заклинаний — строкой в цифрах (у работающей вещи они ниже, с кнопками)
  await openItem(page, 'Посох огня');
  const f = await page.evaluate(() => {
    const dl = /** @type {HTMLElement} */ (document.querySelector('.drawer .tk-facts'));
    const w = dl.getBoundingClientRect().width;
    return [...dl.querySelectorAll(':scope > .fact')].filter((x) => !(/** @type {HTMLElement} */ (x)).hidden).map((x) => {
      const r = x.getBoundingClientRect();
      return { k: x.querySelector('dt')?.textContent || '', long: x.classList.contains('is-long'), full: r.width > w - 2, top: r.top, len: (x.querySelector('dd')?.textContent || '').length, border: getComputedStyle(x).borderTopWidth };
    });
  });
  const long = f.filter((x) => x.long), short = f.filter((x) => !x.long);
  assert.ok(long.some((x) => x.k === 'Заклинания') && short.some((x) => x.k === 'Редкость'), `и строки, и плашки есть (${f.map((x) => x.k)})`);
  for (const x of long) assert.ok(x.full && x.border === '0px', `«${x.k}» — строка во всю ширину без рамки`);
  for (const x of short) assert.ok(x.len <= 38 && x.border !== '0px', `«${x.k}» — плашка`);
  assert.ok(Math.max(...short.map((x) => x.top)) < Math.min(...long.map((x) => x.top)), 'строки стоят под плашками');
  await page.locator('.drawer-close').tap();
  await page.waitForSelector('.drawer-layer[hidden]', { state: 'attached' });

  // длинное окно («Положить находку»): сверху край целый, после прокрутки тает; внизу тает, пока есть что листать
  await page.locator('.b2-add').tap();
  await page.waitForSelector('.drawer.is-in');
  await page.waitForTimeout(300);
  const edge = () => page.evaluate(() => { const b = /** @type {HTMLElement} */ (document.querySelector('.drawer > .drawer-body')); return { top: b.classList.contains('is-cut-top'), end: b.classList.contains('is-cut-end'), mask: getComputedStyle(b).maskImage || getComputedStyle(b).webkitMaskImage }; });
  let e = await edge();
  assert.ok(!e.top && e.end, 'в начале: верх целый, низ тает');
  assert.match(e.mask, /gradient/);
  await page.evaluate(() => { const b = /** @type {HTMLElement} */ (document.querySelector('.drawer > .drawer-body')); b.scrollTop = 200; });
  await page.waitForFunction(() => document.querySelector('.drawer > .drawer-body')?.classList.contains('is-cut-top'));
  await page.evaluate(() => { const b = /** @type {HTMLElement} */ (document.querySelector('.drawer > .drawer-body')); b.scrollTop = b.scrollHeight; });
  await page.waitForFunction(() => !document.querySelector('.drawer > .drawer-body')?.classList.contains('is-cut-end'));
  e = await edge();
  assert.ok(e.top && !e.end, 'в конце: верх тает, низ целый');
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('нынешний вид: тихая кнопка на стекле снова тихая, слова читаются; порядок шторки вещи прежний', async () => {
  const { ctx, page, errors } = await openSheet(IPHONE, 'bag', 'wiz20', browserNow);
  assert.equal(await page.evaluate(() => document.documentElement.dataset.ui), '1');
  await page.locator('.bg-it', { hasText: 'Зелье лечения' }).first().click();
  await page.waitForSelector('.drawer.is-in');
  const v = await page.evaluate(() => {
    const d = /** @type {HTMLElement} */ (document.querySelector('.drawer'));
    const lum = (/** @type {string} */ c) => { const [r = 0, g = 0, b = 0] = (c.match(/[\d.]+/g) || []).map(Number); return (0.299 * r + 0.587 * g + 0.114 * b) / 255; };
    return {
      soft: [...d.querySelectorAll('.go.go-soft')].map((b) => { const cs = getComputedStyle(b); return { text: (b.textContent || '').trim(), bg: cs.backgroundImage, ink: lum(cs.color) }; }),
      order: [...d.querySelectorAll('.drawer-body > *')].map((n) => (typeof n.className === 'string' ? n.className : '').split(' ').filter((c) => /^(tk-facts|bg-text|bg-count|bg-pin|bg-boxes|bg-curse-tell|bg-sell|bg-drop)$/.test(c))[0]).filter(Boolean),
      care: d.querySelectorAll('.it-care').length,
    };
  });
  assert.ok(v.soft.length >= 3, `тихие кнопки есть (${v.soft.map((b) => b.text)})`);
  for (const b of v.soft) {
    assert.equal(b.bg, 'none', `«${b.text}»: фона-золота нет`);
    assert.ok(b.ink > 0.7, `«${b.text}»: слова светлые на тёмном (${b.ink.toFixed(2)})`);
  }
  assert.deepEqual(v.order, ['tk-facts', 'bg-text', 'bg-count', 'bg-pin', 'bg-boxes', 'bg-curse-tell', 'bg-sell', 'bg-drop'], 'порядок шторки вещи в нынешнем виде не менялся');
  assert.equal(v.care, 0, 'строки ухода в нынешнем виде нет');
  assert.deepEqual(errors, []);
  await ctx.close();
});
