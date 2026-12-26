// ВОЛНА ДИКОЙ МАГИИ, вторая половина таблицы (заход 1, порция 3.4): у каждой строки свой рисунок того, что случилось с героем.
//  — строка играет, отменяется, прерывается и не оставляет следов, хоть с портретом, хоть с буквой;
//  — на компьютере то же, и новая строка «Действует сейчас» ждёт в своём столбце;
//  — особые случаи: ячейка вернулась или все были целы, источник полон или пуст, некротическая волна по числу существ.
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { startServer } from '../helpers/server.js';
import { launch, still } from '../helpers/browser.js';
import { face, fresh, openAt, play, playAll } from '../helpers/live.js';
import { testPart } from '../helpers/live-part.js';
import { SORC5 } from '../../samples/sorc5.js';
import { standRules } from '../../stand/sheet/rules.js';
import * as scenes from '../../engine/ui/live/parts/surge-b.js';

/** @typedef {import('../helpers/live.js').Play} Play */
const PIC = 'data:image/svg+xml,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="80" height="80"><rect width="80" height="80" fill="#a63"/></svg>');
/** Чародей, у которого уже выпала эта строка. @param {number} n @param {boolean} [pic] @param {any} [state] */
const wild = (n, pic, state) => () => { const h = /** @type {any} */ (structuredClone(SORC5)); if (pic) h.who.portrait = PIC; h.state.surge = { table: 'wild-surge', rolls: [n] }; h.state.hp.cur = 12; Object.assign(h.state, state); return h; };
const pick = (/** @type {number} */ n) => ({ t: 'surge.pick', roll: n, ...(n === 83 ? { opts: { n: 3 } } : {}) });
const lines = Object.keys(scenes.ROWS).map((id) => Number(id.split('-')[1]));

testPart({ name: 'волна, вторая половина', scenes });

/** @type {Awaited<ReturnType<typeof startServer>>} */ let server;
/** @type {import('playwright').Browser} */ let browser;
before(async () => { server = await startServer(); browser = await launch(); });
after(async () => { await browser?.close(); await server?.close(); });

test('волна: рисунок есть у каждой строки второй половины, кроме заклинаний', () => {
  const rows = /** @type {any} */ (standRules().tables.get('wild-surge')).t.rows;
  // заклинания рисует само заклинание: 63, 77, 85, 87
  assert.deepEqual(lines, rows.map((/** @type {any} */ r) => r.lo).filter((/** @type {number} */ n) => n > 50 && ![63, 77, 85, 87].includes(n)));
});
for (const i of [0, 1, 2, 3]) test(`волна: строки играют, прерываются и не оставляют следов (${i + 1} из 4)`, () => playAll(browser, server, lines.filter((_, k) => k % 4 === i).map((n, k) => /** @type {Play} */ (['surge.row', wild(n, k % 2 === 0), 'fight', [], [pick(n)]]))));
test('волна: ячейка вернулась, источник был пуст, лишнее действие в бою', () => playAll(browser, server, /** @type {Play[]} */ ([
  ['surge.row', wild(59, true, { slots: { used: { 1: 2, 2: 1 } } }), 'fight', [], [pick(59)]],
  ['surge.row', wild(99, false, { res: { 'sorcery-points': 5 } }), 'fight', [], [pick(99)]],
  ['surge.row', wild(81, true), 'fight', [{ t: 'fight.start' }, { t: 'turn.start' }], [pick(81)]],
])));

// семь самых разных по месту на экране: щит вокруг героя, лапа из-за края, свет по листу, бабочки, сердце, стрелы, струны
test('волна на компьютере: строки играют и не оставляют следов', async () => {
  for (const n of [51, 67, 75, 79, 83, 95, 97]) {
    const { ctx, page, errors } = await openAt(browser, server, wild(n, n % 4 === 1)(), 'fight', { viewport: { width: 1366, height: 800 }, hasTouch: false, isMobile: false });
    assert.equal(await play(page, [pick(n)]), 'surge.row', `${n}`);
    if (n === 97) assert.equal(await page.locator('.nw-pane', { hasText: 'Неземная музыка' }).evaluate((x) => getComputedStyle(x).visibility), 'hidden');
    await still(page);
    const end = await face(page);
    assert.equal(end.left, 0, `${n}`);
    assert.deepEqual(end, await fresh(page), `${n}`);
    assert.deepEqual(errors, [], `${n}`);
    await ctx.close();
  }
});
