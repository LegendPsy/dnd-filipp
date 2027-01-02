// Окно «Действует сейчас» заново (Алексей 2026-12-23: «выглядит плохо, прям плохо»): плитки одного размера, слева за вас,
// справа против; снизу одна панель про выбранную, окно при переключении не меняет высоту; двух кнопок «Боя» здесь нет.
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { startServer } from '../helpers/server.js';
import { launch, watchErrors, waitReady, still, closedItself } from '../helpers/browser.js';
import { PHONES } from '../helpers/phones.js';
import { scanLook } from '../helpers/sweep.js';
import { standRules } from '../../stand/sheet/rules.js';
import { apply } from '../../engine/core/apply.js';
import { DRUID14 } from '../../samples/druid14.js';
import { SORC5 } from '../../samples/sorc5.js';

/** @type {Awaited<ReturnType<typeof startServer>>} */ let server;
/** @type {import('playwright').Browser} */ let browser;
before(async () => { server = await startServer(); browser = await launch(); });
after(async () => { await browser?.close(); await server?.close(); });


/** Герой, на котором всё это действует. @param {any} hero @param {any[]} cmds */
function withActs(hero, cmds) {
  const rules = standRules();
  let h = structuredClone(hero);
  for (const c of cmds) {
    const r = apply(h, c, rules);
    assert.equal(r.no, undefined, `${c.t}: ${r.no?.n}`);
    h = r.hero;
  }
  return h;
}
const MANY = [
  { t: 'cast', spell: 'moonbeam', slot: 2 }, { t: 'eff.add', spell: 'heroism', way: 'm3' }, { t: 'eff.add', gift: 'bardic-inspiration', die: 8 },
  { t: 'eff.add', gift: 'aura-of-protection', num: 3 }, { t: 'eff.add', spell: 'hex', way: 'str' }, { t: 'cond.on', id: 'restrained' }, { t: 'cond.on', id: 'prone' },
  { t: 'exh.set', n: 2 },
];

/** @param {import('playwright').Browser} b @param {any} phone @param {any} hero */
async function open(b, phone, hero) {
  const ctx = await b.newContext(phone.options);
  const page = await ctx.newPage();
  const errors = watchErrors(page);
  await page.addInitScript((h) => { /** @type {any} */ (globalThis).APP_STAND_HERO = h; }, hero);
  await page.goto(server.appUrl + 'stand/sheet/?tab=fight');
  assert.equal(await waitReady(page), '1');
  await page.locator('.ft-now').first().click();
  await page.locator('.drawer .nw').waitFor();
  await page.waitForTimeout(400);
  return { ctx, page, errors };
}

for (const phone of PHONES) {
  test(`«Действует сейчас»: плитки ровные, панель меняется без скачка высоты — ${phone.name}`, async () => {
    const { ctx, page, errors } = await open(browser, phone, withActs(DRUID14, MANY));
    const size = () => page.locator('.drawer').evaluate((d) => Math.round(d.getBoundingClientRect().height));
    const m = await page.evaluate(() => {
      const box = (/** @type {Element} */ x) => x.getBoundingClientRect();
      const tiles = [...document.querySelectorAll('.nw-tile')];
      return {
        n: tiles.length, w: [...new Set(tiles.map((t) => Math.round(box(t).width)))], h: [...new Set(tiles.map((t) => Math.round(box(t).height)))],
        out: tiles.filter((t) => { return [...t.querySelectorAll('.ft-card-nm, .ft-card-h:not(.is-gone)')].some((s) => box(s).top < box(t).top || box(s).bottom > box(t).bottom + 0.5 || box(s).right > box(t).right || s.scrollWidth > s.clientWidth + 1); }).map((t) => t.textContent),
        sides: [...document.querySelectorAll('.nw-side')].map((c) => [...c.querySelectorAll('.part-h')].map((x) => x.textContent)),
      };
    });
    assert.equal(m.n, 8, 'видно всё, что действует, и истощение тоже');
    assert.equal(m.w.length, 1, `ширина плиток одна: ${m.w}`);
    assert.equal(m.h.length, 1, `высота плиток одна: ${m.h}`);
    assert.deepEqual(m.out, [], 'слова не выходят за плитку');
    assert.deepEqual(m.sides, [['Держу', 'Помогает'], ['Мешает']]);
    const h0 = await size();
    for (const key of ['act:o-heroism', 'cond:prone', 'exh', 'act:moonbeam']) {
      await page.locator(`[data-now="${key}"]`).click();
      assert.equal(await page.locator('.nw-tile[aria-pressed="true"]').count(), 1);
      assert.equal(await page.locator('.nw-pane:not(.is-off)').count(), 1);
      assert.equal(await size(), h0, `высота окна та же: ${key}`);
      for (const b of await page.locator('.nw-pane:not(.is-off) .nw-b').all()) assert.ok(((await b.boundingBox())?.height || 0) >= 44, 'кнопка не ниже 44');
    }
    const bad = (await page.evaluate(scanLook)).filter((x) => x.kind === 'overlap');
    assert.deepEqual(bad, [], 'блоки наехали друг на друга');
    // действия — к выбранной: снять ступень, закончить; сняли — окно ушло, остальное осталось на месте
    const again = async () => { await closedItself(page); await still(page); await page.locator('.ft-now').first().click(); await page.locator('.drawer .nw').waitFor(); };
    await page.locator('[data-now="exh"]').click();
    await page.locator('.nw-pane:not(.is-off) .nw-b', { hasText: 'Снять ступень' }).click();
    await again();
    await page.locator('.nw-tile', { hasText: 'Истощение 1' }).waitFor();
    await page.locator('[data-now="act:o-heroism"]').click();
    await page.locator('.nw-pane:not(.is-off) .nw-b', { hasText: 'Закончить' }).click();
    await again();
    assert.equal(await page.locator('.nw-tile').count(), 7);
    assert.deepEqual(errors, []);
    await ctx.close();
  });
}

test('«Действует сейчас»: длинная польза входит в плитку целиком, у призыва видно, кто пришёл', async () => {
  const phone = /** @type {any} */ (PHONES.find((p) => p.file === 'galaxy-s8'));
  const hero = withActs(DRUID14, [{ t: 'cond.on', id: 'prone' }]);
  hero.state.act = ['rage', 'patient-defense', 'holy-nimbus', 'watchers-will'].map((id) => ({ id, src: 'act', left: '1 min' }));
  hero.state.act.push({ id: 'summon-beast', src: 'spell', left: '1 h' });
  const { ctx, page } = await open(browser, phone, hero);
  const out = await page.evaluate(() => [...document.querySelectorAll('.nw-tile')].filter((t) => {
    const b = t.getBoundingClientRect();
    return [...t.querySelectorAll('.ft-card-nm, .ft-card-h:not(.is-gone)')].some((w) => { const a = w.getBoundingClientRect(); return a.top < b.top || a.bottom > b.bottom || w.scrollWidth > w.clientWidth + 1; });
  }).map((t) => t.textContent));
  assert.deepEqual(out, []);
  assert.doesNotMatch(String(await page.locator('.nw-groups').textContent()), /на выбор|концентрация/);
  assert.equal(await page.locator('.nw-tile').count(), 6);
  await ctx.close();
});

test('«Действует сейчас»: одно действующее — сразу панель без плитки; про концентрацию молчит; двух кнопок «Боя» нет', async () => {
  const phone = /** @type {any} */ (PHONES.find((p) => p.file === 'iphone-14'));
  const { ctx, page, errors } = await open(browser, phone, withActs(SORC5, [{ t: 'cast', spell: 'shield', slot: 1 }]));
  assert.equal(await page.locator('.nw-tile').count(), 0);
  const text = await page.locator('.drawer').innerText();
  assert.match(text, /Щит[\s\S]*1 раунд/);
  assert.doesNotMatch(text, /онцентраци|Де\/бафф|Все состояния/);
  await page.locator('.nw-b', { hasText: 'Закончить' }).click();
  await closedItself(page);
  assert.equal(await page.evaluate(() => (/** @type {any} */ (globalThis).APP_SHEET.journal.hero.state.act || []).length), 0);
  assert.deepEqual(errors, []);
  await ctx.close();
});

// Учебная тревога 2027-01-02: «Снять» у состояния могла не снять ничего, и ни одна проверка этого не замечала
test('«Действует сейчас»: испуган двумя, «Снять» убирает ровно тот страх, на котором нажали', async () => {
  const hero = withActs(DRUID14, [{ t: 'cond.on', id: 'frightened', by: 'Дракон' }, { t: 'cond.on', id: 'frightened', by: 'Призрак' }]);
  const { ctx, page, errors } = await open(browser, PHONES[1], hero);
  const left = () => page.evaluate(() => /** @type {any} */ (window).APP_SHEET.journal.hero.state.cond.map((/** @type {any} */ c) => c.by));
  assert.deepEqual(await left(), ['Дракон', 'Призрак']);
  await page.locator('[data-now="cond:frightened:Призрак"]').click();
  await page.locator('.nw-pane:not(.is-off) .nw-b').getByText('Снять', { exact: true }).click();
  await closedItself(page);
  assert.deepEqual(await left(), ['Дракон']);
  assert.deepEqual(errors, []);
  await ctx.close();
});
