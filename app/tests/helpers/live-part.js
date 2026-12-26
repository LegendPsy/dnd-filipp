// Проверка одной части эффектов: у каждой части свой файл tests/ui/live-part-имя.test.js с таблицей «дело → герой → команда».
// Образец: live-part-first.test.js. Как части устроены: engine/ui/live/parts/index.js.
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { startServer } from './server.js';
import { launch } from './browser.js';
import { openAt, playAll } from './live.js';
import { WIZ20 } from '../../samples/wiz20.js';
import { rules2014 } from '../../rules/2014/index.js';
import { makeRules } from '../../engine/format/check.js';

/** На себя. */
export const me = { opts: { self: true } };
/** Герой, у которого всё это подготовлено. @param {any} hero @param {string} cls @param {string[]} ids */
export const ready = (hero, cls, ids) => () => { const h = structuredClone(hero); h.state.prep = { ...h.state.prep, [cls]: [...new Set([...ids, ...(h.state.prep?.[cls] || [])])] }; return h; };
/** Герой, у которого всё это выучено. @param {() => any} who @param {number} n уровень, где выбирают @param {string} key @param {string[]} ids */
export const knows = (who, n, key, ids) => () => { const h = structuredClone(who()); h.build.lv[n].picks = { ...h.build.lv[n].picks, [key]: ids }; return h; };

/** Заклинание → герой, круг ячейки (0 — заговор), на кого. @typedef {[string, () => any, number, any?]} Cast */
/** Концентрация из таблицы заклинаний: на листе играет вместе с кольцами. @param {Cast[]} casts @returns {import('./live.js').Play[]} */
export const holdPlays = (casts) => casts.map(([id, who, slot, more]) => ['ties.focus', who, 'fight', [], [{ t: 'cast', spell: id, ...(slot ? { slot } : {}), ...more }]]);

/**
 * Худший контраст белых слов на каждом материале, пока он живёт. @param {import('playwright').Page} page @param {string[]} ids
 * @returns {Promise<Record<string, number>>}
 */
export const contrast = (page, ids) => page.evaluate(async (list) => {
  const { pane } = await import(new URL('../../engine/ui/live/glass.js', location.href).href);
  const lin = (/** @type {number} */ v) => { v /= 255; return v <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4; };
  const box = document.createElement('div');
  box.style.cssText = 'position:fixed;inset:0 0 auto 0;z-index:99;display:grid;grid-template-columns:1fr 1fr';
  for (const id of list) { const c = document.createElement('div'); c.className = 'ft-card is-lv'; c.style.cssText = 'position:relative;height:51px;width:180px'; box.append(c); pane(c, id); }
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
  box.remove();
  return worst;
}, ids);
/** Слова читаются на этих материалах. @param {import('playwright').Browser} browser @param {{appUrl: string}} server @param {string[]} ids */
export async function readable(browser, server, ids) {
  const { ctx, page, errors } = await openAt(browser, server, WIZ20, 'fight');
  // десятками: больше на экран телефона не помещается
  for (let i = 0; i < ids.length; i += 10) {
    const part = ids.slice(i, i + 10), got = await contrast(page, part);
    assert.deepEqual(Object.keys(got).sort(), part.slice().sort());
    for (const [id, k] of Object.entries(got)) assert.ok(k >= 4.5, `${id}: контраст слов ${k.toFixed(1)}, нужно 4,5`);
  }
  assert.deepEqual(errors, []);
  await ctx.close();
}

/**
 * Все проверки части: каждая её сцена есть в таблице, играет, прерывается, отменяется и не оставляет следов; слова читаются на её материалах.
 * @param {{name: string, scenes?: import('../../engine/ui/live/parts/index.js').ScenePart, mats?: import('../../engine/ui/live/parts/mats.js').MatPart, casts?: Cast[], uses?: [string, import('./live.js').Play][], jobs?: number}} o
 *   casts — заклинания с концентрацией (HOLDS); uses — дела без броска (WAYS): имя и как его сыграть; jobs — на сколько проверок делить
 */
export function testPart({ name, scenes = {}, mats, casts = [], uses = [], jobs = 4 }) {
  /** @type {Awaited<ReturnType<typeof startServer>>} */ let server;
  /** @type {import('playwright').Browser} */ let browser;
  before(async () => { server = await startServer(); browser = await launch(); });
  after(async () => { await browser?.close(); await server?.close(); });

  test(`${name}: каждая сцена стоит в таблице проверок`, () => {
    const rules = makeRules(rules2014());
    assert.deepEqual(Object.keys(scenes.HOLDS || {}).sort(), casts.map((x) => x[0]).sort());
    for (const [id] of casts) assert.ok(rules.spells.get(id)?.conc, `${id}: без концентрации, ему место в WAYS`);
    assert.deepEqual(Object.keys(scenes.WAYS || {}).sort(), uses.map((x) => x[0]).sort());
  });
  const plays = [...holdPlays(casts), ...uses.map((x) => x[1])], n = Math.min(jobs, plays.length);
  for (let i = 0; i < n; i++) test(`${name}: сцена играет, прерывается и не оставляет следов (${i + 1} из ${n})`, () => playAll(browser, server, plays.filter((_, k) => k % n === i)));
  if (mats) test(`${name}: слова читаются на каждом материале`, () => readable(browser, server, Object.keys(mats.MATS)));
}
