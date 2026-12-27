// ЛИСТ НЕ ДОЛЖЕН ЗАМИРАТЬ ИЗ-ЗА ОДНОГО ПРАВИЛА. Правило вида «.a:has(> .b) > :not(.c)» кончается на «кто угодно»: браузер не знает, кого оно
// коснётся, и после каждой новой строчки на экране пересчитывает вид всего листа. На компьютере так лист замирал после каждого броска
// (2026-12-27: одно правило окна хитов, каждая правка плитки в сто раз дороже). Упало: дай хозяину свой класс из кода, как .drawer-body.is-hp.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const APP = fileURLToPath(new URL('../../', import.meta.url));

/** Последнее звено селектора вместе со скобками, без :not(…): по нему браузер узнаёт, кого правило касается. @param {string} sel */
function last(sel) {
  let deep = 0, from = 0;
  for (let i = 0; i < sel.length; i++) {
    if (sel[i] === '(') deep++; else if (sel[i] === ')') deep--;
    else if (!deep && /[\s>+~]/.test(sel[i])) from = i + 1;
  }
  return sel.slice(from).replace(/:not\((?:[^()]|\([^()]*\))*\)/g, '');
}
/** Запятые верхнего уровня. @param {string} s */
function split(s) {
  const out = ['']; let deep = 0;
  for (const c of s) { if (c === '(') deep++; if (c === ')') deep--; if (c === ',' && !deep) out.push(''); else out[out.length - 1] += c; }
  return out.map((x) => x.trim());
}

test('правило с :has() всегда называет, кого касается', () => {
  /** @type {string[]} */ const bad = [];
  for (const f of readdirSync(join(APP, 'engine'), { recursive: true }).map(String).filter((x) => x.endsWith('.css'))) {
    const t = readFileSync(join(APP, 'engine', f), 'utf8').replace(/\/\*[\s\S]*?\*\//g, '');
    for (const [, sels] of t.matchAll(/([^{}]+)\{/g)) for (const s of split(sels.trim())) if (/:has\(/.test(s) && !/[.#[]|^[a-z]/.test(last(s))) bad.push(`${f}: ${s}`);
  }
  assert.deepEqual(bad, []);
  assert.equal(last('.a:has(> .b) > :not(.c)'), '', 'сторож узнаёт то самое правило');
});
