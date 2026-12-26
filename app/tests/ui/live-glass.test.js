// ВКЛЮЧЕНО И ДЕЙСТВУЕТ (Алексей 2026-12-26): внутри плитки под матовым стеклом живёт материал умения, плитка говорит, сколько
// ещё, а кончилось — сдувает с неё самой. Правила вида: engine/ui/live/glass.js, материалы: glass-mats.js.
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { startServer } from '../helpers/server.js';
import { launch } from '../helpers/browser.js';
import { openAt, past, play } from '../helpers/live.js';
import { readable, steady } from '../helpers/live-part.js';
import { WIZ20 } from '../../samples/wiz20.js';
import { TEMBEL } from '../../samples/tembel.js';
import { MATS, MIST, matOf } from '../../engine/ui/live/glass-mats.js';
import { PART_MATS } from '../../engine/ui/live/parts/mats.js';
import { leftSay } from '../../engine/ui/words.js';
import { hintAlts } from '../../engine/ui/place.js';

/** @type {Awaited<ReturnType<typeof startServer>>} */ let server;
/** @type {import('playwright').Browser} */ let browser;
before(async () => { server = await startServer(); browser = await launch(); });
after(async () => { await browser?.close(); await server?.close(); });

const self = (/** @type {string} */ spell, /** @type {number} */ slot) => ({ t: 'cast', spell, slot, opts: { self: true } });
/** Маг в бою: доспехи мага, щит и ускорение уже действуют. */
const mage = () => past(WIZ20, [
  { t: 'fight.pick', field: 'action', list: ['spell:mage-armor', 'spell:haste', 'spell:fly'] }, { t: 'fight.pick', field: 'reaction', list: ['spell:shield'] },
  self('mage-armor', 1), { t: 'fight.start' }, { t: 'turn.start' }, self('haste', 3), { t: 'turn.end' }, self('shield', 1)], 'маг');
/** Плитки листа: горит ли, что сказано под именем, есть ли вещество. @param {import('playwright').Page} page */
const tiles = (page) => page.evaluate(() => Object.fromEntries(/** @type {HTMLElement[]} */ ([...document.querySelectorAll('.sheet-pane .ft-card[data-mat]')]).map((n) => {
  const c = /** @type {HTMLCanvasElement | null} */ (n.querySelector(':scope > .lv-gl')), d = c?.width ? c.getContext('2d')?.getImageData(c.width >> 1, c.height >> 1, 1, 1).data : null;
  return [n.dataset.mat, { on: n.classList.contains('is-lv'), h: n.querySelector('.ft-card-h')?.textContent, mat: !!d && d[3] > 200 }];
})));
const calm = (/** @type {import('playwright').Page} */ page) => page.waitForFunction(() => !document.querySelector('.live-fx, .lv-sky, .lv-gone') && !document.querySelector('.sheet[data-live]'));

test('слова остатка: коротко и правдой', () => {
  const say = /** @type {[string | undefined, boolean, string][]} */ ([['1 round', true, 'до вашего хода'], ['next-turn-end', true, 'ещё ход'], ['turn-end', true, 'до конца хода'], ['roll', true, 'ждёт броска'], ['9 round', true, 'ещё 9 раундов'],
    ['1 min', true, 'ещё 10 раундов'], ['1 min', false, 'ещё 1 минута'], ['95 round', true, 'ещё 10 минут'], ['8 h', true, 'ещё 8 часов'], ['4799 round', true, 'ещё 8 часов'], ['90 min', false, 'ещё 90 минут'], ['upto 1 h', false, 'ещё 1 час'], ['10 d', false, 'ещё 10 дней'], ['disp', true, 'действует'], [undefined, false, 'действует']]);
  for (const [left, fight, w] of say) assert.equal(leftSay(left, fight), w, String(left));
  // на узком телефоне короче, но не молча
  assert.deepEqual(['ещё 10 раундов', 'ещё 1 раунд', 'ещё 8 часов', 'ещё 10 дней', 'до вашего хода', 'действует'].map((w) => hintAlts(w).pop()), ['10 ходов', '1 ход', '8 ч', '10 дн.', 'до хода', 'идёт']);
});

test('у каждого материала свой рисунок', () => {
  const all = Object.values(MATS).map((m) => m.gl.replace(/\s+/g, ''));
  assert.equal(new Set([...all, MIST.gl.replace(/\s+/g, '')]).size, all.length + 1);
  assert.equal(matOf('haste-2024'), MATS.haste);
  assert.equal(matOf('нет-такого'), MIST);
});

test('на листе: горит, пока действует, и гаснет по правилам', async () => {
  const { ctx, page, errors } = await openAt(browser, server, mage(), 'fight');
  await page.waitForFunction(() => [...document.querySelectorAll('.sheet-pane .lv-gl')].length === 3);
  await page.waitForTimeout(300);
  let t = await tiles(page);
  assert.deepEqual(t['mage-armor'], { on: true, h: 'ещё 8 часов', mat: true });
  assert.deepEqual(t.shield, { on: true, h: 'до вашего хода', mat: true });
  assert.deepEqual(t.haste, { on: true, h: 'ещё 10 раундов', mat: true });
  assert.equal(t.fly.on, false);
  // реакция потрачена, но щит держится: плитка не тускнеет
  assert.equal(await page.locator('.sheet-pane .ft-card[data-mat="shield"]').evaluate((n) => getComputedStyle(n).opacity), '1');

  // пришёл ход: щит сдувает с его плитки, строка «Действует» молчит, остальное живёт
  await play(page, [{ t: 'turn.start' }]);
  await page.waitForFunction(() => document.querySelector('.lv-sky'));
  const at = await page.evaluate(() => { const s = /** @type {Element} */ (document.querySelector('.lv-sky')).getBoundingClientRect(), c = /** @type {Element} */ (document.querySelector('.sheet-pane .ft-card[data-mat="shield"]')).getBoundingClientRect(); return [s.x + s.width / 2 - c.x - c.width / 2, s.y + s.height / 2 - c.y - c.height / 2].map(Math.abs); });
  assert.ok(Math.max(...at) < 4, `сдувает не с плитки: ${at}`);
  // перерисовали посреди ветра: вещество переходит на новую плитку, следов не остаётся
  await page.evaluate(() => /** @type {any} */ (window).APP_SHEET.redraw());
  await calm(page);
  t = await tiles(page);
  assert.equal(t.shield.on, false);
  assert.equal(await page.locator('.lv-gl').count(), 2);
  assert.deepEqual([t['mage-armor'].h, t.haste.h], ['ещё 8 часов', 'ещё 9 раундов']);

  // включили на глазах: наливается; «Отменить» убирает без сцены
  await play(page, [self('fly', 3)]);
  await calm(page);
  t = await tiles(page);
  assert.deepEqual([t.fly.on, t.haste.on], [true, false], 'концентрация одна: ускорение кончилось');
  await play(page, [{ t: 'undo' }]);
  await page.waitForTimeout(200);
  assert.equal(await page.locator('.lv-sky').count(), 0);
  t = await tiles(page);
  assert.deepEqual([t.fly.on, t.haste.on], [false, true]);
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('плитку закрыло окно: вещество ждёт и улетает, когда её видно', async () => {
  const { ctx, page, errors } = await openAt(browser, server, mage(), 'fight');
  await page.evaluate(() => /** @type {any} */ (window).APP_SHEET.magic.open());
  await page.waitForTimeout(600);
  await play(page, [{ t: 'turn.start' }]);
  await page.waitForTimeout(700);
  const covered = await page.evaluate(() => { const c = /** @type {Element} */ (document.querySelector('.sheet-pane .ft-card[data-mat="shield"]')), r = c.getBoundingClientRect(); return !c.contains(document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2)); });
  assert.ok(covered, 'окно закрывает плитку');
  assert.equal(await page.locator('.lv-sky').count(), 0);
  assert.equal(await page.locator('.sheet-pane .ft-card[data-mat="shield"].lv-gone').count(), 1);
  await page.evaluate(() => /** @type {any} */ (window).APP_SHEET.magic.close());
  await page.waitForFunction(() => document.querySelector('.lv-sky'));
  await calm(page);
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('живут не больше шести плиток сразу, под окном вещество стоит', async () => {
  const { ctx, page, errors } = await openAt(browser, server, mage(), 'fight');
  // девять плиток рядом поверх листа: рисует тот же самый glass.js, что и приложение
  await page.evaluate(async () => {
    const { pane } = await import(/** @type {any} */ (new URL('../../engine/ui/live/glass.js', document.baseURI).href)), box = document.createElement('div');
    for (const n of document.querySelectorAll('.sheet-pane .lv-gl')) n.remove();
    box.id = 'nine'; box.style.cssText = 'position:fixed;inset:0;z-index:99999;display:grid;grid-template-columns:1fr 1fr;align-content:start;gap:8px';
    for (let i = 0; i < 9; i++) { const c = document.createElement('div'); c.className = 'ft-card is-lv'; c.style.cssText = 'position:relative;height:51px'; box.append(c); }
    document.body.append(box);
    for (const c of /** @type {any} */ (box.children)) pane(c, 'haste');
  });
  const faces = () => page.evaluate(() => [...document.querySelectorAll('#nine .lv-gl')].map((c) => /** @type {HTMLCanvasElement} */ (c).toDataURL()));
  /** Какие плитки изменились за полсекунды. */
  const moved = async () => { const a = await faces(); await page.waitForTimeout(500); const b = await faces(); return a.map((x, i) => x !== b[i]); };
  await page.waitForFunction(() => [...document.querySelectorAll('#nine .lv-gl')].every((c) => /** @type {any} */ (c).done));
  assert.deepEqual(await moved(), [true, true, true, true, true, true, false, false, false]);
  assert.equal(new Set((await faces()).slice(6).map((x) => x.length > 1000)).has(false), false, 'стоящие плитки тоже с веществом');
  await page.evaluate(() => { const c = document.createElement('div'); c.id = 'lid'; c.style.cssText = 'position:fixed;inset:0;z-index:999999'; document.body.append(c); });
  await page.waitForTimeout(700);
  assert.ok((await moved()).every((x) => !x), 'под окном стоят все');
  await page.evaluate(() => document.getElementById('lid')?.remove());
  await page.waitForTimeout(700);
  assert.equal((await moved()).filter(Boolean).length, 6, 'окно закрыли: снова живут');
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('телефон не греется: пока действует, лист просыпается не чаще 30 раз в секунду, вечные движения идут ступеньками', async () => {
  const { ctx, page, errors } = await openAt(browser, server, mage(), 'fight');
  await calm(page);
  const { per, smooth } = await page.evaluate(async () => {
    const real = window.requestAnimationFrame;
    let n = 0;
    window.requestAnimationFrame = (f) => { n++; return real(f); };
    await new Promise((r) => setTimeout(r, 300));
    n = 0;
    const t = performance.now();
    await new Promise((r) => setTimeout(r, 2000));
    window.requestAnimationFrame = real;
    // бесконечное движение без steps заставляет телефон рисовать весь лист 60 раз в секунду (как правильно: ft-conc-in в sheet.css)
    const list = document.getAnimations().filter((a) => a.playState === 'running' && a.effect?.getTiming().iterations === Infinity);
    return { per: n / (performance.now() - t) * 1000, smooth: [...new Set(list.filter((a) => /** @type {KeyframeEffect} */ (a.effect).getKeyframes().some((k) => !/^steps/.test(k.easing))).map((a) => /** @type {CSSAnimation} */ (a).animationName))] };
  });
  assert.ok(per > 5 && per <= 32, `кадров в секунду: ${per.toFixed(0)}`);
  assert.deepEqual(smooth, []);
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('ярость и безрассудная атака: живут на своих плитках; меньше движения — стоят и гаснут без ветра', async () => {
  const hero = past(TEMBEL, [{ t: 'fight.start' }, { t: 'turn.start' }, { t: 'use', act: 'rage' }, { t: 'use', act: 'reckless-attack' }], 'варвар');
  const { ctx, page, errors } = await openAt(browser, server, hero, 'fight', { reducedMotion: 'reduce' });
  await page.waitForTimeout(400);
  const t = await tiles(page);
  assert.deepEqual([t.rage.on, t.rage.mat, t['reckless-attack'].on, t['reckless-attack'].h], [true, true, true, 'действует']);
  await play(page, [{ t: 'fight.end' }]);
  await page.waitForTimeout(200);
  assert.equal(await page.locator('.lv-sky, .lv-gone, .sheet-pane .lv-gl').count(), 0);
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('снимок и слепок горящей плитки не чернеют: материал в них тот же', async () => {
  const { ctx, page, errors } = await openAt(browser, server, mage(), 'fight');
  await page.waitForFunction(() => [...document.querySelectorAll('.sheet-pane .lv-gl')].length === 3);
  await page.waitForTimeout(300);
  const got = await page.evaluate(async () => {
    const at = (/** @type {string} */ f) => import(new URL(`../../engine/ui/live/${f}`, location.href).href);
    const { shot } = await at('shot.js'), { still } = await at('glass.js');
    const tile = /** @type {HTMLElement} */ (document.querySelector('.sheet-pane .ft-card[data-mat="mage-armor"]')), copy = /** @type {HTMLElement} */ (tile.cloneNode(true));
    still(tile, copy);
    /** Сколько краски, а не ночной черноты. @param {HTMLCanvasElement} c */
    const hue = (c) => { const d = /** @type {CanvasRenderingContext2D} */ (c.getContext('2d')).getImageData(0, 0, c.width, c.height).data; let s = 0; for (let i = 0; i < d.length; i += 4) s += Math.max(d[i], d[i + 1], d[i + 2]) - Math.min(d[i], d[i + 1], d[i + 2]); return s / d.length * 4; };
    const own = /** @type {HTMLCanvasElement} */ (tile.querySelector('.lv-gl')), twin = /** @type {HTMLCanvasElement} */ (copy.querySelector('.lv-gl'));
    return { own: hue(own), twin: hue(twin), pic: hue(shot(tile).canvas) };
  });
  assert.ok(got.own > 10, JSON.stringify(got));
  assert.ok(Math.abs(got.twin - got.own) < 1 && got.pic > got.own * .6, JSON.stringify(got));
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('жирные слова не влезли: остаются обычной толщиной, а не пропадают', async () => {
  const { ctx, page, errors } = await openAt(browser, server, WIZ20, 'fight');
  const got = await page.evaluate(async () => {
    const { fitHints } = await import(new URL('../../engine/ui/place.js', location.href).href), g = document.createElement('div');
    /** @type {HTMLElement} */ (document.querySelector('.sheet')).append(g);
    const put = (/** @type {number} */ w) => {
      const c = document.createElement('div'), h = document.createElement('span');
      c.className = 'ft-card ft-new is-lv'; h.className = 'ft-card-h'; h.textContent = 'Капитан стражи';
      h.style.cssText = `display:block;width:${w}px;white-space:nowrap;overflow:hidden`;
      c.append(h); g.append(c);
      return h;
    };
    const wide = (/** @type {string} */ weight) => { const h = put(999), r = document.createRange(); h.style.fontWeight = weight; r.selectNodeContents(h); const w = r.getBoundingClientRect().width; h.parentElement?.remove(); return w; };
    const thin = Math.ceil(wide('400')), bold = Math.ceil(wide('600'));
    return [thin, bold + 1].map((w) => { const h = put(w); fitHints(g); fitHints(g); return [h.textContent, getComputedStyle(h).fontWeight]; });
  });
  assert.deepEqual(got, [['Капитан стражи', '400'], ['Капитан стражи', '600']]);
  assert.deepEqual(errors, []);
  await ctx.close();
});

// материалы частей проверяет каждая часть сама: live-part-*.test.js
test('слова читаются на каждом материале', () => readable(browser, server, [...Object.keys(MATS).filter((id) => !PART_MATS[id]), 'mist']));
test('спокойные материалы за один шаг меняются незаметно, быстрых немного', () => steady(browser, server, Object.fromEntries([...Object.entries(MATS).filter(([id]) => !PART_MATS[id]), ['mist', MIST]])));
