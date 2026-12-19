// Плут как данные (этап F): rules/2014/classes/rogue/ — класс, Скрытая атака, Компетентность, Хитрое действие, архетипы.
// Цифры сверяются с таблицами книги, переписанными руками ниже (ROGUE_BOOK, AT_BOOK), а не с формулами данных.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { checkRules, makeRules } from '../../engine/format/check.js';
import { checkHero } from '../../engine/format/hero.js';
import { derive } from '../../engine/core/derive.js';
import { rollInfo } from '../../engine/core/rolls.js';
import { apply } from '../../engine/core/apply.js';
import { rules2014 } from '../../rules/2014/index.js';
import { standInBundle, walk } from './helpers.js';

const bundle = standInBundle();
const rules = makeRules(bundle);

/**
 * Таблица «Плут» из книги по уровням 1–20 (PHB 2014 стр. 95; английский оригинал, зеркало 5etools, редакция classic):
 * бонус мастерства и кости Скрытой атаки (к6).
 */
const ROGUE_BOOK = [
  // ур, бм, скрытая атака
  [1, 2, 1], [2, 2, 1], [3, 2, 2], [4, 2, 2], [5, 3, 3], [6, 3, 3], [7, 3, 4], [8, 3, 4], [9, 4, 5], [10, 4, 5],
  [11, 4, 6], [12, 4, 6], [13, 5, 7], [14, 5, 7], [15, 5, 8], [16, 5, 8], [17, 6, 9], [18, 6, 9], [19, 6, 10], [20, 6, 10],
];

/**
 * Таблица «Мистический ловкач» (PHB 2014 стр. 98): заговоры (вместе с «Волшебной рукой»), известные заклинания,
 * ячейки 1–4 круга (уровни 3–20).
 */
const AT_BOOK = {
  3: [3, 3, [2]], 4: [3, 4, [3]], 5: [3, 4, [3]], 6: [3, 4, [3]], 7: [3, 5, [4, 2]], 8: [3, 6, [4, 2]], 9: [3, 6, [4, 2]],
  10: [4, 7, [4, 3]], 11: [4, 8, [4, 3]], 12: [4, 8, [4, 3]], 13: [4, 9, [4, 3, 2]], 14: [4, 10, [4, 3, 2]], 15: [4, 10, [4, 3, 2]],
  16: [4, 11, [4, 3, 3]], 17: [4, 11, [4, 3, 3]], 18: [4, 11, [4, 3, 3]], 19: [4, 12, [4, 3, 3, 1]], 20: [4, 13, [4, 3, 3, 1]],
};

const ARCHETYPES = ['thief', 'assassin', 'arcane-trickster', 'inquisitive', 'mastermind', 'scout', 'swashbuckler', 'phantom', 'soulknife'];

/** Лист плута архетипа sub на уровне L. @param {string} sub @param {number} L @param {Record<string, any>} [prefer] */
function at(sub, L, prefer = {}) {
  /** @type {any} */
  let out = null;
  walk(sub, bundle, (lvl, hero, sh) => { if (lvl === L) out = { hero: structuredClone(hero), sh }; }, 'rogue', prefer);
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

test('в rules/2014 плут и архетипы; подставной набор без ошибок', () => {
  const b = rules2014();
  assert.ok(b.classes.some((/** @type {any} */ c) => c.id === 'rogue'));
  assert.deepEqual(b.subclasses.filter((/** @type {any} */ s) => s.cls === 'rogue').map((/** @type {any} */ s) => s.id), ARCHETYPES);
  assert.deepEqual(checkRules(bundle), []);
});

test('таблица и владения плута по книге', () => {
  const c = rules.classes.get('rogue');
  assert.equal(c.hd, 8);
  assert.deepEqual(c.saves, ['dex', 'int']);
  assert.deepEqual(c.prof.armor, ['light']);
  assert.deepEqual(c.prof.weapons.slice().sort(), ['hand-crossbow', 'longsword', 'rapier', 'shortsword', 'simple']);
  assert.deepEqual(c.prof.tools, ['thieves-tools']);
  assert.equal(c.skills.n, 4);
  assert.deepEqual(c.skills.from.slice().sort(), ['acrobatics', 'athletics', 'deception', 'insight', 'intimidation', 'investigation', 'perception', 'performance', 'persuasion', 'sleight', 'stealth']);
  assert.deepEqual(c.multi.need, { score: { dex: 13 } });
  assert.deepEqual(c.multi.prof, { armor: ['light'], tools: ['thieves-tools'] });
  assert.equal(c.multi.skills, 1);
  assert.equal(c.gold, '4d4 * 10');
  assert.equal(c.cast, undefined, 'своих заклинаний у плута нет');
  assert.deepEqual(c.cols.sneak, ROGUE_BOOK.map((r) => r[2]));
  assert.equal(c.sub.at, 3);
  // увеличение характеристик на 4, 8, 10, 12, 16, 19 (у плута лишнее на 10)
  assert.deepEqual(Object.entries(c.levels).filter(([, f]) => /** @type {string[]} */ (f).includes('asi')).map(([l]) => Number(l)), [4, 8, 10, 12, 16, 19]);
});

for (const sub of ARCHETYPES) {
  test(`${sub}: 1→20 по таблице книги, герой без ошибок`, () => {
    walk(sub, bundle, (L, hero, sh) => {
      const [, pb] = ROGUE_BOOK[L - 1];
      assert.equal(sh.pb, pb, `бонус мастерства на ${L}`);
      assert.equal(sh.attacksPerAction, 1, 'дополнительной атаки у плута нет');
      const acts = sh.acts.map((/** @type {any} */ a) => a.id);
      assert.ok(acts.includes('sneak-attack'));
      assert.equal(acts.includes('cunning-hide'), L >= 2, `Хитрое действие на ${L}`);
      assert.equal(acts.includes('steady-aim'), L >= 3, `Устойчивое прицеливание на ${L}`);
      assert.equal(acts.includes('uncanny-dodge'), L >= 5, `Невероятное уклонение на ${L}`);
      assert.equal(acts.includes('evasion'), L >= 7, `Увёртливость на ${L}`);
      assert.equal(sh.senses.invisible ?? 0, L >= 14 ? 10 : 0, `Слепое чутьё на ${L}`);
      assert.equal(sh.saves.wis.prof, L >= 15, `Скользкий разум на ${L}`);
      assert.equal(sh.res['stroke-of-luck']?.max ?? 0, L >= 20 ? 1 : 0, `Удача на ${L}`);
      assert.ok(sh.langs.includes('thieves'), 'Воровской жаргон');
      // компетентность: 2 на 1 уровне, ещё 2 на 6
      const exp = hero.build.lv.flatMap((/** @type {any} */ e) => e.picks['rogue-expertise-pick'] || []);
      assert.equal(exp.length, L >= 6 ? 4 : 2, `компетентность на ${L}`);
      // кость хитов к8: 8 на первом, дальше по 5 (+ Телосложение)
      assert.equal(sh.hd['8'].max, L);
      assert.deepEqual(checkHero(hero, rules), [], `ошибки героя на ${L}`);
    }, 'rogue');
  });
}

test('Скрытая атака: к6 по таблице книги, раз в ход', () => {
  for (const L of [1, 2, 3, 6, 9, 11, 14, 17, 20]) {
    const hero = at('thief', L).hero;
    const r = run(hero, [{ t: 'use', act: 'sneak-attack' }], Array(10).fill(4));
    const dice = dmgRolls(r).flatMap((/** @type {any} */ e) => e.dice.map((/** @type {any} */ x) => x.d));
    assert.equal(dice.length, ROGUE_BOOK[L - 1][2], `костей на ${L}`);
    assert.ok(dice.every((d) => d === 6));
    assert.equal(r.hero.state.res['sneak-attack'], 1, 'раз в ход');
  }
});

test('Компетентность: навык и воровские инструменты; без владения не удваивает', () => {
  const { hero } = at('thief', 1);
  hero.build.lv[0].picks['rogue-skills'] = ['stealth', 'acrobatics', 'insight', 'perception'];
  hero.build.lv[0].picks['rogue-expertise-pick'] = ['rogue-expertise-stealth', 'rogue-expertise-thieves-tools'];
  const sh = derive(hero, rules);
  assert.equal(sh.skills.stealth.v, sh.mod.dex + 2 * sh.pb);
  assert.equal(sh.skills.stealth.prof, 2);
  assert.deepEqual(sh.prof.toolsExp, ['thieves-tools']);
  // навык без владения — компетентность ничего не даёт
  hero.build.lv[0].picks['rogue-expertise-pick'] = ['rogue-expertise-arcana', 'rogue-expertise-stealth'];
  assert.equal(derive(hero, rules).skills.arcana.v, sh.mod.int);
});

test('Надёжный талант: проверка с владением не ниже 10 на к20 с 11 уровня', () => {
  const s10 = at('thief', 10).sh;
  const s11 = at('thief', 11).sh;
  const owned = Object.keys(s11.skills).find((k) => s11.skills[k].prof >= 1);
  const not = Object.keys(s11.skills).find((k) => s11.skills[k].prof === 0);
  assert.equal(rollInfo(s10, { kind: 'skill', skill: owned }).min, 0);
  assert.equal(rollInfo(s11, { kind: 'skill', skill: owned }).min, 10);
  assert.equal(rollInfo(s11, { kind: 'skill', skill: not }).min, 0);
});

test('Неуловимость: по плуту 18 уровня атаки без преимущества, пока он не недееспособен', () => {
  const sh = at('thief', 18).sh;
  assert.ok(rollInfo(sh, { kind: 'attacked' }).why.noadv.length > 0);
  assert.equal(rollInfo(at('thief', 17).sh, { kind: 'attacked' }).why.noadv.length, 0);
});

test('Устойчивое прицеливание: только с «Котлом Таши»; преимущество и скорость 0 до конца хода', () => {
  const hero = at('thief', 3).hero;
  const r = run(hero, [{ t: 'use', act: 'steady-aim' }]);
  const sh = derive(r.hero, rules);
  assert.equal(sh.speed.walk, 0);
  assert.ok(rollInfo(sh, { kind: 'attack', range: 'melee' }).adv > 0);
  const off = structuredClone(hero);
  off.house = { opt: { feats: true } };
  assert.ok(!derive(off, rules).acts.some((/** @type {any} */ a) => a.id === 'steady-aim'));
});

test('Удача: раз до короткого отдыха', () => {
  const hero = at('thief', 20).hero;
  const r = run(hero, [{ t: 'use', act: 'stroke-of-luck' }]);
  assert.equal(r.hero.state.res['stroke-of-luck'], 1);
  assert.ok(apply(r.hero, { t: 'use', act: 'stroke-of-luck' }, rules, {}).no, 'второй раз — отказ');
});

test('Вор: лазание как ходьба, преимущество Скрытности — подсказкой', () => {
  const sh = at('thief', 9).sh;
  assert.equal(sh.speed.climb, sh.speed.walk);
  assert.ok(sh.acts.some((/** @type {any} */ a) => a.id === 'fast-hands'));
  assert.ok(sh.hints.some((/** @type {any} */ h) => h.k === 'adv.skill-stealth'));
});

test('Убийца: набор для грима и инструменты отравителя; Смертельный удар — Сл 8 + Ловкость + бонус мастерства', () => {
  const sh3 = at('assassin', 3).sh;
  assert.ok(sh3.prof.tools.includes('disguise-kit') && sh3.prof.tools.includes('poisoners-kit'));
  const sh17 = at('assassin', 17).sh;
  const ds = sh17.acts.find((/** @type {any} */ a) => a.id === 'death-strike');
  assert.ok(ds, 'Смертельный удар на 17');
  assert.ok(!at('assassin', 16).sh.acts.some((/** @type {any} */ a) => a.id === 'death-strike'));
});

test('Мистический ловкач: заговоры, известные заклинания и ячейки по таблице книги; Интеллект', () => {
  walk('arcane-trickster', bundle, (L, hero, sh) => {
    const sc = sh.spellcasting.find((/** @type {any} */ x) => x.cls === 'rogue');
    if (L < 3) {
      assert.equal(sc, undefined, `уровень ${L}: ещё не заклинатель`);
      assert.deepEqual(sh.slots.map((/** @type {any} */ s) => s.max), [], `уровень ${L}: ячеек нет`);
      return;
    }
    const [cantrips, known, slots] = /** @type {any} */ (AT_BOOK)[L];
    const where = `уровень ${L}`;
    const picked = (/** @type {string} */ id) => hero.build.lv.flatMap((/** @type {any} */ e) => e.picks[id] || []);
    // «Волшебная рука» сама + выбранные
    assert.ok(sh.spells.some((/** @type {any} */ s) => s.id === 'mage-hand'), `${where}: «Волшебная рука»`);
    assert.equal(picked('at-cantrips').length + 1, cantrips, `${where}: заговоры`);
    assert.equal(picked('at-spells').length + picked('at-spells-any').length, known, `${where}: известные заклинания`);
    assert.equal(picked('at-spells-any').length, [3, 8, 14, 20].filter((x) => x <= L).length, `${where}: любой школы`);
    for (const id of picked('at-spells')) assert.ok(['enchantment', 'illusion'].includes(rules.spells.get(id).school), `${where}: ${id} очарование или иллюзия`);
    assert.deepEqual(sh.slots.map((/** @type {any} */ s) => s.max), slots, `${where}: ячейки`);
    assert.equal(sc.ab, 'int');
    assert.equal(sc.dc, 8 + sh.pb + sh.mod.int, `${where}: Сл заклинаний`);
  }, 'rogue');
});

test('Мистический ловкач: заклинание не той школы в выборе очарования и иллюзии не проходит', () => {
  const { hero } = at('arcane-trickster', 3);
  const bad = { id: 'tst-conj-1', n: 'Учебное вызывание', book: 'phb', lvl: 1, school: 'conjuration', time: 'action', range: 60, comp: 'VS', dur: 'inst', lists: ['wizard'] };
  const r2 = makeRules({ ...bundle, spells: [...bundle.spells, bad] });
  hero.build.lv[2].picks['at-spells'] = ['tst-conj-1', hero.build.lv[2].picks['at-spells'][1]];
  assert.ok(checkHero(hero, r2).some((e) => /не той школы/.test(e)));
  const h2 = at('arcane-trickster', 3).hero;
  h2.build.lv[2].picks['at-spells-any'] = ['tst-conj-1'];
  assert.deepEqual(checkHero(h2, r2), []);
});

test('Сыщик: Глаз на слабость +3к6 по цели Проницательного боя; Безошибочный глаз — Мудрость раз', () => {
  const { hero, sh } = at('inquisitive', 17);
  assert.equal(sh.res['unerring-eye'].max, Math.max(1, sh.mod.wis));
  const r = run(hero, [{ t: 'use', act: 'insightful-fighting' }, { t: 'use', act: 'eye-for-weakness' }], [3, 3, 3]);
  assert.deepEqual(dmgRolls(r).map((/** @type {any} */ e) => e.dice.length), [3]);
  // без Проницательного боя — нельзя
  assert.ok(apply(hero, { t: 'use', act: 'eye-for-weakness' }, rules, {}).no);
});

test('Комбинатор: набор для грима и фальсификации, игровой набор, два языка; Помощь бонусным действием', () => {
  const { hero, sh } = at('mastermind', 3);
  assert.ok(sh.prof.tools.includes('disguise-kit') && sh.prof.tools.includes('forgery-kit'));
  assert.ok(hero.build.lv[2].picks['master-of-intrigue-gaming']);
  assert.equal(hero.build.lv[2].picks['master-of-intrigue-langs'].length, 2);
  assert.equal(sh.acts.find((/** @type {any} */ a) => a.id === 'master-of-tactics').cost, 'bonus');
});

test('Разведчик: компетентность в Природе и Выживании, скорость +10 с 9 уровня, преимущество на инициативу с 13', () => {
  const s3 = at('scout', 3).sh;
  assert.equal(s3.skills.nature.prof, 2);
  assert.equal(s3.skills.survival.v, s3.mod.wis + 2 * s3.pb);
  assert.equal(at('scout', 8).sh.speed.walk, 30);
  assert.equal(at('scout', 9).sh.speed.walk, 40);
  assert.ok(rollInfo(at('scout', 13).sh, { kind: 'init' }).adv > 0);
  assert.equal(rollInfo(at('scout', 12).sh, { kind: 'init' }).adv, 0);
});

test('Дуэлянт: Харизма к инициативе; Мастер дуэли раз до короткого отдыха', () => {
  const s2 = at('swashbuckler', 2).sh;
  const s3 = at('swashbuckler', 3).sh;
  assert.equal(s3.init - s2.init, s3.mod.cha);
  assert.equal(at('swashbuckler', 17).sh.res['master-duelist'].max, 1);
});

test('Фантом: Вопли из могилы — половина костей Скрытой атаки (вверх) некротической энергией, бонус мастерства раз', () => {
  for (const [L, n] of [[3, 1], [5, 2], [9, 3], [17, 5], [19, 5]]) {
    const { hero, sh } = at('phantom', L);
    assert.equal(sh.res['wails-from-the-grave'].max, sh.pb);
    const r = run(hero, [{ t: 'use', act: 'wails-from-the-grave' }], Array(10).fill(2));
    const rolls = dmgRolls(r);
    assert.equal(rolls[0].dice.length, n, `костей на ${L}`);
  }
  const s13 = at('phantom', 13);
  const r = run(s13.hero, [{ t: 'use', act: 'ghost-walk' }]);
  const sh = derive(r.hero, rules);
  assert.equal(sh.speed.fly, 10);
});

test('Клинок души: кости вдвое больше бонуса мастерства, к6 → к8 → к10 → к12; клинок 1к6, второй 1к4 психической энергией', () => {
  for (const [L, die] of [[3, 6], [5, 8], [11, 10], [17, 12]]) {
    const { hero, sh } = at('soulknife', L);
    assert.equal(sh.res['soulknife-energy'].max, 2 * sh.pb, `костей на ${L}`);
    // Пси-подкреплённая сноровка бросает кость своего размера и тратит её
    const r = run(hero, [{ t: 'use', act: 'psi-bolstered-knack' }], [1]);
    assert.equal(r.hero.log.find((/** @type {any} */ x) => x.id === r.out.use.rolls[0]).dice[0].d, die, `кость на ${L}`);
    assert.equal(r.hero.state.res['soulknife-energy'], 1);
  }
  const { hero } = at('soulknife', 3);
  // клинок — настоящая атака (тред «Умения-атаки»): к20, потом урон после «попал»
  const sides = ['psychic-blade', 'psychic-blade-bonus'].map((w) => dmgRolls(run(hero, [{ t: 'attack', with: w, mode: 'dmg' }], [3])).map((/** @type {any} */ e) => e.dice.map((/** @type {any} */ x) => x.d)));
  assert.deepEqual(sides, [[[6]], [[4]]]);
});
