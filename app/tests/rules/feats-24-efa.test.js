// @ts-check
// Метки дракона 2024 года (Eberron: Forge of the Artificer, с. 39–45) в игре. Числа выписаны руками из английского издания.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { rollInfo } from '../../engine/core/rolls.js';
import { castWays } from '../../engine/core/gather.js';
import { Report } from '../../engine/format/check.js';
import { checkHero, walkHero } from '../../engine/format/hero.js';
import { T, hero, run, no, sheet, act, FIGHT, offered } from './feats24-hero.js';

const AB = (/** @type {string} */ id, ab = 'wis') => ({ [`dragonmark-${id}-ab`]: `dragonmark-${id}-ab-${ab}` });
const ways = (/** @type {any} */ h, /** @type {string} */ id) => castWays(sheet(h), T.of(h), id).map((w) => `${w.via}${w.ok ? '' : '!'}${w.lvl ? ` ${w.lvl}` : ''}`);
/** Кости, которые навык бросает вместе с к20. @param {any} h @param {string} id */
const skillDice = (h, id) => JSON.stringify(rollInfo(sheet(h), { kind: 'skill', skill: id }));

test('метка (с. 39–42): к4 к своим навыкам, заклинания без ячейки раз в день и ячейками, с 3 уровня второе; с большой меткой к6', () => {
  const h = hero('dragonmark-detection', { picks: AB('detection'), cls: 'wizard', n: 5 });
  assert.match(skillDice(h, 'investigation'), /1d4/);
  assert.match(skillDice(h, 'insight'), /1d4/);
  assert.deepEqual(ways(h, 'detect-magic').slice(0, 2), ['slot 1', 'res 1']);
  assert.deepEqual(ways(h, 'see-invisibility').slice(0, 2), ['slot 2', 'res 2']);
  const two = hero('dragonmark-detection', { picks: AB('detection'), cls: 'wizard', n: 2 });
  assert.deepEqual(ways(two, 'see-invisibility'), []);
  const big = hero('dragonmark-detection', { picks: AB('detection'), cls: 'wizard', n: 5, more: [['greater-mark-of-detection', 'int']] });
  assert.match(skillDice(big, 'investigation'), /1d6/);
  assert.doesNotMatch(skillDice(big, 'investigation'), /1d4/);
  // делится только бесплатным разом
  assert.ok(offered(big, { t: 'cast', spell: 'see-invisibility', via: 'res' }).includes('greater-mark-of-detection-share'));
  assert.ok(!offered(big, { t: 'cast', spell: 'see-invisibility', via: 'slot', slot: 2 }).includes('greater-mark-of-detection-share'));
  assert.ok(!offered(h, { t: 'cast', spell: 'see-invisibility', via: 'res' }).includes('greater-mark-of-detection-share'));
});

test('заклинания метки входят в список класса; вторую метку взять нельзя', () => {
  const h = hero('dragonmark-storm', { picks: AB('storm'), cls: 'wizard', n: 5 });
  assert.ok(h && sheet(h).res['gust-of-wind'].max === 1);
  assert.ok(sheet(h).resist?.elec || JSON.stringify(sheet(h)).includes('"elec"'));
  const lv = hero('dragonmark-storm', { n: 6 });
  lv.build.gain = [];
  lv.build.lv[3].picks = { asi: { feat: 'dragonmark-storm' }, ...AB('storm') };
  assert.ok(!checkHero(lv, T.of(lv)).some((/** @type {string} */ e) => e.startsWith('build.lv[3]')), 'одна метка: ' + checkHero(lv, T.of(lv)).join('\n'));
  lv.build.lv[5].picks = { asi: { feat: 'dragonmark-shadow' }, ...AB('shadow') };
  const bad = checkHero(lv, T.of(lv));
  assert.ok(bad.some((/** @type {string} */ e) => e.includes('похожая у героя уже есть')), bad.join('\n'));
});

test('«Метка пути» (с. 41): скорость +5; «Метка стража» (с. 41): закрыть собой соседа бонус мастерства раз в день', () => {
  const base = sheet(hero('tough')).speed.walk;
  assert.equal(sheet(hero('dragonmark-passage', { picks: AB('passage') })).speed.walk, base + 5);
  const h = hero('dragonmark-sentinel', { picks: AB('sentinel') });
  assert.equal(act(h, 'dragonmark-sentinel-swap').max ?? sheet(h).res['dragonmark-sentinel-swap'].max, 3);
  assert.ok(offered(h, { t: 'ally-hit' }).includes('dragonmark-sentinel-swap'));
  const big = hero('dragonmark-sentinel', { picks: AB('sentinel'), more: [['greater-mark-of-sentinel', 'str']], items: [['longsword', 'main']] });
  const list = offered(big, { t: 'ally-hit' });
  assert.ok(list.includes('greater-mark-of-sentinel-swap') && !list.includes('dragonmark-sentinel-swap'), list.join());
  const r = run(big, [...FIGHT, { t: 'turn.end' }, { t: 'use', act: 'greater-mark-of-sentinel-swap' }]);
  assert.equal(sheet(r.hero).res['dragonmark-sentinel-swap'].left, 2);
  run(r.hero, [{ t: 'attack', with: 'w0', mode: 'hit' }]); // удар той же реакцией уже оплачен
});

test('«Большая метка исцеления» (с. 44): «Лечение ран» даром бонус мастерства раз, единицы и двойки как 3', () => {
  const h = hero('dragonmark-healing', { picks: AB('healing'), more: [['greater-mark-of-healing', 'wis']] });
  const s = sheet(h);
  const free = castWays(s, T.of(h), 'cure-wounds').find((w) => w.via === 'res');
  assert.equal(free?.max, 3);
  h.state.hp.cur = 1;
  const r = run(h, [{ t: 'cast', spell: 'cure-wounds', via: 'res', res: free?.res, opts: { self: true } }], [1]);
  assert.equal(r.hero.state.hp.cur, 1 + 3 + 3); // к8 выпала 1 и считается 3, Мудрость 14 + 1 дварфа + 1 черты = 16
});

test('«Большая метка созидания» и «тени» (с. 44–45): даром будто ячейкой 3 круга', () => {
  const m = hero('dragonmark-making', { picks: AB('making'), more: [['greater-mark-of-making', 'int']] });
  assert.deepEqual(ways(m, 'magic-weapon').filter((w) => w.startsWith('res')), ['res 3']);
  assert.deepEqual(ways(hero('dragonmark-making', { picks: AB('making') }), 'magic-weapon').filter((w) => w.startsWith('res')), ['res 2']);
  const s = hero('dragonmark-shadow', { picks: AB('shadow'), more: [['greater-mark-of-shadow', 'dex']] });
  assert.deepEqual(ways(s, 'invisibility').filter((w) => w.startsWith('res')), ['res 3']);
});

test('«Большая метка гостеприимства», «бури», «ухода», «защиты» (с. 43–45)', () => {
  const g = hero('dragonmark-hospitality', { picks: AB('hospitality'), more: [['greater-mark-of-hospitality', 'cha', { 'greater-mark-of-hospitality-ab': 'greater-mark-of-hospitality-ab-wis' }]] });
  g.state.exh = 2;
  const r = run(g, [{ t: 'use', act: 'greater-mark-of-hospitality-feast', opts: { self: true } }]);
  assert.equal(r.hero.state.exh, 1);
  assert.equal(r.hero.state.hp.temp, 3 + 2); // бонус мастерства 3, Мудрость 15
  assert.ok(no(r.hero, { t: 'use', act: 'greater-mark-of-hospitality-feast', opts: { self: true } }));
  const st = hero('dragonmark-storm', { picks: AB('storm'), more: [['greater-mark-of-storm', 'dex']] });
  const fly = run(st, [{ t: 'cast', spell: 'gust-of-wind', via: 'res', res: 'gust-of-wind' }, { t: 'use', act: 'greater-mark-of-storm-fly' }]);
  assert.equal(sheet(fly.hero).speed.fly, 60);
  assert.ok(!sheet(run(fly.hero, [{ t: 'conc.drop' }]).hero).speed.fly, 'порыв кончился — полёта нет');
  const ha = hero('dragonmark-handling', { picks: AB('handling'), more: [['greater-mark-of-handling', 'wis']] });
  assert.equal(act(ha, 'greater-mark-of-handling-subdue').save.dc, 8 + 3 + 3); // Мудрость 14, +1 дварфа, +1 черты
  const w = hero('dragonmark-warding', { picks: AB('warding'), more: [['greater-mark-of-warding', 'int']] });
  assert.ok(offered(w, { t: 'attacked' }).includes('greater-mark-of-warding-ward') && offered(w, { t: 'ally-attacked' }).includes('greater-mark-of-warding-ward'));
});

const ABER = { 'aberrant-dragonmark-cantrip': 'fire-bolt', 'aberrant-dragonmark-spell': 'magic-missile' };
test('«Искажённая метка» (с. 39): без +1, стойкость к4, заклинание раз до короткого отдыха и ячейками; большая — к6 и кости хитов заговором', () => {
  const h = hero('aberrant-dragonmark', { picks: ABER, cls: 'wizard' });
  assert.equal(sheet(h).scores.con, 16); // 14 и +2 дварфа, без прибавки черты
  assert.deepEqual(ways(h, 'magic-missile').slice(0, 2), ['slot 1', 'res 1']);
  const r = run(h, [{ t: 'roll.save', ab: 'con' }], [5]);
  assert.ok(offered(r.hero, { t: 'fail-save', roll: r.out.roll }).includes('aberrant-fortitude'));
  const d = run(h, [{ t: 'roll.save', ab: 'dex' }], [5]);
  assert.ok(!offered(d.hero, { t: 'fail-save', roll: d.out.roll }).includes('aberrant-fortitude'));
  assert.ok(offered(h, { t: 'cast', spell: 'magic-missile', via: 'slot', slot: 3 }).includes('aberrant-surge'));
  const big = hero('aberrant-dragonmark', { picks: ABER, cls: 'wizard', more: [['greater-aberrant-mark', 'con']] });
  const b = run(big, [{ t: 'roll.save', ab: 'con' }], [5]);
  const l = offered(b.hero, { t: 'fail-save', roll: b.out.roll });
  assert.ok(l.includes('greater-aberrant-fortitude') && !l.includes('aberrant-fortitude'));
  const x = run(big, [{ t: 'cast', spell: 'fire-bolt' }, { t: 'use', act: 'greater-aberrant-burst', opts: { n: 2 } }], [10, 4, 5]);
  // в «Запасах» у запаса короткое имя: «Искажённая метка: вдохновение» в плитку не входит
  assert.equal(sheet(big).res['greater-aberrant-burst'].n, 'Вдохновение метки');
  assert.equal(x.hero.state.hd?.d6 ?? 2, 2);
  assert.ok(x.hero.state.hp.temp >= 2 + 3);
});

test('«Могучая метка» (с. 45): своя ячейка на круге «половина уровня вверх», заклинания метки подготовлены и не в лимите, растёт характеристика метки', () => {
  const h = hero('dragonmark-passage', { picks: AB('passage'), cls: 'wizard', n: 5, more: [['potent-dragonmark', 'wis']] });
  assert.deepEqual(ways(h, 'misty-step'), ['slot 2', 'res 2', 'alt 3']);
  assert.deepEqual(ways(h, 'blink'), ['slot 3', 'alt 3']);
  assert.deepEqual(ways(h, 'dimension-door'), ['slot! 4']); // 4 круг выше ячейки метки на 5 уровне
  const r = run(h, [{ t: 'cast', spell: 'blink', via: 'alt' }]);
  assert.equal(r.out.cast.slot, 3);
  assert.equal(sheet(r.hero).res['potent-dragonmark-slot'].left, 0);
  assert.ok(no(r.hero, { t: 'cast', spell: 'misty-step', via: 'alt' }));
  assert.ok(no(h, { t: 'cast', spell: 'fireball', via: 'alt' }));
  const w = walkHero(h, T.of(h), new Report());
  assert.equal(w.main, 'wizard');
  assert.ok(w.gifts.some((/** @type {any} */ g) => g.id === 'teleportation-circle'));
  // без чужой ячейки: у героя без могучей метки такого способа нет
  assert.deepEqual(ways(hero('dragonmark-passage', { picks: AB('passage'), cls: 'wizard' }), 'misty-step'), ['slot 2', 'res 2']);
});

test('«Дар Сиберис» (с. 45): заклинание до 8 круга раз за отдых, без компонентов только даром', () => {
  const h = hero('boon-of-siberys', { ab: 'cha', cls: 'sorcerer', n: 19, picks: { 'boon-of-siberys-ab': 'boon-of-siberys-ab-cha', 'boon-of-siberys-spell': 'heroes-feast' } });
  assert.deepEqual(ways(h, 'heroes-feast').slice(0, 2), ['slot 6', 'res 6']);
  const r = run(h, [{ t: 'cast', spell: 'heroes-feast', via: 'res', res: 'heroes-feast', opts: { self: true } }]);
  assert.match(JSON.stringify(r.out.cast.alter || []), /VSME/);
});
