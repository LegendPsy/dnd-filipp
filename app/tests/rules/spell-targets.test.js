// Сверка заклинаний с книгами (очередь сверки ядра, часть 1, 2026-12-24): на что действует заклинание, когда бросается
// его урон, что повторяется каждый ход без новой ячейки, сроки и концентрация от старшей ячейки, урон себе.
// Источники: SRD 5.1 (app/srd/5.1) и английские оригиналы XGE, TCE, SCAG, FTD, AI; в кавычках короткие цитаты.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { apply } from '../../engine/core/apply.js';
import { derive } from '../../engine/core/derive.js';
import { allSpellsSorcerer } from './meta-helpers.js';

const { rules, hero } = allSpellsSorcerer();
const spell = (/** @type {string} */ id) => /** @type {any} */ (rules.spells.get(id));
const src = () => 9;

/** Команда без вопросов. @param {any} h @param {any} cmd */
function run(h, cmd) {
  const r = apply(h, cmd, rules, { src });
  assert.equal(r.no, undefined, `${cmd.t} ${cmd.spell || cmd.act || cmd.with || ''}: отказ «${r.no?.n}»`);
  return r;
}

/** Команда; на вопросы ядра отвечает ответом из opts, иначе первым вариантом. @param {any} h @param {any} cmd */
function go(h, cmd) {
  const c = { ...cmd, opts: { ...(cmd.opts || {}) } };
  for (let i = 0; i < 9; i++) {
    if (!Object.keys(c.opts).length) delete c.opts;
    const r = apply(h, c, rules, { src });
    const need = r.no?.need;
    if (!need?.from?.length) return run(h, c);
    c.opts = c.opts || {};
    if (need.field === 'slot') c.slot = need.from[0]; else c.opts[need.field] = need.from[0];
  }
  throw new Error(`${cmd.spell || cmd.act}: вопросы не кончаются`);
}

/** Герой в бою в начале своего хода; в сумке — вещи items: {id, eq}. @param {Array<{id: string, eq?: string}>} [items] */
function inFight(items = []) {
  let h = structuredClone(hero);
  h.bag.money = { gp: 100 }; // на авторский сбор (Выверенная стрела)
  for (const x of items) {
    h = run(h, { t: 'item.add', id: x.id }).hero;
    const it = h.bag.items.find((/** @type {any} */ y) => y.id === x.id);
    if (x.eq) it.eq = x.eq; else delete it.eq;
  }
  h = run(h, { t: 'fight.start' }).hero;
  return run(h, { t: 'turn.start' }).hero;
}
const nextTurn = (/** @type {any} */ h) => run(run(h, { t: 'turn.end' }).hero, { t: 'turn.start' }).hero;
const uid = (/** @type {any} */ h, /** @type {string} */ id) => h.bag.items.find((/** @type {any} */ x) => x.id === id).uid;
const row = (/** @type {any} */ h, /** @type {string} */ id) => derive(h, rules).attacks.find((/** @type {any} */ a) => a.with === id || a.base === id);
const rolls = (/** @type {any} */ r, /** @type {string[]} */ ids) => ids.map((id) => r.hero.log.find((/** @type {any} */ e) => e.id === id)).filter(Boolean);
const LONG = [{ id: 'longsword', eq: 'main' }, { id: 'dagger', eq: 'off' }];

// ——— на какое оружие ———

test('Магическое, Стихийное, Священное оружие усиливают ОДНО выбранное оружие, а не всё в руках', () => {
  for (const id of ['magic-weapon', 'elemental-weapon', 'holy-weapon']) {
    const h0 = inFight(LONG);
    const before = { l: row(h0, 'longsword'), d: row(h0, 'dagger') };
    const h = go(h0, { t: 'cast', spell: id, slot: spell(id).lvl, opts: { uid: uid(h0, 'longsword') } }).hero;
    const text = (/** @type {any} */ r) => JSON.stringify([r.hit, r.dmg, r.extra]);
    assert.notEqual(text(row(h, 'longsword')), text(before.l), `${id}: меч усилен`);
    assert.equal(text(row(h, 'dagger')), text(before.d), `${id}: кинжал тот же`);
    // «на оружие другого существа»: у героя не меняется ничего, а заклинание держится
    const o = go(h0, { t: 'cast', spell: id, slot: spell(id).lvl, opts: { uid: 'other' } }).hero;
    assert.equal(text(row(o, 'longsword')), text(before.l), `${id}: чужое оружие, свой меч тот же`);
  }
});

test('«a nonmagical weapon»: на уже волшебное оружие Магическое и Стихийное не ложатся; Священное ложится', () => {
  const plus = [...rules.items.values()].find((/** @type {any} */ x) => x.id === 'longsword-1' || (x.weapon && x.magic !== undefined && /\+1/.test(x.n || '')));
  const need = (/** @type {string} */ id, /** @type {any} */ h) => apply(h, { t: 'cast', spell: id, slot: spell(id).lvl, opts: { type: 'cold' } }, rules, { src }).no?.need;
  const only = need('magic-weapon', inFight(LONG));
  assert.deepEqual(only.field, 'uid');
  if (plus) {
    const h = inFight([{ id: /** @type {any} */ (plus).id, eq: 'main' }]);
    for (const id of ['magic-weapon', 'elemental-weapon']) assert.ok(!(need(id, h)?.from || []).includes(uid(h, /** @type {any} */ (plus).id)), `${id}: волшебное не предложено`);
  }
  assert.deepEqual(spell('magic-weapon').eff.weapon, { not: 'magic', other: true });
  assert.deepEqual(spell('elemental-weapon').eff.weapon, { not: 'magic', other: true });
  assert.deepEqual(spell('holy-weapon').eff.weapon, { other: true });
});

test('Дубинка: «the wood of a club or quarterstaff you are holding», и это оружие становится волшебным', () => {
  assert.deepEqual(spell('shillelagh').eff.weapon, { only: ['club', 'quarterstaff'] });
  const no = apply(inFight(LONG), { t: 'cast', spell: 'shillelagh' }, rules, { src }).no;
  assert.equal(no?.code, 'need-weapon');
  const h = go(inFight([{ id: 'club', eq: 'main' }, { id: 'dagger', eq: 'off' }]), { t: 'cast', spell: 'shillelagh' }).hero;
  assert.match(JSON.stringify(row(h, 'club').dmg), /d8/);
  assert.match(JSON.stringify(row(h, 'dagger').dmg), /d4/);
});

test('Пылающие стрелы: стрелы и болты, а не пули, иглы и метательное', () => {
  const m = spell('flame-arrows').eff.mods.find((/** @type {any} */ x) => x.k.startsWith('dmg.dice'));
  assert.deepEqual(m.if.replace('with:', '').split('|').sort(), ['hand-crossbow', 'heavy-crossbow', 'light-crossbow', 'longbow', 'shortbow']);
  for (const id of m.if.replace('with:', '').split('|')) assert.ok(/** @type {any} */ (rules.items.get(id))?.weapon, id);
});

// ——— когда бросается урон ———

/** Урон или лечение наступают ПОТОМ (своим действием, от призванного, от ловушки): при накладывании не бросается ничего. */
const NOT_NOW = ['melfs-minute-meteors', 'produce-flame', 'flaming-sphere', 'dust-devil', 'guardian-of-faith', 'mordenkainens-faithful-hound', 'healing-spirit', 'bigbys-hand',
  'flame-blade', 'shadow-blade', 'zephyr-strike', 'dragons-breath', 'cordon-of-arrows', 'tashas-caustic-brew', 'ashardalons-stride', 'aura-of-vitality',
  'spirit-shroud', 'hunger-of-hadar', 'fire-shield', 'phantasmal-killer', 'weird', 'guardian-of-nature', 'wrath-of-nature', 'delayed-blast-fireball',
  'investiture-of-flame', 'investiture-of-ice', 'investiture-of-stone', 'investiture-of-wind', 'crown-of-stars', 'illusory-dragon',
  'armor-of-agathys', 'shadow-of-moil', 'phantasmal-force', 'elemental-bane', 'plane-shift', 'holy-aura', 'sanctuary', 'forcecage'];

test('урон, который наступает потом, при накладывании не бросается', () => {
  for (const id of NOT_NOW) {
    const r = go(inFight(), { t: 'cast', spell: id, slot: spell(id).lvl || undefined });
    const bad = rolls(r, r.out.cast.rolls || []).filter((/** @type {any} */ e) => ['dmg', 'attack', 'heal'].includes(e.kind));
    assert.deepEqual(bad.map((/** @type {any} */ e) => e.kind), [], id);
  }
});

test('Знак защиты и Силок: сработали потом, а не когда их чертят', () => {
  for (const id of ['glyph-of-warding', 'snare']) {
    assert.equal(spell(id).dmg, undefined, id);
    assert.equal(spell(id).save, undefined, id);
    assert.equal(spell(id).eff.acts[0].cost, 'free', id);
  }
});

/** Действия, пока заклинание держится: [заклинание, действие, цена хода, кости или null]. Ячейка второй раз не тратится. */
const AGAIN = /** @type {Array<[string, string, string, string|null]>} */ ([
  ['produce-flame', 'produce-flame-throw', 'action', null], ['witch-bolt', 'witch-bolt-more', 'action', '1d12'],
  ['flame-blade', 'flame-blade-hit', 'action', '3d6'], ['dragons-breath', 'dragons-breath-blow', 'action', '3d6'], ['heat-metal', 'heat-metal-more', 'bonus', '2d8'],
  ['maximilians-earthen-grasp', 'maximilians-earthen-grasp-crush', 'action', '2d6'], ['vampiric-touch', 'vampiric-touch-more', 'action', '3d6'],
  ['call-lightning', 'call-lightning-more', 'action', '3d10'], ['melfs-minute-meteors', 'melfs-minute-meteors-more', 'bonus', '2d6'],
  ['storm-sphere', 'storm-sphere-bolt', 'bonus', '4d6'], ['enervation', 'enervation-more', 'action', '4d8'], ['wall-of-light', 'wall-of-light-ray', 'action', '4d8'],
  ['sunbeam', 'sunbeam-more', 'action', '6d8'], ['wrath-of-nature', 'wrath-of-nature-rock', 'bonus', '3d8'], ['crown-of-stars', 'crown-of-stars-shot', 'bonus', '4d12'],
  ['investiture-of-flame', 'investiture-of-flame-line', 'action', '4d8'], ['investiture-of-ice', 'investiture-of-ice-cone', 'action', '4d6'],
  ['investiture-of-wind', 'investiture-of-wind-gust', 'action', '2d10'], ['draconic-transformation', 'draconic-transformation-breath', 'bonus', '6d8'],
  ['illusory-dragon', 'illusory-dragon-breath', 'bonus', '7d6'], ['blade-of-disaster', 'blade-of-disaster-more', 'bonus', '4d12'], ['grasping-vine', 'grasping-vine-more', 'bonus', null],
  ['far-step', 'far-step-more', 'bonus', null],
]);

test('повтор каждый ход: своё действие нужной цены, без новой ячейки, кости по книге', () => {
  for (const [id, act, cost, dice] of AGAIN) {
    const lvl = spell(id).lvl;
    const c = go(inFight(), { t: 'cast', spell: id, slot: lvl || undefined });
    // первый урон сразу, без действия (Обессиливание): дальше по своей цене
    const first = /** @type {any} */ (rules.acts.get(act)).a.first === 'free';
    const h = nextTurn(first ? go(c.hero, { t: 'use', act }).hero : c.hero);
    const v = derive(h, rules).acts.find((/** @type {any} */ a) => a.id === act);
    assert.ok(v, `${id}: действия «${act}» нет на листе`);
    assert.equal(v.cost, cost, `${act}: цена хода`);
    const slots = JSON.stringify(h.state.slots ?? h.state.res);
    const u = go(h, { t: 'use', act });
    assert.equal(JSON.stringify(u.hero.state.slots ?? u.hero.state.res), slots, `${act}: ячейка второй раз не тратится`);
    if (dice) {
      const e = rolls(u, u.out.use.rolls).find((/** @type {any} */ x) => x.kind === 'dmg');
      const [n, d] = dice.split('d').map(Number);
      assert.deepEqual([e?.dice.length, e?.dice[0]?.d], [n, d], `${act}: кости`);
    }
  }
});

test('действие есть на листе, только пока заклинание держится', () => {
  const has = (/** @type {any} */ h) => derive(h, rules).acts.some((/** @type {any} */ a) => a.id === 'call-lightning-more');
  assert.equal(has(inFight()), false);
  const h = go(inFight(), { t: 'cast', spell: 'call-lightning', slot: 3 }).hero;
  assert.equal(has(h), true);
  // новая концентрация заканчивает прежнее заклинание, вместе с ним и действие
  assert.equal(has(go(nextTurn(h), { t: 'cast', spell: 'fly', slot: 3 }).hero), false);
});

test('Огненный щит: тёплый защищает от холода и жжёт огнём, прохладный наоборот', () => {
  for (const [way, res] of [['fire', 'cold'], ['cold', 'fire']]) {
    const h = go(inFight(), { t: 'cast', spell: 'fire-shield', slot: 4, opts: { way } }).hero;
    const sh = derive(h, rules);
    assert.ok(JSON.stringify(sh.defense.res ?? sh.defense).includes(res), `${way}: сопротивление ${res}`);
    const u = go(h, { t: 'use', act: 'fire-shield-burn' });
    assert.deepEqual(rolls(u, u.out.use.rolls)[0].tags, [way], `${way}: вид урона`);
  }
});

test('Меткий удар: преимущество в СЛЕДУЮЩИЙ ход, а не в ход накладывания', () => {
  assert.equal(spell('true-strike').eff.from, 'next-turn');
  const adv = (/** @type {any} */ h) => JSON.stringify(row(h, 'longsword').adv ?? row(h, 'longsword').mode ?? null);
  const h0 = inFight(LONG);
  const h = go(h0, { t: 'cast', spell: 'true-strike' }).hero;
  assert.equal(adv(h), adv(h0), 'в этот ход преимущества нет');
  assert.ok(nextTurn(h).state.act.some((/** @type {any} */ a) => a.id === 'true-strike'), 'в следующий ход ещё действует');
});

// ——— сроки и концентрация от старшей ячейки ———

test('старшая ячейка: срок и концентрация по книге', () => {
  /** [заклинание, ячейка, срок, концентрация] @type {Array<[string, number, string, boolean]>} */
  const want = [
    ['bestow-curse', 3, '1 min', true], ['bestow-curse', 4, '10 min', true], 
    ['major-image', 5, '10 min', true], ['major-image', 6, 'disp', false],
    ['dominate-beast', 4, '1 min', true], ['dominate-beast', 5, '10 min', true], ['dominate-beast', 6, '1 h', true], ['dominate-beast', 7, '8 h', true],
    ['dominate-person', 6, '10 min', true], ['dominate-person', 7, '1 h', true], ['dominate-person', 8, '8 h', true], ['dominate-monster', 9, '8 h', true],
    ['mass-suggestion', 7, '10 d', false], ['mass-suggestion', 8, '30 d', false], ['mass-suggestion', 9, '366 d', false],
  ];
  for (const [id, slot, dur, conc] of want) {
    const h = go(inFight(), { t: 'cast', spell: id, slot }).hero;
    const a = (h.state.act || []).find((/** @type {any} */ x) => x.id === id);
    const got = a?.left ?? (h.state.conc?.id === id || h.state.conc?.spell === id ? spell(id).dur : undefined);
    assert.equal(got ?? (dur === 'disp' ? 'disp' : undefined), dur, `${id}, ячейка ${slot}: срок`);
    assert.equal(!!h.state.conc, conc, `${id}, ячейка ${slot}: концентрация`);
  }
  // проклятие без концентрации держит на себе цель, не герой: у него остаётся только снятая концентрация
  for (const slot of [5, 7, 9]) assert.ok(!go(inFight(), { t: 'cast', spell: 'bestow-curse', slot }).hero.state.conc, `bestow-curse, ячейка ${slot}: концентрация не нужна`);
  assert.deepEqual(spell('bestow-curse').eff.durUp ?? spell('bestow-curse').durUp, { 4: '10 min', 5: '8 h', 7: '24 h', 9: 'disp' });
  assert.deepEqual(spell('geas').durUp, { 7: '365 d', 9: 'disp' });
  assert.deepEqual(spell('planar-binding').durUp, { 6: '10 d', 7: '30 d', 8: '180 d', 9: '366 d' });
});

// ——— урон себе, цели, крит ———

test('Передача жизни: 4к8 получает сам герой, цель лечится вдвое; Создание гомункула: 2к4 себе', () => {
  const h0 = inFight();
  const r = go(h0, { t: 'cast', spell: 'life-transference', slot: 3 });
  assert.deepEqual([r.out.selfHurt.n, r.out.selfHurt.t], [8, 'necro']); // 4к8 при выпавших двойках
  assert.equal(r.out.given, 16);
  assert.equal(r.hero.state.hp.cur, h0.state.hp.cur - 8);
  assert.deepEqual(spell('create-homunculus').hurts, { d: '2d4', t: 'pierce' });
});

test('каждый удар отдельно: Выверенная стрела и Удар стального ветра бросают атаку на каждую цель', () => {
  assert.equal(go(inFight(LONG), { t: 'cast', spell: 'steel-wind-strike', slot: 5 }).out.cast.rolls.length, 5);
  assert.equal(go(inFight(), { t: 'cast', spell: 'jims-magic-missile', slot: 2 }).out.cast.rolls.length, 4);
  assert.equal(spell('jims-magic-missile').dmg[0].crit, '5d4', '«deals 5d4 force damage instead of rolling damage twice»');
  assert.deepEqual([spell('blade-of-disaster').critAt, spell('blade-of-disaster').dmg[0].crit], [18, '12d12']);
});

test('урон проходит и при успехе спасброска: Раскалённый металл, Ментальная темница', () => {
  for (const id of ['heat-metal', 'mental-prison']) assert.equal(spell(id).save.full, true, id);
});

test('Небесный огонь: старшая ячейка добавляет 1к6 огня ИЛИ излучения на выбор', () => {
  const at = (/** @type {number} */ slot, /** @type {any} */ opts) => { const r = go(inFight(), { t: 'cast', spell: 'flame-strike', slot, opts }); return rolls(r, r.out.cast.rolls).map((/** @type {any} */ e) => [e.dice.length, e.tags[0]]); };
  assert.deepEqual(at(5, {}), [[4, 'fire'], [4, 'rad']]);
  assert.deepEqual(at(7, { type: 'rad' }), [[4, 'fire'], [4, 'rad'], [2, 'rad']]);
});

// ——— действие заклинания на листе не ломается ———

test('каждое действие каждого заклинания нажимается', () => {
  let n = 0;
  for (const s of /** @type {any[]} */ ([...rules.spells.values()])) {
    if (!s.eff?.acts || ['booming-blade', 'green-flame-blade', 'magic-stone', 'glyph-of-warding', 'snare', 'wind-walk'].includes(s.id)) continue;
    // дольше действия в бою не наложить (Благосклонность судьбы: минута)
    const calm = !['action', 'bonus', 'reaction'].includes(s.time);
    const c = go(calm ? structuredClone(hero) : inFight(), { t: 'cast', spell: s.id, slot: s.lvl || undefined });
    const h = calm ? c.hero : nextTurn(c.hero);
    const sh = derive(h, rules);
    for (const a of s.eff.acts) {
      if (a.next || a.cost === 'auto' || a.atk === 'melee-weapon' || !sh.acts.some((/** @type {any} */ x) => x.id === a.id)) continue;
      // «Первородный страж» отмечают вместе с уроном: своя проверка ниже
      if (a.hook === 'void-dmg') { go(h, { t: 'hp.damage', n: 5, type: a.if.slice(5), dodge: true, by: a.id }); n++; continue; }
      // «Быстрый колчан» оплачивает выстрелы: без оружия ядро откажет до оплаты
      go(a.grant ? { ...h, bag: { ...h.bag, items: [...h.bag.items, { uid: 'bow', id: 'longbow' }] } } : h, { t: 'use', act: a.id });
      n++;
    }
  }
  assert.ok(n >= 45, `нажато ${n}`);
});

// ——— полнота списков и заклинания друида, которых не было ———

test('списки заклинаний восьми классов SRD 5.1 целиком есть в приложении', () => {
  const dir = new URL('../../srd/5.1/', import.meta.url);
  const text = fs.readdirSync(dir).filter((f) => f.endsWith('.md')).map((f) => fs.readFileSync(new URL(f, dir), 'utf8')).join('\n');
  const flat = (/** @type {string} */ x) => x.toLowerCase().replace(/’/g, "'");
  const by = new Map(/** @type {any[]} */ ([...rules.spells.values()]).map((s) => [flat(s.en), s]));
  let seen = 0;
  for (const [, cls, body] of text.matchAll(/### (Bard|Cleric|Druid|Paladin|Ranger|Sorcerer|Warlock|Wizard) Spells\n([\s\S]*?)(?=\n### |\n## )/g)) {
    const names = body.split('\n').map((l) => flat(l.replace(/^[-*]\s*/, '').replace(/[_*]/g, '').trim())).filter((l) => l && !l.startsWith('#') && !/level|cantrip/.test(l));
    assert.ok(names.length > 25, cls);
    assert.deepEqual(names.filter((n) => !by.get(n)?.lists.includes(cls.toLowerCase())), [], `${cls}: нет в списке`);
    seen++;
  }
  assert.equal(seen, 8);
});

test('Водоворот, Буря возмездия, Кости земли: что бросается сразу, а что потом', () => {
  const kinds = (/** @type {string} */ id) => { const s = spell(id); const r = go(inFight(), { t: 'cast', spell: id, slot: s.lvl }); return rolls(r, r.out.cast.rolls || []).map((/** @type {any} */ e) => e.tags?.[0]); };
  assert.deepEqual(kinds('maelstrom'), [], '«any creature that starts its turn there»');
  assert.deepEqual(kinds('storm-of-vengeance'), ['snd']);
  assert.deepEqual(kinds('bones-of-the-earth'), [], 'урон только если столбу помешал потолок');
  assert.deepEqual(spell('storm-of-vengeance').eff.acts.map((/** @type {any} */ a) => a.dmg[0].d), ['1d6', '10d6', '2d6', '1d6']);
});

test('Путешествие с ветром: облаком 300 футов полёта, без атак и заклинаний; Животные облики: Большой и меньше, до 4', () => {
  let h = go(structuredClone(hero), { t: 'cast', spell: 'wind-walk', slot: 6 }).hero;
  assert.notEqual(derive(h, rules).speed.fly, 300);
  h = go(h, { t: 'use', act: 'wind-walk-cloud' }).hero;
  assert.equal(derive(h, rules).speed.fly, 300);
  assert.ok(apply(h, { t: 'cast', spell: 'fire-bolt' }, rules, { src }).no, 'облаком не колдуют');
  const need = apply(structuredClone(hero), { t: 'cast', spell: 'animal-shapes', slot: 8, opts: { self: true } }, rules, { src }).no?.need;
  const list = need.from.map((/** @type {string} */ id) => /** @type {any} */ (rules.creatures.get(id)));
  assert.ok(list.length > 20);
  assert.ok(list.every((/** @type {any} */ x) => x.type === 'beast' && x.cr <= 4 && !['huge', 'gargantuan'].includes(x.size)));
  const b = go(structuredClone(hero), { t: 'cast', spell: 'animal-shapes', slot: 8, opts: { self: true, creature: 'brown-bear' } }).hero;
  const sh = derive(b, rules), was = derive(hero, rules);
  assert.equal(sh.mod.cha, was.mod.cha, 'Харизма своя');
  assert.notEqual(sh.mod.str, was.mod.str, 'Сила зверя');
});

test('Первородный страж: пять сопротивлений, реакцией неуязвимость к одному', () => {
  const h = go(inFight(), { t: 'cast', spell: 'primordial-ward', slot: 6 }).hero;
  for (const t of ['acid', 'cold', 'fire', 'elec', 'snd']) assert.ok(derive(h, rules).changes.has?.(`res.${t}`) ?? derive(h, rules).changes.get(`res.${t}`).length, t);
  const im = go(h, { t: 'hp.damage', n: 5, type: 'fire', dodge: true, by: 'primordial-ward-fire' }).hero;
  assert.ok(derive(im, rules).changes.get('imm.fire').length);
  assert.equal(derive(im, rules).changes.get('imm.cold').length, 0);
});
