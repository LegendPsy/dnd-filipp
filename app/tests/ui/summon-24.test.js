// «Призванные» за столом правил 2024 года: лист каждого существа, у которого там другая запись (вторые версии `-v2`, новички,
// духи заклинаний «Призыв…»), на узком телефоне цел: тексты у них свои и другой длины.
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { startServer } from '../helpers/server.js';
import { launch, watchErrors, waitReady } from '../helpers/browser.js';
import { PHONES } from '../helpers/phones.js';
import { beingSheets } from '../helpers/being-sheets.js';
import { makeTables } from '../../rules/table.js';
import { DRUID } from '../../stand/sheet/druid.js';

/** @type {Awaited<ReturnType<typeof startServer>>} */ let server;
/** @type {import('playwright').Browser} */ let browser;
before(async () => { server = await startServer(); browser = await launch(); });
after(async () => { await browser?.close(); await server?.close(); });

const T = makeTables();
const R14 = T.of({}), R24 = T.of({ edition: '2024' });
/** Существа, чей лист за столом 2024 года не тот, что за столом 2014. */
const fresh = [...R24.creatures.values()].filter((c) => JSON.stringify(c) !== JSON.stringify(R14.creatures.get(c.id)) || c.alt).map((c) => c.id);

/** Друид за столом 2024, рядом с которым эти существа. @param {string[]} ids @returns {any} */
const withThem = (ids) => {
  /** @type {any} */ const h = structuredClone(DRUID);
  h.edition = '2024';
  h.state.sum = ids.map((id, i) => ({ uid: `t${i + 1}`, id, via: 'conjure-animals', slot: 5, cls: 'druid', hp: { cur: 7 }, turn: 'own-init', order: 'none' }));
  delete h.state.conc;
  return h;
};

test('лист каждого существа 2024 года на узком телефоне: цел, читается, под палец', async () => {
  assert.ok(fresh.length > 200, `существ 2024 года: ${fresh.length}`);
  const { bad, seen } = await beingSheets(fresh, async (part, go) => {
    const context = await browser.newContext(PHONES[0].options);
    await context.addInitScript((h) => { /** @type {any} */ (globalThis).APP_STAND_HERO = h; }, withThem(part));
    const page = await context.newPage();
    const errors = watchErrors(page);
    await page.goto(`${server.appUrl}stand/sheet/?tab=summon`);
    await waitReady(page);
    await page.waitForSelector('.fight.summon');
    try { await go(page); assert.deepEqual(errors, []); } finally { await context.close(); }
  });
  assert.equal(seen, fresh.length);
  assert.deepEqual([...new Set(bad)].slice(0, 60), [], `нарушений: ${bad.length}`);
});
