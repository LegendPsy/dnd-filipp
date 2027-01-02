// Рисунок скина на пустом месте (engine/ui/scene.js). Алексей 2027-01-02: «Когда внизу ничего нет, красиво выглядит рисунок фоновый,
// а вот когда есть элементы интерфейса, то это очень сильно мешает и создаёт грязь».
//  — под плитками, словами и знаками рисунка нет ни на одной вкладке, на телефоне, планшете и компьютере;
//  — где пусто, он есть и в полную силу; бледной тени не бывает;
//  — место занялось или освободилось без перерисовки листа: рисунок ушёл или вернулся сам.
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { startServer } from '../helpers/server.js';
import { launch, waitReady } from '../helpers/browser.js';

const DIR = new URL('../../skins/', import.meta.url);
/** Скины, у которых есть такой рисунок. */
const SKINS = readdirSync(DIR, { withFileTypes: true }).filter((d) => d.isDirectory()).map((d) => d.name)
  .filter((s) => { try { return /^\s*--scene:\s*url/m.test(readFileSync(new URL(`${s}/skin.css`, DIR), 'utf8')); } catch { return false; } });
const TABS = ['char', 'talk', 'fight', 'bag', 'gear', 'party'];

/** @type {Awaited<ReturnType<typeof startServer>>} */ let server;
/** @type {import('playwright').Browser} */ let browser;
before(async () => { server = await startServer(); browser = await launch(); });
after(async () => { await browser?.close(); await server?.close(); });

/** Слои рисунка и всё, что лежит на них, кроме нижнего ряда листа. @param {import('playwright').Page} page */
const look = (page) => page.evaluate(() => {
  const foot = '.foot-row, .p2-now, .rl-nav', panes = [...document.querySelectorAll('.sheet > .sheet-pane')].filter((p) => p.getClientRects().length);
  return [...document.querySelectorAll('.sheet > .scene')].map((l) => {
    const s = l.getBoundingClientRect(), on = Number(/** @type {HTMLElement} */ (l).style.opacity);
    /** @type {string[]} */ const over = [];
    for (const p of panes) for (const n of p.querySelectorAll('button, .ft-field, .ft-cls, .tile, .card, .fld, p, b, h3, img')) {
      const r = n.getBoundingClientRect(), clip = n.closest('.melt')?.getBoundingClientRect() || p.getBoundingClientRect();
      if (!r.width || n.closest(foot) || Math.min(r.bottom, clip.bottom) - Math.max(r.top, clip.top) < 1) continue;
      if (Math.min(r.bottom, clip.bottom) > s.top + 1 && r.left < s.right && r.right > s.left) over.push(`${n.className || n.tagName}: ${n.textContent?.trim().slice(0, 24)}`);
    }
    return { on, h: s.height, room: parseFloat(/** @type {HTMLElement} */ (l).style.getPropertyValue('--room')) || 0, over: on ? over : [] };
  });
});

/** Телефон высокий: у пробного героя внизу «Персонажа» пусто. @param {string} skin @param {string} tab @param {{width: number, height: number}} [viewport] */
async function open(skin, tab, viewport = { width: 430, height: 1020 }) {
  const page = await browser.newPage({ viewport, hasTouch: true, reducedMotion: 'reduce' });
  await page.goto(`${server.appUrl}stand/sheet/?tab=${tab}&skin=${skin}`);
  await waitReady(page);
  await page.waitForTimeout(500);
  return page;
}

test('рисунок на пустом месте есть хотя бы у трёх скинов', () => assert.ok(SKINS.length >= 3, SKINS.join()));

for (const skin of SKINS) {
  test(`${skin}: под плитками рисунка нет, на пустом месте он в полную силу`, async () => {
    /** @type {string[]} */ const bad = [];
    let shown = 0;
    for (const tab of TABS) {
      const page = await open(skin, tab);
      for (const l of await look(page)) {
        if (l.over.length) bad.push(`${tab}: рисунок под «${l.over[0]}»`);
        if (l.on === 1) shown++;
      }
      if (tab === 'char') assert.ok((await look(page)).some((l) => l.on === 1), '«Персонаж»: внизу пусто, а рисунка нет');
      await page.close();
    }
    assert.deepEqual(bad, []);
    assert.ok(shown >= 2, `рисунок виден на ${shown} вкладках`);
  });
}

test('планшет, компьютер и маленький телефон: рисунок только на пустом месте', async () => {
  /** @type {string[]} */ const bad = [];
  for (const [width, height] of [[390, 844], [820, 1180], [1280, 800], [360, 640]]) for (const tab of ['char', 'fight']) {
    const page = await open(SKINS[0], tab, { width, height });
    for (const l of await look(page)) if (l.over.length) bad.push(`${width}×${height}, ${tab}: рисунок под «${l.over[0]}»`);
    await page.close();
  }
  assert.deepEqual(bad, []);
});

test('место занялось и освободилось: рисунок уходит и возвращается сам', async () => {
  const page = await open(SKINS[0], 'char'), on = async () => (await look(page)).map((l) => l.on).join();
  assert.equal(await on(), '1');
  await page.evaluate(() => { const b = document.createElement('button'); b.id = 'extra'; b.textContent = 'плитка'; b.style.cssText = 'flex: none; height: 220px'; document.querySelector('.p2-top')?.append(b); });
  await page.waitForTimeout(300);
  assert.equal(await on(), '0');
  await page.evaluate(() => document.getElementById('extra')?.remove());
  await page.waitForTimeout(300);
  assert.equal(await on(), '1');
  await page.close();
});
