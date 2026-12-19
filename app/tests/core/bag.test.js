// Сумка (C5): сколько штук, разобрать набор, компонент заклинания с ценой лежит в сумке и берётся сам.
// Правило мастера: компонент нужен вещью в сумке, золото не списывается; тратится, только если заклинание его расходует.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { rules2014 } from '../../rules/2014/index.js';
import { makeRules } from '../../engine/format/check.js';
import { checkHero } from '../../engine/format/hero.js';
import { checkEvent } from '../../engine/format/messages.js';
import { apply } from '../../engine/core/apply.js';
import { FIXTURE } from '../../stand/sheet/fixture.js';

/** Правила как на стенде листа: настоящие rules/2014 и бумажные раса и предыстория героя-образца. */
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
/** @param {any} h @param {any} cmd */
const ok = (h, cmd) => {
  const r = apply(h, cmd, rules);
  assert.equal(r.no, undefined, JSON.stringify(r.no));
  for (const e of r.events) assert.deepEqual(checkEvent(e), [], e.t);
  assert.deepEqual(checkHero(r.hero, rules), []);
  return r;
};
/** @param {any} h @param {string} uid */
const item = (h, uid) => h.bag.items.find((/** @type {any} */ x) => x.uid === uid);

test('item.n: убавить и прибавить число, ниже одной — отказ с подсказкой', () => {
  const a = ok(hero(), { t: 'item.n', uid: 't2', n: 12 });
  assert.equal(item(a.hero, 't2').n, 12);
  assert.deepEqual(a.events, [{ t: 'item.drop', uid: 't2', n: 8 }]);
  const b = ok(a.hero, { t: 'item.n', uid: 't2', n: 30 });
  assert.equal(item(b.hero, 't2').n, 30);
  const c = ok(b.hero, { t: 'item.n', uid: 't3', n: 1 });
  assert.equal(item(c.hero, 't3').n, undefined, 'одна штука — без числа');
  const no = apply(c.hero, { t: 'item.n', uid: 't3', n: 0 }, rules);
  assert.equal(no.no?.code, 'bad');
  assert.match(String(no.no?.n), /выбросьте/);
});

test('item.unpack: набор путешественника раскладывается на вещи, вес не теряется', () => {
  const h = hero();
  const r = ok(h, { t: 'item.unpack', uid: 't5' });
  assert.equal(item(r.hero, 't5'), undefined, 'набора больше нет');
  const pack = rules.items.get('explorers-pack');
  const got = r.out.uids.map((/** @type {string} */ u) => item(r.hero, u));
  assert.deepEqual(got.map((/** @type {any} */ x) => x.id), pack.contains.map((/** @type {any} */ x) => x.id));
  assert.equal(got.find((/** @type {any} */ x) => x.id === 'torch').n, 10);
  assert.equal(got.find((/** @type {any} */ x) => x.id === 'backpack').n, undefined);
  const no = apply(r.hero, { t: 'item.unpack', uid: 't1' }, rules);
  assert.equal(no.no?.code, 'bad');
});

/** Тестовый чародей знает «Цветной шарик» вместо «Щита». */
const orbHero = () => {
  const h = hero();
  const p = h.build.lv[0].picks['sorcerer-spells'];
  p[p.indexOf('shield')] = 'chromatic-orb';
  assert.deepEqual(checkHero(h, rules), []);
  return h;
};

test('компонент с ценой: без вещи — «добавь в сумку», с вещью-компонентом заклинание берёт её само и не тратит', () => {
  const h = orbHero();
  const no = apply(h, { t: 'cast', spell: 'chromatic-orb', opts: { type: 'fire' } }, rules);
  assert.equal(no.no?.code, 'need', 'сначала спросит, какой вещью');
  const a = ok(h, { t: 'item.add', name: 'Алмаз', comp: 'chromatic-orb' });
  assert.equal(item(a.hero, a.out.uid).comp, 'chromatic-orb');
  const gold = a.hero.bag.money.gp;
  const cast = apply(a.hero, { t: 'cast', spell: 'chromatic-orb', opts: { type: 'fire' } }, rules);
  assert.equal(cast.no, undefined, JSON.stringify(cast.no));
  assert.ok(item(cast.hero, a.out.uid), 'алмаз остался: «Цветной шарик» его не тратит');
  assert.equal(cast.hero.bag.money.gp, gold, 'золото не списано');
});

test('компонент: только у заклинания с ценой; запись героя проверяет поле comp', () => {
  const no = apply(hero(), { t: 'item.add', name: 'Перо', comp: 'fire-bolt' }, rules);
  assert.equal(no.no?.code, 'bad');
  const h = hero();
  h.bag.items.push({ uid: 'x1', name: 'Перо', comp: 'fire-bolt' });
  assert.match(checkHero(h, rules).join(' '), /нет компонента с ценой/);
});

test('item.wear: щит занимает вторую руку, двуручное — обе (PHB «Щит», свойство «двуручное»)', () => {
  const s = ok(hero(), { t: 'item.add', id: 'shield' });
  const sh = s.out.uid;
  // кинжал во вторую руку, потом щит: кинжал уходит в сумку
  const a = ok(ok(s.hero, { t: 'item.wear', uid: 't3', slot: 'off' }).hero, { t: 'item.wear', uid: sh, slot: 'shield' });
  assert.equal(item(a.hero, 't3').eq, undefined);
  assert.equal(item(a.hero, sh).eq, 'shield');
  // лёгкий арбалет двуручный: щит уходит в сумку
  const b = ok(a.hero, { t: 'item.wear', uid: 't1', slot: 'both' });
  assert.equal(item(b.hero, sh).eq, undefined);
  assert.ok(b.events.some((e) => e.t === 'item.off' && e.uid === sh));
  // щит снова: арбалет уходит
  const c = ok(b.hero, { t: 'item.wear', uid: sh, slot: 'shield' });
  assert.equal(item(c.hero, 't1').eq, undefined);
  // в основную руку можно и при щите
  const d = ok(c.hero, { t: 'item.wear', uid: 't3', slot: 'main' });
  assert.equal(item(d.hero, sh).eq, 'shield');
  // в место щита берут только щит
  assert.equal(apply(d.hero, { t: 'item.wear', uid: 't3', slot: 'shield' }, rules).no?.code, 'bad');
});
