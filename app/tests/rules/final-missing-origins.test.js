// Последняя сверка правил 2014, шаг 6а: чего в приложении не было. Заклинания дунамантии (EGW), «Кодирование мыслей» (GGR),
// «Связанные знаки» (AitFR). Числа и описания сверены в ведомости (tests/sources/ledger), здесь — что работает само.
import test from 'node:test';
import assert from 'node:assert/strict';
import { rules, D, hero, run, FIGHT, use, act } from './final-kit.js';
import { onClassList } from '../../engine/format/hero.js';
import { offers } from '../../engine/core/offers.js';
import { LAST_SPELLS } from './helpers.js';

const NEXT = [{ t: 'turn.end' }, { t: 'turn.start' }];
const cast = (/** @type {string} */ spell, /** @type {any} */ opts = undefined, /** @type {number|undefined} */ slot = undefined) => ({ t: 'cast', spell, ...(slot ? { slot } : {}), ...(opts ? { opts } : {}) });
const on = (/** @type {any} */ h, /** @type {string} */ id) => (h.state.act || []).find((/** @type {any} */ a) => a.id === id);
const last = (/** @type {any} */ h, k = 0) => h.log[h.log.length - 1 - k];
/** Маг хронургии 20 уровня с этими заклинаниями в книге. @param {string[]} ids */
function mage(...ids) {
  const h = hero('wizard', 20, 'chronurgy-magic', { picks: { 'wizard-book': ids.slice() } });
  h.state.prep = { wizard: ids.slice() };
  return h;
}

// ——— заклинания ———

test('дунамантия: обе традиции получают все пятнадцать в список, другим волшебникам она открыта только правилом стола', () => {
  const all = [...Object.values(LAST_SPELLS).flat().filter((id) => !['encode-thoughts', 'linked-glyphs'].includes(id)), 'fortunes-favor', 'pulse-wave', 'gravity-sinkhole'];
  assert.equal(all.length, 15);
  for (const sub of ['chronurgy-magic', 'graviturgy-magic', 'evocation']) {
    const adds = D(hero('wizard', 5, sub)).spellcasting.find((/** @type {any} */ c) => c.cls === 'wizard').adds;
    for (const id of all) assert.equal(onClassList(rules.spells.get(id), 'wizard', false, adds), sub !== 'evocation', `${sub}: ${id}`);
  }
});

test('Дар проворства: 1к8 к инициативе само', () => {
  const r = run(mage('gift-of-alacrity'), [cast('gift-of-alacrity', { self: true }), { t: 'roll.init' }], [10, 7]);
  assert.equal(last(r).total - D(r).init.total, 17);
});

test('Неподвижный предмет: ячейка 4 круга держит сутки, 6 — пока не рассеют', () => {
  const s = /** @type {any} */ (rules.spells.get('immovable-object'));
  assert.deepEqual([s.dur, s.durUp, s.mat.gp, s.mat.eat], ['1 h', { 4: '24 h', 6: 'disp' }, 25, true]);
});

test('Карман в запястье: достать и спрятать — действием, пока держится концентрация', () => {
  const r = run(mage('wristpocket'), [...FIGHT, cast('wristpocket')]);
  assert.deepEqual(['wristpocket-out', 'wristpocket-in'].map((id) => act(r, id)?.cost), ['action', 'action']);
  const h = run(r, [...NEXT, use('wristpocket-out')]);
  assert.equal(h.state.turn.used.action, 1);
  assert.equal(act(run(h, [{ t: 'conc.drop' }]), 'wristpocket-in'), undefined);
});

test('Сдвиг во времени: реакцией на атаку по вам, по союзнику и на чужое заклинание; целей больше с кругом', () => {
  const h = run(mage('temporal-shunt'), FIGHT);
  for (const t of ['attacked', 'ally-attacked', 'see-cast']) assert.ok(offers(h, /** @type {any} */ ({ t }), rules).list.some((/** @type {any} */ x) => x.id === 'temporal-shunt'), t);
});

test('Гравитационный разлом: на линии урон и половина, рядом с ней отдельный спасбросок без половины', () => {
  const r = run(mage('gravity-fissure'), [cast('gravity-fissure', undefined, 7)], Array(9).fill(2));
  assert.equal(last(r).total, 18);
  const near = run(r, [use('gravity-fissure-near')], Array(9).fill(3));
  assert.equal(last(near).total, 27, 'той же ячейкой, 9к8');
  assert.equal(act(r, 'gravity-fissure-near').save.half, undefined);
});

test('Тёмная звезда: урон не при накладывании, а когда вошли или начали там ход', () => {
  const r = run(mage('dark-star'), [cast('dark-star')]);
  assert.equal((r.log || []).length, 0);
  const z = run(r, [{ t: 'zone.hit', id: 'dark-star', save: 'fail' }], Array(8).fill(5));
  assert.equal(last(z).total, 40);
});

test('Разрыв реальности: к10 в начале каждого хода цели, кнопка только у выпавшей строки', () => {
  let r = run(mage('reality-break'), [...FIGHT, cast('reality-break')]);
  assert.equal(act(r, 'reality-break-rift'), undefined, 'до броска строк нет');
  r = run(r, [use('reality-break-roll')], [4]);
  const rows = (/** @type {any} */ h) => ['vision', 'rift', 'wormhole', 'chill'].filter((x) => act(h, `reality-break-${x}`));
  assert.deepEqual(rows(r), ['rift']);
  assert.equal(last(run(r, [use('reality-break-rift')], Array(8).fill(6))).total, 48);
  r = run(r, [...NEXT, use('reality-break-roll')], [9]);
  assert.deepEqual(rows(r), ['chill'], 'новая строка вместо прежней');
  assert.deepEqual(rows(run(r, [{ t: 'conc.drop' }])), [], 'концентрации нет — и строк нет');
});

test('Прожорливая пустота: притяжение со спасброском, урон внутри без него', () => {
  const r = run(mage('ravenous-void'), [cast('ravenous-void')]);
  assert.equal((r.log || []).length, 0);
  assert.equal(act(r, 'ravenous-void-pull').save.ab, 'str');
  assert.equal(act(r, 'ravenous-void-crush').save, undefined);
  assert.equal(last(run(r, [use('ravenous-void-crush')], Array(5).fill(4))).total, 20);
});

test('на вас наложили: Усиление гравитации, Разрыв реальности, Разрушительное время', () => {
  const h = hero('fighter', 5);
  const walk = D(h).speed.walk;
  assert.equal(D(run(h, [{ t: 'eff.add', spell: 'magnify-gravity' }])).speed.walk, Math.floor(walk / 2));
  const r = run(h, [{ t: 'eff.add', spell: 'reality-break' }]);
  assert.equal(last(run(r, [use('reality-break-mine')], [7])).total, 7);
  const old = D(run(h, [{ t: 'eff.add', spell: 'time-ravage' }]));
  assert.equal(old.speed.walk, Math.floor(walk / 2));
});

test('Кодирование мыслей: только в списке Димиров', () => {
  assert.deepEqual(/** @type {any} */ (rules.spells.get('encode-thoughts')).lists, []);
  const dimir = /** @type {any} */ (rules.backgrounds.get('dimir-operative'));
  assert.ok(dimir.feats[0].spells.some((/** @type {any} */ x) => x.id === 'encode-thoughts'));
});
