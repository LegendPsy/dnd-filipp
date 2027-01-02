// @ts-check
// Черты «Ravenloft: The Horrors Within» (с. 32–35) в игре: тёмные дары и их плата. Числа выписаны руками из английского издания.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { rollMeaning } from '../../engine/ui/roll-meaning.js';
import { castWays } from '../../engine/core/gather.js';
import { T, hero, run, no, sheet, act, row, FIGHT, offered, advOf } from './feats24-hero.js';

const AB = (/** @type {string} */ id, ab = 'wis') => ({ [`${id}-ab`]: `${id}-ab-${ab}` });
const ways = (/** @type {any} */ h, /** @type {string} */ id) => castWays(sheet(h), T.of(h), id).map((w) => `${w.via}${w.ok ? '' : '!'}${w.lvl ? ` ${w.lvl}` : ''}`);
/** @param {string} id @param {any} [opts] */
const use = (id, opts) => ({ t: 'use', act: id, ...(opts ? { opts } : {}) });
/** Держится ли на герое эффект. @param {any} h @param {string} id */
const on = (h, id) => (h.state.act || []).some((/** @type {any} */ a) => a.id === id);
const has = (/** @type {any} */ h, /** @type {string} */ c) => sheet(h).cond.includes(c);
const res = (/** @type {any} */ h, /** @type {string} */ id) => sheet(h).res[id].left;
/** Воин 5 уровня: мастерство +3, Сл даров 13 + 3 = 16; Телосложение 16, спасбросок +6; Мудрость 15, +2; Харизма 14, +2. */
const CHECK = { t: 'roll.check', ab: 'wis', skill: 'survival' };

test('плата тёмного дара: на любом к20 выпала 1 — спасбросок Сл 13 + мастерство, провал включает дар, успех не стоит ничего', () => {
  const h = hero('aberrant-anatomy');
  assert.deepEqual(act(h, 'warping-flesh').trial, { ab: 'con', dc: 16 });
  // событие броска называет дар только при единице: проверка, спасбросок, атака
  const ev = (/** @type {any} */ r) => r.events.find((/** @type {any} */ e) => e.t === 'roll').one;
  assert.equal(ev(run(h, [CHECK], [1])), 'Плоть искажается');
  assert.equal(ev(run(h, [CHECK], [2])), undefined);
  assert.equal(ev(run(h, [{ t: 'roll.save', ab: 'dex' }], [1])), 'Плоть искажается');
  assert.deepEqual(offered(h, { t: 'one' }), ['warping-flesh']);
  // 9 + 6 = 15 — провал, 10 + 6 = 16 — успех
  const bad = run(h, [...FIGHT, use('warping-flesh')], [9]);
  assert.equal(bad.out.trial.ok, false);
  assert.ok(has(bad.hero, 'stunned') && has(bad.hero, 'incapacitated'));
  const ok = run(h, [use('warping-flesh')], [10]);
  assert.equal(ok.out.trial.ok, true);
  assert.ok(!has(ok.hero, 'stunned'));
  // до конца своего следующего хода: этот ход не считается
  const next = run(bad.hero, [{ t: 'turn.end' }]);
  assert.ok(has(next.hero, 'stunned'));
  const free = run(next.hero, [{ t: 'turn.start' }, { t: 'turn.end' }]);
  assert.ok(!has(free.hero, 'stunned'));
});

test('«Искажённое тело» (с. 32): Восприятие с двойным мастерством, слепое зрение 15 футов', () => {
  const s = sheet(hero('aberrant-anatomy'));
  assert.equal(s.skills.perception.v, 2 + 6);
  assert.equal(s.senses.blindsight, 15);
});

test('«Эхо души» (с. 33): два навыка, язык, двойное мастерство меняют после долгого отдыха; плата — недееспособность и полскорости', () => {
  const h = hero('echoing-soul', { picks: { 'echoing-soul-skills': ['arcana', 'stealth'], 'echoing-soul-expertise': 'echoing-soul-expertise-arcana', 'echoing-soul-lang': 'elvish' } });
  const s = sheet(h);
  assert.deepEqual([s.skills.arcana.v, s.skills.stealth.v], [2 + 6, 2 + 3]);
  assert.ok(s.langs.some((/** @type {any} */ l) => (l.id ?? l) === 'elvish'));
  const bad = run(h, [...FIGHT, use('intrusive-echoes')], [1]).hero;
  assert.ok(has(bad, 'incapacitated'));
  assert.equal(sheet(bad).speed.walk, Math.floor(s.speed.walk / 2));
});

test('«Собранный шёпот» (с. 33): заговор без материала, «Гадание» раз в день без компонентов, крик +мастерство к КД', () => {
  const h = hero('gathered-whispers', { picks: AB('gathered-whispers') });
  run(h, [{ t: 'cast', spell: 'message', via: 'free' }]);
  assert.deepEqual(ways(h, 'augury'), ['slot! 2', 'res 2']);
  // гадальных палочек на 25 зм нет, и они не нужны
  const r = run(h, [{ t: 'cast', spell: 'augury', via: 'res', res: 'augury' }]);
  assert.equal(res(r.hero, 'augury'), 0);
  assert.ok(offered(h, { t: 'hit' }).includes('unearthly-scream'));
  assert.equal(act(h, 'unearthly-scream').roll, '3');
  assert.equal(res(h, 'unearthly-scream'), 3);
  const deaf = run(h, [use('voices-from-beyond')], [1]).hero;
  assert.ok(has(deaf, 'deafened'));
  assert.deepEqual([advOf(deaf, { kind: 'skill', skill: 'survival' }), advOf(deaf, { kind: 'save', ab: 'con' })], [-1, 0]);
});

test('«Живая тень» (с. 33): удар тени +10 футов, на 1 тень решает ход к8', () => {
  const h = hero('living-shadow', { picks: AB('living-shadow'), items: [['longsword', 'main']] });
  const f = run(h, FIGHT).hero;
  const long = run(f, [use('lengthened-strike')]).hero;
  assert.equal(row(long, 'longsword').reach, 15);
  const hit = run(long, [{ t: 'attack', with: 'w0', mode: 'hit' }], [10]).hero;
  assert.equal(row(hit, 'longsword').reach ?? 5, 5, 'только эта атака');
  assert.equal(res(hit, 'lengthened-strike'), 2);
  // провал: недееспособен до начала следующего хода, там к8
  const bad = run(f, [use('ominous-will'), { t: 'turn.end' }], [1]).hero;
  assert.ok(has(bad, 'incapacitated'));
  const mine = run(bad, [{ t: 'turn.start' }]).hero;
  assert.ok(offered(mine, { t: 'turn-start' }).includes('shadow-will'));
  const fall = run(mine, [use('shadow-will')], [7]).hero;
  assert.ok(!has(fall, 'incapacitated'));
  assert.ok(has(fall, 'prone'), 'сбит с ног');
  assert.ok(no(fall, { t: 'attack', with: 'w0', mode: 'hit' }), 'ход окончен');
  const strike = run(mine, [use('shadow-will')], [4]).hero;
  assert.equal(no(strike, { t: 'attack', with: 'w0', mode: 'hit' }), undefined, 'одна атака можно');
  const wander = run(mine, [use('shadow-will')], [1]).hero;
  assert.ok(no(wander, { t: 'attack', with: 'w0', mode: 'hit' }));
  assert.equal(no(run(wander, [{ t: 'turn.end' }, { t: 'turn.start' }]).hero, { t: 'attack', with: 'w0', mode: 'hit' }), undefined, 'следующий ход обычный');
});

test('«Ходок туманов» (с. 34): телепорт мастерство раз; короткий отдых рядом с ночлегом — со спасброском', () => {
  const h = hero('mist-walker');
  assert.ok(offered(h, { t: 'damage', n: 5, type: 'fire' }).includes('mist-walk'));
  const r = run(h, [use('mist-walk'), use('mist-slip')]).hero;
  assert.equal(res(r, 'mist-walk'), 1);
  const hurt = structuredClone(h);
  hurt.state.hp.cur = 5;
  hurt.state.res = { 'second-wind': 1 };
  const lost = run(hurt, [{ t: 'rest.short', hd: 1 }], [9, 10]);
  assert.equal(lost.out.restSave.ok, false);
  assert.match(rollMeaning(lost.events.find((/** @type {any} */ e) => e.t === 'roll'), lost.events), /провал, отдых ничего не дал/);
  assert.deepEqual([lost.hero.state.hp.cur, lost.hero.state.hd?.[10] ?? 0, res(lost.hero, 'second-wind')], [5, 0, 0], 'ни хитов, ни запасов, кость цела');
  const good = run(hurt, [{ t: 'rest.short', hd: 1 }], [10, 10]);
  assert.deepEqual([good.hero.state.hp.cur, res(good.hero, 'second-wind')], [5 + 13, 1]);
  const far = run(hurt, [{ t: 'rest.short', hd: 1, far: true }], [10]);
  assert.equal(far.out.restSave, undefined);
  assert.equal(far.hero.state.hp.cur, 18);
});

test('«Вторая кожа» (с. 34): «Смена обличья» без концентрации; против воли — без ячейки, а потрачено — ошеломлён', () => {
  const h = hero('second-skin', { picks: { ...AB('second-skin', 'cha'), 'second-skin-catalyst': 'second-skin-catalyst-5' } });
  const own = run(h, [{ t: 'cast', spell: 'alter-self', via: 'res', res: 'alter-self', opts: { pick: 'aquatic', way: 'aquatic' } }]).hero;
  assert.equal(own.state.conc, undefined);
  assert.ok(on(own, 'alter-self'));
  assert.ok(act(h, 'involuntary-change').ok !== false && act(h, 'involuntary-stun').ok === false);
  const calm = run(h, [use('involuntary-change')], [14]).hero;
  assert.equal(res(calm, 'alter-self'), 1, 'успех: раз цел');
  const bad = run(h, [use('involuntary-change', { way: 'aquatic', pick: 'aquatic' })], [13]).hero;
  assert.deepEqual([res(bad, 'alter-self'), on(bad, 'alter-self'), bad.state.conc], [0, true, undefined]);
  const again = run(own, [use('involuntary-stun')], [1]).hero;
  assert.ok(has(again, 'stunned'));
});

test('«Острый глаз» (с. 32): преимущество на «Поиск» и «Изучение»; не удалось — раз возвращается', () => {
  const h = hero('sharp-eye');
  const on1 = run(h, [use('sharp-eye')]).hero;
  assert.equal(advOf(on1, { kind: 'skill', skill: 'survival' }), 1);
  const r = run(on1, [CHECK], [5, 12]);
  assert.equal(res(r.hero, 'sharp-eye'), 2);
  assert.equal(advOf(r.hero, { kind: 'skill', skill: 'survival' }), 0, 'только на эту проверку');
  assert.ok(offered(r.hero, { t: 'fail-check', roll: r.out.roll }).includes('die-back'));
  assert.equal(res(run(r.hero, [{ t: 'die.back', roll: r.out.roll }]).hero, 'sharp-eye'), 3);
});

test('«Выживший» (с. 32): переброс инициативы при 9 и меньше; +мастерство к спасброску от страха и чар', () => {
  const h = hero('survivor');
  const low = run(h, [{ t: 'roll.init' }], [9]), high = run(h, [{ t: 'roll.init' }], [10]);
  assert.ok(offered(low.hero, { t: 'fail-check', roll: low.out.roll }).includes('hypervigilance'));
  assert.ok(!offered(high.hero, { t: 'fail-check', roll: high.out.roll }).includes('hypervigilance'));
  const re = run(low.hero, [{ t: 'reroll', roll: low.out.roll, via: 'hypervigilance' }], [4]);
  assert.equal(re.hero.log.at(-1).nat, 4, 'новое число обязательно');
  const s = run(h, [{ t: 'roll.save', ab: 'wis', dc: 15 }], [11]);
  assert.equal(s.hero.log.at(-1).ok, false);
  const up = run(s.hero, [use('steel-yourself', { roll: s.out.roll })]);
  assert.equal(up.hero.log.find((/** @type {any} */ e) => e.id === s.out.roll).ok, true);
  assert.equal(res(up.hero, 'steel-yourself'), 0);
});

test('«Симбиоз» (с. 34): навык, кость хитов к спасброску; на 1 — очарован 1к12 часов, урон даёт повторить', () => {
  const h = hero('symbiotic-being', { picks: { 'symbiotic-being-skill': 'deception', 'symbiotic-being-lang': 'elvish' } });
  assert.equal(sheet(h).skills.deception.v, 2 + 3);
  const s = run(h, [{ t: 'roll.save', ab: 'dex', dc: 15 }], [8]);
  const up = run(s.hero, [use('sustained-symbiosis', { roll: s.out.roll })], [7]).hero;
  assert.equal(up.log.find((/** @type {any} */ e) => e.id === s.out.roll).total, 8 + 2 + 7);
  assert.deepEqual([up.state.hd[10], res(up, 'sustained-symbiosis')], [1, 2]);
  const bad = run(h, [use('symbiotic-agenda')], [1, 6]).hero;
  assert.ok(has(bad, 'charmed'));
  assert.equal(bad.state.act.find((/** @type {any} */ a) => a.id === 'symbiotic-agenda').left, '6 h');
  assert.ok(offered(bad, { t: 'damage', n: 3, type: 'fire' }).includes('symbiotic-agenda-save'));
  assert.ok(has(run(bad, [use('symbiotic-agenda-save')], [13]).hero, 'charmed'), '13 + 2 = 15 — провал');
  assert.ok(!has(run(bad, [use('symbiotic-agenda-save')], [14]).hero, 'charmed'));
});

test('«Касание смерти» (с. 35): сопротивление не помогает; спасброски от смерти с помехой', () => {
  const h = hero('touch-of-death', { picks: AB('touch-of-death') });
  run(h, [{ t: 'cast', spell: 'chill-touch', via: 'free' }]);
  assert.equal(advOf(h, { kind: 'death' }), -1);
  assert.equal(sheet(h).changes.get('ignore.res.necro', { spell: true, spellId: 'chill-touch' }).length, 1);
  assert.equal(sheet(h).changes.get('ignore.res.necro', { spell: true, spellId: 'vampiric-touch' }).length, 0);
});

test('«Наблюдатели» (с. 35): заклинания зверей, к4 к «Поиску»; на 1 — минута помехи, в конце хода повтор', () => {
  const h = hero('watchers', { picks: AB('watchers') });
  assert.deepEqual([ways(h, 'beast-sense'), ways(h, 'speak-with-animals')], [['slot! 2', 'res 2'], ['slot! 1', 'res 1']]);
  const plain = run(h, [CHECK], [10, 4]).hero.log.at(-1).total;
  assert.equal(run(h, [{ ...CHECK, yes: ['vs:search-act'] }], [10, 4]).hero.log.at(-1).total, plain + 4);
  const bad = run(h, [...FIGHT, use('incessant-watchers')], [1]).hero;
  for (const q of [{ kind: 'skill', skill: 'survival' }, { kind: 'save', ab: 'con' }, { kind: 'init' }]) assert.equal(advOf(bad, q), -1);
  assert.ok(offered(bad, { t: 'turn-end' }).includes('incessant-watchers-save'));
  // сам повтор тоже с помехой: 20 и 13 — берётся 13, 13 + 2 = 15 — мало
  assert.ok(on(run(bad, [use('incessant-watchers-save')], [20, 13]).hero, 'incessant-watchers'));
  assert.ok(!on(run(bad, [use('incessant-watchers-save')], [20, 14]).hero, 'incessant-watchers'));
});
