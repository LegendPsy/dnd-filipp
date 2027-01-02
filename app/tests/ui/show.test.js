// Витрина элементов (npm run show, tools/show/): на ней стоит каждый код каталога, и каждый образец выглядит там так же,
// как на экране приложения: те же краски, рамка, места слов. Новый элемент без места на витрине не пройдёт: добавь к нему
// паспорт в tools/show/kinds.js, а если обход до него не дошёл, путь в tools/show/routes.js.
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { startServer } from '../helpers/server.js';
import { launch, watchErrors } from '../helpers/browser.js';
import { CATALOG } from '../../engine/ui/parts-list.js';
import { build, SHOW_DIR } from '../../tools/show/build.js';
import { measure } from '../../tools/show/collect.js';
import { BLANKS, KINDS, NOT_SHOWN } from '../../tools/show/kinds.js';
import { NAMED } from '../../tools/show/signs.js';

/** @type {Awaited<ReturnType<typeof startServer>>} */ let server;
/** @type {import('playwright').Browser} */ let browser;
/** Готовая папка, если её только что собрали: SHOW_READY=1 (чинить страницу, не обходя приложение заново). */
const READY = !!process.env.SHOW_READY;
before(async () => {
  if (!READY) { const r = await build(); assert.deepEqual(r.bad, [], 'обход приложения без сбоев'); }
  server = await startServer(); browser = await launch();
}, { timeout: 720000 }); // обход всего приложения: на медленной машине GitHub бывает дольше семи минут, скорость он не меряет
after(async () => { await browser?.close(); await server?.close(); });

test('паспорт есть у каждого кода каталога', () => {
  const has = new Set(KINDS.map((k) => k.code));
  assert.deepEqual(CATALOG.filter((k) => !has.has(k.code) && !NOT_SHOWN[k.code]).map((k) => `${k.code} ${k.n}`), []);
  assert.equal(has.size, KINDS.length, 'код стоит один раз');
  for (const k of KINDS) { assert.ok(k.n && k.n !== '?' && k.w, k.code); assert.ok(k.b.length && k.b.every((b) => BLANKS[b]), `${k.code}: заготовка`); }
});

test('о каждом знаке листа скин знает и может его нарисовать', () => {
  // упало: знак вписан прямо в экран. Дай ему имя (lineIcon + --art-ic-… в cover.css и cut) или клетку: tools/show/signs.js
  const odd = /** @type {[string, string][]} */ (JSON.parse(readFileSync(join(SHOW_DIR, 'odd.json'), 'utf8')));
  assert.deepEqual(odd.map(([s, at]) => `${at}: ${s}`), []);
  const cut = readFileSync(new URL('../../skins/cut/skin.css', import.meta.url), 'utf8');
  assert.deepEqual(Object.values(NAMED).filter((n) => !cut.includes(`${n}:`)), [], 'имени нет в «Огранке»');
});

test('на витрине стоит каждый элемент, и он такой же, как в приложении', { timeout: 120000 }, async () => {
  const page = await browser.newPage({ viewport: { width: 1100, height: 900 } }), errors = watchErrors(page);
  await page.goto(server.appUrl + 'tests/out/show/');
  await page.evaluate(() => /** @type {any} */ (window).SHOW_ALL());
  await page.evaluate(() => document.fonts.ready);
  await page.waitForTimeout(500);
  /** @type {[string, (ReturnType<typeof measure> & { torn: boolean })[]][]} */
  const want = JSON.parse(readFileSync(join(SHOW_DIR, 'check.json'), 'utf8'));
  assert.deepEqual(want.filter(([, l]) => !l.length).map(([c]) => c), [], 'обход не дошёл до этих элементов');
  await page.evaluate(`globalThis.__measure = ${measure}`);
  const got = await page.evaluate(() => Object.fromEntries([...document.querySelectorAll('.sh-kind')].map((k) => [k.id, [...k.querySelectorAll('.sh-it')].map((e) => /** @type {any} */ (globalThis).__measure(e))])));
  /** @type {string[]} */ const bad = [];
  for (const [code, list] of want) {
    list.forEach((w, i) => {
      const near = w.torn ? 4 : 2; // слово, порванное на две строки, браузер мерит по буквам, а не по рамке
      const g = got[code]?.[i], n = `${code} образец ${i + 1}`;
      if (!g) { bad.push(`${n}: нет на странице`); return; }
      if (g.marks.join() !== w.marks.join()) bad.push(`${n}, знаки: ${w.marks.filter((x, j) => x !== g.marks[j]).slice(0, 2)} → ${g.marks.filter((x, j) => x !== w.marks[j]).slice(0, 2)}`);
      if (g.face !== w.face) bad.push(`${n}: ${w.face} → ${g.face}`);
      w.words.forEach((a, j) => {
        const b = g.words[j];
        if (!b || a[4] !== b[4] || a[5] !== b[5] || [0, 1, 2, 3].some((x) => Math.abs(Number(a[x]) - Number(b[x])) > near)) bad.push(`${n}, слово ${j + 1}: ${a} → ${b}`);
      });
    });
  }
  if (process.env.SHOW_ALL) console.log(bad.join('\n'));
  assert.deepEqual(bad.slice(0, 30), [], `отличий: ${bad.length}`);
  assert.deepEqual(errors, []);
});

test('зелёная проверка: скину подчиняется всё, и рисунки тоже', { timeout: 60000 }, async () => {
  const page = await browser.newPage({ viewport: { width: 1100, height: 900 } });
  await page.goto(server.appUrl + 'tests/out/show/');
  await page.evaluate(() => /** @type {any} */ (window).SHOW_ALL());
  await page.locator('[data-k="loud"]').click();
  await page.waitForTimeout(1200);
  const { bad, seen } = await page.evaluate(() => {
    const P = ['color', 'background-color', 'background-image', 'border-top-color', 'box-shadow', 'text-shadow', 'filter'];
    /** Есть ли в значении краска не зелёная и не чёрная или белая. @param {string} v */
    const alien = (v) => [...v.matchAll(/rgba?\(([^)]+)\)|color\(srgb ([^)]+)\)/g)].some((m) => {
      const [r, g, b, a] = (m[1] || m[2]).split(/[ ,/]+/).map((x, i) => Number(x) * (m[2] && i < 3 ? 255 : 1));
      return a !== 0 && !(g >= r - 2 && g >= b - 2 && (g - Math.min(r, b) > 6 || g < 14 || r > 247));
    });
    /** @type {Set<string>} */ const out = new Set();
    let n = 0;
    for (const e of document.querySelectorAll('.sh-stage *')) {
      if (e.closest('.rs-ic')) continue; // знаки запасов: им облик даёт краску по имени запаса, это проверяет res.test.js
      if (e.closest('svg') && e.tagName !== 'svg') { // рисунок: заливка, линия, краски перехода
        const c = getComputedStyle(e), at = `${e.closest('.sh-kind')?.id} .${e.closest('svg')?.getAttribute('class')} <${e.tagName}>`;
        n++;
        for (const p of e.tagName === 'stop' ? ['stop-color'] : e.closest('defs') ? [] : ['fill', 'stroke']) if (alien(c.getPropertyValue(p))) out.add(`${at} ${p}: ${c.getPropertyValue(p)}`);
        continue;
      }
      if (!e.getClientRects().length) continue;
      for (const ps of ['', '::before', '::after']) {
        const c = getComputedStyle(e, ps || null);
        if (ps && c.content === 'none') continue;
        n++;
        for (const p of P) if (alien(c.getPropertyValue(p)) && !(p === 'border-top-color' && c.borderTopWidth === '0px') && !(p === 'color' && !ps && !e.textContent)) out.add(`${e.closest('.sh-kind')?.id} .${e.getAttribute('class')}${ps} ${p}: ${c.getPropertyValue(p).slice(0, 60)}`);
      }
    }
    return { bad: [...out].slice(0, 20), seen: n };
  });
  assert.ok(seen > 3000, `осмотрено ${seen}`);
  assert.deepEqual(bad, [], 'цвет мимо облика');
});

test('страница: на телефоне не шире экрана, скин переключается', { timeout: 60000 }, async () => {
  const page = await browser.newPage({ viewport: { width: 360, height: 740 }, hasTouch: true, isMobile: true });
  await page.goto(server.appUrl + 'tests/out/show/');
  await page.locator('.sh-jump a', { hasText: 'Окна' }).tap();
  await page.waitForFunction(() => { const d = /** @type {HTMLElement} */ (document.getElementById('g-o')).getBoundingClientRect().top - /** @type {HTMLElement} */ (document.querySelector('.sh-bar')).getBoundingClientRect().bottom; return Math.abs(d) < 4; }); // раздел встал под полосу
  assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), 'страница не ездит вбок');
  const tile = page.locator('[id="КН-1"] .sh-it').first(), look = () => tile.evaluate((e) => getComputedStyle(e).borderTopColor + getComputedStyle(e).fontFamily);
  const was = await look();
  await page.locator('[data-k="loud"]').tap();
  assert.notEqual(await look(), was, '«Зелёная проверка» перекрасила');
  await page.locator('[data-k="cut"]').tap();
  assert.equal(await look(), was, 'и вернула как было');
});
