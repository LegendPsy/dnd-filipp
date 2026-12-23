// Уход карточки версии 2.0 (Алексей 2026-12-23: «как будто бы она сверху начинает закрываться и снизу начинает
// закрываться. И в центре себя просто раз и закончилось схлопывание… такое сделай исчезновение этих всех карточек,
// подсказок, вот этого всего»).
// Что было и не понравилось: 1) уходящую карточку переименовывали в «тень», на первом же кадре она теряла свой вид и
// схлопывалась рывком («исчезают не классно»); 2) карточка целой задвигалась обратно под плитку («мне просто не
// нравится этот вариант тоже»).
// Что проверяем (engine/ui/drawer.js drop, engine/ui/cards.css «УХОД»):
//  — уходит сама карточка, целая: ни одна её часть не сдвинулась и не поменяла размер в миг, когда она тронулась;
//  — она стоит на месте (не едет, не сжимается, не гаснет), а её верхний и нижний край идут навстречу друг другу
//    ровно поровну и встречаются на её средней линии; кромка рамки идёт вместе с краем;
//  — ход с разгоном: края тронулись сразу, к середине времени прошли меньше половины пути, в конце не тормозят;
//  — тень экрана и свет на плитке сходят за то же время; после ухода экран чистый: ни карточки, ни света, слой спрятан;
//  — после «Подробнее» (страница сменилась внутри карточки) и у карточки во весь рост уход такой же;
//  — пока карточка уходит, она не нажимается и не мешает новой: живая карточка в слое одна;
//  — пять раз подряд — как первый; при «меньше движения» в системе карточка просто убирается;
//  — вопрос у кнопки («Наложить …») и подсказка у слова смыкаются так же, к своей середине; кнопки вопроса тех же
//    трёх весов, золота нет;
//  — в конце «бульк»: щель стягивается в точку посередине карточки, от точки расходится один круг и сходит на нет;
//    нажатиям не мешает, новая карточка убирает его сразу; у подсказки, вопроса и без движения его нет;
//  — нынешний вид не затронут: там шторка падает, как падала.
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { startServer } from '../helpers/server.js';
import { launch, waitReady } from '../helpers/browser.js';

/** @type {Awaited<ReturnType<typeof startServer>>} */ let server;
/** @type {import('playwright').Browser} */ let v2;
/** @type {import('playwright').Browser} */ let v1;

before(async () => {
  server = await startServer();
  v2 = await launch({ ui: '2' });
  v1 = await launch();
});
after(async () => {
  await v2?.close();
  await v1?.close();
  await server?.close();
});

/** За сколько карточка смыкается, мс: одно число с drawer.js (LEAVE_MS) и cards.css (--leave). */
const LEAVE = 220;
/** За сколько смыкается подсказка, мс (cards.css, .card-hint.is-out). */
const HINT_LEAVE = 170;
const BOLT = '.fight .ft-card[data-tile]:has-text("Огненный снаряд")';
const TIDES = '.fight .ft-card[data-act="tides-of-chaos"]';

/** @param {import('playwright').Browser} b @param {import('playwright').BrowserContextOptions} [o] */
async function open(b, o = {}) {
  const ctx = await b.newContext({ viewport: { width: 390, height: 800 }, hasTouch: true, isMobile: true, ...o });
  await ctx.addInitScript({ content: `globalThis.shutBox = ${shutBox.toString()};` }); // общий замер для функций, которые выполняются в странице
  const page = await ctx.newPage();
  /** @type {string[]} */
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await page.goto(`${server.appUrl}stand/sheet/?tab=fight`);
  await waitReady(page);
  return { ctx, page, errors };
}

/** Открыть карточку плитки и дождаться, пока она встала. @param {import('playwright').Page} page @param {string} sel */
async function card(page, sel) {
  const t = page.locator(sel).first();
  await t.scrollIntoViewIfNeeded();
  await t.tap();
  await page.locator('.drawer.is-in').waitFor();
  await page.waitForTimeout(350);
}

/** Где стоят части карточки относительно неё самой (сдвиг всей карточки на это не влияет). Выполняется в странице. */
function inside() {
  const d = /** @type {HTMLElement} */ (document.querySelector('.drawer-layer > .drawer'));
  const r = d.getBoundingClientRect();
  /** @type {Record<string, string>} */
  const out = { size: `${r.width.toFixed(1)}×${r.height.toFixed(1)}`, radius: getComputedStyle(d).borderTopLeftRadius, border: getComputedStyle(d).borderTopWidth };
  let i = 0;
  for (const n of d.querySelectorAll('.drawer-title, .drawer-sub, .drawer-close, .tk-facts, .drawer-acts, .drawer-acts button, .drawer-acts .seg, .drawer-more, .drawer-marks')) {
    const b = n.getBoundingClientRect();
    if (!b.width) continue;
    out[`${i++} ${n.className}`] = `${(b.left - r.left).toFixed(1)},${(b.top - r.top).toFixed(1)} ${b.width.toFixed(1)}×${b.height.toFixed(1)} ${getComputedStyle(n).backgroundImage.slice(0, 40)}`;
  }
  return out;
}

/** Закрыть карточку и тут же, в том же кадре, снять уходящую. Выполняется в странице. @param {string} how */
function leaveNow(how) {
  const d = /** @type {HTMLElement} */ (document.querySelector('.drawer-layer > .drawer'));
  const layer = /** @type {HTMLElement} */ (d.parentElement);
  if (how === 'dim') /** @type {HTMLElement} */ (layer.querySelector('.drawer-dim')).click();
  else /** @type {HTMLElement} */ (d.querySelector('.drawer-close')).click();
  const all = [...layer.querySelectorAll(':scope > .drawer, :scope > .dghost')];
  const moves = (/** @type {Element|null} */ n) => (n ? n.getAnimations().map((a) => {
    const t = /** @type {any} */ (a);
    return { p: String(t.animationName || t.transitionProperty || ''), ms: Number(a.effect?.getTiming().duration), ease: String(a.effect?.getTiming().easing) };
  }) : []);
  return {
    n: all.length,
    same: all[0] === d,
    cls: d.className,
    inert: d.inert,
    hidden: d.getAttribute('aria-hidden'),
    side: d.dataset.side || '',
    card: moves(d),
    spot: moves(layer.querySelector('.card-spot')),
    box: shutBox(d),
  };
}

/** Где стоит уходящее и сколько его закрыто сверху и снизу. Выполняется в странице. @param {Element} d */
function shutBox(d) {
  const r = d.getBoundingClientRect();
  const cs = getComputedStyle(d);
  // обрезка «inset(сверху справа снизу слева round …)», в записи от одного до четырёх чисел
  const m = /^inset\((.*?)(?: round .*)?\)$/.exec(cs.clipPath);
  /** @type {string[]} */
  const v = [];
  let depth = 0;
  let cur = '';
  for (const ch of m ? m[1] : '') {
    if (ch === '(') depth++;
    if (ch === ')') depth--;
    if (ch === ' ' && !depth) { v.push(cur); cur = ''; } else cur += ch;
  }
  if (cur) v.push(cur);
  const top = v[0] || '';
  const right = v[1] ?? top;
  const bottom = v[2] ?? top;
  const left = v[3] ?? right;
  // число бывает суммой точек и долей: «calc(-8px + 12%)»
  const px = (/** @type {string} */ x, /** @type {number} */ of) => {
    let sum = 0;
    for (const t of x.matchAll(/([+-])?\s*([\d.]+)(px|%)/g)) sum += (t[1] === '-' ? -1 : 1) * Number(t[2]) * (t[3] === '%' ? of / 100 : 1);
    return sum;
  };
  return {
    rect: [r.left, r.top, r.width, r.height].map((x) => Math.round(x * 10) / 10),
    transform: cs.transform, opacity: cs.opacity,
    top: px(top, r.height), bottom: px(bottom, r.height), left: px(left, r.width), right: px(right, r.width),
    h: r.height,
  };
}

/**
 * Остановить движение уходящего на доле его времени и снять, где края. Выполняется в странице.
 * @param {[string, number]} a селектор уходящего и доля времени
 */
function shutAt([sel, part]) {
  const d = /** @type {HTMLElement} */ (document.querySelector(sel));
  const all = d.getAnimations({ subtree: true }).filter((x) => /-shut/.test(String(/** @type {any} */ (x).animationName)));
  for (const x of all) { x.pause(); x.currentTime = Number(x.effect?.getTiming().duration) * part; }
  const rim = getComputedStyle(d, '::after');
  // кромка рамки: её верх и низ от края самой карточки (кромка лежит в поле карточки, рамка в 1 точку снаружи)
  const bw = parseFloat(getComputedStyle(d).borderTopWidth);
  return { ...shutBox(d), rimTop: rim.content === 'none' ? null : parseFloat(rim.top) + bw, rimBottom: rim.content === 'none' ? null : parseFloat(rim.bottom) + bw, n: all.length };
}

/** Пустить остановленное движение дальше. Выполняется в странице. @param {string} sel */
function shutGo(sel) {
  const d = document.querySelector(sel);
  for (const x of d ? d.getAnimations({ subtree: true }) : []) x.play();
}

/**
 * Общая проверка хода створок: стоит на месте, края сходятся поровну, с разгоном, в конце сомкнуты.
 * @param {import('playwright').Page} page @param {string} sel @param {number[]} rect где стояло раскрытое
 * @param {{ rim?: boolean, pad?: number }} [o] rim: у уходящего есть кромка рамки; pad: сколько края закрыто ещё до хода
 */
async function checkShut(page, sel, rect, o = {}) {
  /** @type {number[]} */
  const path = [];
  for (const part of [0.2, 0.5, 0.8, 0.98]) {
    const at = await page.evaluate(shutAt, /** @type {[string, number]} */ ([sel, part]));
    assert.ok(at.n >= 1, 'движение створок идёт');
    assert.deepEqual(at.rect, rect, `на доле ${part} уходящее стоит там же и того же размера`);
    assert.equal(at.transform, 'none', 'не едет и не сжимается');
    assert.equal(at.opacity, '1', 'не гаснет: его закрывают края');
    assert.ok(Math.abs(at.top - at.bottom) <= 0.6, `края сходятся поровну (${at.top} и ${at.bottom})`);
    assert.ok(at.left === 0 && at.right === 0, 'с боков не сужается');
    if (o.rim) assert.ok(Math.abs(Number(at.rimTop) - at.top) <= 1 && Math.abs(Number(at.rimBottom) - at.bottom) <= 1, `кромка рамки идёт вместе с краем (${JSON.stringify(at)})`);
    path.push((at.top - (o.pad || 0)) / (at.h / 2 - (o.pad || 0)));
  }
  assert.ok(path[0] > 0.02, `края тронулись сразу (${path})`);
  assert.ok(path[1] > path[0] && path[1] < 0.45, `к середине времени меньше половины пути (${path})`);
  assert.ok(path[2] - path[1] > path[1] - path[0], `ход разгоняется (${path})`);
  assert.ok(path[3] > 0.95, `в конце края сомкнуты на средней линии (${path})`);
  await page.evaluate(shutGo, sel);
}

for (const [name, sel, side, how] of /** @type {[string, string, string, string][]} */ ([
  ['карточка под плиткой, крестик', BOLT, 'down', 'close'],
  ['карточка над плиткой, нажатие мимо', TIDES, 'up', 'dim'],
])) {
  test(`версия 2.0, ${name}: уходит сама карточка, целая; стоит на месте, края смыкаются к её середине`, async () => {
    const { ctx, page, errors } = await open(v2);
    await card(page, sel);
    const was = await page.evaluate(inside);
    const rect = await page.evaluate(() => { const r = /** @type {Element} */ (document.querySelector('.drawer-layer > .drawer')).getBoundingClientRect(); return [r.left, r.top, r.width, r.height].map((x) => Math.round(x * 10) / 10); });
    const go = await page.evaluate(leaveNow, how);
    // та же карточка, не «тень»: её части не переименованы, поэтому вид не меняется
    assert.equal(go.n, 1);
    assert.ok(go.same, 'в слое осталась та же карточка');
    assert.match(go.cls, /(^| )drawer( |$)/);
    assert.match(go.cls, /is-out/);
    assert.doesNotMatch(go.cls, /is-in|dghost/);
    assert.equal(go.side, side);
    assert.ok(go.inert && go.hidden === 'true', 'уходящая карточка не нажимается и не читается');
    assert.deepEqual(await page.evaluate(inside), was, 'в миг ухода ни одна часть карточки не сдвинулась и не изменилась');
    // одно движение — створки; карточка никуда не едет и не гаснет
    assert.deepEqual(go.card.map((a) => [a.p, a.ms]), [['card-shut', LEAVE]], JSON.stringify(go.card));
    assert.deepEqual(go.box.rect, rect, 'в миг ухода карточка стоит там же');
    // тень экрана и свет на плитке сходят за то же время
    assert.deepEqual(go.spot.map((a) => [a.p, a.ms]), [['opacity', LEAVE]]);
    await checkShut(page, '.drawer-layer > .drawer', rect, { rim: true });
    // сомкнулась: экран чистый
    await page.locator('.drawer-layer').waitFor({ state: 'hidden' });
    assert.deepEqual(await page.evaluate(() => [document.querySelectorAll('.drawer, .dghost').length, document.querySelectorAll('.card-spot').length]), [0, 0]);
    assert.deepEqual(errors, []);
    await ctx.close();
  });
}

test('версия 2.0: после «Подробнее» (страница сменилась внутри карточки) уход тот же, обрезка не прыгает', async () => {
  const { ctx, page, errors } = await open(v2);
  await card(page, BOLT);
  await page.locator('.drawer-sub .mk-desc').first().tap();
  await page.locator('.card-hint.is-in .card-hint-more').tap();
  await page.waitForTimeout(450);
  assert.notEqual(await page.locator('.drawer-title').textContent(), 'Огненный снаряд');
  const rect = await page.evaluate(() => { const r = /** @type {Element} */ (document.querySelector('.drawer-layer > .drawer')).getBoundingClientRect(); return [r.left, r.top, r.width, r.height].map((x) => Math.round(x * 10) / 10); });
  const go = await page.evaluate(leaveNow, 'close');
  assert.equal(go.n, 1, 'страница под верхней не видна и снята сразу');
  assert.deepEqual(go.card.map((a) => [a.p, a.ms]), [['card-shut', LEAVE]]);
  await checkShut(page, '.drawer-layer > .drawer', rect, { rim: true });
  await page.locator('.drawer-layer').waitFor({ state: 'hidden' });
  assert.equal(await page.locator('.drawer, .dghost').count(), 0);
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('версия 2.0: карточка во весь рост («Читать целиком») смыкается так же, к своей середине', async () => {
  const { ctx, page, errors } = await open(v2);
  await card(page, BOLT);
  await page.locator('.drawer-more:not([hidden])').tap();
  await page.waitForTimeout(450);
  assert.equal(await page.locator('.drawer-layer > .drawer').getAttribute('data-side'), 'free');
  const rect = await page.evaluate(() => { const r = /** @type {Element} */ (document.querySelector('.drawer-layer > .drawer')).getBoundingClientRect(); return [r.left, r.top, r.width, r.height].map((x) => Math.round(x * 10) / 10); });
  const go = await page.evaluate(leaveNow, 'close');
  assert.deepEqual(go.card.map((a) => [a.p, a.ms]), [['card-shut', LEAVE]]);
  assert.deepEqual(go.box.rect, rect);
  await checkShut(page, '.drawer-layer > .drawer', rect, { rim: true });
  await page.locator('.drawer-layer').waitFor({ state: 'hidden' });
  assert.equal(await page.locator('.drawer, .dghost, .card-spot').count(), 0);
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('версия 2.0: подсказка у слова смыкается так же, к своей середине, и снимается', async () => {
  const { ctx, page, errors } = await open(v2);
  await card(page, BOLT);
  await page.locator('.drawer-sub .mk-desc').first().tap();
  await page.locator('.card-hint.is-in').waitFor();
  await page.waitForTimeout(250);
  const go = await page.evaluate(() => {
    const h = /** @type {HTMLElement} */ (document.querySelector('.card-hint.is-in'));
    const r = h.getBoundingClientRect();
    // нажали на название карточки: мимо подсказки
    const t = /** @type {HTMLElement} */ (document.querySelector('.drawer-title'));
    t.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, clientX: t.getBoundingClientRect().left + 4, clientY: t.getBoundingClientRect().top + 4 }));
    t.click();
    return {
      cls: h.className, here: h.isConnected,
      rect: [r.left, r.top, r.width, r.height].map((x) => Math.round(x * 10) / 10),
      moves: h.getAnimations().map((a) => [String(/** @type {any} */ (a).animationName || /** @type {any} */ (a).transitionProperty), Number(a.effect?.getTiming().duration)]),
    };
  });
  assert.ok(go.here, 'подсказка ещё на экране: уходит движением');
  assert.match(go.cls, /is-out/);
  assert.doesNotMatch(go.cls, /is-in/);
  assert.deepEqual(go.moves, [['hint-shut', HINT_LEAVE]]);
  assert.equal(await page.locator('.card-plop').count(), 0, 'у подсказки круга нет');
  // у подсказки хвостик к слову торчит за край на 11 точек: створки трогаются от него
  await checkShut(page, '.card-hint.is-out', go.rect, { pad: -11 });
  await page.locator('.card-hint').waitFor({ state: 'detached' });
  assert.equal(await page.locator('.drawer.is-in').count(), 1, 'карточка под подсказкой осталась');
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('версия 2.0: пока карточка уходит, новая открывается сразу, живая карточка в слое одна', async () => {
  const { ctx, page, errors } = await open(v2);
  await card(page, BOLT);
  // закрыли и в тот же миг открыли другую
  await page.evaluate((sel) => {
    /** @type {HTMLElement} */ (document.querySelector('.drawer-close')).click();
    const t = /** @type {HTMLElement} */ (document.querySelector(sel));
    t.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, clientX: t.getBoundingClientRect().left + 20, clientY: t.getBoundingClientRect().top + 20 }));
    t.click();
  }, TIDES);
  assert.equal(await page.locator('.drawer-layer > .drawer').count(), 1);
  await page.locator('.drawer.is-in').waitFor();
  assert.equal(await page.locator('.drawer-title').textContent(), 'Поток хаоса');
  // и уходящая не вернулась позже: через время ухода карточка всё ещё одна и это новая
  await page.waitForTimeout(LEAVE + 150);
  assert.equal(await page.locator('.drawer-layer > .drawer').count(), 1);
  assert.equal(await page.locator('.drawer.is-in .drawer-title').textContent(), 'Поток хаоса');
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('версия 2.0: пять раз подряд открыть и закрыть — пятый уход как первый, ничего не остаётся', async () => {
  const { ctx, page, errors } = await open(v2);
  /** @type {string[]} */
  const seen = [];
  for (let i = 0; i < 5; i++) {
    await card(page, i % 2 ? TIDES : BOLT);
    const go = await page.evaluate(leaveNow, i % 2 ? 'dim' : 'close');
    seen.push(go.card.map((a) => `${a.p} ${a.ms}`).sort().join(', '));
    await page.locator('.drawer-layer').waitFor({ state: 'hidden' });
    assert.equal(await page.locator('.drawer, .dghost, .card-spot').count(), 0, `после ухода ${i + 1} экран чистый`);
  }
  assert.deepEqual(seen, Array(5).fill(`card-shut ${LEAVE}`));
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('версия 2.0, «меньше движения» в системе: карточка убирается без движения и без следов', async () => {
  const { ctx, page, errors } = await open(v2, { reducedMotion: 'reduce' });
  await card(page, BOLT);
  const go = await page.evaluate(leaveNow, 'close');
  assert.deepEqual(go.card, [], 'ничего не движется');
  assert.equal(await page.locator('.card-plop').count(), 0);
  await page.locator('.drawer-layer').waitFor({ state: 'hidden' });
  assert.equal(await page.locator('.drawer, .dghost, .card-spot').count(), 0);
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('версия 2.0: вопрос у кнопки — «Наложить» нефритом, «Отмена» тихим стеклом, золота нет; смыкается, как карточка', async () => {
  const { ctx, page, errors } = await open(v2);
  await card(page, BOLT);
  // у чародея «Использовать» спрашивает про метамагию: окошко встаёт у нажатой кнопки
  await page.locator('.drawer-acts .go').first().tap();
  const ask = page.locator('.app-notice.is-on .app-notice-card');
  await ask.waitFor();
  await page.waitForTimeout(300);
  const btns = await ask.locator('button.go').evaluateAll((list) => list.map((b) => {
    const cs = getComputedStyle(b);
    const r = b.getBoundingClientRect();
    const card = /** @type {Element} */ (b.closest('.app-notice-card')).getBoundingClientRect();
    return { t: b.textContent || '', quiet: b.classList.contains('go-2'), bg: cs.backgroundImage + cs.backgroundColor, h: r.height, w: r.width, mid: Math.abs(r.left + r.width / 2 - (card.left + card.width / 2)), cardW: card.width };
  }));
  const main = btns.find((b) => !b.quiet);
  const quiet = btns.find((b) => b.quiet);
  assert.ok(main && quiet, `в окошке дело и отказ (${JSON.stringify(btns.map((b) => b.t))})`);
  for (const b of btns) {
    assert.doesNotMatch(b.bg, /2(1[0-9]|2[0-9]|3[0-9]|4[0-9]), 1[6-9][0-9], (9|1[0-4])[0-9]\b/, `«${b.t}» не золотая`);
    assert.ok(b.h >= 44, `«${b.t}» нажимается пальцем`);
  }
  assert.match(main.bg, /74, 176, 136/, 'дело — нефрит, как «Использовать»');
  assert.ok(main.w < main.cardW * 0.75 && main.mid <= 1.5, `дело компактное и по центру (${JSON.stringify(main)})`);
  // отказ: окошко смыкается к своей середине за то же время, что карточка
  const off = await page.evaluate(() => {
    const c = /** @type {HTMLElement} */ (document.querySelector('.app-notice.is-on .app-notice-card'));
    const r = c.getBoundingClientRect();
    /** @type {HTMLElement} */ (c.querySelector('button.go-2')).click();
    return {
      rect: [r.left, r.top, r.width, r.height].map((x) => Math.round(x * 10) / 10),
      moves: c.getAnimations().map((a) => [String(/** @type {any} */ (a).animationName || /** @type {any} */ (a).transitionProperty), Number(a.effect?.getTiming().duration)]),
    };
  });
  assert.deepEqual(off.moves, [['card-shut', LEAVE]]);
  assert.equal(await page.locator('.card-plop').count(), 0, 'у вопроса круга нет');
  await checkShut(page, '.app-notice.is-off .app-notice-card', off.rect);
  await page.locator('.app-notice').waitFor({ state: 'detached' });
  assert.equal(await page.locator('.drawer.is-in').count(), 1, 'карточка под вопросом осталась');
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('версия 2.0, «бульк»: щель в точку посередине карточки, от неё один круг; сам снимается, нажатиям не мешает', async () => {
  const { ctx, page, errors } = await open(v2);
  await card(page, BOLT);
  const got = await page.evaluate(() => {
    const d = /** @type {HTMLElement} */ (document.querySelector('.drawer-layer > .drawer'));
    const r = d.getBoundingClientRect();
    /** @type {HTMLElement} */ (d.querySelector('.drawer-close')).click();
    const n = /** @type {HTMLElement} */ (document.querySelector('.card-plop'));
    const all = n.getAnimations({ subtree: true });
    const slit = /** @type {HTMLElement} */ (n.querySelector('.card-plop-slit'));
    const ring = /** @type {HTMLElement} */ (n.querySelector('.card-plop-ring'));
    const at = (/** @type {number} */ t) => {
      for (const a of all) { a.pause(); a.currentTime = t; }
      const s = slit.getBoundingClientRect();
      const o = ring.getBoundingClientRect();
      return { slit: s.width, slitOn: Number(getComputedStyle(slit).opacity), ring: o.width, ringOn: Number(getComputedStyle(ring).opacity), dx: o.left + o.width / 2 - (r.left + r.width / 2), dy: o.top + o.height / 2 - (r.top + r.height / 2) };
    };
    const out = { w: r.width, parts: n.children.length, pe: getComputedStyle(n).pointerEvents, seen: [100, 212, 290, 345, 450, 690].map(at) };
    for (const a of all) a.play();
    return out;
  });
  const [closing, shut, narrow, plop, wide, end] = got.seen;
  assert.equal(got.parts, 2, 'щель и круг, больше ничего');
  assert.equal(got.pe, 'none');
  assert.ok(closing.slitOn === 0 && closing.ringOn === 0, 'пока створки идут, поверх текста ничего нет');
  assert.ok(shut.slitOn > 0.5 && Math.abs(shut.slit - got.w) < 4, `створки сомкнулись: щель во всю ширину (${shut.slit})`);
  assert.ok(narrow.slit < got.w * 0.6 && narrow.ringOn === 0, `щель стягивается, круга ещё нет (${narrow.slit})`);
  assert.ok(plop.slit < 2 && plop.ringOn > 0.5, 'щель ушла в точку, круг пошёл');
  assert.ok(wide.ring > plop.ring && wide.ringOn < plop.ringOn && end.ringOn < 0.1, 'круг расходится и слабеет до нуля');
  assert.ok(Math.abs(plop.dx) < 1 && Math.abs(plop.dy) < 1, 'круг ровно в середине карточки');
  await page.locator('.card-plop').waitFor({ state: 'detached' });
  // новая карточка сразу после закрытия: недоигранного круга поверх неё нет
  await card(page, BOLT);
  await page.evaluate((sel) => {
    /** @type {HTMLElement} */ (document.querySelector('.drawer-close')).click();
    /** @type {HTMLElement} */ (document.querySelector(sel)).click();
  }, TIDES);
  assert.equal(await page.locator('.card-plop').count(), 0);
  await page.locator('.drawer.is-in').waitFor();
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('нынешний вид не затронут: шторка падает, как падала', async () => {
  const { ctx, page, errors } = await open(v1);
  await card(page, BOLT);
  const go = await page.evaluate(leaveNow, 'close');
  assert.match(go.cls, /dghost/);
  assert.match(go.cls, /is-out/);
  assert.equal(go.inert, false);
  assert.equal(await page.locator('.card-plop').count(), 0);
  await page.locator('.drawer-layer').waitFor({ state: 'hidden' });
  assert.deepEqual(errors, []);
  await ctx.close();
});
