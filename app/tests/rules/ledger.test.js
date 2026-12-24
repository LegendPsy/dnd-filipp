// Ведомость последней сверки (tests/sources/ledger): ни одна запись правил не проходит мимо неё.
// Добавили запись — в ведомости появляется строка; поправили проверенную — её сверяют с книгой заново.
// Что делать, если упало, написано в самом сообщении; команды — в начале tools/ledger.js.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { rules2014 } from '../../rules/2014/index.js';
import { appRows, print, SECTIONS, MARKS } from '../../tools/ledger/app.js';
import { readLedger, readMissing, readClosed } from '../../tools/ledger/store.js';

const app = appRows(rules2014());
const led = readLedger();
const byKey = new Map(app.map((r) => [r.key, r]));
const some = (/** @type {string[]} */ a) => `${a.slice(0, 12).join(', ')}${a.length > 12 ? ` и ещё ${a.length - 12}` : ''}`;

test('у каждой записи приложения одна строка в своём разделе, лишних строк нет', () => {
  assert.equal(byKey.size, app.length, 'две записи с одним ключом');
  /** @type {string[]} */ const lost = [];
  const seen = new Set();
  for (const s of SECTIONS) for (const r of led.get(s) || []) {
    assert.ok(!seen.has(r.k), `строка дважды: ${r.k}`);
    seen.add(r.k);
    if (byKey.get(r.k)?.sec !== s) lost.push(`${r.k} (${s})`);
  }
  const fresh = app.filter((r) => !seen.has(r.key)).map((r) => r.key);
  assert.deepEqual([fresh, lost], [[], []], `Ведомость отстала от правил. Новые записи: ${some(fresh)}. Лишние строки: ${some(lost)}. `
    + 'Запустить: node tools/ledger.js sync; новую запись сверить с книгой и отметить: node tools/ledger.js ok <запись>');
});

test('проверенная запись с тех пор не менялась', () => {
  const stale = [...led.values()].flat().filter((r) => r.ok && byKey.has(r.k) && r.ok !== print(/** @type {any} */ (byKey.get(r.k)))).map((r) => r.k);
  assert.deepEqual(stale, [], `Данные или описание проверенных записей изменились: ${some(stale)}. `
    + 'Сверить их с книгой ещё раз и отметить: node tools/ledger.js ok <запись>');
});

test('в закрытых разделах всё проверено по пяти отметкам', () => {
  const closed = readClosed();
  for (const s of closed) assert.ok(SECTIONS.includes(s) || s === 'missing', `нет такого раздела: ${s}`);
  const open = closed.flatMap((s) => led.get(s) || []).filter((r) => !r.ok || r.m !== MARKS).map((r) => r.k);
  assert.deepEqual(open, [], `Раздел закрыт, а эти записи не сверены: ${some(open)}. Сверить с книгой и отметить: node tools/ledger.js ok <запись>`);
  if (closed.includes('missing')) assert.deepEqual(readMissing().filter((m) => m.st !== 'no').map((m) => m.en), [], 'список недостающего закрыт, а решения есть не у всех');
});

test('в ведомости только факты: ни книжного текста, ни пустых решений', () => {
  for (const r of [...led.values()].flat()) {
    assert.ok(!r.m || [...r.m].every((x) => MARKS.includes(x)), `чужая отметка: ${r.k}`);
    assert.ok(!r.ok === !r.m, `отпечаток без отметок или наоборот: ${r.k}`);
    for (const t of [...(r.s || []), ...(r.w || []), r.n || '']) {
      assert.ok(!/(?:[A-Za-z']{2,}[ ,]+){13}/.test(t), `длинная цитата: ${r.k}`);
    }
  }
  for (const m of readMissing()) {
    assert.ok(['add', 'no', 'ask'].includes(m.st), `решение: ${m.en}`);
    assert.ok(m.st !== 'no' || m.why, `не вносим, а почему, не сказано: ${m.en}`);
  }
});
