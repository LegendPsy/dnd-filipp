// Учебная тревога, участок «ядро»: время, ходы и отдыхи. Каждая проверка поймана на нарочной поломке, которую
// прежние проверки пропускали.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { hero, D, go, no, on, TURN } from '../helpers/alarm-core.js';
import { itemHero } from '../helpers/item-hero.js';

const moon = (/** @type {string} */ id, /** @type {any} */ more) => { const h = hero('druid', 8, 'circle-of-the-moon'); h.state.form = { id, via: 'wild-shape', hp: { cur: 30, temp: 0 }, left: '4 h', ...more }; return h; };

// MM, «Гигантский кабан», «Неутомимый»: раз до короткого или продолжительного отдыха
test('Неутомимый кабан: короткий отдых возвращает умение', () => {
  const h = go(moon('giant-boar', {}), [{ t: 'hp.damage', n: 25 }, { t: 'hp.damage', n: 8 }]).hero;
  assert.equal(h.state.form.hp.cur, 1, 'удержался на 1 хите');
  assert.equal(h.state.form.hardy, true);
  const r = go(h, [{ t: 'rest.short' }, { t: 'hp.damage', n: 8 }]).hero;
  assert.equal(r.state.form?.hp.cur, 1, 'и после отдыха удержался снова');
});

// MM, «Гигантский паук», «Паутина (перезарядка 5–6)»: на 4 ещё не готова
test('Паутина паука: 4 на к6 не перезаряжает, 5 перезаряжает', () => {
  const h = moon('giant-spider', { rc: ['giant-spider-web'] });
  assert.deepEqual(go(h, TURN, [4]).hero.state.form.rc, ['giant-spider-web']);
  assert.equal(go(h, TURN, [5]).hero.state.form.rc, undefined);
});

// PHB, «Дикий облик»: держится половину уровня часов, потом своё тело
test('Дикий облик кончается, когда вышло его время', () => {
  const h = moon('giant-boar', { left: '1 h' });
  assert.ok(go(h, [{ t: 'time.pass', min: 59 }]).hero.state.form);
  assert.equal(go(h, [{ t: 'time.pass', min: 60 }]).hero.state.form ?? null, null);
});

// PHB, гл. 9 «Реакции»: потраченная реакция возвращается только в начале своего следующего хода
test('реакция в свой ход: конец хода её не возвращает, начало следующего возвращает', () => {
  const h = hero('wizard', 5);
  h.state.prep = { wizard: ['shield'] }; h.state.book = { wizard: ['shield'] };
  const r = go(h, [...TURN, { t: 'cast', spell: 'shield', slot: 1 }, { t: 'turn.end' }]).hero;
  assert.equal(r.state.turn.used.reaction, 1);
  no(r, { t: 'cast', spell: 'shield', slot: 1 });
  assert.equal(go(r, [{ t: 'turn.start' }]).hero.state.turn.used.reaction, undefined);
});

// PHB, гл. 8 «Продолжительный отдых»: половина костей хитов, но не меньше одной
test('герой 1 уровня: продолжительный отдых возвращает единственную кость хитов', () => {
  const h = hero('fighter', 1);
  h.state.hd = { 10: 1 };
  assert.equal(go(h, [{ t: 'rest.long' }]).hero.state.hd?.[10], undefined);
});

test('продолжительный отдых: счёт спасбросков от смерти чист', () => {
  const h = hero('fighter', 3);
  h.state.death = { ok: 1, fail: 2 };
  assert.deepEqual(go(h, [{ t: 'rest.long' }]).hero.state.death, { ok: 0, fail: 0 });
});

// PHB, «Защита от оружия»: до конца вашего следующего хода. Бой кончился или прошла минута, значит кончилось
test('«до конца следующего хода»: кончается со временем вне боя и с концом боя', () => {
  const h = hero('wizard', 5);
  h.state.act = [{ id: 'blade-ward', src: 'spell', left: 'next-turn-end' }];
  assert.equal(on(go(h, [{ t: 'time.pass', min: 1 }]).hero, 'blade-ward'), false);
  const f = go(h, TURN).hero;
  assert.ok(on(f, 'blade-ward'));
  assert.equal(on(go(f, [{ t: 'fight.end' }]).hero, 'blade-ward'), false);
});

// PHB, «Уклонение»: до начала вашего следующего хода; боя нет, и уклоняться не от кого
test('бой кончился: Уклонение и нерастраченные лучи ушли', () => {
  const h = hero('sorcerer', 5);
  const dodge = go(h, [...TURN, { t: 'use', act: 'dodge' }]).hero;
  assert.ok(on(dodge, 'dodge'));
  assert.equal(on(go(dodge, [{ t: 'fight.end' }]).hero, 'dodge'), false);
  const s = hero('wizard', 5);
  s.state.prep = { wizard: ['scorching-ray'] }; s.state.book = { wizard: ['scorching-ray'] };
  const rays = go(s, [...TURN, { t: 'cast', spell: 'scorching-ray', slot: 2, one: true }]).hero;
  assert.ok(rays.state.rays);
  assert.equal(go(rays, [{ t: 'fight.end' }]).hero.state.rays, undefined);
});

// DMG, «Медальон затягивающихся ран»: кость хитов лечит вдвое больше, а умирающий сам стабилизируется в начале своего хода
test('медальон затягивающихся ран: кость хитов вдвое, умирающий стабилен', () => {
  const h = itemHero('periapt-of-wound-closure');
  assert.equal(go(h, [{ t: 'rest.short', hd: 1 }], [4]).out.rested.healed, 2 * (4 + D(h).mod.con));
  h.state.hp.cur = 3;
  const down = go(h, [...TURN, { t: 'turn.end' }, { t: 'hp.damage', n: 3, crit: false }]).hero;
  assert.ok(!down.state.death.stable);
  assert.equal(go(down, [{ t: 'turn.start' }]).hero.state.death.stable, true);
});

// PHB, «Домен Жизни»: заклинания домена всегда подготовлены и не идут в счёт
test('заклинания домена не занимают место среди подготовленных', () => {
  const h = hero('cleric', 1, 'life-domain');
  h.state.prepOpen = true;
  const max = D(h).spellcasting[0].prep.max;
  const own = ['command', 'guiding-bolt', 'healing-word', 'sanctuary', 'shield-of-faith', 'bane', 'inflict-wounds', 'detect-magic'];
  const list = [...own.slice(0, max), 'bless', 'cure-wounds'];
  assert.equal(go(h, [{ t: 'prep.set', prep: { cleric: list } }]).hero.state.prep.cleric.length, max + 2);
  no(h, { t: 'prep.set', prep: { cleric: own.slice(0, max + 1) } }, 'prep-max');
});

// PHB, прил. А: одно состояние от двух источников держится, пока держится хотя бы один
test('испуг от двоих: один прошёл, состояние ещё держится и не объявлено снятым', () => {
  const h = go(hero('fighter', 5), [{ t: 'cond.on', id: 'frightened', by: 'Дракон', dur: '1 min' }, { t: 'cond.on', id: 'frightened', by: 'Лич', dur: '10 min' }]).hero;
  const r = go(h, [{ t: 'time.pass', min: 1 }]);
  assert.deepEqual(r.hero.state.cond.map((/** @type {any} */ x) => x.by), ['Лич']);
  assert.ok(!r.events.some((/** @type {any} */ e) => e.t === 'cond.off'));
  assert.ok(go(r.hero, [{ t: 'time.pass', min: 9 }]).events.some((/** @type {any} */ e) => e.t === 'cond.off'));
});

// TCE, «Доспех магической силы»: на рассвете возвращается 1к6 зарядов, но не больше потраченного
test('заряды на рассвете: возвращается не больше потраченного', () => {
  const h = hero('artificer', 6, 'battle-smith', { picks: { 'artificer-infusions': ['armor-of-magical-strength', 'enhanced-defense', 'enhanced-weapon', 'mind-sharpener'] }, items: [['chain-shirt', 'armor']] });
  const k = 'magical-strength-charges', made = go(h, [{ t: 'use', act: 'infuse-armor-of-magical-strength', opts: { uid: 'w0' } }]).hero;
  const max = D(made).res[k].max;
  made.state.res = { ...made.state.res, [k]: 1 };
  assert.equal(D(go(made, [{ t: 'rest.long' }], [6, 6, 6]).hero).res[k].left, max);
});
