// ВКЛЮЧЕНО И ДЕЙСТВУЕТ (Алексей 2026-12-26): внутри плитки под матовым стеклом живёт материал умения, плитка говорит, сколько
// ещё, а кончилось — сдувает с неё самой. Правила вида: engine/ui/live/glass.js, материалы: glass-mats.js.
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { startServer } from '../helpers/server.js';
import { launch } from '../helpers/browser.js';
import { openAt, past, play } from '../helpers/live.js';
import { WIZ20 } from '../../samples/wiz20.js';
import { TEMBEL } from '../../samples/tembel.js';
import { MATS, MIST, matOf } from '../../engine/ui/live/glass-mats.js';
import { leftSay } from '../../engine/ui/words.js';
import { hintAlts, keepLit } from '../../engine/ui/place.js';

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

test('действующая плитка на тесном «Бое» не прячется, порядок остальных прежний', () => {
  const T = (/** @type {string} */ s) => [...s].map((k) => ({ key: k, on: k === k.toUpperCase() })), S = (/** @type {any[]} */ l) => l.map((x) => x.key).join('');
  assert.equal(S(keepLit(/** @type {any} */ (T('abcD')), 2)), 'aDbc');
  assert.equal(S(keepLit(/** @type {any} */ (T('aBcd')), 2)), 'aBcd');
  assert.equal(S(keepLit(/** @type {any} */ (T('ABcD')), 2)), 'ABcD');
  assert.equal(S(keepLit(/** @type {any} */ (T('abcd')), 0)), 'abcd');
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

test('слова читаются на каждом материале', async () => {
  const { ctx, page, errors } = await openAt(browser, server, WIZ20, 'fight');
  const got = await page.evaluate(async (ids) => {
    const { pane } = await import(new URL('../../engine/ui/live/glass.js', location.href).href);
    const lin = (/** @type {number} */ v) => { v /= 255; return v <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4; };
    const box = document.createElement('div');
    box.style.cssText = 'position:fixed;inset:0 0 auto 0;z-index:99;display:grid;grid-template-columns:1fr 1fr';
    for (const id of ids) { const c = document.createElement('div'); c.className = 'ft-card is-lv'; c.style.cssText = 'position:relative;height:51px;width:180px'; box.append(c); pane(c, id); }
    /** @type {HTMLElement} */ (document.querySelector('.sheet')).append(box);
    /** @type {Record<string, number>} */ const worst = {};
    for (let k = 0; k < 8; k++) {
      await new Promise((r) => setTimeout(r, 350));
      for (const n of /** @type {NodeListOf<HTMLCanvasElement & {mat: string}>} */ (box.querySelectorAll('canvas'))) {
        const d = /** @type {CanvasRenderingContext2D} */ (n.getContext('2d')).getImageData(0, Math.round(n.height * .2), n.width, Math.round(n.height * .6)).data, l = [];
        // стекло поверх вещества прибавляет не больше восьми сотых белого
        for (let i = 0; i < d.length; i += 28) { const g = (/** @type {number} */ v) => lin(v + (255 - v) * .08); l.push(1.05 / (.05 + .2126 * g(d[i]) + .7152 * g(d[i + 1]) + .0722 * g(d[i + 2]))); }
        l.sort((a, b) => a - b);
        worst[n.mat] = Math.min(worst[n.mat] ?? 99, d[3] ? l[Math.floor(l.length * .02)] : 0);
      }
    }
    return worst;
  }, [...Object.keys(MATS), 'mist']);
  for (const [id, k] of Object.entries(got)) assert.ok(k >= 4.5, `${id}: контраст слов ${k.toFixed(1)}, нужно 4,5`);
  assert.equal(Object.keys(got).length, Object.keys(MATS).length + 1);
  assert.deepEqual(errors, []);
  await ctx.close();
});
