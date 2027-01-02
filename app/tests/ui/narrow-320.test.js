// Самый узкий телефон (320 точек): слова в плитках рвутся только по слогу с чёрточкой, а числа не выходят из своей плитки (ВП-56).
// Там же «Держу: Благословение» — слово, которому хватает своей строки, стоит целиком (ВП-57).
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { startServer } from '../helpers/server.js';
import { launch, watchErrors, waitReady } from '../helpers/browser.js';

/** @type {Awaited<ReturnType<typeof startServer>>} */ let server;
/** @type {import('playwright').Browser} */ let browser;
before(async () => { server = await startServer(); browser = await launch(); });
after(async () => { await browser?.close(); await server?.close(); });

/** Порванные слова (буквы одного слова на разных строках без чёрточки; `hyphens: auto` ставит её сам) и надписи, вылезшие из своей плитки. @param {string} sel */
function bad(sel) {
  /** @type {string[]} */ const out = [];
  let n = 0;
  for (const box of document.querySelectorAll(sel)) {
    const b = box.getBoundingClientRect();
    if (!b.width || b.bottom < 0) continue;
    n++;
    const walk = document.createTreeWalker(box, NodeFilter.SHOW_TEXT);
    for (let t = walk.nextNode(); t; t = walk.nextNode()) {
      const s = t.textContent || '', r = document.createRange();
      const own = /** @type {HTMLElement} */ (t.parentElement), soft = getComputedStyle(own).hyphens === 'auto';
      if (own.getBoundingClientRect().width < 2) continue; // подпись только для чтения вслух
      /** @type {DOMRect | null} */ let was = null;
      for (let i = 0; i < s.length; i++) {
        if (/[\s\u00ad\u200b]/.test(s[i])) { was = null; continue; }
        r.setStart(t, i); r.setEnd(t, i + 1);
        const q = r.getBoundingClientRect();
        if (q.width < 1 || q.height < 3) continue;
        if (was && !soft && s[i - 2] !== '\u00ad' /* первую букву после переноса браузер меряет на прежней строке */ && q.top - was.top > q.height / 2 && /[А-яё]/i.test(s[i - 1]) && /[А-яё]/i.test(s[i])) out.push(`порвано: «${s}» на «${s[i]}»`);
        if (q.right > b.right + 1 || q.left < b.left - 1 || q.bottom > b.bottom + 1.5) { out.push(`вылезло: «${s}»`); break; }
        was = q;
      }
    }
  }
  return { n, out: [...new Set(out)] };
}

/** @param {string} q @param {string[]} errors */
async function open(q, errors) {
  const ctx = await browser.newContext({ viewport: { width: 320, height: 591 }, hasTouch: true, isMobile: true, locale: 'ru-RU' });
  const page = await ctx.newPage();
  page.setDefaultTimeout(8000);
  errors.push(...watchErrors(page));
  await page.goto(server.appUrl + 'stand/sheet/?' + q);
  await waitReady(page);
  return page;
}
/** @param {import('playwright').Page} page @param {string} sel */
async function whole(page, sel) {
  let r = { n: 0, out: [''] };
  // карточка ещё раскрывается: меряем, когда улеглась (на занятой машине это дольше)
  for (let i = 0; i < 12 && (!r.n || r.out.length); i++) { await page.waitForTimeout(450); r = await page.evaluate(bad, sel); }
  assert.ok(r.n, 'есть что мерить: ' + sel);
  assert.deepEqual(r.out, [], sel);
}

test('320 точек: плитки «Персонажа», состояния, призванный и окно КД — слова целы, числа в плитках', async () => {
  /** @type {string[]} */ const errors = [];
  await Promise.all([
    open('tab=char', errors).then((p) => whole(p, '.p2-cell')),
    open('tab=fight', errors).then(async (p) => { await p.locator('.foot-cond').first().click(); await p.locator('.cond-tile').first().waitFor(); await whole(p, '.cond-tile'); }),
    open('tab=summon&hero=druid', errors).then((p) => whole(p, '.sm2-tab, .sm2-bar')),
    open('tab=char', errors).then(async (p) => { await p.locator('[aria-label^="Класс доспеха"]').first().click(); await p.waitForTimeout(400); await whole(p, '.drawer.is-in .ft-card, .drawer.is-in .num-t'); }),
  ]);
  assert.deepEqual(errors, []);
});

test('«Держу: Благословение»: слово уходит на свою строку целиком (ВП-57)', async () => {
  const page = await open('tab=fight', []);
  const rows = await page.evaluate(async () => {
    const { softWords } = await import(new URL('../../engine/ui/tabs/parts.js', location.href).href);
    const box = document.createElement('div');
    box.style.cssText = 'position:fixed;left:0;top:0;width:110px;font-size:14px;hyphens:manual';
    box.append(...softWords('Держу: Благословение'));
    document.body.append(box);
    const w = /** @type {HTMLElement} */ (box.querySelector('.soft-w'));
    return { lines: Math.round(w.getBoundingClientRect().height / parseFloat(getComputedStyle(w).lineHeight)), text: box.textContent?.replace(/\u00ad/g, ''), wide: w.scrollWidth <= 110 };
  });
  assert.deepEqual(rows, { lines: 1, text: 'Держу: Благословение', wide: true });
});
