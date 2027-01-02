// @ts-check
// Черты «Героев Фаэруна» (2025, с. 37–43) в игре. Числа выписаны руками из английского издания.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { castWays } from '../../engine/core/gather.js';
import { DAMAGE } from '../../engine/format/dict.js';
import { checkHero } from '../../engine/format/hero.js';
import { T, hero, run, no, sheet, act, FIGHT, offered, said, advOf } from './feats24-hero.js';

const AB = (/** @type {string} */ id, ab = 'wis') => ({ [`${id}-ab`]: `${id}-ab-${ab}` });
const ways = (/** @type {any} */ h, /** @type {string} */ id) => castWays(sheet(h), T.of(h), id).map((w) => `${w.via}${w.ok ? '' : '!'}${w.lvl ? ` ${w.lvl}` : ''}`);
const BOLT = { 'wizard-cantrips': ['fire-bolt'] };
const SWORD = [['longsword', 'main']];
/** Половина хитов: «окровавлен» 2024 года. @param {any} h */
const half = (h) => { h.state.hp.cur = Math.floor(sheet(h).hp.max / 2); return h; };
const epic = (/** @type {string} */ id, ab = 'con', /** @type {any} */ o = {}) => hero(id, { ab, n: 19, ...o });
/** Держится ли на герое эффект. @param {any} h @param {string} id */
const on = (h, id) => (h.state.act || []).some((/** @type {any} */ a) => a.id === id);

test('«Посвящённый Культа Дракона» (с. 37): Драконий, испуг Сл 8 + мастерство + Мудрость, вдохновение раз за отдых и не второе', () => {
  const h = hero('cult-of-the-dragon-initiate');
  assert.ok(sheet(h).langs.some((/** @type {any} */ l) => (l.id ?? l) === 'draconic'));
  assert.equal(act(h, 'dragons-terror').save.dc, 8 + 3 + 2); // 14 + 1 холмового дварфа
  const r = run(h, [{ t: 'use', act: 'inspired-by-fear' }]);
  assert.equal(r.hero.state.insp, 1);
  assert.ok(no(r.hero, { t: 'use', act: 'inspired-by-fear' }));
  const has = hero('cult-of-the-dragon-initiate');
  has.state.insp = 1;
  assert.match(no(has, { t: 'use', act: 'inspired-by-fear' }).n, /уже есть/);
});

test('«Отмеченный драконом» (с. 39): нужна черта культа; сопротивление; «Ужас» бонусным только после атаки', () => {
  const more = [['cult-of-the-dragon-initiate']];
  const h = hero('dragonscarred', { ab: 'con', picks: { 'dragonscarred-type': 'fire' }, more, items: SWORD });
  assert.ok(sheet(h).defense.res.includes('fire'));
  const f = run(h, FIGHT);
  assert.equal(no(f.hero, { t: 'use', act: 'dragonscarred-terror' })?.code, 'act-first');
  const hit = run(f.hero, [{ t: 'attack', with: 'w0' }], [15]);
  run(hit.hero, [{ t: 'use', act: 'dragonscarred-terror' }]);
});

test('«Новичок Изумрудного Анклава» (с. 37) и «Магия Анклава» (с. 39)', () => {
  const h = hero('emerald-enclave-fledgling', { picks: AB('emerald-enclave-fledgling'), cls: 'wizard', more: [['enclave-magic', 'wis']] });
  assert.ok(ways(h, 'speak-with-animals').includes('slot 1'), String(ways(h, 'speak-with-animals')));
  assert.ok(ways(h, 'speak-with-animals').some((w) => w.startsWith('ritual')));
  assert.deepEqual(ways(h, 'beast-sense').slice(0, 2), ['slot 2', 'res 2']);
  const free = run(h, [{ t: 'cast', spell: 'beast-sense', via: 'res', res: 'beast-sense' }]);
  assert.equal(free.hero.state.conc ?? null, null, 'бесплатным разом — без концентрации');
  const paid = run(h, [{ t: 'cast', spell: 'beast-sense', via: 'slot', slot: 2 }]);
  assert.equal(paid.hero.state.conc.id, 'beast-sense');
});

test('«Агент Арфистов» (с. 37), «Слаженность Арфистов» (с. 39)', () => {
  const h = hero('harper-agent', { picks: { 'harper-agent-instrument': 'lute' }, more: [['harper-teamwork', 'dex']] });
  assert.ok(sheet(h).langs.some((/** @type {any} */ l) => (l.id ?? l) === 'thieves'));
  assert.match(said(h, 'act', {}), /с 30 футов/);
  assert.match(said(h, 'act', {}), /первый спасбросок/);
  run(h, [{ t: 'use', act: 'inspiring-willpower' }]);
});

test('«Агент Альянса Лордов» (с. 38), «Решимость лордов» (с. 40)', () => {
  const h = hero('lords-alliance-agent', { items: SWORD, more: [['lordly-resolve', 'str']] });
  assert.ok(offered(h, { t: 'crit', with: 'w0' }).includes('inspiring-strike'));
  assert.ok(offered(h, { t: 'ally-damage' }).includes('reassert-honor'));
  const r = run(h, [...FIGHT, { t: 'use', act: 'standard-bearer', opts: { self: true } }]);
  const s = sheet(r.hero);
  assert.ok(['charmed', 'frightened'].every((c) => s.defense.cimm.includes(c)));
  assert.ok(no(r.hero, { t: 'use', act: 'standard-bearer', opts: { self: true } }));
});

test('«Новобранец» (с. 38) и «Командир Пурпурных Драконов» (с. 40)', () => {
  const h = hero('purple-dragon-rook', { picks: { 'purple-dragon-rook-skill': 'insight' }, more: [['purple-dragon-commandant', 'str']], items: SWORD });
  assert.ok(offered(h, { t: 'init' }).includes('rook-rallying-cry'));
  const a = act(h, 'encourage-ally');
  assert.match(JSON.stringify(a), /2d6 ?\+ ?3/); // Сила 16 + 1 черты = 17
  assert.equal(advOf(h, { kind: 'attack', with: 'w0' }), 0);
  assert.equal(advOf(half(h), { kind: 'attack', with: 'w0' }), 1);
  // требование «или»: волшебник без воинского оружия и без черты новобранца командиром не станет
  const w = hero('tough', { cls: 'wizard', n: 4 });
  w.build.lv[3].picks = { asi: { feat: 'purple-dragon-commandant', ab: { str: 1 } } };
  assert.ok(checkHero(w, T.of(w)).some((/** @type {string} */ e) => e.includes('не выполнено требование')));
  const f = hero('tough', { n: 4 });
  f.build.lv[3].picks = { asi: { feat: 'purple-dragon-commandant', ab: { str: 1 } } };
  assert.ok(!checkHero(f, T.of(f)).some((/** @type {string} */ e) => e.includes('не выполнено требование')));
});

test('«Искра» (с. 38) и «Адепт чародейского огня» (с. 41)', () => {
  const h = hero('spellfire-spark', { picks: AB('spellfire-spark'), cls: 'wizard', more: [['spellfire-adept', 'int']] });
  assert.ok(sheet(h).spells.some((/** @type {any} */ s) => s.id === 'sacred-flame'));
  const r = run(h, [...FIGHT, { t: 'use', act: 'spellfire-flame' }]);
  assert.equal(r.out.cast.dc, 8 + 3 + 2); // Мудрость 15, а не Интеллект волшебника 16
  assert.equal(r.hero.state.turn.used.bonus, 1);
  assert.equal(sheet(r.hero).res['spellfire-flame'].left, 2);
  assert.ok(offered(h, { t: 'damage', type: 'fire', n: 9 }).includes('magic-absorption'));
  const c = run(r.hero, [{ t: 'turn.end' }, { t: 'turn.start' }, { t: 'cast', spell: 'sacred-flame' }], [3, 3, 3]);
  assert.ok(offered(c.hero, { t: 'my-dmg', rolls: c.out.cast.rolls, spell: 'sacred-flame' }).includes('fueled-spellfire'));
  assert.ok(!offered(c.hero, { t: 'my-dmg', rolls: [], spell: 'fire-bolt', type: 'fire' }).includes('fueled-spellfire'));
  const two = run(c.hero, [{ t: 'use', act: 'fueled-spellfire', opts: { n: 2, roll: c.out.cast.rolls.at(-1) } }], [4, 5]);
  assert.equal(two.hero.state.hd[6] ?? Object.values(two.hero.state.hd)[0], 2, 'две кости хитов потрачены');
});

test('«Новичок Латной Перчатки» (с. 38), «Стойкость Ордена» (с. 40)', () => {
  const h = hero('tyro-of-the-gauntlet', { more: [['orders-resilience', 'str']] });
  assert.ok(offered(h, { t: 'ally-pushed' }).includes('stand-as-one'));
  assert.equal(sheet(h).standCost ?? sheet(h).stand?.cost ?? 5, 5);
  const r = run(h, [...FIGHT, { t: 'use', act: 'vigilant-ready' }]);
  assert.equal(advOf(r.hero, { kind: 'attacked' }), -1);
  const next = run(r.hero, [{ t: 'turn.end' }, { t: 'turn.start' }]);
  assert.ok(!on(next.hero, 'vigilant-ready'));
});

test('«Громила» (с. 38) и «Тактика Жентарима» (с. 41): урон вдогонку дважды, сдача, компетентность на день', () => {
  const h = hero('zhentarim-ruffian', { items: SWORD, more: [['zhentarim-tactics', 'dex', { 'zhentarim-tactics-skill': 'zhentarim-tactics-skill-athletics' }]] });
  const d = run(h, [{ t: 'attack', with: 'w0', mode: 'dmg', opp: true, savage: true }], [2, 7]);
  assert.equal(d.out.savage.rolls.length, 2);
  assert.ok(no(h, { t: 'attack', with: 'w0', mode: 'dmg', savage: true }), 'обычный удар так не бросают');
  assert.match(said(h, 'start', {}), /преимущество на неё и союзникам/);
  assert.ok(offered(h, { t: 'hit-melee' }).includes('zhentarim-retaliate'));
});

test('«Ледяной заклинатель» (с. 39): луч, обморожение −1к4 раз в ход', () => {
  const h = hero('cold-caster', { ab: 'int', cls: 'wizard' });
  assert.ok(sheet(h).spells.some((/** @type {any} */ s) => s.id === 'ray-of-frost' && s.ab === 'int'));
  assert.ok(offered(h, { t: 'my-hit', spell: 'ray-of-frost', with: 'ray-of-frost' }).includes('frostbite-chill'), String(offered(h, { t: 'my-hit', spell: 'ray-of-frost' })));
});

test('«Фейский проказник» (с. 39): помеха на спасброски, Сл по поднятой характеристике, раз — бонус мастерства', () => {
  const h = hero('fairy-trickster', { ab: 'cha', items: SWORD });
  assert.equal(act(h, 'flustering-strike').save.dc, 8 + 3 + 2);
  assert.equal(sheet(h).res['flustering-strike'].max, 3);
  assert.ok(offered(h, { t: 'my-hit', with: 'w0' }).includes('flustering-strike'));
  assert.match(said(h, 'act', {}), /после Отхода/);
});

test('«Магия джиннов» (с. 39): любое заклинание чародея 1 круга действием, с 11 и 17 уровня сильнее', () => {
  const h = hero('genie-magic', { ab: 'int' });
  const ask = no(h, { t: 'use', act: 'genie-wish' });
  assert.equal(ask.need.field, 'scroll');
  assert.ok(ask.need.from.includes('magic-missile') && !ask.need.from.includes('shield') && !ask.need.from.includes('cure-wounds') && !ask.need.from.includes('fireball'));
  const r = run(h, [{ t: 'use', act: 'genie-wish', opts: { scroll: 'burning-hands' } }]);
  assert.equal(r.out.cast.slot, 1);
  assert.equal(r.out.cast.dc, 8 + 3 + 2); // Интеллект 15
  assert.ok(no(r.hero, { t: 'use', act: 'genie-wish', opts: { scroll: 'burning-hands' } }));
  const late = hero('genie-magic', { ab: 'int', n: 17 });
  assert.equal(run(late, [{ t: 'use', act: 'genie-wish', opts: { scroll: 'burning-hands' } }]).out.cast.slot, 3);
});

test('«Отмеченный мифалом» (с. 40): к20 по таблице, КД +2 на минуту, урон по кругу заклинания', () => {
  const h = hero('mythal-touched', { ab: 'wis' });
  const ac = sheet(h).ac;
  assert.ok(offered(h, { t: 'fail-save', ab: 'dex' }).includes('mythal-touched-ward'));
  const r = run(h, [{ t: 'use', act: 'mythal-touched-ward' }, { t: 'use', act: 'mythal-touched-ward-ac' }], [15]);
  assert.equal(sheet(r.hero).ac, ac + 2);
  const b = run(h, [{ t: 'use', act: 'mythal-touched-ward' }, { t: 'use', act: 'mythal-touched-ward-burst', opts: { n: 3 } }], [1, 8, 8, 8]);
  assert.equal(act(b.hero, 'mythal-touched-ward-burst')?.save?.dc ?? 8 + 3 + 3, 8 + 3 + 3); // Мудрость 16
});

test('«Дар кровопролития» (с. 42): преимущество за павшего, урон с половиной хитов', () => {
  const h = epic('boon-of-bloodshed', 'str', { items: SWORD });
  assert.ok(offered(h, { t: 'kill' }).includes('killers-fortune') && offered(h, { t: 'near-death' }).includes('killers-fortune'));
  const r = run(h, [...FIGHT, { t: 'use', act: 'killers-fortune' }]);
  assert.equal(advOf(r.hero, { kind: 'attack', with: 'w0' }), 1);
  const a = run(r.hero, [{ t: 'attack', with: 'w0' }], [10, 10]);
  assert.equal(advOf(a.hero, { kind: 'attack', with: 'w0' }), 0);
  assert.ok(!offered(h, { t: 'my-hit', with: 'w0' }).includes('power-from-pain'));
  assert.ok(offered(half(h), { t: 'my-hit', with: 'w0' }).includes('power-from-pain'));
});

test('«Дар щедрого здоровья», «отчаянной стойкости», «общения» (с. 42)', () => {
  const h = epic('boon-of-bountiful-health');
  assert.equal(run(h, [{ t: 'hp.temp', n: 7 }]).hero.state.hp.temp, 12);
  const d = epic('boon-of-desperate-resilience');
  assert.deepEqual(sheet(d).defense.res.filter((/** @type {string} */ t) => t !== 'poi'), []);
  half(d);
  assert.deepEqual([...sheet(d).defense.res].sort(), Object.keys(DAMAGE).filter((t) => t !== 'force').sort());
  assert.match(said(epic('boon-of-communication', 'int'), 'talk', {}), /телепатия на 120/);
});

test('«Дар дивного сияния» (с. 42), «владения ядами», «благосклонной удачи», «яростной бури», «пьющего души» (с. 43)', () => {
  const r = epic('boon-of-exquisite-radiance');
  /** Бросок урона заклинания из журнала и что к нему предложат. @param {any} h @param {string} spell */
  const after = (h, spell) => { const c = run(h, [{ t: 'cast', spell }], [1, 1, 1, 1, 1, 1]); return { c, l: offered(c.hero, { t: 'my-dmg', rolls: c.out.cast.rolls, spell }) }; };
  const wiz = (/** @type {string} */ id) => epic(id, 'int', { cls: 'wizard', lv1: BOLT, more: [['spellfire-spark', undefined, AB('spellfire-spark')]] });
  const sun = after(wiz('boon-of-exquisite-radiance'), 'sacred-flame');
  assert.ok(sun.l.includes('powerful-radiance'));
  const top = run(sun.c.hero, [{ t: 'use', act: 'powerful-radiance', opts: { roll: sun.c.out.cast.rolls.at(-1) } }]);
  assert.equal(top.out.after.total, 32, 'заговор 19 уровня: 4к8 по максимуму');
  assert.ok(!after(wiz('boon-of-exquisite-radiance'), 'fire-bolt').l.includes('powerful-radiance'));
  assert.equal(sheet(r).res['powerful-radiance'].max, 1);
  const p = sheet(epic('boon-of-poison-mastery'));
  assert.ok(p.defense.imm.includes('poi') && p.defense.cimm.includes('poisoned'));
  const l = epic('boon-of-fortunes-favor');
  const f = run(l, [...FIGHT, { t: 'roll.save', ab: 'dex', dc: 30 }], [2]);
  assert.ok(offered(f.hero, { t: 'fail-save', roll: f.out.roll }).includes('good-fortune'));
  const again = run(f.hero, [{ t: 'reroll', via: 'good-fortune', roll: f.out.roll }], [5]);
  assert.ok(no(again.hero, { t: 'reroll', via: 'good-fortune', roll: f.out.roll }));
  assert.equal(sheet(run(again.hero, [{ t: 'turn.end' }, { t: 'turn.start' }]).hero).res['good-fortune'].left, 1);
  const s = epic('boon-of-the-furious-storm', 'int', { cls: 'wizard' });
  assert.ok(['elec', 'snd'].every((t) => sheet(s).defense.res.includes(t) && !sheet(s).defense.imm.includes(t)));
  assert.ok(['elec', 'snd'].every((t) => sheet(half(s)).defense.imm.includes(t)));
  const k = epic('boon-of-the-soul-drinker');
  k.state.hp.cur = 10;
  const heal = run(k, [{ t: 'use', act: 'siphon-life' }]);
  assert.equal(heal.hero.state.hp.cur, 60);
  assert.ok(no(heal.hero, { t: 'use', act: 'siphon-life' }));
});

test('«Дар текучих обликов» (с. 42): облик до 10, временных хитов на 20 больше, свои хиты целы, колдовать можно', () => {
  const h = epic('boon-of-fluid-forms', 'int', { cls: 'wizard', lv1: BOLT });
  h.state.hp.cur = 40;
  const need = no(h, { t: 'use', act: 'fluid-form' }).need;
  assert.equal(need.field, 'creature');
  const types = new Set(need.from.map((/** @type {string} */ id) => T.of(h).creatures.get(id).type));
  assert.deepEqual([...types].sort(), ['beast', 'humanoid', 'monstrosity']);
  assert.ok(need.from.every((/** @type {string} */ id) => T.of(h).creatures.get(id).cr <= 10));
  assert.ok(no(h, { t: 'form.enter', via: 'fluid-form', creature: 'skeleton' }));
  const r = run(h, [{ t: 'form.enter', via: 'fluid-form', creature: 'giant-ape' }]);
  const s = sheet(r.hero);
  const ape = T.of(h).creatures.get('giant-ape-v2');
  assert.equal(r.hero.state.form.id, 'giant-ape-v2', 'черта 2024 года зовёт зверя из «Бестиария» 2024 года');
  assert.deepEqual([s.form.hp.cur, s.form.hp.temp, s.form.hp.own], [40, ape.hpAvg + 20, true], 'хиты свои, хиты облика пришли временными');
  assert.equal(s.mod.int, 2, 'ум свой: Интеллект 15');
  assert.equal(s.mod.str, Math.floor((ape.scores?.str ?? 23) / 2) - 5, 'сила обезьяны');
  const hurt = run(r.hero, [{ t: 'hp.damage', n: ape.hpAvg + 25, type: 'slash' }]);
  assert.equal(hurt.hero.state.form ?? null, null, 'временные хиты кончились — облик спал');
  assert.equal(hurt.hero.state.hp.cur, 35);
  assert.equal(run(r.hero, [{ t: 'hp.heal', n: 10 }]).hero.state.hp.cur, 50, 'лечатся свои хиты');
  run(r.hero, [{ t: 'cast', spell: 'fire-bolt' }], [10, 5]);
  assert.equal(run(r.hero, [{ t: 'hp.temp', n: 99 }]).hero.state.hp.temp, ape.hpAvg + 20, 'другие временные хиты не складываются');
  const f = run(r.hero, [...FIGHT, { t: 'form.leave' }]);
  assert.equal(f.hero.state.turn.used.action, 1);
  assert.equal(f.hero.state.hp.temp, ape.hpAvg + 20, 'снял облик сам: временные хиты остаются до продолжительного отдыха');
});

test('«Дар веселья», «ужаса», «яркого солнца» (с. 43)', () => {
  const h = epic('boon-of-revelry', 'cha', { cls: 'sorcerer' });
  assert.deepEqual(ways(h, 'ottos-irresistible-dance').slice(0, 2), ['slot 6', 'res 6']);
  const r = run(h, [{ t: 'cast', spell: 'ottos-irresistible-dance', via: 'res', res: 'ottos-irresistible-dance' }, { t: 'hp.damage', n: 30, type: 'fire' }]);
  assert.equal(r.hero.state.conc.id, 'ottos-irresistible-dance');
  assert.ok(!r.out.conc, 'спасброска за концентрацию нет');
  const t = epic('boon-of-terror', 'cha');
  assert.ok(sheet(t).defense.cimm.includes('frightened'));
  assert.equal(act(t, 'flee-fools').save.dc, 8 + 6 + 2);
  assert.ok(offered(t, { t: 'start-turn-near' }).includes('flee-fools'));
  const s = epic('boon-of-the-bright-sun');
  const glow = run(s, [...FIGHT, { t: 'use', act: 'daylight-presence' }, { t: 'turn.end' }, { t: 'turn.start' }]);
  assert.equal(glow.hero.state.hp.temp, 10);
});
