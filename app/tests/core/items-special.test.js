// Проклятые и особые вещи (этап И9): проклятие скрыто до срабатывания и держит вещь, «Снятие проклятия» его снимает;
// посохи бьют как боевой посох; удар посохом с зарядом предлагается после попадания им; свойства на зарядах — кнопкой.
// Цифры по английской книге мастера 2014 (DMG, глава 7). Тестовый герой — чародей 5 уровня (stand/sheet/fixture.js).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { rules2014 } from '../../rules/2014/index.js';
import { makeRules } from '../../engine/format/check.js';
import { checkHero } from '../../engine/format/hero.js';
import { apply } from '../../engine/core/apply.js';
import { derive } from '../../engine/core/derive.js';
import { offers } from '../../engine/core/offers.js';
import { CURSE } from '../../rules/2014/items/special.js';
import { FIXTURE } from '../../stand/sheet/fixture.js';

const real = rules2014();
/** @param {any[]} have @param {any[]} add */
const join = (have, add) => [...have, ...add.filter((x) => !have.some((h) => h.id === x.id))];
const rules = makeRules({ ...real, races: join(FIXTURE.races, real.races || []), backgrounds: join(real.backgrounds || [], FIXTURE.backgrounds), items: join(real.items || [], FIXTURE.items) });
const hero = () => { const h = structuredClone(FIXTURE.hero); h.bag.money = {}; h.bag.items = []; return h; };

/** @param {number[]} vals */
const seq = (vals = []) => { let i = 0; return () => (vals[i++] ?? 3) - 1; };
/** @param {any} h @param {any} cmd @param {number[]} [vals] */
const run = (h, cmd, vals) => {
  const r = apply(h, cmd, rules, { src: seq(vals) });
  assert.equal(r.no, undefined, JSON.stringify(r.no));
  assert.deepEqual(checkHero(r.hero, rules), []);
  return r;
};
/** @param {any} h @param {any} cmd */
const refuse = (h, cmd) => { const r = apply(h, cmd, rules, { src: seq() }); assert.ok(r.no, 'ждал отказ'); return r.no; };
/** @param {any} h @param {string} id @param {{slot?:string, att?:boolean}} [o] */
const put = (h, id, o = {}) => {
  let r = run(h, { t: 'item.add', id });
  const uid = r.hero.bag.items.at(-1).uid;
  if (o.slot) r = run(r.hero, { t: 'item.wear', uid, slot: o.slot });
  if (o.att) r = run(r.hero, { t: 'item.attune', uid, on: true });
  return { h: r.hero, uid };
};
/** @param {any} h @param {string} uid */
const it = (h, uid) => h.bag.items.find((/** @type {any} */ x) => x.uid === uid);

test('Данные: у всех 47 проклятых и вросших вещи проклятие расписано, у каждой записи CURSE вещь проклята', () => {
  // шесть симбионтов (ERLW) не снять, пока не подействует заклинание, снимающее проклятие
  const cursed = real.items.filter((/** @type {any} */ x) => x.curse);
  assert.equal(cursed.length, 47);
  for (const x of cursed) assert.ok(x.curse !== true && x.curse.note, `${x.id}: проклятие без описания`);
  for (const id of Object.keys(CURSE)) assert.ok(rules.items.get(id)?.curse, `${id}: такой проклятой вещи нет`);
});

test('Доспех уязвимости (DMG 152): до настройки о проклятии ни слова; настроился — уязвимость, снять настройку можно, проклятие остаётся до «Снятия проклятия»', () => {
  const a = put(hero(), 'armor-of-vulnerability-slashing', { slot: 'armor' });
  assert.equal(it(a.h, a.uid).cu, undefined);
  const r = run(a.h, { t: 'item.attune', uid: a.uid, on: true });
  assert.equal(it(r.hero, a.uid).cu, true);
  assert.ok(r.events.some((/** @type {any} */ e) => e.t === 'item.curse'));
  // снять доспех можно, уязвимость остаётся (DMG: «removing the armor fails to end the curse»)
  const off = run(r.hero, { t: 'item.off', uid: a.uid });
  assert.deepEqual(rules.items.get('armor-of-vulnerability-slashing').curse.mods.map((/** @type {any} */ m) => m.k), ['vuln.blunt', 'vuln.pierce']);
  assert.ok(JSON.stringify(derive(off.hero, rules).defense).includes('blunt'), 'уязвимость к дробящему и без доспеха');
  assert.ok(!JSON.stringify(derive(a.h, rules).defense).includes('blunt'), 'до настройки уязвимости нет');
  const free = run(off.hero, { t: 'item.uncurse', uid: a.uid });
  assert.equal(it(free.hero, a.uid).cu, undefined);
  assert.equal(it(free.hero, a.uid).att, undefined, '«Снятие проклятия» рвёт настройку');
});

test('Наручи интригана: проклятие держит настройку — отказ «что сделать» ведёт к снятию проклятия', () => {
  const a = put(hero(), 'bracers-of-asmodeus', { slot: 'worn', att: true });
  const no = refuse(a.h, { t: 'item.attune', uid: a.uid, on: false });
  assert.equal(no.code, 'curse');
  assert.equal(no.go, 'item.uncurse');
  const ok = run(run(a.h, { t: 'item.uncurse', uid: a.uid, how: 'spell' }).hero, { t: 'item.drop', uid: a.uid });
  assert.equal(it(ok.hero, a.uid), undefined);
});

test('Камень неудачи (DMG 205): при себе — −2 к проверкам и спасброскам, выбросить и продать нельзя', () => {
  const plain = derive(hero(), rules);
  const a = put(hero(), 'stone-of-ill-luck');
  assert.equal(it(a.h, a.uid).cu, true);
  const s = derive(a.h, rules);
  assert.equal(s.saves.dex.v - plain.saves.dex.v, -2);
  assert.equal(refuse(a.h, { t: 'item.drop', uid: a.uid }).code, 'curse');
  assert.equal(refuse(a.h, { t: 'item.sell', uid: a.uid, gp: 10 }).code, 'curse');
});

test('Демонический доспех: проклятие срабатывает, как надели, и не даёт снять; скорпионий доспех снимает только «Исполнение желаний»', () => {
  const a = put(hero(), 'demon-armor', { slot: 'armor' });
  assert.equal(it(a.h, a.uid).cu, true);
  assert.equal(refuse(a.h, { t: 'item.off', uid: a.uid }).code, 'curse');
  const sc = put(hero(), 'scorpion-armor', { slot: 'armor' });
  assert.equal(refuse(sc.h, { t: 'item.uncurse', uid: sc.uid, how: 'spell' }).code, 'curse');
  assert.equal(it(run(sc.h, { t: 'item.uncurse', uid: sc.uid, how: 'wish' }).hero, sc.uid).cu, undefined);
});

test('Мастер объявил проклятие у любой волшебной вещи: вещь помечена, снимается словом мастера', () => {
  const a = put(hero(), 'cloak-of-protection');
  const r = run(a.h, { t: 'item.curse', uid: a.uid });
  assert.equal(it(r.hero, a.uid).cu, true);
  assert.equal(refuse(r.hero, { t: 'item.curse', uid: a.uid }).code, 'same');
  assert.equal(it(run(r.hero, { t: 'item.uncurse', uid: a.uid, how: 'dm' }).hero, a.uid).cu, undefined);
});

test('Посох силы (DMG 202): бьёт как боевой посох +2 (к6, двумя руками к8), удар силы — 1 заряд, +1к6 силового, только этим посохом', () => {
  const a = put(hero(), 'staff-of-power', { slot: 'both', att: true });
  const s = derive(a.h, rules);
  const row = s.attacks.find((/** @type {any} */ x) => x.with === 'staff-of-power');
  assert.ok(row, 'посох в атаках');
  const plain = derive(put(hero(), 'quarterstaff', { slot: 'both' }).h, rules).attacks.find((/** @type {any} */ x) => x.with === 'quarterstaff');
  assert.equal(row.hit, plain.hit + 2);
  assert.match(row.dmg, /^1d8/);
  const o = offers(a.h, { t: 'my-hit', with: 'staff-of-power' }, rules).list.find((/** @type {any} */ x) => x.n === 'Удар силы');
  assert.ok(o, 'после попадания посохом — «Удар силы»');
  assert.deepEqual(o.dmg, [{ d: '1d6', t: 'force' }]);
  const hit = run(a.h, { t: 'attack', with: 'staff-of-power', mode: 'dmg', add: [{ act: o.cmd.act }] }, [5, 4]);
  assert.equal(hit.out.sum.by.force, 4);
  assert.equal(it(hit.hero, a.uid).ch, 1, 'потрачен 1 заряд');
  // другим оружием удара силы нет
  const b = put(a.h, 'dagger', { slot: 'off' });
  assert.equal(offers(b.h, { t: 'my-hit', with: 'dagger' }, rules).list.find((/** @type {any} */ x) => x.n === 'Удар силы'), undefined);
});

test('Посох ударов (DMG 203): после попадания 1, 2 или 3 заряда — по к6 силового за каждый', () => {
  const a = put(hero(), 'staff-of-striking', { slot: 'main', att: true });
  const list = offers(a.h, { t: 'my-hit', with: 'staff-of-striking' }, rules).list.filter((/** @type {any} */ x) => x.n.startsWith('Удар посохом'));
  assert.deepEqual(list.map((/** @type {any} */ x) => x.dmg[0].d), ['1d6', '2d6', '3d6']);
});

test('Свойство на зарядах кнопкой: жезл паралича тратит заряд действием и показывает Сл', () => {
  const a = put(hero(), 'wand-of-paralysis', { slot: 'main', att: true });
  const act = derive(a.h, rules).acts.find((/** @type {any} */ x) => x.item === a.uid && x.n === 'Луч паралича');
  assert.ok(act);
  const r = run(a.h, { t: 'use', act: act.id });
  assert.equal(it(r.hero, a.uid).ch, 1);
});

test('Восемь заклинаний вещей теперь в правилах: посох лесов накладывает «Стену шипов», трезубец — «Цунами»', () => {
  for (const id of ['shillelagh', 'giant-insect', 'wall-of-thorns', 'transport-via-plants', 'tsunami', 'fortunes-favor', 'pulse-wave', 'gravity-sinkhole']) assert.ok(rules.spells.get(id), id);
  assert.ok(rules.items.get('staff-of-the-woodlands').acts.some((/** @type {any} */ a) => a.spell === 'wall-of-thorns'));
  assert.ok(rules.items.get('tidecaller-trident').acts.some((/** @type {any} */ a) => a.spell === 'tsunami'));
  const sh = rules.spells.get('shillelagh');
  assert.deepEqual(sh.eff.mods, [{ k: 'weapon.ab', v: 'spell.mod', if: 'with:club|quarterstaff' }, { k: 'weapon.die', v: 8, if: 'with:club|quarterstaff' }, { k: 'atk.magic' }]);
});

test('Дубинка (PHB 275) ложится только на дубинку или боевой посох в руке: скимитар остаётся 1к6 от своей характеристики', async () => {
  const { DRUID14 } = await import('../../samples/druid14.js');
  const druid = structuredClone(DRUID14.hero || DRUID14);
  const before = derive(druid, rules).attacks.find((/** @type {any} */ a) => a.with === 'scimitar');
  // посоха в руке нет — отказ до траты действия, с дорогой в «Экипировку»
  const no = apply(druid, { t: 'cast', spell: 'shillelagh' }, rules, { src: () => 0 });
  assert.equal(no.no?.code, 'need-weapon');
  assert.equal(no.no?.go, 'item.wear');
  assert.match(no.no?.n || '', /«Боевой посох»/);
  // посох в руке, скимитар рядом: заклинание меняет только посох
  const put2 = apply(druid, { t: 'item.add', id: 'quarterstaff' }, rules, { src: () => 0 }).hero;
  const staff = put2.bag.items.find((/** @type {any} */ x) => x.id === 'quarterstaff');
  for (const x of put2.bag.items) if (['main', 'off', 'both', 'shield'].includes(x.eq)) x.eq = x.id === 'scimitar' ? 'off' : undefined;
  staff.eq = 'main';
  const r = apply(put2, { t: 'cast', spell: 'shillelagh' }, rules, { src: () => 0 });
  assert.equal(r.no, undefined, JSON.stringify(r.no));
  const at = (/** @type {any} */ h, /** @type {string} */ id) => derive(h, rules).attacks.find((/** @type {any} */ a) => a.with === id);
  assert.match(JSON.stringify(at(r.hero, 'quarterstaff').dmg), /d8/);
  assert.equal(at(r.hero, 'quarterstaff').ab, 'spell');
  const sc = at(r.hero, 'scimitar');
  assert.match(JSON.stringify(sc.dmg), /d6/);
  assert.equal(sc.hit, before.hit);
});
