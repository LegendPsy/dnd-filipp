// Жрец как данные (этап F): rules/2014/classes/cleric/ — класс, Божественный канал и домены.
// Цифры сверяются с таблицей книги, переписанной руками ниже (CLERIC_BOOK), а не с формулами данных.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { checkRules, makeRules } from '../../engine/format/check.js';
import { checkHero } from '../../engine/format/hero.js';
import { apply } from '../../engine/core/apply.js';
import { derive } from '../../engine/core/derive.js';
import { rules2014 } from '../../rules/2014/index.js';
import { standInBundle, walk, SLOTS_BOOK } from './helpers.js';

const bundle = standInBundle();
const rules = makeRules(bundle);

/**
 * Таблица «Жрец» из книги по уровням 1–20 (PHB 2014 стр. 57; английский оригинал, зеркало 5etools, редакция classic):
 * бонус мастерства, известные заговоры, использования Божественного канала (по тексту умения: 1 со 2, 2 с 6, 3 с 18),
 * порог Уничтожения нежити (0 — ещё нет). Ячейки — таблица полного заклинателя (SLOTS_BOOK).
 */
const CLERIC_BOOK = [
  // ур, бм, заговоры, канал, уничтожение
  [1, 2, 3, 0, 0], [2, 2, 3, 1, 0], [3, 2, 3, 1, 0], [4, 2, 4, 1, 0], [5, 3, 4, 1, 0.5], [6, 3, 4, 2, 0.5], [7, 3, 4, 2, 0.5], [8, 3, 4, 2, 1],
  [9, 4, 4, 2, 1], [10, 4, 5, 2, 1], [11, 4, 5, 2, 2], [12, 4, 5, 2, 2], [13, 5, 5, 2, 2], [14, 5, 5, 2, 3], [15, 5, 5, 2, 3], [16, 5, 5, 2, 3],
  [17, 6, 5, 2, 4], [18, 6, 5, 3, 4], [19, 6, 5, 3, 4], [20, 6, 5, 3, 4],
];

/** Доменные заклинания по книгам (PHB 2014 стр. 59–63): на 1, 3, 5, 7, 9 уровнях. */
const DOMAIN_SPELLS = {
  'knowledge-domain': ['command', 'identify', 'augury', 'suggestion', 'nondetection', 'speak-with-dead', 'arcane-eye', 'confusion', 'legend-lore', 'scrying'],
  'life-domain': ['bless', 'cure-wounds', 'lesser-restoration', 'spiritual-weapon', 'beacon-of-hope', 'revivify', 'death-ward', 'guardian-of-faith', 'mass-cure-wounds', 'raise-dead'],
  'light-domain': ['burning-hands', 'faerie-fire', 'flaming-sphere', 'scorching-ray', 'daylight', 'fireball', 'guardian-of-faith', 'wall-of-fire', 'flame-strike', 'scrying'],
  'nature-domain': ['animal-friendship', 'speak-with-animals', 'barkskin', 'spike-growth', 'plant-growth', 'wind-wall', 'dominate-beast', 'grasping-vine', 'insect-plague', 'tree-stride'],
  'tempest-domain': ['fog-cloud', 'thunderwave', 'gust-of-wind', 'shatter', 'call-lightning', 'sleet-storm', 'control-water', 'ice-storm', 'destructive-wave', 'insect-plague'],
  'trickery-domain': ['charm-person', 'disguise-self', 'mirror-image', 'pass-without-trace', 'blink', 'dispel-magic', 'dimension-door', 'polymorph', 'dominate-person', 'modify-memory'],
  'war-domain': ['divine-favor', 'shield-of-faith', 'magic-weapon', 'spiritual-weapon', 'crusaders-mantle', 'spirit-guardians', 'freedom-of-movement', 'stoneskin', 'flame-strike', 'hold-monster'],
  // DMG стр. 96, SCAG стр. 125, XGE стр. 18–20, TCE стр. 31–35
  'death-domain': ['false-life', 'ray-of-sickness', 'blindness-deafness', 'ray-of-enfeeblement', 'animate-dead', 'vampiric-touch', 'blight', 'death-ward', 'antilife-shell', 'cloudkill'],
  'arcana-domain': ['detect-magic', 'magic-missile', 'magic-weapon', 'nystuls-magic-aura', 'dispel-magic', 'magic-circle', 'arcane-eye', 'leomunds-secret-chest', 'planar-binding', 'teleportation-circle'],
  'forge-domain': ['identify', 'searing-smite', 'heat-metal', 'magic-weapon', 'elemental-weapon', 'protection-from-energy', 'fabricate', 'wall-of-fire', 'animate-objects', 'creation'],
  'grave-domain': ['bane', 'false-life', 'gentle-repose', 'ray-of-enfeeblement', 'revivify', 'vampiric-touch', 'blight', 'death-ward', 'antilife-shell', 'raise-dead'],
  'order-domain': ['command', 'heroism', 'hold-person', 'zone-of-truth', 'mass-healing-word', 'slow', 'compulsion', 'locate-creature', 'commune', 'dominate-person'],
  'peace-domain': ['heroism', 'sanctuary', 'aid', 'warding-bond', 'beacon-of-hope', 'sending', 'aura-of-purity', 'otilukes-resilient-sphere', 'greater-restoration', 'rarys-telepathic-bond'],
  'twilight-domain': ['faerie-fire', 'sleep', 'moonbeam', 'see-invisibility', 'aura-of-vitality', 'leomunds-tiny-hut', 'aura-of-life', 'greater-invisibility', 'circle-of-power', 'mislead'],
};
const DOMAINS = Object.keys(DOMAIN_SPELLS);
/** Домены с тяжёлыми доспехами. */
const HEAVY = ['life-domain', 'nature-domain', 'tempest-domain', 'war-domain', 'forge-domain', 'order-domain', 'twilight-domain'];

/** Лист жреца домена sub на уровне L (Мудрость 15 весь путь). @param {string} sub @param {number} L */
function at(sub, L) {
  /** @type {any} */
  let out = null;
  walk(sub, bundle, (lvl, hero, sh) => { if (lvl === L) out = { hero: structuredClone(hero), sh }; }, 'cleric');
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
/** Бросок из журнала по id. @param {any} r @param {string} id */
const rollOf = (r, id) => r.events.find((/** @type {any} */ e) => e.t === 'roll' && e.id === id);

test('в rules/2014 жрец и домены; подставной набор без ошибок', () => {
  const b = rules2014();
  assert.ok(b.classes.some((/** @type {any} */ c) => c.id === 'cleric'));
  assert.deepEqual(b.subclasses.filter((/** @type {any} */ s) => s.cls === 'cleric').map((/** @type {any} */ s) => s.id), DOMAINS);
  assert.deepEqual(checkRules(bundle), []);
});

test('таблица и владения жреца по книге', () => {
  const c = rules.classes.get('cleric');
  assert.equal(c.hd, 8);
  assert.deepEqual(c.saves, ['wis', 'cha']);
  assert.deepEqual(c.cols.cantrips, CLERIC_BOOK.map((r) => r[2]));
  assert.deepEqual(c.prof.armor, ['light', 'medium', 'shield']);
  assert.deepEqual(c.prof.weapons, ['simple']);
  assert.deepEqual(c.skills.from.slice().sort(), ['history', 'insight', 'medicine', 'persuasion', 'religion']);
  assert.equal(c.skills.n, 2);
  assert.deepEqual(c.multi.need, { score: { wis: 13 } });
  assert.equal(c.gold, '5d4 * 10');
  assert.equal(c.cast.kind, 'prepared');
  assert.equal(c.cast.ab, 'wis');
  assert.equal(c.cast.ritual, 'prepared');
  assert.equal(c.sub.at, 1);
});

for (const sub of DOMAINS) {
  test(`${sub}: 1→20 по таблице книги, герой без ошибок`, () => {
    walk(sub, bundle, (L, hero, sh) => {
      const [, pb, cantrips, channel, destroy] = CLERIC_BOOK[L - 1];
      assert.equal(sh.pb, pb, `бонус мастерства на ${L}`);
      assert.deepEqual(sh.slots.map((/** @type {any} */ s) => s.max), SLOTS_BOOK[L - 1], `ячейки на ${L}`);
      const sc = sh.spellcasting.find((/** @type {any} */ x) => x.cls === 'cleric');
      assert.equal(sc.cantrips.max, cantrips, `заговоры на ${L}`);
      // Мудрость 15 (+2) весь путь: подготовка = 2 + уровень
      assert.equal(sc.prep.max, 2 + L, `подготовка на ${L}`);
      assert.equal(sc.dc, 8 + pb + 2);
      assert.equal(sh.res['channel-divinity']?.max ?? 0, channel, `Божественный канал на ${L}`);
      assert.equal(sh.res['channel-divinity']?.on ?? 'short', 'short');
      assert.equal(sh.x.destroy_cr ?? 0, destroy, `Уничтожение нежити на ${L}`);
      // доменные заклинания: на 1, 3, 5, 7, 9 по два, всегда подготовлены
      const want = DOMAIN_SPELLS[/** @type {keyof typeof DOMAIN_SPELLS} */ (sub)].slice(0, 2 * Math.min(5, Math.ceil(L / 2)));
      const have = sh.spells.filter((/** @type {any} */ s) => s.how === 'prepared' && s.cls === 'cleric').map((/** @type {any} */ s) => s.id);
      for (const id of want) assert.ok(have.includes(id), `${id} подготовлено на ${L}`);
      assert.equal(sh.prof.armor.includes('heavy'), HEAVY.includes(sub), `тяжёлые доспехи на ${L}`);
      assert.deepEqual(checkHero(hero, rules), [], `ошибки героя на ${L}`);
    }, 'cleric');
  });
}

test('Божественный канал: тратится Изгнанием нежити, возвращается после короткого отдыха; Сл — Сл заклинаний', () => {
  const { hero } = at('life-domain', 6);
  const r = run(hero, [{ t: 'use', act: 'turn-undead' }, { t: 'use', act: 'preserve-life', opts: { self: false } }]);
  assert.equal(r.hero.state.res['channel-divinity'], 2);
  assert.equal(refused(r.hero, { t: 'use', act: 'turn-undead' }), 'no-res');
  const rested = run(r.hero, [{ t: 'rest.short' }]);
  assert.equal(rested.hero.state.res?.['channel-divinity'] ?? 0, 0);
});

test('Сохранение жизни: 5 × уровень жреца', () => {
  const { hero } = at('life-domain', 6);
  const r = run(hero, [{ t: 'use', act: 'preserve-life', opts: { self: false } }]);
  assert.ok(r.events.some((/** @type {any} */ e) => e.t === 'roll' && e.kind === 'heal' && e.total === 30));
});

test('Ученик жизни: «Лечение ран» лечит ещё на 2 + круг; Высшее исцеление — кости по максимуму; Благословенный целитель', () => {
  const { hero } = at('life-domain', 6);
  const h = structuredClone(hero);
  h.state.prep = { cleric: ['tst-1-1'] };
  // «Лечение ран» доменное: 1к8 + Мудрость 2; ячейкой 2 круга — 2к8 + 2 + (2 + 2)
  const r = run(h, [{ t: 'cast', spell: 'cure-wounds', slot: 2, opts: { self: true } }], [3, 5]);
  const heal = r.events.find((/** @type {any} */ e) => e.t === 'roll' && e.kind === 'heal');
  assert.equal(heal.total, 3 + 5 + 2 + 4);
  // на другого: Благословенный целитель (6 уровень) — себе 2 + 2
  const hurt = structuredClone(h);
  hurt.state.hp.cur = 10;
  const other = run(hurt, [{ t: 'cast', spell: 'cure-wounds', slot: 2, opts: { self: false } }], [3, 5]);
  assert.equal(other.hero.state.hp.cur, 14);
  assert.equal(other.out.healBack, 4);
  // 17 уровень: Высшее исцеление — 2к8 = 16
  const top = at('life-domain', 17).hero;
  const max = run(top, [{ t: 'cast', spell: 'cure-wounds', slot: 2, opts: { self: true } }]);
  assert.equal(max.events.find((/** @type {any} */ e) => e.t === 'roll' && e.kind === 'heal').total, 16 + 2 + 4);
});

test('Обуздание божественной силы («Котёл Таши»): ячейка до половины бонуса мастерства, за канал, раз в день на 2 уровне', () => {
  const { hero } = at('life-domain', 2);
  hero.state.slots = { used: { 1: 2 } };
  const r = run(hero, [{ t: 'use', act: 'harness-divine-power', opts: { slot: 1 } }]);
  assert.deepEqual(r.hero.state.slots.used, { 1: 1 });
  assert.equal(r.hero.state.res['channel-divinity'], 1);
  // 5 уровень: бонус 3 — до 2 круга
  const five = at('life-domain', 5).hero;
  five.state.slots = { used: { 3: 1 } };
  assert.equal(refused(five, { t: 'use', act: 'harness-divine-power', opts: { slot: 3 } }), 'none');
  five.state.slots = { used: { 2: 1, 3: 1 } };
  assert.equal(refused(five, { t: 'use', act: 'harness-divine-power', opts: { slot: 3 } }), 'bad');
  const ok = run(five, [{ t: 'use', act: 'harness-divine-power', opts: { slot: 2 } }]);
  assert.deepEqual(ok.hero.state.slots.used, { 3: 1 });
  // без «Котла Таши» умения нет
  const plain = structuredClone(hero);
  plain.house.opt.tce = false;
  assert.ok(!derive(plain, rules).acts.some((/** @type {any} */ a) => a.id === 'harness-divine-power'));
});

test('Божественный удар: 1к8 на 8 уровне, 2к8 с 14; Благословенные удары с «Котлом Таши» — на выбор', () => {
  const eight = at('life-domain', 8);
  assert.equal(eight.hero.build.lv[7].picks['life-strike-pick'], 'life-divine-strike');
  const r8 = run(eight.hero, [{ t: 'use', act: 'life-divine-strike' }], [4]);
  assert.ok(r8.events.some((/** @type {any} */ e) => e.t === 'roll' && e.kind === 'dmg' && e.dice.length === 1 && e.dice[0].d === 8));
  const r14 = run(at('life-domain', 14).hero, [{ t: 'use', act: 'life-divine-strike' }], [4, 5]);
  assert.ok(r14.events.some((/** @type {any} */ e) => e.t === 'roll' && e.kind === 'dmg' && e.dice.length === 2));
  // второй раз в тот же ход — нельзя
  assert.ok(refused(r8.hero, { t: 'use', act: 'life-divine-strike' }));
  // Благословенные удары вместо него
  const blessed = structuredClone(eight.hero);
  blessed.build.lv[7].picks['life-strike-pick'] = 'life-blessed-strikes';
  assert.deepEqual(checkHero(blessed, rules), []);
  const acts = derive(blessed, rules).acts.map((/** @type {any} */ a) => a.id);
  assert.ok(acts.includes('life-blessed-strikes') && !acts.includes('life-divine-strike'));
  blessed.house.opt.tce = false;
  assert.ok(checkHero(blessed, rules).some((e) => /tce/.test(e)), 'без «Котла Таши» — только Божественный удар');
});

test('Мощное колдовство: Мудрость к урону заговора жреца', () => {
  const { hero } = at('light-domain', 8);
  // учебный заговор tst-0-1 без урона; берём «Священное пламя» как заговор жреца
  const h = structuredClone(hero);
  h.build.lv[0].picks['cleric-cantrips'] = ['sacred-flame', 'tst-0-2', 'tst-0-3'];
  // с 5 уровня заговор бьёт 2к8
  const r = run(h, [{ t: 'cast', spell: 'sacred-flame' }], [5, 1]);
  const d = r.events.find((/** @type {any} */ e) => e.t === 'roll' && e.kind === 'dmg');
  assert.equal(d.total, 5 + 1 + 2);
  // на 7 уровне ещё нет
  const seven = structuredClone(at('light-domain', 7).hero);
  seven.build.lv[0].picks['cleric-cantrips'] = ['sacred-flame', 'tst-0-2', 'tst-0-3'];
  const r7 = run(seven, [{ t: 'cast', spell: 'sacred-flame' }], [5, 1]);
  assert.equal(r7.events.find((/** @type {any} */ e) => e.t === 'roll' && e.kind === 'dmg').total, 5 + 1);
});

test('Свет: «Свет» сверх заговоров; Защитная вспышка = Мудрость раз; Сияние рассвета 2к10 + уровень', () => {
  const { hero, sh } = at('light-domain', 6);
  assert.ok(sh.spells.some((/** @type {any} */ s) => s.id === 'light' && s.cls === 'cleric'));
  assert.equal(sh.spellcasting.find((/** @type {any} */ x) => x.cls === 'cleric').cantrips.max, 4, 'Свет не в счёт');
  assert.equal(sh.res['warding-flare'].max, 2);
  const r = run(hero, [{ t: 'use', act: 'improved-flare' }]);
  assert.equal(r.hero.state.res['warding-flare'], 1, 'Улучшенная вспышка тратит те же использования');
  const dawn = run(hero, [{ t: 'use', act: 'radiance-of-the-dawn' }], [3, 4]);
  assert.equal(dawn.events.find((/** @type {any} */ e) => e.t === 'roll' && e.kind === 'dmg').total, 3 + 4 + 6);
});

test('Знание: два языка, два навыка с двойным бонусом; Буря: Гнев бури 2к8', () => {
  const k = at('knowledge-domain', 1);
  const picks = k.hero.build.lv[0].picks;
  assert.equal(picks['knowledge-langs'].length, 2);
  assert.equal(picks['knowledge-skills'].length, 2);
  // Мудрость не при чём: Магия от Интеллекта 10 (+0), бонус 2 вдвое = 4
  assert.equal(k.sh.skills.arcana.v, 4);
  const t = at('tempest-domain', 1);
  assert.equal(t.sh.res['wrath-of-the-storm'].max, 2);
  const r = run(t.hero, [{ t: 'use', act: 'wrath-of-the-storm', opts: { type: 'elec' } }], [3, 6]);
  assert.ok(r.events.some((/** @type {any} */ e) => e.t === 'roll' && e.kind === 'dmg' && e.total === 9));
});

test('Война: Направленный удар +10 к уже брошенной атаке за канал', () => {
  const { hero } = at('war-domain', 2);
  const h = structuredClone(hero);
  h.bag.items = [{ uid: 'm1', id: 'mace', n: 1, eq: 'main' }];
  const a = run(h, [{ t: 'attack', with: 'mace' }], [7]);
  const atk = a.events.find((/** @type {any} */ e) => e.t === 'roll' && e.kind === 'attack');
  const r = run(a.hero, [{ t: 'use', act: 'guided-strike', opts: { roll: atk.id } }]);
  assert.equal(rollOf(r, atk.id).total, atk.total + 10);
  assert.equal(r.hero.state.res['channel-divinity'], 1);
});

test('Божественное вмешательство: с 10 уровня, к100, раз до продолжительного отдыха', () => {
  assert.ok(!at('war-domain', 9).sh.acts.some((/** @type {any} */ a) => a.id === 'divine-intervention'));
  const { hero } = at('war-domain', 10);
  const r = run(hero, [{ t: 'use', act: 'divine-intervention' }], [7]);
  assert.ok(r.events.some((/** @type {any} */ e) => e.t === 'roll' && e.dice.some((/** @type {any} */ d) => d.d === 100)));
  assert.equal(refused(r.hero, { t: 'use', act: 'divine-intervention' }), 'used');
});

test('Смерть: Касание смерти 5 + 2 × уровень; Жнец — заговор некромантии любого класса; некротика не смягчается', () => {
  const { hero, sh } = at('death-domain', 6);
  const r = run(hero, [{ t: 'use', act: 'touch-of-death' }]);
  assert.ok(r.events.some((/** @type {any} */ e) => e.t === 'roll' && e.kind === 'dmg' && e.total === 5 + 12));
  const cantrip = hero.build.lv[0].picks['reaper-cantrip'][0];
  assert.equal(rules.spells.get(cantrip).school, 'necromancy');
  // Неотвратимое разрушение: только урон заклинаний жреца и Касания смерти, а не весь некротический урон героя
  assert.deepEqual(rules.subclasses.get('death-domain').feats.find((/** @type {any} */ f) => f.id === 'inescapable-destruction').mods.map((/** @type {any} */ m) => [m.k, m.if]),
    [['ignore.res.necro', 'spell & cls:cleric'], ['ignore.res.necro', 'with:touch-of-death']]);
  assert.deepEqual(sh.defense.ignoreRes, []);
});

test('Магия: владение Магией, два заговора волшебника сверх счёта; Магическое мастерство — по заклинанию 6–9 круга', () => {
  const one = at('arcana-domain', 1);
  assert.ok(one.sh.skills.arcana.prof);
  assert.equal(one.hero.build.lv[0].picks['arcane-initiate-cantrips'].length, 2);
  assert.equal(one.sh.spellcasting.find((/** @type {any} */ x) => x.cls === 'cleric').cantrips.max, 3);
  const top = at('arcana-domain', 17);
  const picks = top.hero.build.lv[16].picks;
  for (const l of [6, 7, 8, 9]) {
    const id = picks[`arcane-mastery-${l}`][0];
    assert.equal(rules.spells.get(id).lvl, l);
    assert.ok(top.sh.spells.some((/** @type {any} */ s) => s.id === id && s.how === 'prepared'), `${id} всегда подготовлено`);
  }
});

test('Кузня: сопротивление огню и +1 КД в тяжёлом доспехе на 6; на 17 иммунитет к огню', () => {
  // учебный герой — тифлинг: огню он сопротивляется и так; Душа кузни видна в списке умений
  assert.ok(at('forge-domain', 6).sh.feats.some((/** @type {any} */ f) => (f.id ?? f) === 'soul-of-the-forge'));
  assert.deepEqual(at('forge-domain', 16).sh.defense.imm, []);
  assert.deepEqual(at('forge-domain', 17).sh.defense.imm, ['fire']);
  const h = structuredClone(at('forge-domain', 6).hero);
  h.bag.items = [{ uid: 'a1', id: 'chain-mail', n: 1, eq: 'armor' }];
  const plate = derive(h, rules);
  const h5 = structuredClone(at('forge-domain', 5).hero);
  h5.bag.items = [{ uid: 'a1', id: 'chain-mail', n: 1, eq: 'armor' }];
  assert.equal(plate.ac - derive(h5, rules).ac, 1, 'Душа кузни: +1 к КД в тяжёлом доспехе');
});

test('Упокоение: «Уход за умирающим» сверх заговоров; Глаза могилы = Мудрость раз', () => {
  const { sh } = at('grave-domain', 1);
  assert.ok(sh.spells.some((/** @type {any} */ s) => s.id === 'spare-the-dying'));
  assert.equal(sh.spellcasting.find((/** @type {any} */ x) => x.cls === 'cleric').cantrips.max, 3);
  assert.equal(sh.res['eyes-of-the-grave'].max, 2);
});

test('Мир: Ободряющая связь = бонус мастерства раз; Бальзам мира 2к6 + Мудрость', () => {
  const { hero, sh } = at('peace-domain', 5);
  assert.equal(sh.res['emboldening-bond'].max, 3);
  const r = run(hero, [{ t: 'use', act: 'balm-of-peace' }], [3, 4]);
  assert.ok(r.events.some((/** @type {any} */ e) => e.t === 'roll' && e.kind === 'heal' && e.total === 3 + 4 + 2));
});

test('Сумерки: тёмное зрение 300 футов; Сумеречное святилище 1к6 + уровень временных хитов', () => {
  const { hero, sh } = at('twilight-domain', 2);
  assert.equal(sh.senses?.darkvision ?? sh.sense?.darkvision, 300);
  const r = run(hero, [{ t: 'use', act: 'twilight-sanctuary' }, { t: 'use', act: 'twilight-sanctuary-hp', opts: { self: true } }], [4]);
  assert.ok(r.events.some((/** @type {any} */ e) => e.t === 'roll' && e.total === 4 + 2));
});
