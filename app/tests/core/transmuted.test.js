// Преобразованное заклинание (Котёл Таши, метамагия чародея): урон одного из шести видов — звук, кислота, огонь, холод,
// электричество, яд — становится другим из них, за 1 единицу чародейства. Раньше ядро вариант принимало, но вид не менялся.
// У заклинания с атакой выбирают при броске урона (как Усиленное); у лучей платится один раз, меняются все лучи.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { rules2014 } from '../../rules/2014/index.js';
import { makeRules } from '../../engine/format/check.js';
import { derive } from '../../engine/core/derive.js';
import { journal, play } from '../../engine/core/journal.js';
import { SORC5 } from '../../samples/sorc5.js';

const rules = makeRules(rules2014());
const hero = structuredClone(SORC5);
for (const lv of hero.build.lv) if (lv.picks?.metamagic) lv.picks.metamagic = ['transmuted', 'empowered'];
const j0 = journal(hero);
const sp = (/** @type {any} */ j) => derive(j.hero, rules).res['sorcery-points'].left;
const tags = (/** @type {any} */ r) => (r.events || []).filter((/** @type {any} */ e) => e.t === 'roll' && e.kind === 'dmg' && !e.re).map((/** @type {any} */ e) => e.tags?.[0]);

test('Огненный шар: без нового вида — вопрос из пяти других видов; холод — урон холодом, 1 единица', () => {
  const ask = play(j0, { t: 'cast', spell: 'fireball', slot: 3, meta: ['transmuted'] }, rules, { src: () => 0 });
  assert.equal(ask.no?.code, 'need');
  assert.deepEqual(ask.no?.need?.from, ['acid', 'cold', 'elec', 'poi', 'snd']);
  const r = play(j0, { t: 'cast', spell: 'fireball', slot: 3, meta: ['transmuted'], opts: { to: 'cold' } }, rules, { src: () => 0 });
  assert.equal(r.no, undefined);
  assert.deepEqual(tags(r), ['cold']);
  assert.deepEqual(r.out.swap, { from: 'fire', to: 'cold' });
  assert.equal(sp(j0) - sp(r.journal), 1);
  // в тот же вид — не преобразование
  assert.equal(play(j0, { t: 'cast', spell: 'fireball', slot: 3, meta: ['transmuted'], opts: { to: 'fire' } }, rules, { src: () => 0 }).no?.code, 'need');
});

test('Волшебная стрела (силовое поле) не подходит; Огненный снаряд при накладывании — выбирают при броске урона', () => {
  assert.equal(play(j0, { t: 'cast', spell: 'magic-missile', slot: 1, meta: ['transmuted'], opts: { to: 'cold' } }, rules, { src: () => 0 }).no?.code, 'meta-if');
  assert.equal(play(j0, { t: 'cast', spell: 'fire-bolt', meta: ['transmuted'], opts: { to: 'cold' } }, rules, { src: () => 0 }).no?.code, 'meta-atk');
});

test('Палящий луч: урон всех лучей звуком, платится один раз; по очереди — второй луч без платы, только после первого', () => {
  const r1 = play(j0, { t: 'cast', spell: 'scorching-ray', slot: 2, one: true }, rules, { src: () => 0 });
  const all = play(r1.journal, { t: 'attack', with: 'scorching-ray', mode: 'dmg', rays: [false, true, false], meta: ['transmuted'], to: 'snd' }, rules, { src: () => 0 });
  assert.equal(all.no, undefined);
  assert.deepEqual(tags(all), ['snd', 'snd', 'snd']);
  assert.equal(sp(r1.journal) - sp(all.journal), 1);
  // по очереди: второй луч без первого — отказ, после первого — без новой платы
  assert.equal(play(r1.journal, { t: 'attack', with: 'scorching-ray', mode: 'dmg', rays: [false], from: 1, meta: ['transmuted'], to: 'snd' }, rules, { src: () => 0 }).no?.code, 'meta-paid');
  const a = play(r1.journal, { t: 'attack', with: 'scorching-ray', mode: 'dmg', rays: [false], meta: ['transmuted'], to: 'snd' }, rules, { src: () => 0 });
  const b = play(a.journal, { t: 'attack', with: 'scorching-ray', mode: 'dmg', rays: [false], from: 1, meta: ['transmuted'], to: 'snd' }, rules, { src: () => 0 });
  assert.equal(b.no, undefined);
  assert.deepEqual(tags(b), ['snd']);
  assert.equal(sp(a.journal), sp(b.journal));
  // вместе с Усиленным: оба варианта к одному урону
  const both = play(r1.journal, { t: 'attack', with: 'scorching-ray', mode: 'dmg', rays: [false], meta: ['transmuted', 'empowered'], to: 'acid' }, rules, { src: () => 0 });
  assert.equal(both.no, undefined);
  assert.equal(sp(r1.journal) - sp(both.journal), 2);
});
