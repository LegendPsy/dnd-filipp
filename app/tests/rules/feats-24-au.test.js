// @ts-check
// Черты «Раскрытой магии» (2026, с. 26–33) в игре. Числа выписаны руками из английского издания.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { castWays } from '../../engine/core/gather.js';
import { shotVia } from '../../engine/core/whose.js';
import { checkHero, grpFits } from '../../engine/format/hero.js';
import { T, hero, run, no, sheet, act, FIGHT, offered, advOf } from './feats24-hero.js';

const AB = (/** @type {string} */ id, ab = 'wis') => ({ [`${id}-ab`]: `${id}-ab-${ab}` });
const ways = (/** @type {any} */ h, /** @type {string} */ id) => castWays(sheet(h), T.of(h), id).map((w) => `${w.via}${w.ok ? '' : '!'}${w.lvl ? ` ${w.lvl}` : ''}`);
const know = (/** @type {any} */ h, /** @type {string} */ id) => sheet(h).spells.filter((/** @type {any} */ s) => s.id === id);
/** Волшебник 5 уровня с чертой: мудрость 15, интеллект 14. @param {string} id @param {any} [o] */
const wiz = (id, o = {}) => hero(id, { cls: 'wizard', ab: 'int', lv1: { 'wizard-cantrips': ['fire-bolt'] }, ...o });
/** Наложить заклинание черты ячейкой. @param {any} h @param {string} spell @param {number} slot @param {any} [opts] @param {number[]} [vals] */
const cast = (h, spell, slot, opts = {}, vals = []) => run(h, [{ t: 'cast', spell, slot, cls: 'wizard', ...opts }], vals);
const on = (/** @type {any} */ h, /** @type {string} */ id) => (h.state.act || []).some((/** @type {any} */ a) => a.id === id);
const wound = (/** @type {any} */ h, n = 10) => { h.state.hp.cur -= n; return h; };

test('«Магический художник» (с. 26): «Малая иллюзия» своей характеристикой, любая иллюзия вдохновляет союзника раз в день', () => {
  const h = hero('arcane-artist', { picks: AB('arcane-artist') });
  const s = know(h, 'minor-illusion')[0];
  assert.equal(s.ab, 'wis');
  const r = run(h, [{ t: 'cast', spell: 'minor-illusion' }]);
  assert.ok(offered(r.hero, { t: 'cast', spell: 'minor-illusion' }).includes('inspiring-magic'));
  const u = run(r.hero, [{ t: 'use', act: 'inspiring-magic' }]);
  assert.ok(!offered(u.hero, { t: 'cast', spell: 'minor-illusion' }).includes('inspiring-magic'));
  assert.equal(sheet(run(u.hero, [{ t: 'rest.long' }]).hero).res['inspiring-magic'].left, 1);
});

test('«Магическое красноречие» (с. 26) и «Магический гробовщик» (с. 27): +1к4 к своим навыкам, заговор, вдохновение за помощь умирающему', () => {
  const h = hero('arcane-eloquence', { picks: AB('arcane-eloquence', 'cha') });
  const r = run(h, [{ t: 'roll.check', ab: 'cha', skill: 'deception' }], [10, 3]);
  assert.equal(r.hero.log.at(-1).total, 10 + sheet(h).skills.deception.v + 3);
  assert.equal(run(h, [{ t: 'roll.check', ab: 'dex', skill: 'stealth' }], [10, 3]).hero.log.at(-1).total, 10 + sheet(h).skills.stealth.v);
  const d = hero('arcane-undertaker', { picks: { ...AB('arcane-undertaker'), 'arcane-undertaker-cantrip': 'chill-touch' } });
  assert.equal(know(d, 'chill-touch')[0].ab, 'wis');
  assert.equal(run(d, [{ t: 'roll.check', ab: 'wis', skill: 'medicine' }], [10, 4]).hero.log.at(-1).total, 10 + sheet(d).skills.medicine.v + 4);
  const bad = hero('arcane-undertaker', { picks: { ...AB('arcane-undertaker'), 'arcane-undertaker-cantrip': 'fire-bolt' } });
  assert.ok(checkHero(bad, T.of(bad)).some((/** @type {string} */ e) => e.includes('не той школы')));
  const f = run(d, FIGHT);
  assert.equal(no(f.hero, { t: 'use', act: 'understanding-of-death' })?.code, 'act-first');
  const u = run(f.hero, [{ t: 'use', act: 'help' }, { t: 'use', act: 'understanding-of-death' }]);
  assert.equal(u.hero.state.insp, 1);
});

test('«Магический лазутчик» (с. 26) и «Магические знамения» (с. 27): Уклонение бонусным, +1к4 к провалу своему и чужому', () => {
  const h = hero('arcane-infiltrator', { picks: AB('arcane-infiltrator') });
  const r = run(h, [...FIGHT, { t: 'use', act: 'cunning-diversion' }]);
  assert.equal(r.hero.state.turn.used.bonus, 1);
  assert.equal(advOf(r.hero, { kind: 'attacked' }), -1);
  assert.equal(advOf(r.hero, { kind: 'save', ab: 'dex' }), 1);
  assert.equal(sheet(r.hero).res['cunning-diversion'].left, 2);
  assert.ok(!on(run(r.hero, [{ t: 'turn.end' }, { t: 'turn.start' }]).hero, 'cunning-diversion'));
  const o = hero('arcane-omens', { picks: AB('arcane-omens') });
  const s = run(o, [{ t: 'roll.save', ab: 'dex', dc: 15 }], [10]); // 10 + 2 = 12
  const id = s.hero.log.at(-1).id;
  assert.ok(offered(s.hero, { t: 'fail-save', roll: id }).includes('helpful-premonition'));
  assert.ok(offered(o, { t: 'ally-fail' }).includes('helpful-premonition'));
  const plus = run(s.hero, [{ t: 'use', act: 'helpful-premonition', opts: { roll: id } }], [3]);
  assert.equal(plus.hero.log.find((/** @type {any} */ x) => x.id === id).total, 15);
  assert.equal(plus.hero.log.find((/** @type {any} */ x) => x.id === id).ok, true);
});

test('«Магическая перегрузка» (с. 27): бонус мастерства к урону воплощения, раз в день', () => {
  const h = wiz('arcane-overload', { ab: undefined, picks: AB('arcane-overload'), lv1: {} });
  const c = run(h, [{ t: 'cast', spell: 'fire-bolt' }, { t: 'attack', with: 'fire-bolt', mode: 'dmg' }], [15, 4, 6]);
  const ids = c.out.dmg;
  const ev = { t: 'my-dmg', rolls: ids, spell: 'fire-bolt' };
  assert.ok(offered(c.hero, ev).includes('arcane-overload-surge'));
  const was = c.hero.log.find((/** @type {any} */ x) => x.id === ids[0]).total;
  const u = run(c.hero, [{ t: 'use', act: 'arcane-overload-surge', opts: { rolls: ids } }]);
  assert.equal(u.out.after.total, was + 3);
  assert.ok(!offered(u.hero, ev).includes('arcane-overload-surge'));
});

test('«Магическая охрана» (с. 27): «Сопротивление» бонусным, помощь даёт временные хиты', () => {
  const h = hero('arcane-safeguard', { picks: AB('arcane-safeguard') });
  const r = run(h, [...FIGHT, { t: 'use', act: 'safeguard-resistance', opts: { spell: { self: true, type: 'fire' } } }]);
  assert.equal(r.hero.state.turn.used.bonus, 1);
  assert.equal(no(r.hero, { t: 'use', act: 'sheltering-aid' })?.code, 'act-first');
  run(r.hero, [{ t: 'use', act: 'help' }, { t: 'use', act: 'sheltering-aid' }]);
  assert.equal(act(h, 'sheltering-aid').thp, '3');
});

test('«Друг-фамильяр» (с. 27): раз в день даром и без материалов, хитов больше на 2 × уровень, преимущество на навыки', () => {
  const h = hero('familiar-friend', { picks: AB('familiar-friend') });
  assert.deepEqual(ways(h, 'find-familiar'), ['slot! 1', 'res 1'], 'ячеек у воина нет');
  const r = run(h, [{ t: 'cast', spell: 'find-familiar', via: 'res', opts: { creature: 'owl', pick: {}, as: 'fey' } }]);
  const owl = sheet(r.hero).sum[0];
  assert.equal(owl.hp.max, 1 + 10);
  assert.equal(owl.hp.cur, 11);
  assert.equal(act(h, 'helpful-friend').ok, false, 'фамильяра нет — помогать некому');
  const u = run(r.hero, [{ t: 'use', act: 'helpful-friend' }]);
  assert.equal(advOf(u.hero, { kind: 'skill', skill: 'athletics' }), 1);
  assert.equal(sheet(u.hero).res['helpful-friend'].left, 2);
  // у волшебника с ячейками — и ими
  assert.ok(ways(wiz('familiar-friend', { ab: undefined, picks: AB('familiar-friend') }), 'find-familiar').some((w) => w.startsWith('slot')));
});

test('«Прыгун сквозь порталы» (с. 27), «Преобразованное тело» (с. 28)', () => {
  const h = hero('portal-jumper', { picks: { 'portal-jumper-res': 'portal-jumper-res-psy' } });
  assert.ok(sheet(h).defense.res.includes('psy'));
  const r = run(h, [...FIGHT, { t: 'use', act: 'portal-step' }]);
  assert.ok(no(r.hero, { t: 'use', act: 'portal-step' }), 'раз в ход');
  const b = hero('transmuted-anatomy');
  assert.equal(sheet(b).speed.walk, 30); // холмовой дварф 25 + 5
  const s = run(b, [{ t: 'roll.save', ab: 'con', dc: 20 }], [10]);
  assert.ok(offered(s.hero, { t: 'fail-save', roll: s.hero.log.at(-1).id }).includes('resilient-anatomy'));
  const d = run(b, [{ t: 'roll.save', ab: 'dex', dc: 20 }], [10]);
  assert.ok(!offered(d.hero, { t: 'fail-save', roll: d.hero.log.at(-1).id }).includes('resilient-anatomy'));
});

test('Адепты школ (с. 28–32): заклинания приходят с ячейками их круга, подготовлены у своего класса и не в счёт', () => {
  const five = wiz('abjuration-adept'); // волшебник 5: ячейки до 3 круга
  for (const [id, yes] of /** @type {const} */ ([['shield', 1], ['lesser-restoration', 1], ['protection-from-energy', 1], ['banishment', 0], ['mass-cure-wounds', 0]])) assert.equal(know(five, id).length, yes, id);
  assert.equal(know(five, 'lesser-restoration')[0].cls, 'wizard');
  assert.equal(know(wiz('abjuration-adept', { n: 9 }), 'mass-cure-wounds').length, 1);
  assert.deepEqual(checkHero(five, T.of(five)).filter((/** @type {string} */ e) => e.includes('abjuration')), []);
  // бойцу без заклинаний черту не взять
  const f = hero('tough', { n: 4 });
  f.build.lv[3].picks = { asi: { feat: 'evocation-adept', ab: { int: 1 } } };
  assert.ok(checkHero(f, T.of(f)).some((/** @type {string} */ e) => e.includes('не выполнено требование')));
});

test('«Адепт ограждения» (с. 28): временные хиты вдвое больше круга ячейки, только за ячейку', () => {
  const h = wiz('abjuration-adept');
  const c = cast(h, 'lesser-restoration', 3, { opts: { self: false } });
  const ev = { t: 'cast', spell: 'lesser-restoration', slot: 3, via: 'slot', cls: 'wizard' };
  assert.ok(offered(c.hero, ev).includes('adept-ward'));
  assert.ok(!offered(c.hero, { ...ev, via: 'ritual' }).includes('adept-ward'), 'ритуал ячейки не тратит');
  assert.ok(!offered(c.hero, { t: 'cast', spell: 'fireball', slot: 3, via: 'slot', cls: 'wizard' }).includes('adept-ward'));
  const r = run(c.hero, [{ t: 'use', act: 'adept-ward', opts: { self: true, slot: 3 } }]);
  assert.equal(r.hero.state.hp.temp, 6);
  assert.equal(no(c.hero, { t: 'use', act: 'adept-ward', opts: { self: true } }).need.field, 'slot', 'из карточки круг спросят');
});

test('«Адепт вызова» (с. 28): прибавка только к концентрации на вызове', () => {
  const h = wiz('conjuration-adept'); // интеллект 15: +2
  const a = cast(h, 'entangle', 1);
  assert.equal(a.hero.state.conc.id, 'entangle');
  const con = sheet(h).saves.con.v;
  const r = run(a.hero, [{ t: 'hp.damage', n: 4 }], [5]);
  assert.equal(r.hero.log.at(-1).total, 5 + con + 2);
  const b = run(wiz('divination-adept'), [{ t: 'cast', spell: 'detect-evil-and-good', slot: 1, cls: 'wizard' }, { t: 'hp.damage', n: 4 }], [5]);
  assert.equal(b.hero.log.at(-1).total, 5 + con);
});

test('«Адепт прорицания» (с. 29): реакция раз в день, прорицание ячейкой её возвращает', () => {
  const h = wiz('divination-adept');
  assert.ok(offered(h, { t: 'other-roll' }).includes('prescient-intervention'));
  const u = run(h, [{ t: 'use', act: 'prescient-intervention' }]);
  assert.equal(sheet(u.hero).res['prescient-intervention'].left, 0);
  const c = cast(u.hero, 'detect-evil-and-good', 1);
  assert.equal(sheet(c.hero).res['prescient-intervention'].left, 1);
});

test('«Адепт очарования» и «Адепт иллюзии» (с. 30): ячейкой без слов, жестов и материала; материал с ценой всё равно нужен', () => {
  const own = (/** @type {any} */ x, /** @type {any} */ c) => sheet(x).changes.get('cast.nocomp', { spell: true, ...c }).length;
  const h = wiz('enchantment-adept');
  assert.deepEqual([own(h, { school: 'enchantment', slotted: true }), own(h, { school: 'enchantment' }), own(h, { school: 'illusion', slotted: true })], [1, 0, 0]);
  const i = wiz('illusion-adept', { more: [['magic-initiate', undefined, { 'magic-initiate-class': 'magic-initiate-wizard', ...AB('magic-initiate-wizard'), 'magic-initiate-wizard-cantrips': ['light', 'mending'], 'magic-initiate-wizard-spell': 'illusory-script' }]] });
  assert.equal(own(i, { school: 'illusion', slotted: true }), 1);
  assert.equal(no(i, { t: 'cast', spell: 'illusory-script', slot: 1 })?.need?.field, 'comp', 'чернила на 10 зм расходуются');
  run(i, [{ t: 'cast', spell: 'phantasmal-force', slot: 2, cls: 'wizard' }]);
});

test('«Адепт воплощения» (с. 30): кости хитов в урон, раз в ход', () => {
  const h = wiz('evocation-adept');
  const c = run(h, [...FIGHT, { t: 'cast', spell: 'shatter', slot: 2, cls: 'wizard' }], [4, 4, 4]);
  const ev = { t: 'my-dmg', rolls: c.out.cast.rolls, spell: 'shatter', slot: 2, cls: 'wizard' };
  assert.ok(offered(c.hero, ev).includes('fueled-evocation'));
  const u = run(c.hero, [{ t: 'use', act: 'fueled-evocation', opts: { n: 2, rolls: c.out.cast.rolls } }], [5, 6]);
  assert.equal(u.out.after.total - u.out.after.was, 11);
  assert.equal(Object.values(sheet(u.hero).hd)[0].left ?? 3, 3);
  assert.ok(!offered(u.hero, ev).includes('fueled-evocation'));
});

test('«Адепт некромантии» (с. 31): кости хитов и круг ячейки лечат героя', () => {
  const h = wound(wiz('necromancy-adept'), 20);
  const was = h.state.hp.cur;
  const c = cast(h, 'ray-of-enfeeblement', 3, {}, [10]);
  assert.ok(offered(c.hero, { t: 'cast', spell: 'ray-of-enfeeblement', slot: 3, via: 'slot', cls: 'wizard' }).includes('life-manipulation'));
  const u = run(c.hero, [{ t: 'use', act: 'life-manipulation', opts: { n: 2, slot: 3 } }], [4, 5]);
  assert.equal(u.hero.state.hp.cur, was + 4 + 5 + 3);
});

test('«Адепт преобразования» (с. 32): в свой ход скорость +5 × круг ячейки, в чужой — нет', () => {
  const h = wiz('transmutation-adept', { more: [['magic-initiate', undefined, { 'magic-initiate-class': 'magic-initiate-wizard', ...AB('magic-initiate-wizard'), 'magic-initiate-wizard-cantrips': ['light', 'mending'], 'magic-initiate-wizard-spell': 'feather-fall' }]] });
  const f = run(h, FIGHT);
  const c = cast(f.hero, 'jump', 3, { opts: { self: false } });
  assert.equal(sheet(c.hero).speed.walk, 25 + 15);
  assert.equal(sheet(run(c.hero, [{ t: 'turn.end' }]).hero).speed.walk, 25);
  assert.equal(sheet(cast(run(f.hero, [{ t: 'turn.end' }]).hero, 'feather-fall', 1, { cls: undefined, opts: { self: true } }).hero).speed.walk, 25);
});

test('«Стихийный фамильяр» (с. 29) и «Потусторонний фамильяр» (с. 31): сопротивление фамильяра, всплеск Сл 8 + мастерство + характеристика', () => {
  const more = [['familiar-friend', undefined, AB('familiar-friend')]];
  const fam = { t: 'cast', spell: 'find-familiar', via: 'res', opts: { creature: 'owl', pick: {}, as: 'fey' } };
  const h = hero('elemental-familiar', { ab: 'str', more });
  const r = run(h, [fam]);
  assert.ok(offered(r.hero, { t: 'cast', spell: 'find-familiar', via: 'res' }).includes('elemental-energy'));
  assert.ok(!act(r.hero, 'energy-pulse'), 'силы ещё нет');
  const u = run(r.hero, [{ t: 'use', act: 'elemental-energy', opts: { way: 'fire' } }]);
  assert.deepEqual(sheet(u.hero).sum[0].res, ['fire']);
  const hurt = run(u.hero, [{ t: 'summon.hurt', uid: sheet(u.hero).sum[0].uid, n: 8, type: 'fire' }]);
  assert.equal(hurt.out.taken, 4);
  const p = act(u.hero, 'energy-pulse');
  assert.equal(p.save.dc, 8 + 3 + 2);
  const b = run(u.hero, [...FIGHT, { t: 'use', act: 'energy-pulse' }], [3, 4]);
  assert.equal(b.hero.log.at(-1).total, 7);
  assert.equal(b.hero.log.at(-1).tags[0], 'fire');
  const long = run(u.hero, [{ t: 'rest.long' }]);
  assert.ok(on(long.hero, 'elemental-energy'), 'сила держится до следующего «Поиска фамильяра»');
  const o = hero('otherworldly-familiar', { ab: 'str', more });
  const w = run(run(o, [fam]).hero, [{ t: 'use', act: 'otherworldly-power', opts: { way: 'necro' } }]);
  assert.deepEqual(sheet(w.hero).sum[0].res, ['necro']);
});

test('«Ценитель магии» (с. 31): список тот же, что у «Посвящённого в магию», характеристика та же, раз в день даром и ячейками', () => {
  const init = (/** @type {string} */ cls, ab = 'cha') => ['magic-initiate', undefined, { 'magic-initiate-class': `magic-initiate-${cls}`, [`magic-initiate-${cls}-ab`]: `magic-initiate-${cls}-ab-${ab}` }];
  const pick = (/** @type {string} */ cls, a = 'cure-wounds', b = 'aid') => ({ 'magic-connoisseur-list': `magic-connoisseur-${cls}`, [`magic-connoisseur-${cls}-1`]: a, [`magic-connoisseur-${cls}-2`]: b });
  const h = hero('tough', { more: [init('cleric'), ['magic-connoisseur', 'cha', pick('cleric')]] });
  assert.equal(know(h, 'aid')[0].ab, 'cha');
  assert.deepEqual(ways(h, 'aid'), ['slot! 2', 'res 2'], 'ячеек у воина нет');
  const no2 = hero('tough', { more: [init('druid'), ['magic-connoisseur', 'cha', pick('cleric')]] });
  assert.ok(checkHero(no2, T.of(no2)).some((/** @type {string} */ e) => e.includes('magic-connoisseur-cleric') && e.includes('требование')));
  // стол с «Посвящённым» 2014 года: характеристика по классу списка
  const old = hero('tough', { more: [['magic-initiate', undefined, { 'magic-initiate-class': 'magic-initiate-cleric' }], ['magic-connoisseur', 'cha', pick('cleric')]] });
  old.house = { ...old.house, mix: { 'book:au': 'yes' } };
  assert.equal(know(old, 'aid')[0].ab, 'wis');
});

test('«Стойкий к заклинаниям» (с. 31), «Скрытое колдовство» (с. 32)', () => {
  const h = hero('spell-resistant', { ab: 'dex', picks: { 'spell-resistant-res': 'spell-resistant-res-snd' } });
  assert.ok(sheet(h).defense.res.includes('snd'));
  const s = run(h, [{ t: 'roll.save', ab: 'wis', dc: 15, yes: ['vs:magic'] }], [9]); // 9 + 2 = 11
  const id = s.hero.log.at(-1).id;
  assert.ok(offered(s.hero, { t: 'fail-save', roll: id }).includes('magic-resistant'));
  const u = run(s.hero, [{ t: 'use', act: 'magic-resistant', opts: { roll: id } }], [5]);
  assert.equal(u.hero.log.find((/** @type {any} */ x) => x.id === id).ok, true);
  const w = wiz('spell-subterfuge', { lv1: {} });
  assert.equal(sheet(w).res['shrouding-spells'].max, 2);
  const g = wiz('spell-subterfuge', { more: [['evocation-adept', 'int']] });
  const c = run(g, [...FIGHT, { t: 'cast', spell: 'shatter', slot: 2, cls: 'wizard' }], [4, 4, 4]);
  assert.ok(offered(c.hero, { t: 'cast', spell: 'shatter', slot: 2, via: 'slot', cls: 'wizard' }).includes('shrouding-spells'));
  assert.ok(!offered(c.hero, { t: 'cast', spell: 'fire-bolt', via: 'free' }).includes('shrouding-spells'), 'заговор ячейки не тратит');
  const d = run(c.hero, [{ t: 'use', act: 'shrouding-spells' }]);
  assert.equal(sheet(d.hero).dash ?? 1, 1);
  assert.equal(d.hero.state.turn.used.bonus, 1);
});

test('«Магический воин» (с. 33): стиль годится всем, у кого есть боевой стиль', () => {
  const h = hero('tough', { lv1: { 'fighter-style': 'arcane-warrior', 'arcane-warrior-ab': 'arcane-warrior-ab-cha', 'arcane-warrior-cantrips': ['mage-hand', 'ray-of-frost'] } });
  assert.deepEqual(checkHero(h, T.of(h)).filter((/** @type {string} */ e) => e.includes('arcane-warrior')), []);
  assert.equal(know(h, 'ray-of-frost')[0].ab, 'cha');
  const rec = T.of(h).options.get('arcane-warrior');
  assert.ok(grpFits({ only: ['defense'] }, 'arcane-warrior', {}, rec));
  assert.ok(!grpFits({ only: ['defense'] }, 'archery', {}, T.of(h).options.get('archery')));
});

test('«Дар бурлящей магии» (с. 33): 1 и 2 на костях урона считаются за 3, снова после инициативы', () => {
  const h = wiz('boon-of-erupting-spellpower', { n: 19, more: [['evocation-adept', 'int']] });
  const c = run(h, [...FIGHT, { t: 'cast', spell: 'shatter', slot: 2, cls: 'wizard' }], [1, 2, 7]);
  const ev = { t: 'my-dmg', rolls: c.out.cast.rolls, spell: 'shatter', slot: 2, cls: 'wizard', via: 'slot' };
  assert.ok(offered(c.hero, ev).includes('spell-overload'));
  const u = run(c.hero, [{ t: 'use', act: 'spell-overload', opts: { rolls: c.out.cast.rolls } }]);
  assert.deepEqual([u.out.after.was, u.out.after.total], [10, 13]);
  assert.ok(!offered(u.hero, ev).includes('spell-overload'));
  assert.equal(sheet(run(u.hero, [{ t: 'fight.end' }, { t: 'fight.start' }]).hero).res['spell-overload'].left, 1);
});

test('«Дар бурлящей магии»: урон после «Попал» помнит, чем заплатили: за ячейку дар предлагают, за свиток нет, и урон свитка бросается', () => {
  const h = hero('boon-of-erupting-spellpower', { cls: 'sorcerer', ab: 'cha', n: 19, more: [['evocation-adept', 'cha']] });
  h.bag.items = [...(h.bag.items || []), { uid: 'sc', id: 'spell-scroll-1st-level', sp: 'chaos-bolt', n: 1 }];
  const r = run(h, [...FIGHT, { t: 'use', act: 'spell-scroll-1st-level-use', opts: { scroll: 'chaos-bolt' } }], [20, 14]);
  const shot = r.hero.log.findLast((/** @type {any} */ x) => x.kind === 'attack');
  assert.deepEqual([shot.of, shot.via, shotVia(r.hero.log, 'chaos-bolt')], ['chaos-bolt', 'act', 'act']);
  // дубль на к8: снаряд скачет дальше и помнит то же самое
  const d = run(r.hero, [{ t: 'attack', with: 'chaos-bolt', slot: 1, mode: 'dmg' }], [5, 5, 2]);
  assert.deepEqual([d.out.sum.total > 0, d.hero.state.rays.via], [true, 'act']);
  const ev = { t: 'my-dmg', rolls: d.out.dmg, with: 'chaos-bolt', spell: 'chaos-bolt', slot: 1 };
  assert.ok(!offered(d.hero, { ...ev, via: shotVia(d.hero.log, 'chaos-bolt') }).includes('spell-overload'));
  assert.ok(offered(d.hero, { ...ev, via: 'slot' }).includes('spell-overload'));
  const next = run(d.hero, [{ t: 'attack', with: 'chaos-bolt', slot: 1, ray: true }], [12]);
  assert.equal(shotVia(next.hero.log, 'chaos-bolt'), 'act');
});

test('«Дар владения школой магии» (с. 33): своё заклинание 1 круга по желанию, другое раз в день; второй раз — другая школа', () => {
  const pick = (/** @type {string} */ s, /** @type {string} */ a, /** @type {string} */ b) => ({ 'boon-of-magic-school-mastery-school': `school-mastery-${s}`, [`school-mastery-${s}-rote`]: a, [`school-mastery-${s}-signature`]: b });
  const h = wiz('boon-of-magic-school-mastery', { n: 19, picks: pick('abjuration', 'shield', 'greater-restoration') });
  const bad = checkHero(h, T.of(h)).filter((/** @type {string} */ e) => e.includes('school-mastery'));
  assert.deepEqual(bad, []);
  assert.deepEqual(ways(h, 'shield'), ['slot 1', 'free 1']);
  assert.deepEqual(ways(h, 'greater-restoration'), ['slot 5', 'res 5']);
  const w = run(h, [{ t: 'cast', spell: 'shield', via: 'free' }]);
  assert.equal(sheet(w.hero).slots[0].left, 4, 'ячейка цела');
  assert.equal(no(h, { t: 'cast', spell: 'greater-restoration', via: 'res', opts: { self: true } })?.need?.field, 'comp', 'без компонентов только заклинание 1 круга');
  const own = wiz('boon-of-magic-school-mastery', { n: 19, picks: pick('abjuration', 'cure-wounds', 'greater-restoration') });
  assert.ok(checkHero(own, T.of(own)).some((/** @type {string} */ e) => e.includes('cure-wounds')), 'не из списка своего класса');
  const f = hero('tough', { n: 19 });
  f.build.lv[18].picks = { asi: { feat: 'boon-of-magic-school-mastery', ab: { int: 1 } }, ...pick('abjuration', 'shield', 'greater-restoration') };
  assert.ok(checkHero(f, T.of(f)).some((/** @type {string} */ e) => e.includes('boon-of-magic-school-mastery') && e.includes('не выполнено требование')), 'воину без заклинаний нельзя');
});

test('«Дар железного разума» (с. 33): ни урон, ни оглушение концентрацию не сбивают, окаменение сбивает', () => {
  const h = wiz('boon-of-the-iron-mind', { n: 19, more: [['conjuration-adept', 'int']] });
  const c = cast(h, 'entangle', 1);
  const d = run(c.hero, [{ t: 'hp.damage', n: 30 }], [1]);
  assert.equal(d.hero.state.conc?.id, 'entangle');
  const s = run(d.hero, [{ t: 'cond.on', id: 'stunned' }]);
  assert.equal(s.hero.state.conc?.id, 'entangle');
  assert.ok(!run(s.hero, [{ t: 'cond.on', id: 'petrified' }]).hero.state.conc);
  const plain = cast(wiz('conjuration-adept'), 'entangle', 1);
  assert.ok(!run(plain.hero, [{ t: 'cond.on', id: 'stunned' }]).hero.state.conc, 'без дара оглушение сбивает');
});

test('«Воинственный фамильяр» (с. 33): «Боевой фамильяр» раз в день даром, и фамильяр раз в раунд мешает попаданию', () => {
  const more = [['familiar-friend', undefined, AB('familiar-friend')]];
  const h = hero('warlike-familiar', { ab: 'str', more });
  assert.deepEqual(ways(h, 'battle-familiar'), ['slot! 2', 'res 2'], 'без ячейки раз в день, вторым кругом');
  assert.equal(act(h, 'intercept-attack').ok, false, 'фамильяра рядом нет');
  const r = run(h, [{ t: 'cast', spell: 'battle-familiar', via: 'res', opts: { creature: 'battle-familiar-brute', pick: {}, as: 'fey', comp: 'gm' } }, ...FIGHT]);
  assert.equal(sheet(r.hero).sum[0].ac, 13 + 2);
  // по вам и по соседу фамильяра: бонус мастерства к КД
  for (const t of ['hit', 'ally-hit']) assert.ok(offered(r.hero, { t }).includes('intercept-attack'), t);
  const u = run(r.hero, [{ t: 'use', act: 'intercept-attack' }]);
  assert.equal(act(r.hero, 'intercept-attack').roll, String(sheet(h).pb));
  assert.equal(u.hero.state.turn?.reaction, r.hero.state.turn?.reaction, 'реакция героя цела: тратится реакция фамильяра');
  assert.equal(no(u.hero, { t: 'use', act: 'intercept-attack' })?.code, 'used', 'реакция у фамильяра одна на раунд');
  // без «Друга-фамильяра» эту черту не берут
  const need = (/** @type {any} */ x) => {
    x.build.lv[3].picks = { asi: { feat: 'warlike-familiar', ab: { str: 1 } } };
    return checkHero(x, T.of(x)).some((/** @type {string} */ e) => e.includes('warlike-familiar') && e.includes('требование'));
  };
  assert.equal(need(hero('familiar-friend', { picks: AB('familiar-friend') })), false);
  assert.equal(need(hero('portal-jumper', { picks: { 'portal-jumper-res': ['portal-jumper-res-psy'] } })), true);
});
