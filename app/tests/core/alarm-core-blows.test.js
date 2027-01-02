// Учебная тревога, участок «ядро»: удары и заклинания. Каждая проверка поймана на нарочной поломке, которую прежние
// проверки пропускали.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { hero, D, go, no, last, on, TURN } from '../helpers/alarm-core.js';

const use = (/** @type {string} */ act, /** @type {any} */ opts = undefined) => ({ t: 'use', act, ...(opts ? { opts } : {}) });
/** Заклинатель с подготовленным. @param {string} cls @param {number} n @param {string|null} sub @param {string[]} spells @param {any} [o] */
const caster = (cls, n, sub, spells, o) => { const h = hero(cls, n, sub, o); h.state.prep = { [cls]: spells }; if (cls === 'wizard') h.state.book = { wizard: spells }; return h; };
const dmgs = (/** @type {any} */ h, /** @type {string} */ of) => (h.log || []).filter((/** @type {any} */ e) => e.kind === 'dmg' && e.of === of);
const foes = [{ id: 'f1', n: 'Орк' }];

// PHB, «Палящий луч»: лучи бросают по одному; наложили другое заклинание, и прежние лучи сгорели
test('новое заклинание: недоброшенные лучи прежнего не остаются', () => {
  const h = go(caster('wizard', 5, null, ['scorching-ray', 'witch-bolt']), [{ t: 'cast', spell: 'scorching-ray', slot: 2, one: true }]).hero;
  assert.equal(h.state.rays.left, 3);
  const r = go(h, [{ t: 'cast', spell: 'witch-bolt', slot: 1, one: true }]).hero;
  assert.equal(r.state.rays, undefined);
});

// PHB, «Сражение большим оружием»: 1 и 2 на кости урона перебрасываются один раз
test('Сражение большим оружием: 1 и 2 переброшены', () => {
  const h = hero('fighter', 1, null, { picks: { 'fighter-style': ['great-weapon-fighting'] }, items: [['greatsword', 'both']] });
  const e = last(go(h, [{ t: 'attack', with: 'w0', mode: 'dmg' }], [1, 6, 2, 5]).hero, (x) => x.kind === 'dmg');
  assert.ok(e.dice.every((/** @type {any} */ d) => d.v > 2), JSON.stringify(e.dice));
  assert.equal(e.total, 11 + D(h).mod.str);
});

// PHB, «Направляющий снаряд»: при попадании следующий бросок атаки по цели с преимуществом
test('Направляющий снаряд попал: эффект лёг на цель', () => {
  const h = caster('cleric', 3, 'life-domain', ['guiding-bolt']);
  h.state.foes = structuredClone(foes);
  const hit = go(h, [{ t: 'cast', spell: 'guiding-bolt', slot: 1, foe: 'f1' }]).hero;
  assert.equal(on(hit, 'guiding-bolt'), false, 'пока не попал, ничего нет');
  const r = go(hit, [{ t: 'attack', with: 'guiding-bolt', mode: 'dmg', foe: 'f1' }]).hero;
  assert.equal(r.state.act.find((/** @type {any} */ a) => a.id === 'guiding-bolt')?.opts.foe, 'f1');
});

// PHB, «Небесный огонь»: лишняя кость только ячейкой выше
test('Небесный огонь своим кругом: два броска урона, кругом выше третий', () => {
  const h = caster('cleric', 11, 'life-domain', ['flame-strike']);
  const n = (/** @type {number} */ slot) => dmgs(go(h, [{ t: 'cast', spell: 'flame-strike', slot, opts: { type: 'fire' } }]).hero, 'flame-strike').length;
  assert.equal(n(5), 2);
  assert.equal(n(6), 3);
});

// PHB, «Ошеломляющий удар»: ци тратится один раз на попадание
test('одна и та же добавка к одному попаданию дважды не берётся', () => {
  const h = go(hero('monk', 5), [...TURN, { t: 'attack', with: 'unarmed' }], [15]).hero;
  const add = { act: 'stunning-strike' };
  no(h, { t: 'attack', with: 'unarmed', mode: 'dmg', add: [add, add] }, 'combo');
  assert.equal(go(h, [{ t: 'attack', with: 'unarmed', mode: 'dmg', add: [add] }]).hero.state.res.ki, 1);
});

// PHB, «Мультиклассирование: Магия договора»: её ячейкой можно платить за кару; она возвращается раньше, уходит первой
test('Божественная кара паладина-колдуна: ячейка договора уходит первой', () => {
  const h = hero('paladin', 3, 'oath-of-devotion', { items: [['longsword', 'main']] });
  h.build.lv.push({ cls: 'warlock', hp: 'avg', sub: 'fiend', picks: {} });
  const hit = [{ t: 'attack', with: 'w0' }, { t: 'attack', with: 'w0', mode: 'dmg', add: [{ act: 'divine-smite', opts: { slot: 1 } }] }];
  const r = go(h, hit, [15]).hero;
  assert.equal(D(r).pact.left, 0);
  assert.deepEqual(r.state.slots?.used || {}, {});
  assert.deepEqual(go(r, hit, [15]).hero.state.slots.used, { 1: 1 }, 'кончилась, и платит своя');
});

// PHB, «Мастер боевых искусств»: на одну атаку один приём
const master = () => hero('fighter', 5, 'battle-master', { picks: { maneuvers: ['feinting-attack', 'precision-attack', 'riposte'] }, items: [['longsword', 'main']] });
const feint = (/** @type {string} */ w) => go(master(), [...TURN, use('man-feinting-attack'), { t: 'attack', with: w }], [10, 15]).hero;
test('Финт уже на этой атаке: Точную атаку к ней не добавить', () => {
  const h = feint('unarmed');
  no(h, use('man-precision-attack', { roll: last(h, (e) => e.kind === 'attack').id }), 'combo');
});
test('кость Финта идёт к одной атаке', () => {
  const a = go(feint('w0'), [{ t: 'attack', with: 'w0', mode: 'dmg' }]).hero;
  assert.equal(dmgs(a, 'man-feinting-attack').length, 1);
  const b = go(a, [{ t: 'attack', with: 'w0', mode: 'dmg' }]).hero; // второе попадание той же атакой записали без броска
  assert.equal(dmgs(b, 'man-feinting-attack').length, 1, 'ко второй атаке кости нет');
});
// XGE, «Ужас засады»: лишняя атака первого хода, и +1к8 только к ней
test('Ужас засады мимо: его кость не достаётся следующей атаке', () => {
  const h = go(hero('ranger', 5, 'gloom-stalker', { items: [['longsword', 'main']] }), [...TURN, { t: 'attack', with: 'w0' }, use('dread-ambusher')]).hero;
  const swing = [{ t: 'attack', with: 'w0' }, { t: 'attack', with: 'w0', mode: 'dmg' }];
  assert.equal(dmgs(go(h, swing, [15]).hero, 'dread-ambusher').length, 1, 'попал, и кость есть');
  const r = go(h, [swing[0], ...swing], [2, 15]).hero;
  assert.equal(dmgs(r, 'longsword').length, 1);
  assert.equal(dmgs(r, 'dread-ambusher').length, 0);
});

// TCE, «Песнь клинка»: кончается, если атаковать двумя руками
test('Песнь клинка кончается от удара двумя руками, от удара одной нет', () => {
  const h = hero('wizard', 5, 'bladesinging', { items: [['longsword', 'both'], ['shortsword']] });
  h.bag.items[1].rdy = true;
  h.state.act = [{ id: 'bladesong', src: 'act', left: '1 min' }];
  assert.equal(on(go(h, [{ t: 'attack', with: 'w0' }]).hero, 'bladesong'), false);
  h.bag.items[0].eq = 'main';
  assert.ok(on(go(h, [{ t: 'attack', with: 'w0' }]).hero, 'bladesong'));
});

// PHB, таблица дикой магии 33–34: по максимуму только следующий урон заклинанием
test('урон по максимуму от волны: только одно заклинание', () => {
  const h = caster('sorcerer', 5, 'wild-magic', ['fire-bolt'], { picks: { 'sorcerer-cantrips': ['fire-bolt'] } });
  h.state.act = [{ id: 'surge-33', src: 'act', left: '1 min' }];
  const a = go(h, [{ t: 'cast', spell: 'fire-bolt' }, { t: 'attack', with: 'fire-bolt', mode: 'dmg' }], [15, 1, 1]).hero;
  assert.equal(dmgs(a, 'fire-bolt')[0].total, 20);
  assert.equal(on(a, 'surge-33'), false);
  const b = go(a, [{ t: 'cast', spell: 'fire-bolt' }, { t: 'attack', with: 'fire-bolt', mode: 'dmg' }], [15, 1, 1]).hero;
  assert.equal(dmgs(b, 'fire-bolt').at(-1).total, 2);
});

// PHB, «Подмога»: растут хиты героя, а не зверя, в которого он превратился
test('чужая Подмога в облике: хиты зверя не меняются', () => {
  const h = hero('druid', 6, 'circle-of-the-moon');
  h.state.form = { id: 'brown-bear', via: 'wild-shape', hp: { cur: 20, temp: 0 }, left: '3 h' };
  const r = go(h, [{ t: 'eff.add', spell: 'aid', by: 'Жрица', slot: 2 }]).hero;
  assert.equal(r.state.form.hp.cur, 20);
});

// IDRotF, «Создание магена»: максимум хитов мага уменьшается, и текущие не выше него
test('Создание магена: хиты не выше нового максимума', () => {
  const h = caster('wizard', 15, null, ['create-magen']);
  const r = go(h, [{ t: 'cast', spell: 'create-magen', slot: 7, opts: { way: 'galvan', comp: 'gm' } }]).hero;
  assert.equal(D(r).hp.max, D(h).hp.max - 3);
  assert.equal(r.state.hp.cur, D(r).hp.max);
});

// PHB, «Благословенный целитель»: хиты себе, только когда лечишь другого
test('Благословенный целитель: лечишь себя, добавки нет; другого, есть', () => {
  const h = caster('cleric', 6, 'life-domain', ['cure-wounds']);
  h.state.hp.cur = 10;
  const self = go(h, [{ t: 'cast', spell: 'cure-wounds', slot: 1, opts: { self: true } }], [5]);
  assert.equal(self.out.healBack, undefined);
  assert.equal(self.hero.state.hp.cur, 10 + 5 + D(h).mod.wis + 3);
  assert.equal(go(h, [{ t: 'cast', spell: 'cure-wounds', slot: 1, opts: { self: false } }], [5]).hero.state.hp.cur, 13);
});

// PHB, гл. 9 «Провоцированные атаки»: одна рукопашная атака
test('провоцированная атака из лука: отказ', () => {
  const h = go(hero('fighter', 5, null, { items: [['longbow', 'both'], ['arrow'], ['dagger']] }), [{ t: 'fight.start' }]).hero;
  h.bag.items[2].rdy = true;
  no(h, { t: 'attack', with: 'w0', opp: true }, 'opp-melee');
  assert.equal(go(h, [{ t: 'attack', with: 'w2', opp: true }]).hero.state.turn.used.reaction, 1);
});

// XGE, «Передача жизни»: урон себе, цель получает вдвое больше
test('Передача жизни: герой ранен, цели вдвое больше', () => {
  const h = caster('cleric', 5, 'life-domain', ['life-transference']);
  const r = go(h, [{ t: 'cast', spell: 'life-transference', slot: 3 }], [3, 4, 5, 6]);
  assert.equal(h.state.hp.cur - r.hero.state.hp.cur, 18);
  assert.equal(r.out.given, 36);
});

// PHB, «Предвидение»: наложили снова, прежнее сразу кончается
test('Предвидение на другого: с героя оно ушло', () => {
  const h = caster('wizard', 17, null, ['foresight']);
  const me = go(h, [{ t: 'cast', spell: 'foresight', slot: 9, opts: { self: true } }]).hero;
  me.state.slots = {};
  const r = go(me, [{ t: 'cast', spell: 'foresight', slot: 9, opts: { self: false } }]).hero;
  assert.deepEqual((r.state.act || []).filter((/** @type {any} */ a) => a.id === 'foresight' && a.opts?.self !== false), []);
});

// PHB, «Удвоенное заклинание»: вторая цель другая
test('Удвоенное заклинание: преимущество от первой цели второму броску не достаётся', () => {
  const h = caster('sorcerer', 5, 'draconic-bloodline', ['fire-bolt'], { picks: { 'sorcerer-cantrips': ['fire-bolt'], metamagic: ['twinned', 'extended'] } });
  h.state.foes = [{ id: 'f1', n: 'Орк', cond: ['blinded'] }];
  const r = go(h, [{ t: 'cast', spell: 'fire-bolt', one: true, meta: ['twinned'], foe: 'f1' }, { t: 'attack', with: 'fire-bolt', ray: true, count: 2, foe: 'f1' }]);
  assert.deepEqual(r.out.rayRolls.map((/** @type {string} */ id) => r.hero.log.find((/** @type {any} */ e) => e.id === id).adv), [1, 0]);
});
// PHB, «Продлённое заклинание»: вдвое дольше, но не дольше суток
test('Продлённое заклинание: не дольше 24 часов', () => {
  const h = caster('warlock', 9, 'fiend', [], { picks: { 'warlock-spells': ['hex'] } });
  h.build.gain = [{ kind: 'feat', id: 'metamagic-adept', picks: { 'metamagic-adept-options': ['extended', 'subtle'] } }];
  const r = go(h, [{ t: 'cast', spell: 'hex', slot: 5, meta: ['extended'], opts: { way: 'str' } }]).hero;
  assert.equal(r.state.act.find((/** @type {any} */ a) => a.id === 'hex').left, '24 h');
});

// XGE, «Два луча сияющего солнца»: одна единица ци, две атаки
test('Два луча сияющего солнца: ци уходит один раз на обе атаки', () => {
  const h = hero('monk', 5, 'way-of-the-sun-soul');
  const ray = { t: 'attack', with: 'radiant-sun-bolt-bonus' };
  const r = go(h, [...TURN, { t: 'attack', with: 'radiant-sun-bolt' }, { t: 'attack', with: 'radiant-sun-bolt' }, ray, ray]).hero;
  assert.equal(r.state.res.ki, 1);
  assert.equal(r.state.turn.used.again, undefined);
});

// MM, «Гигантский паук»: яд укуса решает спасбросок, крит удваивает только кости самого удара
test('укус паука критом: кости яда не удвоены', () => {
  const h = hero('druid', 6, 'circle-of-the-moon');
  h.state.form = { id: 'giant-spider', via: 'wild-shape', hp: { cur: 26, temp: 0 }, left: '3 h' };
  const bite = D(h).form.attacks.find((/** @type {any} */ a) => (a.parts || []).some((/** @type {any} */ p) => p.late));
  const all = (/** @type {string} */ mode) => dmgs(go(h, [{ t: 'attack', with: bite.with, mode }]).hero, bite.with).map((/** @type {any} */ e) => e.dice.length);
  assert.deepEqual([all('dmg'), all('crit')], [[1, 2], [2, 2]]);
});
