// Места окон на экране (Алексей 2026-12-20: «у каждого окна, шторки, вкладки закреплённые места: здесь появляется вот
// это, здесь вот это»). Деталь «место» — engine/ui/place.js, что в месте стоит — engine/core/places.js.
// 1. По коду: окно, которое ставит общую плитку (tile.js), кладёт её в место (data-place). Окна, которые ещё ставят
//    плитки без места, записаны в ДОЛГ. Новое окно без места — проверка падает; перевели окно — уберите его из ДОЛГА.
// 2. На экране «Боя» у героев всех классов и у героев стенда: каждая плитка лежит в месте; места стоят в одном и том же
//    порядке сверху вниз; места не наезжают друг на друга; место показывает столько плиток, сколько сказало ядро
//    (или меньше — сколько влезло), и в том же порядке.
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { startServer } from '../helpers/server.js';
import { launch, watchErrors, waitReady } from '../helpers/browser.js';
import { PHONES } from '../helpers/phones.js';
import { walk } from '../rules/helpers.js';
import { rules2014 } from '../../rules/2014/index.js';
import { standRules } from '../../stand/sheet/rules.js';
import { derive } from '../../engine/core/derive.js';
import { fightPlaces, summonPlaces, FIGHT_PLACES, SUM_PLACES } from '../../engine/core/places.js';

const UI = fileURLToPath(new URL('../../engine/ui/', import.meta.url));

/**
 * ДОЛГ: окна, которые ставят общую плитку, но ещё не в место. Только сокращать.
 */
const DEBT = /** @type {string[]} */ ([]);

/** @param {string} dir @param {string} [pre] @returns {string[]} */
const files = (dir, pre = '') => readdirSync(dir, { withFileTypes: true }).flatMap((d) =>
  d.isDirectory() ? files(join(dir, d.name), pre + d.name + '/') : d.name.endsWith('.js') ? [pre + d.name] : []);

test('окно с общей плиткой кладёт её в место; долг окон не растёт', () => {
  const found = [];
  for (const f of files(UI)) {
    if (f === 'tile.js' || f === 'place.js') continue;
    const src = readFileSync(join(UI, f), 'utf8');
    const takes = /import \{[^}]*\btile(El)?\b[^}]*\} from '(\.\.?\/)+tile\.js'/.test(src);
    if (takes && !/dataset\.place\b|\bfillPlace\b|\bfitPlaces\b|\bmarkPlace\b|\bpickList\(|\btray\(/.test(src)) found.push(f);
  }
  assert.deepEqual(found.sort(), [...DEBT].sort(), 'плитки без места: дайте окну места (engine/ui/place.js); перевели окно — уберите его из ДОЛГА');
});

/** @type {Awaited<ReturnType<typeof startServer>>} */ let server;
/** @type {import('playwright').Browser} */ let browser;
before(async () => { server = await startServer(); browser = await launch(); });
after(async () => { await browser?.close(); await server?.close(); });

const bundle = rules2014();
// страница стенда считает героя по своим правилам (настоящие плюс образец) — проверка считает по тем же
const rules = standRules();

/** Герои: у каждого класса 5 и 20 уровень (подклассы по очереди). */
function heroes() {
  /** @type {{tag: string, hero: any}[]} */
  const out = [];
  for (const cls of bundle.classes) {
    const subs = bundle.subclasses.filter((/** @type {any} */ s) => s.cls === cls.id);
    [5, 20].forEach((lvl, i) => {
      const sub = subs[(i + 1) % subs.length];
      walk(sub.id, bundle, (l, hero) => { if (l === lvl) out.push({ tag: `${cls.n} (${sub.n}) ${lvl} ур.`, hero: { ...structuredClone(hero), who: { name: 'Герой' } } }); }, cls.id);
    });
  }
  return out;
}

/** Места «Боя» на экране: имя, рамка, плитки по порядку; и плитки вне мест. @param {import('playwright').Page} page */
const seen = (page) => page.evaluate(() => {
  const key = (/** @type {HTMLElement} */ t) => (t.dataset.tile === 'atk' ? 'atk:' : t.dataset.tile === 'basic' ? 'basic:' : t.dataset.tile + ':') + t.dataset[t.dataset.tile || ''];
  const fight = /** @type {HTMLElement} */ (document.querySelector('.fight'));
  const places = [...fight.querySelectorAll('[data-place]')].map((p) => {
    const e = /** @type {HTMLElement} */ (p);
    const r = e.getBoundingClientRect();
    return { id: e.dataset.place || '', top: r.top, bottom: r.bottom, left: r.left, right: r.right, tiles: [...e.querySelectorAll('[data-tile]')].map((t) => key(/** @type {HTMLElement} */ (t))) };
  });
  const stray = [...fight.querySelectorAll('[data-tile]')].filter((t) => !t.closest('[data-place]')).map((t) => t.textContent || '');
  return { places, stray };
});

test('«Бой»: плитки лежат в местах, места стоят одинаково у всех героев', async () => {
  const list = heroes();
  assert.ok(list.length >= 26);
  for (const ph of [PHONES[0], PHONES[PHONES.length - 1]]) {
    for (const { tag, hero } of list) {
      const ctx = await browser.newContext(ph.options);
      await ctx.addInitScript((h) => { /** @type {any} */ (globalThis).APP_STAND_HERO = h; }, hero);
      const page = await ctx.newPage();
      const errors = watchErrors(page);
      await page.goto(server.appUrl + 'stand/sheet/?tab=fight');
      await waitReady(page);
      await page.locator('.ft-fields[data-fit="1"]').waitFor();
      const at = `${tag}, ${ph.name}`;
      const s = await seen(page);
      assert.deepEqual(s.stray, [], `${at}: плитка вне места`);
      // места стоят в закреплённом порядке сверху вниз (бонусное и реакция могут делить строку)
      const ids = s.places.map((p) => p.id);
      assert.deepEqual(ids, FIGHT_PLACES.filter((id) => ids.includes(id)), `${at}: порядок мест`);
      for (const id of ['fight.action', 'fight.bonus', 'fight.reaction']) assert.ok(ids.includes(id), `${at}: место ${id} есть всегда`);
      for (let i = 1; i < s.places.length; i++) {
        const a = s.places[i - 1], b = s.places[i];
        const beside = a.right <= b.left + 0.5 || b.right <= a.left + 0.5;
        assert.ok(beside || a.bottom <= b.top + 0.5, `${at}: место ${b.id} наехало на ${a.id}`);
      }
      // в месте стоит начало списка ядра, в том же порядке
      const P = fightPlaces(hero, derive(hero, rules), rules);
      const want = /** @type {Record<string, string[]>} */ ({ 'fight.action': P.action.items.map((r) => r.key), 'fight.bonus': P.bonus.items.map((r) => r.key), 'fight.reaction': P.reaction.items.map((r) => r.key), 'fight.elements': P.elements.items.map((r) => r.key), 'fight.class': P.cls.items.map((r) => (r.act ? `act:${r.act.one?.id || r.act.id}` : r.key)) }); // у умения с двумя ценами хода ключ общий, на плитке то, чем сейчас можно; у общей плитки запаса ключ — сам запас
      for (const p of s.places) {
        assert.deepEqual(p.tiles, want[p.id].slice(0, p.tiles.length), `${at}: место ${p.id} заполнено не по списку ядра`);
        if (want[p.id].length) assert.ok(p.tiles.length >= 1, `${at}: в месте ${p.id} есть что показать, а плиток нет`);
      }
      assert.deepEqual(errors, [], at);
      await ctx.close();
    }
  }
});

test('«Призванные»: плитки дел существа и плитки призыва лежат в своих местах', async () => {
  for (const ph of [PHONES[0], PHONES[PHONES.length - 1]]) {
    const ctx = await browser.newContext(ph.options);
    const page = await ctx.newPage();
    const errors = watchErrors(page);
    await page.goto(server.appUrl + 'stand/sheet/?hero=druid&tab=summon');
    // окно «Призвать» открыто поверх листа: видны оба места раздела
    await waitReady(page);
    await page.locator('.sm2-call').click();
    await page.locator('.drawer-layer.is-open [data-place^="sum.call"] .ft-card').first().waitFor();
    await page.waitForTimeout(300);
    const s = await page.evaluate(() => {
      const boxes = [/** @type {HTMLElement} */ (document.querySelector('.sheet-pane')), /** @type {HTMLElement} */ (document.querySelector('.drawer-layer.is-open'))];
      const all = (/** @type {string} */ sel) => boxes.flatMap((b) => [...b.querySelectorAll(sel)]);
      const places = all('[data-place]').map((p) => {
        const e = /** @type {HTMLElement} */ (p);
        const r = e.getBoundingClientRect();
        return { id: e.dataset.place || '', top: r.top, bottom: r.bottom, tiles: [...e.querySelectorAll('[data-tile]')].map((t) => `${t.getAttribute('data-tile')}:${t.getAttribute('data-' + t.getAttribute('data-tile'))}`) };
      });
      return { places, stray: all('[data-tile]').filter((t) => !t.closest('[data-place]')).length };
    });
    assert.equal(s.stray, 0, `${ph.name}: плитка вне места`);
    // окно «Призвать» делит своё место на умения и заклинания
    const ids = [...new Set(s.places.map((p) => p.id.replace(/^sum\.call\..*/, 'sum.call')))];
    assert.deepEqual(ids, SUM_PLACES.filter((id) => ids.includes(id)), `${ph.name}: порядок мест`);
    assert.ok(ids.includes('sum.action') && ids.includes('sum.call'), `${ph.name}: места: ${ids}`);
    assert.ok(s.places[s.places.length - 1].tiles.length >= 1, `${ph.name}: призывы не показаны`);
    assert.deepEqual(errors, [], ph.name);
    await ctx.close();
  }
  const hero = heroes().find((h) => h.tag.startsWith('Друид'))?.hero;
  assert.ok(hero);
  const P = summonPlaces(derive(hero, rules), rules);
  assert.ok(Array.isArray(P.call.items));
});
