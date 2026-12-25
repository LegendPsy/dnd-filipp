// Обход «кнопка использования не прячется под описанием» (Алексей 2026-12-20: «найди везде… это будет в разных вкладках,
// в разных шторках… саму логику появления описаний»). Общее правило в drawer.js (hoistActs) поднимает кнопки над текстом;
// эта проверка нажимает всё нажимаемое на вкладках героев и ещё раз всё внутри открывшейся шторки (описания, открытые
// из окон: «Действием на «Бое»», «Любимое», «Де/бафф», вещь из списка…) и в каждой шторке ищет кнопку
// использования, до которой надо долистать: она стоит ниже видимой части текста. «Назад» и «Выбросить» внизу — так задумано.
import { test, describe, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { startServer } from '../helpers/server.js';
import { launch, waitReady } from '../helpers/browser.js';
import { PHONES } from '../helpers/phones.js';
import { initObs, listTaps, pointOf } from '../helpers/sweep.js';

/** @type {Awaited<ReturnType<typeof startServer>>} */ let server;
/** @type {import('playwright').Browser} */ let browser;
before(async () => { server = await startServer(); browser = await launch(); });
after(async () => { await browser?.close(); await server?.close(); });

const PH = PHONES[1]; // iPhone SE: самый низкий экран, прятать есть где

/** В открытой шторке: кнопки использования ниже видимой части текста. */
function hidden() {
  // тот же список, что STAY в engine/ui/drawer.js
  const STAY = '.drawer-up, .pk, .more-b, .bg-drop, .bg-pin, .bg-curse-tell, .bg-curse, .bg-price, .bg-sell, .bg-off, .bg-own-add, .gr-acts, .step-r, .ft-pick-wrap, .ft-grid, .ft-bact, [data-stay]';
  const d = document.querySelector('.drawer');
  const body = d?.querySelector(':scope > .drawer-body');
  if (!d || !body) return null;
  // и наоборот: в полосу сверху не уехал список выбора (плитки, сетка), только кнопки действия
  // (кнопки «Использовать» у заклинаний из вещи в счёт не идут)
  const bar = d.querySelector(':scope > .drawer-acts');
  // усиления к броску стоят над кнопкой «Бросить» нарочно (.r3-pre, Алексей 2026-12-25): их решают до броска
  const list = !!bar && [...bar.querySelectorAll('.ft-pick-cell, .ft-card, .ft-grid, .ft-bact, .step-r')].some((e) => !e.closest('.r3-pre'));
  if (bar && (list || bar.querySelectorAll('.go:not(.use-btn)').length > 8)) return { title: d.querySelector('.drawer-title')?.textContent || '', btn: 'список выбора в полосе сверху' };
  const btm = body.getBoundingClientRect().bottom;
  const out = [];
  for (const b of body.querySelectorAll('.go, .way-tile, .slot-tile')) {
    if (b.closest(STAY) || b.closest('.drawer-acts')) continue;
    const r = b.getBoundingClientRect();
    if (!r.width || r.top < btm) continue;
    out.push((b.textContent || '').replace(/\s+/g, ' ').trim().slice(0, 30));
  }
  return out.length ? { title: d.querySelector('.drawer-title')?.textContent || '', btn: out[0] } : null;
}

/** @type {[string, string[]][]} */
const HEROES = [
  ['', ['char', 'fight', 'bag', 'gear']],
  ['hoard', ['fight', 'bag', 'gear']],
  ['art20', ['fight']],
  ['berserk', ['fight', 'char']],
  ['druid', ['fight', 'summon']],
];

// герои идут по двое сразу: так часть на GitHub укладывается в свои минуты
describe('кнопки использования сверху', { concurrency: 2 }, () => {
for (const [hero, tabs] of HEROES) {
  test(`кнопки использования видны без прокрутки во всех шторках — ${hero || 'чародей'}`, { timeout: 900000 }, async () => {
    /** @type {Map<string, string>} */
    const bad = new Map();
    let opened = 0;
    const ctx = await browser.newContext({ ...PH.options, hasTouch: true });
    ctx.setDefaultTimeout(5000);
    await ctx.addInitScript(initObs);
    const page = await ctx.newPage();
    for (const tab of tabs) {
      const open = async () => { await page.goto(`${server.appUrl}stand/sheet/?tab=${tab}${hero ? '&hero=' + hero : ''}`); assert.equal(await waitReady(page), '1'); await page.waitForTimeout(60); };
      /** @param {number} i */
      const tap = async (i) => {
        const p = await page.evaluate(pointOf, i);
        if (!p || p.covered) return false;
        await page.touchscreen.tap(p.x, p.y);
        await page.waitForTimeout(380);
        return true;
      };
      const look = async (/** @type {string} */ path) => {
        const h = await page.evaluate(hidden);
        opened += 1;
        if (h && !bad.has(h.title + h.btn)) bad.set(h.title + h.btn, `${hero || 'чародей'}, ${path} → [${h.title}] «${h.btn}» внизу под текстом`);
      };
      await open();
      const top = await page.evaluate(listTaps);
      const seen = new Map();
      for (const t of top.taps) {
        if (t.input || t.dis || (seen.get(t.sig) || 0) >= 2) continue;
        seen.set(t.sig, (seen.get(t.sig) || 0) + 1);
        await open();
        if (!await tap(t.i)) continue;
        const l1 = await page.evaluate(listTaps);
        if (l1.scope !== 'drawer') continue;
        await look(`${tab} «${t.text}»`);
        // второй шаг: всё нажимаемое внутри шторки (по одному каждого вида), описание поверх
        const seen2 = new Map();
        for (const u of l1.taps) {
          if (u.input || u.dis || (seen2.get(u.sig) || 0) >= 1 || /Закрыть|Назад|Выбросить|Удалить|Отдохнуть|Взять .* уровень/.test(u.text)) continue;
          seen2.set(u.sig, 1);
          await open();
          if (!await tap(t.i)) break;
          if ((await page.evaluate(listTaps)).scope !== 'drawer') break;
          if (!await tap(u.i)) continue;
          const l2 = await page.evaluate(listTaps);
          if (l2.scope !== 'drawer' || l2.title === l1.title) continue;
          await look(`${tab} «${t.text}» → «${u.text}»`);
        }
      }
    }
    await ctx.close();
    assert.ok(opened >= tabs.length * 3, `обход открыл шторки (${opened})`);
    assert.deepEqual([...bad.values()], [], 'кнопки использования, до которых надо долистать');
  });
}
});
