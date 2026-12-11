// Числа волшебных вещей (этап И4а): надетая, взятая в руки и настроенная вещь сама меняет лист.
// Каждое число сверено с английской книгой мастера 2014 (DMG, глава 7; страницы в комментариях) и посчитано вручную.
// Тестовый герой — чародей-тифлинг (stand/sheet/fixture.js); сравниваем «без вещи» и «с вещью», чтобы видеть ровно вклад вещи.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { rules2014 } from '../../rules/2014/index.js';
import { makeRules } from '../../engine/format/check.js';
import { checkHero } from '../../engine/format/hero.js';
import { apply } from '../../engine/core/apply.js';
import { derive } from '../../engine/core/derive.js';
import { FIXTURE } from '../../stand/sheet/fixture.js';

const real = rules2014();
/** @param {any[]} have @param {any[]} add */
const join = (have, add) => [...have, ...add.filter((x) => !have.some((h) => h.id === x.id))];
const rules = makeRules({ ...real, races: join(FIXTURE.races, real.races || []), backgrounds: join(real.backgrounds || [], FIXTURE.backgrounds), items: join(real.items || [], FIXTURE.items) });
const hero = () => { const h = structuredClone(FIXTURE.hero); h.bag.money = {}; h.bag.items = []; return h; };

/** Выполнить команду и вернуть героя. @param {any} h @param {any} cmd */
const run = (h, cmd) => {
  const r = apply(h, cmd, rules);
  assert.equal(r.no, undefined, JSON.stringify(r.no));
  assert.deepEqual(checkHero(r.hero, rules), []);
  return r;
};
/**
 * Положить вещь в сумку, при желании надеть (slot) и настроиться (att).
 * @param {any} h @param {string} id @param {{base?:string, slot?:string, att?:boolean}} [o]
 */
const put = (h, id, o = {}) => {
  let r = run(h, { t: 'item.add', id, ...(o.base ? { base: o.base } : {}) });
  const uid = r.out?.uid ?? r.hero.bag.items.at(-1).uid;
  if (o.slot) r = run(r.hero, { t: 'item.wear', uid, slot: o.slot });
  if (o.att) r = run(r.hero, { t: 'item.attune', uid, on: true });
  return { h: r.hero, uid };
};
/** @param {any} h */
const sheet = (h) => derive(h, rules);
/** Число после костей: '1d8 - 1' → -1, '1d8' → 0. @param {string} d */
const plusOf = (d) => { const m = /([+-]) (\d+)$/.exec(d); return m ? (m[1] === '-' ? -1 : 1) * Number(m[2]) : 0; };
/** @param {any} s @param {string} uid */
const atk = (s, uid) => s.attacks.find((/** @type {any} */ a) => a.uid === uid);

test('Оружие +1 (DMG 213): +1 к атаке и урону только этим оружием; другое оружие без прибавки', () => {
  const plain = put(hero(), 'longsword', { slot: 'main' });
  const a0 = atk(sheet(plain.h), plain.uid);
  const magic = put(plain.h, 'plus-1-weapon', { base: 'longsword', slot: 'off' });
  const s = sheet(magic.h);
  const a1 = atk(s, magic.uid);
  assert.equal(a1.hit, a0.hit + 1);
  assert.equal(plusOf(a1.dmg), plusOf(a0.dmg) + 1);
  // обычный длинный меч в другой руке не стал лучше
  assert.equal(atk(s, plain.uid).hit, a0.hit);
});

test('Оружие +3 в сумке (не в руках) ничего не даёт', () => {
  const plain = put(hero(), 'longsword');
  const a0 = atk(sheet(plain.h), plain.uid);
  const m = put(hero(), 'plus-3-weapon', { base: 'longsword' });
  assert.equal(atk(sheet(m.h), m.uid).hit, a0.hit);
});

test('Доспех +2 (DMG 152) на кольчуге: КД 16 + 2 = 18', () => {
  assert.equal(sheet(put(hero(), 'chain-mail', { slot: 'armor' }).h).ac, 16);
  assert.equal(sheet(put(hero(), 'plus-2-armor', { base: 'chain-mail', slot: 'armor' }).h).ac, 18);
});

test('Щит +1 (DMG 200): щит 2 + 1 сверх обычного', () => {
  const s0 = sheet(hero()).ac;
  assert.equal(sheet(put(hero(), 'plus-1-shield', { base: 'shield', slot: 'shield' }).h).ac, s0 + 3);
});

test('Кольцо защиты (DMG 191): +1 к КД и всем спасброскам, только настроенное', () => {
  const s0 = sheet(hero());
  const worn = sheet(put(hero(), 'ring-of-protection', { slot: 'ring1' }).h);
  assert.equal(worn.ac, s0.ac, 'без настройки не работает');
  const s = sheet(put(hero(), 'ring-of-protection', { slot: 'ring1', att: true }).h);
  assert.equal(s.ac, s0.ac + 1);
  for (const a of ['str', 'dex', 'con', 'int', 'wis', 'cha']) assert.equal(s.saves[a].v, s0.saves[a].v + 1, a);
});

test('Плащ защиты (DMG 159) и кольцо защиты вместе: +2 к КД и спасброскам', () => {
  const s0 = sheet(hero());
  const a = put(hero(), 'cloak-of-protection', { slot: 'cloak', att: true });
  const s = sheet(put(a.h, 'ring-of-protection', { slot: 'ring1', att: true }).h);
  assert.equal(s.ac, s0.ac + 2);
  assert.equal(s.saves.dex.v, s0.saves.dex.v + 2);
});

test('Наручи защиты (DMG 156): +2 к КД без доспеха и щита; с кольчугой ничего', () => {
  const s0 = sheet(hero()).ac;
  const b = put(hero(), 'bracers-of-defense', { slot: 'hands', att: true });
  assert.equal(sheet(b.h).ac, s0 + 2);
  assert.equal(sheet(put(b.h, 'chain-mail', { slot: 'armor' }).h).ac, 16);
});

test('Пояс силы холмового великана (DMG 155): Сила становится 21; рукавицы силы огра (DMG 171): 19', () => {
  assert.equal(sheet(put(hero(), 'belt-of-hill-giant-strength', { slot: 'belt', att: true }).h).scores.str, 21);
  const g = sheet(put(hero(), 'gauntlets-of-ogre-power', { slot: 'hands', att: true }).h);
  assert.equal(g.scores.str, 19);
  assert.equal(g.mod.str, 4);
});

test('Амулет здоровья (DMG 150): Телосложение 19, и хиты растут вместе с модификатором', () => {
  const s0 = sheet(hero());
  const s = sheet(put(hero(), 'amulet-of-health', { slot: 'neck', att: true }).h);
  assert.equal(s.scores.con, 19);
  assert.equal(s.hp.max - s0.hp.max, (4 - s0.mod.con) * s0.lvl);
});

test('Обруч интеллекта (DMG 173): Интеллект 19', () => {
  assert.equal(sheet(put(hero(), 'headband-of-intellect', { slot: 'head', att: true }).h).scores.int, 19);
});

test('Камень Йоун ловкости (DMG 176): Ловкость +2', () => {
  const s0 = sheet(hero());
  assert.equal(sheet(put(hero(), 'ioun-stone-agility', { slot: 'worn', att: true }).h).scores.dex, s0.scores.dex + 2);
});

test('Кольцо сопротивления огню (DMG 192): сопротивление огню', () => {
  const s = sheet(put(hero(), 'ring-of-fire-resistance', { slot: 'ring2', att: true }).h);
  assert.ok(s.defense.res.includes('fire'));
});

test('Медальон защиты от яда (DMG 184): иммунитет к яду и отравлению, без настройки', () => {
  const s = sheet(put(hero(), 'periapt-of-proof-against-poison', { slot: 'neck' }).h);
  assert.ok(s.defense.imm.includes('poi'));
  assert.ok(s.defense.cimm.includes('poisoned'));
});

test('Кольчуга ифритов (DMG 167): кольчуга 16 + 3 = 19 и иммунитет к огню', () => {
  const s = sheet(put(hero(), 'efreeti-chain', { base: 'chain-mail', slot: 'armor', att: true }).h);
  assert.equal(s.ac, 19);
  assert.ok(s.defense.imm.includes('fire'));
});

test('Доспех из драконьей чешуи, красный (DMG 165): +1 к КД доспеха и сопротивление огню', () => {
  const s = sheet(put(hero(), 'red-dragon-scale-mail', { base: 'scale-mail', slot: 'armor', att: true }).h);
  assert.equal(s.ac, 14 + Math.min(2, sheet(hero()).mod.dex) + 1);
  assert.ok(s.defense.res.includes('fire'));
});

test('Волшебная палочка боевого мага +2 (DMG 212): +2 к атаке заклинаниями только в руке; Сл не меняется', () => {
  const s0 = sheet(hero()).spellcasting[0];
  const bag = sheet(put(hero(), 'plus-2-wand-of-the-war-mage', { att: true }).h).spellcasting[0];
  assert.equal(bag.atk, s0.atk, 'в сумке не работает');
  const s = sheet(put(hero(), 'plus-2-wand-of-the-war-mage', { slot: 'main', att: true }).h).spellcasting[0];
  assert.equal(s.atk, s0.atk + 2);
  assert.equal(s.dc, s0.dc);
});

test('Посох силы (DMG 202): в руке +2 к КД, спасброскам и атаке заклинаниями; чародей может настроиться', () => {
  const s0 = sheet(hero());
  const s = sheet(put(hero(), 'staff-of-power', { slot: 'main', att: true }).h);
  assert.equal(s.ac, s0.ac + 2);
  assert.equal(s.saves.wis.v, s0.saves.wis.v + 2);
  assert.equal(s.spellcasting[0].atk, s0.spellcasting[0].atk + 2);
});

test('Кто может настроиться: жезл хранителя договора (колдун), гримуар (волшебник), святой мститель (паладин) — чародею нельзя', () => {
  for (const id of ['plus-1-rod-of-the-pact-keeper', 'plus-1-arcane-grimoire', 'holy-avenger']) {
    const r0 = run(hero(), { t: 'item.add', id, ...(id === 'holy-avenger' ? { base: 'longsword' } : {}) });
    const r = apply(r0.hero, { t: 'item.attune', uid: r0.out?.uid ?? r0.hero.bag.items.at(-1).uid, on: true }, rules);
    assert.equal(r.no?.code, 'who', id);
  }
});

test('Туфли паука (DMG 200): скорость лазания равна скорости ходьбы', () => {
  const s = sheet(put(hero(), 'slippers-of-spider-climbing', { slot: 'feet', att: true }).h);
  assert.equal(s.speed.climb, s.speed.walk);
});

test('Меч Каса (DMG 226): +3 и крит с 19 только этим мечом', () => {
  const k = put(hero(), 'sword-of-kas', { base: 'longsword', slot: 'main', att: true });
  const plain = put(k.h, 'dagger', { slot: 'off' });
  const s = sheet(plain.h);
  assert.equal(atk(s, k.uid).crit, 19);
  assert.equal(atk(s, plain.uid).crit, 20);
});

test('В базе: у всех вещей с числами сказано, когда они работают, и числа проходят проверку правил', () => {
  const withMods = real.items.filter((/** @type {any} */ x) => x.mods);
  assert.ok(withMods.length >= 300, `вещей с числами ${withMods.length}`);
  for (const x of withMods) assert.ok(x.when, x.id);
  // зелья и свитки (расходники) не дают постоянных чисел: их действие — этап И8
  assert.ok(!real.items.some((/** @type {any} */ x) => ['potion', 'scroll'].includes(x.cat) && x.mods));
});
