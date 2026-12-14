// Ошибка iOS на экране «Домой» (2026-12-14): после клавиатуры высота страницы меньше экрана, интерфейс уезжает вверх.
// keepFullHeight убирает и возвращает корень, только если приложение открыто с экрана «Домой», клавиатуры нет,
// а высота меньше экрана; в браузере и пока печатают — ничего не трогает.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { keepFullHeight } from '../../engine/shell/viewport.js';

/** @param {{ standalone: boolean, inner: number, typing?: boolean }} o */
function fake(o) {
  const shows = /** @type {string[]} */ ([]);
  const root = /** @type {any} */ ({
    style: { set display(v) { shows.push(v); }, get display() { return shows.at(-1) ?? ''; } },
    get offsetHeight() { return 1; },
    querySelectorAll: () => [],
  });
  const win = /** @type {any} */ ({
    navigator: { standalone: o.standalone }, innerWidth: 428, innerHeight: o.inner, screen: { width: 428, height: 926 },
    matchMedia: () => ({ matches: false }), addEventListener() {}, setTimeout() {},
    document: { activeElement: o.typing ? { tagName: 'INPUT' } : { tagName: 'BODY' }, addEventListener() {} },
  });
  return { root, win, shows };
}

test('с экрана «Домой», высота меньше экрана: корень убран и возвращён', () => {
  const f = fake({ standalone: true, inner: 867 });
  assert.equal(keepFullHeight(f.root, f.win).check(), true);
  assert.deepEqual(f.shows, ['none', '']);
});

test('полная высота, браузер, клавиатура открыта: ничего не трогает', () => {
  for (const o of [{ standalone: true, inner: 926 }, { standalone: false, inner: 867 }, { standalone: true, inner: 600, typing: true }]) {
    const f = fake(o);
    assert.equal(keepFullHeight(f.root, f.win).check(), false, JSON.stringify(o));
    assert.deepEqual(f.shows, []);
  }
});

test('после клавиатуры документ прокручен — возвращается в начало', () => {
  const f = fake({ standalone: true, inner: 926 });
  let to = /** @type {number[]|null} */ (null);
  f.win.scrollY = 40; f.win.scrollTo = (/** @type {number} */ x, /** @type {number} */ y) => { to = [x, y]; };
  keepFullHeight(f.root, f.win).check();
  assert.deepEqual(to, [0, 0]);
});

test('iOS 26: документ с экрана «Домой» растёт до полного экрана (skin.css)', async () => {
  const { readFile } = await import('node:fs/promises');
  const css = await readFile(new URL('../../skins/base/skin.css', import.meta.url), 'utf8');
  assert.match(css, /@media \(display-mode: standalone\)\s*\{\s*html\s*\{\s*min-height:\s*min\(100lvh,\s*calc\(100% \+ var\(--safe-t\)\)\)/);
});

test('iOS 26: под часами всегда ровная непрозрачная полоса поверх всего — iOS не размывает верх (skin.css)', async () => {
  const { readFile } = await import('node:fs/promises');
  const css = await readFile(new URL('../../skins/base/skin.css', import.meta.url), 'utf8');
  const m = css.match(/body::before\s*\{([^}]*)\}/);
  assert.ok(m, 'полоса body::before есть');
  for (const rule of [/position:\s*fixed/, /top:\s*0/, /height:\s*var\(--safe-t\)/, /background:\s*var\(--c-bg\)/, /pointer-events:\s*none/, /z-index:\s*2147483646/]) assert.match(m[1], rule);
});

test('iOS 26: строка часов не прозрачная — без black-translucent, как у стенда (index.html)', async () => {
  const { readFile } = await import('node:fs/promises');
  const html = await readFile(new URL('../../index.html', import.meta.url), 'utf8');
  assert.doesNotMatch(html, /<meta[^>]+apple-mobile-web-app-status-bar-style/);
});
