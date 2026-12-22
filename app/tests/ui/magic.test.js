// Правая шторка «Умения и магия» (Алексей 2026-12-12/13): свайп влево открывает, вправо закрывает. Листы высотой
// в экран, ничего не вылезает; ленты снизу — разделы, закладки справа — листы раздела (круги), группа не рвётся;
// повторное нажатие по открытой закрепляет, ещё раз — снимает. Шестерёнка слева вверху: три раскладки (по цене хода — по умолчанию, по видам, плотно).
// Раскладки «По цене хода» нет (Алексей 2026-12-14: по цене хода — экран «Бой»), по умолчанию «По видам». Умения без кнопки — последним листом «Особенности». Волшебник с огромной книгой (?hero=bigwiz): книга продолжается на нескольких листах.
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { join } from 'node:path';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { startServer } from '../helpers/server.js';
import { launch, watchErrors, waitReady, showMagic, OUT_DIR } from '../helpers/browser.js';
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

/** Жест пальцем по листу. @param {import('playwright').Page} page */
const swipe = (page, x0, x1, y0 = 400) => page.evaluate(([x0, x1, y0]) => {
  const t = /** @type {Element} */ (document.elementFromPoint(x0, y0));
  const at = (/** @type {number} */ x) => new Touch({ identifier: 1, target: t, clientX: x, clientY: y0 });
  t.dispatchEvent(new TouchEvent('touchstart', { bubbles: true, touches: [at(x0)], changedTouches: [at(x0)] }));
  t.dispatchEvent(new TouchEvent('touchend', { bubbles: true, touches: [], changedTouches: [at(x1)] }));
}, [x0, x1, y0]);

/** Открыть шторку. @param {import('playwright').Page} page @param {number} w */
async function openMagic(page, w) {
  await swipe(page, w - 40, w - 260);
  await page.locator('.mg-layer.is-open').waitFor();
  await page.waitForTimeout(350);
}

/** Листы, которые не влезли или вылезли вбок. @param {import('playwright').Page} page */
const overflow = (page) => page.$$eval('.mg-page', (ps) => ps.filter((p) => p.scrollHeight > p.clientHeight + 1 || p.scrollWidth > p.clientWidth + 1)
  .map((p) => p.querySelector('.mg-title')?.textContent));


for (const ph of PHONES) {
  test(`умения и магия: ${ph.name} — по видам (по умолчанию), ничего не вылезает, особенности последним листом`, async () => {
    const ctx = await browser.newContext({ ...ph.options, hasTouch: true });
    const page = await ctx.newPage();
    const errors = watchErrors(page);
    await page.goto(server.appUrl + 'stand/sheet/?tab=fight');
    await waitReady(page);
    const w = ph.options.viewport?.width || 360;
    await openMagic(page, w);
    assert.equal(await page.locator('.mg').getAttribute('data-layout'), 'kind');
    const titles = await page.$$eval('.mg-page .mg-title', (hs) => hs.map((h) => h.textContent));
    assert.equal(titles[0], 'Умения');
    for (const t of ['Действием', 'Бонусным действием', 'Реакцией', 'Без траты действия', 'Вне боя']) assert.ok(!titles.includes(t), `раздела «${t}» нет`);
    assert.ok(titles.includes('Предметы'));
    assert.equal(titles[titles.length - 1], 'Особенности');
    assert.deepEqual(await overflow(page), []);
    // цена хода видна на плитках: Щит — реакция, Туманный шаг — бонусное
    assert.equal(await page.locator('.mg-sp[data-spell="shield"]:has(.cost-reaction)').count(), 1);
    assert.equal(await page.locator('.mg-sp[data-spell="misty-step"]:has(.cost-bonus)').count(), 1);
    await page.screenshot({ path: join(OUT_DIR, `magic-${ph.file}.png`) });
    // нажатие по заклинанию — сначала описание
    await showMagic(page.locator('.mg-sp[data-spell="fireball"]'));
    await page.locator('.mg-sp[data-spell="fireball"]').tap();
    await page.locator('.drawer-layer.is-open').waitFor();
    assert.match(String(await page.textContent('.drawer')), /Огненный шар/);
    await page.tap('.drawer-close');
    await page.waitForSelector('.drawer-layer', { state: 'hidden' });
    // свайп вправо закрывает и не открывает левую
    await swipe(page, 60, 300);
    await page.waitForTimeout(400);
    assert.equal(await page.locator('.mg-layer.is-open').count(), 0);
    assert.equal(await page.locator('.side-layer.is-open').count(), 0);
    assert.deepEqual(errors, []);
    await ctx.close();
  });
}

/** Открытый раздел (лента снизу). @param {import('playwright').Page} page */
const secNow = (page) => page.evaluate(() => {
  const v = /** @type {HTMLElement} */ (document.querySelector('.mg-view')).getBoundingClientRect();
  return [...document.querySelectorAll('.mg-sec')].find((s) => Math.abs(s.getBoundingClientRect().left - v.left) < 2)?.getAttribute('data-sec');
});
/** Номер открытого листа в разделе. @param {import('playwright').Page} page @param {string} sec */
const pageIn = (page, sec) => page.locator(`.mg-sec[data-sec="${sec}"] .mg-body`).evaluate((b) => Math.round(b.scrollTop / b.clientHeight));

/** Группа не рвётся (Алексей 2026-12-14): продолжение группы бывает только у группы, которая занимала весь прошлый лист. @param {import('playwright').Page} page */
const torn = (page) => page.$$eval('.mg-page', (ps) => {
  const bad = [];
  for (let i = 1; i < ps.length; i++) {
    const cont = ps[i].querySelector('.mg-group')?.querySelector(':scope > .is-cont');
    if (!cont || ps[i].parentElement !== ps[i - 1].parentElement) continue;
    const prev = ps[i - 1].querySelectorAll('.mg-group');
    if (prev.length !== 1) bad.push(`${ps[i - 1].querySelector('.mg-title')?.textContent} → лист ${i}`);
  }
  return bad;
});

for (const ph of PHONES.filter((p) => /SE|14/.test(p.name))) {
  test(`умения и магия: ${ph.name} — ленты разделов, закладки кругов справа, закрепы, шестерёнка`, async () => {
    const ctx = await browser.newContext({ ...ph.options, hasTouch: true });
    const page = await ctx.newPage();
    const errors = watchErrors(page);
    await page.goto(server.appUrl + 'stand/sheet/?tab=char&hero=bigwiz');
    await waitReady(page);
    const w = ph.options.viewport?.width || 360;
    await openMagic(page, w);
    const secs = await page.locator('.mg-sec').count();
    assert.ok(secs >= 5, `разделов ${secs}`);
    assert.equal(await page.locator('.mg-tab').count(), secs, 'лента на каждый раздел');
    assert.deepEqual(await overflow(page), []);
    assert.deepEqual(await torn(page), []);
    // ленты снизу в один ряд, под листами, целиком по ширине; вместо подписи — знак
    const tb = await page.evaluate(() => {
      const view = /** @type {HTMLElement} */ (document.querySelector('.mg-view')).getBoundingClientRect();
      const ts = [...document.querySelectorAll('.mg-tab')].map((t) => ({ r: t.getBoundingClientRect(), ic: !!t.querySelector('.mg-tab-f > *'), label: t.getAttribute('aria-label') }));
      return { below: ts.every((t) => t.r.top >= view.bottom - 1), row: new Set(ts.map((t) => Math.round(t.r.top))).size, inside: ts.every((t) => t.r.left >= 0 && t.r.right <= innerWidth + 0.5 && t.r.bottom <= innerHeight + 0.5),
        icons: ts.every((t) => t.ic), labels: ts.every((t) => !!t.label), wide: Math.min(...ts.map((t) => t.r.width)) };
    });
    assert.ok(tb.below && tb.row === 1 && tb.inside && tb.icons && tb.labels, JSON.stringify(tb));
    assert.ok(tb.wide >= 28, `лента уже пальца: ${tb.wide}`);
    assert.equal(await secNow(page), 'acts');
    // лента «Книга»: раздел уезжает вбок, справа закладки кругов
    await page.locator('.mg-tab[data-page="book"]').tap();
    await page.waitForTimeout(500);
    assert.equal(await secNow(page), 'book');
    const book = page.locator('.mg-sec[data-sec="book"]');
    const n = await book.locator('.mg-page').count();
    assert.ok(n >= 3, `книга на ${n} листах`);
    assert.equal(await book.locator('.mg-rt').count(), n, 'закладка справа на каждый лист');
    // подписи — круги («I», «II»), большой круг по частям «1/2»; закладки целиком в листе и не уже 24 точек
    const rts = await book.locator('.mg-rt').evaluateAll((ts) => ts.map((t) => ({ t: t.querySelector('.mg-rt-t')?.textContent, p: t.querySelector('.mg-rt-p')?.textContent || '', r: t.getBoundingClientRect() })));
    assert.ok(rts.every((x) => /^(Заг|[IVX]+)(–(Заг|[IVX]+))?$/.test(String(x.t))), JSON.stringify(rts.map((x) => x.t)));
    assert.ok(rts.some((x) => /^\d\/\d$/.test(x.p)), 'часть круга подписана');
    assert.ok(await book.locator('.mg-group > .is-cont').count() > 0, 'большой круг продолжается на следующем листе');
    const vb = await page.locator('.mg-view').evaluate((v) => v.getBoundingClientRect().bottom);
    assert.ok(rts.every((x) => x.r.bottom <= vb + 0.5 && x.r.right <= w + 0.5 && x.r.width >= 24 && x.r.height >= 30), JSON.stringify(rts.map((x) => x.r)));
    // закладки листов начинаются под монетами-фильтрами: в правом верхнем углу пустой квадрат (Алексей 2026-12-19, «по сетке»)
    const coinsBottom = await page.locator('.mg-fcoin').first().evaluate((c) => c.getBoundingClientRect().bottom);
    const coinsRight = await page.locator('.mg-fcoin').last().evaluate((c) => c.getBoundingClientRect().right);
    assert.ok(rts[0].r.top >= coinsBottom + 6 && rts[0].r.top <= coinsBottom + 14, `первая закладка ${rts[0].r.top}, низ монет ${coinsBottom}`);
    assert.ok(coinsRight <= rts[0].r.left + 0.5, `монеты левее закладок: ${coinsRight} / ${rts[0].r.left}`);
    // перелёт по правой закладке: промежуточные не загораются
    await page.evaluate(() => {
      const w = /** @type {any} */ (window);
      w.__lit = [];
      w.__mo = new MutationObserver((ms) => ms.forEach((m) => {
        const t = /** @type {HTMLElement} */ (m.target);
        if (t.classList.contains('is-on')) w.__lit.push([...(t.parentElement?.children || [])].indexOf(t));
      }));
      document.querySelectorAll('.mg-sec[data-sec="book"] .mg-rt').forEach((t) => w.__mo.observe(t, { attributes: true, attributeFilter: ['class'] }));
    });
    const far = n - 1;
    await book.locator('.mg-rt').nth(far).tap();
    await page.waitForTimeout(1000);
    assert.equal(await pageIn(page, 'book'), far);
    const lit = await page.evaluate(() => { const w = /** @type {any} */ (window); w.__mo.disconnect(); return [...new Set(w.__lit)]; });
    assert.deepEqual(lit, [far], `загорались закладки ${lit}`);
    // закреп круга: нажатие по открытой правой закладке
    await book.locator('.mg-rt').nth(far).tap();
    assert.equal(await book.locator('.mg-rt.is-pin').count(), 1);
    await page.screenshot({ path: join(OUT_DIR, `magic-book-${ph.file}.png`) });
    await swipe(page, 60, 300);
    await page.waitForTimeout(400);
    await openMagic(page, w);
    // раздел не закреплён — шторка открывается на первом; книга — сразу на закреплённом круге
    assert.equal(await secNow(page), 'acts');
    await page.locator('.mg-tab[data-page="book"]').tap();
    await page.waitForTimeout(500);
    assert.equal(await pageIn(page, 'book'), far, 'книга открылась на закреплённом круге');
    // закреп раздела: нажатие по открытой ленте — шторка открывается на книге, на закреплённом круге
    await page.locator('.mg-tab[data-page="book"]').tap();
    assert.equal(await page.locator('.mg-tab.is-pin').count(), 1);
    await swipe(page, 60, 300);
    await page.waitForTimeout(400);
    await openMagic(page, w);
    assert.equal(await secNow(page), 'book');
    assert.equal(await pageIn(page, 'book'), far);
    // ещё раз — снять оба
    await page.locator('.mg-tab[data-page="book"]').tap();
    assert.equal(await page.locator('.mg-tab.is-pin').count(), 0);
    await book.locator('.mg-rt').nth(far).tap();
    assert.equal(await book.locator('.mg-rt.is-pin').count(), 0);
    // описание заклинания из книги
    await book.locator('.mg-bk').first().tap();
    await page.locator('.drawer-layer.is-open').waitFor();
    assert.match(String(await page.textContent('.drawer')), /в книге, не подготовлено/);
    await page.tap('.drawer-close');
    await page.waitForSelector('.drawer-layer', { state: 'hidden' });
    // монета раскладки (Алексей 2026-12-19: вместо шестерёнки): нажал — перевернулась и сменила раскладку, выбор запоминается
    const total = await page.locator('.mg-page').count();
    assert.equal(await page.locator('.mg-gear').count(), 0, 'шестерёнки больше нет');
    assert.equal(await page.locator('.mg-laycoin').getAttribute('data-layout'), 'kind');
    assert.equal(await page.locator('.mg').getAttribute('data-layout'), 'kind');
    assert.equal(await page.locator('.mg-page .mg-title').first().textContent(), 'Умения');
    assert.deepEqual(await overflow(page), []);
    assert.deepEqual(await torn(page), []);
    // монеты-фильтры: нажал «Бонусное» — тратящее бонусное ярко, остальное в тень; ещё раз — как было
    await page.locator('.mg-fcoin[data-c="bonus"]').tap();
    assert.equal(await page.locator('.mg').getAttribute('data-hl'), 'bonus');
    assert.equal(await page.locator('.mg-fcoin[data-c="bonus"]').getAttribute('aria-pressed'), 'true');
    const litA = await page.evaluate(() => [...document.querySelectorAll('.mg-sec:not([inert]) :is(.mg-chip, .mg-act, .mg-sp, .mg-bk, .mg-item-one)')].map((b) => ({ on: !!b.querySelector('.cost-bonus'), o: Number(getComputedStyle(b).opacity) })));
    await page.waitForTimeout(300);
    const lit2 = await page.evaluate(() => [...document.querySelectorAll('.mg-sec:not([inert]) :is(.mg-chip, .mg-act, .mg-sp, .mg-bk, .mg-item-one)')].map((b) => ({ on: !!b.querySelector('.cost-bonus'), o: Number(getComputedStyle(b).opacity) })));
    assert.ok(litA.length && lit2.every((x) => (x.on ? x.o === 1 : x.o < 0.5)), 'бонусное ярко, остальное в тени');
    await page.locator('.mg-fcoin[data-c="bonus"]').tap();
    assert.equal(await page.locator('.mg').getAttribute('data-hl'), null);
    await page.locator('.mg-laycoin').tap();
    assert.equal(await page.locator('.mg-laycoin').getAttribute('data-layout'), 'dense');
    // «Плотно»: один раздел, лент нет, листы с закладками справа
    assert.equal(await page.locator('.mg-sec').count(), 1);
    assert.equal(await page.locator('.mg-tab').count(), 0);
    const dense = await page.locator('.mg-page').count();
    assert.ok(dense < total, `плотно листов меньше: ${dense} из ${total}`);
    assert.equal(await page.locator('.mg-rt').count(), dense);
    assert.deepEqual(await overflow(page), []);
    assert.deepEqual(await torn(page), []);
    assert.equal(await page.evaluate(() => sessionStorage.getItem('magic-layout')), 'dense');
    await page.locator('.mg-rt').nth(1).tap();
    await page.waitForTimeout(700);
    await page.locator('.mg-rt').nth(1).tap();
    assert.equal(await page.locator('.mg-rt.is-pin').count(), 1);
    assert.deepEqual(errors, []);
    await ctx.close();
  });
}

test('умения и магия: «Плотно» у чародея — один раздел без лент, закреп листа работает', async () => {
  const ph = PHONES[1];
  const ctx = await browser.newContext({ ...ph.options, hasTouch: true });
  const page = await ctx.newPage();
  const errors = watchErrors(page);
  await page.addInitScript(() => sessionStorage.setItem('magic-layout', 'dense'));
  await page.goto(server.appUrl + 'stand/sheet/?tab=char');
  await waitReady(page);
  await openMagic(page, ph.options.viewport?.width || 360);
  assert.equal(await page.locator('.mg-sec').count(), 1);
  assert.equal(await page.locator('.mg-tab').count(), 0);
  const n = await page.locator('.mg-page').count();
  assert.equal(await page.locator('.mg-rt').count(), n > 1 ? n : 0, 'справа закладки, только если листов больше одного');
  assert.deepEqual(await overflow(page), []);
  if (n > 1) {
    await page.locator('.mg-rt').nth(n - 1).tap();
    await page.waitForTimeout(700);
    await page.locator('.mg-rt').nth(n - 1).tap();
    assert.equal(await page.locator('.mg-rt.is-pin').count(), 1);
    await swipe(page, 60, 300);
    await page.waitForTimeout(400);
    await openMagic(page, ph.options.viewport?.width || 360);
    assert.equal(await pageIn(page, 'all'), n - 1, 'открылась на закреплённом листе');
  }
  await page.screenshot({ path: join(OUT_DIR, `magic-dense-${ph.file}.png`) });
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('умения и магия в облике зверя: заклинаний нет, особенности зверя есть, вышла из облика — всё вернулось', async () => {
  const ph = PHONES[1];
  const ctx = await browser.newContext({ ...ph.options, hasTouch: true });
  const page = await ctx.newPage();
  const errors = watchErrors(page);
  await page.goto(server.appUrl + 'stand/sheet/?hero=druid&tab=fight');
  await waitReady(page);
  const w = ph.options.viewport?.width || 360;
  await openMagic(page, w);
  const spellsBefore = await page.locator('.mg-sp').count();
  assert.ok(spellsBefore > 0, 'у друида есть заклинания');
  await swipe(page, 60, 300);
  await page.waitForTimeout(400);
  await page.click('.fm-go');
  await page.fill('.gr-find', 'медведь');
  await page.click('.fm-c[data-creature="black-bear"]');
  await page.click('.drawer-close');
  await page.waitForSelector('.drawer-layer', { state: 'hidden' });
  await openMagic(page, w);
  assert.equal(await page.locator('.mg-sp').count(), 0, 'в Диком облике заклинания не накладываются');
  assert.equal(await page.locator('.mg-bk').count(), 0);
  assert.match(String(await page.locator('.mg-page').first().locator('.mg-note').textContent()), /В облике: Чёрный медведь\. Заклинания вернутся/);
  assert.ok(await page.locator('.mg-ft.is-beast').count() > 0, 'особенности зверя');
  // умения класса остаются (Дикий облик сам — умение друида)
  assert.ok(await page.locator('.mg-act, .mg-chip').count() > 0);
  assert.deepEqual(await overflow(page), []);
  await page.screenshot({ path: join(OUT_DIR, `magic-form-${ph.file}.png`) });
  await swipe(page, 60, 300);
  await page.waitForTimeout(400);
  // вернуть свой облик — заклинания снова на месте
  await page.click('.fm-row');
  await page.locator('.drawer-layer.is-open').waitFor();
  await page.click('.drawer .go:has-text("Вернуть свой облик")');
  await page.waitForSelector('.drawer-layer', { state: 'hidden' });
  await openMagic(page, w);
  assert.equal(await page.locator('.mg-sp').count(), spellsBefore);
  assert.equal(await page.locator('.mg-ft.is-beast').count(), 0);
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('умения и магия: пустых карточек запаса нет — «Внушение»/«Послание» вещей не висят без кнопок, пустой запас открывает описание', async () => {
  const ctx = await browser.newContext({ ...PHONES[0].options, hasTouch: true });
  const page = await ctx.newPage();
  const errors = watchErrors(page);
  await page.goto(server.appUrl + 'stand/sheet/?hero=art20&tab=fight');
  await waitReady(page);
  await openMagic(page, PHONES[0].options.viewport?.width || 360);
  const pools = await page.$$eval('.mg-pool', (ps) => ps.map((p) => ({ n: p.querySelector('.mg-pool-h b')?.textContent, acts: p.querySelectorAll('.mg-chip').length, read: !!p.querySelector('.mg-pool-h.is-read') })));
  for (const n of ['Внушение', 'Послание']) assert.ok(!pools.some((p) => p.n === n), `карточки «${n}» без кнопок нет`);
  // любая карточка запаса либо с кнопками, либо сама открывает описание
  for (const p of pools) assert.ok(p.acts || p.read, `«${p.n}»: есть кнопки или описание`);
  const store = page.locator('.mg-pool-h.is-read', { hasText: 'Хранящий заклинания предмет' });
  // заклинание в хранилище не выбрано — кнопки нет, шапка открывает описание
  assert.equal(await store.count(), 1);
  await showMagic(store);
  await store.click();
  await page.locator('.drawer-layer.is-open .drawer', { hasText: 'Хранящий заклинания предмет' }).first().waitFor();
  assert.deepEqual(errors, []);
  await ctx.close();
});

// ——— скорость без смены вида (2026-12-22) ———
// Шторка раскладывает плитки по листам, вставляя их по одной и меряя лист. Пока в стилях стоял :has() на всю шторку
// или на лист («у листа есть умения в две колонки», «у раздела есть закладки»), браузер после КАЖДОЙ плитки заново
// обходил всю шторку: у волшебника 20 уровня она открывалась секундами. Теперь то же самое говорит класс, который
// ставит сама шторка (magic.js: has-acts2, has-kindh, is-rtabs). Вид тот же; проверки ниже сторожат обе половины.

test('умения и магия: в стилях шторки нет :has() на всю шторку, раздел, лист или группу', () => {
  const css = readFileSync(fileURLToPath(new URL('../../engine/ui/magic.css', import.meta.url)), 'utf8').replace(/\/\*[\s\S]*?\*\//g, '');
  /** Большие коробки шторки: в каждой десятки и сотни плиток. */
  const BIG = /\.(mg|mg-layer|mg-track|mg-sec|mg-body|mg-page|mg-group|mg-grid)(?![\w-])/;
  const bad = [];
  for (const m of css.matchAll(/([^{}]+)\{/g)) {
    for (const sel of m[1].split(',')) {
      // простой селектор, на котором висит :has(): всё от последнего пробела или знака связи до «:has(»
      for (const h of sel.matchAll(/([^\s>+~]*):(?:not\(:)?has\(/g)) if (BIG.test(h[1])) bad.push(sel.trim());
    }
  }
  assert.deepEqual(bad, [], ':has() на большой коробке шторки: поставьте класс из magic.js (как has-acts2), иначе каждая вставленная плитка заново обходит всю шторку');
});

for (const [hero, lay] of /** @type {Array<[string, string]>} */ ([['', 'kind'], ['', 'dense'], ['art20', 'kind'], ['art20', 'dense'], ['monk20', 'kind'], ['monk20', 'dense'], ['druid', 'dense'], ['wiz20', 'kind']])) {
  test(`умения и магия: классы листа и группы стоят ровно там, где их поставил бы :has() — ${hero || 'чародей'}, ${lay}`, async () => {
    const ph = PHONES[1];
    const ctx = await browser.newContext({ ...ph.options, hasTouch: true });
    const page = await ctx.newPage();
    const errors = watchErrors(page);
    await page.addInitScript((/** @type {string} */ l) => sessionStorage.setItem('magic-layout', l), lay);
    await page.goto(server.appUrl + `stand/sheet/?tab=fight${hero ? `&hero=${hero}` : ''}`);
    await waitReady(page);
    await openMagic(page, ph.options.viewport?.width || 360);
    const check = () => page.evaluate(() => {
      /** @type {string[]} */
      const bad = [];
      const panel = /** @type {HTMLElement} */ (document.querySelector('.mg'));
      const pages = [...panel.querySelectorAll('.mg-page')];
      for (const [i, pg] of pages.entries()) {
        if (pg.classList.contains('has-acts2') !== !!pg.querySelector('.mg-acts2')) bad.push(`лист ${i}: has-acts2`);
        for (const [k, g] of [...pg.querySelectorAll('.mg-group')].entries()) {
          if (g.classList.contains('has-kindh') !== !!g.querySelector('.mg-kindh')) bad.push(`лист ${i}, группа ${k}: has-kindh`);
        }
      }
      if (panel.classList.contains('is-rtabs') !== !!panel.querySelector('.mg-sec.has-r:not([inert])')) bad.push('is-rtabs');
      return { bad, pages: pages.length, secs: panel.querySelectorAll('.mg-sec').length };
    });
    const first = await check();
    assert.deepEqual(first.bad, []);
    assert.ok(first.pages >= 1);
    // по каждому разделу (ленты снизу): закладки листов есть не у всех, монеты-фильтры встают по открытому
    const tabs = page.locator('.mg-tab');
    for (let i = 0; i < await tabs.count(); i++) {
      await tabs.nth(i).tap();
      await page.waitForTimeout(450);
      assert.deepEqual((await check()).bad, [], `раздел ${i}`);
    }
    // раскладка по листам идёт по замеру высоты: с классами она должна сойтись так же, как сходилась с :has().
    // Вбок здесь не смотрим: на узком экране одно слишком длинное слово в строке книги («Воспламеняющаяся туча»)
    // торчит за рамку и без этих правок; это отдельная задача про короткие имена плиток.
    assert.deepEqual(await page.$$eval('.mg-page', (ps) => ps.filter((p) => p.scrollHeight > p.clientHeight + 1).map((p) => p.querySelector('.mg-title')?.textContent)), [], 'листы не переполнены по высоте');
    assert.deepEqual(errors, []);
    await ctx.close();
  });
}
