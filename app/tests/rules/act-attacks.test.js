// Умения-атаки — настоящие атаки (тред «Сделать умения-атаки настоящими атаками», 2026-12-19). Продолжение attack-fits.test.js.
// По книге (PHB 2014, гл. 9 «Совершение атаки»): атака — бросок к20 против КД, «попал» решает мастер, на 20 — крит (кости урона
// вдвое), к попаданию — добавки (Скрытая атака, Ярость, кары). Раньше ~30 умений героя при нажатии сразу бросали урон: ни к20, ни
// крита, ни добавок. Теперь каждое умение героя с атакой — либо своя строка атаки листа (Психический клинок, когти Пути зверя,
// Звёздная стрела), либо «оплаченная атака» тем, что в руках (Ответный удар, Залп, Боевой священник), либо разобрано словами.
// Таблица ниже — поимённо, по книге; новое умение с атакой без записи в таблице проверку не пройдёт.

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { rules2014 } from '../../rules/2014/index.js';
import { makeRules } from '../../engine/format/check.js';
import { derive } from '../../engine/core/derive.js';
import { apply } from '../../engine/core/apply.js';
import { rowCtx, fitIf } from '../../engine/core/when.js';
import { walk } from './helpers.js';

const bundle = rules2014();
const rules = makeRules(bundle);

/**
 * Каждое умение героя с атакой (atk) или оплаченной атакой (grant): как оно бьёт по книге.
 * row — своя строка атаки листа: вид атаки и цена хода («действие» — одна из атак действия «Атака»); props — свойства оружия;
 * grant — атака тем, что в руках: какими атаками (only) и сколько (n; 'n' — по цели на атаку);
 * item — вещь или заклинание: бросок одним нажатием (своя прибавка hit), остаётся как было; text — играется словами, почему.
 * @type {Record<string, {row?: string, cost?: string, props?: string[], follows?: string, grant?: string, n?: number|string, adv?: boolean, dmg?: boolean, item?: true, bare?: true, text?: string}>}
 */
const BOOK = {
  // ——— свои строки атаки ———
  // Клинок души (TCE): в действии Атака клинок — простое рукопашное оружие, фехтовальное и метательное (60 футов), 1к6 психической;
  // потом бонусным действием второй клинок 1к4
  'psychic-blade': { row: 'melee-weapon', cost: 'action', props: ['finesse', 'thrown'] },
  'psychic-blade-bonus': { row: 'melee-weapon', cost: 'bonus', props: ['finesse', 'thrown'], follows: 'psychic-blade' },
  // Путь зверя (TCE): природное оружие — простое рукопашное, Сила; когти — ещё атака когтями в том же действии раз в ход
  bite: { row: 'melee-weapon', cost: 'action' }, claws: { row: 'melee-weapon', cost: 'action' }, tail: { row: 'melee-weapon', cost: 'action' },
  // Бушующий в бою (SCAG): в Ярости бонусным действием рукопашная атака шипами доспеха
  'armor-spikes': { row: 'melee-weapon', cost: 'bonus' },
  // Доспех магического движения (TCE): рукавицы — магическое рукопашное оружие с владением, метательное 20/60
  'propulsion-gauntlet': { row: 'melee-weapon', cost: 'action', props: ['thrown'] },
  // Отражение снарядов (PHB): пойманный снаряд — дальнобойная атака с владением, как оружием монаха, 20/60, той же реакцией за 1 ци
  'deflect-missiles-throw': { row: 'ranged-weapon', cost: 'free' },
  // Звёздный облик, Лучник (TCE): дальнобойная атака заклинанием бонусным действием
  'starry-archer-shot': { row: 'ranged-spell', cost: 'bonus' },
  // Глубинный (TCE): рукопашная атака заклинанием щупальцем — при создании и потом бонусным действием
  'tentacle-of-the-deeps': { row: 'melee-spell', cost: 'bonus' }, 'tentacle-strike': { row: 'melee-spell', cost: 'bonus' },
  // Артиллерист (TCE): силовая баллиста — дальнобойная атака заклинанием от пушки
  'cannon-force-ballista': { row: 'ranged-spell', cost: 'bonus' },
  // Клятва покорения (XGE), Повелитель ужаса: рукопашная атака заклинанием тенями бонусным действием
  'dread-lord-shadows': { row: 'melee-spell', cost: 'bonus' },
  // Солнечная душа (XGE): луч — одна из атак действия Атака; за 1 ци — два луча бонусным действием после луча
  'radiant-sun-bolt': { row: 'ranged-spell', cost: 'action' }, 'radiant-sun-bolt-bonus': { row: 'ranged-spell', cost: 'bonus', follows: 'radiant-sun-bolt' },
  // Бронник (TCE): громовые перчатки и метатель молний — оружие, можно как атаки действия Атака
  'thunder-gauntlets': { row: 'melee-weapon', cost: 'action' }, 'lightning-launcher': { row: 'ranged-weapon', cost: 'action' },
  // Ящеролюд (VGM): особая атака укусом бонусным действием; Кентавр (GGR): копыта бонусным действием после разбега
  // издания 2022 года: те же удары, другое число применений; Мстительный выпад равенита — любым оружием в руках, реакцией
  'hungry-jaws-2022': { row: 'melee-weapon', cost: 'bonus' }, 'charge-2022': { row: 'melee-weapon', cost: 'bonus' }, 'longtooth-fangs-2022': { row: 'melee-weapon', cost: 'bonus' },
  'vengeful-assault': { grant: 'weapon', n: 1 },
  'hungry-jaws': { row: 'melee-weapon', cost: 'bonus' }, charge: { row: 'melee-weapon', cost: 'bonus' },
  // Минотавр (GGR): рога бонусным действием после Рывка; Длиннозуб (ERLW): клыки бонусным действием, пока форма изменена
  'goring-rush': { row: 'melee-weapon', cost: 'bonus' }, 'longtooth-fangs': { row: 'melee-weapon', cost: 'bonus' },
  // Дампир (VRGR): клыки — простое рукопашное оружие, одна из атак действия Атака
  'vampiric-bite': { row: 'melee-weapon', cost: 'action' },
  // Мастер древкового оружия (PHB): бонусным действием удар другим концом, 1к4 дробящего
  'polearm-master-butt': { row: 'melee-weapon', cost: 'bonus' },
  // Проницательность каменного великана (BGG): бонусным действием бросок камня
  'stone-throw': { row: 'ranged-spell', cost: 'bonus' },

  // ——— оплаченные атаки тем, что в руках ———
  'martial-arts-strike': { grant: 'unarmed', n: 1 }, 'flurry-of-blows': { grant: 'unarmed', n: 2 },
  // Атака, наделённая ци (TCE): безоружный удар или оружие монаха бонусным действием
  'ki-fueled-attack': { grant: 'monk', n: 1 },
  'war-magic': { grant: 'weapon', n: 1 }, 'battle-magic': { grant: 'weapon', n: 1 }, 'telekinetic-master-attack': { grant: 'weapon', n: 1 },
  // Кавалерист (XGE), Удар по метке: рукопашная атака оружием с преимуществом, + половина уровня воина к урону
  'unwavering-strike': { grant: 'melee-weapon', n: 1, adv: true, dmg: true },
  // Рыцарь эха (EGW): в действии Атака ещё одна рукопашная атака с места эха
  'unleash-incarnation': { grant: 'melee', n: 1 },
  // Тигр (SCAG): после прыжка на 20 футов бонусным действием ещё рукопашная атака оружием; Самурай (XGE): вместо преимущества ещё атака по той же цели
  'tiger-pounce': { grant: 'melee-weapon', n: 1 }, 'rapid-strike': { grant: 'weapon', n: 1 },
  // Ускорение (PHB): дополнительное действие «Атака» — «только одна атака оружием»
  'haste-strike': { grant: 'weapon', n: 1 },
  // Кавалерист (XGE), 18 уровень: провоцированная атака в чужой ход особой реакцией; Странник горизонта (XGE): третья атака по третьему существу
  'vigilant-defender': { grant: 'melee', n: 1 }, 'distant-strike': { grant: 'weapon', n: 1 },
  // Пьяный мастер (XGE): в Шквале ещё до трёх безоружных ударов; Астральное тело (TCE): третий удар астральными руками
  'intoxicated-frenzy': { grant: 'unarmed', n: 3 }, 'astral-barrage': { grant: 'unarmed', n: 1 },
  // Домен войны (PHB): одна атака оружием бонусным действием
  'war-priest': { grant: 'weapon', n: 1 },
  // Душа мщения (PHB): рукопашная атака оружием по цели Клятвы вражды
  'soul-of-vengeance': { grant: 'melee-weapon', n: 1 },
  'glorious-defense': { grant: 'weapon', n: 1 }, 'horde-breaker': { grant: 'weapon', n: 1 }, 'giant-killer': { grant: 'weapon', n: 1 }, 'dread-ambusher': { grant: 'weapon', n: 1, dmg: true }, 'sudden-strike': { grant: 'weapon', n: 1 }, 'slayers-counter': { grant: 'weapon', n: 1 },
  // Охотник (PHB): Залп — дальнобойная атака по каждой цели в 10 футах от точки; Вихревая атака — рукопашная по каждому в 5 футах
  volley: { grant: 'ranged-weapon', n: 'n' }, 'whirlwind-attack': { grant: 'melee', n: 'n' },
  'frenzy-attack': { grant: 'melee-weapon', n: 1 }, retaliation: { grant: 'melee-weapon', n: 1 },
  // Путь тени (PHB), Оппортунист: рукопашная атака реакцией
  opportunist: { grant: 'melee', n: 1 },
  'charger-strike': { grant: 'melee-weapon', n: 1 }, 'charger-rush': { grant: 'melee-weapon', n: 1, dmg: true }, 'crossbow-expert-shot': { grant: 'with:hand-crossbow', n: 1 }, 'orcish-fury-strike': { grant: 'weapon', n: 1 }, 'sentinel-strike': { grant: 'melee-weapon', n: 1 },
  'great-weapon-master-cleave': { grant: 'melee-weapon', n: 1 }, 'mage-slayer-strike': { grant: 'melee-weapon', n: 1 },
  // Приёмы (PHB, TCE): Ответный удар и Встречный удар — рукопашная атака оружием, Быстрый бросок — метательным; кость к урону, если попал
  'man-riposte': { grant: 'melee-weapon', n: 1, dmg: true }, 'man-brace': { grant: 'melee-weapon', n: 1, dmg: true },
  'man-quick-toss': { grant: 'thrown', n: 1, dmg: true },

  // Эхо воина (EGW): провоцированная атака от эха; Страж (TCE): удар той же реакцией, что притянула
  'echo-opportunity': { grant: 'melee', n: 1 }, 'perfected-guardian-pull': { grant: 'melee-weapon', n: 1 },
  // вещи, которые отвечают ударом (DMG, EGW, TCE, MOT, CoA): реакция платит за атаку этой вещью
  ...Object.fromEntries(['answerer', 'back-talker', 'concluder', 'last-quip', 'rebutter', 'replier', 'retorter', 'scather', 'squelcher'].map((s) => [`sword-of-answering-${s}-a1`, { grant: `with:sword-of-answering-${s}`, n: 1, adv: true }])),
  'ruins-wake-dormant-a1': { grant: 'with:ruins-wake-dormant', n: 1, adv: true }, 'ruins-wake-awakened-r1': { grant: 'with:ruins-wake-awakened', n: 1, adv: true }, 'ruins-wake-exalted-r1': { grant: 'with:ruins-wake-exalted', n: 1, adv: true },
  'demonbone-polearm-r1': { grant: 'with:demonbone-polearm', n: 1 }, 'khrusor-spear-of-heliod-r1': { grant: 'with:khrusor-spear-of-heliod', n: 1 },
  'dancing-sword-l1': { grant: 'with:dancing-sword', n: 1 }, 'scimitar-of-speed-k1': { grant: 'with:scimitar-of-speed', n: 1 },
  'blood-fury-tattoo-p2': { grant: 'melee', n: 1, adv: true },

  // Коллегия духов (TCE): рассказ о дуэлянте — рукопашная атака заклинанием, рассказывают действием
  'tale-2': { row: 'melee-spell', cost: 'action' },
  // ——— вещи и заклинания: бросок одним нажатием со своей прибавкой ———
  'alchemists-fire-use': { item: true }, 'acid-vial-use': { item: true }, 'oil-flask-use': { item: true }, 'holy-water-use': { item: true },
  'alchemists-doom-use': { item: true }, 'boomerang-shield-l1': { item: true }, 'bracer-of-flying-daggers-b1': { item: true },
  'deck-of-wild-cards-b1': { item: true }, 'iron-bands-of-bilarro-b1': { item: true }, 'ring-of-the-ram-p1': { item: true },
  // заклинания, которые держатся: удар или луч своим действием с прибавкой атаки заклинанием; Теневой клинок — оружие (фехтовальное, лёгкое, метательное)
  ...Object.fromEntries(['flame-blade-hit', 'produce-flame-throw', 'vampiric-touch-more', 'crown-of-stars-shot', 'storm-sphere-bolt', 'wall-of-light-ray', 'wrath-of-nature-rock',
    'blade-of-disaster-more', 'plane-shift-banish'].map((id) => [id, { item: true }])),
  'shadow-blade-hit': { row: 'melee-weapon', cost: 'action', props: ['finesse', 'light', 'thrown'] },
  // Руководство мастера: клешни аппарата, рука бога-лича, брошенный молот, оружие козла, кнут-пёрышко, посох гадюки
  ...Object.fromEntries(['apparatus-of-kwalish-k1', 'apparatus-of-kwalish-k2', 'eye-of-vecna-k4', 'hammer-of-thunderbolts-p1', 'ivory-goat-lance', 'ivory-goat-sword',
    'quaals-feather-token-whip-hit', 'staff-of-the-adder-bite'].map((id) => [id, { item: true }])),
  // остальные книги (сверка 2б): протез-снаряд, шарф-молот, укус вампира, меч из ключа, рикошет пращи, зубы плаща; карта шулера и лазер со своей прибавкой
  'arcane-propulsion-arm-k1': { row: 'melee-weapon', cost: 'action', props: ['thrown'] }, 'platinum-scarf-hammer': { row: 'melee-weapon', cost: 'action', props: ['light', 'thrown'] },
  'teeth-of-dahlver-nar-t11': { row: 'melee-weapon', cost: 'action', props: ['finesse'] }, 'warriors-passkey-sword': { row: 'melee-weapon', cost: 'action', props: ['versatile'] },
  'two-birds-sling-k1': { grant: 'with:two-birds-sling', n: 1 }, 'verminshroud-exalted-k1': { grant: 'unarmed', n: 1 },
  'card-sharps-deck-k1': { item: true }, 'powered-armor-k3': { item: true },
  // обычное снаряжение (сверка 2в): второй клинок и праща хупака тем, что в руках; когти вживлены, ими владеют; факел и бочонок без мастерства
  'double-bladed-scimitar-v1': { row: 'melee-weapon', cost: 'bonus' }, 'hoopak-v1': { row: 'ranged-weapon', cost: 'action' },
  ...Object.fromEntries(['small', 'medium', 'large', 'huge'].map((s) => [`flensing-claws-${s}-v1`, { row: 'melee-weapon', cost: 'action' }])),
  'torch-v1': { item: true }, 'keg-of-alchemists-fire-v1': { item: true },
  // вещи приключений (сверка 2в): брошенный топор, удар бонусным действием тем же трезубцем, когти; остальное со своей прибавкой
  'canian-fork-v1': { grant: 'with:canian-fork', n: 1 }, 'claws-of-the-umber-hulk-v1': { row: 'melee-weapon', cost: 'action' },
  ...Object.fromEntries(['azuredge-p1', 'dodecahedron-of-doom-grasp', 'dodecahedron-of-doom-ray', 'wand-of-winter-v1', 'wyrmskull-throne-bite', 'wyrmskull-throne-claw'].map((id) => [id, { item: true }])),
  'tentacle-rod-b1': { item: true }, 'wand-of-viscid-globs-p1': { item: true }, 'magic-stone-throw': { item: true },
  // шаг 4б: изгнание касанием вместо самого заклинания и два выстрела Быстрого колчана бонусным действием
  'dispel-evil-and-good-banish': { row: 'melee-spell', cost: 'action', bare: true }, 'swift-quiver-shots': { grant: 'ranged-weapon', n: 2 },
};

test('каждое умение героя с атакой разобрано по книге (таблица полная)', () => {
  const have = [...rules.acts].filter(([, v]) => v.owner?.kind !== 'creature' && (v.a.atk || v.a.grant)).map(([id]) => id).sort();
  assert.deepEqual(have, Object.keys(BOOK).sort(), 'новое умение с атакой: впишите его в BOOK по книге');
});

test('данные совпали с таблицей: вид атаки, цена хода, свойства, оплаченные атаки', () => {
  for (const [id, want] of Object.entries(BOOK)) {
    const a = rules.acts.get(id)?.a;
    if (want.row) {
      assert.equal(a.atk, want.row, `${id}: вид атаки`);
      assert.equal(a.cost, want.cost, `${id}: цена хода`);
      if (want.bare) assert.ok(!a.dmg && a.save, `${id}: урона нет, после попадания спасбросок`); else assert.ok(a.dmg?.length, `${id}: урон после попадания`);
      assert.equal(a.grant, undefined, id);
      assert.deepEqual(a.props || [], want.props || [], `${id}: свойства`);
      assert.equal(a.follows, want.follows, `${id}: после чего`);
    }
    if (want.grant) {
      assert.equal(a.atk, undefined, `${id}: своей строки атаки нет — бьют тем, что в руках`);
      assert.equal(a.grant.only, want.grant, `${id}: какими атаками`);
      assert.equal(a.grant.n, want.n, `${id}: сколько`);
      assert.equal(!!a.grant.adv, !!want.adv, `${id}: преимущество`);
      assert.equal(!!a.grant.dmg, !!want.dmg, `${id}: прибавка к урону при попадании`);
      // урон сразу при нажатии не бросается: он у атаки
      assert.equal(a.dmg, undefined, `${id}: урон умением не бросается`);
    }
    if (want.text) assert.equal(a.cost, 'auto', id);
    if (want.item) assert.ok(a.hit !== undefined, `${id}: своя прибавка к попаданию`);
  }
});

// ——— сценарии на героях ———

/** @param {string} sub @param {string} cls @param {number} L @param {Record<string, any>} [prefer] */
function heroAt(sub, cls, L, prefer = {}) {
  /** @type {any} */
  let out = null;
  walk(sub, bundle, (/** @type {number} */ l, /** @type {any} */ h) => { if (l === L) out = structuredClone(h); }, cls, prefer);
  return out;
}
/** Команды по очереди без отказа; кубик — по списку. @param {any} h @param {any[]} cmds @param {number[]} [vals] */
function run(h, cmds, vals = []) {
  let i = 0;
  const src = () => (vals[i++] ?? 10) - 1;
  /** @type {any} */
  let r = { hero: h };
  for (const cmd of cmds) {
    r = apply(r.hero, cmd, rules, { src });
    assert.equal(r.no, undefined, `${cmd.t} ${cmd.act ?? cmd.with ?? ''}: отказ «${r.no?.n}»`);
  }
  return r;
}
/** @param {any} h @param {any} cmd */
const no = (h, cmd) => apply(h, cmd, rules, { src: () => 9 }).no;
const FIGHT = [{ t: 'fight.start' }, { t: 'turn.start' }];
/** Броски урона этой команды. @param {any} r */
const dmgOf = (r) => r.events.filter((/** @type {any} */ e) => e.t === 'roll' && e.kind === 'dmg');

test('Психический клинок: строка атаки с Ловкостью и бонусом мастерства, Скрытая атака к нему подходит, крит удваивает', () => {
  const h = heroAt('soulknife', 'rogue', 3);
  const sh = derive(h, rules);
  const row = sh.attacks.find((/** @type {any} */ a) => a.with === 'psychic-blade');
  assert.ok(row, 'клинок — среди атак');
  assert.equal(row.kind, 'act');
  assert.equal(row.ab, 'dex', 'фехтовальное: Ловкость больше Силы');
  assert.equal(row.hit, sh.mod.dex + sh.pb);
  assert.equal(row.dmg, `1d6 + ${sh.mod.dex}`);
  assert.deepEqual(row.throw.rng, [60, 60], 'метательное: 60 футов без дальней дистанции');
  // Скрытая атака — фехтовальным или дальнобойным оружием: клинок подходит (раньше не предлагалась)
  const sneak = rules.acts.get('sneak-attack')?.a.if.split('&').map((/** @type {string} */ s) => s.trim()).filter((/** @type {string} */ s) => /^!?(atk|weapon):/.test(s)).join(' & ');
  assert.equal(fitIf(sneak, rowCtx(row)).ok, true);
  // кнопкой «Использовать» не бросается: это атака
  assert.equal(no(h, { t: 'use', act: 'psychic-blade' })?.code, 'as-attack');
  // атака: к20, потом урон; крит — две кости клинка
  const r = run(h, [...FIGHT, { t: 'attack', with: 'psychic-blade' }], [15]);
  assert.ok(r.out.attack.total > 0);
  assert.equal(r.hero.state.turn.used.action, 1, 'одна из атак действия «Атака»');
  const crit = run(r.hero, [{ t: 'attack', with: 'psychic-blade', mode: 'crit', add: [{ act: 'sneak-attack' }] }], [3, 3, 3, 3, 3, 3]);
  assert.deepEqual(dmgOf(crit)[0].dice.length, 2, 'клинок на крите: 2к6');
  assert.ok(crit.out.adds.some((/** @type {any} */ x) => x.act === 'sneak-attack'), 'Скрытая атака прибавилась');
});

test('второй психический клинок — бонусным действием и только после первого', () => {
  const h = run(heroAt('soulknife', 'rogue', 3), FIGHT).hero;
  assert.equal(no(h, { t: 'attack', with: 'psychic-blade-bonus' })?.code, 'follows');
  const r = run(h, [{ t: 'attack', with: 'psychic-blade' }, { t: 'attack', with: 'psychic-blade-bonus' }]);
  assert.equal(r.hero.state.turn.used.bonus, 1);
  const d = run(r.hero, [{ t: 'attack', with: 'psychic-blade-bonus', mode: 'dmg' }], [2]);
  assert.equal(dmgOf(d)[0].dice[0].d, 4, 'второй клинок 1к4');
});

test('Путь зверя: когти с уроном Ярости, ещё атака когтями в том же действии, лечение укуса — только укусом', () => {
  const h0 = run(heroAt('beast', 'barbarian', 3), [...FIGHT, { t: 'use', act: 'rage' }, { t: 'use', act: 'beast-claws' }]).hero;
  const sh = derive(h0, rules);
  const row = sh.attacks.find((/** @type {any} */ a) => a.with === 'claws');
  assert.ok(row, 'когти — среди атак, пока облик идёт');
  assert.equal(row.ab, 'str');
  assert.equal(row.hit, sh.mod.str + sh.pb);
  assert.equal(row.dmg, `1d6 + ${sh.mod.str + 2}`, 'Ярость +2 к урону когтями');
  const r1 = run(h0, [{ t: 'attack', with: 'claws' }]);
  assert.equal(r1.hero.state.turn.used.atk, 1, 'когти: ещё одна атака когтями в том же действии');
  const r2 = run(r1.hero, [{ t: 'attack', with: 'claws' }]);
  assert.equal(r2.hero.state.turn.used.atk, 0);
  assert.equal(no(r2.hero, { t: 'attack', with: 'claws' })?.code, 'no-action', 'раз в ход, третьей атаки нет');
  const heal = rules.acts.get('bite-heal')?.a.if.split('&').map((/** @type {string} */ s) => s.trim()).filter((/** @type {string} */ s) => s.startsWith('with:')).join(' & ');
  assert.equal(fitIf(heal, rowCtx(row)).ok, false, 'Укус лечит — не к когтям');
  assert.equal(fitIf(heal, rowCtx({ ...row, with: 'bite' })).ok, true);
});

test('Звёздный облик, Лучник: атака заклинанием друида; первый выстрел — в том же бонусном действии', () => {
  const h0 = run(heroAt('circle-of-stars', 'druid', 2), [...FIGHT, { t: 'use', act: 'starry-form-archer' }]).hero;
  const sh = derive(h0, rules);
  const row = sh.attacks.find((/** @type {any} */ a) => a.with === 'starry-archer-shot');
  assert.ok(row);
  assert.equal(row.spell, true);
  assert.equal(row.hit, sh.spellcasting.find((/** @type {any} */ c) => c.cls === 'druid').atk, 'бонус атаки заклинанием друида');
  assert.equal(row.dmg, `1d8 + ${sh.mod.wis}`);
  assert.deepEqual([...(rowCtx(row).atk || [])].sort(), ['ranged', 'spell']);
  const r = run(h0, [{ t: 'attack', with: 'starry-archer-shot' }]);
  assert.equal(r.out.again, true, 'первый выстрел — тем же бонусным действием');
  assert.equal(no(r.hero, { t: 'attack', with: 'starry-archer-shot' })?.code, 'no-bonus', 'второй выстрел — уже в следующий ход');
  const crit = run(r.hero, [{ t: 'attack', with: 'starry-archer-shot', mode: 'crit' }], [4, 4]);
  assert.equal(dmgOf(crit)[0].dice.length, 2, 'крит: 2к8');
});

test('Ответный удар: реакция и кость платятся сразу, атака — тем, что в руках; кость к урону только при попадании', () => {
  const h = heroAt('battle-master', 'fighter', 3, { maneuvers: ['riposte', 'parry', 'precision-attack'] });
  h.bag.items = [{ uid: 'ls', id: 'longsword', n: 1, eq: 'main' }];
  // ход врага: он промахнулся по герою
  const w = run(h, [{ t: 'fight.start' }, { t: 'turn.start' }, { t: 'turn.end' }]).hero;
  const u = run(w, [{ t: 'use', act: 'man-riposte' }]);
  assert.equal(u.out.grant.only, 'melee-weapon');
  assert.equal(u.hero.state.turn.used.reaction, 1);
  assert.equal(dmgOf(u).length, 0, 'урон при нажатии не бросается');
  const a = run(u.hero, [{ t: 'attack', with: 'ls' }]);
  assert.equal(a.out.granted, 'man-riposte');
  const hit = run(a.hero, [{ t: 'attack', with: 'ls', mode: 'dmg' }], [5, 6]);
  assert.ok(hit.out.adds.some((/** @type {any} */ x) => x.act === 'man-riposte'), 'кость превосходства к урону');
  assert.equal(dmgOf(hit)[1].dice[0].d, 8, 'кость превосходства к8');
  // мимо — кость потрачена, к урону ничего
  const a2 = run(u.hero, [{ t: 'attack', with: 'ls' }, { t: 'attack', with: 'ls', mode: 'miss' }]);
  assert.equal(dmgOf(a2).length, 0);
});

test('Залп: сколько целей — столько оплаченных дальнобойных атак', () => {
  const h = heroAt('hunter', 'ranger', 11, { 'hunter-multiattack': 'volley' });
  assert.ok(derive(h, rules).acts.some((/** @type {any} */ a) => a.id === 'volley'));
  h.bag.items = [{ uid: 'lb', id: 'longbow', n: 1, eq: 'both' }];
  const f = run(h, FIGHT).hero;
  assert.equal(no(f, { t: 'use', act: 'volley' })?.code, 'need');
  const r = run(f, [{ t: 'use', act: 'volley', opts: { n: 3 } }]);
  assert.equal(r.hero.state.turn.used.grant.n, 3);
});

test('Укус вампира: обычная атака действия «Атака» Телосложением, с преимуществом при хитах не больше половины', () => {
  const row = { kind: 'act', with: 'vampiric-bite', range: 'melee', ab: 'con', props: [], t: 'pierce' };
  assert.deepEqual([...(rowCtx(row).atk || [])].sort(), ['melee', 'weapon']);
  const m = bundle.races.flatMap((/** @type {any} */ r) => [r, ...(r.subs || [])]).flatMap((/** @type {any} */ r) => r.feats || []).find((/** @type {any} */ f) => f.id === 'vampiric-bite').mods[0];
  assert.equal(m.k, 'adv.attack');
  assert.match(m.if, /with:vampiric-bite/);
});
