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
