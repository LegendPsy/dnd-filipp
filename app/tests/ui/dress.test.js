// «ОФОРМЛЕНИЕ» («Настройки»): игрок собирает вид из частей разных скинов (Алексей 2026-12-27).
//  — выбранное сразу надето на весь лист, а не только на образец, и переживает перезагрузку;
//  — части не мешают друг другу: сменили сердце, щит остался прежним;
//  — нажимаемое не меньше 44, слова целые; назад ведёт туда, откуда пришли.
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { launch, waitReady, watchErrors } from '../helpers/browser.js';
import { startServer } from '../helpers/server.js';
import { PHONES } from '../helpers/phones.js';
import { LOOK_PARTS } from '../../engine/ui/skin.js';

/** @type {Awaited<ReturnType<typeof startServer>>} */ let server;
/** @type {import('playwright').Browser} */ let browser;
before(async () => { [server, browser] = await Promise.all([startServer(), launch()]); });
after(async () => { await browser?.close(); await server?.close(); });

/** @param {any} options */
async function open(options) {
  const ctx = await browser.newContext({ ...options, serviceWorkers: 'block' });
  const page = await ctx.newPage(), errors = watchErrors(page);
  await page.goto(server.appUrl + 'stand/sheet/?tab=char');
  await waitReady(page);
  return { ctx, page, errors };
}
/** @param {import('playwright').Page} page */
async function toDress(page) {
  await page.click('.hero-top .ft-gear');
  await page.click('.lr-door[data-door="dress"]');
  await page.waitForSelector('.dr-opt');
  await page.waitForTimeout(500); // окно доехало
}
/** @param {import('playwright').Page} page @param {string} part @param {string} v */
async function pick(page, part, v) {
  await page.click(`.dr-cat[data-part="${part}"]`);
  await page.click(`.dr-opt[data-v="${v}"]`);
  await page.waitForSelector(`.dr-opt[data-v="${v}"].is-on`);
  await page.waitForFunction(([p, k]) => { const c = document.documentElement.classList; return p === 'all' || k === 'cut' ? k !== 'cut' ? c.contains(`lk-shield-${k}`) : !/lk-shield/.test(c.value) : c.contains(`lk-${p}-${k}`); }, [part, v]);
}
/** Что надето на лист: классы частей. @param {import('playwright').Page} page */
const worn = (page) => page.evaluate(() => [...(document.querySelector('.sheet')?.classList || [])].filter((c) => c.startsWith('lk-')).sort());

test('каждая часть надевается на лист сама по себе и помнится после перезагрузки', async () => {
  const { ctx, page, errors } = await open(PHONES[1].options);
  await toDress(page);
  assert.deepEqual(await worn(page), [], 'сначала «Огранка»');
  /** @type {Record<string, string>} */
  const mix = { shield: 'cleric', heart: 'warlock', tiles: 'druid', sheet: 'wizard', metal: 'barbarian', grain: 'ranger', sign: 'bard', title: 'monk', num: 'rogue', slot: 'paladin', main: 'sorcerer' };
  assert.deepEqual(Object.keys(mix), [...LOOK_PARTS]);
  const need = [];
  for (const [p, v] of Object.entries(mix)) {
    await pick(page, p, v);
    need.push(`lk-${p}-${v}`);
    assert.deepEqual(await worn(page), [...need].sort(), `${p}: остальное не сдвинулось`);
  }
  // настоящий щит в шапке листа и страница под часами, а не только образец
  assert.match(await page.evaluate(() => getComputedStyle(/** @type {Element} */ (document.querySelector('.sheet-pane .vit-ac'))).backgroundImage), /cleric\/img\/shield/);
  assert.ok(await page.evaluate(() => document.documentElement.classList.contains('lk-sheet-wizard')));
  await page.click('.drawer.is-in:not(.is-behind) .drawer-up');
  assert.match(await page.innerText('.lr-door[data-door="dress"]'), /собрано своё/);

  await page.reload();
  await waitReady(page);
  assert.deepEqual(await worn(page), [...need].sort(), 'после перезагрузки тот же вид');
  // готовый вид надевает всё сразу, «Огранка» снимает всё
  await toDress(page);
  await pick(page, 'all', 'bard');
  assert.deepEqual(await worn(page), LOOK_PARTS.map((p) => `lk-${p}-bard`).sort());
  await pick(page, 'all', 'cut');
  assert.deepEqual(await worn(page), []);
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('«Карнавал» надевается только целым комплектом', async () => {
  const { ctx, page, errors } = await open(PHONES[1].options);
  await toDress(page);
  await pick(page, 'all', 'carnival');
  const whole = LOOK_PARTS.map((p) => `lk-${p}-carnival`).sort();
  assert.deepEqual(await worn(page), whole);
  assert.match(await page.innerText('.dr-list .set-say'), /только целым комплектом/);
  for (const p of LOOK_PARTS) {
    await page.click(`.dr-cat[data-part="${p}"]`);
    assert.equal(await page.locator('.dr-opt[data-v="carnival"]').count(), 0, `${p}: по частям его нет`);
    assert.equal(await page.locator('.dr-opt.is-on').count(), 0, `${p}: чужое не отмечено`);
  }
  assert.deepEqual(await worn(page), whole, 'разделы только смотрели: комплект цел');
  // взяли чужую деталь: комплект снялся весь
  await pick(page, 'heart', 'cleric');
  assert.deepEqual(await worn(page), ['lk-heart-cleric']);
  // испорченная запись на устройстве комплект не разрывает
  const mixed = await page.evaluate(async () => { const m = await import(new URL('../../engine/ui/skin.js', location.href).href); return m.cleanLook({ shield: 'carnival', heart: 'bard' }); });
  assert.equal(mixed.shield, 'cut');
  assert.equal(mixed.heart, 'bard');
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('нажимали быстро: надет последний, выбранное в разных разделах не теряется', async () => {
  const { ctx, page, errors } = await open(PHONES[1].options);
  await toDress(page);
  await page.evaluate(() => { for (const v of ['bard', 'monk', 'druid']) /** @type {HTMLElement} */ (document.querySelector(`.dr-opt[data-v="${v}"]`)).click(); });
  await page.waitForSelector('.dr-opt[data-v="druid"].is-on');
  await page.waitForTimeout(600);
  assert.deepEqual(await worn(page), LOOK_PARTS.map((p) => `lk-${p}-druid`).sort());
  assert.equal(await page.locator('.dr-opt.is-on').count(), 1);
  // щит и сразу сердце, не дожидаясь щита
  await page.evaluate(() => {
    const tap = (/** @type {string} */ s) => /** @type {HTMLElement} */ (document.querySelector(s)).click();
    tap('.dr-cat[data-part="shield"]'); tap('.dr-opt[data-v="wizard"]'); tap('.dr-cat[data-part="heart"]'); tap('.dr-opt[data-v="cleric"]');
  });
  await page.waitForTimeout(600);
  const now = await worn(page);
  assert.ok(now.includes('lk-shield-wizard') && now.includes('lk-heart-cleric') && now.includes('lk-sheet-druid'), now.join(' '));
  assert.deepEqual(errors, []);
  await ctx.close();
});

for (const ph of PHONES) {
  test(`разделы и варианты помещаются: ${ph.name}`, async () => {
    const { ctx, page, errors } = await open(ph.options);
    await toDress(page);
    const parts = /** @type {string[]} */ (await page.locator('.dr-cat').evaluateAll((l) => l.map((b) => /** @type {HTMLElement} */ (b).dataset.part)));
    for (const p of [...parts, 'wide']) {
      // последний круг — с очень широким шрифтом телефона
      if (p === 'wide') {
        await page.addStyleTag({ content: '.skin-cut { --f-text: Verdana, "DejaVu Sans", sans-serif !important; }' });
        await page.evaluate(() => { dispatchEvent(new Event('resize')); });
        await page.click('.dr-cat[data-part="shield"]');
      } else await page.click(`.dr-cat[data-part="${p}"]`);
      // подписи подогнаны под место (parts.js fitLabels): на медленной машине это случается через кадр после нажатия
      await page.waitForSelector('.dr-grid[data-fit="1"]');
      const bad = await page.evaluate(() => {
        /** @type {string[]} */ const out = [];
        const win = /** @type {Element} */ (document.querySelector('.dr-body')).getBoundingClientRect();
        for (const b of document.querySelectorAll('.dr-cat, .dr-opt')) {
          const r = b.getBoundingClientRect(), t = /** @type {HTMLElement} */ (b.querySelector('.dr-cat-n, .dr-opt-n')), say = t.textContent || '';
          if (r.height < 44 || r.width < 44) out.push(`${say}: ${Math.round(r.width)}×${Math.round(r.height)}`);
          if (r.left < win.left - 1 || r.right > win.right + 1) out.push(`${say}: вышла за окно`);
          if (t.getBoundingClientRect().width > r.width || b.scrollWidth > b.clientWidth + 1) out.push(`${say}: слово не вошло`);
          if (parseFloat(getComputedStyle(t).fontSize) < 11) out.push(`${say}: мелко`);
          // «Изобретатель» не рвётся на две строки
          const line = document.createRange();
          for (const m of say.matchAll(/\S+/g)) {
            line.setStart(/** @type {Node} */ (t.firstChild), m.index || 0);
            line.setEnd(/** @type {Node} */ (t.firstChild), (m.index || 0) + m[0].length);
            if (line.getClientRects().length > 1) out.push(`${m[0]}: слово порвано`);
          }
        }
        const list = /** @type {Element} */ (document.querySelector('.dr-list'));
        if (list.clientHeight < 130) out.push(`вариантов видно на ${list.clientHeight} точек`);
        return out;
      });
      assert.deepEqual(bad, [], p);
    }
    assert.deepEqual(errors, []);
    await ctx.close();
  });
}

test('без интернета: чего нет на телефоне, то бледное, вид не ломается; интернет вернулся — надевается', async () => {
  const { ctx, page } = await open(PHONES[0].options);
  // на телефоне есть всё, кроме волшебника
  await ctx.route(/skins\/wizard\//, (r) => r.abort());
  await toDress(page);
  await page.waitForSelector('.dr-opt[data-v="wizard"].is-away');
  assert.equal(await page.locator('.dr-opt.is-away').count(), 1);
  await pick(page, 'shield', 'cleric');
  await page.click('.dr-opt[data-v="wizard"]');
  await page.waitForSelector('.dr-opt[data-v="cleric"].is-on');
  assert.deepEqual(await worn(page), ['lk-shield-cleric'], 'остался прежний щит');
  assert.match(await page.innerText('.dr-away'), /Включите интернет/);
  assert.ok(await page.evaluate(() => { const r = /** @type {Element} */ (document.querySelector('.dr-away')).getBoundingClientRect(), l = /** @type {Element} */ (document.querySelector('.dr-list')).getBoundingClientRect(); return r.top >= l.top && r.bottom <= l.bottom; }), 'подсказка на виду');
  await ctx.unroute(/skins\/wizard\//);
  await page.click('.dr-opt[data-v="wizard"]');
  await page.waitForFunction(() => document.documentElement.classList.contains('lk-shield-wizard'));
  await page.waitForFunction(() => !document.querySelector('.is-away, .dr-away'));
  await ctx.close();
});
