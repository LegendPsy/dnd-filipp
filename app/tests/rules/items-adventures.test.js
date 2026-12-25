// Последняя сверка вещей из приключений (ведомость items-adventures, 2026-12-25): по проверке на каждую исправленную семью и на каждое
// новое слово ядра. Числа — из английских книг. Данные: rules/2014/items/check-adv.js. Каждую кнопку каждой вещи
// нажимает items-books.test.js.

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { rules2014 } from '../../rules/2014/index.js';
import { makeRules } from '../../engine/format/check.js';
import { checkHero } from '../../engine/format/hero.js';
import { apply } from '../../engine/core/apply.js';
import { derive } from '../../engine/core/derive.js';
import { FIXTURE } from '../../stand/sheet/fixture.js';
import { AROUND } from '../../engine/core/offers.js';
import { TRIGGERS } from '../../engine/format/dict.js';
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
const has = (/** @type {any} */ s, /** @type {string} */ act) => s.acts.find((/** @type {any} */ a) => a.id === act);
const attackOf = (/** @type {any} */ h, /** @type {string} */ uid) => sheet(h).attacks.find((/** @type {any} */ a) => a.uid === uid);

const mod = (/** @type {string} */ id, /** @type {string} */ k, /** @type {any} */ iff = undefined) => (rec(id).mods || []).find((/** @type {any} */ m) => m.k === k && (iff === undefined || m.if === iff));

// ——— новое слово ядра ———

test('«союзник провалил спасбросок»: на это отвечает драгоценность', () => {
  assert.ok(TRIGGERS['ally-fail']);
  assert.ok(AROUND.includes('ally-fail'));
  for (const st of ['awakened', 'exalted']) {
    const a = actOf(`jewel-of-three-prayers-${st}`, 'v3');
    assert.deepEqual([a.cost, a.when, a.range], ['reaction', 'ally-fail', 60]);
  }
  assert.deepEqual(['dormant', 'awakened', 'exalted'].map((x) => rec(`jewel-of-three-prayers-${x}`).magic.charges.max), [3, 5, 7]);
});

// ——— оружие ———

test('оружие, которое бьёт не своей обычной костью или не своим видом урона', () => {
  for (const [id, d, t] of [['dawnbringer', '1d8', 'rad'], ['sunsword', '1d8', 'rad'], ['ranseur-of-torture', '2d10', 'pierce'], ['scourge-of-shadow', '3d4', 'slash'], ['ruby-rod-of-asmodeus', '1d8', 'necro'], ['true-ice-shards-dagger', '1d6', 'cold'], ['true-ice-shards-rapier', '1d8', 'cold'], ['gurts-greataxe', '3d12', 'slash']]) {
    assert.deepEqual([rec(id).weapon.d, rec(id).weapon.t], [d, t], id);
  }
  assert.ok(rec('windvane').weapon.props.includes('finesse'));
});

test('меч без настройки слабее: +1, а с настройкой +2', () => {
  const free = put(hero(), 'hazirawn', { slot: 'main' }), own = put(hero(), 'hazirawn', { slot: 'main', att: true });
  assert.equal(attackOf(own.h, own.uid).hit - attackOf(free.h, free.uid).hit, 1);
  assert.equal(mod('hazirawn', 'dmg.dice.weapon', 'gear:hazirawn').v, '1d6');
});

test('оружие Харизмой: берётся лучшая характеристика', () => {
  const plain = put(hero(), 'greatsword', { slot: 'both' }), wild = put(hero(), 'snicker-snack', { slot: 'both', att: true });
  // чародей не владеет двуручным мечом и слаб: Харизма, владение и +3
  assert.ok(attackOf(wild.h, wild.uid).hit >= attackOf(plain.h, plain.uid).hit + 6);
});

test('метнули предательское копьё: лишняя кость, возвращается, другому оружию мешает', () => {
  for (const id of ['javelin-of-backbiting', 'spear-of-backbiting', 'stygian-spear']) {
    assert.ok(mod(id, 'weapon.returns'), id);
    assert.equal(mod(id, 'dmg.dice.weapon', `with:${id} & atk:throw`).v, '1d6', id);
    assert.ok(rec(id).curse.mods.some((/** @type {any} */ m) => m.k === 'dis.attack'), id);
  }
  assert.ok(!(rec('stygian-spear').mods || []).some((/** @type {any} */ m) => m.t === 'poi'), 'яд только в проклятии');
});

test('руидий: порча кнопкой, у оружия нет +2, пока руидий цел', () => {
  // провалили спасбросок — одна кнопка сама ставит ступень истощения
  for (const [id, dc] of /** @type {[string, number][]} */ ([['ruidium-armor', 15], ['ruidium-weapon', 20], ['ruidium-shield', 20], ['ring-of-red-fury', 20]])) {
    assert.equal(actOf(id, 'v1').exh, 1, id);
    assert.match(actOf(id, 'v1').note, new RegExp(`Сл ${dc}`), id);
  }
  assert.equal(mod('ruidium-weapon', 'atk.weapon'), undefined);
  assert.equal(mod('ruidium-weapon', 'dmg.dice.weapon').v, '2d6');
});

// ——— кнопки с уроном ———

test('урон и спасброски новых кнопок — из книг', () => {
  /** @type {[string, string, string, number, string][]} */
  const T = [
    ['staff-of-ruling', 'boom6', 'dex', 15, '6d6'], ['staff-of-ruling', 'boom10', 'dex', 15, '10d6'], ['staff-of-the-forgotten-one', 'v2', 'dex', 18, '24d10'],
    ['ruby-rod-of-asmodeus', 'v2', 'dex', 18, '12d8'], ['ruby-rod-of-asmodeus', 'v3', 'con', 19, '12d8'], ['ruby-rod-of-asmodeus', 'v4', 'dex', 19, '12d10'],
    ['smokepowder', 'v1', 'dex', 12, '1d6'], ['smokepowder', 'v2', 'dex', 12, '9d6'], ['ythryn-mythallar', 'v3', 'con', 22, '20d10 + 70'],
    ['jewel-of-three-prayers-exalted', 'v4', 'con', 18, '4d10'], ['flying-citadel-helm', 'v2', 'dex', 20, '6d12'],
  ];
  for (const [id, a, ab, dc, d] of T) {
    const x = actOf(id, a) || rec(id).acts.flatMap((/** @type {any} */ y) => y.eff?.acts || []).find((/** @type {any} */ y) => y.id === `${id}-${a}`);
    assert.deepEqual([x?.save.ab, x?.save.dc, x?.dmg[0].d], [ab, dc, d], `${id} ${a}`);
  }
  // урон самому герою: хиты снимает приложение, спасбросок назван словами
  for (const [id, a, dc, d] of /** @type {[string, string, number, string][]} */ ([['scorpion-armor', 'v1', 15, '10d10 + 45'], ['shard-solitaire-ruby', 'burn', 16, '3d10'], ['infernal-puzzle-box', 'v2', 18, '12d6']])) {
    const x = actOf(id, a) || rec(id).acts.flatMap((/** @type {any} */ y) => y.eff?.acts || []).find((/** @type {any} */ y) => y.id === `${id}-${a}`);
    assert.equal(x?.hurts?.d, d, `${id} ${a}`);
    assert.match(x.note, new RegExp(`Сл ${dc}`), `${id} ${a}`);
  }
});

test('порох: пакетик ушёл из сумки, урон брошен', () => {
  const { h } = put(hero(), 'smokepowder');
  assert.equal(press(h, 'smokepowder-v1').hero.bag.items.length, 0);
});

// ——— заклинания вещей ———

test('заклинание вещи: цена хода, заряды и Сл как в книге', () => {
  /** @type {[string, string, any][]} */
  const T = [
    ['staff-of-defense', 'cast-shield', { cost: 'action' }], ['watchful-helm', 'cast-see-invisibility', { cost: 'bonus' }], ['radiance', 'cast-enhance-ability', { cost: 'bonus' }],
    ['witchlight-watch', 'b4', { spell: 'message' }], ['rod-of-seven-parts', 'cast-reverse-gravity', { cost: 'action', dc: 18, pay: [{ charges: 1 }] }],
    ['ring-of-collecting', 'cast-leomunds-tiny-hut', { cost: 'action' }], ['tloques-berserker-battleaxe', 'cast-burning-hands', { slot: 'n' }],
  ];
  for (const [id, a, want] of T) for (const [k, v] of Object.entries(want)) assert.deepEqual(actOf(id, a)[k], v, `${id} ${a} ${k}`);
});

test('зелье контроля разума: выпили — на раунд появляется заклинание подчинения', () => {
  const { h } = put(hero(), 'potion-of-mind-control-beast');
  const r = press(h, 'potion-of-mind-control-beast-use').hero;
  assert.equal(r.bag.items.length, 0);
  assert.ok(has(sheet(r), 'potion-of-mind-control-beast-cast'));
});

// ——— вещи, которые меняют лист ———

test('доспех скорпиона и щит дракона поднимают инициативу, шкура демона не шумит', () => {
  const s0 = sheet(hero());
  const init = (/** @type {any} */ s) => s.init?.v ?? s.init;
  assert.equal(init(sheet(put(hero(), 'scorpion-armor', { slot: 'armor', att: true }).h)) - init(s0), 5);
  assert.equal(init(sheet(put(hero(), 'silver-dragon-shield', { slot: 'shield' }).h)) - init(s0), 2);
  assert.ok(mod('demon-skin', 'stealth.armor'));
});

test('флакон мыслей заряжается на закате, крылья не возвращают заряды сами', () => {
  assert.deepEqual(actOf('vial-of-thought-capture', 'b1').use, { n: 3, on: 'dusk' });
  assert.equal(rec('wingwear').magic.charges.on, undefined);
});

// ——— тексты ———

test('описания вещей обращаются на «вы»', () => {
  const bad = Object.entries(itemTexts).filter(([, t]) => /(^|[^а-яё])(ты|тебе|тебя|тобой|твой|твоя|твои|твоего)(?![а-яё])/i.test(`${t.s} ${t.f} ${t.c || ''}`));
  assert.deepEqual(bad.map(([id]) => id), []);
});
