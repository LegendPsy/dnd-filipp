// Последняя сверка правил 2014, шаг 5а: расы, черты, предыстории.
// Каждая исправленная семья: что приложение теперь делает само. Остальное сверено в ведомости (sources/ledger).
import test from 'node:test';
import assert from 'node:assert/strict';
import { rules, D, hero, run, FIGHT, use, act, refuse } from './final-kit.js';
import { offers } from '../../engine/core/offers.js';
import { heroPlan } from '../../engine/format/hero.js';

const NEXT = [{ t: 'turn.end' }, { t: 'turn.start' }];
const last = (/** @type {any} */ h, k = 0) => h.log[h.log.length - 1 - k];
const on = (/** @type {any} */ h, /** @type {string} */ id) => (h.state.act || []).some((/** @type {any} */ a) => a.id === id);
const offered = (/** @type {any} */ h, /** @type {any} */ ev) => offers(h, ev, rules).list.map((/** @type {any} */ x) => x.id);
const hit = (/** @type {string} */ w) => ({ t: 'attack', with: w, mode: 'hit' });

/** Герой расы «раса/разновидность». @param {string} id @param {number} [n] @param {any} [o] */
function race(id, n = 5, o = {}) {
  const h = hero(o.cls || 'fighter', n, null, o);
  const [r, s] = id.split('/');
  h.build.race = r;
  h.build.sub = s || '';
  h.state.hp.cur = D(h).hp.max;
  return h;
}
/** Герой с чертой. @param {string} id @param {any} [o] {ab, p: выборы черты, cls, items} */
function feat(id, o = {}) {
  const h = hero(o.cls || 'fighter', o.n || 5, null, o);
  h.build.gain = [{ kind: 'feat', id, ...(o.ab ? { ab: { [o.ab]: 1 } } : {}), picks: o.p || {} }];
  h.state.hp.cur = D(h).hp.max;
  return h;
}

// ——— расы ———

test('Аасимар-каратель: урон в конце хода себе и рядом; урон облика один раз в ход на удар и заклинание вместе', () => {
  const h = race('aasimar/scourge');
  const r = run(h, [...FIGHT, use('radiant-consumption')]);
  const burn = run(r, [use('radiant-consumption-burn')]);
  assert.equal(last(burn).total, 3, 'половина уровня вверх');
  assert.equal(r.state.hp.cur - burn.state.hp.cur, 1, 'своё сопротивление излучению');
  assert.match(refuse(run(r, [use('radiant-consumption-hit')]), use('radiant-consumption-spell')).n, /раз в ход|уже/i);
});

test('Табакси: скорость вдвое до конца хода, снова — после хода, в который стоял на месте', () => {
  const h = race('tabaxi');
  const v = D(h).speed.walk;
  const r = run(h, [...FIGHT, use('felines-agility')]);
  assert.equal(D(r).speed.walk, v * 2);
  const later = run(r, NEXT);
  assert.equal(D(later).speed.walk, v);
  refuse(later, use('felines-agility'));
});

test('Багбир: досягаемость рукопашных атак на 5 футов больше только в свой ход', () => {
  const h = run(race('bugbear', 5, { items: [['longsword', 'main']] }), FIGHT);
  const reach = (/** @type {any} */ x) => D(x).attacks.find((/** @type {any} */ a) => a.with === 'longsword').reach;
  assert.equal(reach(h), 10);
  assert.notEqual(reach(run(h, [{ t: 'turn.end' }])), 10);
});

test('Людоящер: Голодная пасть тратится только при попадании', () => {
  const h = run(race('lizardfolk'), [...FIGHT, hit('hungry-jaws')], [15]);
  assert.equal(D(h).res['hungry-jaws-use'].left, 1, 'бросок ещё не трата');
  const ate = run(h, [use('hungry-jaws-thp')]);
  assert.equal(D(ate).res['hungry-jaws-use'].left, 0);
  assert.ok(ate.state.hp.temp > 0);
});

test('Вердан: 1 и 2 на кости хитов перебрасываются', () => {
  const h = race('verdan');
  h.state.hp.cur = 5;
  const r = run(h, [{ t: 'rest.short', hd: 1 }], [1, 6]);
  assert.equal(r.state.hp.cur, 5 + 6 + D(h).mod.con);
});

test('Тортл: из панциря выходят бонусным действием, внутри нет действий и реакций', () => {
  const h = run(race('tortle'), [...FIGHT, use('shell-defense'), ...NEXT]);
  const no = refuse(h, use('dash'));
  assert.match(no.n, /панцир/i, 'причина — панцирь, а не «сбит с ног»');
  const out = run(h, [{ t: 'act.leave', id: 'shell-defense' }]);
  assert.ok(!on(out, 'shell-defense'));
  assert.equal(out.state.turn.used.bonus, 1);
});

test('Скальный гном: устройство стоит 10 зм из кошелька, не больше трёх сразу', () => {
  const h = race('gnome/rock');
  h.bag.money = { gp: 35 };
  const r = run(h, [use('tinker-toy'), use('tinker-music'), use('tinker-toy')]);
  assert.equal(r.bag.money.gp, 5);
  refuse(r, use('tinker-toy'));
  h.bag.money = { gp: 3 };
  assert.equal(refuse(h, use('tinker-toy')).code, 'no-money');
});

test('Дампир: укус лечит на нанесённый урон или усиливает следующий бросок', () => {
  const h = race('dhampir');
  h.state.hp.cur = 20;
  const bitten = [...FIGHT, hit('vampiric-bite'), { t: 'attack', with: 'vampiric-bite', mode: 'dmg' }];
  const r = run(h, bitten, [15, 4]);
  const fed = run(r, [use('vampiric-bite-drain')]);
  assert.equal(fed.state.hp.cur - 20, last(r).total);
});

test('Тифлинг «Книги игрока»: три наследия из книги побережья', () => {
  const subs = /** @type {any} */ (rules.races.get('tiefling')).subs.map((/** @type {any} */ s) => s.id);
  for (const s of ['devils-tongue', 'hellfire', 'winged']) assert.ok(subs.includes(s), s);
  assert.equal(D(race('tiefling/winged')).speed.fly, 30);
  assert.ok(D(race('tiefling/hellfire')).spells.some((/** @type {any} */ s) => s.id === 'burning-hands'));
  assert.ok(D(race('tiefling/devils-tongue')).spells.some((/** @type {any} */ s) => s.id === 'charm-person'));
});

// ——— черты ———

test('Лекарь: лечит из набора целителя, без набора говорит, что нужно; одиннадцатого применения нет', () => {
  const h = feat('healer', { items: [['healers-kit']] });
  h.state.hp.cur = 5;
  const r = run(h, [use('healer-tend', { n: 5, self: true })], [3]);
  assert.equal(r.state.hp.cur, 5 + 3 + 4 + 5);
  assert.equal(D(r).res['healers-kit-use'].left, 9);
  refuse(run(h, Array.from({ length: 10 }, () => use('healer-raise'))), use('healer-raise'));
  const no = refuse(feat('healer'), use('healer-raise'));
  assert.match(no.n, /нужно с собой: «Комплект целителя»/);
  assert.equal(no.go, 'bag');
});

test('Налётчик: с разбега к попаданию прибавляется 5', () => {
  const h = run(feat('charger', { items: [['longsword', 'main']] }), [...FIGHT, use('dash'), use('charger-rush')]);
  assert.deepEqual(h.state.turn.used.grant.dmg.d, [{ d: '5', t: 'weapon' }]);
  const r = run(h, [{ t: 'attack', with: 'w0' }, { t: 'attack', with: 'w0', mode: 'dmg' }], [15, 4]);
  assert.ok(r.log.some((/** @type {any} */ e) => e.kind === 'dmg'));
});

test('Борец: прижатый опутан, и вы тоже', () => {
  const h = run(feat('grappler'), [...FIGHT, use('grappler-pin'), use('grappler-hold')]);
  assert.ok(D(h).cond.includes('restrained'));
});

test('Боевой заклинатель: заклинание вместо провоцированной атаки — реакцией в чужой ход', () => {
  const h = feat('war-caster', { cls: 'wizard', picks: { 'wizard-cantrips': ['fire-bolt', 'light', 'mage-hand'] } });
  const other = run(h, [...FIGHT, { t: 'turn.end' }]);
  refuse(other, { t: 'cast', spell: 'fire-bolt' });
  const r = run(other, [{ t: 'cast', spell: 'fire-bolt', opts: { with: ['war-caster-strike'] } }]);
  assert.equal(r.state.turn.used.reaction, 1);
});

test('Шеф-повар: угощений по бонусу мастерства, съеденное даёт временные хиты; еда на отдыхе лечит', () => {
  const h = feat('chef');
  h.state.hp.cur = 5;
  let r = run(h, [use('chef-treats'), use('chef-treat', { self: true })]);
  assert.equal(r.state.hp.temp, 3);
  r = run(r, [use('chef-treat', { self: true }), use('chef-treat', { self: true })]);
  assert.ok(!on(r, 'chef-treats'), 'кончились');
  h.state.rest = { k: 'short', hd: 1 };
  assert.equal(run(h, [use('chef-meal', { self: true })], [7]).state.hp.cur, 12);
});

test('Отравитель: 50 зм — дозы по бонусу мастерства, яд на оружии до первого попадания', () => {
  const h = feat('poisoner', { items: [['longsword', 'main']] });
  h.bag.money = { gp: 60 };
  let r = run(h, [use('poisoner-brew'), ...FIGHT, use('poisoner-coat')]);
  assert.equal(r.bag.money.gp, 10);
  assert.equal(D(r).res['poisoner-coat'].left, 2);
  const hitOffer = act(r, 'poisoner-hit');
  assert.equal(hitOffer.save.dc, 14);
  assert.ok(offered(r, { t: 'my-hit', with: 'w0' }).includes('poisoner-hit'));
});

test('Крушитель и Рубака: крит помечает цель до начала вашего следующего хода', () => {
  for (const [f, id] of [['crusher', 'crusher-crit'], ['slasher', 'slasher-crit']]) {
    const a = /** @type {any} */ (rules.acts.get(id)).a;
    assert.ok(a.eff.foe && a.eff.end === 'turn-start', f);
  }
});

test('Бездонная удача: до конца следующего хода «Везучий» себе не помогает', () => {
  const h = feat('bountiful-luck');
  h.build.race = 'halfling';
  h.build.sub = 'lightfoot';
  assert.equal(D(h).flags.reroll1, true);
  const r = run(h, [...FIGHT, use('bountiful-luck')]);
  assert.equal(D(r).flags.reroll1, false);
  assert.equal(D(run(r, [...NEXT, { t: 'turn.end' }])).flags.reroll1, true);
});

test('Искажённая метка: чётное на кости хитов — временные хиты, нечётное — нет, кость потрачена', () => {
  const h = feat('aberrant-dragonmark', { ab: 'con', p: { 'aberrant-dragonmark-spell': ['magic-missile'] } });
  assert.equal(run(h, [use('aberrant-surge')], [4]).state.hp.temp, 4);
  const odd = run(h, [use('aberrant-surge')], [5]);
  assert.equal(odd.state.hp.temp, 0);
  assert.equal(odd.state.hd[10], 1);
  assert.equal(run(h, [use('aberrant-surge-back', { n: 5 })]).state.hp.cur, h.state.hp.cur - 5);
});

test('Картомант: заклинание из карты накладывается бонусным действием, раз до продолжительного отдыха', () => {
  const h = feat('cartomancer', { cls: 'wizard', p: { 'cartomancer-ace': 'cartomancer-wizard', 'cartomancer-wizard-spell': 'fireball' } });
  const r = run(h, [...FIGHT, { t: 'cast', spell: 'fireball', via: 'res' }]);
  assert.equal(r.state.turn.used.bonus, 1);
  assert.equal(r.state.turn.used.action, undefined);
  assert.equal(r.state.slots?.[3], undefined, 'ячейка цела');
});

test('Канал жизни: кости хитов к урону своего заклинания со спасброском, к заклинанию с атакой — нет', () => {
  const h = feat('adept-of-the-black-robes', { cls: 'wizard' });
  assert.ok(offered(h, { t: 'my-dmg', spell: 'burning-hands', slot: 1, rolls: [] }).includes('life-channel'));
  assert.ok(!offered(h, { t: 'my-dmg', spell: 'fire-bolt', slot: 0, rolls: [] }).includes('life-channel'));
  const r = run(h, [use('life-channel', { n: 3 })], [2, 3, 4]);
  assert.equal(last(r).total, 9);
  assert.equal(r.state.hd[6], 3);
});

test('Когорта Хаоса: к4 выбирает вспышку, вторая — только когда кончится первая', () => {
  const r = run(feat('cohort-of-chaos'), [...FIGHT, use('chaotic-flare')], [4]);
  assert.ok(act(r, 'chaotic-flare-4') && !act(r, 'chaotic-flare-2'));
  refuse(r, use('chaotic-flare'));
});

test('Планарный странник: поиск порталов раз до продолжительного отдыха, провал взлома ранит', () => {
  const h = feat('planar-wanderer');
  const r = run(h, [use('portal-sense'), use('portal-cracker-fail')], [3, 3, 2]);
  assert.equal(h.state.hp.cur - r.state.hp.cur, 8);
  refuse(r, use('portal-sense'));
});

test('Стойкость холмового великана: кость хитов лечит ещё на Телосложение и бонус мастерства', () => {
  const h = feat('vigor-of-the-hill-giant', { ab: 'str' });
  h.state.hp.cur = 5;
  const r = run(h, [{ t: 'rest.short', hd: 1 }], [5]);
  assert.equal(r.state.hp.cur, 5 + 5 + D(h).mod.con + D(h).mod.con + D(h).pb);
});

// ——— предыстории ———

test('Астральный бродяга и студенты: класс и факультет черты заданы книгой', () => {
  const want = {
    'astral-drifter': ['magic-initiate-class', 'magic-initiate-cleric'],
    ...Object.fromEntries(['lorehold', 'prismari', 'silverquill', 'witherbloom', 'quandrix'].map((c) => [`${c}-student`, ['strixhaven-initiate-college', `strixhaven-${c}`]])),
  };
  for (const [bg, [choice, opt]] of Object.entries(want)) {
    const h = hero('wizard', 1);
    h.build.bg = bg;
    const c = /** @type {any} */ (rules.backgrounds.get(bg)).feats[0].choose[0];
    h.build.picks = { [c.id]: c.from.feats[0] };
    const q = heroPlan(h, rules)[0].find((/** @type {any} */ d) => d.id === choice);
    assert.deepEqual(q?.from.opts.map((/** @type {any} */ o) => o.id), [opt], bg);
  }
});
