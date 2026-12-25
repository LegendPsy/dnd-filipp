// Эффект на выбранную цель, которой может быть и сам заклинатель (Доспехи мага, Ускорение, Дубовая кора):
// приложение спрашивает «на себя или нет», и наложенное на себя меняет числа листа.
// Ошибка 2026-12-20: Доспехи мага («касанием, одно существо») молча считались наложенными на другого — КД 12 вместо 15.
// Проверки идут на НАСТОЯЩИХ правилах rules/2014: у бумажной копии заклинания в tests/format/paper не было поля tgt,
// и проверка КД с Доспехами мага проходила, хотя в приложении КД не менялся.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { makeRules } from '../../engine/format/check.js';
import { apply } from '../../engine/core/apply.js';
import { derive } from '../../engine/core/derive.js';
import { mayBeSelf } from '../../engine/core/actions.js';
import { rules2014 } from '../../rules/2014/index.js';
import { testSorcerer } from '../rules/test-sorcerer.js';

const rules = makeRules(rules2014());

/** Тестовый чародей (Лов 14, КД 12) с Доспехами мага и Ускорением. */
function hero() {
  const h = testSorcerer();
  h.build.lv[0].picks['sorcerer-spells'] = ['chaos-bolt', 'mage-armor'];
  h.build.lv[4].picks['sorcerer-spells'] = ['haste'];
  return h;
}
/** @param {any} h @param {any} cmd */
const ok = (h, cmd) => {
  const r = apply(h, cmd, rules, { src: () => 9 });
  assert.equal(r.no, undefined, r.no?.n);
  return r.hero;
};

test('Доспехи мага: спрашивают «на кого»; на себя — КД 13 + Ловкость, на другого — КД героя прежний', () => {
  const h = hero();
  assert.equal(derive(h, rules).ac, 12);
  const ask = apply(h, { t: 'cast', spell: 'mage-armor', slot: 1 }, rules, { src: () => 9 });
  assert.equal(ask.no?.code, 'need');
  assert.equal(ask.no.need.field, 'self');
  assert.deepEqual(ask.no.need.from, [true, false]);
  assert.equal(ask.no.need.words, undefined, 'одна цель: «На себя / На другое существо»');
  assert.equal(derive(ok(h, { t: 'cast', spell: 'mage-armor', slot: 1, opts: { self: true } }), rules).ac, 15);
  const other = ok(h, { t: 'cast', spell: 'mage-armor', slot: 1, opts: { self: false } });
  assert.equal(derive(other, rules).ac, 12);
  assert.ok(other.state.act.some((/** @type {any} */ a) => a.id === 'mage-armor'), 'эффект в «Уже действует» всё равно есть');
});

test('Доспехи мага не работают в доспехе, а со щитом складываются', () => {
  const h = ok(hero(), { t: 'cast', spell: 'mage-armor', slot: 1, opts: { self: true } });
  const shield = structuredClone(h);
  shield.bag.items.push({ uid: 's1', id: 'shield', eq: 'shield' });
  assert.equal(derive(shield, rules).ac, 17, '13 + Лов 2 + щит 2');
  const leather = structuredClone(h);
  leather.bag.items.push({ uid: 'a1', id: 'leather-armor', eq: 'armor' });
  assert.equal(derive(leather, rules).ac, 13, 'кожаный доспех 11 + Лов 2, Доспехи мага не считаются');
});

test('Ускорение на себя поднимает КД на 2, на другого — нет', () => {
  const h = hero();
  assert.equal(apply(h, { t: 'cast', spell: 'haste', slot: 3 }, rules, { src: () => 9 }).no?.code, 'need');
  assert.equal(derive(ok(h, { t: 'cast', spell: 'haste', slot: 3, opts: { self: true } }), rules).ac, 14);
  assert.equal(derive(ok(h, { t: 'cast', spell: 'haste', slot: 3, opts: { self: false } }), rules).ac, 12);
});

test('у каждого заклинания, чей эффект может лечь на заклинателя, есть способ наложить его на себя', () => {
  // эффект на выбранную цель без вопроса «на кого» считается наложенным на другого: такого быть не должно,
  // разве что в данных прямо сказано «только на других» (tgt.self: false)
  const lost = [];
  for (const sp of rules.spells.values()) {
    const e = sp.eff;
    if (!e || !sp.tgt || sp.range === 'self' || sp.tgt.self === 'only' || sp.tgt.self === false) continue;
    if (e.caster || e.foe || e.them || e.hit || sp.form || sp.area || sp.save || sp.atk) continue;
    if (!mayBeSelf(sp, true) && !e.pick) lost.push(sp.id);
  }
  assert.deepEqual(lost, []);
});

test('Охраняющая связь — только на другое существо: «на кого» не спрашивается', () => {
  const sp = rules.spells.get('warding-bond');
  assert.equal(sp.tgt.self, false);
  assert.equal(mayBeSelf(sp, true), false);
});
