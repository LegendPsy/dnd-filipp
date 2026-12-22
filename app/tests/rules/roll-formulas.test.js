// Ни одно умение, заклинание, вещь или существо не роняет ядро на броске своей кости.
// Ядро бросает формулу, только если кубики в ней складываются и вычитаются, плюс один разрешённый вид
// «не меньше N»: max(N, кубики). Любая другая запись с кубиками внутри функции падала бы в момент нажатия
// «Использовать» (так было у «Отражения энергии» монаха). Эта проверка ловит такую запись в данных заранее.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { parse, hasDice, toDice } from '../../engine/format/formula.js';
import { rules2014 } from '../../rules/2014/index.js';

/** Поля данных, которые ядро отдаёт на бросок костей (Ctx.dice). */
const ROLLED = new Set(['roll', 'heal', 'thp', 'd', 'dmg', 'back', 'gain', 'rolled']);

/**
 * Все строки-формулы с кубиками из полей броска: [путь, формула].
 * @param {any} x @param {string} path @param {Array<[string, string]>} out @param {Set<any>} seen
 */
function formulas(x, path, out, seen) {
  if (!x || typeof x !== 'object' || seen.has(x)) return out;
  seen.add(x);
  if (x instanceof Map) {
    for (const [k, v] of x) formulas(v, `${path}.${String(k)}`, out, seen);
    return out;
  }
  for (const [k, v] of Object.entries(x)) {
    const here = `${path}.${x.id && Array.isArray(x) === false && k !== 'id' ? `${x.id}.` : ''}${k}`;
    if (typeof v === 'string' && ROLLED.has(k)) {
      // «1d4 hours» у длительности: формула — первое слово; «−1d4»: кость вычитается; «$выбор.поле» подставляется числом
      const f = (k === 'rolled' ? v.split(' ')[0] : v).replace(/^-/, '').replace(/\$[a-z0-9]+(?:-[a-z0-9]+)*(?:\.[a-z_]+)?/g, '1');
      let node = null;
      try {
        node = parse(f);
      } catch {
        // не формула (слово, название) — не наше дело
      }
      if (node && hasDice(node)) out.push([here, f]);
    } else if (v && typeof v === 'object') {
      formulas(v, here, out, seen);
    }
  }
  return out;
}

test('каждую формулу с кубиками в данных ядро умеет бросить', () => {
  const list = formulas(rules2014(), 'rules', [], new Set());
  assert.ok(list.length > 1000, `формул с кубиками найдено мало: ${list.length} (обход данных сломан?)`);
  /** @type {string[]} */
  const bad = [];
  for (const [path, f] of list) {
    try {
      // любое имя в формуле считаем единицей: проверяется устройство записи, а не число
      toDice(f, () => 1);
    } catch (err) {
      bad.push(`${path}: «${f}»: ${err instanceof Error ? err.message : String(err)}`);
    }
  }
  assert.deepEqual(bad, [], 'эти формулы упадут в момент броска: кубики можно только складывать, вычитать и ограничивать снизу max(N, кубики)');
});

test('проверка зубастая: негодную запись она называет', () => {
  const list = formulas({ acts: [{ id: 'x', roll: 'min(4, 1d6)' }, { id: 'y', dmg: [{ d: '2d6 + mod.str' }] }, { id: 'z', n: 'не формула', roll: 'слово' }] }, 'r', [], new Set());
  assert.deepEqual(list.map(([, f]) => f), ['min(4, 1d6)', '2d6 + mod.str']);
  assert.throws(() => toDice(list[0][1], () => 1));
  assert.doesNotThrow(() => toDice(list[1][1], () => 1));
});
