// Чародей как данные (тред D1): rules/2014/classes/sorcerer/ и rules/2014/options/metamagic.js.
// Цифры сверяются с таблицами книги, переписанными руками в helpers.js (SORC_BOOK, SLOTS_BOOK), а не с формулами данных.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { checkRules, makeRules } from '../../engine/format/check.js';
import { checkHero } from '../../engine/format/hero.js';
import { evaluate } from '../../engine/format/formula.js';
import { derive } from '../../engine/core/derive.js';
import { apply } from '../../engine/core/apply.js';
import { rules2014 } from '../../rules/2014/index.js';
import { SLOT_COST } from '../../rules/2014/classes/sorcerer/class.js';
import { standInBundle, walk, SORC_BOOK, SLOTS_BOOK } from './helpers.js';
import { testSorcerer, TEST_SORCERER_SHEET } from './test-sorcerer.js';

const bundle = standInBundle();
const rules = makeRules(bundle);

/**
 * Ссылки, которых в rules/2014 пока нет: их вносят следующие треды (заклинания — D2; вещи и существа — их треды).
 * Как только запись появится, её надо вычеркнуть отсюда: тест проверяет, что лишних нет.
 */
const PENDING = {
  spells: [
    'cure-wounds', 'inflict-wounds', 'bless', 'bane', 'protection-from-evil-and-good', 'darkness',
    'mind-sliver', 'arms-of-hadar', 'dissonant-whisper', 'calm-emotions', 'detect-thoughts', 'hunger-of-hadar', 'sending',
    'evards-black-tentacles', 'summon-aberration', 'rarys-telepathic-bond', 'telekinesis',
    'alarm', 'aid', 'lesser-restoration', 'dispel-magic', 'protection-from-energy', 'freedom-of-movement', 'summon-construct',
    'greater-restoration', 'wall-of-force',
    'shield', 'death-ward', 'ray-of-sickness', 'blindness-deafness', 'vampiric-touch', 'confusion', 'hold-monster',
    'color-spray', 'alter-self', 'phantom-steed', 'hallucinatory-terrain', 'mislead', 'sacred-flame',
    // таблица волн дикой магии
    'fireball', 'magic-missile', 'grease', 'levitate', 'fog-cloud', 'polymorph', 'mirror-image', 'fly',
  ],
  items: ['quarterstaff', 'dart', 'dagger', 'light-crossbow', 'sling', 'bolt', 'component-pouch', 'dungeoneers-pack', 'explorers-pack'],
  creatures: ['dire-wolf'],
};

const ORIGINS = ['draconic-bloodline', 'wild-magic', 'divine-soul', 'shadow-magic', 'storm-sorcery', 'aberrant-mind', 'clockwork-soul', 'lunar-sorcery'];

test('в rules/2014 чародей и восемь происхождений; ошибки только «ещё не внесено»', () => {
  const b = rules2014();
  assert.deepEqual(b.classes.map((/** @type {any} */ c) => c.id), ['sorcerer']);
  assert.deepEqual(b.subclasses.map((/** @type {any} */ s) => s.id), ORIGINS);
  const errs = checkRules(b);
  const other = errs.filter((e) => !/(заклинания|вещи|существа) «[^»]+» нет$/.test(e));
  assert.deepEqual(other, [], 'кроме ссылок на ещё не внесённое — ни одной ошибки');
  const missing = { spells: new Set(), items: new Set(), creatures: new Set() };
  for (const e of errs) {
    const m = /(заклинания|вещи|существа) «([^»]+)» нет$/.exec(e);
    if (m) missing[m[1] === 'заклинания' ? 'spells' : m[1] === 'вещи' ? 'items' : 'creatures'].add(m[2]);
  }
  for (const k of /** @type {const} */ (['spells', 'items', 'creatures'])) {
    for (const id of missing[k]) assert.ok(PENDING[k].includes(id), `${k}: «${id}» нет в списке ожидаемых — опечатка в id?`);
    for (const id of PENDING[k]) assert.ok(missing[k].has(id), `${k}: «${id}» уже внесено — вычеркни из PENDING`);
  }
});

test('с подставными заклинаниями, вещами и существами правила чародея проходят проверку целиком', () => {
  assert.deepEqual(checkRules(bundle), []);
});

test('таблица «Чародей»: колонки данных совпадают с книгой', () => {
  const c = rules.classes.get('sorcerer');
  assert.equal(c.hd, 6);
  assert.deepEqual(c.saves, ['con', 'cha']);
  assert.deepEqual(c.cols.cantrips, SORC_BOOK.map((r) => r[3]));
  assert.deepEqual(c.cols.known, SORC_BOOK.map((r) => r[4]));
  assert.deepEqual(c.cols.points, SORC_BOOK.map((r) => r[2]));
  assert.deepEqual(c.skills.from.slice().sort(), ['arcana', 'deception', 'insight', 'intimidation', 'persuasion', 'religion']);
  assert.deepEqual(c.prof.weapons.slice().sort(), ['dagger', 'dart', 'light-crossbow', 'quarterstaff', 'sling']);
});

test('Свободное заклинательство: цена ячейки 1–5 круга в единицах 2, 3, 5, 6, 7', () => {
  assert.deepEqual([1, 2, 3, 4, 5].map((slot) => evaluate(SLOT_COST, { slot })), [2, 3, 5, 6, 7]);
});

test('метамагия: 10 вариантов, цены по книге, два из «Котла Таши» необязательные', () => {
  const mm = (rules.groups.get('metamagic') || []).map((/** @type {any} */ o) => rules.options.get(typeof o === 'string' ? o : o.id));
  /** @type {Record<string, number|string>} */
  const cost = {};
  for (const o of mm) cost[o.id] = o.acts[0].pay[0].n;
  assert.deepEqual(cost, {
    careful: 1, distant: 1, empowered: 1, extended: 1, heightened: 3, quickened: 2, subtle: 1, twinned: 'max(1, slot)', seeking: 2, transmuted: 1,
  });
  assert.deepEqual([0, 1, 3, 9].map((slot) => evaluate('max(1, slot)', { slot })), [1, 1, 3, 9], 'Удвоенное: у заговора 1, иначе круг');
  assert.deepEqual(mm.filter((/** @type {any} */ o) => o.opt === 'tce').map((/** @type {any} */ o) => o.id), ['seeking', 'transmuted']);
  assert.deepEqual(mm.filter((/** @type {any} */ o) => o.acts[0].combo).map((/** @type {any} */ o) => o.id), ['empowered', 'seeking'], 'с другим вариантом сочетаются только эти два');
});

/** Первый уровень, на котором у героя появляется действие умения. По книге: 1, 6, 14, 18 уровни происхождения. */
const FIRST = {
  'draconic-bloodline': { 'elemental-affinity-res': 6, 'dragon-wings': 14, 'draconic-presence-awe': 18, 'draconic-presence-fear': 18 },
  'wild-magic': { 'tides-of-chaos': 1, 'bend-luck': 6, 'spell-bombardment': 18 },
  'divine-soul': { 'favored-by-the-gods': 1, 'empowered-healing': 6, 'otherworldly-wings': 14, 'unearthly-recovery': 18 },
  'shadow-magic': { 'strength-of-the-grave': 1, 'hound-of-ill-omen': 6, 'shadow-walk': 14, 'umbral-form': 18 },
  'storm-sorcery': { 'tempestuous-magic': 1, 'heart-of-the-storm': 6, 'storm-guide-rain': 6, 'storm-guide-wind': 6, 'storms-fury': 14, 'wind-soul': 18 },
  'aberrant-mind': { 'telepathic-speech': 1, 'revelation-sight': 14, 'revelation-fly': 14, 'warping-implosion': 18 },
  'clockwork-soul': { 'restore-balance': 1, 'bastion-of-law': 6, 'trance-of-order': 14, 'clockwork-cavalcade': 18 },
  'lunar-sorcery': { 'lunar-boons-full': 6, 'lunar-empowerment-light': 14, 'lunar-phenomenon-full': 18, 'lunar-phenomenon-new': 18, 'lunar-phenomenon-crescent': 18 },
};
/** Умения самого класса: Свободное заклинательство со 2, метамагия с 3, Волшебное указание с 5. */
const CLASS_FIRST = { 'slot-to-points': 2, 'points-to-slot': 2, 'magical-guidance': 5 };

/** Модификатор Телосложения проверочного героя: Тел 14, «Увеличение» на 4, 8, 12, 16, 19 даёт +1 → 15, 16, 17, 18, 19. @param {number} L */
const conMod = (L) => (L >= 16 ? 4 : L >= 8 ? 3 : 2);

for (const sub of ORIGINS) {
  test(`«${sub}»: чародей проходит уровни 1–20, цифры по таблице книги`, () => {
    /** @type {Record<string, number>} */
    const seen = {};
    walk(sub, bundle, (L, hero, sh) => {
      const at = `уровень ${L}`;
      assert.deepEqual(checkHero(hero, rules), [], `${at}: герой записан правильно`);
      assert.deepEqual(sh.problems, [], `${at}: лист считается без ошибок`);
      const [, pb, points, cantrips, known] = SORC_BOOK[L - 1];
      assert.equal(sh.pb, pb, `${at}: бонус мастерства`);
      assert.equal(sh.res['sorcery-points']?.max ?? 0, points, `${at}: единицы чародейства`);
      const sc = sh.spellcasting.find((/** @type {any} */ x) => x.cls === 'sorcerer');
      assert.equal(sc.cantrips.max, cantrips, `${at}: заговоры`);
      assert.equal(sc.cantrips.have, cantrips, `${at}: выбрано заговоров`);
      assert.equal(sc.known.max, known, `${at}: известные заклинания`);
      assert.equal(sc.known.have, known, `${at}: выбрано заклинаний`);
      assert.deepEqual(sh.slots.map((/** @type {any} */ s) => s.max), SLOTS_BOOK[L - 1], `${at}: ячейки`);
      // Сл и атака: 8 + бм + Хар; Хар 17 (15 + 2 тифлинга) весь путь — «Увеличение» уходит в Лов и Тел
      assert.equal(sc.dc, 8 + pb + 3, `${at}: Сл заклинаний`);
      assert.equal(sc.atk, pb + 3, `${at}: атака заклинанием`);
      // хиты: 6 на 1 уровне, дальше среднее 4; + Тел за каждый уровень; драконья кровь +1 за уровень
      const hp = 6 + 4 * (L - 1) + conMod(L) * L + (sub === 'draconic-bloodline' ? L : 0);
      assert.equal(sh.hp.max, hp, `${at}: хиты`);
      // метамагия: 2 на 3 уровне, 3 на 10, 4 на 17
      const mm = sh.acts.filter((/** @type {any} */ a) => a.id.startsWith('mm-')).length;
      assert.equal(mm, L >= 17 ? 4 : L >= 10 ? 3 : L >= 3 ? 2 : 0, `${at}: вариантов метамагии`);
      // Чародейское восстановление на 20
      assert.equal(sh.res['sorcery-points']?.back?.short, L === 20 ? 4 : undefined, `${at}: 4 единицы на коротком отдыхе только с 20`);
      for (const a of sh.acts) if (seen[a.id] === undefined) seen[a.id] = L;
    });
    for (const [id, L] of Object.entries({ ...CLASS_FIRST, .../** @type {any} */ (FIRST)[sub] })) {
      assert.equal(seen[id], L, `«${id}» появляется на ${L} уровне`);
    }
  });
}

/** Лист чародея происхождения sub на уровне L (проверочный герой из walk). @param {string} sub @param {number} L */
function sheetAt(sub, L) {
  /** @type {any} */
  let out = null;
  walk(sub, bundle, (lvl, hero, sh) => { if (lvl === L) out = { hero: structuredClone(hero), sh }; });
  return out;
}

test('Драконья кровь: КД без доспеха 13 + Лов, Драконий язык, сопротивление стихии предка', () => {
  const { sh } = sheetAt('draconic-bloodline', 6);
  assert.equal(sh.ac, 13 + 2, 'Лов 14 + 1 за «Увеличение» на 4 = 15 → +2');
  assert.ok(sh.langs.includes('draconic'));
  const res = sh.acts.find((/** @type {any} */ a) => a.id === 'elemental-affinity-res');
  assert.deepEqual(res.pay, [{ res: 'sorcery-points', n: 1 }]);
});

test('Шторм: урон Сердца шторма — половина уровня, Ярости шторма — уровень; на 18 полёт 60 и иммунитеты', () => {
  const { sh } = sheetAt('storm-sorcery', 18);
  assert.equal(sh.acts.find((/** @type {any} */ a) => a.id === 'heart-of-the-storm').dmg[0].d, '9');
  assert.equal(sh.acts.find((/** @type {any} */ a) => a.id === 'storms-fury').dmg[0].d, '18');
  assert.equal(sh.speed.fly, 60);
  assert.ok(sh.defense.imm.includes('snd') && sh.defense.imm.includes('elec'));
  assert.ok(sh.langs.includes('primordial'));
});

test('Тень: тёмное зрение 120, «Тьма» с 3 уровня, гончая с временными хитами — половина уровня', () => {
  const two = sheetAt('shadow-magic', 2).sh;
  assert.equal(two.senses.darkvision, 120);
  const nine = sheetAt('shadow-magic', 9).sh;
  assert.ok(nine.spells.some((/** @type {any} */ s) => s.id === 'darkness' && s.cls === 'sorcerer'), 'Тьма чародея с 3 уровня');
  assert.equal(nine.acts.find((/** @type {any} */ a) => a.id === 'hound-of-ill-omen').summon.thp, '4');
  const grave = two.acts.find((/** @type {any} */ a) => a.id === 'strength-of-the-grave');
  assert.equal(grave.save.dc, null, 'Сл зависит от урона — считается в момент удара');
  assert.equal(grave.save.dcF, '5 + dmg');
});

test('Восстановление баланса и Лунные дары: раз — бонус мастерства', () => {
  assert.equal(sheetAt('clockwork-soul', 1).sh.res['restore-balance'].max, 2);
  assert.equal(sheetAt('clockwork-soul', 17).sh.res['restore-balance'].max, 6);
  assert.equal(sheetAt('lunar-sorcery', 6).sh.res['lunar-boons'].max, 3);
});

test('заклинания подклассов к 9 уровню: Аберрантный разум 11, Заводная душа 10, Луна 15 + Священное пламя', () => {
  /** @param {string} sub @param {string[]} by */
  const own = (sub, by) => sheetAt(sub, 9).sh.spells.filter((/** @type {any} */ s) => by.includes(s.by) && s.how === 'known').map((/** @type {any} */ s) => s.id);
  assert.equal(new Set(own('aberrant-mind', ['psionic-spells'])).size, 11);
  assert.equal(new Set(own('clockwork-soul', ['clockwork-magic'])).size, 10);
  assert.equal(new Set(own('lunar-sorcery', ['lunar-embodiment'])).size, 15);
  assert.deepEqual(own('lunar-sorcery', ['moon-fire']), ['sacred-flame']);
  /** на 8 уровне — ещё без заклинаний 9 уровня чародея */
  const eight = sheetAt('clockwork-soul', 8).sh.spells.filter((/** @type {any} */ s) => s.by === 'clockwork-magic').map((/** @type {any} */ s) => s.id);
  assert.equal(eight.length, 8);
  assert.ok(!eight.includes('wall-of-force'));
});

// ——— Сила могилы (Теневая магия): спасбросок Харизмы Сл 5 + урон ———

/** @param {number[]} vals */
const seq = (vals) => {
  let i = 0;
  const src = () => {
    if (i >= vals.length) throw new Error(`кубиков не хватило: брошено ${i}`);
    return vals[i++] - 1;
  };
  return src;
};

/** Чародей Теневой магии 1 уровня: 8 хитов, спасбросок Харизмы +3 + 2 = +5. */
const shadow1 = () => sheetAt('shadow-magic', 1).hero;

test('Сила могилы: успех спасброска — 1 хит, использование потрачено', () => {
  const h = shadow1();
  // урон 10 по 8 хитам: Сл 5 + 10 = 15; к20 = 12, +5 = 17 — успех
  const r = apply(h, { t: 'hp.damage', n: 10, type: 'slash' }, rules, { src: seq([12]) });
  assert.equal(r.no, undefined);
  assert.equal(r.hero.state.hp.cur, 1);
  assert.equal(r.hero.state.res['strength-of-the-grave'], 1);
  const roll = r.events.find((e) => e.t === 'roll');
  assert.equal(roll.dc, 15);
  assert.equal(roll.ok, true);
  assert.deepEqual(checkHero(r.hero, rules), []);
});

test('Сила могилы: провал — 0 хитов, использование не тратится', () => {
  const r = apply(shadow1(), { t: 'hp.damage', n: 10, type: 'slash' }, rules, { src: seq([5]) });
  assert.equal(r.hero.state.hp.cur, 0);
  assert.equal(r.hero.state.res['strength-of-the-grave'] ?? 0, 0);
});

test('Сила могилы не срабатывает от излучения и от критического попадания', () => {
  const rad = apply(shadow1(), { t: 'hp.damage', n: 10, type: 'rad' }, rules, { src: seq([]) });
  assert.equal(rad.hero.state.hp.cur, 0);
  const crit = apply(shadow1(), { t: 'hp.damage', n: 10, type: 'slash', crit: true }, rules, { src: seq([]) });
  assert.equal(crit.hero.state.hp.cur, 0);
});

// ——— тестовый чародей ———

test('тестовый чародей записан правильно и считается как на бумаге', () => {
  const h = testSorcerer();
  assert.deepEqual(checkHero(h, rules), []);
  const sh = derive(h, rules);
  const want = TEST_SORCERER_SHEET;
  assert.deepEqual(sh.problems, []);
  assert.deepEqual(sh.scores, want.scores);
  assert.equal(sh.pb, want.pb);
  assert.equal(sh.hp.max, want.hpMax);
  assert.equal(sh.ac, want.ac);
  assert.equal(sh.init, want.init);
  const sc = sh.spellcasting[0];
  assert.equal(sc.dc, want.dc);
  assert.equal(sc.atk, want.atk);
  for (const [ab, v] of Object.entries(want.saves)) assert.equal(sh.saves[ab].v, v, `спасбросок ${ab}`);
  for (const [sk, v] of Object.entries(want.skills)) assert.equal(sh.skills[sk].v, v, `навык ${sk}`);
  assert.deepEqual(sh.slots.map((/** @type {any} */ s) => s.max), want.slots);
  assert.equal(sh.res['sorcery-points'].max, want.points);
  assert.equal(sc.cantrips.have, want.cantrips);
  assert.equal(sc.known.have, want.known);
});
