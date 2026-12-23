// Умения «срабатывает само» не выглядят кнопкой (2026-12-19, обход приложения: 348 нажатий кончались отказом
// «срабатывает само, нажимать не нужно»). Плитка такого умения несёт пометку «само» вместо знака цены и пунктирную
// рамку; шторка умения вместо «Использовать» говорит, когда оно сработает. Здесь герои всех классов на 1, 11 и 20
// уровнях (те же, что в обходе sweep.test.js): все вкладки и правая шторка. Нажатие на любую плитку «само» не даёт
// отказа ядра с кодом auto, а в открывшейся шторке нет кнопки действия.
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { startServer } from '../helpers/server.js';
import { launch, waitReady } from '../helpers/browser.js';
import { PHONES } from '../helpers/phones.js';
import { walk } from '../rules/helpers.js';
import { rules2014 } from '../../rules/2014/index.js';
import { makeRules } from '../../engine/format/check.js';
import { TRIGGERS } from '../../engine/format/dict.js';

/** @type {Awaited<ReturnType<typeof startServer>>} */ let server;
/** @type {import('playwright').Browser} */ let browser;
before(async () => { server = await startServer(); browser = await launch(); });
after(async () => { await browser?.close(); await server?.close(); });

const bundle = rules2014();
const rules = makeRules(bundle);
/** Все умения «само» в правилах. */
const AUTO = [...rules.acts.entries()].filter(([, v]) => v.a?.cost === 'auto').map(([k, v]) => ({ id: k, a: v.a }));

test('у каждого умения «само» есть слова, когда оно срабатывает', () => {
  assert.ok(AUTO.length > 50, 'умений «само» в правилах нашлось подозрительно мало');
  const bad = AUTO.flatMap(({ id, a }) => /** @type {string[]} */ ([]).concat(a.when ?? []).flatMap((w) => w.split(','))
    .filter((w) => !(/** @type {Record<string, string>} */ (TRIGGERS))[w.trim()]).map((w) => `${id}: ${w}`));
  assert.deepEqual(bad, [], 'событие без слов в TRIGGERS (engine/format/dict.js): шторка не скажет, когда умение срабатывает');
});

/** Герои обхода: у каждого класса три уровня, подкласс каждый раз следующий. */
function heroes() {
  /** @type {{tag: string, hero: any}[]} */
  const out = [];
  for (const cls of bundle.classes) {
    const subs = bundle.subclasses.filter((/** @type {any} */ s) => s.cls === cls.id);
    [1, 11, 20].forEach((lvl, i) => {
      const sub = subs[i % subs.length];
      walk(sub.id, bundle, (l, hero) => { if (l === lvl) out.push({ tag: `${cls.n} (${sub.n}) ${lvl} ур.`, hero: { ...structuredClone(hero), who: { name: 'Герой' } } }); }, cls.id);
    });
  }
  return out;
}

/** Плитки умений «само» на экране: что с ними не так. @param {string[]} auto */
function scanAuto(auto) {
  const A = new Set(auto);
  return [...document.querySelectorAll('[data-act]')].filter((e) => A.has(/** @type {HTMLElement} */ (e).dataset.act || '')).map((e) => {
    const x = /** @type {HTMLElement} */ (e);
    const why = [];
    if (x.querySelector('.auto-mark')) why.push('пометка «само» вместо источника');
    if (!x.querySelector('.ft-card-h')?.textContent) why.push('нет источника (раса, класс, черта…)');
    if (!x.classList.contains('is-auto')) why.push('выглядит кнопкой (нет is-auto)');
    if (x.querySelector('.cost-action, .cost-bonus, .cost-reaction')) why.push('знак цены хода');
    return { act: x.dataset.act, cls: x.className.split(' ')[0], why };
  });
}

/** Жест пальцем по листу: свайп влево открывает правую шторку. @param {import('playwright').Page} page @param {number} w */
const swipeLeft = (page, w) => page.evaluate((w) => {
  const t = /** @type {Element} */ (document.elementFromPoint(w - 40, 400));
  const at = (/** @type {number} */ x) => new Touch({ identifier: 1, target: t, clientX: x, clientY: 400 });
  t.dispatchEvent(new TouchEvent('touchstart', { bubbles: true, touches: [at(w - 40)], changedTouches: [at(w - 40)] }));
  t.dispatchEvent(new TouchEvent('touchend', { bubbles: true, touches: [], changedTouches: [at(w - 260)] }));
}, w);

const ALL = heroes();
for (let part = 0; part < 2; part++) {
  test(`умения «само» у героев всех классов — пометкой, а не кнопкой (часть ${part + 1} из 2)`, { timeout: 600000 }, async () => {
    const ids = AUTO.map((x) => x.id);
    /** @type {string[]} */
    const bad = [];
    let seen = 0;
    const PH = PHONES[0];
    const w = PH.options.viewport?.width || 360;
    for (const { tag, hero } of ALL.filter((_, i) => i % 2 === part)) {
      const ctx = await browser.newContext({ ...PH.options, hasTouch: true });
      await ctx.addInitScript((x) => {
        /** @type {any} */ (globalThis).APP_STAND_HERO = x;
        /** @type {any} */ (globalThis).AUTO_REFUSED = [];
        document.addEventListener('app-refused', (e) => {
          const no = /** @type {any} */ (e).detail?.no;
          if (no?.code === 'auto') /** @type {any} */ (globalThis).AUTO_REFUSED.push(no.n);
        }, true);
      }, hero);
      const page = await ctx.newPage();
      const open = async (/** @type {string} */ tab) => { await page.goto(server.appUrl + 'stand/sheet/?tab=' + tab); assert.equal(await waitReady(page), '1'); await page.waitForTimeout(60); };
      for (const tab of ['char', 'talk', 'fight', 'bag', 'gear', 'right']) {
        await open(tab === 'right' ? 'fight' : tab);
        if (tab === 'right') {
          await swipeLeft(page, w);
          await page.locator('.mg-layer.is-open').waitFor();
          await page.waitForTimeout(300);
        }
        const found = await page.evaluate(scanAuto, ids);
        seen += found.length;
        for (const f of found) if (f.why.length) bad.push(`${tag}, ${tab}: «${f.act}» (${f.cls}) — ${f.why.join(', ')}`);
        if (tab !== 'right') continue;
        // каждую плитку «само»: нажать, в шторке пометка и ни одной кнопки действия
        for (let i = 0; i < found.length; i++) {
          if (i) {
            await open('fight');
            await swipeLeft(page, w);
            await page.locator('.mg-layer.is-open').waitFor();
            await page.waitForTimeout(300);
          }
          const r = await page.evaluate(([id, i]) => {
            const x = /** @type {HTMLElement[]} */ ([...document.querySelectorAll('.mg-layer [data-act]')]).filter((e) => e.dataset.act === id)[0];
            x?.click();
            return !!x;
          }, /** @type {[string, number]} */ ([found[i].act, i]));
          if (!r) continue;
          await page.waitForTimeout(250);
          const d = await page.evaluate(() => {
            const box = [...document.querySelectorAll('.drawer')].filter((e) => e.getClientRects().length).pop();
            if (!box) return { open: false, note: false, go: [] };
            return {
              open: true,
              note: !!box.querySelector('.auto-note .auto-mark'),
              go: [...box.querySelectorAll('button.go, button.way-tile, button.ft-chip-go')].map((b) => /** @type {HTMLElement} */ (b).innerText.trim()),
            };
          });
          if (!d.open) bad.push(`${tag}: «${found[i].act}» — шторка умения не открылась`);
          else {
            if (!d.note) bad.push(`${tag}: «${found[i].act}» — в шторке нет строки «Срабатывает само»`);
            if (d.go.length) bad.push(`${tag}: «${found[i].act}» — в шторке кнопка «${d.go.join('», «')}»`);
          }
        }
      }
      const refused = await page.evaluate(() => /** @type {any} */ (globalThis).AUTO_REFUSED);
      for (const n of refused) bad.push(`${tag}: отказ «${n}»`);
      await ctx.close();
    }
    assert.ok(seen > 0, 'ни одного умения «само» на экранах: проверка ничего не проверила');
    assert.deepEqual(bad, [], 'умение «само» выглядит кнопкой');
  });
}
