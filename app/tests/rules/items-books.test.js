// Последняя сверка волшебных вещей из остальных книг правил и миров (ведомость items-books, 2026-12-24): по проверке на
// каждую исправленную семью и на каждое новое слово ядра. Числа — из английских книг. Данные: rules/2014/items/check-books.js.

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { rules2014 } from '../../rules/2014/index.js';
import { makeRules } from '../../engine/format/check.js';
import { checkHero } from '../../engine/format/hero.js';
import { apply } from '../../engine/core/apply.js';
import { derive } from '../../engine/core/derive.js';
import { FIXTURE } from '../../stand/sheet/fixture.js';

const real = rules2014();
/** @param {any[]} have @param {any[]} add */
const join = (have, add) => [...have, ...add.filter((x) => !have.some((h) => h.id === x.id))];
const rules = makeRules({ ...real, races: join(FIXTURE.races, real.races || []), backgrounds: join(real.backgrounds || [], FIXTURE.backgrounds), items: join(real.items || [], FIXTURE.items) });
const rec = (/** @type {string} */ id) => rules.items.get(id);
const actOf = (/** @type {string} */ id, /** @type {string} */ a) => rec(id).acts.find((/** @type {any} */ x) => x.id === a || x.id === `${id}-${a}`);
/** Герой-образец с пустой сумкой: чародей 14 уровня. @param {(h: any) => void} [f] */
const hero = (f) => { const h = structuredClone(FIXTURE.hero); h.bag.items = []; f?.(h); return h; };
const sheet = (/** @type {any} */ h, /** @type {any} */ opt = undefined) => derive(h, rules, opt);

/** Команда; vals — что выпадет на костях по очереди, дальше единицы. @param {any} h @param {any} cmd @param {number[]} [vals] */
const run = (h, cmd, vals = []) => {
  let i = 0;
  const r = apply(h, cmd, rules, { src: () => (vals[i++] ?? 1) - 1 });
  assert.equal(r.no, undefined, `${JSON.stringify(cmd)}: ${JSON.stringify(r.no)}`);
  assert.deepEqual(checkHero(r.hero, rules), [], JSON.stringify(cmd));
  return r;
};
const refuse = (/** @type {any} */ h, /** @type {any} */ cmd) => {
  const r = apply(h, cmd, rules, { src: () => 0 });
  assert.ok(r.no, `ждал отказа: ${JSON.stringify(cmd)}`);
  return r.no;
};
/** Дать вещь, надеть, настроить. @param {any} h @param {string} id @param {{slot?: string, att?: boolean, base?: string}} [o] */
const put = (h, id, o = {}) => {
  let r = run(h, { t: 'item.add', id, ...(o.base ? { base: o.base } : {}) });
  const uid = r.out?.uid ?? r.hero.bag.items.at(-1).uid;
  if (o.slot) r = run(r.hero, { t: 'item.wear', uid, slot: o.slot });
  if (o.att) r = run(r.hero, { t: 'item.attune', uid, on: true });
  return { h: r.hero, uid };
};
/** Нажать кнопку вещи. @param {any} h @param {string} act @param {any} [opts] @param {number[]} [vals] */
const press = (h, act, opts = {}, vals = []) => run(h, { t: 'use', act, opts }, vals);
/** Кто призван. */
const who = (/** @type {any} */ h) => (h.state.sum || []).map((/** @type {any} */ x) => x.id);
const has = (/** @type {any} */ s, /** @type {string} */ act) => s.acts.find((/** @type {any} */ a) => a.id === act);
const attackOf = (/** @type {any} */ h, /** @type {string} */ uid) => sheet(h).attacks.find((/** @type {any} */ a) => a.uid === uid);
/** Владение лёгким доспехом чертой. @param {any} h */
const light = (h) => { h.build.lv[3].picks.asi = { feat: 'lightly-armored', ab: { dex: 1 } }; };

// ——— новые слова ядра ———

test('татуировка кровавой ярости: некротический урон лечит на столько же', () => {
  const { h } = put(hero((x) => { x.state.hp.cur = 10; }), 'blood-fury-tattoo', { slot: 'worn', att: true });
  const r = press(h, 'blood-fury-tattoo-p1', {}, [1, 2, 3, 4]);
  assert.equal(r.hero.state.hp.cur, 20, '4к6 = 10 урона, столько же хитов');
});

test('часовой амулет: перед броском атаки выпало 10', () => {
  let { h } = put(hero(), 'clockwork-amulet', { slot: 'neck', att: !!rec('clockwork-amulet').magic.attune });
  const w = put(h, 'dagger', { slot: 'main' });
  h = press(w.h, 'clockwork-amulet-l1').hero;
  let r = run(h, { t: 'attack', with: w.uid, mode: 'hit' }, [19]);
  assert.equal(r.hero.log.at(-1).total, 10 + attackOf(h, w.uid).hit);
  r = run(r.hero, { t: 'attack', with: w.uid, mode: 'hit' }, [19]);
  assert.equal(r.hero.log.at(-1).total, 19 + attackOf(h, w.uid).hit, 'только один бросок');
});

test('оружие, которое возвращается в руку: брошенное не лежит на земле', () => {
  for (const [id, base] of [['blade-of-broken-mirrors-dormant', 'dagger'], ['dwarven-thrower', 'warhammer'], ['elven-thrower', 'spear']]) {
    const w = put(hero(), id, { slot: 'main', base });
    w.h.bag.items[0].att = true;
    const row = attackOf(w.h, w.uid);
    assert.equal(row.returns, true, id);
    const r = run(w.h, { t: 'attack', with: w.uid, mode: 'hit', throw: true }, [15]);
    assert.ok(!r.hero.bag.items.find((/** @type {any} */ x) => x.uid === w.uid).away, id);
  }
});

test('когти копателя: сам выбираешь, сколько костей хитов потратить', () => {
  const { h } = put(hero((x) => { x.state.hp.cur = 5; }), 'delvers-claws', { slot: 'hands', att: true });
  const no = refuse(h, { t: 'use', act: 'delvers-claws-k1' });
  assert.deepEqual(no.need.from, [1, 2, 3]);
  const r = press(h, 'delvers-claws-k1', { n: 2 }, [3, 4]);
  assert.equal(r.hero.state.hp.cur, 5 + 7 + sheet(h).mod.con);
  assert.deepEqual(r.hero.state.hd, { 6: 2 });
});

test('колода многих вещей: две разные карты действуют вместе', () => {
  let { h } = put(hero(), 'deck-of-many-things', { slot: 'main' });
  const gift = rec('deck-of-many-things').acts.find((/** @type {any} */ a) => a.eff?.many).id;
  const cha = sheet(h).scores.cha;
  h = press(h, gift, { way: 'star-cha' }).hero;
  h = press(h, gift, { way: 'euryale' }).hero;
  assert.equal(sheet(h).scores.cha, cha + 2);
  assert.equal(h.state.act.filter((/** @type {any} */ a) => a.id === gift).length, 2);
});

test('шкура дикого стража: в облике ум свой, доспех и его +1, +2, +3 остаются', () => {
  for (const [s, n] of /** @type {[string, number][]} */ ([['dormant', 1], ['awakened', 2], ['exalted', 3]])) {
    const id = `hide-of-the-feral-guardian-${s}`;
    const { h } = put(hero(light), id, { slot: 'armor', att: true });
    const r = press(h, `${id}-cast-polymorph`).hero;
    const f = sheet(r).form;
    assert.deepEqual([f.id, f.kind], ['giant-owl', 'shapes']);
    assert.equal(sheet(r).scores.cha, sheet(h).scores.cha, 'Харизма своя');
    const owl = rules.creatures.get('giant-owl');
    assert.equal(f.ac, owl.ac + n, 'КД облика + доспех');
    assert.equal(f.attacks[0].hit, owl.actions[0].hit + n);
    refuse(r, { t: 'use', act: `${id}-cast-polymorph` });
  }
});

test('шлем богов: хранит заклинание одного бога, прежнее стирается', () => {
  let { h } = put(hero(), 'helm-of-the-gods', { slot: 'head', att: true });
  h = press(h, 'helm-of-the-gods-k1', { way: 'heliod' }).hero;
  assert.ok(has(sheet(h), 'helm-of-the-gods-cast-guiding-bolt'));
  assert.ok(!has(sheet(h), 'helm-of-the-gods-cast-identify'));
  h = press(h, 'helm-of-the-gods-k1', { way: 'thassa' }).hero;
  assert.ok(!has(sheet(h), 'helm-of-the-gods-cast-guiding-bolt'));
  h = press(h, 'helm-of-the-gods-cast-identify').hero;
  assert.equal(Object.values(sheet(h).charges)[0].left, 2, 'заряд потрачен');
});

// ——— числа и условия ———

test('молот рунного фокуса: +3 только в круге рун', () => {
  const w = put(hero(), 'hammer-of-runic-focus', { slot: 'both', att: true });
  const was = attackOf(w.h, w.uid).hit;
  assert.equal(attackOf(press(w.h, 'hammer-of-runic-focus-p1').hero, w.uid).hit, was + 3);
});

test('ножницы судьбы: 19 критует только по той цели, которой обрезали нити', () => {
  const w = put(hero(), 'fate-cutter-shears', { slot: 'main', att: true });
  assert.equal(attackOf(w.h, w.uid).crit, 20);
  const a = actOf('fate-cutter-shears', 'k1');
  assert.deepEqual([a.use, a.eff.mods[0]], [{ n: 1, on: 'dawn' }, { k: 'crit.range', v: 19, if: 'foe:fate-cutter-shears-k1' }]);
});

test('разумный молот: лишние 2к6 на половине хитов только у возвышенного, заклинания у каждого свои, Сл 17', () => {
  const g = rec('grovelthrash-exalted');
  assert.ok(g.mods.some((/** @type {any} */ m) => m.k === 'dmg.dice.weapon' && m.v === '2d6' && m.if === 'hp:half'));
  for (const s of ['earthquake', 'meld-into-stone', 'stone-shape']) assert.deepEqual([actOf('grovelthrash-exalted', `cast-${s}`).use, actOf('grovelthrash-exalted', `cast-${s}`).dc], [{ n: 1, on: 'dawn' }, 17]);
  assert.ok(sheet(put(hero(), 'grovelthrash-awakened', { slot: 'both', att: true }).h).speed.burrow > 0);
});

test('рунные ключи гильдий призывают своё существо', () => {
  for (const [g, c] of [['azorius', 'giant-eagle'], ['golgari', 'giant-scorpion'], ['gruul', 'rhinoceros']]) {
    const { h } = put(hero(), `${g}-keyrune`);
    h.bag.items[0].att = true; // настройка — только члену гильдии
    assert.deepEqual(who(press(h, `${g}-keyrune-b1`).hero), [c], g);
  }
});
