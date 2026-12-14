// Удобства по образцу Foundry (2026-12-12): любимые наверху листа, история бросков, эффекты от других,
// объяснение сопротивлений при уроне, вместилища и ноша.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { rules2014 } from '../../rules/2014/index.js';
import { makeRules } from '../../engine/format/check.js';
import { checkHero } from '../../engine/format/hero.js';
import { checkEvent, checkCommand } from '../../engine/format/messages.js';
import { apply } from '../../engine/core/apply.js';
import { derive } from '../../engine/core/derive.js';
import { loadOf } from '../../engine/core/load.js';
import { FIXTURE } from '../../stand/sheet/fixture.js';

const real = rules2014();
/** @param {any[]} have @param {any[]} add */
const join = (have, add) => [...have, ...add.filter((x) => !have.some((h) => h.id === x.id))];
const rules = makeRules({
  ...real,
  races: join(FIXTURE.races, real.races || []),
  backgrounds: join(real.backgrounds || [], FIXTURE.backgrounds),
  items: join(real.items || [], FIXTURE.items),
});
const hero = () => structuredClone(FIXTURE.hero);
/** @param {any} h @param {any} cmd @param {any} [env] */
const ok = (h, cmd, env) => {
  assert.deepEqual(checkCommand(cmd), [], cmd.t);
  const r = apply(h, cmd, rules, env);
  assert.equal(r.no, undefined, JSON.stringify(r.no));
  for (const e of r.events) assert.deepEqual(checkEvent(e), [], e.t);
  assert.deepEqual(checkHero(r.hero, rules), []);
  return r;
};
/** @param {any} h @param {any} cmd */
const no = (h, cmd) => {
  const r = apply(h, cmd, rules);
  assert.ok(r.no, `ждал отказ: ${cmd.t}`);
  return r.no;
};
/** @param {any} h @param {string} uid */
const item = (h, uid) => h.bag.items.find((/** @type {any} */ x) => x.uid === uid);
/** Герой с вещами: рюкзак, мешок, сумка хранения, переносная дыра. @param {string[]} ids */
const withItems = (ids) => {
  let h = hero();
  for (const id of ids) h = ok(h, { t: 'item.add', id }).hero;
  return h;
};
/** uid последней вещи с этим id. @param {any} h @param {string} id */
const uidOf = (h, id) => [...h.bag.items].reverse().find((/** @type {any} */ x) => x.id === id).uid;

// ——— 1. любимые ———

test('pin: закрепить до шести, убрать, повтор и седьмое — отказ «что сделать»', () => {
  let h = hero();
  const list = [['spell', 'fire-bolt'], ['atk', 'light-crossbow'], ['skill', 'stealth'], ['save', 'dex'], ['item', 't3'], ['act', 'dodge']];
  for (const [k, id] of list) h = ok(h, { t: 'pin', k, id, on: true }).hero;
  assert.deepEqual(h.prefs.pins.map((/** @type {any} */ p) => p.id), list.map((x) => x[1]));
  assert.equal(no(h, { t: 'pin', k: 'skill', id: 'arcana', on: true }).code, 'full');
  assert.equal(no(h, { t: 'pin', k: 'skill', id: 'stealth', on: true }).code, 'same');
  assert.equal(no(h, { t: 'pin', k: 'nope', id: 'x', on: true }).code, 'bad');
  const r = ok(h, { t: 'pin', k: 'skill', id: 'stealth', on: false });
  assert.deepEqual(r.events, [{ t: 'pin', k: 'skill', id: 'stealth', on: false }]);
  assert.equal(r.hero.prefs.pins.length, 5);
  let e = r.hero;
  for (const p of [...e.prefs.pins]) e = ok(e, { t: 'pin', k: p.k, id: p.id, on: false }).hero;
  assert.equal(e.prefs, undefined, 'последнее убрали — привычки пустые не храним');
});

// ——— 3. история бросков ———

test('журнал бросков: что бросали (характеристика, навык) и когда нажато', () => {
  const r = ok(hero(), { t: 'roll.check', ab: 'dex', skill: 'stealth' }, { now: 1765530000000 });
  const e = r.hero.log.at(-1);
  assert.equal(e.skill, 'stealth');
  assert.equal(e.ab, 'dex');
  assert.equal(e.at, 1765530000000);
  const s = ok(r.hero, { t: 'roll.save', ab: 'wis' });
  assert.equal(s.hero.log.at(-1).ab, 'wis');
  assert.equal(s.hero.log.at(-1).at, undefined, 'без времени от экрана ядро часов не смотрит');
});

// ——— 4. эффекты от других ———

test('eff.add: Благословение от жреца даёт к4 к атакам и спасброскам, концентрацию держит не герой', () => {
  const h0 = hero();
  const before = derive(h0, rules);
  const r = ok(h0, { t: 'eff.add', spell: 'bless', by: 'Жрец Мира' });
  const a = r.hero.state.act.find((/** @type {any} */ x) => x.src === 'other');
  assert.equal(a.spell, 'bless');
  assert.equal(a.by, 'Жрец Мира');
  assert.equal(a.held, true);
  assert.equal(a.left, '1 min');
  assert.equal(a.conc, undefined);
  assert.equal(r.hero.state.conc ?? null, null, 'своя концентрация героя не занята');
  const sh = derive(r.hero, rules);
  assert.ok(sh.changes.get('save.all').some((/** @type {any} */ e) => e.src.id === 'bless'), 'спасброски получили к4');
  assert.ok(!before.changes.get('save.all').some((/** @type {any} */ e) => e.src.id === 'bless'));
  // то же заклинание второй раз не складывается
  const r2 = ok(r.hero, { t: 'eff.add', spell: 'bless', by: 'Паладин' });
  assert.equal(r2.hero.state.act.filter((/** @type {any} */ x) => x.src === 'other').length, 1);
  // урон не проверяет чужую концентрацию
  const hit = ok(r2.hero, { t: 'hp.damage', n: 10, type: 'slash' });
  assert.equal(hit.out.conc, undefined);
  // кнопка «Закончить»
  const end = ok(hit.hero, { t: 'act.end', id: 'o-bless' });
  assert.ok(!(end.hero.state.act || []).some((/** @type {any} */ x) => x.src === 'other'));
});

test('eff.add: Щит веры +2 к КД; свой эффект словами; срок кончается в бою раундами', () => {
  const h0 = hero();
  const ac0 = derive(h0, rules).ac;
  const r = ok(h0, { t: 'eff.add', spell: 'shield-of-faith', by: 'Паладин' });
  assert.equal(derive(r.hero, rules).ac, ac0 + 2);
  const t = ok(r.hero, { t: 'eff.add', n: 'Проклятие ведьмы: помеха на проверки Силы' });
  const x = t.hero.state.act.find((/** @type {any} */ a) => a.src === 'other' && !a.spell);
  assert.equal(x.id, 'o1');
  assert.equal(derive(t.hero, rules).ac, ac0 + 2, 'эффект словами цифр не меняет');
  assert.equal(no(t.hero, { t: 'eff.add' }).code, 'bad');
  assert.equal(no(t.hero, { t: 'eff.add', spell: 'no-such-spell' }).code, 'none');
  // продолжительный отдых: 10 минут Щита веры прошли
  const rest = ok(t.hero, { t: 'rest.long' });
  assert.ok(!(rest.hero.state.act || []).some((/** @type {any} */ a) => a.spell === 'shield-of-faith'));
});

// ——— 5. сопротивления при уроне ———

test('hp.damage: сопротивление огню у тифлинга — урон вдвое и откуда оно', () => {
  const r = ok(hero(), { t: 'hp.damage', n: 11, type: 'fire' });
  assert.equal(r.out.taken, 5);
  assert.equal(r.out.def.k, 'res');
  assert.equal(r.out.def.type, 'fire');
  assert.ok(r.out.def.from.length >= 1, `источник назван: ${JSON.stringify(r.out.def)}`);
  const s = ok(hero(), { t: 'hp.damage', n: 11, type: 'cold' });
  assert.equal(s.out.taken, 11);
  assert.equal(s.out.def, undefined);
  const sh = derive(hero(), rules);
  assert.deepEqual(sh.defense.from['res.fire'], r.out.def.from);
});

// ——— 8. вместилища ———

test('item.put: стрелы в колчан, вещь в рюкзак, достать; вес и вместимость', () => {
  let h = withItems(['backpack', 'quiver', 'arrow']);
  const pack = uidOf(h, 'backpack');
  const quiver = uidOf(h, 'quiver');
  const arrows = uidOf(h, 'arrow');
  h = ok(h, { t: 'item.n', uid: arrows, n: 20 }).hero;
  h = ok(h, { t: 'item.put', uid: arrows, into: quiver }).hero;
  assert.equal(item(h, arrows).in, quiver);
  // в колчан — только боеприпасы и не больше 20
  assert.match(no(h, { t: 'item.put', uid: 't3', into: quiver }).n, /боеприпасы/);
  // кинжалы в рюкзак, колчан со стрелами тоже в рюкзак
  h = ok(h, { t: 'item.put', uid: 't3', into: pack }).hero;
  const r = ok(h, { t: 'item.put', uid: quiver, into: pack });
  assert.deepEqual(r.events, [{ t: 'item.put', uid: quiver, into: pack }]);
  h = r.hero;
  const load = loadOf(h, rules);
  // кинжалы 2 × 1 + колчан 1 + стрелы 1 = 4 фунта в рюкзаке
  assert.equal(load.boxes[pack].lb, 4);
  assert.equal(load.boxes[pack].cap, 30);
  assert.equal(load.boxes[pack].over, false);
  // рюкзак не положить в колчан, который в нём лежит
  assert.equal(no(h, { t: 'item.put', uid: pack, into: quiver }).code, 'bad');
  // надетое — сначала снять
  assert.equal(no(h, { t: 'item.put', uid: 't6', into: pack }).code, 'worn');
  // достать
  const out = ok(h, { t: 'item.put', uid: 't3' });
  assert.equal(item(out.hero, 't3').in, undefined);
  assert.deepEqual(out.events, [{ t: 'item.put', uid: 't3', from: pack }]);
});

test('item.put: в рюкзак больше 30 фунтов не влезает — отказ с цифрами', () => {
  let h = withItems(['backpack', 'chain-mail']);
  const pack = uidOf(h, 'backpack');
  const mail = uidOf(h, 'chain-mail');
  const n = no(h, { t: 'item.put', uid: mail, into: pack });
  assert.equal(n.code, 'full');
  assert.match(n.n, /из 30 фунтов/);
});

test('сумка хранения: содержимое не тянет ношу; две межпространственные — разрыв, отказ', () => {
  let h = withItems(['bag-of-holding', 'chain-mail', 'portable-hole', 'sack']);
  const bag = uidOf(h, 'bag-of-holding');
  const mail = uidOf(h, 'chain-mail');
  const hole = uidOf(h, 'portable-hole');
  const sack = uidOf(h, 'sack');
  const before = loadOf(h, rules).lb;
  h = ok(h, { t: 'item.put', uid: mail, into: bag }).hero;
  const after = loadOf(h, rules);
  assert.equal(Math.round((before - after.lb) * 100) / 100, 55, 'кольчуга (55 фунтов) в сумке хранения не тянет');
  assert.equal(after.boxes[bag].lb, 55);
  assert.equal(no(h, { t: 'item.put', uid: hole, into: bag }).code, 'rift');
  // дыра в мешке, мешок в сумку — тоже разрыв
  h = ok(h, { t: 'item.put', uid: hole, into: sack }).hero;
  assert.equal(no(h, { t: 'item.put', uid: sack, into: bag }).code, 'rift');
  // выбросили сумку: что в ней лежало, остаётся в сумке героя без вместилища
  const d = ok(h, { t: 'item.drop', uid: bag });
  assert.equal(item(d.hero, mail).in, undefined);
});

test('ноша: монеты по 50 на фунт', () => {
  const h = hero();
  const l = loadOf(h, rules);
  assert.equal(l.coins, 15 / 50);
  assert.equal(Math.round((l.lb - l.items) * 100) / 100, 0.3);
});

test('fight.pick: свой набор плиток поля «Боя» запоминается у героя, пустой список — пустое поле, без списка — «само»', () => {
  let h = hero();
  h = ok(h, { t: 'fight.pick', field: 'reaction', list: ['spell:shield', 'atk:hellish-rebuke'] }).hero;
  assert.deepEqual(h.prefs.fight.reaction, ['spell:shield', 'atk:hellish-rebuke']);
  h = ok(h, { t: 'fight.pick', field: 'cls', list: ['act:tides-of-chaos'] }).hero;
  assert.deepEqual(Object.keys(h.prefs.fight).sort(), ['cls', 'reaction']);
  h = ok(h, { t: 'fight.pick', field: 'reaction', list: [] }).hero;
  assert.deepEqual(h.prefs.fight.reaction, [], 'игрок убрал всё — поле пустое');
  h = ok(h, { t: 'fight.pick', field: 'reaction' }).hero;
  h = ok(h, { t: 'fight.pick', field: 'cls' }).hero;
  assert.equal(h.prefs, undefined, 'всё само — привычки нет');
  assert.equal(no(h, { t: 'fight.pick', field: 'free', list: ['x'] }).code, 'bad');
  assert.equal(no(h, { t: 'fight.pick', field: 'action', list: ['a', 'a'] }).code, 'bad');
});
