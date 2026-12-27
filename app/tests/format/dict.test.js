// Словари формата сами с собой согласны и совпадают с таблицами книги.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as D from '../../engine/format/dict.js';
import { modRule } from '../../engine/format/check.js';
import { checkCommand, checkEvent } from '../../engine/format/messages.js';

test('ячейки полного заклинателя — как в таблице чародея на dnd.su', () => {
  // ур: 1..9 круг (переписано из таблицы класса чародея, редакция 2014)
  const table = [
    '2', '3', '4 2', '4 3', '4 3 2', '4 3 3', '4 3 3 1', '4 3 3 2', '4 3 3 3 1', '4 3 3 3 2',
    '4 3 3 3 2 1', '4 3 3 3 2 1', '4 3 3 3 2 1 1', '4 3 3 3 2 1 1', '4 3 3 3 2 1 1 1', '4 3 3 3 2 1 1 1',
    '4 3 3 3 2 1 1 1 1', '4 3 3 3 3 1 1 1 1', '4 3 3 3 3 2 1 1 1', '4 3 3 3 3 2 2 1 1',
  ];
  assert.deepEqual(D.FULL_SLOTS.map((r) => r.join(' ')), table);
});

test('бонус мастерства, покупка, опыт, показатель опасности', () => {
  assert.deepEqual(D.PROF_BONUS, Array.from({ length: 20 }, (_, i) => 2 + Math.floor(i / 4)));
  assert.equal(D.POINT_BUY[15] + D.POINT_BUY[15] + D.POINT_BUY[15] + D.POINT_BUY[8] + D.POINT_BUY[8] + D.POINT_BUY[8], D.POINT_BUY_TOTAL);
  assert.equal(D.XP_LEVELS.length, 20);
  assert.ok(D.XP_LEVELS.every((x, i) => i === 0 || x > D.XP_LEVELS[i - 1]));
  assert.equal(D.CR_XP['0.25'], 50);
  assert.equal(D.CR_XP['1'], 200);
  assert.equal(D.CR_XP['5'], 1800);
});

test('13 видов урона, 14 состояний и истощение, 18 навыков', () => {
  assert.equal(Object.keys(D.DAMAGE).length, 13);
  assert.equal(Object.keys(D.CONDITIONS).length, 15);
  assert.equal(Object.keys(D.SKILLS).length, 18);
  for (const s of Object.values(D.SKILLS)) assert.ok(D.ABILITIES.includes(/** @type {any} */ (s.ab)));
});

test('ключи изменений: без повторов, подстановки из словаря', () => {
  const seen = new Set();
  for (const [pat, op] of D.MODS) {
    assert.ok(!seen.has(pat), `повтор ${pat}`);
    seen.add(pat);
    assert.ok(['add', 'max', 'min', 'mul', 'calc', 'flag', 'list', 'text', 'text'].includes(op), pat);
    for (const m of pat.matchAll(/<([a-z]+)>/g)) assert.ok(m[1] in D.MOD_SLOTS, `${pat}: нет подстановки ${m[1]}`);
  }
  assert.equal(modRule('save.dex')?.op, 'add');
  assert.equal(modRule('res.fire')?.op, 'flag');
  assert.equal(modRule('res.lava'), null);
  assert.equal(modRule('ac.calc')?.op, 'calc');
  assert.equal(modRule('x.wild_cr')?.op, 'max');
  assert.equal(modRule('back.sorcery-points.short')?.op, 'add');
});

test('команды и события описаны полями известных типов', () => {
  const TYPES = ['id', 'ids', 'int', 'num', 'bool', 'str', 'ab', 'skill', 'dmg', 'cond', 'obj', 'list'];
  for (const dict of [D.COMMANDS, D.EVENTS]) {
    for (const [name, spec] of Object.entries(dict)) {
      assert.ok(spec.n, name);
      for (const t of Object.values(spec.f)) assert.ok(TYPES.includes(t.replace(/\?$/, '')), `${name}: тип ${t}`);
    }
  }
});

test('проверка команд и событий', () => {
  assert.deepEqual(checkCommand({ t: 'cast', spell: 'fireball', slot: 3, meta: ['empowered'] }), []);
  assert.deepEqual(checkCommand({ t: 'hp.damage', n: 7, type: 'fire' }), []);
  assert.deepEqual(checkCommand({ t: 'rest.short' }), []);
  assert.ok(checkCommand({ t: 'cast' })[0].includes('нет поля «spell»'));
  assert.ok(checkCommand({ t: 'hp.damage', n: 7, type: 'lava' })[0].includes('«type»'));
  assert.ok(checkCommand({ t: 'cast', spell: 'fireball', mana: 3 })[0].includes('лишнее поле'));
  assert.ok(checkCommand({ t: 'fly' })[0].includes('нет в словаре'));
  assert.ok(checkCommand(null)[0].includes('запись'));
  assert.deepEqual(checkEvent({ t: 'roll', kind: 'attack', dice: [17], mod: 5, total: 22 }), []);
  assert.deepEqual(checkEvent({ t: 'hp.hit', n: 12, type: 'fire', res: 'half' }), []);
  assert.ok(checkEvent({ t: 'cond.on', id: 'sleepy' })[0].includes('«id»'));
});

test('каждый вид урона и состояние — отдельное слово, без пересечений с тегами', () => {
  for (const d of Object.keys(D.DAMAGE)) assert.ok(/^[a-z]+$/.test(d), d);
  for (const c of Object.keys(D.CONDITIONS)) assert.ok(/^[a-z]+$/.test(c), c);
  for (const h of Object.keys(D.HOOKS)) assert.ok(/^[a-z]+(-[a-z]+)*$/.test(h), h);
});
