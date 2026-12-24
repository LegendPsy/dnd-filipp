// Последняя сверка обычного снаряжения (ведомость gear, 2026-12-25): по проверке на каждую исправленную семью и на каждое
// новое слово ядра. Числа — из английских книг. Данные: rules/2014/items/check-gear.js. Каждую кнопку каждой вещи
// нажимает items-books.test.js.

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { rules2014 } from '../../rules/2014/index.js';
import { makeRules } from '../../engine/format/check.js';
import { checkHero } from '../../engine/format/hero.js';
import { apply } from '../../engine/core/apply.js';
import { derive } from '../../engine/core/derive.js';
import { FIXTURE } from '../../stand/sheet/fixture.js';
import { itemTexts } from '../../texts/ru/items/index.js';

const real = rules2014();
/** @param {any[]} have @param {any[]} add */
const join = (have, add) => [...have, ...add.filter((x) => !have.some((h) => h.id === x.id))];
const rules = makeRules({ ...real, races: join(FIXTURE.races, real.races || []), backgrounds: join(real.backgrounds || [], FIXTURE.backgrounds), items: join(real.items || [], FIXTURE.items) });
const rec = (/** @type {string} */ id) => rules.items.get(id);
const actOf = (/** @type {string} */ id, /** @type {string} */ a) => rec(id).acts.find((/** @type {any} */ x) => x.id === a || x.id === `${id}-${a}`);
/** Герой-образец с пустой сумкой: чародей 5 уровня. @param {(h: any) => void} [f] */
const hero = (f) => { const h = structuredClone(FIXTURE.hero); h.bag.items = []; f?.(h); return h; };
const sheet = (/** @type {any} */ h, /** @type {any} */ opt = undefined) => derive(h, rules, opt);

/** Команда; vals — что выпадет на костях по очереди, дальше единицы. @param {any} h @param {any} cmd @param {number[]} [vals] */
const run = (h, cmd, vals = []) => {
  let i = 0;
  const r = apply(h, cmd, rules, { src: () => (vals[i++] ?? 1) - 1 });
  assert.equal(r.no, undefined, `${JSON.stringify(cmd)}: ${JSON.stringify(r.no)}`);
  assert.deepEqual(checkHero(r.hero, rules), [], JSON.stringify(cmd));
  return r;
};
const refuse = (/** @type {any} */ h, /** @type {any} */ cmd) => {
  const r = apply(h, cmd, rules, { src: () => 0 });
  assert.ok(r.no, `ждал отказа: ${JSON.stringify(cmd)}`);
  return r.no;
};
/** Дать вещь, надеть, настроить. @param {any} h @param {string} id @param {{slot?: string, att?: boolean, base?: string}} [o] */
const put = (h, id, o = {}) => {
  let r = run(h, { t: 'item.add', id, ...(o.base ? { base: o.base } : {}) });
  const uid = r.out?.uid ?? r.hero.bag.items.at(-1).uid;
  if (o.slot) r = run(r.hero, { t: 'item.wear', uid, slot: o.slot });
  if (o.att) r = run(r.hero, { t: 'item.attune', uid, on: true });
  return { h: r.hero, uid };
};
/** Нажать кнопку вещи. @param {any} h @param {string} act @param {any} [opts] @param {number[]} [vals] */
const press = (h, act, opts = {}, vals = []) => run(h, { t: 'use', act, opts }, vals);
/** Кто призван. */
const who = (/** @type {any} */ h) => (h.state.sum || []).map((/** @type {any} */ x) => x.id);
const has = (/** @type {any} */ s, /** @type {string} */ act) => s.acts.find((/** @type {any} */ a) => a.id === act);
const attackOf = (/** @type {any} */ h, /** @type {string} */ uid) => sheet(h).attacks.find((/** @type {any} */ a) => a.uid === uid);
/** Владение лёгким доспехом чертой. @param {any} h */
const light = (h) => { h.build.lv[3].picks.asi = { feat: 'lightly-armored', ab: { dex: 1 } }; };

// ——— новые слова ядра ———

test('обычная вещь на энергоячейке: заряды тратятся, сами не возвращаются, новая ячейка возвращает все', () => {
  for (const [id, max] of /** @type {[string, number][]} */ ([['needler-pistol', 10], ['paralysis-pistol', 6], ['robot-controller', 3], ['antigravity-belt', 10], ['light-repeating-crossbow', 6]])) {
    assert.equal(rec(id).charges.max, max, id);
    assert.equal(rec(id).magic, undefined, `${id}: вещь не волшебная`);
  }
  let { h, uid } = put(hero(), 'robot-controller', { slot: 'main' });
  for (let i = 0; i < 3; i++) h = press(h, 'robot-controller-v1').hero;
  assert.equal(sheet(h).charges[uid].left, 0);
  assert.equal(refuse(h, { t: 'use', act: 'robot-controller-v2' }).code, 'no-charges');
  assert.equal(sheet(run(h, { t: 'rest.long' }).hero).charges[uid].left, 0, 'отдых ячейку не заряжает');
  h = press(h, 'robot-controller-v3').hero;
  assert.equal(sheet(h).charges[uid].left, 3);
});

test('сеть (PHB 148): урона нет и от характеристики, один бросок, попадание опутывает', () => {
  const { h, uid } = put(hero(), 'net', { slot: 'main' });
  const row = attackOf(h, uid);
  assert.equal(row.dmg, '0');
  assert.equal(row.one, 'net');
  assert.deepEqual(actOf('net', 'v1').cond, [{ id: 'restrained' }]);
  assert.equal(actOf('net', 'v1').save, undefined, 'спасброска в правилах 2014 нет');
});

// ——— оружие ———

test('двухклинковый скимитар (ERLW 22): бонусным действием 1к4 вместо 2к4, тем же модификатором', () => {
  const { h, uid } = put(hero(), 'double-bladed-scimitar', { slot: 'both' });
  const main = attackOf(h, uid);
  const off = sheet(h).attacks.find((/** @type {any} */ a) => a.with === 'double-bladed-scimitar-v1');
  assert.match(main.dmg, /^2d4/);
  assert.equal(off.dmg, main.dmg.replace('2d4', '1d4'));
  assert.equal(off.hit, main.hit);
  assert.equal(actOf('double-bladed-scimitar', 'v1').cost, 'bonus');
});

test('хупак (DSotDQ 215): вблизи 1к6 колющего, из пращи 1к4 дробящего на 40/160', () => {
  const { h } = put(hero(), 'hoopak', { slot: 'both' });
  const shot = sheet(h).attacks.find((/** @type {any} */ a) => a.with === 'hoopak-v1');
  assert.deepEqual([shot.range, shot.rng, shot.t], ['ranged', [40, 160], 'blunt']);
  assert.match(shot.dmg, /^1d4/);
});

test('огромный лук и железное ядро — своё оружие, основу выбирать не нужно; когти: четыре размера', () => {
  for (const id of ['oversized-longbow', 'great-longbow']) assert.deepEqual([rec(id).base, rec(id).weapon.d, rec(id).weapon.rng], [undefined, '2d6', [150, 600]]);
  assert.deepEqual([rec('iron-ball').weapon.d, rec('iron-ball').weapon.t, rec('iron-ball').weapon.rng], ['1d4', 'blunt', [120, 120]]);
  for (const [s, d] of [['small', '1d8'], ['medium', '1d10'], ['large', '1d12'], ['huge', '2d8']]) {
    const { h } = put(hero(), `flensing-claws-${s}`, { slot: 'worn' });
    const row = sheet(h).attacks.find((/** @type {any} */ a) => a.with === `flensing-claws-${s}-v1`);
    assert.ok(row.dmg.startsWith(d), s);
    assert.equal(row.hit, sheet(h).mod.str + sheet(h).pb, 'Сила и бонус мастерства');
  }
});

test('короткое копьё с крюком (OotA 224): Сл 8 + Сила + бонус мастерства', () => {
  const { h } = put(hero(), 'hooked-shortspear', { slot: 'main' });
  const s = sheet(h);
  assert.deepEqual(has(s, 'hooked-shortspear-v1').save.dc, 8 + s.mod.str + s.pb);
});

// ——— склянки, шипы, капкан ———

test('алхимический огонь, кислота, святая вода, масло (PHB 148–152): атака, а не спасбросок', () => {
  for (const id of ['alchemists-fire', 'acid-vial', 'holy-water', 'oil-flask']) {
    const a = actOf(id, 'use');
    assert.equal(a.atk, 'ranged-weapon', id);
    assert.equal(a.save, undefined, id);
    assert.equal(a.cost, 'action', id);
  }
  assert.equal(actOf('holy-water', 'use').dmg[0].d, '2d6');
  const { h } = put(hero(), 'oil-flask');
  const wet = press(h, 'oil-flask-use', {}, [15]).hero;
  assert.equal(press(wet, 'oil-flask-flare').out.use.rolls.length, 1, 'вспыхнувшее масло: 5 огнём');
});

test('калтропы, шарики, капкан (PHB 151–152): Сл 15, 10 и 13', () => {
  assert.deepEqual([actOf('caltrops', 'v1').save, actOf('caltrops', 'v1').dmg[0].d], [{ ab: 'dex', dc: 15 }, '1']);
  assert.deepEqual([actOf('ball-bearings', 'v1').save.dc, actOf('ball-bearings', 'v1').cond[0].id], [10, 'prone']);
  assert.deepEqual([actOf('hunting-trap', 'v1').save.dc, actOf('hunting-trap', 'v1').dmg[0].d, actOf('hunting-trap', 'v2').check.dc], [13, '1d4', 13]);
});

// ——— помощники проверок ———

test('ломик и таран: кнопка на одну проверку, потом гаснет', () => {
  let { h } = put(hero(), 'crowbar');
  h = press(h, 'crowbar-v1').hero;
  const r = run(h, { t: 'roll.check', ab: 'str' }, [3, 17]);
  assert.equal(r.hero.log.at(-1).total, 17 + sheet(h).mod.str, 'лучший из двух');
  assert.ok(!(r.hero.state.act || []).some((/** @type {any} */ a) => a.id === 'crowbar-v1'), 'только одна проверка');
  let p = put(hero(), 'portable-ram').h;
  p = press(p, 'portable-ram-v1').hero;
  assert.equal(run(p, { t: 'roll.check', ab: 'str' }, [10]).hero.log.at(-1).total, 10 + sheet(p).mod.str + 4);
});

// ——— доспех и одежда ———

test('плащ выживания (VGM 81) — полулаты; горделивый шёлк (EGW 70) — КД 11 + Ловкость', () => {
  assert.deepEqual(rec('survival-mantle').armor, { cat: 'medium', ac: 15, dex: 2, stealth: 'dis' });
  const { h } = put(hero(), 'pride-silk-outfit', { slot: 'worn' });
  assert.equal(sheet(h).ac, 11 + sheet(h).mod.dex);
});

// ——— яды ———

test('яды через рану (DMG 257) ждут раны, а не сохнут за минуту; обычный яд (PHB 153) — минута и каждая рана', () => {
  for (const [id, dc, d] of /** @type {[string, number, string|undefined][]} */ ([['serpent-venom', 11, '3d6'], ['wyvern-poison', 15, '7d6'], ['purple-worm-poison', 19, '12d6'], ['drow-poison', 13, undefined]])) {
    const a = actOf(id, 'use');
    assert.deepEqual([a.eff.dur, a.eff.acts[0].next, a.eff.acts[0].save.dc, a.eff.acts[0].dmg?.[0].d], ['disp', true, dc, d], id);
    assert.deepEqual([a.save, a.dmg], [undefined, undefined], `${id}: само смазывание никого не ранит`);
  }
  const b = actOf('basic-poison', 'use').eff;
  assert.deepEqual([b.dur, b.acts[0].next, b.acts[0].save.dc], ['1 min', undefined, 10]);
});

test('яды, которые вдыхают, пьют и трогают (DMG 258): спасбросок и состояния в самой кнопке', () => {
  for (const [id, a, dc, cond] of /** @type {[string, string, number, string[]][]} */ ([
    ['oil-of-taggit', 'use', 13, ['poisoned', 'unconscious']], ['essence-of-ether', 'use', 15, ['poisoned', 'unconscious']], ['malice', 'use', 15, ['poisoned', 'blinded']],
    ['carrion-crawler-mucus', 'use', 13, ['poisoned', 'paralyzed']], ['truth-serum', 'use', 11, ['poisoned']], ['assassins-blood', 'use', 10, ['poisoned']], ['pale-tincture', 'use', 16, ['poisoned']],
    ['torpor', 'v1', 15, ['poisoned', 'incapacitated']], ['eyescratch', 'v1', 14, ['poisoned', 'blinded']], ['bizas-breath', 'v1', 16, ['poisoned']], ['zabou', 'v1', 10, ['poisoned']],
  ])) {
    const x = actOf(id, a);
    assert.deepEqual([x.save.ab, x.save.dc, x.cond.map((/** @type {any} */ c) => c.id)], ['con', dc, cond], id);
  }
  for (const [id, a, dc] of /** @type {[string, string, number][]} */ ([['burnt-othur-fumes', 'use', 13], ['midnight-tears', 'use', 17], ['ivanas-whisper', 'v1', 18], ['dust-of-the-mummy', 'v1', 12], ['thessaltoxin', 'v1', 15]])) assert.equal(actOf(id, a).save.dc, dc, id);
});

// ——— травы и дозы ———

test('травы и дозы: эффект сам ложится на лист, доза уходит из сумки', () => {
  /** @type {[string, (s: any, h: any) => boolean][]} */
  const T = [
    ['black-sap', (s) => s.defense.cimm.includes('charmed') && s.defense.cimm.includes('frightened')], ['muroosa-balm', (s) => JSON.stringify(s).includes('"fire"')],
    ['ryath-root', (s, h) => h.state.hp.temp === 2], ['theki-root', () => true], ['soothsalts', () => true], ['sinda-berries-10', () => true],
  ];
  for (const [id, ok] of T) {
    const { h } = put(hero(), id);
    const r = press(h, `${id}-v1`).hero;
    assert.equal(r.bag.items.length, 0, id);
    assert.ok(ok(sheet(r), r), id);
  }
  const hurt = put(hero((x) => { x.state.hp.cur = 5; }), 'menga-leaves-1-ounce').h;
  assert.equal(press(hurt, 'menga-leaves-1-ounce-v1').hero.state.hp.cur, 6);
});

// ——— взрывчатка ———

test('взрывчатка: урон, радиус и сложность по книгам; связка динамита тратит столько шашек, сколько связали', () => {
  for (const [id, dc, d, t, size] of /** @type {[string, number, string, string, number][]} */ ([
    ['catapult-munition', 14, '10d6', 'fire', 15], ['explosive-seed', 10, '1d8', 'blunt', 5], ['gunpowder-horn', 12, '3d6', 'fire', 10], ['gunpowder-keg', 12, '7d6', 'fire', 10], ['dynamite-stick', 12, '3d6', 'blunt', 5],
  ])) {
    const a = actOf(id, 'v1');
    assert.deepEqual([a.save, a.dmg, a.area.size], [{ ab: 'dex', dc, half: true }, [{ d, t }], size], id);
  }
  const three = actOf('dynamite-stick', 'v3');
  assert.deepEqual([three.pay, three.dmg[0].d, three.area.size], [[{ item: 3 }], '5d6', 15]);
});

// ——— описания ———

test('описания снаряжения — по правилам 2014, а не 2024', () => {
  // признаки другой редакции: спасбросок вместо броска атаки у склянок, преимущество от духов и одеяла, Сл у инструментов «применить»
  for (const id of ['net', 'alchemists-fire', 'acid-vial', 'holy-water', 'oil-flask']) assert.doesNotMatch(String(itemTexts[id].f), /Сл = 8|Сл 8/, id);
  for (const id of ['perfume', 'blanket', 'bedroll', 'pole']) assert.doesNotMatch(`${itemTexts[id].s} ${itemTexts[id].f}`, /преимуществ|автоматически/, id);
  for (const id of ['chain', 'iron-spikes', 'string', 'bell']) assert.doesNotMatch(String(itemTexts[id].f), /«Использовать»|применив предмет/, id);
});
