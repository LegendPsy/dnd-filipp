// «ДВОЙНИК» ПО ВСЕМ ПАССИВНЫМ ОБЕЩАНИЯМ (Алексей 2026-12-28: проверять «особенно пассивные правила»). Каждая прибавка каждой записи
// (класс, подкласс, вариант, раса, черта, предыстория, вещь, заклинание, состояние) есть хотя бы в одном положении героя: с ней и без неё
// герой разный, или лист о ней спрашивает, или её читает окно из tests/helpers/promise-kinds.js. Как считается — tests/helpers/promise-twin.js.
//
// ЧТО ДЕЛАТЬ, ЕСЛИ УПАЛО. «пусто»: прибавка не доходит до героя — ошибка в условии, в ключе или в ядре. «нет героя»: положение не собралось,
// научите scenes() его собирать. Разобранное и верное — в KNOWN, с причиной.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { modRule } from '../../engine/format/check.js';
import { MODS } from '../../engine/format/dict.js';
import { KINDS, ASKED } from '../helpers/promise-kinds.js';
import { rollInfo } from '../../engine/core/rolls.js';
import { derive } from '../../engine/core/derive.js';
import { itemHero } from '../helpers/item-hero.js';
import { B, R, passAll } from '../helpers/promise-twin.js';

/** Разобранные руками случаи: «запись вид» → почему так и надо. @type {Record<string, string>} */
const KNOWN = {
  'sub:alchemist/alchemical-savant dmg.spell': 'инструментов алхимика в сумке нет: прибавка ждёт их; как только они в сумке, лист прибавляет сам (соседняя строка той же записи)',
  'sub:alchemist/alchemical-savant heal.spell': 'то же о лечении',
};
const engine = new URL('../../engine/', import.meta.url);
const read = (/** @type {string} */ f) => fs.readFileSync(new URL(f, engine), 'utf8');

/** @type {ReturnType<typeof passAll>} */
let all = [];
const say = (/** @type {typeof all[0]} */ x) => `${x.key}${x.on ? ` (${x.on})` : ''}: ${x.k}${x.if ? ` если ${x.if}` : ''} — ${x.out}`;

test('каждая прибавка доходит до героя', () => {
  all = passAll(() => true);
  assert.ok(all.length > 4500, `прибавок ${all.length}: обход что-то потерял`);
  assert.deepEqual(all.filter((x) => x.out === 'пусто' || x.out === 'нет героя').map(say), []);
});

test('прибавку с условием, которого лист не знает, игроку называет окно', () => {
  const wait = all.filter((x) => x.out === 'ждёт');
  const lost = wait.filter((x) => {
    if (KNOWN[`${x.key} ${x.k}`]) return false;
    const row = ASKED.find(([re]) => re.test(x.k));
    if (!row) return true;
    const word = row[3] === 'условие' ? String(x.if).split(' & ').at(-1)?.trim() || '' : row[3];
    return !read(row[2]).includes(word);
  });
  assert.deepEqual(lost.map(say), [], 'условие знает только стол, а ни одно окно о нём не говорит');
  for (const k of Object.keys(KNOWN)) assert.ok(wait.some((x) => `${x.key} ${x.k}` === k), `${k}: исключение больше не нужно, уберите его`);
});

test('прибавку, от которой числа не меняются, читает названное окно', () => {
  const pat = (/** @type {string} */ k) => MODS.find(([, , n]) => n === modRule(k)?.n)?.[0];
  const own = new Set(KINDS.filter(([, , file]) => file).flatMap(([k]) => k));
  assert.deepEqual(all.filter((x) => x.out === 'слышна' && !own.has(pat(x.k.replace(/\$[\w.-]+/, 'fire')) || '')).map(say), []);
});

test('двойник ловит пустое обещание', () => {
  const feat = B.feats.find((/** @type {any} */ f) => f.id === 'alert'), was = feat.mods;
  feat.mods = [...was, { k: 'atk.weapon', v: 1, if: 'armor:heavy & armor:none' }];
  try {
    const got = passAll((/** @type {any} */ row) => row.key === 'feat:alert');
    assert.equal(got.find((x) => x.k === 'atk.weapon')?.out, 'пусто');
    assert.ok(got.filter((x) => x.k !== 'atk.weapon').every((x) => x.out !== 'пусто'));
  } finally { feat.mods = was; }
});

test('«+2 к атаке по конструктам»: окно атаки спрашивает, и «да» прибавляет', () => {
  const h = itemHero('mace-of-smiting');
  Object.assign(h.bag.items[0], { base: 'mace', eq: 'main', rdy: true });
  const s = /** @type {any} */ (derive(h, R)), attack = s.attacks.find((/** @type {any} */ x) => x.uid === 't1');
  /** @type {import('../../engine/core/rolls.js').RollQuery} */
  const q = { kind: 'attack', attack };
  const off = rollInfo(s, q), on = rollInfo(s, { ...q, yes: ['target:construct'] });
  assert.deepEqual(off.hints.map((/** @type {any} */ x) => x.ask), [['target:construct']]);
  assert.equal(on.mod - off.mod, 2);
});
