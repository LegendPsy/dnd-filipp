// ЧАСТЬ «УМЕНИЯ КОЛДУНА» (engine/ui/live/parts/warlock.js, warlock-mats.js, warlock-rolls.js): таблица своих дел.
import test from 'node:test';
import assert from 'node:assert/strict';
import { testPart } from '../helpers/live-part.js';
import { patronHero } from '../helpers/patrons.js';
import { past, openAt } from '../helpers/live.js';
import { startServer } from '../helpers/server.js';
import { launch } from '../helpers/browser.js';
import * as scenes from '../../engine/ui/live/parts/warlock.js';
import * as mats from '../../engine/ui/live/parts/warlock-mats.js';

const use = (/** @type {string} */ act, /** @type {any} */ opts = undefined) => ({ t: 'use', act, ...(opts ? { opts } : {}) });
const hurt = (/** @type {number} */ n) => ({ t: 'hp.damage', n }), deep = [{ t: 'attack', with: 'tentacle-of-the-deeps' }, { t: 'attack', with: 'tentacle-of-the-deeps', mode: 'dmg' }];
/** Сцены на плитках: дело → покровитель, что до него. @type {[string, string, any[]?][]} */
const TILES = [
  ['fey-presence', 'archfey'], ['entropic-ward-strike', 'great-old-one', [use('entropic-ward')]], ['create-thrall', 'great-old-one'],
  ['hexblades-curse', 'hexblade'], ['fathomless-plunge', 'fathomless'], ['limited-wish', 'genie'], ['form-of-dread', 'undead'],
  ['dark-delirium', 'archfey'], ['spirit-projection', 'undead'],
];
/** На «Бое» им места нет: правая шторка, на компьютере страница «Умения». «Оружие проклятий» выбирают после длинного отдыха: оно
 * стоит ещё в окне «Отдых» (ОЩ-83). @type {[string, string, any[]?][]} */
const DRAWER = [
  ['eldritch-master', 'archfey', [{ t: 'res.set', res: 'pact-slots', used: 2 }]], ['misty-escape', 'archfey'], ['beguiling-defenses', 'archfey'],
  ['entropic-ward', 'great-old-one'], ['hex-warrior', 'hexblade'], ['accursed-specter', 'hexblade'], ['form-of-dread-fear', 'undead', [use('form-of-dread')]],
];
/** Сцены вокруг кубиков: дело, покровитель, что до него, стоит ли на «Бое». @type {[string, string, any[], boolean][]} */
const DICE = [
  ['hurl-through-hell', 'fiend', [], false], ['defy-death', 'undying', [hurt(30)], false], ['indestructible-life', 'undying', [hurt(30)], true],
  ['healing-light', 'celestial', [hurt(30)], true], ['searing-vengeance', 'celestial', [hurt(30)], false], ['armor-of-hexes', 'hexblade', [use('hexblades-curse')], false],
  ['tentacle-of-the-deeps', 'fathomless', [], true], ['tentacle-strike', 'fathomless', deep, true], ['guardian-coil', 'fathomless', deep, false], ['necrotic-husk', 'undead', [hurt(40)], false],
];

test('умения колдуна: каждая сцена стоит в таблице проверок', () => {
  const all = [...TILES, ...DRAWER].map((x) => x[0]).sort();
  assert.deepEqual([...Object.keys(scenes.HOLDS), ...Object.keys(scenes.WAYS)].sort(), all);
});
testPart({ name: 'умения колдуна', mats });

/** Кнопки, которыми игрок доводит дело до конца, по порядку важности. */
const STEPS = ['Попал', 'Готово', 'Бросить', 'Другого', 'Использовать', 'Выбрать', 'Очарован', '3'];
/**
 * Нажать плитку пальцем и пройти окна до конца, ничего не подсказывая ядру. Возвращает, какой эффект играл.
 * @param {import('playwright').Page} page @param {import('playwright').Locator} tile @param {string} id
 */
async function press(page, tile, id) {
  await tile.scrollIntoViewIfNeeded();
  await page.waitForTimeout(300);
  await page.evaluate(() => {
    const w = /** @type {any} */ (window); w.SEEN = [];
    // кубики падают ровно: единица на к20 увела бы в промах
    let k = 0; const real = crypto.getRandomValues.bind(crypto);
    crypto.getRandomValues = (/** @type {any} */ a) => { if (!(a instanceof Uint32Array) || a.length !== 1) return real(a); a[0] = 10 + (k++ % 7); return a; };
    const tick = () => {
      const fx = document.querySelector('.live-fx'), sheet = /** @type {HTMLElement} */ (document.querySelector('.sheet'));
      if (fx) { const n = fx.classList.contains('is-panel') ? 'шторка' : sheet.dataset.live || '?'; if (!w.SEEN.includes(n)) w.SEEN.push(n); }
      for (const c of /** @type {NodeListOf<HTMLCanvasElement>} */ (document.querySelectorAll('canvas.r2-fx'))) if (c.width && !c.closest('.live-fx') && !w.SEEN.includes('кубики')) { const g = /** @type {CanvasRenderingContext2D} */ (Object.assign(document.createElement('canvas'), { width: 24, height: 24 }).getContext('2d')); g.drawImage(c, 0, 0, 24, 24); if (g.getImageData(0, 0, 24, 24).data.some((v, j) => j % 4 === 3 && v > 40)) w.SEEN.push('кубики'); }
      requestAnimationFrame(tick);
    };
    tick();
  });
  await tile.click();
  for (let i = 0, quiet = 0; i < 60 && quiet < 7; i++) {
    await page.waitForTimeout(300);
    const got = await page.evaluate((steps) => {
      const top = [...document.querySelectorAll('.app-notice:not(.is-off), .r2-layer:not([hidden]), .drawer-layer:not([hidden])')].filter((n) => n.getClientRects().length);
      const btns = /** @type {HTMLButtonElement[]} */ ([...document.querySelectorAll('.sheet button')]).filter((n) => { const r = n.getBoundingClientRect(); return !n.disabled && r.width > 0 && r.top >= 0 && r.bottom <= innerHeight + 1 && n.contains(document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2)); });
      for (const s of steps) { const n = btns.find((x) => (x.textContent || '').trim().replace(/\u00ad/g, '').startsWith(s)); if (n) { const r = n.getBoundingClientRect(); return { x: r.x + r.width / 2, y: r.y + r.height / 2 }; } }
      return { open: top.length };
    }, STEPS);
    if (got.x !== undefined && got.y !== undefined) { quiet = 0; await page.mouse.click(got.x, got.y); } else quiet = got.open ? 0 : quiet + 1;
  }
  return page.evaluate(() => /** @type {any} */ (window).SEEN);
}

/** Стоят и на «Бое», и в умениях, а нажатая плитка тут же уходит: из умений сцена играет на листе. @type {[string, string, any[]?][]} */
const GONE = [['entropic-ward-strike', 'great-old-one', [use('entropic-ward')]], ['form-of-dread', 'undead'], ['spirit-projection', 'undead']];

/** @type {[string, any, boolean][]} */
const PLACES = [['телефон', { viewport: { width: 402, height: 778 } }, false], ['компьютер', { viewport: { width: 1366, height: 800 }, isMobile: false, hasTouch: false }, true]];
for (const [where, size, wide] of PLACES) test(`умения колдуна, ${where}: настоящие нажатия, у каждого дела своя сцена`, async () => {
  const server = await startServer(), browser = await launch({ tray: true });
  /** @type {[string, string, any[], boolean, boolean][]} */
  const all = [...TILES.map((x) => /** @type {any} */ ([x[0], x[1], x[2] || [], true, false])), ...[...DRAWER, ...GONE].map((x) => /** @type {any} */ ([x[0], x[1], x[2] || [], false, false])), ...DICE.map((x) => /** @type {any} */ ([...x, true]))];
  try {
    const bad = /** @type {string[]} */ ([]);
    await Promise.all([0, 1, 2].map(async (k) => {
      for (const [id, sub, set, onFight, dice] of all.filter((_, i) => i % 3 === k)) {
        const { ctx, page, errors } = await openAt(browser, server, past(patronHero(sub, id === 'eldritch-master' ? 20 : 14), set, id), !onFight && wide ? 'gear' : 'fight&roll=auto', size);
        if (!onFight) await page.evaluate(() => { const m = /** @type {any} */ (window).APP_SHEET.magic; if (!m.isOpen) m.open(); });
        const sel = `.ft-card[data-act="${id}"], .ft-card[data-atk="${id}"]`, tile = page.locator(onFight ? `.sheet-pane :is(${sel})` : `.is-open :is(${sel})`).first();
        const seen = await press(page, tile, id).catch((e) => [String(e).slice(0, 200)]);
        if (!seen.some((x) => (dice ? x === 'кубики' : x === 'шторка' || x === 'tile.deed' || x === 'ties.focus'))) bad.push(`${id}: ${seen.join(', ') || 'тишина'}`);
        if (errors.length) bad.push(`${id}: ${errors.join('; ')}`);
        await ctx.close();
      }
    }));
    assert.deepEqual(bad, []);
  } finally { await browser.close(); await server.close(); }
});
