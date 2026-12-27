// @ts-check
// Что о герое уходит партии (cardOf в engine/store/party.js, выбор игрока — engine/core/see.js). Закрытое не отправляется вовсе:
// проверяется само тело запроса, а не то, что нарисовано у друга. И следов не остаётся: спрятали, выпили тайком, потратили
// золото — у друга ничего не меняется, сервер не звонит, время не двигается.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { rules2014 } from '../../rules/2014/index.js';
import { makeRules } from '../../engine/format/check.js';
import { checkHero } from '../../engine/format/hero.js';
import { derive } from '../../engine/core/derive.js';
import { play } from '../../engine/core/journal.js';
import { seeSet, seeOf, itemKey, actKey } from '../../engine/core/see.js';
import { makeParty, cardOf, CARD_MAX } from '../../engine/store/party.js';
import { makePartySync } from '../../engine/store/party-sync.js';
import { fakePartyServer } from '../../engine/ui/learn/party-fake.js';
import { manualTime, settle } from './fakes.js';

const rules = makeRules(rules2014());
const A = 'a'.repeat(32), B = 'b'.repeat(32);
const lv = (/** @type {string} */ cls, /** @type {number} */ n) => Array.from({ length: n }, (_, i) => ({ cls, hp: i ? 'avg' : 'max', picks: {} }));
/** Воин, у которого есть что прятать. @returns {any} */
const fighter = () => ({
  fmt: 1, id: 'card', edition: '2014', books: 'all', house: { opt: { tce: true, feats: true } },
  who: { name: 'Торин', portrait: 'data:image/png;base64,ПОРТРЕТ', about: { flaws: 'СЛАБОСТЬ' }, notes: [{ id: 'n1', t: 'ЗАПИСЬ' }] },
  build: { gen: 'array', base: { str: 15, dex: 14, con: 13, int: 12, wis: 10, cha: 8 }, race: 'human', bg: 'acolyte', picks: {}, lv: lv('fighter', 5) },
  state: { hp: { cur: 30, temp: 0 } },
  bag: { money: { gp: 77 }, items: [
    { uid: 'i1', id: 'longsword', eq: 'main' }, { uid: 'i2', id: 'ring-of-protection', eq: 'ring1', att: true }, { uid: 'i3', id: 'potion-of-speed', n: 2 }, { uid: 'i4', id: 'cloak-of-invisibility', hid: true },
  ] },
});
const card = (/** @type {any} */ h) => cardOf(h, derive(h, rules), rules);
const start = (h = fighter()) => ({ hero: h, past: /** @type {any[]} */ ([]) });
/** @param {any} j @param {any} cmd */
const go = (j, cmd) => {
  const r = play(j, cmd, rules);
  assert.equal(r.no, undefined, JSON.stringify(r.no));
  return r.journal;
};
/** Что не так в настройках и в том, что действует (выборы создания героя здесь не важны). @param {any} h */
const wrong = (h) => checkHero(h, rules).filter((x) => /prefs|state/.test(x));
const open = (/** @type {any} */ j, /** @type {any} */ see) => seeSet(j, { see });
const drink = { t: 'use', act: 'potion-of-speed-use' };

test('сразу открыт только «Бой»: КД, вещи, деньги, языки и записи не уходят; имя, раса, класс и уровень видны всегда', () => {
  const c = card(fighter());
  assert.deepEqual(Object.keys(c).sort(), ['cls', 'hp', 'lvl', 'n', 'race']);
  assert.deepEqual([c.n, c.cls, c.lvl, c.hp[0]], ['Торин', 'Воин 5', 5, 30]);
  const none = card(open(start(), { fight: false }).hero);
  assert.deepEqual(Object.keys(none).sort(), ['cls', 'lvl', 'n', 'race']);
  const all = JSON.stringify(card(open(start(), { things: true, me: true }).hero));
  for (const x of ['ПОРТРЕТ', 'СЛАБОСТЬ', 'ЗАПИСЬ', 'cloak-of-invisibility', 'Плащ невидимости']) assert.ok(!all.includes(x), x);
});

test('открытое видно: вещи с КД и кошельком, языки', () => {
  const c = card(open(start(), { things: true, me: true }).hero);
  assert.equal(c.ac, derive(fighter(), rules).ac);
  assert.equal(c.hands.length, 1);
  assert.equal(c.worn.length, 1);
  assert.deepEqual(c.money, { gp: 77 });
  assert.ok(c.langs.includes('Общий'));
});

test('действие своей вещи — это «Вещи», а не «Бой»; заклинание из свитка тоже', () => {
  let j = go(start(), drink);
  assert.equal(card(j.hero).eff, undefined);
  assert.deepEqual(card(open(j, { things: true }).hero).eff.map((/** @type {any} */ e) => e.n), [rules.items.get('potion-of-speed').n]);
  const h = fighter();
  h.build.lv = lv('cleric', 5);
  h.bag.items.push({ uid: 'i9', id: 'advg-scroll-bless', n: 1 });
  j = go(start(h), { t: 'use', act: 'advg-scroll-bless-use', opts: { scroll: 'bless', self: true } });
  assert.equal(j.hero.state.act.at(-1).opts.item, 'advg-scroll-bless');
  assert.deepEqual(wrong(j.hero), []);
  assert.equal(JSON.stringify(card(j.hero)).includes(rules.spells.get('bless').n), false);
  assert.match(JSON.stringify(card(open(j, { things: true }).hero)), new RegExp(rules.spells.get('bless').n));
});

test('состояния, чужие эффекты с именем, концентрация по имени, облик, упал и стабилен', () => {
  const h = fighter();
  h.state = { hp: { cur: 0, temp: 0 }, death: { ok: 0, fail: 0, stable: true }, cond: [{ id: 'poisoned' }, { id: 'poisoned', by: 'паук' }], exh: 2, conc: { id: 'bless' },
    act: [{ id: 'bless', src: 'spell', conc: true, opts: { self: false } }, { id: 'o-shield-of-faith', src: 'other', spell: 'shield-of-faith', by: 'Ивеля' }, { id: 'hex', src: 'spell', opts: { foe: 'f1' } }] };
  const c = card(h);
  assert.deepEqual(c.cond, ['Отравленный', 'Истощение 2']);
  assert.equal(c.conc, rules.spells.get('bless').n);
  assert.deepEqual(c.eff, [{ id: 'shield-of-faith', n: rules.spells.get('shield-of-faith').n, by: 'Ивеля' }]);
  assert.equal(c.down, 'stable');
  const shut = card(open(start(h), { fight: false }).hero);
  for (const k of ['cond', 'conc', 'eff', 'down', 'form', 'hp']) assert.equal(k in shut, false, k);
});

test('«Партии не показывать»: вещи нет ни в списке, ни в числе КД, ни среди того, что действует, даже когда выпита вся', () => {
  let j = open(start(), { things: true });
  const was = card(j.hero);
  j = seeSet(j, { hide: { [itemKey({ id: 'ring-of-protection' })]: true, [itemKey({ id: 'potion-of-speed' })]: true } });
  const c = card(j.hero);
  assert.equal(c.ac, was.ac - 1);
  assert.equal(c.worn, undefined);
  j = go(go(j, drink), { t: 'turn.start' });
  assert.equal(derive(j.hero, rules).ac, was.ac + 2, 'на самом герое зелье действует');
  assert.deepEqual([card(j.hero).ac, card(j.hero).eff], [was.ac - 1, undefined]);
  j = go(j, { t: 'item.drop', uid: 'i3', n: 1 });
  assert.equal(card(j.hero).eff, undefined);
  assert.equal(actKey(j.hero.state.act[0], rules), 'item:potion-of-speed');
});

test('спрятанная вещь не выдаёт себя языком: ни одна из всех, что его дают; эффект тоже', () => {
  const plain = { ...open(start(), { things: true, me: true }).hero }, own = card(plain).langs;
  let n = 0;
  for (const it of rules.items.values()) {
    if (!/"(k":")?lang/.test(JSON.stringify(it))) continue;
    const h = structuredClone(plain);
    h.bag.items.push({ uid: 'z1', id: it.id, eq: 'ring2', att: true });
    if (derive(h, rules).langs.length === own.length) continue;
    n++;
    assert.ok(card(h).langs.length > own.length, `${it.n}: открытая вещь видна и языком`);
    assert.deepEqual(card({ ...h, prefs: { ...h.prefs, hide: [itemKey(it)] } }).langs, own, `${it.n}: «Партии не показывать»`);
    assert.deepEqual(card({ ...h, prefs: { see: { me: true } } }).langs, own, `${it.n}: «Вещи и деньги» закрыты`);
  }
  assert.ok(n > 10, `вещей с языком ${n}`);
});

test('в облике видно хиты облика и свои; облик спрятан вместе с вещью — видно только свои', () => {
  const h = fighter();
  h.build.lv = lv('druid', 6).map((x, i) => (i === 1 ? { ...x, sub: 'circle-of-the-moon' } : x));
  let j = go(start(h), { t: 'use', act: 'wild-shape', opts: { creature: 'brown-bear' } });
  const max = derive(j.hero, rules).form.hp.max;
  j = go(j, { t: 'hp.damage', n: 10 });
  const c = card(j.hero);
  assert.deepEqual([c.fhp, c.hp[0], c.form], [[max - 10, max, 0], 30, rules.creatures.get('brown-bear').n]);
  assert.equal('fhp' in card(open(j, { fight: false }).hero), false);
  const via = j.hero.state.form.via;
  assert.equal('fhp' in card(seeSet(j, { hide: { [`act:${via}`]: true } }).hero), false);
});

test('выбор не ход игры: «↶» его не возвращает; герой с ним проходит проверку формата', () => {
  let j = go(open(start(), { things: true }), { t: 'hp.damage', n: 5 });
  j = seeSet(j, { see: { things: false }, hide: { 'act:bless': true } });
  const back = go(j, { t: 'undo' });
  assert.equal(back.hero.state.hp.cur, 30);
  assert.deepEqual([seeOf(back.hero).things, back.hero.prefs.hide], [false, ['act:bless']]);
  assert.deepEqual(wrong(back.hero), []);
  assert.equal(seeSet(back, { hide: { 'act:bless': false } }).hero.prefs.hide, undefined);
  assert.equal(wrong({ ...fighter(), prefs: { see: { gold: true } } }).length, 1);
  assert.equal(wrong({ ...fighter(), prefs: { hide: ['x'] } }).length, 1);
});

test('карточка всегда помещается: хиты и состояния остаются, длинное отбрасывается', () => {
  const h = fighter();
  h.who = { name: 'Щ'.repeat(200), look: 'Ж'.repeat(5000) };
  h.bag.items = Array.from({ length: 60 }, (_, i) => ({ uid: 'x' + i, name: `Вещь ${i} ${'ю'.repeat(80)}`, rdy: true }));
  h.state.act = Array.from({ length: 30 }, (_, i) => ({ id: 'o' + i, src: 'other', n: 'Эффект ' + 'э'.repeat(60), by: 'б'.repeat(60) }));
  const c = card(open(start(h), { things: true, me: true }).hero);
  assert.ok(new TextEncoder().encode(JSON.stringify(c)).length <= CARD_MAX);
  assert.ok(c.hp && c.n && c.money);
});

test('следов нет: кольцо, золото, смена выбора и тайное зелье не дают друзьям ни звонка, ни новой карточки, ни времени', async () => {
  const s = fakePartyServer({ heroes: [A, B], ms: 0 }), api = makeParty({ rpc: s.rpc }), time = manualTime();
  let j = start(), ver = 1;
  const { code } = /** @type {any} */ (await api.make(A, card(j.hero))).party;
  await api.join(B, code, { n: 'Друг' });
  let rings = 0;
  s.rings.add(() => { rings++; });
  const sync = makePartySync({ api, hero: A, own: () => ({ card: card(j.hero), ver }), seen: () => false, show: () => {}, setTimer: time.setTimer, clearTimer: time.clearTimer, now: time.now });
  const step = async (/** @type {any} */ next) => {
    j = next;
    ver++;
    sync.touch();
    for (let i = 0; i < 10; i++) { time.tick(200); await settle(); }
  };
  await sync.ask();
  await step(j);
  s.calls.length = 0;
  rings = 0;
  const seen = () => s.rpc('app_party_mine', { p_hero: B });
  const was = await seen();
  s.calls.length = 0;
  await step(go(j, { t: 'item.off', uid: 'i2' }));
  await step(go(j, { t: 'money.add', gp: -50 }));
  await step(seeSet(j, { hide: { 'item:potion-of-speed': true } }));
  await step(go(j, drink));
  await step(seeSet(j, { see: { me: false } }));
  assert.deepEqual([rings, s.calls.length], [0, 0], 'телефон вообще ничего не отправил');
  assert.deepEqual(await seen(), was);
  // «Вещи» открыли: деньги видно. Закрыли: у друга их нет, и слов об этом нигде нет
  s.calls.length = 0;
  await step(open(j, { things: true }));
  assert.match(JSON.stringify(s.calls.at(-1)?.body), /"money":\{"gp":27\}/);
  await step(open(j, { things: false }));
  assert.doesNotMatch(JSON.stringify(s.calls.at(-1)?.body), /money|"ac"|hands|worn|prefs|see/);
  assert.deepEqual(/** @type {any} */ (await seen()).data.log, /** @type {any} */ (was).data.log);
  sync.stop();
});
