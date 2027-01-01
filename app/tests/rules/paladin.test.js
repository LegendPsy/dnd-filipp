// Паладин как данные (этап F): rules/2014/classes/paladin/ — класс, Божественная кара, ауры, Божественный канал и клятвы.
// Цифры сверяются с таблицей книги, переписанной руками ниже (PALADIN_BOOK), а не с формулами данных.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { checkRules, makeRules } from '../../engine/format/check.js';
import { checkHero, heroPlan } from '../../engine/format/hero.js';
import { apply } from '../../engine/core/apply.js';
import { derive } from '../../engine/core/derive.js';
import { rules2014 } from '../../rules/2014/index.js';
import { standInBundle, walk, autoPick } from './helpers.js';

const bundle = standInBundle();
const rules = makeRules(bundle);

/**
 * Таблица «Паладин» из книги по уровням 1–20 (PHB 2014 стр. 83; английский оригинал, зеркало 5etools, редакция classic):
 * бонус мастерства и ячейки 1–5 кругов. Заговоров и известных заклинаний у паладина нет.
 */
const PALADIN_BOOK = [
  // ур, бм, ячейки
  [1, 2, []], [2, 2, [2]], [3, 2, [3]], [4, 2, [3]], [5, 3, [4, 2]], [6, 3, [4, 2]], [7, 3, [4, 3]], [8, 3, [4, 3]],
  [9, 4, [4, 3, 2]], [10, 4, [4, 3, 2]], [11, 4, [4, 3, 3]], [12, 4, [4, 3, 3]], [13, 5, [4, 3, 3, 1]], [14, 5, [4, 3, 3, 1]],
  [15, 5, [4, 3, 3, 2]], [16, 5, [4, 3, 3, 2]], [17, 6, [4, 3, 3, 3, 1]], [18, 6, [4, 3, 3, 3, 1]], [19, 6, [4, 3, 3, 3, 2]], [20, 6, [4, 3, 3, 3, 2]],
];

/** Клятвенные заклинания по книгам: на 3, 5, 9, 13, 17 уровнях (PHB стр. 86–88 и другие книги ниже). */
const OATH_SPELLS = {
  'oath-of-devotion': ['protection-from-evil-and-good', 'sanctuary', 'lesser-restoration', 'zone-of-truth', 'beacon-of-hope', 'dispel-magic', 'freedom-of-movement', 'guardian-of-faith', 'commune', 'flame-strike'],
  'oath-of-the-ancients': ['ensnaring-strike', 'speak-with-animals', 'moonbeam', 'misty-step', 'plant-growth', 'protection-from-energy', 'ice-storm', 'stoneskin', 'commune-with-nature', 'tree-stride'],
  'oath-of-vengeance': ['bane', 'hunters-mark', 'hold-person', 'misty-step', 'haste', 'protection-from-energy', 'banishment', 'dimension-door', 'hold-monster', 'scrying'],
  // DMG стр. 97, SCAG стр. 133, XGE стр. 37–38, TCE стр. 54–56
  oathbreaker: ['hellish-rebuke', 'inflict-wounds', 'crown-of-madness', 'darkness', 'animate-dead', 'bestow-curse', 'blight', 'confusion', 'contagion', 'dominate-person'],
  'oath-of-the-crown': ['command', 'compelled-duel', 'warding-bond', 'zone-of-truth', 'aura-of-vitality', 'spirit-guardians', 'banishment', 'guardian-of-faith', 'circle-of-power', 'geas'],
  'oath-of-conquest': ['armor-of-agathys', 'command', 'hold-person', 'spiritual-weapon', 'bestow-curse', 'fear', 'dominate-beast', 'stoneskin', 'cloudkill', 'dominate-person'],
  'oath-of-redemption': ['sanctuary', 'sleep', 'calm-emotions', 'hold-person', 'counterspell', 'hypnotic-pattern', 'otilukes-resilient-sphere', 'stoneskin', 'hold-monster', 'wall-of-force'],
  'oath-of-glory': ['guiding-bolt', 'heroism', 'enhance-ability', 'magic-weapon', 'haste', 'protection-from-energy', 'compulsion', 'freedom-of-movement', 'commune', 'flame-strike'],
  'oath-of-the-watchers': ['alarm', 'detect-magic', 'moonbeam', 'see-invisibility', 'counterspell', 'nondetection', 'aura-of-purity', 'banishment', 'hold-monster', 'scrying'],
};
const OATHS = Object.keys(OATH_SPELLS);
/** На каких уровнях паладина приходят пары клятвенных заклинаний. */
const OATH_AT = [3, 5, 9, 13, 17];

/** Лист паладина клятвы sub на уровне L (Сила 15, Харизма 17 весь путь). @param {string} sub @param {number} L */
function at(sub, L) {
  /** @type {any} */
  let out = null;
  walk(sub, bundle, (lvl, hero, sh) => { if (lvl === L) out = { hero: structuredClone(hero), sh }; }, 'paladin');
  return out;
}

/** Команды подряд; отказ — ошибка теста. vals — что выпадет на костях по очереди. @param {any} hero @param {any[]} cmds @param {number[]} [vals] */
function run(hero, cmds, vals = []) {
  let i = 0;
  const src = () => (vals[i++] ?? 1) - 1;
  let h = hero;
  /** @type {any} */
  let r = null;
  for (const cmd of cmds) {
    r = apply(h, cmd, rules, { src });
    assert.equal(r.no, undefined, `${cmd.t} ${cmd.act ?? cmd.spell ?? ''}: отказ «${r.no?.n}»`);
    h = r.hero;
  }
  return r;
}
/** Код отказа команды. @param {any} hero @param {any} cmd */
const refused = (hero, cmd) => apply(hero, cmd, rules, { src: () => 0 }).no?.code;
/** Броски урона из событий. @param {any} r */
const dmgRolls = (r) => r.events.filter((/** @type {any} */ e) => e.t === 'roll' && e.kind === 'dmg');

test('в rules/2014 паладин и клятвы; подставной набор без ошибок', () => {
  const b = rules2014();
  assert.ok(b.classes.some((/** @type {any} */ c) => c.id === 'paladin'));
  assert.deepEqual(b.subclasses.filter((/** @type {any} */ s) => s.cls === 'paladin').map((/** @type {any} */ s) => s.id), OATHS);
  assert.deepEqual(checkRules(bundle), []);
});

test('таблица и владения паладина по книге', () => {
  const c = rules.classes.get('paladin');
  assert.equal(c.hd, 10);
  assert.deepEqual(c.saves, ['wis', 'cha']);
  assert.deepEqual(c.prof.armor, ['light', 'medium', 'heavy', 'shield']);
  assert.deepEqual(c.prof.weapons, ['simple', 'martial']);
  assert.deepEqual(c.skills.from.slice().sort(), ['athletics', 'insight', 'intimidation', 'medicine', 'persuasion', 'religion']);
  assert.equal(c.skills.n, 2);
  assert.deepEqual(c.multi.need, { score: { str: 13, cha: 13 } });
  assert.deepEqual(c.multi.prof, { armor: ['light', 'medium', 'shield'], weapons: ['simple', 'martial'] });
  assert.equal(c.gold, '5d4 * 10');
  assert.equal(c.cast.kind, 'prepared');
  assert.equal(c.cast.ab, 'cha');
  assert.equal(c.cast.slots, 'half');
  assert.equal(c.cast.ritual, false);
  assert.equal(c.sub.at, 3);
});

for (const sub of OATHS) {
  test(`${sub}: 1→20 по таблице книги, герой без ошибок`, () => {
    walk(sub, bundle, (L, hero, sh) => {
      const [, pbRaw, slots] = PALADIN_BOOK[L - 1];
      const pb = Number(pbRaw);
      assert.equal(sh.pb, pb, `бонус мастерства на ${L}`);
      assert.deepEqual(sh.slots.map((/** @type {any} */ s) => s.max), slots, `ячейки на ${L}`);
      const sc = sh.spellcasting.find((/** @type {any} */ x) => x.cls === 'paladin');
      // Харизма 17 (+3) весь путь: подготовка = 3 + половина уровня вниз, с 2 уровня
      if (L >= 2) {
        assert.equal(sc.prep.max, 3 + Math.floor(L / 2), `подготовка на ${L}`);
        assert.equal(sc.dc, 8 + pb + 3);
      } else assert.ok(!sc || !sc.prep?.max, 'на 1 уровне паладин не готовит заклинаний');
      // Божественное чувство: 1 + Харизма = 4; Наложение рук: 5 × уровень
      assert.equal(sh.res['divine-sense'].max, 4);
      assert.equal(sh.res['divine-sense'].on, 'long');
      assert.equal(sh.res['lay-on-hands'].max, 5 * L, `Наложение рук на ${L}`);
      // канал с 3 уровня: одно использование, короткий отдых
      assert.equal(sh.res['channel-divinity']?.max ?? 0, L >= 3 ? 1 : 0, `канал на ${L}`);
      if (L >= 3) assert.equal(sh.res['channel-divinity'].on, 'short');
      assert.equal(sh.attacksPerAction, L >= 5 ? 2 : 1, `атаки на ${L}`);
      // Аура защиты с 6: + Харизма к спасброскам (Сила 15 — без владения +2), радиус 10, с 18 — 30
      assert.equal(sh.saves.str.v, 2 + (L >= 6 ? 3 : 0), `спасбросок Силы на ${L}`);
      assert.equal(sh.saves.cha.v, 3 + pb + (L >= 6 ? 3 : 0), `спасбросок Харизмы на ${L}`);
      assert.equal(sh.x.aura ?? 0, L >= 18 ? 30 : L >= 6 ? 10 : 0, `радиус аур на ${L}`);
      assert.equal(sh.defense.cimm.includes('frightened'), L >= 10, `Аура отваги на ${L}`);
      assert.equal(sh.defense.cimm.includes('charmed'), sub === 'oath-of-devotion' && L >= 7, `Аура преданности на ${L}`);
      const acts = sh.acts.map((/** @type {any} */ a) => a.id);
      assert.equal(acts.includes('divine-smite'), L >= 2, `Божественная кара на ${L}`);
      assert.equal(acts.includes('improved-divine-smite'), L >= 11, `Улучшенная кара на ${L}`);
      assert.equal(sh.res['cleansing-touch']?.max ?? 0, L >= 14 ? 3 : 0, `Очищающее касание на ${L}`);
      // клятвенные заклинания: по два на 3, 5, 9, 13, 17, всегда подготовлены
      const want = OATH_SPELLS[/** @type {keyof typeof OATH_SPELLS} */ (sub)].slice(0, 2 * OATH_AT.filter((x) => x <= L).length);
      const have = sh.spells.filter((/** @type {any} */ s) => s.how === 'prepared' && s.cls === 'paladin').map((/** @type {any} */ s) => s.id);
      assert.deepEqual(have.slice().sort(), want.slice().sort(), `клятвенные заклинания на ${L}`);
      assert.equal(sh.speed.walk, 30 + (sub === 'oath-of-glory' && L >= 7 ? 10 : 0), `скорость на ${L}`);
      assert.ok(sh.prof.armor.includes('heavy'));
      assert.ok(sh.defense && sh.saves);
      assert.deepEqual(checkHero(hero, rules), [], `ошибки героя на ${L}`);
    }, 'paladin');
  });
}

test('Божественная кара: ячейка 1 круга 2к8, +1к8 за круг, не больше 5к8; по нежити и исчадию +1к8 (до 6к8)', () => {
  const five = at('oath-of-devotion', 5).hero;
  const r1 = run(five, [{ t: 'use', act: 'divine-smite', opts: { slot: 1 } }], [8, 8]);
  assert.deepEqual(r1.hero.state.slots.used, { 1: 1 });
  assert.equal(dmgRolls(r1)[0].dice.length, 2);
  assert.equal(dmgRolls(r1)[0].total, 16);
  const r2 = run(five, [{ t: 'use', act: 'divine-smite', opts: { slot: 2 } }]);
  assert.equal(dmgRolls(r2)[0].dice.length, 3);
  const top = at('oath-of-devotion', 17).hero;
  const r5 = run(top, [{ t: 'use', act: 'divine-smite', opts: { slot: 5 } }]);
  assert.equal(dmgRolls(r5)[0].dice.length, 5, 'ячейка 5 круга — всё ещё 5к8');
  const u4 = run(top, [{ t: 'use', act: 'divine-smite-undead', opts: { slot: 4 } }]);
  assert.equal(dmgRolls(u4)[0].dice.length, 6);
  const u5 = run(top, [{ t: 'use', act: 'divine-smite-undead', opts: { slot: 5 } }]);
  assert.equal(dmgRolls(u5)[0].dice.length, 6, 'по нежити не больше 6к8');
  const u1 = run(five, [{ t: 'use', act: 'divine-smite-undead', opts: { slot: 1 } }]);
  assert.equal(dmgRolls(u1)[0].dice.length, 3);
  // ячейки кончились — отказ
  const empty = structuredClone(five);
  empty.state.slots = { used: { 1: 4, 2: 2 } };
  assert.ok(refused(empty, { t: 'use', act: 'divine-smite', opts: { slot: 1 } }));
  // на 1 уровне кары ещё нет
  assert.ok(!at('oath-of-devotion', 1).sh.acts.some((/** @type {any} */ a) => a.id === 'divine-smite'));
});

test('Улучшенная божественная кара: 1к8 излучением при каждом попадании рукопашным оружием, сама, без ограничения', () => {
  const { hero } = at('oath-of-vengeance', 11);
  hero.bag.items = [...hero.bag.items, { uid: 'w1', id: 'longsword', eq: 'main' }];
  // два попадания подряд: каждое — к8 меча и к8 кары (тред Б2: добавка «само» прибавляется к урону атаки)
  const r = run(hero, [{ t: 'attack', with: 'longsword', mode: 'dmg' }, { t: 'attack', with: 'longsword', mode: 'dmg' }], [5, 6, 2, 3]);
  const smite = dmgRolls(r).filter((/** @type {any} */ e) => e.of === 'improved-divine-smite');
  assert.equal(smite.length, 1, 'в последнем шаге — одна кость кары');
  assert.equal(smite[0].dice.length, 1);
  assert.equal(smite[0].dice[0].d, 8);
  assert.deepEqual(smite[0].tags, ['rad']);
  assert.equal(r.out.sum.by.rad, 3);
  assert.equal(refused(hero, { t: 'use', act: 'improved-divine-smite' }), 'auto', 'нажимать не нужно');
});

test('Наложение рук: лечит сколько выбрано из запаса 5 × уровень; болезнь или яд — 5 из запаса', () => {
  const { hero } = at('oath-of-devotion', 4);
  hero.state.hp.cur = 5;
  const r = run(hero, [{ t: 'use', act: 'lay-on-hands-heal', opts: { n: 7, self: true } }]);
  assert.equal(r.hero.state.hp.cur, 12);
  assert.equal(r.hero.state.res['lay-on-hands'], 7);
  const c = run(r.hero, [{ t: 'use', act: 'lay-on-hands-cure', opts: { n: 5, self: false } }]);
  assert.equal(c.hero.state.res['lay-on-hands'], 12);
  // в запасе осталось 8: 9 нельзя; болезнь дешевле 5 нельзя
  assert.ok(refused(c.hero, { t: 'use', act: 'lay-on-hands-heal', opts: { n: 9, self: true } }));
  assert.ok(refused(r.hero, { t: 'use', act: 'lay-on-hands-cure', opts: { n: 4, self: false } }));
  const rested = run(c.hero, [{ t: 'rest.long' }]);
  assert.equal(rested.hero.state.res?.['lay-on-hands'] ?? 0, 0);
});

test('Божественный канал: одно использование, тратится вариантом клятвы, возвращается после короткого отдыха', () => {
  const { hero } = at('oath-of-vengeance', 3);
  const r = run(hero, [{ t: 'use', act: 'vow-of-enmity' }]);
  assert.equal(r.hero.state.res['channel-divinity'], 1);
  assert.equal(refused(r.hero, { t: 'use', act: 'abjure-enemy' }), 'no-res');
  const rested = run(r.hero, [{ t: 'rest.short' }]);
  assert.equal(rested.hero.state.res?.['channel-divinity'] ?? 0, 0);
  const abj = derive(hero, rules).acts.find((/** @type {any} */ a) => a.id === 'abjure-enemy');
  assert.deepEqual(abj.save, { ab: 'wis', dc: 8 + 2 + 3, half: undefined });
});

test('Божественный канал с жрецом: запас общий, использований не прибавляется (берётся больший)', () => {
  const { hero } = at('oath-of-devotion', 3);
  hero.build.base.wis = 13;
  hero.bag.items = [...(hero.bag.items || []), { uid: 'w1', id: 'longsword', eq: 'main' }];
  for (let k = 1; k <= 6; k++) {
    const entry = /** @type {any} */ ({ cls: 'cleric', hp: 'avg', picks: {} });
    if (k === 1) entry.sub = 'life-domain';
    hero.build.lv.push(entry);
    entry.picks = autoPick(hero, rules, heroPlan(hero, rules)[hero.build.lv.length], 3);
  }
  const sh = derive(hero, rules);
  // жрец 6 уровня — 2 использования; паладин 3 — 1; общий запас 2, не 3
  assert.equal(sh.res['channel-divinity'].max, 2);
  const acts = sh.acts.map((/** @type {any} */ a) => a.id);
  assert.ok(acts.includes('turn-undead') && acts.includes('sacred-weapon'));
  const r = run(hero, [{ t: 'use', act: 'sacred-weapon' }, { t: 'use', act: 'turn-undead' }]);
  assert.equal(r.hero.state.res['channel-divinity'], 2);
});

test('Обуздание божественной силы («Котёл Таши»): раз на 3, дважды с 7, трижды с 15; ячейка до половины бонуса мастерства', () => {
  assert.equal(at('oath-of-devotion', 3).sh.res['paladin-harness-divine-power'].max, 1);
  assert.equal(at('oath-of-devotion', 7).sh.res['paladin-harness-divine-power'].max, 2);
  assert.equal(at('oath-of-devotion', 15).sh.res['paladin-harness-divine-power'].max, 3);
  const { hero } = at('oath-of-devotion', 5);
  hero.state.slots = { used: { 1: 1, 2: 1 } };
  const r = run(hero, [{ t: 'use', act: 'paladin-harness-divine-power', opts: { slot: 2 } }]);
  assert.deepEqual(r.hero.state.slots.used, { 1: 1 });
  assert.equal(r.hero.state.res['channel-divinity'], 1);
  const plain = structuredClone(hero);
  plain.house.opt.tce = false;
  assert.ok(!derive(plain, rules).acts.some((/** @type {any} */ a) => a.id === 'paladin-harness-divine-power'));
});

test('Боевой стиль: только стили паладина; «Благословенный воин» даёт два заговора жреца на Харизме; воину он не положен', () => {
  const c = rules.classes.get('paladin');
  const pick = c.feats.find((/** @type {any} */ f) => f.id === 'paladin-fighting-style').choose[0];
  assert.deepEqual(pick.from.only.slice().sort(), ['blessed-warrior', 'blind-fighting', 'defense', 'dueling', 'great-weapon-fighting', 'interception', 'protection']);
  const { hero } = at('oath-of-devotion', 2);
  const blessed = structuredClone(hero);
  blessed.build.lv[1].picks['paladin-style'] = 'blessed-warrior';
  blessed.build.lv[1].picks['blessed-warrior-cantrips'] = ['tst-0-1', 'tst-0-2'];
  assert.deepEqual(checkHero(blessed, rules), []);
  const sh = derive(blessed, rules);
  const cantrips = sh.spells.filter((/** @type {any} */ s) => ['tst-0-1', 'tst-0-2'].includes(s.id));
  assert.equal(cantrips.length, 2);
  assert.ok(cantrips.every((/** @type {any} */ s) => s.ab === 'cha'));
  // стрельбы у паладина нет
  const archer = structuredClone(hero);
  archer.build.lv[1].picks['paladin-style'] = 'archery';
  assert.ok(checkHero(archer, rules).length > 0);
  // воину «Благословенный воин» не положен
  const fighter = rules.classes.get('fighter').feats.find((/** @type {any} */ f) => f.id === 'fighting-style').choose[0];
  assert.ok(!fighter.from.only.includes('blessed-warrior'));
  assert.ok(fighter.from.only.includes('archery'));
});

test('Преданность: Священное оружие + Харизма к атакам и магическое; Святой нимб раз в день', () => {
  const { hero } = at('oath-of-devotion', 3);
  hero.bag.items.push({ uid: 'sword', id: 'longsword', eq: 'main' });
  const hit = (/** @type {any} */ sh) => sh.attacks.find((/** @type {any} */ a) => a.uid === 'sword');
  const before = hit(derive(hero, rules));
  const r = run(hero, [{ t: 'use', act: 'sacred-weapon' }]);
  const after = hit(derive(r.hero, rules));
  // Сила +2, мастерство +2, Харизма +3
  assert.equal(before.hit, 4);
  assert.equal(after.hit, 7);
  assert.ok(!before.magic && after.magic);
  const top = at('oath-of-devotion', 20).hero;
  const n = run(top, [{ t: 'use', act: 'holy-nimbus' }]);
  assert.equal(refused(n.hero, { t: 'use', act: 'holy-nimbus' }), 'used');
});

test('Древние: Неумирающий часовой — вместо 0 хитов 1, раз в день; Древний защитник лечит 10 в начале хода', () => {
  const { sh } = at('oath-of-the-ancients', 15);
  const a = sh.acts.find((/** @type {any} */ x) => x.id === 'undying-sentinel');
  assert.equal(a.hook, 'relentless');
  assert.equal(sh.res['undying-sentinel'].max, 1);
  const nature = at('oath-of-the-ancients', 3).sh.acts.find((/** @type {any} */ x) => x.id === 'natures-wrath');
  assert.equal(nature.save.ab, 'str');
});

test('Мщение: Клятва вражды — преимущество на атаки по цели минуту; Ангел мщения — полёт 60 футов', () => {
  const { hero } = at('oath-of-vengeance', 20);
  const r = run(hero, [{ t: 'use', act: 'vow-of-enmity' }]);
  assert.ok((r.hero.state.act || []).some((/** @type {any} */ x) => x.id === 'vow-of-enmity'));
  const fly = run(hero, [{ t: 'use', act: 'avenging-angel' }]);
  assert.equal(derive(fly.hero, rules).speed.fly, 60);
  assert.ok(derive(hero, rules).acts.some((/** @type {any} */ x) => x.id === 'soul-of-vengeance'));
});

test('Клятвопреступник: Аура ненависти + Харизма к урону рукопашным оружием с 7; Сверхъестественное сопротивление с 15', () => {
  const { hero } = at('oathbreaker', 7);
  hero.bag.items.push({ uid: 'sword', id: 'longsword', eq: 'main' });
  const sword = derive(hero, rules).attacks.find((/** @type {any} */ a) => a.uid === 'sword');
  // Сила +2, Аура ненависти +3
  assert.equal(sword.dmg, '1d8 + 5');
  assert.equal(at('oathbreaker', 3).sh.acts.find((/** @type {any} */ a) => a.id === 'dreadful-aspect').save.ab, 'wis');
  assert.ok(at('oathbreaker', 15).sh.hints.some((/** @type {any} */ h) => h.k === 'res.slash'));
  const top = at('oathbreaker', 20).hero;
  const r = run(top, [{ t: 'use', act: 'dread-lord' }]);
  assert.ok(derive(r.hero, rules).acts.some((/** @type {any} */ a) => a.id === 'dread-lord-shadows'));
});

test('Корона: Переломить ход 1к6 + Харизма; Возвышенный чемпион — преимущество на спасброски Мудрости', () => {
  const tide = at('oath-of-the-crown', 3).sh.acts.find((/** @type {any} */ a) => a.id === 'turn-the-tide');
  assert.equal(tide.heal, '1d6 + 3');
  assert.equal(tide.cost, 'bonus');
  const { hero } = at('oath-of-the-crown', 20);
  const r = run(hero, [{ t: 'use', act: 'exalted-champion' }]);
  assert.ok(derive(r.hero, rules).changes.keys('adv.').includes('adv.save-wis'));
});

test('Покорение: Аура покорения — половина уровня психической энергией; Непобедимый покоритель — три атаки и сопротивление всему', () => {
  const ten = at('oath-of-conquest', 10);
  const aura = ten.sh.acts.find((/** @type {any} */ a) => a.id === 'aura-of-conquest');
  assert.equal(aura.dmg[0].d, '5');
  assert.equal(ten.sh.acts.find((/** @type {any} */ a) => a.id === 'scornful-rebuke'), undefined, 'Презрительный упрёк с 15');
  assert.equal(at('oath-of-conquest', 15).sh.acts.find((/** @type {any} */ a) => a.id === 'scornful-rebuke').dmg[0].d, '3');
  const { hero } = at('oath-of-conquest', 20);
  const r = run(hero, [{ t: 'use', act: 'invincible-conqueror' }]);
  const sh = derive(r.hero, rules);
  assert.equal(sh.attacksPerAction, 3);
  assert.ok(sh.defense.res.includes('fire'));
});

test('Искупление: Посланник мира +5 к Убеждению; Защищающий дух 1к6 + половина уровня; Посланник искупления — сопротивление всему', () => {
  const { hero } = at('oath-of-redemption', 3);
  const before = derive(hero, rules).skills.persuasion.v;
  const r = run(hero, [{ t: 'use', act: 'emissary-of-peace' }]);
  assert.equal(derive(r.hero, rules).skills.persuasion.v, before + 5);
  const spirit = at('oath-of-redemption', 16).sh.acts.find((/** @type {any} */ a) => a.id === 'protective-spirit');
  assert.equal(spirit.heal, '1d6 + 8');
  assert.ok(at('oath-of-redemption', 20).sh.defense.res.includes('fire'));
});

test('Слава: Вдохновляющая кара 2к8 + уровень; Славная защита — Харизма раз в день; Живая легенда — раз в день или ячейкой 5 круга', () => {
  assert.equal(at('oath-of-glory', 3).sh.acts.find((/** @type {any} */ a) => a.id === 'inspiring-smite').thp, '2d8 + 3');
  assert.equal(at('oath-of-glory', 15).sh.res['glorious-defense'].max, 3);
  assert.equal(at('oath-of-glory', 18).sh.x.glory_aura, 10);
  const { hero } = at('oath-of-glory', 20);
  const once = run(hero, [{ t: 'use', act: 'living-legend' }]);
  assert.equal(refused(once.hero, { t: 'use', act: 'living-legend' }), 'need', 'раз потрачен: ядро предлагает ячейку');
  const again = run(once.hero, [{ t: 'use', act: 'living-legend', opts: { alt: true, slot: 5 } }]);
  assert.deepEqual(again.hero.state.slots.used, { 5: 1 });
});

test('Смотрители: Аура часового — бонус мастерства к инициативе с 7; Воля смотрителя; Оплот смертных — истинное зрение 120', () => {
  const six = at('oath-of-the-watchers', 6).sh;
  const seven = at('oath-of-the-watchers', 7).sh;
  assert.equal(seven.init - six.init, 3);
  const { hero } = at('oath-of-the-watchers', 20);
  const r = run(hero, [{ t: 'use', act: 'mortal-bulwark' }]);
  assert.equal(derive(r.hero, rules).senses.truesight, 120);
  assert.ok(at('oath-of-the-watchers', 15).sh.acts.some((/** @type {any} */ a) => a.id === 'vigilant-rebuke'));
});
