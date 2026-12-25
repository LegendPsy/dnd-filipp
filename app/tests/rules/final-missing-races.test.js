// Последняя сверка правил 2014, шаг 6а: расы, которых не было. «Приключения в космосе» (AAG), драконорождённые Физбана (FTD) и
// Уайлдмаунта (EGW), издания 2022 года (MPMM). Числа сверены в ведомости (tests/sources/ledger), здесь — что работает само.
import test from 'node:test';
import assert from 'node:assert/strict';
import { rules, D, hero, run, FIGHT, use, act, refuse, onHit } from './final-kit.js';
import { heroPlan } from '../../engine/format/hero.js';
import { offers } from '../../engine/core/offers.js';
import { attuneFits } from '../../engine/core/things.js';
import { leveler } from '../../engine/create/levelup.js';
import { campAllows, campaignOf } from '../../engine/create/campaign.js';

const NEXT = [{ t: 'turn.end' }, { t: 'turn.start' }];
const LONG = [{ t: 'fight.end' }, { t: 'rest.long' }];
/** Герой этой расы. @param {string} race @param {number} [n] @param {{sub?: string, cls?: string, picks?: Record<string, string[]>, items?: any[], score?: any}} [o] */
function of(race, n = 5, o = {}) {
  const h = hero(o.cls || 'fighter', n, null, { items: o.items ?? [['longsword', 'main']], score: o.score });
  h.build.race = race;
  h.build.sub = o.sub ?? null;
  h.build.picks = { ...(h.build.picks || {}), ...(o.picks || {}) };
  h.state.hp.cur = D(h).hp.max;
  return h;
}
const on = (/** @type {any} */ h, /** @type {string} */ id) => (h.state.act || []).find((/** @type {any} */ a) => a.id === id);
const pre = (/** @type {any} */ h, /** @type {string} */ feat) => {
  const g = structuredClone(h);
  g.build.lv[3].picks = { ...g.build.lv[3].picks, asi: { feat } };
  return D(g).problems.filter((/** @type {string} */ p) => /lv\[3\]\.picks\.asi/.test(p));
};

test('все 39 рас на месте, каждая со своей книгой; у новых прибавки на выбор и второй язык', () => {
  const by = (/** @type {string} */ b) => [...rules.races.values()].filter((r) => r.book === b);
  assert.deepEqual([by('aag').length, by('ftd').length, by('egw').length, by('mpmm').length], [6, 3, 2, 28]);
  for (const r of [...by('aag'), ...by('ftd'), ...by('mpmm')]) {
    assert.ok(!r.asi && r.feats.some((/** @type {any} */ f) => f.asi?.flex), r.id);
    assert.deepEqual(r.langs, ['common'], r.id);
    assert.ok(r.choose.some((/** @type {any} */ c) => c.from.langs === 'any'), r.id);
  }
});

test('kin: издание расы и родня считаются той же расой для черт, вещей и кампаний', () => {
  assert.deepEqual(pre(of('astral-elf'), 'elven-accuracy').filter((p) => /требован/.test(p)), []);
  assert.deepEqual(pre(of('duergar-2022'), 'dwarven-fortitude').filter((p) => /требован/.test(p)), []);
  assert.ok(pre(of('giff'), 'dwarven-fortitude').length > pre(of('duergar-2022'), 'dwarven-fortitude').length, 'гиффу дварфийская черта не положена');
  const ctx = (/** @type {any} */ h) => /** @type {any} */ ({ h, rules, sheet: () => D(h) });
  assert.equal(attuneFits(ctx(of('duergar-2022')), { race: ['dwarf'] }), true);
  assert.equal(attuneFits(ctx(of('giff')), { race: ['dwarf'] }), false);
  const eberron = campaignOf(rules, 'eberron');
  const allow = (/** @type {string} */ id) => campAllows(eberron, rules.races.get(id), { race: id, kin: rules.races.get(id).kin });
  assert.deepEqual(['goblin-2022', 'shifter-2022', 'giff'].map(allow), [true, true, false]);
});

// ——— драконорождённые ———

test('выдох Физбана: вместо одной атаки, по бонусу мастерства раз, 1к10 → 4к10, сопротивление предка', () => {
  const h = of('dragonborn-gem', 5, { picks: { 'gem-ancestry': ['topaz'] } });
  const r = run(h, [...FIGHT, use('breath-weapon-gem')], [5, 6]);
  assert.deepEqual([r.log.at(-1).total, r.log.at(-1).tags], [11, ['necro']]);
  assert.deepEqual([D(r).res['breath-weapon-gem'].left, D(r).res['breath-weapon-gem'].max], [2, 3]);
  assert.equal(r.state.turn.used.action, 1);
  const two = run(r, [{ t: 'attack', with: 'longsword' }], [10]);
  assert.equal(two.state.turn.used.atk, 0, 'вторая атака того же действия сделана');
  refuse(two, { t: 'attack', with: 'longsword' });
  assert.deepEqual([1, 5, 11, 17].map((n) => act(of('dragonborn-metallic', n, { picks: { 'metallic-ancestry': ['gold'] } }), 'breath-weapon-metallic').dmg[0].d), ['1d10', '2d10', '3d10', '4d10']);
  assert.ok(D(of('dragonborn-chromatic', 1, { picks: { 'chromatic-ancestry': ['white'] } })).defense.res.includes('cold'));
});

test('с 5 уровня: полная защита хроматического, крылья самоцветного, второе дыхание металлического', () => {
  const pick = { 'chromatic-ancestry': ['red'], 'gem-ancestry': ['crystal'], 'metallic-ancestry': ['brass'] };
  assert.equal(act(of('dragonborn-chromatic', 4, { picks: pick }), 'chromatic-warding'), undefined);
  assert.ok(D(run(of('dragonborn-chromatic', 5, { picks: pick }), [use('chromatic-warding')])).defense.imm.includes('fire'));
  const gem = D(run(of('dragonborn-gem', 5, { picks: pick }), [use('gem-flight')]));
  assert.deepEqual([gem.speed.fly, gem.hover], [30, true]);
  const m = run(of('dragonborn-metallic', 5, { picks: pick }), [...FIGHT, use('repulsion-breath')]);
  assert.equal(refuse(run(m, [...NEXT]), use('metallic-breath-weapon')).code, 'used', 'оба вида из одного запаса');
});

test('Драконий страх платит выдохом любого драконорождённого', () => {
  for (const [race, res] of [['dragonborn', 'breath-weapon'], ['dragonborn-chromatic', 'breath-weapon-chromatic'], ['dragonborn-ravenite', 'breath-weapon']]) {
    const h = of(race, 4, { picks: { 'chromatic-ancestry': ['red'], 'dragon-ancestry': ['red'] } });
    h.build.lv[3].picks.asi = { feat: 'dragon-fear' };
    const was = D(h).res[res].left;
    assert.equal(D(run(h, [use('dragon-fear-roar')])).res[res].left, was - 1, race);
  }
});

test('Уайлдмаунт: тёмное зрение вместо сопротивления; Мстительный выпад — атака реакцией', () => {
  const h = of('dragonborn-ravenite', 5, { picks: { 'dragon-ancestry': ['blue'] } });
  assert.deepEqual([D(h).senses.darkvision, D(h).defense.res, act(h, 'breath-weapon').dmg[0].t], [60, [], 'elec']);
  const ids = offers(h, { t: 'damage', n: 5 }, rules).list.map((/** @type {any} */ x) => x.id);
  assert.ok(ids.includes('vengeful-assault'), ids.join());
  const d = run(of('dragonborn-draconblood', 1), [use('forceful-presence'), { t: 'roll.check', ab: 'cha', skill: 'persuasion' }], [3, 15]);
  assert.deepEqual([d.log.at(-1).nat, d.state.act.length], [15, 0], 'одна проверка с преимуществом');
});

// ——— «Приключения в космосе» ———

test('автогном: КД 13 + Ловкость, к4 к своему промаху, «Починка» лечит костью хитов', () => {
  const h = of('autognome', 5, { items: [] });
  assert.equal(D(h).ac, 15);
  assert.deepEqual(offers(h, { t: 'miss', with: 'longsword' }, rules).list.map((/** @type {any} */ x) => x.id), ['built-for-success']);
  h.state.hp.cur = 10;
  const r = run(h, [use('healing-machine')], [6]);
  assert.equal(r.state.hp.cur, 18);
});

test('гифф: искра раз за ход; хадози и голиаф вычитают бросок из урона', () => {
  assert.ok(onHit(of('giff'), 'longsword').includes('astral-spark'));
  assert.equal(D(of('giff')).carry, 14 * 15 * 2);
  // Огнестрельная сноровка: владеет и волшебник, перезарядка не мешает; у другой расы нет
  const gun = (/** @type {string} */ race) => D(of(race, 5, { cls: 'wizard', items: [['musket', 'main']] })).attacks.find((/** @type {any} */ a) => a.with === 'musket');
  assert.ok(gun('giff')?.prof, 'гифф владеет мушкетом');
  assert.ok(!gun('goblin-2022')?.prof);
  for (const [race, id, die, less] of /** @type {Array<[string, string, number, number]>} */ ([['hadozee', 'hadozee-dodge', 4, 7], ['goliath-2022', 'stones-endurance-2022', 9, 11]])) {
    const h = of(race);
    const r = run(h, [{ t: 'hp.damage', n: 20, type: 'fire', dodge: true, by: id }], [die]);
    assert.equal(h.state.hp.cur - r.state.hp.cur, 20 - less, race);
  }
});

test('астральный эльф: заговор своей характеристикой, навык и оружие из памяти до следующего долгого отдыха', () => {
  const h = of('astral-elf', 5, { picks: { 'astral-fire': ['astral-fire-sacred-flame'], 'astral-elf-ab': ['astral-elf-ab-cha'] }, score: { cha: 18 } });
  assert.equal(D(h).spells.find((/** @type {any} */ s) => s.id === 'sacred-flame').dc, 15);
  const r = run(h, [use('astral-trance-skill', { way: 'arcana' }), use('astral-trance-tool', { way: 'thieves-tools' })]);
  assert.deepEqual([D(r).skills.arcana.prof > 0, D(r).prof.tools.includes('thieves-tools')], [true, true]);
  const z = D(run(r, [{ t: 'rest.long' }]));
  assert.deepEqual([!z.skills.arcana.prof, z.prof.tools.includes('thieves-tools')], [true, false]);
});

// ——— издания 2022 года ———

test('эладрин: два владения за транс, время года сменяется и меняет Фейский шаг', () => {
  const h = of('eladrin-2022', 5, { cls: 'wizard', picks: { 'eladrin-22-ab': ['eladrin-22-ab-cha'] }, score: { cha: 18 } });
  const t = run(h, [use('eladrin-22-trance', { way: 'longsword' }), use('eladrin-22-trance', { way: 'lute' })]);
  assert.ok(D(t).prof.weapons.includes('longsword') && D(t).prof.tools.includes('lute'));
  const a = run(h, [use('eladrin-season-2022', { way: 'autumn' })]);
  assert.equal(act(a, 'fey-step-2022-autumn').save.dc, 15);
  const w = run(a, [...LONG.slice(1), use('eladrin-season-2022', { way: 'winter' })]);
  assert.deepEqual([!!act(w, 'fey-step-2022-autumn'), !!act(w, 'fey-step-2022-winter')], [false, true]);
  assert.equal(D(h).res['fey-step-2022'].max, 3);
});

test('аасимар: лечит к4 по бонусу мастерства, в облике добавляет его к урону раз за ход', () => {
  const h = of('aasimar-2022', 5);
  assert.ok(D(h).problems.some((/** @type {string} */ p) => /celestial-revelation/.test(p)), 'на 3 уровне спрашивают форму');
  h.build.lv[2].picks = { 'celestial-revelation': ['radiant-consumption-2022'] };
  h.state.hp.cur = 10;
  assert.equal(run(h, [use('healing-hands-2022', { self: true })], [4, 3, 2]).state.hp.cur, 19);
  const r = run(h, [...FIGHT, use('radiant-consumption-2022')]);
  assert.ok(onHit(r, 'longsword').includes('radiant-consumption-2022-hit'));
  assert.deepEqual(act(r, 'radiant-consumption-2022-burn').dmg, [{ d: '3', t: 'rad' }]);
});

test('выбор расы, который приходит с уровнем, спрашивает окно уровня: аасимар на 3, гибрид Симик на 5', () => {
  const L = leveler(rules);
  for (const [race, n, id] of /** @type {Array<[string, number, string]>} */ ([['aasimar-2022', 2, 'celestial-revelation'], ['simic-hybrid', 4, 'animal-enhancement-5']])) {
    const h = of(race, n);
    const dr = L.start(h, 'fighter');
    const qs = L.questions(h, n === 2 ? L.answer(h, dr, 'sub', 'champion') : dr);
    assert.ok(qs.some((/** @type {any} */ q) => q.id === id), `${race}: ${qs.map((/** @type {any} */ q) => q.id)}`);
  }
  assert.ok(!D(of('simic-hybrid', 6)).problems.some((/** @type {string} */ p) => /enhancement-5/.test(p)), 'собранный раньше гибрид не сломан');
});

test('шифтер: временные хиты два бонуса мастерства, у зверошкура ещё 1к6 и КД, общий счёт', () => {
  const b = run(of('shifter-2022', 5, { picks: { 'shifter-22-beast': ['beasthide-2022'] } }), [...FIGHT, use('beasthide-shifting-2022')], [4]);
  assert.deepEqual([b.state.hp.temp, D(b).ac, D(b).res['shifting-2022'].left], [10, 13, 2]);
  const l = run(of('shifter-2022', 5, { picks: { 'shifter-22-beast': ['longtooth-2022'] } }), [...FIGHT, use('longtooth-shifting-2022')]);
  assert.equal(act(l, 'longtooth-fangs-2022').cost, 'free', 'первый укус вместе со сменой формы');
  const bit = run(l, [{ t: 'attack', with: 'longtooth-fangs-2022' }], [10]);
  assert.equal(act(run(bit, NEXT), 'longtooth-fangs-2022').cost, 'bonus');
});

test('хобгоблин: +3 за союзников к промаху; дар фей даёт временные хиты с 3 уровня', () => {
  const h = of('hobgoblin-2022', 5);
  for (const t of ['miss', 'fail-save', 'fail-check']) assert.ok(offers(h, /** @type {any} */ ({ t, with: 'longsword', ab: 'dex' }), rules).list.some((/** @type {any} */ x) => x.id === 'fortune-from-the-many'), t);
  assert.equal(run(h, [...FIGHT, use('fey-gift-hospitality')], [4]).state.hp.temp, 7);
  assert.equal(act(of('hobgoblin-2022', 2), 'fey-gift-spite'), undefined);
});

test('орк: рывок бонусным действием и временные хиты; тритон и дуэргар колдуют своей характеристикой', () => {
  const o = run(of('orc-2022', 5), [...FIGHT, use('adrenaline-rush')]);
  assert.deepEqual([o.state.hp.temp, o.state.turn.used.bonus], [3, 1]);
  const d = D(of('duergar-2022', 5, { cls: 'wizard', picks: { 'duergar-22-ab': ['duergar-22-ab-int'] }, score: { int: 18 } })).spells.filter((/** @type {any} */ s) => s.by === 'duergar-magic-2022');
  assert.deepEqual(d.map((/** @type {any} */ s) => [s.id, s.dc, !!s.self, !!s.slots]), [['enlarge-reduce', 15, true, true], ['invisibility', 15, true, true]]);
  assert.equal(D(of('triton-2022', 2, { picks: { 'triton-22-ab': ['triton-22-ab-wis'] } })).spells.length, 1);
});

test('гитъянки: псионика без компонентов, невидимая рука; память на навык и оружие', () => {
  const h = of('githyanki-2022', 5, { picks: { 'githyanki-22-ab': ['githyanki-22-ab-int'] } });
  assert.deepEqual(D(h).spells.map((/** @type {any} */ s) => s.id).sort(), ['jump', 'mage-hand', 'misty-step']);
  assert.ok(D(run(h, [use('astral-knowledge-skill', { way: 'stealth' })])).skills.stealth.prof > 0);
  assert.ok(D(h).defense.res.includes('psy'));
});

test('план создания героя: у каждой новой расы все выборы первого уровня можно закрыть', () => {
  for (const r of [...rules.races.values()].filter((x) => ['aag', 'ftd', 'egw', 'mpmm'].includes(x.book))) {
    for (const sub of r.subs?.length ? r.subs.map((/** @type {any} */ s) => s.id) : [undefined]) {
      const h = of(r.id, 1, { sub });
      for (const d of heroPlan(h, rules)[0]) assert.ok(d.n > 0, `${r.id}: ${d.id}`);
    }
  }
});
