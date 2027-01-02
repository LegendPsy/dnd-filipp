// Последняя сверка, шаг 7: хвосты прошлых сверок. Каждая семья — одним-двумя героями на стол.
import test from 'node:test';
import assert from 'node:assert/strict';
import { hero, run, use, refuse, onHit, row, act, D, rules, FIGHT } from './final-kit.js';
import { apply } from '../../engine/core/apply.js';
import { restPicks } from '../../engine/core/repick.js';

const LONG = { t: 'rest.long' };
const pick = (/** @type {string} */ c, /** @type {any} */ opts = undefined) => ({ t: 'pick.set', c, ...(opts ? { opts } : {}) });
/** @param {any} h @param {string} c @returns {any} */
const line = (h, c) => restPicks(h, rules).find((x) => x.c === c);
const spell = (/** @type {any} */ h, /** @type {string} */ id) => D(h).spells.find((/** @type {any} */ s) => s.id === id);

// ───────────────────────── Выбор после отдыха ─────────────────────────

test('Формулы заговоров: после продолжительного отдыха один заговор меняется на другой, второй раз нельзя', () => {
  let h = hero('wizard', 5, 'evocation', { picks: { 'wizard-cantrips': ['fire-bolt', 'light', 'mage-hand', 'prestidigitation'] } });
  assert.equal(line(h, 'wizard-cantrips').open, false, 'до отдыха менять нельзя');
  assert.equal(refuse(h, pick('wizard-cantrips')).code, 'rest');
  h = run(h, [LONG]);
  assert.deepEqual(refuse(h, pick('wizard-cantrips')).need.from, ['fire-bolt', 'light', 'mage-hand', 'prestidigitation']);
  const from = refuse(h, pick('wizard-cantrips', { out: 'light' })).need.from;
  assert.ok(from.includes('ray-of-frost') && !from.includes('fire-bolt') && !from.includes('sacred-flame'), 'только заговоры волшебника, которых нет');
  h = run(h, [pick('wizard-cantrips', { out: 'light', v: 'ray-of-frost' })]);
  assert.ok(spell(h, 'ray-of-frost') && !spell(h, 'light'));
  assert.equal(refuse(h, pick('wizard-cantrips', { out: 'fire-bolt', v: 'light' })).code, 'rest');
});

test('Мастерство заклинателя: оба заклинания меняются 8 часами учёбы, день начался — уже нет', () => {
  const book = ['shield', 'magic-missile', 'sleep', 'alarm', 'feather-fall', 'identify', 'grease', 'detect-magic', 'misty-step', 'web'];
  let h = hero('wizard', 18, 'evocation', { picks: { 'wizard-spellbook': book, 'spell-mastery-1': ['shield'], 'spell-mastery-2': ['misty-step'] } });
  h = run(h, [LONG]);
  const from = refuse(h, pick('spell-mastery-1')).need.from;
  assert.ok(from.includes('sleep') && !from.includes('web') && !from.includes('burning-hands'), 'своя книга, свой круг');
  h = run(h, [pick('spell-mastery-1', { v: 'sleep' }), pick('spell-mastery-2', { v: 'web' })]);
  assert.deepEqual(line(h, 'spell-mastery-1').now, ['sleep']);
  assert.deepEqual(line(h, 'spell-mastery-2').now, ['web']);
  h = run(h, [LONG, ...FIGHT]);
  assert.deepEqual(line(h, 'spell-mastery-2').now, ['web'], 'новый отдых выбранного не сбрасывает');
  assert.equal(refuse(h, pick('spell-mastery-1', { v: 'shield' })).code, 'rest');
});

test('Спиритический сеанс: заклинание на день даёт сам сеанс, круг не выше бонуса мастерства', () => {
  let h = hero('bard', 13, 'spirits');
  const from = refuse(h, use('spirit-session')).need.from;
  assert.ok(from.some((/** @type {string} */ id) => rules.spells.get(id)?.lvl === 5));
  assert.ok(from.every((/** @type {string} */ id) => (rules.spells.get(id)?.lvl ?? 9) <= 5), 'ячейки 7 круга есть, но участников не больше пяти');
  h = run(h, [use('spirit-session', { v: 'raise-dead' })]);
  assert.ok(spell(h, 'raise-dead'));
  assert.equal(refuse(h, use('spirit-session', { v: 'raise-dead' })).code, 'used');
  h = run(h, [LONG]);
  assert.equal(spell(h, 'raise-dead'), undefined, 'после продолжительного отдыха забыто');
});

// ───────────────────────── «Если уже владеете, другое» ─────────────────────────

test('Уже владеете: умение даёт другое на выбор, а кто не владел, того не спрашивают', () => {
  assert.equal(line(hero('fighter', 7, 'samurai'), 'elegant-courtier-save'), undefined);
  assert.equal(line(hero('fighter', 7, 'purple-dragon-knight'), 'royal-envoy-skill'), undefined);
  assert.equal(line(hero('artificer', 3, 'battle-smith'), 'battle-smith-tools-other'), undefined);

  // первый уровень жреца: спасбросок Мудрости уже свой
  let h = hero('fighter', 8);
  h.build.lv[0] = { cls: 'cleric', hp: 'max', sub: 'life', picks: {} };
  h.build.lv[3].sub = 'samurai';
  h = run(h, [pick('elegant-courtier-save', { v: 'elegant-courtier-save-int' })]);
  assert.equal(D(h).saves.int.prof, true);

  h = hero('fighter', 7, 'purple-dragon-knight');
  h.build.bg = 'guild-artisan';
  assert.deepEqual(refuse(h, pick('royal-envoy-skill')).need.from.toSorted(), ['animals', 'intimidation', 'performance'], 'Проницательность дала предыстория');

  h = hero('artificer', 3, 'battle-smith');
  h.build.picks['dwarf-tool'] = ['smiths-tools'];
  h = run(h, [pick('battle-smith-tools-other', { v: 'weavers-tools' })]);
  assert.ok(D(h).prof.tools.includes('weavers-tools'));

  h = hero('barbarian', 3, 'giant');
  h.build.race = 'goliath';
  delete h.build.sub;
  assert.ok(!refuse(h, pick('giant-power-lang')).need.from.includes('giant'));
});

test('Улучшенная малая иллюзия: заговор уже есть, берут другой, и больше не спрашивают', () => {
  let h = hero('wizard', 2, 'school-of-illusion', { picks: { 'wizard-cantrips': ['minor-illusion', 'fire-bolt', 'light'] } });
  const from = refuse(h, pick('improved-minor-illusion-cantrip')).need.from;
  assert.ok(from.includes('mage-hand') && !from.includes('fire-bolt') && !from.includes('minor-illusion'));
  h = run(h, [pick('improved-minor-illusion-cantrip', { v: 'mage-hand' })]);
  assert.ok(spell(h, 'mage-hand') && spell(h, 'minor-illusion'));
  assert.equal(line(h, 'improved-minor-illusion-cantrip'), undefined);
});

// ───────────────────────── Книги ритуалов ─────────────────────────

const GOLD = (/** @type {any} */ h, /** @type {number} */ gp) => { h.bag.money = { gp }; return h; };
const copy = (/** @type {string} */ id, /** @type {any} */ more = {}) => ({ t: 'book.copy', spell: id, ...more });

test('Книга древних секретов: найденный ритуал любого списка до половины уровня колдуна, 50 зм за круг', () => {
  let h = GOLD(hero('warlock', 5, 'fiend', { picks: { 'pact-boon': ['pact-of-the-tome'], invocations: ['devils-sight', 'agonizing-blast', 'book-of-ancient-secrets'] } }), 500);
  h.build.lv[4].picks['ancient-secrets-rituals'] = ['identify', 'find-familiar'];
  assert.deepEqual(D(h).tomes.warlock, { max: 3, lists: 'any' });
  assert.equal(refuse(h, copy('identify')).code, 'have');
  assert.equal(refuse(h, copy('fireball')).code, 'not-list', 'не ритуал');
  assert.equal(refuse(h, copy('commune')).code, 'too-high', '5 круг на 5 уровне рано');
  h = run(h, [copy('water-breathing')]);
  assert.equal(h.bag.money.gp, 350);
  assert.ok(D(h).book.warlock.includes('water-breathing'));
  h = run(h, [{ t: 'cast', spell: 'water-breathing', via: 'ritual', opts: { self: true } }]);
  assert.equal(D(h).pact.used, 0, 'ритуал ячейку не тратит');
});

test('Ритуальный заклинатель: своя книга, список выбранного класса, накладывается ритуалом со своей характеристикой', () => {
  let h = GOLD(hero('fighter', 5), 500);
  h.build.lv[3].picks.asi = { feat: 'ritual-caster' };
  Object.assign(h.build.lv[3].picks, { 'ritual-caster-class': 'ritual-caster-cleric', 'ritual-caster-cleric-rituals': ['detect-magic', 'ceremony'] });
  assert.deepEqual(D(h).tomes['ritual-caster'], { max: 3, lists: ['cleric'] });
  assert.equal(refuse(h, copy('find-familiar')).code, 'not-list', 'ритуал волшебника');
  h = run(h, [copy('silence')]);
  assert.equal(h.bag.money.gp, 400);
  assert.equal(spell(h, 'silence').ab, 'wis');
  run(h, [{ t: 'cast', spell: 'silence' }]);
  assert.ok(refuse(h, { t: 'cast', spell: 'silence', slot: 2 }), 'иначе, кроме как ритуалом, нельзя');
});

// ───────────────────────── Подклассы: было словами ─────────────────────────

test('Шёпот мёртвых и Знание веков: навык или инструмент, которого нет, работает сразу', () => {
  let h = hero('rogue', 3, 'phantom');
  const from = refuse(h, use('whispers-of-the-dead')).need.from;
  assert.ok(from.includes('smiths-tools') && !from.includes('thieves-tools'), 'воровскими инструментами плут уже владеет');
  h = run(h, [use('whispers-of-the-dead', { way: 'smiths-tools' })]);
  assert.ok(D(h).prof.tools.includes('smiths-tools'));
  assert.equal(refuse(h, use('whispers-of-the-dead', { way: 'history' })).code, 'used');
  h = run(h, [{ t: 'rest.short' }]);
  assert.ok(D(h).prof.tools.includes('smiths-tools'), 'держится до следующего выбора');
  h = run(h, [use('whispers-of-the-dead', { way: 'history' })]);
  assert.ok(D(h).skills.history.prof && !D(h).prof.tools.includes('smiths-tools'));
  h = run(hero('cleric', 2, 'knowledge-domain'), [use('knowledge-of-the-ages', { way: 'navigators-tools' })]);
  assert.ok(D(h).prof.tools.includes('navigators-tools'));
});

test('На одну атаку один приём Мастера боевых искусств и одна техника Открытой ладони', () => {
  const h = hero('monk', 5, 'way-of-the-open-hand');
  let f = run(h, [...FIGHT, { t: 'attack', with: 'unarmed' }, { t: 'attack', with: 'unarmed', mode: 'dmg' }, use('flurry-of-blows'), { t: 'attack', with: 'unarmed' }], [15, 3, 15, 3]);
  const both = refuse(f, { t: 'attack', with: 'unarmed', mode: 'dmg', add: ['open-hand-prone', 'open-hand-push'] });
  assert.equal(both.code, 'combo');
  f = run(f, [{ t: 'attack', with: 'unarmed', mode: 'dmg', add: ['open-hand-prone'] }]);

  let m = hero('fighter', 3, 'battle-master', { picks: { maneuvers: ['precision-attack', 'trip-attack', 'feinting-attack'] }, items: [['longsword', 'main']] });
  m = run(m, [...FIGHT, { t: 'attack', with: 'w0' }], [9]);
  const roll = m.log.findLast((/** @type {any} */ x) => x.kind === 'attack').id;
  assert.ok(onHit(m, 'w0', { roll }).includes('man-trip-attack'));
  m = run(m, [use('man-precision-attack', { roll })], [5]);
  assert.ok(!onHit(m, 'w0', { roll }).includes('man-trip-attack'), 'приём на эту атаку уже взят');
  assert.equal(refuse(m, { t: 'attack', with: 'w0', mode: 'dmg', add: ['man-trip-attack'] }).code, 'combo');
});

test('Стойкость перед смертью: концентрация и оружие в руках остаются, урон проверяет концентрацию как обычно', () => {
  let h = hero('fighter', 18, 'samurai', { items: [['longsword', 'main']], score: { con: 8 } });
  h.build.lv.push(...Array.from({ length: 2 }, () => ({ cls: 'cleric', hp: 'avg', picks: {}, sub: undefined })));
  h.build.lv[18] = { cls: 'cleric', hp: 'avg', picks: {}, sub: 'life' };
  h.build.lv[19] = { cls: 'cleric', hp: 'avg', picks: {} };
  h.state.prep = { cleric: ['bless'] };
  h.state.hp.cur = 12;
  h = run(h, [...FIGHT, { t: 'cast', spell: 'bless', opts: { self: true } }, { t: 'turn.end' }]);
  assert.equal(h.state.conc.id, 'bless');
  const down = run(h, [{ t: 'hp.damage', n: h.state.hp.cur }]);
  assert.equal(down.state.conc, null);
  const up = run(down, [use('strength-before-death')], [20]);
  assert.equal(up.state.conc.id, 'bless');
  assert.ok(!D(up).cond.includes('unconscious') && !D(up).cond.includes('prone'));
  assert.equal(up.bag.items[0].eq, 'main');
  assert.equal(up.state.wake, undefined);
  assert.equal(run(down, [use('strength-before-death')], [2]).state.conc, null, 'спасбросок концентрации провален');
  assert.ok(D(run(up, [{ t: 'turn.start' }, { t: 'turn.end' }])).cond.includes('unconscious'), 'ход кончился, хитов 0');
  assert.equal(run(down, [{ t: 'turn.start' }]).state.wake, undefined, 'не ответили сразу: поздно');
});

test('Душа изобретения: одно вливание кончается, остаётся 1 хит, концентрация и вещи в руках на месте', () => {
  let h = hero('artificer', 20, 'battle-smith', { picks: { 'artificer-infusions': ['homunculus-servant', 'replicate-bag-of-holding', 'replicate-alchemy-jug', 'enhanced-defense'] }, items: [['longsword', 'main']] });
  h = run(h, [use('infuse-replicate-bag-of-holding'), use('infuse-replicate-alchemy-jug')]);
  h = run(h, [...FIGHT, { t: 'turn.end' }, { t: 'hp.damage', n: h.state.hp.cur }]);
  assert.deepEqual(refuse(h, use('soul-of-artifice')).need.from, ['infuse-replicate-bag-of-holding', 'infuse-replicate-alchemy-jug']);
  h = run(h, [use('soul-of-artifice', { end: 'infuse-replicate-alchemy-jug' })]);
  assert.equal(h.state.hp.cur, 1);
  assert.deepEqual(D(h).cond, []);
  assert.ok(!h.bag.items.some((/** @type {any} */ x) => x.id === 'alchemy-jug') && h.bag.items.some((/** @type {any} */ x) => x.id === 'bag-of-holding'));
  assert.equal(h.bag.items[0].eq, 'main');
});

test('Копия обычной волшебной вещи: выбирают любую, кроме зелий и свитков, она ложится в сумку', () => {
  const h = hero('artificer', 2, null, { picks: { 'artificer-infusions': ['replicate-common', 'replicate-common-2', 'enhanced-defense', 'homunculus-servant'] } });
  const from = rules.choices.get('replicate-common-item')?.c.from.opts.map((/** @type {any} */ o) => o.id.slice('replicate-common-'.length)) ?? [];
  assert.ok(from.length > 100 && from.includes('staff-of-birdcalls') && !from.includes('potion-of-healing'));
  Object.assign(h.build.lv[1].picks, { 'replicate-common-item': 'replicate-common-staff-of-birdcalls', 'replicate-common-2-item': 'replicate-common-2-boots-of-false-tracks' });
  const r = run(h, [use('infuse-replicate-common-staff-of-birdcalls'), use('infuse-replicate-common-2-boots-of-false-tracks')]);
  assert.deepEqual(r.bag.items.map((/** @type {any} */ x) => x.id), ['staff-of-birdcalls', 'boots-of-false-tracks']);
});

test('Жаждущий клинок: вторая атака действием только у оружия договора', () => {
  let h = hero('warlock', 5, 'fiend', { picks: { 'pact-boon': ['pact-of-the-blade'], invocations: ['devils-sight', 'mask-of-many-faces', 'thirsting-blade'] }, items: [['longsword', 'main'], ['dagger', 'off']] });
  assert.equal(row(h, 'w0').per, undefined, 'обычный меч бьёт раз');
  h = run(h, [use('pact-weapon', { uid: 'w0' }), ...FIGHT]);
  const twice = run(h, [{ t: 'attack', with: 'w0' }, { t: 'attack', with: 'w0' }]);
  assert.ok(refuse(twice, { t: 'attack', with: 'w0' }));
  assert.ok(refuse(run(h, [{ t: 'attack', with: 'w0' }]), { t: 'attack', with: 'unarmed' }), 'вторая атака не кулаком');
});

test('Бонусным действием «после действия Атака»: до атаки отказ, после неё можно', () => {
  const h = run(hero('monk', 5, 'way-of-the-open-hand'), FIGHT);
  for (const id of ['martial-arts-strike', 'flurry-of-blows']) {
    assert.equal(refuse(h, use(id)).code, 'act-first', id);
    run(h, [{ t: 'attack', with: 'unarmed' }, use(id)]);
  }
});

test('Мастер скриптория: свиток из своей книги, на круг выше, один раз и без ячейки', () => {
  let h = hero('wizard', 10, 'order-of-scribes', { picks: { 'wizard-spellbook': ['magic-missile', 'shield', 'sleep', 'alarm', 'identify', 'grease'] } });
  assert.deepEqual(refuse(h, use('master-scrivener')).need.from.toSorted(), ['grease', 'magic-missile', 'sleep'], 'только с временем «действие»');
  h = run(h, [use('master-scrivener', { v: 'magic-missile' })]);
  assert.equal(spell(h, 'magic-missile').slot, 2);
  h = run(h, [{ t: 'cast', spell: 'magic-missile' }]);
  assert.equal(h.log.filter((/** @type {any} */ x) => x.kind === 'dmg').length, 4, 'вторым кругом стрел четыре');
  assert.deepEqual(h.state.slots?.used ?? {}, {});
  assert.equal(spell(run(h, [LONG]), 'magic-missile'), undefined);
});

test('Единство с тенями: невидимость спадает от действия и реакции, а от бонусного и свободного нет', () => {
  const h = run(hero('warlock', 5, 'fiend', { picks: { 'pact-boon': ['pact-of-the-chain'], invocations: ['devils-sight', 'mask-of-many-faces', 'one-with-shadows'] } }), [...FIGHT, use('one-with-shadows')]);
  const seen = (/** @type {any} */ x) => !D(x).cond.includes('invisible');
  assert.ok(!seen(h));
  const next = run(h, [{ t: 'turn.end' }, { t: 'turn.start' }]);
  assert.ok(!seen(next), 'ход прошёл, а герой стоит');
  assert.ok(seen(run(next, [use('dodge')])));
  assert.ok(!seen(run(next, [use('dodge'), { t: 'turn.end' }, { t: 'turn.start' }, use('one-with-shadows')])));
});

test('Дьявольское зрение: своё чувство, тёмного зрения не даёт и чужому не мешает', () => {
  const s = D(hero('warlock', 2, 'fiend', { picks: { invocations: ['devils-sight', 'mask-of-many-faces'] } })).senses;
  assert.equal(s.devil, 120);
  assert.equal(s.darkvision, 60, 'тёмное зрение осталось от расы');
});

test('Восстанавливающие реагенты: временные хиты сами бросаются вместе с эликсиром, с 9 уровня', () => {
  for (const [n, thp] of [[8, undefined], [9, '2d6 + 3']]) {
    let h = run(hero('artificer', Number(n), 'alchemist', { score: { int: 16 } }), [use('experimental-elixir-slot', { row: 'elixir-flight', slot: 1 })]);
    assert.equal(act(h, 'elixir-flight').thp, thp);
    h = run(h, [use('elixir-flight', { self: true })]);
    assert.equal(h.state.hp.temp > 0, !!thp);
  }
  assert.ok(!act(hero('artificer', 9, 'alchemist'), 'restorative-reagents'), 'лишней кнопки нет');
});

test('Невидимая цель: Видение невидимого и Дикие чувства снимают помеху, чутьё на 10 футов нет', () => {
  const adv = (/** @type {any} */ h) => {
    let x = run(h, [...FIGHT, { t: 'foe.add', n: 'Тень' }]);
    const foe = x.state.foes.at(-1).id;
    x = run(x, [{ t: 'foe.cond', foe, id: 'invisible' }, { t: 'attack', with: 'unarmed', foe }]);
    return x.log.find((/** @type {any} */ e) => e.kind === 'attack').adv ?? 0;
  };
  assert.equal(adv(hero('fighter', 5)), -1);
  assert.equal(adv(run(hero('wizard', 5, null, { picks: { 'wizard-spellbook': ['magic-missile', 'shield', 'sleep', 'alarm', 'identify', 'grease', 'see-invisibility'] } }), [LONG, { t: 'prep.set', prep: { wizard: ['see-invisibility'] } }, { t: 'cast', spell: 'see-invisibility' }])), 0);
  assert.equal(adv(hero('ranger', 18, 'hunter')), 0);
  assert.equal(adv(hero('rogue', 14, 'thief')), -1);
});

test('«Меня ранили» спрашивает то, от чего зависит защита: заклинание, ловушка', () => {
  const pal = hero('paladin', 7, 'oath-of-the-ancients');
  assert.equal(refuse(pal, { t: 'hp.damage', n: 10, type: 'fire' }).need.field, 'spell');
  assert.equal(run(pal, [{ t: 'hp.damage', n: 10, type: 'fire', spell: true }]).state.hp.cur, pal.state.hp.cur - 5);
  assert.equal(run(pal, [{ t: 'hp.damage', n: 10, type: 'fire', spell: false }]).state.hp.cur, pal.state.hp.cur - 10);
  const f = hero('fighter', 4);
  f.build.gain = [{ kind: 'feat', id: 'dungeon-delver', picks: {} }];
  assert.equal(refuse(f, { t: 'hp.damage', n: 10, type: 'pierce' }).need.field, 'trap');
  assert.equal(run(f, [{ t: 'hp.damage', n: 10, type: 'pierce', trap: true }]).state.hp.cur, f.state.hp.cur - 5);
  assert.equal(run(f, [...FIGHT, { t: 'hp.damage', n: 10, type: 'pierce' }]).state.hp.cur, f.state.hp.cur - 10, 'в бою про ловушку не спрашиваем');
});

test('Мантия шёпотов: +5 к Обману, только пока выдаёте себя за другого', () => {
  const h = run(hero('bard', 6, 'whispers'), [use('mantle-of-whispers-capture'), use('mantle-of-whispers')]);
  const m = D(h).hints.filter((/** @type {any} */ x) => x.k === 'skill.deception' && x.ask.includes('vs:as-other'));
  assert.equal(m.length, 1);
});

// ───────────────────────── Заклинания: что наступает потом ─────────────────────────

const WIZ = ['melfs-acid-arrow', 'jims-magic-missile', 'bestow-curse', 'sleep', 'alarm', 'identify', 'flaming-sphere'];
const wizard = (/** @type {number} */ n) => run(hero('wizard', n, 'evocation', { picks: { 'wizard-spellbook': WIZ } }), [LONG, { t: 'prep.set', prep: { wizard: WIZ.filter((x) => x !== 'identify') } }]);

test('Кислотная стрела: промах наносит половину брошенного, вниз', () => {
  const cast = run(wizard(5), [{ t: 'cast', spell: 'melfs-acid-arrow', slot: 3 }], [2]);
  let i = 0;
  const r = /** @type {any} */ (apply(cast, { t: 'attack', with: 'melfs-acid-arrow', mode: 'miss' }, rules, { src: () => [4, 4, 4, 4, 3][i++] - 1 }));
  assert.equal(r.out.sum.total, 9, '5к4 ячейкой 3 круга: 19, половина 9');
  const h = r.hero;
  assert.ok(!h.state.act.some((/** @type {any} */ a) => a.id === 'melfs-acid-arrow'), 'потом ничего не разъедает');
});

test('Выверенная стрела: на единице взрывается у героя, по 1 урону за дротик', () => {
  const w = wizard(5);
  w.bag.money = { gp: 2 }; // авторский сбор: 1 зм за круг ячейки
  const h = run(w, [{ t: 'cast', spell: 'jims-magic-missile', slot: 2 }]);
  assert.equal(run(h, [use('jims-magic-missile-boom')]).state.hp.cur, h.state.hp.cur - 4);
});

test('Проклятие ячейкой 5 круга: без концентрации, но у заклинателя видно, что оно держится', () => {
  const h = run(wizard(9), [{ t: 'cast', spell: 'bestow-curse', slot: 5, opts: { way: 'necro' } }]);
  assert.ok(!h.state.conc);
  assert.ok(h.state.act.some((/** @type {any} */ a) => a.id === 'bestow-curse'));
});

test('Усиленное заклинание: и к урону, который заклинание наносит потом своей кнопкой', () => {
  let h = hero('sorcerer', 7, 'wild-magic', { score: { cha: 18 }, picks: { metamagic: ['empowered', 'subtle'], 'sorcerer-spells': ['vitriolic-sphere'] } });
  h = run(h, [{ t: 'cast', spell: 'vitriolic-sphere' }], Array(10).fill(4));
  const sp = D(h).res['sorcery-points'].left;
  h = run(h, [{ t: 'use', act: 'vitriolic-sphere-after', meta: ['empowered'] }], [1, 1, 2, 2, 4, 4, 4, 4, 4]);
  assert.equal(h.log.at(-1).total, 20, '1, 1, 2 и 2 переброшены: столько даёт Харизма');
  assert.equal(D(h).res['sorcery-points'].left, sp - 1);
  assert.equal(refuse(h, { t: 'use', act: 'dodge', meta: ['empowered'] }).code, 'meta-if');
});

// ───────────────────────── Вещи: какая именно ─────────────────────────

const naming = (/** @type {any} */ h, /** @type {string} */ id) => D(h).acts.filter((/** @type {any} */ a) => a.src.id === id).map((/** @type {any} */ a) => a.id.slice(id.length + 1));

test('Драконья фокусировка: пока семейство не названо, один вопрос; потом только свои свойства и заклинания', () => {
  const id = 'wakened-dragon-touched-focus';
  const h = hero('wizard', 9, 'evocation', { items: [[id, 'main']] });
  h.bag.items[0].att = true;
  assert.deepEqual(naming(h, id), ['r1']);
  assert.deepEqual(Object.values(refuse(h, use(`${id}-r1`)).need.words), ['Цветного дракона', 'Самоцветного дракона', 'Металлического дракона']);
  const of = (/** @type {string} */ kin) => naming(run(h, [use(`${id}-r1`, { kin })]), id).sort();
  assert.deepEqual(of('gem'), ['cast-rarys-telepathic-bond', 'cast-raulothims-psychic-lance', 'r4']);
  assert.deepEqual(of('metal'), ['cast-fizbans-platinum-shield', 'cast-legend-lore', 'r2']);
  assert.deepEqual(of('chroma'), ['cast-hold-monster', 'cast-rimes-binding-ice', 'r3']);
});

test('Чешуйчатое украшение поглощает только дыхание своего дракона', () => {
  const id = 'wakened-scaled-ornament';
  let h = hero('fighter', 9, 'champion', { items: [[id, 'worn']] });
  h.bag.items[0].att = true;
  h = run(h, [use(`${id}-r1`, { kin: 'fire' })]);
  const [r] = naming(h, id);
  h.state.hp.cur -= 20;
  assert.equal(run(h, [{ t: 'hp.damage', n: 9, type: 'fire', dodge: true, by: `${id}-${r}` }]).state.hp.cur, h.state.hp.cur + 9);
  assert.ok(refuse(h, { t: 'hp.damage', n: 9, type: 'cold', dodge: true, by: `${id}-${r}` }));
});

test('Звёздный шаг Астрального осколка: только сразу после заклинания с метамагией', () => {
  let h = hero('sorcerer', 7, 'wild-magic', { picks: { metamagic: ['subtle', 'extended'], 'sorcerer-spells': ['shield', 'magic-missile'] }, items: [['astral-shard', 'main']] });
  h.bag.items[0].att = true;
  h = run(h, FIGHT);
  const step = D(h).acts.find((/** @type {any} */ a) => a.n === 'Звёздный шаг').id;
  assert.equal(refuse(h, use(step)).code, 'act-first');
  assert.equal(refuse(run(h, [{ t: 'cast', spell: 'magic-missile' }]), use(step)).code, 'act-first');
  run(h, [{ t: 'cast', spell: 'magic-missile', meta: ['subtle'] }, use(step)]);
});

// ───────────────────────── Бой ─────────────────────────

test('Лежит на 0 хитов и ранен: лист спрашивает про крит, крит = два провала', () => {
  const h = run(hero('fighter', 5), [{ t: 'hp.damage', n: 200, type: 'fire' }].map((c) => ({ ...c, n: D(hero('fighter', 5)).hp.max })));
  assert.equal(h.state.hp.cur, 0);
  const no = refuse(h, { t: 'hp.damage', n: 3 });
  assert.equal(no.need.field, 'crit');
  assert.match(no.n, /5 футов/);
  assert.equal(run(h, [{ t: 'hp.damage', n: 3, crit: true }]).state.death.fail, 2);
  assert.equal(run(h, [{ t: 'hp.damage', n: 3, crit: false }]).state.death.fail, 1);
});

test('Непреклонная ярость: спасает и от крита, Сл растёт с каждой попыткой, удачной или нет', () => {
  const h = run(hero('barbarian', 11, 'berserker'), [...FIGHT, use('rage')]);
  const n = D(h).hp.max;
  const kill = { t: 'hp.damage', n, type: 'force', crit: true };
  const ok = run(h, [kill], [20]);
  assert.equal(ok.state.hp.cur, 1);
  assert.equal(ok.log.at(-1).dc, 10);
  const fell = run(h, [kill], [1]);
  assert.equal(fell.state.hp.cur, 0);
  assert.equal(fell.state.res['relentless-rage'], 1, 'неудачная попытка тоже считается');
});

test('Временные хиты: держится ли на прежних заклинание, решает игрок', () => {
  const h = run(hero('warlock', 3, 'fiend', { picks: { 'warlock-spells': ['armor-of-agathys'] } }), [{ t: 'cast', spell: 'armor-of-agathys' }]);
  const was = h.state.hp.temp;
  const on = (/** @type {any} */ x) => (x.state.act || []).some((/** @type {any} */ a) => a.id === 'armor-of-agathys');
  assert.equal(refuse(h, { t: 'hp.temp', n: was + 1 }).need.field, 'fresh');
  const keep = run(h, [{ t: 'hp.temp', n: was + 1, fresh: false }]);
  assert.ok(on(keep) && keep.state.hp.temp === was);
  const fresh = run(h, [{ t: 'hp.temp', n: was + 1, fresh: true }]);
  assert.ok(!on(fresh) && fresh.state.hp.temp === was + 1);
  assert.equal(run(h, [{ t: 'hp.temp', n: 1 }]).state.hp.temp, was, 'меньшее не спрашивает');
});

test('Захват: нужна свободная рука; двуручное не мешает, хобот выручает', () => {
  const grab = [...FIGHT, use('grapple', { vs: 1 })];
  const code = (/** @type {any[]} */ items) => refuse(run(hero('fighter', 5, null, { items }), FIGHT), use('grapple', { vs: 1 })).code;
  assert.equal(code([['longsword', 'main'], ['shield', 'shield']]), 'hands');
  assert.equal(code([['shortsword', 'main'], ['dagger', 'off']]), 'hands');
  run(hero('fighter', 5, null, { items: [['longsword', 'main']] }), grab, [10]);
  run(hero('fighter', 5, null, { items: [['greatsword', 'both']] }), grab, [10]);
  const lox = hero('fighter', 5, null, { items: [['longsword', 'main'], ['shield', 'shield']] });
  lox.build.race = 'loxodon';
  delete lox.build.sub;
  run(lox, grab, [10]);
  const kreen = (/** @type {string} */ w) => {
    const h = hero('fighter', 5, null, { items: [[w, 'main'], ['shield', 'shield']] });
    h.build.race = 'thri-kreen';
    delete h.build.sub;
    return run(h, FIGHT);
  };
  run(kreen('shortsword'), [use('grapple', { vs: 1 })], [10]);
  assert.equal(refuse(kreen('longsword'), use('grapple', { vs: 1 })).code, 'hands', 'вторая пара держит только лёгкое');
});
