// Последняя сверка подклассов (шаг 3б): варвар, воин, монах, плут, следопыт, паладин, изобретатель. То, что нашлось и исправлено.
// Числа из книг, страницы — английских изданий 2014.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { D, FIGHT, act, hero, onHit, refuse, row, rules, run, use } from './final-kit.js';

const rolls = (/** @type {any} */ h) => (h.log || []);
const eff = (/** @type {any} */ h, /** @type {string} */ id) => (h.state.act || []).find((/** @type {any} */ a) => a.id === id);
const fist = (/** @type {any} */ h) => D(h).attacks.find((/** @type {any} */ a) => a.kind === 'unarmed');

test('Дикая магия варвара (TCE 25): выпавшая строка становится кнопкой, потом стоит бонусное действие, новая строка заменяет прежнюю', () => {
  let h = run(hero('barbarian', 10, 'wild-magic-barbarian', { items: [['greataxe', 'both']] }), [...FIGHT, use('rage'), use('barbarian-wild-surge')], [2]);
  assert.deepEqual(eff(h, 'barbarian-wild-surge').opts.rows, ['barb-surge-2']);
  assert.ok(!act(h, 'barb-surge-6'), 'невыпавшей строки нет');
  assert.equal(act(h, 'barb-surge-2').cost, 'free', 'первый раз сразу');
  h = run(h, [use('barb-surge-2')]);
  assert.equal(act(h, 'barb-surge-2').cost, 'bonus', 'потом бонусным действием');
  assert.equal(refuse(h, use('barbarian-wild-surge')).code, 'used', 'раз за Ярость');
  const ac = D(h).ac;
  h = run(h, [{ t: 'turn.end', rage: true }, use('unstable-backlash')], [6]);
  assert.ok(!act(h, 'barb-surge-2'), 'прежняя строка ушла');
  assert.equal((D(h).ac.v ?? D(h).ac) - (ac.v ?? ac), 1, 'Защитные огни горят сами: +1 к КД');
  h = run(h, [{ t: 'act.end', id: 'rage' }]);
  assert.ok(!eff(h, 'barb-surge-6') && !eff(h, 'barbarian-wild-surge'), 'кончилась Ярость — кончилось и это');
});

test('Контролируемый всплеск (TCE 27): с 14 уровня две кости, строку выбирает игрок', () => {
  const h = run(hero('barbarian', 14, 'wild-magic-barbarian'), [...FIGHT, use('rage'), use('barbarian-wild-surge')], [3, 7]);
  assert.deepEqual(eff(h, 'barbarian-wild-surge').opts.rows, ['barb-surge-3', 'barb-surge-7']);
  assert.deepEqual(eff(run(h, [use('barb-surge-3')]), 'barbarian-wild-surge').opts.rows, ['barb-surge-3']);
});

test('Путь великана (BGG 9–10): в Ярости вы Большой, досягаемость +5, с 14 уровня +10; тесак меняет вид урона оружия и делает его метательным', () => {
  const b = hero('barbarian', 14, 'giant', { items: [['greataxe', 'both']] });
  assert.equal(row(b, 'w0').reach ?? 5, 5);
  const h = run(b, [...FIGHT, use('rage'), use('elemental-cleaver', { way: 'cold' })]);
  assert.equal(D(h).size, 'large');
  assert.equal(row(h, 'w0').reach, 15);
  const a = row(h, 'w0');
  assert.equal(a.t, 'cold');
  assert.ok(a.props.includes('thrown'));
  assert.ok(a.extra.some((/** @type {any} */ x) => x.d === '2d6' && x.t === 'cold'), 'с 14 уровня 2к6');
});

test('Отчаянный бросок (SCAG 121): временные хиты пропадают вместе с Яростью; Зов охоты (TCE 25): по 5 за каждого', () => {
  let h = run(hero('barbarian', 6, 'battlerager'), [...FIGHT, use('rage'), use('reckless-attack'), use('reckless-abandon')]);
  assert.ok(h.state.hp.temp > 0);
  assert.equal(run(h, [{ t: 'act.end', id: 'rage' }]).state.hp.temp, 0);
  assert.ok(!D(h = hero('barbarian', 14, 'beast')).problems.some((/** @type {string} */ x) => x.includes('call-the-hunt')), 'до ответа, сколько союзников, ошибки счёта нет');
  h = run(h, [...FIGHT, use('rage'), use('call-the-hunt', { n: 2 })]);
  assert.equal(h.state.hp.temp, 10);
});

test('Чемпион (PHB 73): Выживший лечит сам в начале хода, 5 + Телосложение, пока хитов не больше половины', () => {
  const h = hero('fighter', 18, 'champion');
  h.state.hp.cur = 40;
  const mod = D(h).mod.con;
  assert.equal(run(h, FIGHT).state.hp.cur, 45 + mod);
  h.state.hp.cur = D(h).hp.max - 1;
  assert.equal(run(h, FIGHT).state.hp.cur, D(h).hp.max - 1);
});

test('Рыцарь рун (TCE 44): Мощь великана делает Большим, с 18 уровня Огромным и досягаемость +5', () => {
  const at = (/** @type {number} */ n) => D(run(hero('fighter', n, 'rune-knight', { items: [['greataxe', 'both']] }), [...FIGHT, use('giants-might')]));
  assert.equal(at(3).size, 'large');
  assert.equal(at(18).size, 'huge');
  assert.equal(at(18).attacks[0].reach, 10);
});

test('Самурай и Кавалерист (XGE 30–31): ещё атака вместо преимущества; провоцированная в чужой ход без обычной реакции', () => {
  let h = run(hero('fighter', 18, 'samurai', { items: [['longsword', 'main']] }), [...FIGHT, { t: 'attack', with: 'longsword' }, use('rapid-strike')], [10]);
  assert.equal(h.state.turn.used.grant.n, 1);
  assert.equal(refuse(run(h, [{ t: 'attack', with: 'longsword' }]), use('rapid-strike')).code, 'used');
  h = run(hero('fighter', 18, 'cavalier', { items: [['longsword', 'main']] }), [...FIGHT, { t: 'turn.end' }, use('vigilant-defender'), { t: 'attack', with: 'longsword' }], [10]);
  assert.ok(!h.state.turn.used?.reaction, 'реакция цела');
});

test('Открытая ладонь (PHB 79): техники только к ударам Шквала', () => {
  let h = run(hero('monk', 3, 'way-of-the-open-hand'), [...FIGHT, { t: 'attack', with: 'unarmed' }], [15]);
  assert.ok(!onHit(h, 'unarmed').includes('open-hand-prone'));
  h = run(h, [use('flurry-of-blows'), { t: 'attack', with: 'unarmed' }], [15]);
  for (const id of ['open-hand-prone', 'open-hand-push', 'open-hand-no-reactions']) assert.ok(onHit(h, 'unarmed').includes(id), id);
});

test('Пьяный мастер (XGE 33): Удача пьяницы снимает помеху с одного броска, Опьяняющая ярость даёт пять ударов в Шквале', () => {
  let h = hero('monk', 17, 'way-of-the-drunken-master');
  h.state.exh = 1;
  const dice = (/** @type {any} */ x) => rolls(x).at(-1).dice.length;
  assert.equal(dice(run(h, [{ t: 'roll.check', ab: 'dex' }])), 2, 'истощён: помеха');
  const l = run(h, [use('drunkards-luck'), { t: 'roll.check', ab: 'dex' }]);
  assert.equal(dice(l), 1, 'помехи нет');
  assert.equal(l.state.res.ki, 2, '2 ци');
  assert.equal(dice(run(l, [{ t: 'roll.check', ab: 'dex' }])), 2, 'только один бросок');
  h = run(hero('monk', 17, 'way-of-the-drunken-master'), [...FIGHT, { t: 'attack', with: 'unarmed' }, use('flurry-of-blows'), use('intoxicated-frenzy')], [15]);
  assert.equal(h.state.turn.used.grant.n, 5);
});

test('Кэнсэй (XGE 34): ловкий удар и заточка только выбранным оружием', () => {
  const h = run(hero('monk', 11, 'way-of-the-kensei', { picks: { 'kensei-melee': ['kensei-m-longsword'], 'kensei-ranged': ['kensei-r-longbow'] }, items: [['longsword', 'main'], ['dagger', 'off']] }), FIGHT);
  assert.ok(onHit(h, 'longsword').includes('deft-strike'));
  assert.ok(!onHit(h, 'dagger').includes('deft-strike'));
  assert.equal(eff(run(h, [use('sharpen-the-blade', { n: 3 })]), 'sharpen-the-blade').opts.uid, 'w0', 'кинжал не выбран, вопроса нет');
});

test('Путь милосердия (TCE 49): лечение вместо удара Шквала без ци, вред без ци с 11 уровня, целитель снимает одно состояние', () => {
  let h = hero('monk', 11, 'way-of-mercy');
  h.state.cond = [{ id: 'blinded' }, { id: 'poisoned' }];
  h.state.hp.cur = 20;
  h = run(h, [...FIGHT, { t: 'attack', with: 'unarmed' }, use('flurry-of-blows'), use('hand-of-healing', { self: true })], [15, 15, 3]);
  assert.ok(h.state.hp.cur > 20);
  assert.equal(h.state.res.ki, 1, 'ци только за Шквал');
  assert.equal(h.state.turn.used.grant.n, 1, 'лечение заняло один удар из двух');
  assert.equal(refuse(h, use('physicians-touch', { self: true })).code, 'need');
  h = run(h, [use('physicians-touch', { self: true, what: 'blinded' })]);
  assert.deepEqual(h.state.cond.map((/** @type {any} */ x) => x.id), ['poisoned']);
  h = run(h, [{ t: 'attack', with: 'unarmed' }, use('hand-of-harm')], [15, 2]);
  assert.equal(h.state.res.ki, 1);
});

test('Астральное тело (TCE 50) и Вознёсшийся дракон (FTD 13): руки бьют на 10 футов; дыхание вместо одного удара; удар выбранной стихией', () => {
  const a = run(hero('monk', 17, 'way-of-the-astral-self'), [...FIGHT, use('awakened-astral-self'), { t: 'attack', with: 'unarmed' }, { t: 'attack', with: 'unarmed' }, use('astral-barrage')], [15, 15]);
  assert.equal(fist(a).reach, 10);
  assert.equal(a.state.turn.used.grant.n, 1);
  let d = run(hero('monk', 5, 'way-of-the-ascendant-dragon'), [...FIGHT, use('draconic-strike', { way: 'fire' })]);
  assert.equal(fist(d).t, 'fire');
  d = run(d, [use('breath-of-the-dragon', { type: 'fire' }), { t: 'attack', with: 'unarmed' }], [3, 3, 15]);
  assert.ok(!d.state.turn.used.atk, 'две атаки действия: дыхание и удар');
});

test('Вор (PHB 97) и изобретатель 14 уровня (TCE 14): чужие требования вещей не мешают, свиток читается', () => {
  const h = hero('rogue', 13, 'thief', { items: [['spell-scroll-1st-level', null]] });
  h.bag.items[0].sp = 'cure-wounds';
  assert.equal(run(h, [use('spell-scroll-1st-level-use', { self: true })], [15, 3]).bag.items.length, 0);
  const no = hero('rogue', 12, 'thief', { items: [['spell-scroll-1st-level', null]] });
  no.bag.items[0].sp = 'cure-wounds';
  assert.equal(refuse(no, use('spell-scroll-1st-level-use', { self: true })).code, 'unreadable');
  const staff = [...rules.items.values()].find((/** @type {any} */ x) => x.magic?.by?.cls && !x.magic.by.cls.some((/** @type {string} */ c) => ['rogue', 'artificer'].includes(c)) && !x.base);
  for (const [cls, n, sub, ok] of /** @type {any[]} */ ([['rogue', 12, 'thief', false], ['rogue', 13, 'thief', true], ['artificer', 13, 'alchemist', false], ['artificer', 14, 'alchemist', true]])) {
    const x = hero(cls, n, sub, { items: [[staff.id, null]] });
    const cmd = { t: 'item.attune', uid: 'w0', on: true };
    if (ok) assert.ok(run(x, [cmd]).bag.items[0].att, `${cls} ${n}`);
    else assert.equal(refuse(x, cmd).code, 'who', `${cls} ${n}`);
  }
});

test('Странник горизонта (XGE 42): весь урон удара силовым полем; ещё атака по третьему существу', () => {
  let h = run(hero('ranger', 11, 'horizon-walker', { items: [['longsword', 'both']] }), [...FIGHT, { t: 'foe.add', n: 'Орк' }]);
  h = run(h, [use('planar-warrior', { foe: 'f1' }), { t: 'attack', with: 'longsword', foe: 'f1' }], [15]);
  assert.ok(onHit(h, 'longsword', { foe: 'f1' }).includes('planar-warrior-hit'));
  h = run(h, [{ t: 'attack', with: 'longsword', mode: 'dmg', foe: 'f1', add: [{ act: 'planar-warrior-hit' }] }, use('distant-strike')], [4, 4, 4]);
  assert.equal(h.state.turn.used.grant.n, 1);
});

test('Корона (SCAG 133): Переломить ход лечит себя только при половине хитов и меньше', () => {
  const h = hero('paladin', 5, 'oath-of-the-crown');
  assert.equal(refuse(h, use('turn-the-tide', { self: true })).code, 'not-you');
  h.state.hp.cur = 10;
  assert.ok(run(h, [use('turn-the-tide', { self: true })], [4]).state.hp.cur > 10);
});

test('Отметка до отдыха кончается с отдыхом: Добыча убийцы (XGE 43)', () => {
  const h = run(hero('ranger', 3, 'monster-slayer'), [use('slayers-prey')]);
  assert.ok(eff(h, 'slayers-prey'));
  for (const t of ['rest.short', 'rest.long']) assert.ok(!eff(run(h, [{ t }]), 'slayers-prey'), t);
});

test('Алхимик (TCE 14): эликсиры копятся, у каждого своя кнопка, выпитый уходит; числа на отдых 1, 2, 3', () => {
  for (const [n, max] of [[3, 1], [6, 2], [15, 3]]) assert.equal(D(hero('artificer', n, 'alchemist')).res['experimental-elixir'].max, max);
  let h = run(hero('artificer', 6, 'alchemist'), [use('experimental-elixir'), use('experimental-elixir')], [2, 2]);
  h = run(h, [use('experimental-elixir-slot', { row: 'elixir-flight', slot: 1 })]);
  assert.deepEqual(eff(h, 'experimental-elixir').opts.rows, ['elixir-swiftness', 'elixir-swiftness', 'elixir-flight']);
  const walk = D(h).speed.walk;
  h = run(h, [use('elixir-swiftness', { self: true }), use('elixir-swiftness', { self: false })]);
  assert.equal(D(h).speed.walk, walk + 10, 'свой эликсир действует, хотя такой же отдан другому');
  assert.ok(!act(h, 'elixir-swiftness') && act(h, 'elixir-flight'));
  assert.ok(!act(run(h, [{ t: 'rest.long' }]), 'elixir-flight'), 'до конца следующего продолжительного отдыха');
});

test('Учёный алхимик (TCE 14): инструменты алхимика при себе — прибавка идёт сама, нет — вопрос', () => {
  const keys = (/** @type {any[]} */ items) => {
    const sh = D(hero('artificer', 5, 'alchemist', { items }));
    return [sh.changes.get('heal.spell', { cls: 'artificer', spell: 'cure-wounds' }, sh.hpOk).length, sh.hints.filter((/** @type {any} */ x) => x.k === 'heal.spell').length];
  };
  assert.deepEqual(keys([['alchemists-supplies', null]]), [1, 0]);
  assert.deepEqual(keys([]), [0, 1]);
});

test('Артиллерист (TCE 17): с 15 уровня две пушки одним действием и одним бонусным; до 15 — одна', () => {
  const two = [use('eldritch-cannon', { pick: { 'cannon-kind': 'cannon-flamethrower' } }), use('eldritch-cannon', { alt: true, slot: 1, pick: { 'cannon-kind': 'cannon-protector' } })];
  const h = run(hero('artificer', 15, 'artillerist'), [...FIGHT, ...two, use('cannon-flamethrower'), use('cannon-protector', { self: true })]);
  assert.equal(h.state.sum.length, 2);
  assert.equal(refuse(h, use('cannon-protector')).code, 'gun-shot', 'каждая пушка срабатывает раз за ход');
  assert.equal(refuse(run(hero('artificer', 14, 'artillerist'), [two[0]]), two[1]).code, 'full', 'пока пушка стоит, другую не создать');
});

test('Бронник и Боевой кузнец (TCE 15–18): мистический доспех без требования Силы, мерцание даёт следующий удар, защитник 15 уровня', () => {
  const slow = hero('artificer', 3, 'armorer', { items: [['plate-armor', 'armor']], score: { str: 8 } });
  const w = D(slow).speed.walk;
  assert.ok(!D(run(slow, [use('arcane-armor')])).warn?.some((/** @type {string} */ x) => x.startsWith('heavy-armor-str')), `ходьба ${w}`);
  let h = hero('artificer', 15, 'armorer', { items: [['chain-mail', 'armor']] });
  h.state.modes = { 'armor-model': 'infiltrator' };
  h = run(h, [use('arcane-armor'), ...FIGHT, { t: 'foe.add', n: 'Орк' }, { t: 'attack', with: 'lightning-launcher', foe: 'f1' }], [15]);
  h = run(h, [{ t: 'attack', with: 'lightning-launcher', mode: 'dmg', foe: 'f1', add: [{ act: 'perfected-infiltrator-glimmer' }] }], [3]);
  assert.ok(onHit(h, 'lightning-launcher', { foe: 'f1' }).includes('perfected-infiltrator-glimmer-hit'));
  for (const [n, ac] of [[14, 15], [15, 17]]) assert.equal(D(run(hero('artificer', n, 'battle-smith'), [use('steel-defender')])).sum[0].ac, ac);
});
