// Ведомость правил 2024 (rules/2024/ledger.json): по ней решают, где год вообще предлагать выбрать, и берут строку
// «чем отличается». Дыра в ней = игрок не узнает об отличии. Команды — в начале tools/ledger-2024.js.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { rules2014 } from '../../rules/2014/index.js';
import { appRows } from '../../tools/ledger/app.js';
import { listAppFiles } from '../../tools/files.js';
import { read2024, text2024, key2024, KINDS, STATES } from '../../tools/ledger-2024.js';

const rows = read2024();
const anchors = JSON.parse(readFileSync(new URL('../../srd/5.2.1/index.json', import.meta.url), 'utf8'));
const app = new Map(appRows(rules2014()).map((r) => [r.key, r]));
const bad = (/** @type {(r: import('../../tools/ledger-2024.js').Row2024) => unknown} */ f) => rows.filter(f).map(key2024);

test('строки: известный вид и состояние, без повторов, по одной на строку файла', () => {
  assert.deepEqual(bad((r) => !KINDS.includes(r.kind) || !STATES.includes(r.state) || !r.id || !r.n || typeof r.done !== 'boolean'), []);
  assert.equal(new Set(rows.map(key2024)).size, rows.length, 'запись заведена дважды');
  assert.equal(readFileSync(new URL('../../rules/2024/ledger.json', import.meta.url), 'utf8'), text2024(rows));
});

test('у каждой изменившейся и исчезнувшей записи сказано чем, коротко и по-русски', () => {
  assert.deepEqual(bad((r) => (r.state === 'changed' || r.state === 'gone') && !r.diff), [], 'нет diff');
  assert.deepEqual(bad((r) => r.state === 'same' && r.diff), [], 'то же, а отличие написано');
  assert.deepEqual(bad((r) => (r.diff || '').length > 90), [], 'длиннее 90 знаков');
  assert.deepEqual(bad((r) => /[A-Za-z]|редакци|микс/i.test([r.n, r.n24, r.diff, ...(r.more || [])].join(' '))), [], 'латиница или внутреннее слово');
});

test('у записи есть источник: место в открытых правилах или страница книги', () => {
  assert.deepEqual(bad((r) => r.state !== 'gone' && !r.srd && !(r.book && r.page)), []);
  assert.deepEqual(bad((r) => [r.srd, r.srd2].some((a) => a && !anchors[a])), [], 'такого места в app/srd/5.2.1 нет');
});

test('старое связано с набором 2014, новое в нём ещё не заведено', () => {
  const ours = (/** @type {{kind: string, id: string, state: string}} */ r) => app.has(`${r.kind}:${r.id}`);
  assert.deepEqual(bad((r) => r.kind !== 'rule' && r.state !== 'new' && !ours(r)), [], 'в наборе 2014 такой записи нет');
  assert.deepEqual(bad((r) => r.state === 'new' && ours(r)), [], 'новая, а в наборе 2014 уже есть');
  assert.deepEqual(rows.flatMap((r) => (r.also || []).filter((id) => !app.has(`${r.kind}:${id}`))), []);
});

test('всё из Книги игрока 2014 на месте: ни одна запись не осталась без ответа', () => {
  const have = new Set(rows.map(key2024));
  const top = ['spell', 'class', 'sub', 'feat', 'bg', 'option', 'cond', 'item'];
  const lost = [...app.values()].filter((r) => r.book === 'phb' && top.includes(r.key.split(':')[0]) && !/^(class|sub):[^/]+\//.test(r.key)).map((r) => r.key).filter((k) => !have.has(k));
  assert.deepEqual(lost, []);
});

test('вносить нечего там, где ничего не меняется; на телефон ведомость не едет', () => {
  assert.deepEqual(bad((r) => (r.state === 'same' || r.state === 'gone') && !r.done), []);
  assert.ok(!listAppFiles().some((f) => f.endsWith('ledger.json')));
});
