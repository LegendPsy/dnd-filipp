// ВЕРСИЯ 2.0: ПОРЯДОК ВНУТРИ КАРТОЧКИ (engine/ui/cards.css «Порядок внутри карточки», tabs/bag.js bodyV2 и careBar).
// Алексей 2026-12-23, снимок «Зелья лечения»: «решение подачи понравилось, но то, что внутри, оставляет желать
// лучшего… внутри тоже нужно навести порядок… место, где прям очень некрасиво». На снимке под текстом зелья стояли
// стеной золотые полосы с бледными словами («Закрепить под рукой», «Мастер говорит: вещь проклята», «Записать цену»,
// «Выбросить все»), цена с двумя абзацами и полем, и «Использовать» в самом низу.
// Здесь проверяется порядок, который это исправил:
//  1. карточка вещи: текст сверху, один ряд частого, кнопка дела на нижнем краю;
//  2. всё редкое (сколько штук, цена, положить, отдать, выбросить) строками под «Ещё»; раскрытое переживает перерисовку;
//  3. в карточке нет золота: кнопка дела — нефрит, остальные — тихое стекло со словами цвета текста;
//  4. длинное значение факта стоит строкой, а не плашкой; край прокрутки тает;
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { startServer } from '../helpers/server.js';
import { launch, watchErrors, waitReady, closedItself, still } from '../helpers/browser.js';
import { PHONES } from '../helpers/phones.js';
import { scanTouch, SCAN } from '../helpers/touch.js';

/** @type {Awaited<ReturnType<typeof startServer>>} */ let server;
/** @type {import('playwright').Browser} */ let browser;
before(async () => { server = await startServer(); browser = await launch(); });
after(async () => { await browser?.close(); await server?.close(); });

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
    facts: top('.tk-facts'), text: top('.bg-text'), care: top('.it-care'),
    btns, open: !!body.querySelector('.it-care-more:not([hidden])'),
    rows: [...body.querySelectorAll('.it-care-more > *')].filter((e) => e.getBoundingClientRect().height).map((e) => (e.querySelector('.pk-row-t > b')?.textContent || '').trim()),
    use: use ? { top: use.top, bottom: use.bottom } : null,
    h: r.height, bottom: r.bottom, vh: innerHeight, side: d.dataset.side || '',
    // кнопки и абзацы не перемешаны: после первой кнопки ухода текста описания уже нет
    textAfterCare: [...body.querySelectorAll('.it-care ~ .drawer-text, .it-care ~ .bg-text')].length,
  };
});

/** Золото кнопки (--go-bg): в карточке его быть не должно. */
const GOLD = /243, 220, 171|212, 171, 104/;

for (const ph of PHONES) {
  test(`карточка вещи: цифры, текст, один ряд частого, «Использовать» внизу — ${ph.name}`, async () => {
    const { ctx, page, errors } = await openSheet(ph, 'bag');
    await openItem(page, 'Зелье лечения');
    const c = await itemInfo(page);
    assert.ok(c.facts < c.text && c.text < c.care, `порядок: цифры → текст → ряд частого (${[c.facts, c.text, c.care].map(Math.round)})`);
    assert.ok(c.use && c.use.top > c.care, '«Использовать» стоит под всем, на нижнем краю');
    assert.equal(c.textAfterCare, 0, 'под строкой ухода текста описания нет');
    // ряд частого: постоянные места, одна строка; всё под палец
    assert.deepEqual(c.btns.map((b) => b.text), ['✓ К бою', '☆ Под рукой', 'Ещё']);
    assert.equal(new Set(c.btns.map((b) => b.top)).size, 1, `кнопки стоят одним рядом (${c.btns.map((b) => b.top)})`);
    for (const b of c.btns) assert.ok(b.h >= SCAN.minTap && b.w >= SCAN.minTap, `«${b.text}» под палец (${b.w}×${b.h})`);
    assert.equal(c.open, false, 'пока не нажали, ничего не раскрыто');
    // зелье — короткая карточка: ей хватает места рядом со своей строкой, экран под ней виден
    assert.ok(c.h < c.vh * 0.8, `карточка зелья не на весь экран (${Math.round(c.h)} из ${c.vh})`);
    assert.ok(c.bottom <= c.vh + 0.5, 'и целиком на экране');
    const small = await page.evaluate(scanTouch, SCAN);
    assert.deepEqual(small.filter((x) => /drawer|it-care|fact|bg-/.test(x.sel)).map((x) => `${x.kind} ${x.sel} «${x.text}» ${x.v}`), [], 'в карточке всё крупно и под палец');
    assert.deepEqual(errors, []);
    await ctx.close();
  });
}

test('«Ещё»: редкое строками, раскрытое переживает перерисовку', async () => {
  const { ctx, page, errors } = await openSheet(IPHONE, 'bag');
  await openItem(page, 'Зелье лечения');
  await fold(page, 'more');
  let c = await itemInfo(page);
  assert.equal(c.open, true);
  assert.deepEqual(c.rows, ['Сколько штук', 'Положить в «Сумка хранения»', 'Цена и продажа', 'Мастер говорит: вещь проклята', 'Выбросить все 5']);
  assert.equal(c.btns.find((b) => b.text === 'Ещё')?.on, true, 'раскрытая кнопка подсвечена');
  assert.equal(await page.locator('.it-care-f[data-care="more"]').getAttribute('aria-expanded'), 'true');
  assert.ok(c.bottom <= c.vh + 0.5, 'карточка осталась на экране');
  // «Под рукой» перерисовывает карточку: раскрытое остаётся раскрытым, кнопка помечена
  await page.locator('.it-care-row .bg-pin').tap();
  await page.waitForFunction(() => document.querySelector('.drawer .it-care-row .bg-pin')?.classList.contains('is-on'));
  c = await itemInfo(page);
  assert.equal(c.open, true);
  assert.ok(c.btns.some((b) => b.text === '★ Под рукой'));
  assert.equal(await page.locator('.it-care-row .bg-pin').getAttribute('aria-pressed'), 'true');
  await fold(page, 'more');
  assert.equal((await itemInfo(page)).open, false, 'второе нажатие сворачивает');
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('строки под «Ещё» делают своё: положить во вместилище, цена и продажа, выбросить, проклятие', async () => {
  const { ctx, page, errors } = await openSheet(IPHONE, 'bag');
  // во вместилище и обратно
  await openItem(page, 'Зелье лечения');
  await fold(page, 'more');
  await page.locator('.bg-box', { hasText: 'Положить в «Сумка хранения»' }).tap();
  await closedItself(page);
  await still(page);
  await openItem(page, 'Зелье лечения');
  await fold(page, 'more');
  await page.locator('.bg-box', { hasText: 'Достать из «Сумка хранения»' }).tap();
  await closedItself(page);
  await still(page);
  await openItem(page, 'Зелье лечения');
  await fold(page, 'more');
  await page.locator('.bg-box', { hasText: 'Положить в «Сумка хранения»' }).waitFor();
  // выбросить: вопрос; «Оставить» ничего не меняет
  await page.locator('.bg-drop').tap();
  assert.match(await page.locator('.app-notice').innerText(), /Выбросить все 5\?/);
  await page.locator('.ask-no').tap();
  await page.locator('.app-notice').waitFor({ state: 'detached' });
  await page.locator('.bg-drop').tap();
  await page.locator('.ask-yes').tap();
  await page.waitForSelector('.drawer-layer[hidden]', { state: 'attached' });
  assert.equal(await page.locator('.b2-it', { hasText: /^Зелье лечения/ }).count(), 0, 'зелья в сумке больше нет');

  // цена и продажа своим окном: книга продаётся за половину, деньги ложатся в кошелёк
  const money0 = Number((await page.textContent('.b2-money b'))?.replace(/\s/g, ''));
  await openItem(page, 'Книга заклинаний');
  await fold(page, 'more');
  await page.locator('.it-price').tap();
  await page.locator('.drawer.is-in .bg-price-in').waitFor();
  const sell = page.locator('.drawer.is-in .bg-sell .go:not(.go-soft)');
  assert.match(await sell.textContent() || '', /Продать за 25 золотых/);
  await sell.tap();
  await page.locator('.ask-yes').tap();
  await page.waitForSelector('.drawer-layer[hidden]', { state: 'attached' });
  await page.waitForFunction((m) => Number(document.querySelector('.b2-money b')?.textContent?.replace(/\s/g, '')) === m + 25, money0);

  // проклятие: строка под «Ещё»; сработало — предупреждение встаёт под описанием, выше ряда кнопок
  await openItem(page, 'Кольцо защиты');
  await fold(page, 'more');
  const ring = await itemInfo(page);
  assert.deepEqual(ring.btns.map((b) => b.text), ['Снять', 'Заменить', '☆ Под рукой', 'Ещё'], 'надетая вещь: «Снять» на первом месте');
  assert.ok(ring.rows.includes('Снять настройку') && !ring.rows.some((x) => x.startsWith('Положить')), `настройка строкой, надетое во вместилище не убирают (${ring.rows})`);
  await page.locator('.bg-curse-tell').tap();
  await page.waitForSelector('.drawer-body > .bg-curse');
  const order = await page.evaluate(() => {
    const y = (/** @type {string} */ s) => /** @type {HTMLElement} */ (document.querySelector(`.drawer-body ${s}`)).getBoundingClientRect().top;
    return { curse: y('.bg-curse'), care: y('.it-care'), tell: document.querySelectorAll('.drawer .bg-curse-tell').length };
  });
  assert.ok(order.curse < order.care, 'проклятие стоит выше ряда кнопок');
  assert.equal(order.tell, 0, 'строки «Мастер говорит» больше нет');
  assert.match(await page.textContent('.drawer-sub') || '', /проклята/);
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('в карточке нет золота: дело — нефрит, остальное — тихое стекло, слова читаются', async () => {
  const { ctx, page, errors } = await openSheet(IPHONE, 'bag');
  /** Все кнопки открытой карточки: фон, цвет слов и насколько слова отличаются от фона. */
  const paint = () => page.evaluate(() => {
    const lum = (/** @type {string} */ c) => { const [r = 0, g = 0, b = 0] = (c.match(/[\d.]+/g) || []).map(Number); return (0.299 * r + 0.587 * g + 0.114 * b) / 255; };
    return [...document.querySelectorAll('.drawer :is(.go, .k-step, .it-care-row > button)')].filter((b) => (/** @type {HTMLElement} */ (b)).offsetParent).map((b) => {
      const cs = getComputedStyle(b);
      return { text: (b.textContent || '').trim().slice(0, 30), main: b.matches('.go:not(.go-soft)'), bg: cs.backgroundImage + ' ' + cs.backgroundColor, ink: lum(cs.color) };
    });
  });
  for (const name of ['Зелье лечения', 'Книга заклинаний', 'Набор учёного']) {
    await openItem(page, name);
    await fold(page, 'more');
    const a = await paint();
    await page.locator('.it-price').tap();
    await page.locator('.drawer.is-in .bg-price').waitFor();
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
  // окна с главной кнопкой: «Отдых» (кнопка дела компактная, в строке названия у правого края, как «Закончить» в «Действует
  // сейчас»); вход — луна в нижнем ряду (foot.js)
  await page.goto(`${server.appUrl}stand/sheet/?tab=char&hero=wiz20`);
  await waitReady(page);
  await page.locator('.rest-moon').tap();
  await page.waitForSelector('.drawer.is-in');
  await page.waitForTimeout(350); // карточка выдвинулась: мерить можно
  const rest = await page.evaluate(() => {
    const d = /** @type {HTMLElement} */ (document.querySelector('.drawer'));
    const body = /** @type {HTMLElement} */ (d.querySelector('.drawer-body')).getBoundingClientRect();
    return [...d.querySelectorAll('.go:not(.go-soft)')].map((b) => {
      const r = b.getBoundingClientRect(), cs = getComputedStyle(b);
      return { text: (b.textContent || '').trim(), w: r.width, h: r.height, edge: Math.abs(r.right - /** @type {HTMLElement} */ (b.parentElement).getBoundingClientRect().right), bodyW: body.width, bg: cs.backgroundImage };
    });
  });
  assert.ok(rest.length >= 2, 'у «Отдыха» по кнопке дела на каждый вид');
  for (const b of rest) {
    assert.match(b.bg, /74, 176, 136/, `«${b.text}» — нефрит`);
    assert.ok(b.w < b.bodyW * 0.75 && b.h >= SCAN.minTap, `«${b.text}» компактная (${Math.round(b.w)} из ${Math.round(b.bodyW)})`);
    assert.ok(b.edge < 1, `«${b.text}» стоит ровно по правому краю строки`);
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

  // длинное окно (из чего сделано «Оружие +1»): сверху край целый, после прокрутки тает; внизу тает, пока есть что листать
  await page.locator('.b2-add').tap();
  await page.fill('.bg-find', 'Оружие +1');
  await page.locator('.bg-pick-r').tap();
  await page.locator('.bg-pick-r[data-id="rapier"]').waitFor();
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
