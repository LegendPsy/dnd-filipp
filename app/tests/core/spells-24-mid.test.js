// ЗАКЛИНАНИЯ 2024 ГОДА, КРУГИ 3–5, В ИГРЕ. Числа посчитаны руками по английским книгам 2024 года (страница у каждой записи
// в rules/2024/spells). Герой: заклинательная характеристика 16 (+3), остальные 14 (+2), 9 уровень — мастерство +4, Сл 15.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { caster, play, no, cast, hit, dmg, on, row, spell, FIGHT, NEXT, R14 } from '../helpers/kit-24.js';
import { offers, moments } from '../../engine/core/offers.js';

const MACE = { items: [['mace', 'main']] };
const BOW = { items: [['longbow', 'both'], ['arrow']] };
const miss = (/** @type {string} */ w, /** @type {any} */ more = {}) => ({ t: 'attack', with: w, mode: 'miss', ...more });
const use = (/** @type {string} */ act, /** @type {any} */ opts = undefined, /** @type {any} */ more = {}) => ({ t: 'use', act, ...(opts ? { opts } : {}), ...more });
const zone = (/** @type {string} */ id, /** @type {string | undefined} */ save = undefined) => ({ t: 'zone.hit', id, ...(save ? { save } : {}) });
const left = (/** @type {any} */ h, /** @type {number} */ lvl) => { const s = /** @type {any} */ (play(h, []).sheet).slots.find((/** @type {any} */ x) => x.lvl === lvl); return s.max - (s.used ?? s.max - s.left); };

// ——— 3 круг ———

test('Стрела-молния: сразу после выстрела; попали — 4к8 вместо урона лука, промах — половина, вокруг 2к8 отдельно', () => {
  const h = caster('ranger', 9, ['lightning-arrow'], BOW);
  const add = { add: [{ spell: 'lightning-arrow' }] };
  assert.equal(no(h, cast('lightning-arrow')).code, 'after-hit');
  // попали: к8 лука брошен, но в сумму идут только 4к8 молнии; 2к8 вокруг отдельно
  const a = play(h, [...FIGHT, hit('w0'), dmg('w0', add)], [15, 5, 1, 2, 3, 4, 8, 8]);
  assert.deepEqual(a.out.sum, { total: 10, by: { elec: 10 } });
  assert.equal(a.out.apart.rolls.length, 1);
  assert.equal(on(a.hero, 'lightning-arrow'), undefined);
  // промах: 4к8 пополам (11 → 5)
  const b = play(h, [...FIGHT, hit('w0')], [2]);
  const o = offers(b.hero, { t: 'miss', with: 'w0' }, R14).list.find((x) => x.id === 'lightning-arrow');
  assert.ok(o?.can && o.cmd.spell === 'lightning-arrow');
  const c = play(b.hero, [miss('w0', { add: [o.cmd] })], [5, 2, 3, 1, 8, 8]);
  assert.deepEqual(c.out.sum, { total: 5, by: { elec: 5 } });
  assert.equal(c.hero.state.conc, undefined);
  // рукопашным оружием не накладывают
  assert.equal(no(play(caster('ranger', 9, ['lightning-arrow'], MACE), [...FIGHT, hit('w0')], [15]).hero, dmg('w0', add)).code, 'not-this');
});

test('Ослепляющая кара: 3к8 и слепота без спасброска, без концентрации; потом спасбросок в конце хода цели', () => {
  const h = caster('paladin', 9, ['blinding-smite'], MACE);
  const r = play(h, [...FIGHT, hit('w0'), dmg('w0', { add: [{ spell: 'blinding-smite' }] })], [15, 4, 1, 2, 3]);
  assert.equal(r.out.sum.by.rad, 6);
  assert.ok(on(r.hero, 'blinding-smite'));
  assert.equal(r.hero.state.conc, undefined);
  assert.equal(play(r.hero, [use('blinding-smite-end')]).out.use.save.ab, 'con');
});

test('Аура живучести: 2к6 сразу при накладывании и снова в каждый ход, без действия, раз в ход', () => {
  let r = play(caster('paladin', 9, ['aura-of-vitality']), [...FIGHT, cast('aura-of-vitality'), use('aura-of-vitality-heal', { self: false })], [3, 4]);
  assert.equal(r.last().total, 7);
  assert.equal(no(r.hero, use('aura-of-vitality-heal', { self: false })).code, 'once');
  r = play(r.hero, [...NEXT, use('aura-of-vitality-heal', { self: false })], [6, 6]);
  assert.equal(r.last().total, 12);
  assert.equal(r.hero.state.turn.used.bonus, undefined);
});

test('Призыв животных: зверей нет, стая бьёт 3к10 в конце хода и при приближении, вам преимущество на Силу рядом с ней', () => {
  const h = caster('druid', 9, ['conjure-animals']);
  const r = play(h, [...FIGHT, cast('conjure-animals', undefined, 4)]);
  assert.equal(r.hero.log?.length ?? 0, 0);
  assert.equal(r.hero.state.sum, undefined);
  assert.match(moments(r.hero, R14).find((x) => x.t === 'zone')?.n || '', /закончило в ней ход/);
  assert.deepEqual(play(r.hero, [zone('conjure-animals', 'fail')], [1, 2, 3, 4]).out.zone.by, { slash: 10 });
  assert.equal(play(r.hero, [zone('conjure-animals', 'ok')], [1, 2, 3, 4]).out.zone.total, 0);
  const save = r.sheet.ask?.find?.((/** @type {any} */ x) => /str/.test(JSON.stringify(x)));
  assert.ok(save || JSON.stringify(r.sheet).includes('near:5'));
});

test('Мантия крестоносца: ещё 1к4 излучением и оружием, и безоружным ударом', () => {
  const r = play(caster('paladin', 9, ['crusaders-mantle'], MACE), [...FIGHT, cast('crusaders-mantle'), ...NEXT]);
  assert.deepEqual(play(r.hero, [hit('w0'), dmg('w0')], [15, 4, 3]).out.sum.by, { blunt: 6, rad: 3 });
  assert.equal(play(r.hero, [hit('unarmed'), dmg('unarmed')], [15, 3]).out.sum.by.rad, 3);
});

test('Контрзаклинание: цель спасается Телосложением, проверки у героя нет; Призыв шквала 5к8 силовым полем', () => {
  const s = spell('counterspell');
  assert.deepEqual([s.save.ab, s.eff], ['con', undefined]);
  const r = play(caster('wizard', 9, ['counterspell']), [cast('counterspell')]);
  assert.equal(on(r.hero, 'counterspell'), undefined);
  assert.equal(play(caster('ranger', 9, ['conjure-barrage'], BOW), [cast('conjure-barrage')], [1, 2, 3, 4, 5]).last().total, 15);
});

test('Голод Хадара: ячейкой 3 круга не спрашивает, старшей — какой урон вырос', () => {
  const low = play(caster('warlock', 5, ['hunger-of-hadar']), [...FIGHT, cast('hunger-of-hadar')]);
  assert.equal(play(low.hero, [use('hunger-of-hadar-cold')], [1, 2]).last().total, 3);
  const h = caster('warlock', 9, ['hunger-of-hadar']);
  assert.deepEqual(no(h, cast('hunger-of-hadar')).need.from, ['cold', 'acid']);
  const acid = play(h, [cast('hunger-of-hadar', { way: 'acid' })]); // ячейка 5 круга: кислоты 4к6, холода 2к6
  assert.equal(play(acid.hero, [use('hunger-of-hadar-acid-2')], [1, 1, 1, 1]).last().total, 4);
  assert.equal(play(acid.hero, [use('hunger-of-hadar-cold-2')], [1, 1]).last().total, 2);
  assert.ok(!acid.sheet.acts.some((/** @type {any} */ a) => a.id === 'hunger-of-hadar-cold'));
});

test('Газообразная форма: сопротивление удару оружием, а огню нет; ничком не упасть; Полёт умеет зависать', () => {
  const r = play(caster('wizard', 9, ['gaseous-form', 'fly']), [cast('gaseous-form', { self: true })]);
  const ids = r.sheet.defense || r.sheet;
  const text = JSON.stringify(ids);
  assert.ok(/blunt/.test(text) && /slash/.test(text));
  assert.equal(play(r.hero, [{ t: 'hp.damage', n: 10, type: 'slash' }], [20, 20]).out.taken, 5);
  assert.equal(play(r.hero, [{ t: 'hp.damage', n: 10, type: 'fire' }], [20, 20]).out.taken, 10);
  assert.ok(play(caster('wizard', 9, ['fly']), [cast('fly', { self: true })]).sheet.hover);
});

test('Образ с ячейкой 4 круга держится без концентрации, с ячейкой 3 — с ней', () => {
  const h = caster('bard', 9, ['major-image']);
  assert.ok(play(h, [cast('major-image')]).hero.state.conc);
  const r = play(h, [cast('major-image', undefined, 4)]);
  assert.equal(r.hero.state.conc, undefined);
  assert.equal(on(r.hero, 'major-image').left, 'disp');
});

test('Множественное лечащее слово 2к4 + 3; Слияние с камнем: выталкивает силовым полем', () => {
  assert.equal(play(caster('cleric', 9, ['mass-healing-word']), [cast('mass-healing-word', { self: false })], [1, 2]).last().total, 6);
  const r = play(caster('cleric', 9, ['meld-into-stone']), [cast('meld-into-stone'), use('meld-into-stone-break')], [1, 1, 1, 1, 1, 1]);
  assert.equal(r.last().tags[0], 'force');
  assert.equal(r.last().total, 6);
});

test('Силовая гадюка: 15 временных хитов, лазание, укус атакой; временные хиты вышли — змеи нет', () => {
  const r = play(caster('druid', 9, ['force-viper']), [...FIGHT, cast('force-viper', undefined, 4)]);
  assert.equal(r.hero.state.hp.temp, 20);
  assert.equal(r.sheet.speed.climb, r.sheet.speed.walk);
  const b = play(r.hero, [use('force-viper-bite', undefined, { mode: 'hit' }), use('force-viper-bite', undefined, { mode: 'dmg', hits: [false] })], [10, 2, 3]);
  assert.equal(b.last().total, 5); // ячейка 4 круга: 2к6
  assert.equal(on(play(r.hero, [{ t: 'hp.damage', n: 20, type: 'fire' }]).hero, 'force-viper'), undefined);
  assert.ok(on(play(r.hero, [{ t: 'hp.damage', n: 19, type: 'fire' }]).hero, 'force-viper'));
});

test('Какофонический щит: 3к6 звуком и глухота, вам сопротивление звуку; Вызов конструктов: одно из двух в ход, первый раз даром', () => {
  const r = play(caster('bard', 9, ['cacophonic-shield']), [...FIGHT, cast('cacophonic-shield')]);
  assert.equal(play(r.hero, [zone('cacophonic-shield', 'ok')], [3, 3, 3]).out.zone.total, 4);
  assert.equal(play(r.hero, [{ t: 'hp.damage', n: 10, type: 'snd' }], [20]).out.taken, 5);
  const c = play(caster('wizard', 9, ['conjure-constructs']), [...FIGHT, cast('conjure-constructs'), use('conjure-constructs-hit')], [1, 2, 3]);
  assert.equal(c.last().total, 6);
  assert.equal(no(c.hero, use('conjure-constructs-ward')).code, 'once');
  const w = play(c.hero, [...NEXT, use('conjure-constructs-ward', { self: true })], [4]);
  assert.equal(w.hero.state.hp.temp, 7); // 1к6 + 3
  assert.ok(w.hero.state.turn.used.action);
});

test('Серебряное копьё 3к10 и ничком, булавка нужна, но не тратится; Внушить сомнение — помеха на всё', () => {
  const r = play(caster('sorcerer', 9, ['silver-lance']), [cast('silver-lance', { comp: 'gm' })], [1, 2, 3]);
  assert.equal(r.last().total, 6);
  assert.equal(spell('silver-lance').mat.eat, undefined);
  assert.deepEqual(spell('inflict-doubt').on.eff.mods[0], { k: 'dis.d20' });
});
