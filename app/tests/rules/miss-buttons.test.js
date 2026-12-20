// Умения «после промаха»: каждое должно иметь кнопку под броском атаки (Алексей 2026-12-19), а не лежать мёртвым грузом.
// Первая проверка находит ВСЕ умения со словом miss в «когда» и требует, чтобы экран знал, что с ними делать (hook).
// Остальные — по книге: Мастер дуэлянт, Странствующая стрела, Охотничья ярость, Самонаводящиеся удары.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { makeRules } from '../../engine/format/check.js';
import { derive } from '../../engine/core/derive.js';
import { apply } from '../../engine/core/apply.js';
import { offers, AFTER_ROLL } from '../../engine/core/offers.js';
import { standInBundle, walk } from './helpers.js';

const bundle = standInBundle();
const rules = makeRules(bundle);

/** Умения, которые после промаха сами что-то делают без кнопки или не к промаху атаки. */
/** Пока без кнопки, и почему. Самонаводящиеся удары получили кнопку, когда у Психического клинка появилась строка атаки. */
/** @type {Record<string, string>} */
const BLOCKED = {};
const HOOKS_OK = new Set(['reroll-fail', 'new-attack', ...AFTER_ROLL]);

test('все умения «после промаха» имеют кнопку под броском (hook)', () => {
  const found = [];
  for (const [id, rec] of rules.acts) {
    const a = rec.a;
    const whens = [].concat(a.when ?? []).flatMap((w) => String(w).split(','));
    if (!whens.includes('miss') && !whens.includes('spell-miss')) continue;
    found.push(id);
    // заряд «при промахе» (Стрела-молния) срабатывает сам: cost auto
    if (a.cost === 'auto' || id in BLOCKED) continue;
    assert.ok(HOOKS_OK.has(a.hook), `«${a.n || id}» (${id}): после промаха нет кнопки — задайте hook (${[...HOOKS_OK].join(', ')})`);
  }
  for (const id of ['master-duelist', 'curving-shot', 'stalkers-flurry', 'homing-strikes', 'unerring-accuracy', 'focused-aim', 'stroke-of-luck', 'mm-seeking']) {
    assert.ok(found.includes(id), `${id} должен попасть в список`);
  }
});

/** Лист героя класса cls архетипа sub на уровне L с оружием. @param {string} sub @param {string} cls @param {number} L @param {any[]} items */
function hero(sub, cls, L, items) {
  /** @type {any} */
  let out = null;
  walk(sub, bundle, (/** @type {number} */ lvl, /** @type {any} */ h) => { if (lvl === L) out = structuredClone(h); }, cls);
  out.bag.items = items;
  return out;
}
const dice = (/** @type {number[]} */ vals) => { let i = 0; return () => (vals[i++] ?? 10) - 1; };
const BOW = [{ uid: 'lb', id: 'longbow', n: 1, eq: 'main' }, { uid: 'ar', id: 'arrow', n: 20 }];
const FIGHT = [{ t: 'fight.start' }, { t: 'turn.start' }];
const SWORD = [{ uid: 'ls', id: 'longsword', n: 1, eq: 'main' }];

/** Промах атакой: бросок и предложения. */
function missed(h, w, vals = [2]) {
  const atk = apply(h, { t: 'attack', with: w }, rules, { src: dice(vals) });
  assert.equal(atk.no, undefined, JSON.stringify(atk.no));
  const roll = atk.out.attack.roll;
  return { h: atk.hero, roll, list: offers(atk.hero, { t: 'miss', with: w, roll }, rules).list };
}

test('Мастер дуэлянт: после промаха переброс к20 с преимуществом (лучший из двух), раз до короткого отдыха', () => {
  const h = hero('swashbuckler', 'rogue', 17, SWORD);
  const m = missed(h, 'ls', [2]);
  const o = m.list.find((x) => x.id === 'master-duelist');
  assert.ok(o?.can, 'предложено');
  const re = apply(m.h, { t: 'reroll', roll: m.roll, via: 'master-duelist' }, rules, { src: dice([5, 18]) });
  assert.equal(re.no, undefined, JSON.stringify(re.no));
  const e = re.hero.log.find((x) => x.id === m.roll);
  assert.equal(e.dice[0].v, 18, 'лучший из двух новых к20');
  // раз до короткого отдыха
  const again = apply(re.hero, { t: 'reroll', roll: m.roll, via: 'master-duelist' }, rules, { src: dice([5, 18]) });
  assert.ok(again.no, 'второй раз нельзя');
});

test('Странствующая стрела: только к промаху из короткого или длинного лука, бонусным действием; даёт новую атаку', () => {
  const h = hero('arcane-archer', 'fighter', 7, [...BOW, ...SWORD]);
  let fh = h;
  for (const c of FIGHT) fh = apply(fh, c, rules).hero;
  const bow = missed(fh, 'longbow');
  const o = bow.list.find((x) => x.id === 'curving-shot');
  assert.ok(o?.can, 'после промаха из лука предложено');
  const r = apply(bow.h, { t: 'use', act: 'curving-shot' }, rules);
  assert.equal(r.no, undefined, JSON.stringify(r.no));
  assert.equal(r.hero.state.turn.used.bonus, 1, 'бонусное действие потрачено');
  const sw = missed(h, 'ls');
  assert.ok(!sw.list.some((x) => x.id === 'curving-shot'), 'к мечу не предлагается');
});

test('Охотничья ярость: после промаха оружием, раз в ход', () => {
  const h = hero('gloom-stalker', 'ranger', 11, [...BOW, ...SWORD]);
  const m = missed(h, 'longbow');
  const o = m.list.find((x) => x.id === 'stalkers-flurry');
  assert.ok(o?.can, 'предложено');
  const r = apply(m.h, { t: 'use', act: 'stalkers-flurry' }, rules);
  assert.equal(r.no, undefined, JSON.stringify(r.no));
  const second = offers(r.hero, { t: 'miss', with: 'longbow', roll: m.roll }, rules).list.find((x) => x.id === 'stalkers-flurry');
  assert.ok(!second?.can, 'второй раз за ход нельзя');
});

test('Самонаводящиеся удары: кнопка после промаха Психическим клинком, не другим оружием', () => {
  const h = hero('soulknife', 'rogue', 9, SWORD);
  const sh = derive(h, rules);
  assert.ok(sh.attacks.some((x) => x.with === 'psychic-blade'), 'у Психического клинка есть строка атаки');
  const blade = missed(h, 'psychic-blade').list.find((x) => x.id === 'homing-strikes');
  assert.ok(blade?.can, `после промаха клинком кнопка есть: ${JSON.stringify(blade)}`);
  const sword = missed(h, 'ls').list.find((x) => x.id === 'homing-strikes');
  assert.ok(!sword?.can, 'после промаха мечом кнопки нет');
  // и само ядро не принимает кость к броску другой атаки, даже если команда пришла по номеру броска
  const m = missed(h, 'ls');
  const r = apply(m.h, { t: 'use', act: 'homing-strikes', opts: { roll: m.roll } }, rules);
  assert.equal(r.no?.code, 'not-this', JSON.stringify(r.no));
  const b = missed(h, 'psychic-blade');
  assert.equal(apply(b.h, { t: 'use', act: 'homing-strikes', opts: { roll: b.roll } }, rules).no, undefined);
});
