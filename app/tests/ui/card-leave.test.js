// Уход карточки версии 2.0 (Алексей 2026-12-23: «Вот эти карточки все, которые мы сделали, сейчас классно появляются,
// а вот исчезают не классно, сделай чтобы исчезали так же классно, как появляются»).
// Что было: уходящую карточку переименовывали в «тень», и на первом же кадре ухода она теряла свой вид (ряд режима
// броска сжимался, «Использовать» уезжала влево), а потом схлопывалась рывком за 160 мс («стоит, стоит и пропала»).
// Что проверяем (engine/ui/drawer.js drop, engine/ui/cards.css «УХОД»):
//  — уходит сама карточка, целая: ни одна её часть не сдвинулась и не поменяла размер в миг, когда она тронулась;
//  — она едет тем же путём обратно под край плитки (сдвиг и обрезка по краю плитки), а не гаснет на месте;
//  — тень экрана и свет на плитке сходят за то же время; после ухода экран чистый: ни карточки, ни света, слой спрятан;
//  — после «Подробнее» (страница сменилась внутри карточки) уход такой же, обрезка не прыгает;
//  — пока карточка уходит, она не нажимается и не мешает новой: живая карточка в слое одна;
//  — пять раз подряд — как первый; при «меньше движения» в системе карточка просто убирается;
//  — вопрос у кнопки («Наложить …») уходит за то же время, а его кнопки тех же трёх весов, золота нет;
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

/** Сколько карточка едет обратно, мс: одно число с drawer.js (LEAVE_MS) и cards.css (--leave). */
const LEAVE = 220;
const BOLT = '.fight .ft-card[data-tile]:has-text("Огненный снаряд")';
const TIDES = '.fight .ft-card[data-act="tides-of-chaos"]';

/** @param {import('playwright').Browser} b @param {import('playwright').BrowserContextOptions} [o] */
async function open(b, o = {}) {
  const ctx = await b.newContext({ viewport: { width: 390, height: 800 }, hasTouch: true, isMobile: true, ...o });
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
    return { p: String(t.transitionProperty || ''), ms: Number(a.effect?.getTiming().duration), ease: String(a.effect?.getTiming().easing) };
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
  };
}

for (const [name, sel, side, how] of /** @type {[string, string, string, string][]} */ ([
  ['карточка под плиткой, крестик', BOLT, 'down', 'close'],
  ['карточка над плиткой, нажатие мимо', TIDES, 'up', 'dim'],
])) {
  test(`версия 2.0, ${name}: уходит сама карточка, целая, тем же путём под край плитки`, async () => {
    const { ctx, page, errors } = await open(v2);
    await card(page, sel);
    const was = await page.evaluate(inside);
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
    // едет обратно: и сдвиг, и обрезка по краю плитки, оба за одно время и одним ходом
    const tr = go.card.find((a) => a.p === 'transform');
    const clip = go.card.find((a) => a.p === 'clip-path');
    assert.ok(tr && clip, `карточка едет и обрезается по краю плитки (${JSON.stringify(go.card)})`);
    assert.equal(tr.ms, LEAVE);
    assert.equal(clip.ms, LEAVE);
    assert.equal(tr.ease, clip.ease);
    assert.equal(go.card.some((a) => a.p === 'opacity'), false, 'карточка у плитки не гаснет на месте, а уезжает');
    // тень экрана и свет на плитке сходят вместе с карточкой
    assert.deepEqual(go.spot.map((a) => [a.p, a.ms]), [['opacity', LEAVE]]);
    // на полпути карточка сдвинута в сторону плитки и ещё видна
    await page.waitForTimeout(70);
    const mid = await page.evaluate(() => {
      const d = /** @type {HTMLElement|null} */ (document.querySelector('.drawer-layer > .drawer'));
      return d ? { ty: new DOMMatrix(getComputedStyle(d).transform).m42, h: d.offsetHeight } : null;
    });
    assert.ok(mid, 'через 70 мс карточка ещё уходит');
    assert.ok(side === 'down' ? mid.ty < -4 && mid.ty > -mid.h : mid.ty > 4 && mid.ty < mid.h, `сдвиг к плитке (${JSON.stringify(mid)})`);
    // доехала: экран чистый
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
  const go = await page.evaluate(leaveNow, 'close');
  assert.equal(go.n, 1, 'страница под верхней не видна и снята сразу');
  assert.deepEqual(go.card.map((a) => a.p).sort(), ['clip-path', 'transform']);
  assert.ok(go.card.every((a) => a.ms === LEAVE));
  await page.locator('.drawer-layer').waitFor({ state: 'hidden' });
  assert.equal(await page.locator('.drawer, .dghost').count(), 0);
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
  assert.deepEqual(seen, Array(5).fill(`clip-path ${LEAVE}, transform ${LEAVE}`));
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('версия 2.0, «меньше движения» в системе: карточка убирается без движения и без следов', async () => {
  const { ctx, page, errors } = await open(v2, { reducedMotion: 'reduce' });
  await card(page, BOLT);
  const go = await page.evaluate(leaveNow, 'close');
  assert.deepEqual(go.card, [], 'ничего не движется');
  await page.locator('.drawer-layer').waitFor({ state: 'hidden' });
  assert.equal(await page.locator('.drawer, .dghost, .card-spot').count(), 0);
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('версия 2.0: вопрос у кнопки — «Наложить» нефритом, «Отмена» тихим стеклом, золота нет; уходит за то же время', async () => {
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
  // отказ: окошко уходит к своей кнопке за то же время, что карточка
  const moves = await page.evaluate(() => {
    const c = /** @type {HTMLElement} */ (document.querySelector('.app-notice.is-on .app-notice-card'));
    /** @type {HTMLElement} */ (c.querySelector('button.go-2')).click();
    return c.getAnimations().map((a) => [String(/** @type {any} */ (a).transitionProperty), Number(a.effect?.getTiming().duration)]).sort();
  });
  assert.deepEqual(moves, [['clip-path', LEAVE], ['transform', LEAVE]]);
  await page.locator('.app-notice').waitFor({ state: 'detached' });
  assert.equal(await page.locator('.drawer.is-in').count(), 1, 'карточка под вопросом осталась');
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
  await page.locator('.drawer-layer').waitFor({ state: 'hidden' });
  assert.deepEqual(errors, []);
  await ctx.close();
});
