// «ОФОРМЛЕНИЕ» («Настройки»): игрок выбирает цельный вид (Алексей 2027-01-01).
//  — выбранное сразу надето на весь лист, а не только на образец, и переживает перезагрузку;
//  — вид всегда один целиком: сменили, и от прежнего ничего не осталось;
//  — нажимаемое не меньше 44, слова целые; назад ведёт туда, откуда пришли.
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { launch, waitReady, watchErrors } from '../helpers/browser.js';
import { startServer } from '../helpers/server.js';
import { PHONES } from '../helpers/phones.js';
import { CLASS_SKINS } from '../../engine/ui/skin.js';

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
/** @param {import('playwright').Page} page @param {string} v */
async function pick(page, v) {
  await page.click(`.dr-opt[data-v="${v}"]`);
  await page.waitForSelector(`.dr-opt[data-v="${v}"].is-on`);
  await page.waitForFunction((k) => { const c = document.documentElement.classList; return k === 'cut' ? !/\blk-/.test(c.value) : c.contains(`lk-${k}`); }, v);
}
/** Что надето на лист. @param {import('playwright').Page} page */
const worn = (page) => page.evaluate(() => [...(document.querySelector('.sheet')?.classList || [])].filter((c) => c.startsWith('lk-')));

test('вид надевается на весь лист целиком и помнится после перезагрузки', async () => {
  const { ctx, page, errors } = await open(PHONES[1].options);
  await toDress(page);
  assert.deepEqual(await worn(page), [], 'сначала «Огранка»');
  assert.deepEqual(await page.locator('.dr-opt').evaluateAll((l) => l.map((b) => /** @type {HTMLElement} */ (b).dataset.v)), ['cut', ...CLASS_SKINS]);
  for (const v of ['bard', 'carnival', 'sorcerer']) {
    await pick(page, v);
    assert.deepEqual(await worn(page), [`lk-${v}`], 'от прежнего ничего не осталось');
  }
  // настоящий щит в шапке листа и страница под часами, а не только образец
  assert.match(await page.evaluate(() => getComputedStyle(/** @type {Element} */ (document.querySelector('.sheet-pane .vit-ac'))).backgroundImage), /sorcerer\/img\/shield/);
  assert.ok(await page.evaluate(() => document.documentElement.classList.contains('lk-sorcerer')));
  await page.click('.drawer.is-in:not(.is-behind) .drawer-up');
  assert.match(await page.innerText('.lr-door[data-door="dress"]'), /Чародей/);

  await page.reload();
  await waitReady(page);
  assert.deepEqual(await worn(page), ['lk-sorcerer'], 'после перезагрузки тот же вид');
  await toDress(page);
  await pick(page, 'cut');
  assert.deepEqual(await worn(page), []);
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('нажимали быстро: надет последний', async () => {
  const { ctx, page, errors } = await open(PHONES[1].options);
  await toDress(page);
  await page.evaluate(() => { for (const v of ['bard', 'monk', 'druid']) /** @type {HTMLElement} */ (document.querySelector(`.dr-opt[data-v="${v}"]`)).click(); });
  await page.waitForSelector('.dr-opt[data-v="druid"].is-on');
  await page.waitForFunction(() => document.documentElement.classList.contains('lk-druid'), null, { timeout: 8000 }); // вид ждёт свои картинки до трёх секунд
  await page.waitForTimeout(600); // опоздавшие «бард» и «монах» не должны надеться поверх
  assert.deepEqual(await worn(page), ['lk-druid']);
  assert.equal(await page.locator('.dr-opt.is-on').count(), 1);
  assert.deepEqual(errors, []);
  await ctx.close();
});

for (const ph of PHONES) {
  test(`варианты помещаются: ${ph.name}`, async () => {
    const { ctx, page, errors } = await open(ph.options);
    await toDress(page);
    for (const p of ['usual', 'wide']) {
      // последний круг — с очень широким шрифтом телефона
      if (p === 'wide') {
        await page.addStyleTag({ content: '.skin-cut { --f-text: Verdana, "DejaVu Sans", sans-serif !important; }' });
        await page.evaluate(() => { dispatchEvent(new Event('resize')); });
      }
      // подписи подогнаны под место (parts.js fitLabels): на медленной машине это случается через кадр после нажатия
      await page.waitForSelector('.dr-grid[data-fit="1"]');
      const bad = await page.evaluate(() => {
        /** @type {string[]} */ const out = [];
        const win = /** @type {Element} */ (document.querySelector('.dr-body')).getBoundingClientRect();
        for (const b of document.querySelectorAll('.dr-opt')) {
          const r = b.getBoundingClientRect(), t = /** @type {HTMLElement} */ (b.querySelector('.dr-opt-n')), say = t.textContent || '';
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
  await pick(page, 'cleric');
  await page.click('.dr-opt[data-v="wizard"]');
  await page.waitForSelector('.dr-opt[data-v="cleric"].is-on');
  assert.deepEqual(await worn(page), ['lk-cleric'], 'остался прежний вид');
  assert.match(await page.innerText('.dr-away'), /Включите интернет/);
  assert.ok(await page.evaluate(() => { const r = /** @type {Element} */ (document.querySelector('.dr-away')).getBoundingClientRect(), l = /** @type {Element} */ (document.querySelector('.dr-list')).getBoundingClientRect(); return r.top >= l.top && r.bottom <= l.bottom; }), 'подсказка на виду');
  await ctx.unroute(/skins\/wizard\//);
  await page.click('.dr-opt[data-v="wizard"]');
  await page.waitForFunction(() => document.documentElement.classList.contains('lk-wizard'));
  await page.waitForFunction(() => !document.querySelector('.is-away, .dr-away'));
  await ctx.close();
});
