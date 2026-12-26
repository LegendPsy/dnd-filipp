// Сторож списка эффектов (просьба Алексея 2026-12-26: «и тогда бы ничего не пропустилось»). Список собирает сам себя из правил
// (tools/fx/rows.js); здесь проверено, что в него попало всё, что умеет приложение, и у каждой строки есть решение.
// Упал из-за новой команды, события, элемента каталога или эффекта — впиши строку в tools/fx/tables.js: там сказано, как.
import test from 'node:test';
import assert from 'node:assert/strict';
import { rules2014 } from '../../rules/2014/index.js';
import { makeRules } from '../../engine/format/check.js';
import { EVENTS } from '../../engine/format/dict.js';
import { CATALOG } from '../../engine/ui/parts-list.js';
import { appRows } from '../../tools/ledger/app.js';
import { BEATS, SECS, fxRows } from '../../tools/fx/rows.js';
import { CARRY, EVENT_ROWS, SCREEN_ROWS, WORDS } from '../../tools/fx/tables.js';
import { OWN_ITEMS } from '../../tools/fx/items.js';
import { WAIT } from '../../tools/fx/wait.js';
import { GLASS_WAIT } from '../../tools/fx/glass.js';
import { LIVE } from '../../tools/fx/now.js';
import { pressAll } from '../../tools/fx/press.js';

const bundle = rules2014(), rules = makeRules(bundle), rows = fxRows(bundle, rules);

test('список эффектов: каждая запись правил и каждое умение в нём есть', () => {
  const keys = new Set(rows.map((r) => r.k.split('>')[0]));
  assert.deepEqual(appRows(bundle).filter((r) => !keys.has(r.key) && ![...keys].some((k) => k.startsWith(`${r.key}/`))).map((r) => r.key), []);
  // умения существ сведены по названию («Укус» один на всех), остальные стоят поимённо
  const ids = new Set(rows.map((r) => r.k.split('>').pop()?.replace(/^(spell|basic):/, '')));
  const beasts = new Set();
  /** @param {any} o */
  const walk = (o) => { if (!o || typeof o !== 'object') return; if (o.id) beasts.add(o.id); Object.values(o).forEach(walk); };
  walk(bundle.creatures);
  assert.deepEqual([...rules.acts.keys()].filter((id) => !ids.has(id) && !beasts.has(id)), []);
});

test('список эффектов: каждое событие ядра, элемент каталога и эффект листа привязан к строке', () => {
  const ev = new Set(EVENT_ROWS.flatMap((r) => r.ev || [])), fx = new Set(EVENT_ROWS.flatMap((r) => r.fx || []));
  assert.deepEqual(Object.keys(EVENTS).filter((x) => !ev.has(x)), [], 'событие ядра без строки в EVENT_ROWS');
  assert.deepEqual([...ev].filter((x) => !(x in EVENTS)), [], 'такого события в ядре нет');
  assert.deepEqual([...LIVE].filter((x) => !fx.has(x) && !CARRY.has(x)), [], 'эффект листа не вписан ни в одну строку EVENT_ROWS');
  assert.deepEqual([...fx].filter((x) => !LIVE.has(x)), [], 'такого эффекта листа нет');
  assert.deepEqual(CATALOG.map((c) => c.code).filter((c) => !SCREEN_ROWS.kinds[c]), [], 'элемент каталога без решения в SCREEN_ROWS.kinds');
});

test('список эффектов: у каждой строки решение, причина и понятные слова', () => {
  const secs = new Set(SECS.map(([s]) => s)), seen = new Set();
  /** @type {string[]} */ const bad = [];
  for (const r of rows) {
    if (seen.has(r.k)) bad.push(`${r.k}: дважды`);
    seen.add(r.k);
    if (!r.n || !secs.has(r.sec) || !r.grp) bad.push(`${r.k}: нет названия или раздела`);
    if ((r.need === 'no' || r.need === 'event') && !r.why) bad.push(`${r.k}: не сказано, почему своего эффекта нет`);
    if ((r.need === 'own' || r.need === 'kin') && !r.beats.length) bad.push(`${r.k}: не сказано, когда играет`);
    for (const [b] of r.beats) if (!(b in BEATS)) bad.push(`${r.k}: миг ${b} не назван в BEATS`);
    if (/undefined|\[object|NaN/.test(`${r.n} ${r.grp} ${r.src || ''} ${r.about || ''} ${r.why || ''}`)) bad.push(`${r.k}: сломанные слова`);
  }
  assert.deepEqual(bad.slice(0, 20), []);
  const last = new Set(rows.map((r) => r.k.split('>').pop()?.replace(/^spell:/, '')));
  assert.deepEqual([...WAIT].filter((id) => !last.has(id)), [], 'в wait.js то, чего нет в правилах');
  const ids = new Set(appRows(bundle).flatMap((r) => [r.rec.id, ...(r.rec.feats || []).map((/** @type {any} */ f) => f.id)]));
  assert.deepEqual(Object.keys(WORDS.extra).filter((id) => !ids.has(id)), [], 'в WORDS.extra записи, которых нет в правилах');
});

test('список эффектов: чего лист не знает, то и не рисуем', () => {
  // Алексей 2026-12-26: «лист этого не определяет… поэтому он не может это учесть… это лишнее»
  for (const k of ['ev:hit-crit', 'ev:surprised', 'roll:ok', 'roll:spared']) assert.equal(rows.find((r) => r.k === k)?.need, 'no', k);
  const by = (/** @type {string} */ id) => rows.find((r) => r.k.endsWith(`>${id}`));
  for (const id of ['long-death-touch', 'natures-sanctuary', 'assassinate-crit']) assert.match(by(id)?.why || '', /не знает/, id);
  assert.equal(rows.find((r) => r.k === 'ev:heal')?.need, 'own');
});

test('список эффектов: бесплатная добавка остаётся фантазии игрока, трата играет', () => {
  // Алексей 2026-12-26: «если это не отдельное действие, а просто условие… тогда не надо», «которая тратит ресурс или действие… добавляем»
  const by = (/** @type {string} */ id) => rows.find((r) => r.k.endsWith(`>${id}`) || r.k.endsWith(`/${id}`));
  for (const id of ['repelling-blast', 'open-hand-push', 'eldritch-strike', 'melfs-acid-arrow-burn', 'slasher-slow']) assert.match(by(id)?.need || '', /no|event/, id);
  for (const id of ['divine-smite', 'searing-smite-hit', 'stunning-strike', 'reckless-attack', 'glyph-of-warding-blast']) assert.equal(by(id)?.need, 'own', id);
});

test('список эффектов: одно нажатие, один эффект', () => {
  const by = (/** @type {string} */ id) => rows.find((r) => r.k.endsWith(`>${id}`) || r.k === id);
  for (const id of ['ev:cost', 'ev:turn-start', 'roll:adv-switch', 'basic:opportunity', 'war-priest']) assert.notEqual(by(id)?.need, 'own', id);
  // удар и взрыв того же заклинания — тот же рисунок
  assert.equal(by('searing-smite-hit')?.draw, 'spell:searing-smite');
});

test('список эффектов: тот же итог другим способом — другой рисунок', () => {
  const draws = (/** @type {string} */ n) => new Set(rows.filter((r) => r.n === n && r.draw?.startsWith('act:')).map((r) => r.draw));
  assert.ok(draws('Плащ теней').size > 1, '«Плащ теней» жреца и монаха рисуются по-разному');
  assert.ok(draws('Рывок').size > 1, 'рывок плута и рывок варвара — разные способы');
});

test('список эффектов: вещи рисуются по роду дела, свой рисунок только у особенных', () => {
  assert.deepEqual(OWN_ITEMS.filter(([re]) => !bundle.items.some((/** @type {any} */ it) => re.test(it.id))).map(([, n]) => n), [], 'особенной вещи нет в правилах');
  const own = new Set(rows.filter((r) => r.sec === 'item' && r.need === 'own').map((r) => r.draw));
  assert.deepEqual([...own].sort(), OWN_ITEMS.map(([, n]) => `вещь:${n}`).sort());
});

test('список эффектов: у существ рисунок один на род дела, заклинание в их лапах играет само', () => {
  const beasts = rows.filter((r) => r.sec === 'beast');
  assert.deepEqual([...new Set(beasts.filter((r) => r.n === 'Туманный шаг' || r.n === 'Ускорение').map((r) => r.need))], ['event']);
  // волк и медведь кусают похоже, змея, орёл и паук по-своему (Алексей 2026-12-26)
  const hits = new Set(beasts.filter((r) => /^(Укус|Клюв|Когти)$/.test(r.n)).map((r) => r.draw));
  for (const k of ['укус зверя', 'укус змеи', 'укус паука и насекомого', 'удар клювом', 'когти птицы']) assert.ok(hits.has(`зверь:${k}`), k);
  const kinds = new Set(beasts.filter((r) => r.need === 'kin').map((r) => r.draw));
  assert.ok(kinds.size < 32, `родов стало ${kinds.size}: впиши название в подходящий род в tools/fx/beasts.js`);
  assert.ok(beasts.filter((r) => r.draw === 'зверь:существо сделало своё дело').length < 45, 'слишком много дел без рода');
});

test('список эффектов: плитка, которая включается, помнит, до каких пор', () => {
  const glass = (/** @type {string} */ k) => rows.find((r) => r.k === k)?.glass?.end;
  assert.equal(glass('spell:haste'), 'conc');
  assert.equal(glass('spell:shield'), 'turn');
  assert.equal(glass('spell:mage-armor'), 'time');
  assert.equal(glass('spell:fireball'), undefined, 'Огненный шар не держится, плитке гореть нечем');
  const ids = new Set(rows.filter((r) => r.glass).map((r) => r.k.split('>').pop()?.replace(/^(spell|basic):/, '')));
  assert.deepEqual([...GLASS_WAIT].filter((id) => !ids.has(id)), []);
});

test('список эффектов: нажали всё у героев каждого подкласса, ничего мимо списка не случилось', () => {
  const { lost, pressed } = pressAll(bundle, rules, rows, [3, 11, 20]);
  assert.deepEqual(lost, []);
  assert.ok(pressed > 700, `нажато только ${pressed}`);
});
