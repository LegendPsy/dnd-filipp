// Что может поднять класс доспеха (core/acups.js, Алексей 2026-12-13). Числа сверены с «Книгой игрока» 2014 (dnd.su):
// Щит +5 до начала вашего хода; укрытие наполовину +2, на три четверти +5; щит +2; кольчуга 16 без Ловкости;
// стиль «Оборона» +1 в доспехе; Оборонительный дуэлянт: +бонус мастерства к КД против одной рукопашной атаки;
// Щит веры +2; Доспехи мага 13 + Ловкость без доспеха.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { makeRules } from '../../engine/format/check.js';
import { checkHero } from '../../engine/format/hero.js';
import { apply } from '../../engine/core/apply.js';
import { derive } from '../../engine/core/derive.js';
import { acUps } from '../../engine/core/acups.js';
import { rules2014 } from '../../rules/2014/index.js';
import { testSorcerer } from '../rules/test-sorcerer.js';
import { blankSorcerer } from '../rules/helpers.js';

const rules = makeRules(rules2014());

/** @param {any} r @param {string} kind @param {string} id */
const find = (r, kind, id) => r.ups.find((/** @type {any} */ u) => u.kind === kind && u.id === id);

/** Воин 1 уровня, вариант человека с чертой «Оборонительный дуэлянт», Ловкость 16. @param {any[]} items */
function fighter(items) {
  const h = blankSorcerer('x');
  h.build.race = 'human-variant';
  h.build.base = { str: 15, dex: 15, con: 14, int: 8, wis: 10, cha: 8 };
  h.build.picks = { 'variant-human-asi': { str: 1, dex: 1 }, 'variant-human-feat': 'defensive-duelist', 'variant-human-skill': 'arcana', 'variant-human-language': 'elvish' };
  h.build.lv = [{ cls: 'fighter', hp: 'max', picks: { 'fighter-skills': ['athletics', 'perception'], 'fighter-style': 'defense' } }];
  h.bag.items = items;
  assert.deepEqual(checkHero(h, rules), []);
  return h;
}

test('чародей: Щит реакцией, укрытие, Уклонение; числа — как в листе', () => {
  const h = testSorcerer();
  const r = acUps(h, rules);
  assert.equal(r.now, 12);
  const sh = find(r, 'spell', 'shield');
  assert.ok(sh, 'Щит найден среди заклинаний');
  assert.equal(sh.cost, 'reaction');
  assert.equal(sh.ac, 17);
  assert.equal(find(r, 'basic', 'cover-half').ac, 14);
  assert.equal(find(r, 'basic', 'cover-three').ac, 17);
  assert.equal(find(r, 'hard', 'dodge').ac, null, 'Уклонение не меняет КД, но в списке «попасть труднее»');
  assert.equal(find(r, 'spell', 'fireball'), undefined, 'заклинание без защиты в список не попадает');
  // укрытие одно: за укрытием наполовину «три четверти» даёт 17, а не 19; встал — наполовину больше не считается
  const half = apply(h, { t: 'use', act: 'cover-half' }, rules, { src: () => 9 });
  assert.equal(half.no, undefined, half.no?.n);
  assert.equal(derive(half.hero, rules).ac, 14);
  const rh = acUps(half.hero, rules);
  assert.equal(find(rh, 'basic', 'cover-half').on, true);
  assert.equal(find(rh, 'basic', 'cover-three').ac, 17);
  const three = apply(half.hero, { t: 'use', act: 'cover-three' }, rules, { src: () => 9 });
  assert.equal(derive(three.hero, rules).ac, 17);
  assert.deepEqual(three.hero.state.act.map((/** @type {any} */ a) => a.id), ['cover-three']);
  // Щит наложен — пункт «уже действует», КД листа 17
  const cast = apply(h, { t: 'cast', spell: 'shield', slot: 1 }, rules, { src: () => 9 });
  assert.equal(cast.no, undefined, cast.no?.n);
  const r2 = acUps(cast.hero, rules);
  assert.equal(r2.now, 17);
  assert.equal(find(r2, 'spell', 'shield').on, true);
});

test('воин: щит и доспех в сумке, Оборона без доспеха, дуэлянт словами', () => {
  const h = fighter([{ uid: 'a', id: 'shield' }, { uid: 'b', id: 'chain-mail' }, { uid: 'c', id: 'ring-of-protection' }, { uid: 'd', id: 'rapier', eq: 'main' }]);
  const r = acUps(h, rules);
  assert.equal(r.now, 13, '10 + Ловкость 3');
  const shield = find(r, 'item', 'a');
  assert.deepEqual([shield.ac, shield.slot, shield.cost], [15, 'shield', 'action']);
  const mail = find(r, 'item', 'b');
  assert.deepEqual([mail.ac, mail.cost], [17, 'out'], 'кольчуга 16 и Оборона +1; надевается вне боя');
  const ring = find(r, 'item', 'c');
  assert.deepEqual([ring.ac, ring.attune, ring.cost], [14, true, 'out'], 'кольцо защиты: надеть и настроиться');
  const duel = find(r, 'act', 'defensive-duelist-parry');
  assert.deepEqual([duel.ac, duel.plus, duel.cost], [null, 2, 'reaction']);
  const def = find(r, 'when', 'defense');
  assert.deepEqual([def.plus, def.note], [1, 'когда на вас доспех']);
  // взял щит — КД как обещано, пункт щита ушёл
  const worn = apply(h, { t: 'item.wear', uid: 'a', slot: 'shield' }, rules, { src: () => 9 });
  assert.equal(derive(worn.hero, rules).ac, 15);
  assert.equal(find(acUps(worn.hero, rules), 'item', 'a'), undefined);
});

test('Доспехи мага без доспеха; Щит веры от паладина поднимает КД листа', () => {
  const h = testSorcerer();
  h.build.lv[0].picks['sorcerer-spells'] = ['chaos-bolt', 'mage-armor'];
  const r = acUps(h, rules);
  const ma = find(r, 'spell', 'mage-armor');
  assert.deepEqual([ma.ac, ma.cost], [15, 'action'], '13 + Ловкость 2');
  const other = apply(h, { t: 'eff.add', spell: 'shield-of-faith', by: 'паладин' }, rules, { src: () => 9 });
  assert.equal(other.no, undefined, other.no?.n);
  assert.equal(derive(other.hero, rules).ac, 14);
});
