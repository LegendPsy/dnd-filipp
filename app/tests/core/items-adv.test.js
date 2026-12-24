// Преимущество от волшебных вещей (adv.js, 2026-12-18): у ~100 вещей преимущество было только в тексте, теперь оно в данных.
// Без условия — включается само; с условием, которого лист не знает, — лоток спрашивает «Да / Нет» (подсказка с ask).
// Тестовый герой — чародей-тифлинг 5 уровня (stand/sheet/fixture.js).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync } from 'node:fs';
import { rules2014 } from '../../rules/2014/index.js';
import { ADV, ADV_TEXT } from '../../rules/2014/items/adv.js';
import { makeRules } from '../../engine/format/check.js';
import { checkHero } from '../../engine/format/hero.js';
import { apply } from '../../engine/core/apply.js';
import { derive } from '../../engine/core/derive.js';
import { rollInfo } from '../../engine/core/rolls.js';
import { FIXTURE } from '../../stand/sheet/fixture.js';

const real = rules2014();
/** @param {any[]} have @param {any[]} add */
const join = (have, add) => [...have, ...add.filter((x) => !have.some((h) => h.id === x.id))];
const rules = makeRules({ ...real, races: join(FIXTURE.races, real.races || []), backgrounds: join(real.backgrounds || [], FIXTURE.backgrounds), items: join(real.items || [], FIXTURE.items) });
const hero = () => { const h = structuredClone(FIXTURE.hero); h.bag.money = {}; h.bag.items = []; return h; };

/** @param {any} h @param {any} cmd */
const run = (h, cmd) => {
  const r = apply(h, cmd, rules);
  assert.equal(r.no, undefined, JSON.stringify(r.no));
  assert.deepEqual(checkHero(r.hero, rules), []);
  return r;
};
/** @param {any} h @param {string} id @param {{base?:string, slot?:string, att?:boolean}} [o] */
const put = (h, id, o = {}) => {
  let r = run(h, { t: 'item.add', id, ...(o.base ? { base: o.base } : {}) });
  const uid = r.out?.uid ?? r.hero.bag.items.at(-1).uid;
  if (o.slot) r = run(r.hero, { t: 'item.wear', uid, slot: o.slot });
  if (o.att) r = run(r.hero, { t: 'item.attune', uid, on: true });
  return { h: r.hero, uid };
};
/** @param {any} h */
const sheet = (h) => derive(h, rules);
/** Кнопка вещи по названию. @param {any} h @param {string} uid @param {string} n */
const actOf = (h, uid, n) => {
  const a = sheet(h).acts.find((/** @type {any} */ x) => x.item === uid && x.n === n);
  assert.ok(a, `нет кнопки «${n}»`);
  return a;
};
/** Подсказка-вопрос к броску. @param {any} s @param {any} q @param {string} k */
const askOf = (s, q, k) => rollInfo(s, q).hints.find((/** @type {any} */ h) => h.k === k);

// тексты вещей: в каком описании есть слово «преимущество»
/** @type {Record<string, any>} */
const TEXT = {};
const dir = new URL('../../texts/ru/items/', import.meta.url);
for (const f of readdirSync(dir)) for (const v of Object.values(await import(new URL(f, dir).href))) if (v && typeof v === 'object') Object.assign(TEXT, v);

test('каждая волшебная вещь со словом «преимущество» в описании даёт его данными или названа в ADV_TEXT с причиной', () => {
  const has = (/** @type {any} */ it) => /"(adv|dis)\.[a-z]|"adv":true/.test(JSON.stringify([it.mods || [], it.acts || [], it.curse || null]));
  const lost = real.items.filter((/** @type {any} */ it) => it.magic && /преимуществ/i.test(TEXT[it.id]?.f || TEXT[it.id]?.s || '') && !has(it) && !ADV_TEXT[it.id]).map((/** @type {any} */ it) => it.id);
  assert.deepEqual(lost, [], 'новая вещь с преимуществом в тексте: внесите её в adv.js или в ADV_TEXT');
  const ids = new Set(real.items.map((/** @type {any} */ i) => i.id));
  for (const id of [...Object.keys(ADV), ...Object.keys(ADV_TEXT)]) assert.ok(ids.has(id), `нет вещи ${id}`);
  for (const [id, why] of Object.entries(ADV_TEXT)) assert.ok(why.length > 5, `${id}: нет причины`);
});

test('Жезл бдительности (DMG 196) в руке: инициатива и Восприятие с преимуществом сами, без вопроса', () => {
  const s0 = sheet(hero());
  assert.equal(rollInfo(s0, { kind: 'init' }).adv, 0);
  const a = put(hero(), 'rod-of-alertness', { slot: 'main', att: true });
  const s = sheet(a.h);
  assert.equal(rollInfo(s, { kind: 'init' }).adv, 1);
  assert.equal(rollInfo(s, { kind: 'skill', skill: 'perception' }).adv, 1);
  assert.equal(rollInfo(s, { kind: 'skill', skill: 'stealth' }).adv, 0);
});

test('Доспех из драконьей чешуи (DMG 165): против дыхания и Жуткого присутствия — вопрос, «Да» даёт преимущество', () => {
  const a = put(hero(), 'red-dragon-scale-mail', { slot: 'armor', att: true });
  const s = sheet(a.h);
  // чешуйчатый доспех, а чародей им не владеет: у Силы и Ловкости помеха, поэтому смотрим Мудрость (Жуткое присутствие)
  assert.equal(rollInfo(s, { kind: 'save', ab: 'dex' }).adv, -1);
  /** @type {any} */
  const q = { kind: 'save', ab: 'wis' };
  assert.equal(rollInfo(s, q).adv, 0, 'молча не включается');
  const h = askOf(s, q, 'adv.save');
  assert.ok(h, 'лоток спрашивает');
  assert.equal(rollInfo(s, { ...q, yes: h.ask }).adv, 1);
});

test('Пояс дварфов (DMG 155): Убеждение с дварфами и спасброски против яда — вопросом', () => {
  const a = put(hero(), 'belt-of-dwarvenkind', { slot: 'belt', att: true });
  const s = sheet(a.h);
  /** @type {any} */
  const q = { kind: 'skill', skill: 'persuasion' };
  const h = askOf(s, q, 'adv.skill-persuasion');
  assert.ok(h);
  assert.equal(rollInfo(s, q).adv, 0);
  assert.equal(rollInfo(s, { ...q, yes: h.ask }).adv, 1);
  assert.ok(askOf(s, { kind: 'save', ab: 'con' }, 'adv.save'));
});

test('Пояс без настройки не работает', () => {
  const a = put(hero(), 'belt-of-dwarvenkind', { slot: 'belt' });
  assert.equal(askOf(sheet(a.h), { kind: 'skill', skill: 'persuasion' }, 'adv.skill-persuasion'), undefined);
});

test('Зелье преимущества (XGE 136): выпил — одна атака, проверка или спасбросок с преимуществом', () => {
  const a = put(hero(), 'potion-of-advantage');
  const r = run(a.h, { t: 'use', act: actOf(a.h, a.uid, 'Выпить').id });
  // бросок выбирает игрок (тред 2026-12-19): само не встаёт, «Добавить» в лотке ставит его в бросок
  assert.equal(rollInfo(sheet(r.hero), { kind: 'save', ab: 'wis' }).adv, 0);
  const s = sheet(run(r.hero, { t: 'eff.spend', id: 'potion-of-advantage-use' }).hero);
  assert.equal(rollInfo(s, { kind: 'save', ab: 'wis' }).adv, 1);
  assert.equal(rollInfo(s, { kind: 'skill', skill: 'arcana' }).adv, 1);
});

test('Кольцо красной ярости (CRCotN): иммунитеты и преимущество Силы только в ярости', () => {
  const a = put(hero(), 'ring-of-red-fury', { slot: 'ring1', att: true });
  const s0 = sheet(a.h);
  assert.equal(rollInfo(s0, { kind: 'save', ab: 'str' }).adv, 0);
  const r = run(a.h, { t: 'use', act: actOf(a.h, a.uid, 'Ярость руидия').id });
  const s = sheet(r.hero);
  assert.equal(rollInfo(s, { kind: 'save', ab: 'str' }).adv, 1);
  assert.equal(rollInfo(s, { kind: 'skill', skill: 'athletics' }).adv, 1);
});

test('Поножи визга: помеха на спасброски от испуга — вопросом, «Да» даёт помеху', () => {
  const a = put(hero(), 'shrieking-greaves', { slot: 'feet', att: true });
  const s = sheet(a.h);
  /** @type {any} */
  const q = { kind: 'save', ab: 'wis' };
  const h = askOf(s, q, 'dis.save');
  assert.ok(h);
  assert.equal(rollInfo(s, { ...q, yes: h.ask }).adv, -1);
});
