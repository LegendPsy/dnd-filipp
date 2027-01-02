// Ход игры по правилам 2024 (rules/2024/rule.js): внезапность, захват и толчок, «Засада», действия боя, зелья, одна ячейка за ход,
// ритуалы, состояния. Каждое правило включается у героя ОДНО, как на «Правилах стола»: так видно, что оно работает само и чужого
// не трогает. Числа: SRD 5.2.1 (app/srd/5.2.1), глава и раздел названы у каждой проверки.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { makeTables } from '../../rules/table.js';
import { derive } from '../../engine/core/derive.js';
import { apply } from '../../engine/core/apply.js';
import { ritualsOf } from '../../engine/core/ritual.js';
import { castWays } from '../../engine/core/gather.js';
import { basicAct } from '../../engine/format/basic.js';
import { textsOf } from '../../engine/ui/texts.js';
import { trialHero } from '../../engine/ui/learn/heroes.js';

const ALL = makeTables();
/** @param {any} h */
const R = (h) => ALL.of(h);
const sheet = (/** @type {any} */ h) => derive(h, R(h));
/** Герой, за столом которого из 2024 взято только названное. @param {any} who @param {string[]} [rules] @param {(h: any) => void} [edit] */
function hero(who, rules = [], edit) {
  const h = structuredClone(trialHero(who));
  edit?.(h);
  if (rules.length) h.house = { ...h.house, mix: Object.fromEntries(rules.map((k) => [`rule:${k}`, '2024'])) };
  return h;
}
/** Захвату нужна свободная рука. @param {any} h */
const freeHand = (h) => { h.bag.items = h.bag.items.filter((/** @type {any} */ x) => x.id !== 'shield'); };
/** Сделать. die — что покажет каждый кубик (маленький — свой наибольший). @param {any} h @param {any} cmd @param {number} [die] */
function go(h, cmd, die = 10) {
  const r = apply(h, cmd, R(h), { src: (/** @type {number | undefined} */ n) => Math.min(die, n ?? die) - 1 });
  assert.equal(r.no, undefined, `${JSON.stringify(cmd)}: ${r.no?.n}`);
  return r;
}
const no = (/** @type {any} */ h, /** @type {any} */ cmd) => apply(h, cmd, R(h), { src: () => 9 }).no;
const steps = (/** @type {any} */ h, /** @type {any[]} */ ...cmds) => cmds.reduce((x, c) => go(x, c).hero, h);
const FIGHT = [{ t: 'fight.start' }, { t: 'turn.start' }];
const acts = (/** @type {any} */ h) => (h.state.act || []).map((/** @type {any} */ a) => a.id);

// ——— внезапность: playing-the-game.md, Surprise: «Disadvantage on their Initiative roll» ———

test('внезапность 2024: ход обычный, инициатива с помехой; 2014: ход пропадает', () => {
  const h = steps(hero('fighter', ['surprise']), { t: 'fight.start', surp: true }, { t: 'turn.start' });
  const r = go(h, { t: 'roll.init' });
  assert.equal(r.events.find((/** @type {any} */ e) => e.t === 'roll').adv, -1, 'помеха');
  go(h, { t: 'use', act: 'dodge' });
  const old = steps(hero('fighter'), { t: 'fight.start', surp: true }, { t: 'turn.start' });
  assert.ok(no(old, { t: 'use', act: 'dodge' }), '2014: действия нет');
  assert.equal(go(old, { t: 'roll.init' }).events.find((/** @type {any} */ e) => e.t === 'roll').adv ?? 0, 0, '2014: инициатива без помехи');
});

test('внезапность 2024: мастер сказал о ней после броска: докинут второй кубик, в счёт меньший', () => {
  const mod = sheet(hero('fighter')).init;
  const h = go(steps(hero('fighter', ['surprise']), ...FIGHT), { t: 'roll.init' }, 15).hero;
  assert.equal(h.state.turn.init, 15 + mod);
  assert.equal(go(h, { t: 'fight.start', surp: true }, 3).hero.state.turn.init, 3 + mod);
  assert.equal(go(h, { t: 'fight.start', surp: true }, 19).hero.state.turn.init, 15 + mod, 'второй выше: в счёт прежний');
});

// ——— захват и толчок: rules-glossary.md, Unarmed Strike, Grappling ———

test('захват и толчок 2024: бросает цель, Сл 8 + Сила + мастерство; 2014: состязание', () => {
  const h = steps(hero('fighter', ['grapple'], freeHand), ...FIGHT), s = sheet(h), r = go(h, { t: 'use', act: 'grapple' });
  assert.deepEqual(r.out.contest.save.ab, ['str', 'dex']);
  assert.equal(r.out.contest.save.dc, 8 + s.mod.str + s.pb);
  assert.ok(!r.events.some((/** @type {any} */ e) => e.t === 'roll'), 'герой не бросает');
  const push = go(h, { t: 'use', act: 'shove', opts: { how: 'prone' } });
  assert.match(push.out.contest.save.fail, /сбита с ног/);
  assert.equal(no(h, { t: 'use', act: 'shove' })?.need?.field, 'how', 'что делает толчок, спросят');
  const old = go(steps(hero('fighter', [], freeHand), ...FIGHT), { t: 'use', act: 'grapple' });
  assert.ok(old.events.some((/** @type {any} */ e) => e.t === 'roll') && !old.out.contest.save, '2014: герой бросает Атлетику');
});

test('захват 2024: и провоцированной атакой, за одну реакцию; 2014 так нельзя', () => {
  const opp = { t: 'use', act: 'grapple', opts: { opp: true } };
  const h = steps(hero('fighter', ['grapple'], freeHand), ...FIGHT, { t: 'turn.end' }), r = go(h, opp);
  assert.ok(r.hero.state.turn.used.reaction, 'реакция потрачена');
  assert.ok(no(r.hero, opp), 'второй реакции нет');
  assert.ok(no(h, { t: 'use', act: 'grapple' }), 'в чужой ход без реакции не хватают');
  assert.ok(no(steps(hero('fighter', [], freeHand), ...FIGHT, { t: 'turn.end' }), opp), '2014');
});

test('высвободиться 2024: против сложности захвата, хватает и ровно столько; 2014: ничья за схватившим', () => {
  const held = { t: 'cond.on', id: 'grappled' }, at = (/** @type {any} */ h, /** @type {number} */ plus) => {
    const x = steps(h, held), v = 10 + sheet(x).skills.athletics.v;
    return go(x, { t: 'use', act: 'escape', opts: { skill: 'athletics', vs: v + plus } }).hero.state.cond || [];
  };
  assert.deepEqual(at(hero('fighter', ['grapple']), 0), [], 'ровно столько: вырвался');
  assert.equal(at(hero('fighter', ['grapple']), 1).length, 1, 'на один меньше: держат');
  assert.equal(at(hero('fighter'), 0).length, 1, '2014: ничья, держат');
});

// ——— «Засада»: rules-glossary.md, Hide ———

const HIDE = { t: 'roll.check', ab: 'dex', skill: 'stealth', tags: ['hide'] };
const hidden = (/** @type {any} */ h, die = 18) => { const a = go(h, { t: 'use', act: 'hide' }).hero; assert.deepEqual(acts(a), [], 'пока не бросил, не спрятан'); return go(a, HIDE, die); };

test('«Засада» 2024: Скрытность Сл 15, удалась: невидим и помнит, с каким числом его ищут', () => {
  const h = hero('rogue', ['hide']), v = sheet(h).skills.stealth.v;
  const r = hidden(h, 15 - v), log = r.hero.log.at(-1);
  assert.equal(log.total, 15);
  assert.equal(r.hero.state.act[0].opts.n, 15);
  assert.ok(sheet(r.hero).cond.includes('invisible'));
  assert.deepEqual(acts(hidden(h, 14 - v).hero), [], '14: не вышло');
  const old = go(hero('rogue'), { t: 'use', act: 'hide' }).hero;
  assert.deepEqual(acts(go(old, HIDE, 20).hero), [], '2014: решает мастер, состояния нет');
});

test('«Засада» 2024: переброс решает заново, «Отменить» возвращает', () => {
  const r = hidden(hero('rogue', ['hide'])), id = r.hero.log.at(-1).id;
  const worse = go(r.hero, { t: 'roll.adv', roll: id, adv: -1 }, 1);
  assert.deepEqual(acts(worse.hero), [], 'с помехой не хватило: не спрятан');
  assert.deepEqual(acts(go(worse.hero, { t: 'roll.adv', roll: id, adv: 0 }).hero), ['hide'], 'помеху сняли: снова спрятан');
});

test('«Засада» 2024 кончается атакой (сама атака ещё с преимуществом) и заклинанием вслух, а беззвучным нет', () => {
  const h = hidden(hero('rogue', ['hide'])).hero, a = sheet(h).attacks[0];
  const hit = go(h, { t: 'attack', with: a.uid || a.with });
  assert.equal(hit.hero.log.find((/** @type {any} */ x) => x.kind === 'attack').adv, 1);
  assert.deepEqual(acts(hit.hero), []);
  const c = hidden(hero('cleric', ['hide']), 20).hero, s = sheet(c), rec = (/** @type {any} */ x) => R(c).spells.get(x.id);
  const loud = s.spells.find((/** @type {any} */ x) => rec(x).lvl === 0 && rec(x).comp.includes('V') && rec(x).time === 'action');
  assert.deepEqual(acts(go(c, { t: 'cast', spell: loud.id, via: 'free', opts: { self: false } }).hero), [], `«${loud.id}» вслух`);
  const m = hidden(hero('sorcerer', ['hide']), 20).hero;
  assert.ok(!R(m).spells.get('minor-illusion').comp.includes('V'));
  assert.ok(acts(go(m, { t: 'cast', spell: 'minor-illusion', via: 'free' }).hero).includes('hide'), '«Малая иллюзия» беззвучна');
});

test('сменили «Засаду» на 2014, пока спрятан: невидимость кончилась, «Отменить» вернёт', () => {
  const h = hidden(hero('rogue', ['hide'])).hero;
  const r = go(h, { t: 'table.set', k: 'rule:hide', v: '2014' });
  assert.deepEqual(acts(r.hero), []);
  assert.ok(!sheet(r.hero).cond.includes('invisible'));
  const ready = steps(hero('rogue', ['hide']), ...FIGHT, { t: 'ready', what: 'attack', when: 'дверь откроется' });
  assert.deepEqual(acts(go(ready, { t: 'table.set', k: 'rule:hide', v: '2014' }).hero), ['ready'], '«Подготовка» остаётся');
});

// ——— действия боя: playing-the-game.md, Actions; rules-glossary.md, Help, Influence, Search, Study ———

test('действия 2024: «Влияние» и «Изучение» есть, «Поиск» Мудростью, каждое тратит действие', () => {
  const h = hero('bard', ['actions']), rules = R(h);
  assert.deepEqual(basicAct(rules, 'influence').rolls.skills, ['persuasion', 'deception', 'intimidation', 'performance', 'animals']);
  assert.deepEqual(basicAct(rules, 'study').rolls.skills, ['arcana', 'history', 'investigation', 'nature', 'religion']);
  assert.deepEqual(basicAct(rules, 'search').rolls.skills, ['perception', 'insight', 'medicine', 'survival']);
  for (const act of ['influence', 'study', 'search']) {
    const r = go(steps(h, ...FIGHT), { t: 'use', act });
    assert.ok(r.hero.state.turn.used.action, act);
    assert.ok(no(r.hero, { t: 'use', act: 'dodge' }), `${act}: действие потрачено`);
  }
  const old = R(hero('bard'));
  assert.ok(!basicAct(old, 'influence') && !basicAct(old, 'study'), '2014: этих действий нет');
  assert.deepEqual(basicAct(old, 'search').rolls.skills, ['perception', 'investigation']);
  assert.ok(no(hero('bard'), { t: 'use', act: 'study' }), '2014: команды нет');
});

// ——— зелья: equipment.md, Potions of Healing; magic-items.md, Potion ———

test('зелья 2024: выпить бонусным действием; 2014: действием', () => {
  const add = { t: 'item.add', id: 'potion-of-healing', n: 2 };
  const use = (/** @type {any} */ h) => { const x = steps(h, add, { t: 'hp.damage', n: 9 }, ...FIGHT), a = sheet(x).acts.find((/** @type {any} */ y) => y.id === 'potion-of-healing-use'); return go(x, { t: 'use', act: a.id }).hero.state.turn.used; };
  assert.deepEqual([!!use(hero('fighter', ['potion'])).bonus, !!use(hero('fighter', ['potion'])).action], [true, false]);
  assert.deepEqual([!!use(hero('fighter')).bonus, !!use(hero('fighter')).action], [false, true]);
  const W = textsOf(R(hero('fighter', ['potion'])));
  assert.match(W.item('potion-of-healing')?.f || '', /бонусным действием/);
});

// ——— одна ячейка за ход: spells.md, Casting Time, «One Spell with a Spell Slot per Turn» ———

test('заклинания 2024: вторая ячейка в тот же ход — отказ, заговор можно, в следующий ход можно', () => {
  const h = steps(hero('cleric', ['spellsPerTurn']), ...FIGHT, { t: 'cast', spell: 'healing-word', slot: 1, opts: { self: true } });
  const bolt = { t: 'cast', spell: 'guiding-bolt', slot: 1 };
  assert.equal(no(h, bolt)?.code, 'one-slot');
  const s = sheet(h), cantrip = s.spells.find((/** @type {any} */ x) => R(h).spells.get(x.id).lvl === 0 && R(h).spells.get(x.id).time === 'action');
  go(h, { t: 'cast', spell: cantrip.id, via: 'free', opts: { self: false } });
  go(steps(h, { t: 'turn.end' }, { t: 'turn.start' }), bolt);
  // бонусный заговор 2024 второй ячейке не мешает, а 2014 к бонусному заклинанию пускает только заговор
  assert.notEqual(no(steps(hero('cleric'), ...FIGHT, { t: 'cast', spell: 'healing-word', slot: 1, opts: { self: true } }), bolt)?.code, 'one-slot');
});

// ——— ритуал: spells.md, Rituals: «if you have a spell prepared … you can cast that spell as a Ritual» ———

test('ритуал 2024: любое готовое заклинание с пометкой, у всех классов; 2014: только по умению класса', () => {
  /** @type {[any, string, (h: any) => void][]} */
  const who = [
    ['sorcerer', 'water-breathing', (h) => { h.build.lv[4].picks['sorcerer-spells'] = ['water-breathing']; }],
    ['ranger', 'speak-with-animals', (h) => { h.build.lv[1].picks['ranger-spells'] = ['hunters-mark', 'speak-with-animals']; }],
    ['paladin', 'purify-food-and-drink', (h) => { h.state.prep.paladin = ['bless', 'purify-food-and-drink']; }],
    // ячейки договора тоже годятся: «Иллюзорное письмо» с чернилами, за которые уже заплачено
    ['warlock', 'illusory-script', (h) => { h.build.lv[0].picks['warlock-spells'] = ['hex', 'illusory-script']; }],
  ];
  for (const [cls, id, edit] of who) {
    const a = hero(cls, [], edit), b = hero(cls, ['ritual'], edit), rec = R(a).spells.get(id);
    assert.ok(rec?.ritual && sheet(a).spells.some((/** @type {any} */ x) => x.id === id), `${cls}: ${id} у героя есть и это ритуал`);
    assert.equal(ritualsOf(sheet(a), R(a), rec).length, 0, `${cls} 2014`);
    assert.ok(castWays(sheet(b), R(b), id).some((/** @type {any} */ w) => w.via === 'ritual'), `${cls} 2024: способ виден на экране`);
    const cmd = { t: 'cast', spell: id, via: 'ritual', opts: { self: true, comp: 'gm' } }, r = go(b, cmd);
    assert.deepEqual(r.hero.state.slots ?? {}, b.state.slots ?? {}, `${cls}: ячейка цела`);
    assert.ok(no(a, cmd), `${cls} 2014: отказ`);
  }
});

// ——— состояния и мелкие правила: rules-glossary.md ———

test('состояния 2024: пять с другими условиями, остальные те же', () => {
  const on = (/** @type {string} */ id, /** @type {string[]} */ rules) => sheet(steps(hero('fighter', rules), { t: 'cond.on', id }));
  assert.ok(!on('stunned', ['conditions']).no?.move && on('stunned', []).no?.move, 'ошеломлён: ходить можно');
  assert.ok(on('incapacitated', ['conditions']).no?.speech && !on('incapacitated', []).no?.speech, 'недееспособен: не говорит');
  const init = (/** @type {string} */ id) => go(steps(hero('fighter', ['conditions']), { t: 'cond.on', id }), { t: 'roll.init' }).events.find((/** @type {any} */ e) => e.t === 'roll').adv;
  assert.deepEqual([init('incapacitated'), init('invisible')], [-1, 1], 'инициатива: недееспособен с помехой, невидим с преимуществом');
  const a = R(hero('fighter')).conditions, b = R(hero('fighter', ['conditions'])).conditions;
  const other = [...a.keys()].filter((id) => JSON.stringify(a.get(id)) !== JSON.stringify(b.get(id)));
  assert.deepEqual(other.sort(), ['grappled', 'incapacitated', 'invisible', 'petrified', 'stunned']);
});

// мелкие правила идут за основой целиком, строки на «Правилах стола» у них нет
test('концентрация: Сл не выше 30, когда основа 2024', () => {
  const base = ALL.of({ edition: '2024' }).play.concMax;
  assert.deepEqual([base, R(hero('cleric')).play.concMax], [30, 0]);
  const dc = (/** @type {number} */ concMax) => {
    const h = steps(hero('cleric'), { t: 'hp.temp', n: 200 }, { t: 'cast', spell: 'bless', slot: 1, opts: { self: true } });
    return apply(h, { t: 'hp.damage', n: 90 }, { ...R(h), table: undefined, play: { ...R(h).play, concMax } }, { src: () => 9 }).out.conc.dc;
  };
  assert.deepEqual([dc(0), dc(base)], [45, 30]);
});
