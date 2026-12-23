// Кары «следующее попадание» (тред «Кары», карта механик К2) и лишняя кость урона (Б4, К4).
// Герои поднимаются по настоящим правилам rules/2014 (подставной набор tests/rules/helpers.js); кубики подставлены,
// числа посчитаны руками по «Книге игрока» 2014, гл. 11:
//  - кары паладина: бонусным действием, концентрация до минуты; при следующем попадании подходящей атакой оружием
//    добавочный урон (Палящая 1к6 огнём +1к6 за круг выше 1, Громовая 2к6 звуком, Клеймящая 2к6 излучением +1к6 за круг
//    выше 2); кости кары на крите удваиваются, как любые кости урона атаки (гл. 9);
//  - Опутывающий удар: при попадании атакой оружием спасбросок Силы, опутанная цель в начале своих ходов получает 1к6 колющего;
//  - Град шипов: при попадании дальнобойной атакой оружием цель и всё в 5 футах — спасбросок Ловкости, 1к10 колющего
//    (половина при успехе); это отдельный урон, не урон атаки;
//  - Стрела-молния: следующая дальнобойная атака оружием — вместо урона оружия 4к8 электричеством (половина при промахе),
//    и всё в 10 футах от цели — спасбросок Ловкости, 2к8; +1к8 к обоим за круг выше 3;
//  - Божественное благоволение: атаки оружием +1к4 излучением; Стихийное оружие: +1 к атаке и +1к4 выбранного вида;
//  - «Котёл Таши»: Симбиотическая сущность +1к6 некротическим к рукопашным атакам оружием; Усиленная связь +1к8 к одному
//    броску урона огнём заклинанием, пока дух дикого огня призван.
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

/** @param {string} cls @param {string} sub @param {number} L */
function at(cls, sub, L) {
  /** @type {any} */
  let out = null;
  walk(sub, bundle, (lvl, hero) => { if (lvl === L) out = structuredClone(hero); }, cls);
  return out;
}

/** Подготовить заклинания (паладин, друид). @param {any} hero @param {string} cls @param {string[]} ids */
function prep(hero, cls, ids) {
  const h = structuredClone(hero);
  h.state.prep = { ...(h.state.prep || {}), [cls]: ids };
  assert.deepEqual(checkHero(h, rules), []);
  return h;
}

/** Заменить подставное заклинание известных на настоящее. @param {any} hero @param {string} key @param {string} from @param {string} id */
function learn(hero, key, from, id) {
  const h = structuredClone(hero);
  const lv = h.build.lv.find((/** @type {any} */ e) => Array.isArray(e.picks?.[key]) && e.picks[key].includes(from));
  assert.ok(lv, `в выборе ${key} есть ${from}`);
  lv.picks[key] = lv.picks[key].map((/** @type {string} */ x) => (x === from ? id : x));
  assert.deepEqual(checkHero(h, rules), []);
  return h;
}

/** Дать в руки оружие. @param {any} hero @param {string} id @param {string} [eq] */
function arm(hero, id, eq = 'main') {
  const h = structuredClone(hero);
  h.bag.items = [...h.bag.items.filter((/** @type {any} */ x) => x.eq !== 'main' && x.eq !== 'both'), { uid: `w-${id}`, id, eq }];
  assert.deepEqual(checkHero(h, rules), []);
  return h;
}

/** Команды подряд; отказ — ошибка. @param {any} hero @param {any[]} cmds @param {number[]} [vals] */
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

/** @param {any} hero @param {any} cmd */
const refuse = (hero, cmd) => {
  const r = apply(hero, cmd, rules, { src: () => 0 });
  assert.ok(r.no, `${cmd.t} должна отказать`);
  return r.no;
};

/** Число после костей: '1d8 + 3' → 3. @param {string} d */
const flat = (d) => {
  const m = /([+-]) (\d+)$/.exec(d);
  return m ? (m[1] === '-' ? -1 : 1) * Number(m[2]) : 0;
};
/** @param {any} hero @param {string} w */
const rowOf = (hero, w) => derive(hero, rules).attacks.find((/** @type {any} */ a) => a.with === w);
/** @param {any} hero @param {string} id */
const actOf = (hero, id) => (hero.state.act || []).find((/** @type {any} */ a) => a.id === id);
/** @param {any} hero @param {string} id */
const hasAct = (hero, id) => derive(hero, rules).acts.some((/** @type {any} */ a) => a.id === id);
/** @param {any} res @param {string} id */
const find = (res, id) => res.list.find((/** @type {any} */ o) => o.id === id);

const SMITES = ['searing-smite', 'thunderous-smite', 'wrathful-smite', 'branding-smite'];
/** Паладин 5 уровня (Клятва мести), карами наготове. @param {string} [w] @param {string} [eq] */
const paladin = (w = 'longsword', eq = 'main') => arm(prep(at('paladin', 'oath-of-vengeance', 5), 'paladin', SMITES), w, eq);
/** В бою, свой ход. @param {any} hero @param {any[]} [more] */
const inFight = (hero, more = []) => run(hero, [{ t: 'fight.start' }, { t: 'turn.start' }, ...more]).hero;

// ——— кары паладина ———

test('Палящая кара: бонусным действием, ждёт под концентрацией; первое попадание мечом +1к6 огнём само', () => {
  const p = inFight(paladin());
  const cast = run(p, [{ t: 'cast', spell: 'searing-smite', slot: 1 }]);
  const h = cast.hero;
  assert.equal(h.state.turn.used.bonus, 1, 'бонусное действие');
  assert.deepEqual(h.state.conc, { id: 'searing-smite', slot: 1 });
  assert.equal(cast.out.cast.rolls.length, 0, 'при накладывании ничего не бросается');
  assert.ok(hasAct(h, 'searing-smite-hit'), 'заряд ждёт');
  assert.equal(hasAct(h, 'searing-smite-burn'), false, 'пламя — только после попадания');

  // «ты попал»: кара срабатывает сама
  const of = find(offers(h, { t: 'my-hit', with: 'longsword' }, rules), 'searing-smite-hit');
  assert.equal(of.auto, true);
  assert.deepEqual(of.dmg, [{ d: '1d6', t: 'fire' }]);
  // промах кару не тратит; лук — не рукопашная, кары нет
  assert.equal(find(offers(h, { t: 'miss', with: 'longsword' }, rules), 'searing-smite-hit'), undefined);

  const k = flat(rowOf(h, 'longsword').dmg);
  const hit = run(h, [{ t: 'attack', with: 'longsword', mode: 'dmg' }], [6, 4]);
  assert.deepEqual(hit.out.sum, { total: 6 + k + 4, by: { slash: 6 + k, fire: 4 } });
  assert.deepEqual(hit.out.adds, [{ act: 'searing-smite-hit', rolls: [hit.out.dmg[1]], auto: true, spent: 'stay' }]);
  // заряд ушёл, цель горит до конца заклинания: концентрация держится, пламя бросает игрок
  const after = hit.hero;
  assert.equal(actOf(after, 'searing-smite').opts.spent, true);
  assert.deepEqual(after.state.conc, { id: 'searing-smite', slot: 1 });
  assert.equal(hasAct(after, 'searing-smite-hit'), false);
  assert.ok(hasAct(after, 'searing-smite-burn'));
  // второе попадание — только меч
  assert.deepEqual(run(after, [{ t: 'attack', with: 'longsword', mode: 'dmg' }], [5]).out.sum, { total: 5 + k, by: { slash: 5 + k } });
  // пламя в начале хода цели: 1к6 огнём, спасбросок Телосложения против Сл паладина
  const burn = run(after, [{ t: 'use', act: 'searing-smite-burn' }], [3]);
  const dc = derive(after, rules).spells.find((/** @type {any} */ s) => s.id === 'searing-smite').dc;
  assert.deepEqual(burn.out.use.save, { ab: 'con', dc, half: undefined });
  assert.equal(burn.out.use.rolls.length, 1);
});

test('Палящая кара ячейкой 2 круга — 2к6; на крите кости кары тоже вдвое', () => {
  const h = run(inFight(paladin()), [{ t: 'cast', spell: 'searing-smite', slot: 2 }]).hero;
  assert.deepEqual(find(offers(h, { t: 'my-hit', with: 'longsword' }, rules), 'searing-smite-hit').dmg, [{ d: '2d6', t: 'fire' }]);
  const k = flat(rowOf(h, 'longsword').dmg);
  // крит: меч 2к8, кара 4к6
  const crit = run(h, [{ t: 'attack', with: 'longsword', mode: 'crit' }], [8, 7, 6, 5, 4, 3]);
  assert.deepEqual(crit.out.sum, { total: 15 + k + 18, by: { slash: 15 + k, fire: 18 } });
});

test('Громовая кара: 2к6 звуком и спасбросок Силы; сработала — заклинание кончилось, концентрация свободна', () => {
  const h = run(inFight(paladin()), [{ t: 'cast', spell: 'thunderous-smite', slot: 1 }]).hero;
  const k = flat(rowOf(h, 'longsword').dmg);
  const hit = run(h, [{ t: 'attack', with: 'longsword', mode: 'dmg' }], [5, 6, 2]);
  assert.deepEqual(hit.out.sum, { total: 5 + k + 8, by: { slash: 5 + k, snd: 8 } });
  const dc = derive(h, rules).spells.find((/** @type {any} */ s) => s.id === 'thunderous-smite').dc;
  assert.deepEqual(hit.out.adds[0].save, { ab: 'str', dc, half: undefined, full: true });
  assert.equal(hit.out.adds[0].spent, 'end');
  assert.equal(hit.hero.state.conc, null);
  assert.equal(actOf(hit.hero, 'thunderous-smite'), undefined);
  assert.ok(hit.events.some((e) => e.t === 'conc.break' && e.id === 'thunderous-smite'));
});

test('Гневная кара — только рукопашной атакой оружием: длинный лук её не тратит', () => {
  const h = run(inFight(paladin('longbow', 'both')), [{ t: 'cast', spell: 'wrathful-smite', slot: 1 }]).hero;
  assert.equal(find(offers(h, { t: 'my-hit', with: 'longbow' }, rules), 'wrathful-smite-hit'), undefined);
  const shot = run(h, [{ t: 'attack', with: 'longbow', mode: 'dmg' }], [7]);
  assert.equal(shot.out.adds, undefined);
  assert.equal(actOf(shot.hero, 'wrathful-smite').opts?.spent, undefined, 'заряд ждёт рукопашной');
  // руками добавить кару к выстрелу нельзя — с подсказкой
  const no = refuse(h, { t: 'attack', with: 'longbow', mode: 'dmg', add: [{ act: 'wrathful-smite-hit' }] });
  assert.equal(no.code, 'not-this');
});

test('Клеймящая кара: любой атакой оружием, и лук тоже; цель боя названа — эффект остаётся на ней', () => {
  const p = inFight(paladin('longbow', 'both'), [{ t: 'foe.add' }, { t: 'foe.add' }]);
  const h = run(p, [{ t: 'cast', spell: 'branding-smite', slot: 2 }]).hero;
  const k = flat(rowOf(h, 'longbow').dmg);
  const hit = run(h, [{ t: 'attack', with: 'longbow', mode: 'dmg', foe: 'f2' }], [7, 5, 4]);
  assert.deepEqual(hit.out.sum, { total: 7 + k + 9, by: { pierce: 7 + k, rad: 9 } });
  assert.deepEqual(actOf(hit.hero, 'branding-smite').opts, { cls: 'paladin', spent: true, foe: 'f2', r: 1 });
  assert.ok(hit.events.some((e) => e.t === 'mark' && e.id === 'branding-smite' && e.foe === 'f2'));
  // цель под отметкой из боя просто так не уходит
  assert.equal(refuse(hit.hero, { t: 'foe.off', foe: 'f2' }).code, 'marked');
});

test('кара вместе с Божественной карой: обе к одному удару, сумма по видам', () => {
  const h = run(inFight(paladin()), [{ t: 'cast', spell: 'thunderous-smite', slot: 1 }]).hero;
  const k = flat(rowOf(h, 'longsword').dmg);
  // Божественная кара ячейкой 1 круга (2к8), Громовая кара (2к6) сама
  const hit = run(h, [{ t: 'attack', with: 'longsword', mode: 'dmg', add: [{ act: 'divine-smite', opts: { slot: 1 } }] }], [4, 8, 7, 3, 3]);
  assert.deepEqual(hit.out.sum, { total: 4 + k + 15 + 6, by: { slash: 4 + k, rad: 15, snd: 6 } });
  assert.deepEqual(hit.out.adds.map((/** @type {any} */ a) => a.act), ['divine-smite', 'thunderous-smite-hit']);
});

// ——— следопыт ———

/** Следопыт 9 уровня (Охотник) с длинным луком; заклинания из подставных — на настоящие. @param {Array<[string, string]>} swaps */
const ranger = (swaps) => {
  let h = at('ranger', 'hunter', 9);
  for (const [from, id] of swaps) h = learn(h, 'ranger-spells', from, id);
  return arm(h, 'longbow', 'both');
};

test('Опутывающий удар: попадание — спасбросок Силы без урона; лозы в начале хода цели 1к6 колющего за круг', () => {
  const h = run(inFight(ranger([['tst-1-1', 'ensnaring-strike']])), [{ t: 'cast', spell: 'ensnaring-strike', slot: 2 }]).hero;
  const k = flat(rowOf(h, 'longbow').dmg);
  const hit = run(h, [{ t: 'attack', with: 'longbow', mode: 'dmg' }], [6]);
  assert.deepEqual(hit.out.sum, { total: 6 + k, by: { pierce: 6 + k } });
  assert.equal(hit.out.adds[0].act, 'ensnaring-strike-hit');
  assert.equal(hit.out.adds[0].save.ab, 'str');
  assert.equal(hit.out.adds[0].spent, 'stay');
  // лозы: ячейка 2 круга — 2к6
  const vines = derive(hit.hero, rules).acts.find((/** @type {any} */ a) => a.id === 'ensnaring-strike-vines');
  assert.deepEqual(vines.dmg, [{ d: '2d6', t: 'pierce' }]);
  const v = run(hit.hero, [{ t: 'use', act: 'ensnaring-strike-vines' }], [4, 2]);
  assert.equal(v.out.use.rolls.length, 1);
});

test('Град шипов: отдельный урон со спасброском Ловкости, на крите не удваивается и в сумму удара не входит', () => {
  const h = run(inFight(ranger([['tst-1-1', 'hail-of-thorns']])), [{ t: 'cast', spell: 'hail-of-thorns', slot: 2 }]).hero;
  const of = find(offers(h, { t: 'my-hit', with: 'longbow' }, rules), 'hail-of-thorns-hit');
  assert.deepEqual(of.dmg, [{ d: '2d10', t: 'pierce' }]);
  const k = flat(rowOf(h, 'longbow').dmg);
  // крит: лук 2к8; шипы 2к10 — не вдвое
  const crit = run(h, [{ t: 'attack', with: 'longbow', mode: 'crit' }], [8, 1, 9, 3]);
  assert.deepEqual(crit.out.sum, { total: 9 + k, by: { pierce: 9 + k } });
  assert.equal(crit.out.apart.total, 12);
  assert.deepEqual(crit.out.apart.by, { pierce: 12 });
  assert.equal(crit.out.adds[0].save.ab, 'dex');
  assert.equal(crit.out.adds[0].spent, 'end');
  assert.equal(crit.hero.state.conc, null);
});

test('Стрела-молния: попадание — 4к8 вместо урона лука и 2к8 вокруг; промах — половина', () => {
  const r = ranger([['tst-3-1', 'lightning-arrow']]);
  const h = run(inFight(r), [{ t: 'cast', spell: 'lightning-arrow', slot: 3 }]).hero;
  const hit = run(h, [{ t: 'attack', with: 'longbow', mode: 'dmg' }], [5, 8, 7, 6, 5, 4, 3]);
  // лук брошен (5 в журнале), но в сумме только молния
  assert.deepEqual(hit.out.sum, { total: 26, by: { elec: 26 } });
  assert.deepEqual(hit.out.apart, { rolls: [hit.out.adds[0].rolls[1]], total: 7, by: { elec: 7 } });
  assert.equal(hit.out.adds[0].spent, 'end');
  // промах: мастер сказал «мимо»
  const ofMiss = find(offers(h, { t: 'miss', with: 'longbow' }, rules), 'lightning-arrow-miss');
  assert.equal(ofMiss.auto, true);
  const miss = run(h, [{ t: 'attack', with: 'longbow', mode: 'miss' }], [8, 7, 6, 5, 4, 3]);
  assert.deepEqual(miss.out.sum, { total: 13, by: { elec: 13 } });
  assert.equal(miss.out.apart.total, 7);
  assert.equal(miss.hero.state.conc, null);
  // промах без заряда — пусто
  const plain = run(r, [{ t: 'attack', with: 'longbow', mode: 'miss' }]);
  assert.deepEqual(plain.out.sum, { total: 0, by: {} });
});

// ——— лишняя кость урона (Б4) ———

test('Божественное благоволение: +1к4 излучением к каждой атаке оружием, на крите вдвое; кончилось — кости нет', () => {
  const p = inFight(arm(prep(at('paladin', 'oath-of-vengeance', 5), 'paladin', ['divine-favor']), 'longsword'));
  const h = run(p, [{ t: 'cast', spell: 'divine-favor', slot: 1 }]);
  assert.equal(h.out.cast.rolls.length, 0, 'при накладывании ничего не бросается');
  const row = rowOf(h.hero, 'longsword');
  assert.deepEqual(row.extra, [{ d: '1d4', t: 'rad', from: 'divine-favor', n: 'Божественное благоволение' }]);
  assert.equal(rowOf(h.hero, 'unarmed').extra?.[0]?.d, '1d4', 'безоружный удар — тоже атака оружием');
  const k = flat(row.dmg);
  assert.deepEqual(run(h.hero, [{ t: 'attack', with: 'longsword', mode: 'dmg' }], [6, 3]).out.sum, { total: 6 + k + 3, by: { slash: 6 + k, rad: 3 } });
  assert.deepEqual(run(h.hero, [{ t: 'attack', with: 'longsword', mode: 'crit' }], [6, 5, 3, 2]).out.sum, { total: 11 + k + 5, by: { slash: 11 + k, rad: 5 } });
  const off = run(h.hero, [{ t: 'conc.drop' }]).hero;
  assert.equal(rowOf(off, 'longsword').extra, undefined);
});

test('Стихийное оружие: вид урона спрашивается при накладывании; +1 к атаке и +1к4 этого вида', () => {
  const p = inFight(arm(prep(at('paladin', 'oath-of-vengeance', 9), 'paladin', ['elemental-weapon']), 'longsword'));
  const before = rowOf(p, 'longsword');
  const no = refuse(p, { t: 'cast', spell: 'elemental-weapon', slot: 3 });
  assert.equal(no.code, 'need');
  assert.deepEqual(no.need.from, ['acid', 'cold', 'fire', 'elec', 'snd']);
  const which = refuse(p, { t: 'cast', spell: 'elemental-weapon', slot: 3, opts: { type: 'cold' } });
  assert.deepEqual([which.need.field, which.need.from], ['uid', ['w-longsword', 'other']], 'на какое оружие');
  const h = run(p, [{ t: 'cast', spell: 'elemental-weapon', slot: 3, opts: { type: 'cold', uid: 'w-longsword' } }]).hero;
  const row = rowOf(h, 'longsword');
  assert.equal(row.hit, before.hit + 1);
  assert.deepEqual(row.extra, [{ d: '1d4', t: 'cold', from: 'elemental-weapon', n: 'Стихийное оружие' }]);
  const k = flat(row.dmg);
  assert.deepEqual(run(h, [{ t: 'attack', with: 'longsword', mode: 'dmg' }], [2, 4]).out.sum, { total: 2 + k + 4, by: { slash: 2 + k, cold: 4 } });
});

test('Симбиотическая сущность: рукопашные атаки оружием +1к6 некротическим', () => {
  const d = arm(at('druid', 'circle-of-spores', 2), 'club');
  const h = run(d, [{ t: 'use', act: 'symbiotic-entity' }]).hero;
  const row = rowOf(h, 'club');
  assert.deepEqual(row.extra, [{ d: '1d6', t: 'necro', from: 'symbiotic-entity', n: 'Симбиотическая сущность' }]);
  const k = flat(row.dmg);
  assert.deepEqual(run(h, [{ t: 'attack', with: 'club', mode: 'dmg' }], [3, 5]).out.sum, { total: 3 + k + 5, by: { blunt: 3 + k, necro: 5 } });
  assert.equal(rowOf(d, 'club').extra, undefined, 'без сущности — нет');
});

test('Усиленная связь: пока дух дикого огня призван, огненное заклинание +1к8 одним броском', () => {
  const d = at('druid', 'circle-of-wildfire', 6);
  const spirit = structuredClone(d);
  spirit.state.act = [{ id: 'summon-wildfire-spirit', src: 'act', left: '1 h' }];
  assert.deepEqual(checkHero(spirit, rules), []);
  // Огненные ладони 1 круга: 3к6 огнём (+1к8 связи)
  const withSpirit = run(spirit, [{ t: 'cast', spell: 'burning-hands', slot: 1 }], [1, 2, 3, 8]);
  assert.equal(withSpirit.out.cast.rolls.length, 2);
  const alone = run(d, [{ t: 'cast', spell: 'burning-hands', slot: 1 }], [1, 2, 3]);
  assert.equal(alone.out.cast.rolls.length, 1);
});
