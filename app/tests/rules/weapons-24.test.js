// Оружие 2024 года (rules/2024/weapons.js, items.js и правила offhand, heavy, armor-untrained, tools, mastery, items в rule.js).
// Числа переписаны руками с английского оригинала (открытые правила 5.2.1, «Снаряжение»), кубики подставлены, итог посчитан руками.
// Каждое правило сыграно при обоих значениях: и на столе 2014, и на столе, который взял правило 2024.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { checkHero } from '../../engine/format/hero.js';
import { MASTERY as NAMES } from '../../engine/format/dict.js';
import { apply } from '../../engine/core/apply.js';
import { derive } from '../../engine/core/derive.js';
import { rollInfo } from '../../engine/core/rolls.js';
import { restPicks } from '../../engine/core/repick.js';
import { tableLeveler } from '../../engine/create/levelup.js';
import { makeTables } from '../../rules/table.js';
import { Log, grow } from '../../tools/mix-walk.js';
import { MASTERY } from '../../rules/2024/weapons.js';
import { blankSorcerer } from './helpers.js';

const T = makeTables(), R = T.of({});
const ON = { 'rule:mastery': '2024' };

/** Кубики по порядку. @param {number[]} vals */
const seq = (vals) => { let i = 0; const f = () => { if (i >= vals.length) throw new Error(`кубиков не хватило: брошено ${i}`); return vals[i++] - 1; }; f.left = () => vals.length - i; return f; };

/**
 * Воин 1 уровня, Сила 16, Ловкость 16 (или как сказано), бонус мастерства +2.
 * @param {any[]} items @param {{mix?: any, kinds?: string[], str?: number, dex?: number, style?: string, lvl?: number, cls?: string}} [o] @returns {any}
 */
function hero(items, o = {}) {
  const h = blankSorcerer('x'), kinds = o.kinds || [];
  h.build.race = 'human-variant';
  h.build.base = { str: (o.str ?? 16) - 1, dex: (o.dex ?? 16) - 1, con: 14, int: 8, wis: 10, cha: 8 };
  h.build.picks = { 'variant-human-asi': { str: 1, dex: 1 }, 'variant-human-feat': 'alert', 'variant-human-skill': 'arcana', 'variant-human-language': 'elvish' };
  h.build.gen = 'manual';
  h.build.lv = [{ cls: 'fighter', hp: 'max', picks: { 'fighter-skills': ['athletics', 'perception'], 'fighter-style': o.style || 'defense', ...(kinds.length ? { 'fighter-mastery': kinds.map((k) => `mastery-${k}`) } : {}) } }];
  for (let l = 2; l <= (o.lvl ?? 1); l++) h.build.lv.push({ cls: 'fighter', hp: 'avg', ...(l === 3 ? { sub: 'champion' } : {}), picks: l === 4 ? { asi: { ab: { con: 2 } }, ...(kinds.length ? { 'fighter-mastery': 'mastery-whip' } : {}) } : {} });
  h.bag.items = items;
  if (o.mix) h.house = { mix: o.mix };
  return h;
}
/** Команды подряд без отказов, все кубики брошены. @param {any} h @param {any[]} cmds @param {number[]} [vals] */
function run(h, cmds, vals = []) {
  const src = seq(vals), A = T.of(h);
  let out = /** @type {any} */ ({});
  for (const cmd of cmds) {
    const r = apply(h, cmd, A, { src });
    assert.ok(!r.no, `${JSON.stringify(cmd)}: ${r.no?.n}`);
    out = r.out; h = r.hero;
  }
  assert.equal(src.left(), 0, 'все подставленные кубики брошены');
  assert.deepEqual(checkHero(h, A), []);
  return { hero: h, out, sheet: derive(h, A) };
}
/** @param {any} h @param {any} cmd */
const no = (h, cmd) => apply(h, cmd, T.of(h), { src: () => 9 }).no;
/** Бой идёт, ход героя. @param {any} h @param {string[]} [foes] */
const fight = (h, foes = []) => run(h, [{ t: 'fight.start' }, { t: 'turn.start' }, ...foes.map((n) => ({ t: 'foe.add', n }))]).hero;
/** Урон, который посчитал лист. @param {any} r */
const total = (r) => r.out.sum?.total ?? 0;
/** @param {any} h @param {string} uid */
const row = (h, uid) => derive(h, T.of(h)).attacks.find((/** @type {any} */ a) => a.uid === uid);
const has = (/** @type {any} */ h, /** @type {string} */ id) => derive(h, T.of(h)).acts.some((/** @type {any} */ a) => a.id === id);

test('таблица: у каждого обычного оружия одно из восьми свойств, как в книге', () => {
  // переписано с таблицы «Оружие» 2024 по порядку
  const BOOK = {
    club: 'slow', dagger: 'nick', greatclub: 'push', handaxe: 'vex', javelin: 'slow', 'light-hammer': 'nick', mace: 'sap', quarterstaff: 'topple', sickle: 'nick', spear: 'sap',
    dart: 'vex', 'light-crossbow': 'slow', shortbow: 'vex', sling: 'slow',
    battleaxe: 'topple', flail: 'sap', glaive: 'graze', greataxe: 'cleave', greatsword: 'graze', halberd: 'cleave', lance: 'topple', longsword: 'sap', maul: 'topple', morningstar: 'sap',
    pike: 'push', rapier: 'vex', scimitar: 'nick', shortsword: 'vex', trident: 'topple', warhammer: 'push', 'war-pick': 'sap', whip: 'slow',
    blowgun: 'vex', 'hand-crossbow': 'vex', 'heavy-crossbow': 'push', longbow: 'slow', musket: 'slow', pistol: 'vex',
  };
  for (const [id, p] of Object.entries(BOOK)) assert.equal(MASTERY[id], p, id);
  const A = T.of(hero([], { mix: ON }));
  for (const id of Object.keys(MASTERY)) assert.equal(A.items.get(id)?.weapon?.mastery, MASTERY[id], id);
  assert.equal(R.items.get('longsword').weapon.mastery, undefined, 'на столе 2014 слова о мастерстве нет ни у одной вещи');
  for (const p of Object.keys(NAMES)) assert.ok(A.options.get(`mastery-${p}`), p);
  // варвару — всё рукопашное, и только оно
  const only = A.choices.get('barbarian-mastery').c.from.only;
  assert.deepEqual([...only].sort(), [...A.items.values()].filter((w) => MASTERY[w.id] && w.weapon.range === 'melee').map((w) => `mastery-${w.id}`).sort());
});

test('сколько видов оружия: столбец таблиц классов 2024', () => {
  const A = T.of(hero([], { mix: ON }));
  const at = (/** @type {string} */ cls, /** @type {number} */ lvl) => Object.entries(A.choices.get(`${cls}-mastery`).c.count).filter(([l]) => Number(l) <= lvl).reduce((n, [, x]) => n + Number(x), 0);
  assert.deepEqual([1, 3, 4, 9, 10, 20].map((l) => at('barbarian', l)), [2, 2, 3, 3, 4, 4]);
  assert.deepEqual([1, 3, 4, 9, 10, 15, 16, 20].map((l) => at('fighter', l)), [3, 3, 4, 4, 5, 5, 6, 6]);
  for (const c of ['paladin', 'ranger', 'rogue']) assert.deepEqual([1, 20].map((l) => at(c, l)), [2, 2], c);
  for (const c of ['bard', 'cleric', 'druid', 'monk', 'sorcerer', 'warlock', 'wizard', 'artificer']) assert.equal(A.choices.has(`${c}-mastery`), false, c);
  for (const c of ['barbarian', 'fighter', 'paladin', 'ranger', 'rogue']) assert.equal(R.choices.has(`${c}-mastery`), false, `${c}: на столе 2014 умения нет`);
});

test('без правила мастерства ничего не меняется: ни строки атаки, ни умений', () => {
  const items = [{ uid: 'm', id: 'greatsword', eq: 'both' }];
  const was = derive(hero(items), R), h = hero(items, { mix: ON });
  const now = derive(h, T.of(h));
  assert.deepEqual(JSON.parse(JSON.stringify(now.attacks)), JSON.parse(JSON.stringify(was.attacks)), 'правило есть, оружие не освоено: бьёте как раньше');
});

test('Задевающее: промах двуручным мечом ранит на модификатор Силы, и ни на что больше', () => {
  const sword = [{ uid: 'm', id: 'greatsword', eq: 'both' }];
  const h = fight(hero(sword, { mix: ON, kinds: ['greatsword', 'longsword', 'dagger'] }));
  assert.equal(row(h, 'm').mastery, 'graze');
  const r = run(h, [{ t: 'attack', with: 'm' }, { t: 'attack', with: 'm', mode: 'miss' }], [2]);
  assert.equal(total(r), 3, JSON.stringify(r.out));
  assert.deepEqual(r.hero.log.at(-1).parts, [{ n: 'модификатор Силы', v: 3 }], 'сказано, откуда число');
  // не освоено — промах это промах
  const plain = run(fight(hero(sword, { mix: ON, kinds: ['longsword', 'dagger', 'mace'] })), [{ t: 'attack', with: 'm' }, { t: 'attack', with: 'm', mode: 'miss' }], [2]);
  assert.equal(total(plain), 0);
});

test('Опрокидывающее: попали — спасбросок Телосложения, Сл 8 + модификатор этой атаки + бонус мастерства', () => {
  const h = fight(hero([{ uid: 'm', id: 'battleaxe', eq: 'main' }], { mix: ON, kinds: ['battleaxe', 'longsword', 'dagger'], str: 16 }));
  const r = run(h, [{ t: 'attack', with: 'm' }, { t: 'attack', with: 'm', mode: 'dmg' }], [15, 5]);
  const add = r.out.adds.find((/** @type {any} */ x) => x.act === 'mastery-topple');
  assert.ok(add, JSON.stringify(r.out));
  assert.deepEqual([add.save.ab, add.save.dc], ['con', 13]);
});

test('Отвлекающее: преимущество на следующую атаку по этой же цели, по другой его нет, и тратится оно один раз', () => {
  const h = fight(hero([{ uid: 'm', id: 'rapier', eq: 'main' }], { mix: ON, kinds: ['rapier', 'longsword', 'dagger'], lvl: 5 }), ['Волк', 'Орк']);
  const [a, b] = h.state.foes.map((/** @type {any} */ f) => f.id);
  const hit = run(h, [{ t: 'attack', with: 'm', foe: a }, { t: 'attack', with: 'm', mode: 'dmg', foe: a }], [15, 5]).hero;
  const other = apply(hit, { t: 'attack', with: 'm', foe: b }, T.of(hit), { src: () => 9 });
  const adv = (/** @type {any} */ x) => x.hero.log.at(-1).adv ?? 0;
  assert.equal(adv(other), 0, 'по другой цели преимущества нет');
  assert.ok(other.hero.state.act.some((/** @type {any} */ x) => x.id === 'mastery-vex'), 'и оно не тратится');
  const same = run(hit, [{ t: 'attack', with: 'm', foe: a }], [3, 17]);
  assert.equal(adv(same), 1);
  assert.equal(same.hero.state.act?.some((/** @type {any} */ x) => x.id === 'mastery-vex') ?? false, false, 'потрачено');
  // попали по двоим: преимущество по каждому своё
  const both = run(hit, [{ t: 'attack', with: 'm', foe: b }, { t: 'attack', with: 'm', mode: 'dmg', foe: b }], [15, 5]).hero;
  assert.deepEqual(both.state.act.filter((/** @type {any} */ x) => x.id === 'mastery-vex').map((/** @type {any} */ x) => x.opts.foe), [a, b]);
  // цель не названа, а врагов двое: сам лист не решает, по кому, и говорит словами
  const who = run(h, [{ t: 'attack', with: 'm' }, { t: 'attack', with: 'm', mode: 'dmg' }], [15, 5]);
  assert.ok(who.out.adds.some((/** @type {any} */ x) => x.act === 'mastery-vex' && x.said));
  assert.ok(!who.hero.state.act?.length);
});

test('Рассекающее: вторая атака бесплатна, тем же оружием, урон без модификатора, раз в ход', () => {
  const h = fight(hero([{ uid: 'm', id: 'greataxe', eq: 'both' }, { uid: 'd', id: 'dagger' }], { mix: ON, kinds: ['greataxe', 'longsword', 'dagger'] }));
  assert.equal(row(h, 'm').dry, '1d12');
  const one = run(h, [{ t: 'attack', with: 'm' }, { t: 'attack', with: 'm', mode: 'dmg' }], [15, 8]);
  assert.equal(total(one), 11);
  const go = run(one.hero, [{ t: 'use', act: 'mastery-cleave' }]).hero;
  assert.ok(no(go, { t: 'attack', with: 'd' }), 'другим оружием нельзя: действие уже потрачено');
  const two = run(go, [{ t: 'attack', with: 'm' }, { t: 'attack', with: 'm', mode: 'dmg' }], [14, 8]);
  assert.equal(total(two), 8, 'кость оружия без +3');
  assert.ok(no(two.hero, { t: 'use', act: 'mastery-cleave' }), 'раз в ход');
  const next = run(two.hero, [{ t: 'turn.end' }, { t: 'turn.start' }, { t: 'attack', with: 'm' }, { t: 'attack', with: 'm', mode: 'dmg' }], [15, 8]);
  assert.equal(total(next), 11, 'новый ход: первый удар снова с модификатором');
  run(next.hero, [{ t: 'use', act: 'mastery-cleave' }]);
});

test('Отталкивающее, Ослабляющее, Замедляющее: после попадания звучат словами, чисел у героя не трогают', () => {
  for (const [id, act, slot] of [['warhammer', 'mastery-push', 'main'], ['mace', 'mastery-sap', 'main'], ['club', 'mastery-slow', 'main']]) {
    const h = fight(hero([{ uid: 'm', id, eq: slot }], { mix: ON, kinds: [...new Set([id, 'longsword', 'dagger'])] }));
    const r = run(h, [{ t: 'attack', with: 'm' }, { t: 'attack', with: 'm', mode: 'dmg' }], [15, 4]);
    const add = r.out.adds.find((/** @type {any} */ x) => x.act === act);
    assert.ok(add?.said, `${id}: ${JSON.stringify(r.out.adds)}`);
    assert.equal(total(r), 7);
  }
});

const PAIR = [{ uid: 'a', id: 'shortsword', eq: 'main' }, { uid: 'b', id: 'dagger', eq: 'off' }];

test('Быстрое: второй удар двумя оружиями не берёт бонусного действия, но всё равно один за ход', () => {
  const plain = run(fight(hero(PAIR)), [{ t: 'attack', with: 'a' }, { t: 'attack', with: 'b' }], [10, 10]).hero;
  assert.equal(plain.state.turn.used.bonus, 1, '2014: бонусным действием');
  const h = fight(hero(PAIR, { mix: ON, kinds: ['dagger', 'longsword', 'mace'] }));
  const two = run(h, [{ t: 'attack', with: 'a' }, { t: 'attack', with: 'b' }], [10, 10]);
  assert.ok(!two.hero.state.turn.used.bonus, 'бонусное действие осталось');
  assert.equal(two.out.quick, true);
  assert.equal(no(two.hero, { t: 'attack', with: 'b' })?.code, 'once');
  assert.equal(row(h, 'b').dmg, '1d4', 'урон второго удара прежний, без модификатора');
  // свойство у того, которым бьют первым, тоже годится
  const swap = [{ uid: 'a', id: 'dagger', eq: 'main' }, { uid: 'b', id: 'shortsword', eq: 'off' }];
  assert.ok(!run(fight(hero(swap, { mix: ON, kinds: ['dagger', 'longsword', 'mace'] })), [{ t: 'attack', with: 'a' }, { t: 'attack', with: 'b' }], [10, 10]).hero.state.turn.used.bonus);
  // не освоено — как раньше
  assert.equal(run(fight(hero(PAIR, { mix: ON, kinds: ['longsword', 'mace', 'club'] })), [{ t: 'attack', with: 'a' }, { t: 'attack', with: 'b' }], [10, 10]).hero.state.turn.used.bonus, 1);
});

test('флаг черты twf.off: после «Быстрого» остаётся ещё один удар, уже бонусным действием', () => {
  const h = fight(hero(PAIR, { mix: ON, kinds: ['dagger', 'longsword', 'mace'] })), A0 = T.of(h), al = A0.feats.get('alert');
  // стол героя (table) ядро пересобрало бы заново и без нашей пробной черты
  const A = { ...A0, table: undefined, feats: new Map(A0.feats).set('alert', { ...al, mods: [...(al.mods || []), { k: 'twf.off' }] }) };
  const go = (/** @type {any} */ x, /** @type {string} */ uid) => apply(x, { t: 'attack', with: uid }, A, { src: () => 9 });
  const one = go(go(h, 'a').hero, 'b');
  assert.ok(one.out.quick && !one.hero.state.turn.used.bonus, 'первый второй удар без цены');
  const two = go(one.hero, 'b');
  assert.ok(!two.no && !two.out.quick && two.hero.state.turn.used.bonus === 1, 'следующий бонусным действием');
  assert.ok(go(two.hero, 'b').no, 'третьего нет');
});

test('второй удар 2024: дальнобойным лёгким тоже, и со щитом в руке', () => {
  const OFF = { 'rule:offhand': '2024' };
  const xbow = [{ uid: 'a', id: 'shortsword', eq: 'main' }, { uid: 'b', id: 'hand-crossbow', eq: 'off' }, { uid: 'q', id: 'bolt', n: 20 }];
  assert.ok(no(run(fight(hero(xbow)), [{ t: 'attack', with: 'a' }], [10]).hero, { t: 'attack', with: 'b' }), '2014: только рукопашным');
  const r = run(fight(hero(xbow, { mix: OFF })), [{ t: 'attack', with: 'a' }, { t: 'attack', with: 'b' }], [10, 10]);
  assert.equal(r.hero.state.turn.used.bonus, 1);
  const shield = [{ uid: 'a', id: 'shortsword', eq: 'main' }, { uid: 'b', id: 'dagger', rdy: true }, { uid: 's', id: 'shield', eq: 'shield' }];
  const first = run(fight(hero(shield)), [{ t: 'attack', with: 'a' }], [10]).hero;
  assert.equal(no(first, { t: 'attack', with: 'b', off: true })?.code, 'twf-shield', '2014: во второй руке щит');
  const both = run(fight(hero(shield, { mix: OFF })), [{ t: 'attack', with: 'a' }, { t: 'attack', with: 'b', off: true }, { t: 'attack', with: 'b', mode: 'dmg' }], [10, 10, 4]);
  assert.equal(total(both), 4, 'урон без модификатора');
  assert.equal(both.hero.state.turn.used.bonus, 1);
  assert.equal(both.hero.bag.items.find((/** @type {any} */ x) => x.uid === 's').eq, 'shield', 'щит на месте');
});

test('тяжёлое: 2014 смотрит на рост, 2024 на характеристику 13', () => {
  const big = [{ uid: 'm', id: 'greatsword', eq: 'both' }, { uid: 'l', id: 'longbow', rdy: true }];
  const dis = (/** @type {any} */ h, /** @type {string} */ uid) => { const s = derive(h, T.of(h)); return rollInfo(s, { kind: 'attack', attack: s.attacks.find((/** @type {any} */ a) => a.uid === uid) }).adv; };
  const HV = { 'rule:heavy': '2024' };
  assert.deepEqual([dis(hero(big, { str: 12, dex: 16 }), 'm'), dis(hero(big, { str: 12, dex: 16, mix: HV }), 'm'), dis(hero(big, { str: 13, dex: 16, mix: HV }), 'm')], [0, -1, 0]);
  assert.deepEqual([dis(hero(big, { str: 16, dex: 12, mix: HV }), 'l'), dis(hero(big, { str: 12, dex: 16, mix: HV }), 'l')], [-1, 0]);
  const small = (/** @type {any} */ mix) => { const h = hero(big, { mix }); h.build.race = 'halfling'; h.build.sub = 'lightfoot'; h.build.picks = {}; return h; };
  assert.deepEqual([dis(small({}), 'm'), dis(small(HV), 'm')], [-1, 0], 'Маленький с Силой 15');
});

test('щит без владения: 2014 мешает, 2024 просто не защищает', () => {
  const wiz = (/** @type {any} */ mix) => { const h = blankSorcerer('x'); h.bag.items = [{ uid: 's', id: 'shield', eq: 'shield' }]; h.house = { mix }; return derive(h, T.of(h)); };
  const bare = (() => { const h = blankSorcerer('x'); h.bag.items = []; return derive(h, R).ac; })();
  const was = wiz({}), now = wiz({ 'rule:armor-untrained': '2024' });
  assert.equal(was.ac, bare + 2);
  assert.equal(now.ac, bare, 'прибавки щита нет');
  const dis = (/** @type {any} */ s) => rollInfo(s, { kind: 'save', ab: 'dex' }).adv;
  assert.deepEqual([dis(was), dis(now)], [-1, 0]);
  assert.deepEqual([was, now].map((s) => s.changes.get('no.cast').length > 0), [true, false], 'колдовать со щитом');
});

test('инструмент и навык вместе: 2024 спрашивает, к месту ли навык, и даёт преимущество', () => {
  const thief = (/** @type {any} */ mix) => { const h = run(hero([], { mix }), [{ t: 'gm.set', k: 'tool', id: 'thieves-tools', v: 1 }]).hero; return derive(h, T.of(h)); };
  const q = { kind: /** @type {'check'} */ ('check'), ab: 'dex', tool: 'thieves-tools' };
  const s = thief({ 'rule:tools': '2024' });
  assert.ok(s.prof.tools.includes('thieves-tools'));
  assert.equal(rollInfo(s, q).adv, 0, 'сам лист не решает: какой навык подходит, говорит мастер');
  assert.equal(rollInfo(s, { ...q, yes: ['skilled'] }).adv, 1);
  assert.equal(rollInfo(thief({ 'rule:heavy': '2024' }), { ...q, yes: ['skilled'] }).adv, 0, '2014: только бонус мастерства');
  assert.equal(rollInfo(s, { ...q, tool: 'lute', yes: ['skilled'] }).adv, 0, 'инструментом не владеете');
  assert.deepEqual(rollInfo(s, { kind: 'check', ab: 'dex' }).hints.filter((/** @type {any} */ h) => h.ask.includes('skilled')), [], 'обычную проверку не спрашивают');
});

test('после продолжительного отдыха: воин меняет один вид, паладин любые', () => {
  const h = hero([], { mix: ON, kinds: ['greatsword', 'longsword', 'dagger'] });
  const r = run(h, [{ t: 'rest.long' }]);
  const p = restPicks(r.hero, T.of(r.hero)).find((x) => x.c === 'fighter-mastery');
  assert.ok(p?.open, JSON.stringify(p));
  const one = run(r.hero, [{ t: 'pick.set', c: 'fighter-mastery', opts: { out: 'mastery-dagger', v: 'mastery-maul' } }]);
  assert.equal(row({ ...one.hero, bag: { items: [{ uid: 'm', id: 'maul', eq: 'both' }] } }, 'm').mastery, 'topple');
});

test('паладин, плут и следопыт меняют после отдыха хоть оба вида', () => {
  const h = hero([], { mix: ON });
  h.build.lv = [{ cls: 'paladin', hp: 'max', picks: { 'paladin-skills': ['athletics', 'persuasion'], 'paladin-mastery': ['mastery-longsword', 'mastery-javelin'] } }];
  const rest = run(h, [{ t: 'rest.long' }]).hero;
  const swap = (/** @type {string} */ out, /** @type {string} */ v) => ({ t: 'pick.set', c: 'paladin-mastery', opts: { out, v } });
  const both = run(rest, [swap('mastery-longsword', 'mastery-maul'), swap('mastery-javelin', 'mastery-glaive')]).hero;
  assert.deepEqual(both.build.lv[0].picks['paladin-mastery'], ['mastery-maul', 'mastery-glaive']);
  // воину второй раз уже нельзя
  const f = run(hero([], { mix: ON, kinds: ['greatsword', 'longsword', 'dagger'] }), [{ t: 'rest.long' }, { t: 'pick.set', c: 'fighter-mastery', opts: { out: 'mastery-dagger', v: 'mastery-maul' } }]).hero;
  assert.ok(no(f, { t: 'pick.set', c: 'fighter-mastery', opts: { out: 'mastery-longsword', v: 'mastery-whip' } }));
});

test('посохи и волшебное оружие: вид берётся у основы', () => {
  const items = [{ uid: 's', id: 'staff-of-the-adder', eq: 'main' }, { uid: 'w', id: 'flame-tongue', base: 'longsword', rdy: true }, { uid: 'f', id: 'arcane-staff', rdy: true }];
  const h = hero(items, { mix: { ...ON, 'rule:items': '2024' }, kinds: ['quarterstaff', 'longsword', 'dagger'] });
  assert.equal(row(h, 's').mastery, 'topple');
  assert.equal(row(h, 'w')?.mastery, 'sap');
  assert.equal(row(h, 'f')?.mastery, 'topple', 'посох-фокусировка 2024 — ещё и боевой посох');
  assert.equal(row(hero(items), 'f'), undefined, '2014: посохом-фокусировкой не бьют');
});

test('год всех вещей разом, одна вещь отдельно', () => {
  const d = (/** @type {any} */ mix, /** @type {string} */ id) => T.of(hero([], { mix })).items.get(id).weapon?.d;
  assert.deepEqual([d({}, 'trident'), d({ 'rule:items': '2024' }, 'trident'), d({ 'rule:items': '2024', 'item:trident': '2014' }, 'trident'), d({ 'item:trident': '2024' }, 'trident')], ['1d6', '1d8', '1d6', '1d8']);
  assert.equal(d({ 'item:trident': '2024' }, 'lance'), '1d12', 'остальные прежние');
  const at = (/** @type {any} */ mix) => ({ edition: '2014', house: { mix } });
  assert.deepEqual(T.set(at({ 'rule:items': '2024' }), { k: 'item:trident', v: '2014' }).mix, { 'rule:items': '2024', 'item:trident': '2014' });
  assert.deepEqual(T.set(at({ 'rule:items': '2024' }), { k: 'item:trident', v: '2024' }).mix, { 'rule:items': '2024' }, 'и так 2024: исключением не станет');
  assert.deepEqual(T.set(at({ 'item:trident': '2024' }), { k: 'rule:items', v: '2024' }).mix, { 'rule:items': '2024' }, 'общее решение позже частного');
});

test('длинное копьё 2024: пешком в две руки, верхом со щитом в одну, вблизи помехи нет', () => {
  const near = (/** @type {any} */ h) => { const s = derive(h, T.of(h)); return rollInfo(s, { kind: 'attack', attack: s.attacks.find((/** @type {any} */ a) => a.uid === 'm'), yes: ['near:5'] }).adv; };
  const two = [{ uid: 'm', id: 'lance', eq: 'both' }], IT = { 'rule:items': '2024' };
  assert.deepEqual([near(hero([{ uid: 'm', id: 'lance', eq: 'main' }])), near(hero(two, { mix: IT }))], [-1, 0]);
  assert.equal(row(hero(two, { mix: IT }), 'm').dmg, '1d10 + 3');
  const ride = fight(hero([{ uid: 'm', id: 'lance', rdy: true }, { uid: 's', id: 'shield', eq: 'shield' }], { mix: IT }));
  assert.equal(run(ride, [{ t: 'attack', with: 'm' }], [10]).hero.bag.items[0].eq, 'main');
});

test('сеть 2024: вместо одной атаки, спасбросок Ловкости Сл 8 + Ловкость + бонус мастерства', () => {
  const h = fight(hero([{ uid: 'n', id: 'net' }], { mix: { 'rule:items': '2024' } }));
  assert.equal(row(h, 'n'), undefined, 'бросать сеть атакой больше нельзя');
  assert.ok(has(h, 'net-throw'));
  const r = run(h, [{ t: 'use', act: 'net-throw' }]);
  assert.deepEqual([r.out.use.save.ab, r.out.use.save.dc], ['dex', 13]);
});

test('готовый герой любого класса включает мастерство: вопросы всех уровней приходят сразу, первый тоже', () => {
  const L = tableLeveler(R);
  for (const [cls, sub, ask] of /** @type {const} */ ([['fighter', 'champion', [[1, 3], [4, 1], [10, 1]]], ['barbarian', 'berserker', [[1, 2], [4, 1], [10, 1]]], ['paladin', 'oath-of-devotion', [[1, 2]]], ['ranger', 'hunter', [[1, 2]]], ['rogue', 'thief', [[1, 2]]]])) {
    /** @type {any} */
    let h;
    const log = new Log();
    grow({}, { id: sub, cls }, '2014', log, (x) => { h = x; }, 11);
    const cmd = { t: 'table.set', k: 'rule:mastery', v: '2024' };
    assert.equal(/** @type {any} */ (apply(h, cmd, R)).no?.code, 'ask', cls);
    const late = L.late({ ...h, house: T.set(h, cmd) });
    assert.deepEqual(late.map((x) => [x.lvl, x.qs[0].n]), ask, cls);
    const kinds = late[0].qs[0].options.filter((/** @type {any} */ o) => o.ok).map((/** @type {any} */ o) => o.id);
    let k = 0;
    const picks = Object.fromEntries(late.map((x) => { const q = x.qs[0], v = kinds.slice(k, (k += q.n)); return [x.lvl, { [q.id]: q.n === 1 ? v[0] : v }]; }));
    const r = /** @type {any} */ (apply(h, { ...cmd, picks }, R));
    assert.ok(!r.no, `${cls}: ${r.no?.n}`);
    assert.deepEqual(checkHero(r.hero, T.of(r.hero)), [], cls);
  }
});
