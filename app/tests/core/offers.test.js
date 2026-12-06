// «Что можно сейчас» и «после попадания» (тред Б1+Б2, карта механик К1): offers(hero, событие) и attack {add}.
// Герои поднимаются по настоящим правилам rules/2014 (подставной набор tests/rules/helpers.js); кубики подставлены,
// каждое число посчитано руками по «Книге игрока» 2014 (гл. 9 «Бой»: крит удваивает все кости урона атаки,
// включая Скрытую атаку и кару; гл. 3 классы: Божественная кара, Скрытая атака, Отражение снарядов; гл. 11 «Щит»).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { makeRules } from '../../engine/format/check.js';
import { checkHero } from '../../engine/format/hero.js';
import { checkEvent } from '../../engine/format/messages.js';
import { apply } from '../../engine/core/apply.js';
import { derive } from '../../engine/core/derive.js';
import { offers } from '../../engine/core/offers.js';
import { standInBundle, walk } from '../rules/helpers.js';

const bundle = standInBundle();
const rules = makeRules(bundle);

/** Герой класса cls, подкласса sub, на уровне L. @param {string} cls @param {string} sub @param {number} L */
function at(cls, sub, L) {
  /** @type {any} */
  let out = null;
  walk(sub, bundle, (lvl, hero) => { if (lvl === L) out = structuredClone(hero); }, cls);
  return out;
}

/** Дать в руки оружие (id из правил). @param {any} hero @param {string} id @param {string} [eq] */
function arm(hero, id, eq = 'main') {
  const h = structuredClone(hero);
  h.bag.items = [...h.bag.items.filter((/** @type {any} */ x) => x.eq !== 'main' && x.eq !== 'both'), { uid: `w-${id}`, id, eq }];
  assert.deepEqual(checkHero(h, rules), [], 'герой с оружием записан правильно');
  return h;
}

/** Команды подряд; отказ — ошибка теста. vals — что выпадет на костях по очереди. @param {any} hero @param {any[]} cmds @param {number[]} [vals] */
function run(hero, cmds, vals = []) {
  let i = 0;
  const src = () => {
    if (i >= vals.length) throw new Error(`кубиков не хватило: брошено ${i}`);
    return vals[i++] - 1;
  };
  let h = hero;
  /** @type {any} */
  let r = null;
  /** @type {any[]} */
  const events = [];
  for (const cmd of cmds) {
    r = apply(h, cmd, rules, { src });
    assert.equal(r.no, undefined, `${cmd.t}: отказ «${r.no?.n}»`);
    for (const ev of r.events) assert.deepEqual(checkEvent(ev), [], `событие ${ev.t}`);
    events.push(...r.events);
    h = r.hero;
  }
  assert.equal(i, vals.length, 'все подставленные кубики брошены');
  assert.deepEqual(checkHero(h, rules), []);
  return { hero: h, out: r.out, events };
}

/** @param {any} res @param {string} id */
const find = (res, id) => res.list.find((/** @type {any} */ o) => o.id === id);
/** Модификатор Силы героя. @param {any} hero */
const strMod = (hero) => derive(hero, rules).mod.str;

// ——— паладин: Божественная кара ———

test('после попадания длинным мечом паладин видит Божественную кару с ячейками; по нежити — вопросом', () => {
  const pal = arm(at('paladin', 'oath-of-vengeance', 5), 'longsword');
  const res = offers(pal, { t: 'my-hit', with: 'longsword' }, rules);
  assert.deepEqual(res.trig, ['my-hit']);
  const smite = find(res, 'divine-smite');
  assert.ok(smite, 'кара предложена');
  assert.equal(smite.can, true);
  assert.equal(smite.cost, 'free');
  // паладин 5 уровня: ячейки 1 круга — 4, 2 круга — 2 (таблица паладина)
  assert.deepEqual(smite.slots, [1, 2]);
  assert.deepEqual(smite.cmd, { act: 'divine-smite', opts: { slot: 1 } }, 'для attack {add}: младшая ячейка');
  assert.deepEqual(smite.dmg, [{ d: '2d8', t: 'rad' }], 'ячейкой 1 круга — 2к8 излучением');
  const undead = find(res, 'divine-smite-undead');
  assert.ok(undead, 'кара по нежити тоже');
  assert.deepEqual(undead.ask, ['цель — нежить или исчадие'], 'ядро не знает, кто цель: спрашивает');
  // не паладинское и не к попаданию — нет
  assert.ok(!find(res, 'sneak-attack'));
  assert.ok(!res.list.some((/** @type {any} */ o) => o.cost === 'reaction' && o.kind === 'spell'));
});

test('кара только к рукопашной атаке оружием: после выстрела из длинного лука её нет, а добавить — отказ с подсказкой', () => {
  const pal = arm(at('paladin', 'oath-of-vengeance', 5), 'longbow', 'both');
  const res = offers(pal, { t: 'my-hit', with: 'longbow' }, rules);
  assert.ok(!find(res, 'divine-smite'));
  const r = apply(pal, { t: 'attack', with: 'longbow', mode: 'dmg', add: [{ act: 'divine-smite', opts: { slot: 1 } }] }, rules, { src: () => 0 });
  assert.equal(r.no?.code, 'not-this');
  assert.match(r.no?.n ?? '', /нужна рукопашная атака оружием/);
  assert.equal(r.hero, pal, 'герой не изменился');
});

test('урон после попадания одним шагом: меч + кара ячейкой 2 круга, сумма по видам', () => {
  const pal = arm(at('paladin', 'oath-of-vengeance', 5), 'longsword');
  const m = strMod(pal);
  // к8 меча = 6; кара ячейкой 2 круга = 3к8: 1, 4, 8
  const { hero, out } = run(pal, [{ t: 'attack', with: 'longsword', mode: 'dmg', add: [{ act: 'divine-smite', opts: { slot: 2 } }] }], [6, 1, 4, 8]);
  assert.equal(out.dmg.length, 2, 'два броска: меч и кара');
  assert.deepEqual(out.sum, { total: 6 + m + 13, by: { slash: 6 + m, rad: 13 } });
  assert.equal(hero.state.slots.used['2'], 1, 'потрачена ячейка 2 круга');
  assert.deepEqual(out.adds, [{ act: 'divine-smite', rolls: [out.dmg[1]] }]);
});

test('критическое попадание: кости меча и кары удваиваются (PHB гл. 9), модификатор — нет', () => {
  const pal = arm(at('paladin', 'oath-of-vengeance', 5), 'longsword');
  const m = strMod(pal);
  // меч 2к8: 3, 5; кара ячейкой 1 круга на крите 4к8: 2, 2, 2, 2
  const { out } = run(pal, [{ t: 'attack', with: 'longsword', mode: 'crit', add: [{ act: 'divine-smite', opts: { slot: 1 } }] }], [3, 5, 2, 2, 2, 2]);
  assert.deepEqual(out.sum, { total: 8 + m + 8, by: { slash: 8 + m, rad: 8 } });
});

test('Улучшенная божественная кара (11 уровень) прибавляется сама к каждому рукопашному удару оружием, к выстрелу — нет', () => {
  const pal = arm(at('paladin', 'oath-of-vengeance', 11), 'longsword');
  const m = strMod(pal);
  const res = offers(pal, { t: 'my-hit', with: 'longsword' }, rules);
  const imp = find(res, 'improved-divine-smite');
  assert.equal(imp?.auto, true, 'помечена «само»');
  const { out } = run(pal, [{ t: 'attack', with: 'longsword', mode: 'dmg' }], [4, 7]);
  assert.deepEqual(out.sum, { total: 4 + m + 7, by: { slash: 4 + m, rad: 7 } });
  assert.deepEqual(out.adds, [{ act: 'improved-divine-smite', rolls: [out.dmg[1]], auto: true }]);
  // нажать отдельно нельзя: она срабатывает сама
  assert.equal(apply(pal, { t: 'use', act: 'improved-divine-smite' }, rules, { src: () => 0 }).no?.code, 'auto');
  const bow = arm(at('paladin', 'oath-of-vengeance', 11), 'longbow', 'both');
  const shot = run(bow, [{ t: 'attack', with: 'longbow', mode: 'dmg' }], [5]);
  assert.equal(shot.out.adds, undefined, 'к выстрелу из лука ничего не прибавилось');
  assert.equal(shot.out.dmg.length, 1);
});

test('ячейки кончились: кара в списке, но нельзя — и сказано, когда вернутся', () => {
  const pal = arm(at('paladin', 'oath-of-vengeance', 5), 'longsword');
  pal.state.slots = { used: { 1: 4, 2: 2 } };
  const smite = find(offers(pal, { t: 'my-hit', with: 'longsword' }, rules), 'divine-smite');
  assert.equal(smite.can, false);
  assert.equal(smite.no.go, 'rest.long');
  assert.match(smite.no.n, /продолжительного отдыха/);
});

// ——— плут: Скрытая атака ———

test('Скрытая атака: к рапире (фехтовальное) есть, к палице нет; раз в ход', () => {
  const rogue = arm(at('rogue', 'thief', 3), 'rapier');
  const res = offers(rogue, { t: 'my-hit', with: 'rapier' }, rules);
  const sa = find(res, 'sneak-attack');
  assert.equal(sa?.can, true);
  assert.deepEqual(sa.dmg, [{ d: '2d6', t: 'pierce' }], '3 уровень — 2к6, вид урона как у рапиры');
  assert.deepEqual(sa.cmd, { act: 'sneak-attack' });
  const club = arm(at('rogue', 'thief', 3), 'club');
  assert.ok(!find(offers(club, { t: 'my-hit', with: 'club' }, rules), 'sneak-attack'), 'палица не фехтовальная и не стрелковая');
  const shortbow = arm(at('rogue', 'thief', 3), 'shortbow', 'both');
  assert.ok(find(offers(shortbow, { t: 'my-hit', with: 'shortbow' }, rules), 'sneak-attack'), 'короткий лук — стрелковое оружие');
  // в бою, в свой ход: рапира 1к8 = 5, Скрытая атака 2к6 = 3 + 6; второй раз в этот ход — нельзя
  const dex = derive(rogue, rules).mod.dex;
  const { hero, out } = run(rogue, [{ t: 'fight.start' }, { t: 'turn.start' }, { t: 'attack', with: 'rapier', mode: 'dmg', add: ['sneak-attack'] }], [5, 3, 6]);
  assert.deepEqual(out.sum, { total: 5 + dex + 9, by: { pierce: 5 + dex + 9 } });
  const again = find(offers(hero, { t: 'my-hit', with: 'rapier' }, rules), 'sneak-attack');
  assert.equal(again.can, false, 'раз в ход');
  assert.ok(again.no.n.length > 5);
});

// ——— чародей: реакции на «по тебе попали» и «тебя ранили» ———

/** Чародей 3 уровня, который знает «Щит». */
function sorcWithShield() {
  const h = at('sorcerer', 'draconic-bloodline', 3);
  const lv1 = h.build.lv[0].picks;
  const key = Object.keys(lv1).find((k) => Array.isArray(lv1[k]) && lv1[k].some((/** @type {string} */ id) => /^tst-1-/.test(id)));
  assert.ok(key, 'у чародея есть выбор заклинаний 1 уровня');
  const i = lv1[key].findIndex((/** @type {string} */ id) => /^tst-1-/.test(id));
  lv1[key][i] = 'shield';
  assert.deepEqual(checkHero(h, rules), []);
  return h;
}

test('по тебе попали: «Щит» реакцией с младшей ячейкой; ячеек нет или реакция потрачена — нельзя, и сказано что сделать', () => {
  const sorc = sorcWithShield();
  const res = offers(sorc, { t: 'hit', atk: ['melee', 'weapon'] }, rules);
  assert.deepEqual(res.trig.sort(), ['hit', 'hit-melee']);
  const sh = find(res, 'shield');
  assert.equal(sh?.kind, 'spell');
  assert.equal(sh.cost, 'reaction');
  assert.equal(sh.can, true);
  assert.deepEqual(sh.cmd, { t: 'cast', spell: 'shield', slot: 1 });
  // нажатие делает то, что предложено: КД +5 до начала своего хода
  const ac = derive(sorc, rules).ac;
  const after = run(sorc, [sh.cmd]);
  assert.equal(derive(after.hero, rules).ac, ac + 5);
  // ячейки 1 и 2 круга кончились
  const dry = structuredClone(sorc);
  dry.state.slots = { used: { 1: 4, 2: 2 } };
  const no = find(offers(dry, { t: 'hit' }, rules), 'shield');
  assert.equal(no.can, false);
  assert.match(no.no.n, /продолжительного отдыха/);
  // в бою реакция уже потрачена
  const fight = run(sorc, [{ t: 'fight.start' }, { t: 'turn.start' }, { t: 'cast', spell: 'shield', slot: 1 }]).hero;
  const twice = find(offers(fight, { t: 'hit' }, rules), 'shield');
  assert.equal(twice.can, false);
  assert.equal(twice.no.code, 'no-reaction');
  assert.equal(twice.no.go, 'turn.start');
  // что можно — первым, что нельзя — последним
  const order = offers(dry, { t: 'hit' }, rules).list.map((/** @type {any} */ o) => o.can);
  assert.deepEqual(order, [...order].sort((a, b) => Number(b) - Number(a)));
});

test('тебя ранили огнём: «Адское возмездие» тифлинга (врождённое) предложено; урон дробящим — «Поглощения стихий» нет', () => {
  const sorc = at('sorcerer', 'draconic-bloodline', 3);
  const fire = offers(sorc, { t: 'damage', type: 'fire', n: 8 }, rules);
  assert.ok(fire.trig.includes('damage-elemental'));
  const hr = find(fire, 'hellish-rebuke');
  assert.ok(hr, 'Адское возмездие предложено');
  assert.equal(hr.cost, 'reaction');
  assert.equal(hr.can, true);
  const blunt = offers(sorc, { t: 'damage', type: 'blunt', n: 8 }, rules);
  assert.deepEqual(blunt.trig, ['damage']);
  assert.ok(!find(blunt, 'absorb-elements'));
});

// ——— монах: Отражение снарядов только от дальнобойной атаки оружием ———

test('Отражение снарядов: к выстрелу есть, к удару мечом нет, если вид атаки не сказан — вопросом', () => {
  const monk = at('monk', 'way-of-the-open-hand', 5);
  const shot = find(offers(monk, { t: 'hit', atk: ['ranged', 'weapon'] }, rules), 'deflect-missiles');
  assert.equal(shot?.can, true);
  assert.equal(shot.ask, undefined);
  assert.ok(!find(offers(monk, { t: 'hit', atk: ['melee', 'weapon'] }, rules), 'deflect-missiles'));
  const unknown = find(offers(monk, { t: 'hit' }, rules), 'deflect-missiles');
  assert.deepEqual(unknown?.ask, ['дальнобойная атака оружием']);
});

test('Открытая ладонь: только после безоружного удара; Ошеломляющий удар — к рукопашной атаке оружием (безоружный тоже)', () => {
  const monk = at('monk', 'way-of-the-open-hand', 5);
  const fist = offers(monk, { t: 'my-hit', with: 'unarmed' }, rules);
  assert.ok(find(fist, 'open-hand-prone'));
  assert.ok(find(fist, 'stunning-strike'));
  const dart = arm(monk, 'dart');
  const thrown = offers(dart, { t: 'my-hit', with: 'dart' }, rules);
  assert.ok(!find(thrown, 'open-hand-prone'));
  assert.ok(!find(thrown, 'stunning-strike'), 'дротик — дальнобойное оружие');
});

test('у каждого умения свой id: «что можно сейчас» ищет запись умения по id (одинаковые id — только у одинаковых записей)', () => {
  /** @type {Map<string, string>} */
  const seen = new Map();
  /** @type {string[]} */
  const bad = [];
  /** @param {any[]|undefined} acts */
  const scan = (acts) => {
    for (const a of acts || []) {
      const s = JSON.stringify(a);
      if (seen.has(a.id) && seen.get(a.id) !== s) bad.push(a.id);
      seen.set(a.id, s);
      scan(a.eff?.acts);
    }
  };
  /** @param {any} f */
  const feat = (f) => {
    scan(f.acts);
    for (const c of f.choose || []) for (const o of c.from?.opts || []) feat(o);
  };
  for (const list of [bundle.classes, bundle.subclasses, bundle.options || [], bundle.feats, bundle.races]) {
    for (const x of list) {
      if (x.acts) feat(x);
      for (const f of x.feats || []) feat(f);
      for (const s of x.subs || []) for (const f of s.feats || []) feat(f);
    }
  }
  assert.deepEqual(bad, []);
});
