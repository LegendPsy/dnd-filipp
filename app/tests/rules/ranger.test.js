// Следопыт как данные (этап F): rules/2014/classes/ranger/ — класс, Избранный враг и Исследователь природы (или их замены
// из «Котла Таши»), известные заклинания, архетипы. Цифры сверяются с таблицей книги, переписанной руками ниже (RANGER_BOOK),
// а не с формулами данных.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { checkRules, makeRules } from '../../engine/format/check.js';
import { checkHero } from '../../engine/format/hero.js';
import { apply } from '../../engine/core/apply.js';
import { rules2014 } from '../../rules/2014/index.js';
import { RANGER_STYLES } from '../../rules/2014/options/fighting-styles.js';
import { standInBundle, walk } from './helpers.js';

const bundle = standInBundle();
const rules = makeRules(bundle);

/**
 * Таблица «Следопыт» из книги по уровням 1–20 (PHB 2014 стр. 90; английский оригинал, зеркало 5etools, редакция classic):
 * бонус мастерства, известные заклинания, ячейки 1–5 кругов. Заговоров у следопыта нет.
 */
const RANGER_BOOK = [
  // ур, бм, известных, ячейки
  [1, 2, 0, []], [2, 2, 2, [2]], [3, 2, 3, [3]], [4, 2, 3, [3]], [5, 3, 4, [4, 2]], [6, 3, 4, [4, 2]], [7, 3, 5, [4, 3]], [8, 3, 5, [4, 3]],
  [9, 4, 6, [4, 3, 2]], [10, 4, 6, [4, 3, 2]], [11, 4, 7, [4, 3, 3]], [12, 4, 7, [4, 3, 3]], [13, 5, 8, [4, 3, 3, 1]], [14, 5, 8, [4, 3, 3, 1]],
  [15, 5, 9, [4, 3, 3, 2]], [16, 5, 9, [4, 3, 3, 2]], [17, 6, 10, [4, 3, 3, 3, 1]], [18, 6, 10, [4, 3, 3, 3, 1]], [19, 6, 11, [4, 3, 3, 3, 2]], [20, 6, 11, [4, 3, 3, 3, 2]],
];

/** Архетипы по книгам и их заклинания на 3, 5, 9, 13, 17 уровнях (у кого есть; PHB стр. 93, XGE стр. 41–43, TCE стр. 58–63). */
const ARCHETYPE_SPELLS = {
  hunter: [],
  'beast-master': [],
  'gloom-stalker': ['disguise-self', 'rope-trick', 'fear', 'greater-invisibility', 'seeming'],
  'horizon-walker': ['protection-from-evil-and-good', 'misty-step', 'haste', 'banishment', 'teleportation-circle'],
  'monster-slayer': ['protection-from-evil-and-good', 'zone-of-truth', 'magic-circle', 'banishment', 'hold-monster'],
  'fey-wanderer': ['charm-person', 'misty-step', 'dispel-magic', 'dimension-door', 'mislead'],
  swarmkeeper: ['faerie-fire', 'web', 'gaseous-form', 'arcane-eye', 'insect-plague'],
  drakewarden: [],
};
const ARCHETYPES = Object.keys(ARCHETYPE_SPELLS);
const SPELL_AT = [3, 5, 9, 13, 17];

/** Ответы «Котла Таши» вместо умений книги игрока. */
const TCE = {
  'ranger-favored-enemy-pick': 'favored-foe', 'ranger-explorer-pick': 'deft-explorer', 'ranger-awareness-pick': 'primal-awareness',
  'ranger-hide-pick': 'natures-veil', 'beast-master-companion-pick': 'primal-companion',
};

/** Лист следопыта архетипа sub на уровне L. @param {string} sub @param {number} L @param {Record<string, any>} [prefer] */
function at(sub, L, prefer = {}) {
  /** @type {any} */
  let out = null;
  walk(sub, bundle, (lvl, hero, sh) => { if (lvl === L) out = { hero: structuredClone(hero), sh }; }, 'ranger', prefer);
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
/** Броски урона из событий. @param {any} r */
const dmgRolls = (r) => r.events.filter((/** @type {any} */ e) => e.t === 'roll' && e.kind === 'dmg');

test('в rules/2014 следопыт и архетипы; подставной набор без ошибок', () => {
  const b = rules2014();
  assert.ok(b.classes.some((/** @type {any} */ c) => c.id === 'ranger'));
  assert.deepEqual(b.subclasses.filter((/** @type {any} */ s) => s.cls === 'ranger').map((/** @type {any} */ s) => s.id), ARCHETYPES);
  assert.deepEqual(checkRules(bundle), []);
});

test('таблица и владения следопыта по книге', () => {
  const c = rules.classes.get('ranger');
  assert.equal(c.hd, 10);
  assert.deepEqual(c.saves, ['str', 'dex']);
  assert.deepEqual(c.prof.armor, ['light', 'medium', 'shield']);
  assert.deepEqual(c.prof.weapons, ['simple', 'martial']);
  assert.deepEqual(c.skills.from.slice().sort(), ['animals', 'athletics', 'insight', 'investigation', 'nature', 'perception', 'stealth', 'survival']);
  assert.equal(c.skills.n, 3);
  assert.deepEqual(c.multi.need, { score: { dex: 13, wis: 13 } });
  assert.deepEqual(c.multi.prof, { armor: ['light', 'medium', 'shield'], weapons: ['simple', 'martial'] });
  assert.equal(c.multi.skills, 1);
  assert.equal(c.gold, '5d4 * 10');
  assert.equal(c.cast.kind, 'known');
  assert.equal(c.cast.ab, 'wis');
  assert.equal(c.cast.slots, 'half');
  assert.equal(c.cast.ritual, false);
  assert.equal(c.cast.from, 2);
  assert.deepEqual(c.cols.known, RANGER_BOOK.map((r) => r[2]));
  assert.equal(c.sub.at, 3);
  // стили следопыта: Стрельба, Оборона, Дуэлянт, Сражение двумя оружиями (PHB) и Слепой бой, Друидический воин, Метательное оружие (TCE)
  assert.deepEqual(RANGER_STYLES.slice().sort(), ['archery', 'blind-fighting', 'defense', 'druidic-warrior', 'dueling', 'thrown-weapon-fighting', 'two-weapon-fighting']);
});

for (const sub of ARCHETYPES) {
  for (const [kind, prefer] of /** @type {const} */ ([['книга игрока', {}], ['Котёл Таши', TCE]])) {
    test(`${sub} (${kind}): 1→20 по таблице книги, герой без ошибок`, () => {
      walk(sub, bundle, (L, hero, sh) => {
        const [, pb, known, slots] = RANGER_BOOK[L - 1];
        assert.equal(sh.pb, pb, `бонус мастерства на ${L}`);
        assert.deepEqual(sh.slots.map((/** @type {any} */ s) => s.max), slots, `ячейки на ${L}`);
        const sc = sh.spellcasting.find((/** @type {any} */ x) => x.cls === 'ranger');
        if (L >= 2) {
          assert.equal(sc.known.max, known, `известных на ${L}`);
          assert.equal(sc.known.have, known, `выбрано на ${L}`);
          assert.equal(sc.dc, 8 + Number(pb) + sh.mod.wis);
        } else assert.ok(!sc?.known?.max, 'на 1 уровне следопыт заклинаний не знает');
        assert.equal(sh.attacksPerAction, L >= 5 ? 2 : 1, `атаки на ${L}`);
        const acts = sh.acts.map((/** @type {any} */ a) => a.id);
        const feats = sh.feats.map((/** @type {any} */ f) => f.id ?? f);
        if (prefer === TCE) {
          // Отмеченный враг: бонус мастерства раз; Искусный исследователь: Странник с 6, Неутомимый с 10
          assert.equal(sh.res['favored-foe'].max, pb, `Отмеченный враг на ${L}`);
          assert.equal(sh.speed.walk, 30 + (L >= 6 ? 5 : 0), `скорость на ${L}`);
          assert.equal(sh.speed.climb ?? 0, L >= 6 ? 35 : 0, `лазание на ${L}`);
          assert.equal(sh.speed.swim ?? 0, L >= 6 ? 35 : 0, `плавание на ${L}`);
          assert.equal(sh.res.tireless?.max ?? 0, L >= 10 ? pb : 0, `Неутомимый на ${L}`);
          assert.equal(sh.res['natures-veil']?.max ?? 0, L >= 10 ? pb : 0, `Покров природы на ${L}`);
          assert.ok(!feats.includes('favored-enemy') && !feats.includes('natural-explorer'));
          // Первобытная осведомлённость: заклинания на 3, 5, 9, 13, 17, известны сверх числа и раз без ячейки
          const primal = ['speak-with-animals', 'beast-sense', 'speak-with-plants', 'locate-creature', 'commune-with-nature'].slice(0, SPELL_AT.filter((x) => x <= L).length);
          for (const id of primal) assert.ok(sh.spells.some((/** @type {any} */ s) => s.id === id && s.how === 'known'), `${id} на ${L}`);
          for (const id of primal) assert.equal(sh.res[id]?.max, 1, `${id} без ячейки на ${L}`);
        } else {
          // Избранный враг: виды на 1, 6, 14; местность на 1, 6, 10
          const enemies = feats.filter((/** @type {string} */ f) => f.startsWith('favored-enemy-')).length;
          const terrains = feats.filter((/** @type {string} */ f) => f.startsWith('favored-terrain-')).length;
          assert.equal(enemies, 1 + (L >= 6 ? 1 : 0) + (L >= 14 ? 1 : 0), `избранных врагов на ${L}`);
          assert.equal(terrains, 1 + (L >= 6 ? 1 : 0) + (L >= 10 ? 1 : 0), `избранных местностей на ${L}`);
          assert.equal(sh.speed.walk, 30);
          assert.equal(acts.includes('primeval-awareness'), L >= 3, `Первородная осведомлённость на ${L}`);
          assert.equal(acts.includes('hide-in-plain-sight'), L >= 10, `Маскировка на ${L}`);
        }
        assert.equal(acts.includes('vanish'), L >= 14, `Исчезновение на ${L}`);
        assert.equal(sh.senses.invisible ?? 0, L >= 18 ? 30 : 0, `Дикое чутьё на ${L}`);
        assert.equal(acts.includes('foe-slayer'), L >= 20, `Убийца врагов на ${L}`);
        // заклинания архетипа: известны сверх числа
        const want = ARCHETYPE_SPELLS[/** @type {keyof typeof ARCHETYPE_SPELLS} */ (sub)].slice(0, SPELL_AT.filter((x) => x <= L).length);
        for (const id of want) assert.ok(sh.spells.some((/** @type {any} */ s) => s.id === id && s.cls === 'ranger'), `заклинание архетипа ${id} на ${L}`);
        assert.deepEqual(checkHero(hero, rules), [], `ошибки героя на ${L}`);
      }, 'ranger', prefer);
    });
  }
}

test('без «Котла Таши» его варианты не взять', () => {
  const hero = at('hunter', 3).hero;
  hero.house = { opt: { feats: true } };
  hero.build.lv[0].picks['ranger-favored-enemy-pick'] = 'favored-foe';
  assert.ok(checkHero(hero, rules).some((e) => /favored-foe/.test(e) && /необязательное правило/.test(e)));
});

test('Отмеченный враг: 1к4, с 6 уровня 1к6, с 14 — 1к8; тратит использование и держится как концентрация', () => {
  for (const [L, die] of [[1, 4], [6, 6], [14, 8]]) {
    const hero = at('hunter', L, TCE).hero;
    const r = run(hero, [{ t: 'use', act: 'favored-foe' }], [die]);
    assert.deepEqual(dmgRolls(r).map((/** @type {any} */ e) => e.dice.map((/** @type {any} */ x) => x.d)), [[die]], `кость на ${L}`);
    assert.equal(r.hero.state.res['favored-foe'], 1);
    assert.ok(r.hero.state.act.some((/** @type {any} */ a) => a.id === 'favored-foe' && a.conc), 'отметка держится концентрацией');
  }
});

test('Неутомимый: 1к8 + Мудрость временных хитов', () => {
  const hero = at('hunter', 10, TCE).hero;
  const wis = at('hunter', 10, TCE).sh.mod.wis;
  const r = run(hero, [{ t: 'use', act: 'tireless' }], [5]);
  assert.equal(r.hero.state.hp.temp, 5 + wis);
});

test('Охотник: варианты на 3, 7, 11, 15 уровнях', () => {
  const sh3 = at('hunter', 3).sh;
  assert.ok(sh3.acts.some((/** @type {any} */ a) => a.id === 'colossus-slayer'));
  const giant = at('hunter', 15, { 'hunters-prey-pick': 'giant-killer', 'defensive-tactics-pick': 'steel-will', 'hunter-multiattack-pick': 'whirlwind-attack', 'superior-hunters-defense-pick': 'hunter-uncanny-dodge' }).sh;
  const ids = giant.acts.map((/** @type {any} */ a) => a.id);
  assert.ok(ids.includes('giant-killer') && ids.includes('whirlwind-attack') && ids.includes('hunter-uncanny-dodge'));
  assert.ok(!ids.includes('colossus-slayer') && !ids.includes('volley'));
  const r = run(at('hunter', 3).hero, [{ t: 'use', act: 'colossus-slayer' }], [7]);
  assert.deepEqual(dmgRolls(r).map((/** @type {any} */ e) => e.dice.map((/** @type {any} */ x) => x.d)), [[8]]);
});

test('Повелитель зверей: спутник книги игрока или первобытный (оживить — ячейка 1 круга)', () => {
  assert.ok(at('beast-master', 3).sh.acts.some((/** @type {any} */ a) => a.id === 'rangers-companion-call'));
  const hero = at('beast-master', 5, TCE).hero;
  // оживить можно только погибшего (как он встаёт: tests/core/not-lost.test.js); ячейка впустую не уходит
  const r = apply(hero, { t: 'use', act: 'primal-companion-revive', opts: { slot: 1 } }, rules);
  assert.match(r.no?.n || '', /Оживлять некого/);
});

test('Сумрачный охотник: + Мудрость к инициативе, тёмное зрение 60, Железный разум — спасброски Мудрости', () => {
  const { sh } = at('gloom-stalker', 7);
  const plain = at('hunter', 7).sh;
  assert.equal(sh.init, plain.init + sh.mod.wis);
  assert.ok(sh.senses.darkvision >= 60);
  assert.equal(sh.saves.wis.prof, true);
  assert.equal(plain.saves.wis.prof, false);
});

test('Странник горизонта: Воин планов 1к8 силовым полем, с 11 уровня 2к8; Эфирный шаг раз до короткого отдыха', () => {
  const r3 = run(at('horizon-walker', 3).hero, [{ t: 'use', act: 'planar-warrior' }, { t: 'use', act: 'planar-warrior-hit' }]);
  assert.deepEqual(dmgRolls(r3).map((/** @type {any} */ e) => e.dice.map((/** @type {any} */ x) => x.d)), [[8]]);
  const r11 = run(at('horizon-walker', 11).hero, [{ t: 'use', act: 'planar-warrior' }, { t: 'use', act: 'planar-warrior-hit' }]);
  assert.deepEqual(dmgRolls(r11).map((/** @type {any} */ e) => e.dice.map((/** @type {any} */ x) => x.d)), [[8, 8]]);
  const sh = at('horizon-walker', 7).sh;
  assert.equal(sh.res['ethereal-step'].max, 1);
  assert.equal(sh.res['ethereal-step'].on, 'short');
});

test('Странник фей: Ужасающие удары 1к4, с 11 — 1к6; + Мудрость к проверкам Харизмы; Туманный шаг без ячейки', () => {
  const r3 = run(at('fey-wanderer', 3).hero, [{ t: 'use', act: 'dreadful-strikes' }]);
  assert.deepEqual(dmgRolls(r3).map((/** @type {any} */ e) => e.dice.map((/** @type {any} */ x) => x.d)), [[4]]);
  const r11 = run(at('fey-wanderer', 11).hero, [{ t: 'use', act: 'dreadful-strikes' }]);
  assert.deepEqual(dmgRolls(r11).map((/** @type {any} */ e) => e.dice.map((/** @type {any} */ x) => x.d)), [[6]]);
  const { sh } = at('fey-wanderer', 15);
  assert.equal(sh.checks.cha, at('hunter', 15).sh.checks.cha + Math.max(1, sh.mod.wis));
  assert.equal(sh.res['misty-step'].max, Math.max(1, sh.mod.wis));
  assert.equal(sh.res['summon-fey'].max, 1);
});

test('Хранитель роя: укусы роя 1к6, с 11 — 1к8; Извивающийся поток — полёт 10 футов и парение', () => {
  const r3 = run(at('swarmkeeper', 3).hero, [{ t: 'use', act: 'gathered-swarm-bite' }]);
  assert.deepEqual(dmgRolls(r3).map((/** @type {any} */ e) => e.dice.map((/** @type {any} */ x) => x.d)), [[6]]);
  const r11 = run(at('swarmkeeper', 11).hero, [{ t: 'use', act: 'gathered-swarm-bite' }]);
  assert.deepEqual(dmgRolls(r11).map((/** @type {any} */ e) => e.dice.map((/** @type {any} */ x) => x.d)), [[8]]);
  const { hero, sh } = at('swarmkeeper', 7);
  assert.equal(sh.res['writhing-tide'].max, sh.pb);
  const r = run(hero, [{ t: 'use', act: 'writhing-tide' }]);
  assert.ok(r.hero.state.act.some((/** @type {any} */ a) => a.id === 'writhing-tide'));
  assert.ok(sh.spells.some((/** @type {any} */ s) => s.id === 'mage-hand' && s.cls === 'ranger'));
});

test('Хранитель драконов: дыхание 8к6, с 15 уровня 10к6; раз до продолжительного отдыха, потом за ячейку 3 круга', () => {
  const r11 = run(at('drakewarden', 11).hero, [{ t: 'use', act: 'drakes-breath' }]);
  assert.equal(dmgRolls(r11)[0].dice.length, 8);
  const r15 = run(at('drakewarden', 15).hero, [{ t: 'use', act: 'drakes-breath' }]);
  assert.equal(dmgRolls(r15)[0].dice.length, 10);
  const again = run(r15.hero, [{ t: 'use', act: 'drakes-breath', opts: { alt: true, slot: 3 } }]);
  assert.deepEqual(again.hero.state.slots.used, { 3: 1 });
  const sh = at('drakewarden', 3).sh;
  assert.ok(sh.spells.some((/** @type {any} */ s) => s.id === 'thaumaturgy' && s.cls === 'ranger'));
  assert.equal(sh.res['drake-companion'].max, 1);
});

test('Убийца чудовищ: Чутьё охотника — Мудрость раз; Добыча убийцы +1к6 по отмеченной цели раз в ход', () => {
  const { hero, sh } = at('monster-slayer', 3);
  assert.equal(sh.res['hunters-sense'].max, Math.max(1, sh.mod.wis));
  const r = run(hero, [{ t: 'use', act: 'slayers-prey' }, { t: 'use', act: 'slayers-prey-hit' }]);
  assert.deepEqual(dmgRolls(r).map((/** @type {any} */ e) => e.dice.map((/** @type {any} */ x) => x.d)), [[6]]);
});
