// Мультикласс против книги (PHB 2014, гл. 6; SRD 5.1 beyond-1st-level.md, «Multiclassing»). Таблицы здесь выписаны из книги
// заново и с данными приложения не связаны: ошибка в данных класса краснеет здесь, а не повторяется.
//  — все 156 упорядоченных пар классов, и по три-четыре класса: хиты, кости хитов, бонус мастерства, спасброски, ячейки,
//    магия договора, число атак, владения второго класса;
//  — повторное владение, которое пришло вторым классом или на новом уровне: вместо него берут другое;
//  — требования 13: и новому классу, и прежнему; книги, навсегда поднявшие характеристику, считаются; мастер может
//    разрешить класс и так («Мастер разрешил», решение cls), и передумать — взятые уровни от этого не ломаются;
//  — короткий отдых: какие кости хитов бросить, выбирает игрок.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { apply } from '../../engine/core/apply.js';
import { derive } from '../../engine/core/derive.js';
import { gmView } from '../../engine/core/gm.js';
import { checkCommand } from '../../engine/format/messages.js';
import { checkHero } from '../../engine/format/hero.js';
import { leveler } from '../../engine/create/levelup.js';
import { C, mixHero, newHero, nextLevel } from '../helpers/new-hero.js';

const R = C.rules, L = leveler(R);
const D = (/** @type {any} */ h) => derive(h, R);
const byCls = (/** @type {string} */ c) => [...R.subclasses.values()].filter((/** @type {any} */ s) => s.cls === c && !s.archive).map((s) => s.id);
/** @param {any} h @param {any} cmd @param {number} [v] */
const play = (h, cmd, v = 4) => { assert.deepEqual(checkCommand(cmd), []); return apply(h, cmd, R, { src: (/** @type {number | undefined} */ n) => Math.min(n ?? v, v) }); };

// ——— книга ———
const HD = /** @type {Record<string, number>} */ ({ barbarian: 12, fighter: 10, paladin: 10, ranger: 10, bard: 8, cleric: 8, druid: 8, monk: 8, rogue: 8, warlock: 8, artificer: 8, sorcerer: 6, wizard: 6 });
const SAVES = /** @type {Record<string, string[]>} */ ({ barbarian: ['str', 'con'], bard: ['dex', 'cha'], cleric: ['wis', 'cha'], druid: ['int', 'wis'], fighter: ['str', 'con'], monk: ['str', 'dex'], paladin: ['wis', 'cha'], ranger: ['str', 'dex'], rogue: ['dex', 'int'], sorcerer: ['con', 'cha'], warlock: ['wis', 'cha'], wizard: ['int', 'wis'], artificer: ['con', 'int'] });
/** Чем колдует класс. */
const AB = /** @type {Record<string, string>} */ ({ bard: 'cha', cleric: 'wis', druid: 'wis', paladin: 'cha', ranger: 'wis', sorcerer: 'cha', warlock: 'cha', wizard: 'int', artificer: 'int', fighter: 'int', rogue: 'int' });
/** Ячейки заклинателя по уровню (таблица «Multiclass Spellcaster»). */
const SLOTS = ['2', '3', '42', '43', '432', '433', '4331', '4332', '43331', '43332', '433321', '433321', '4333211', '4333211', '43332111', '43332111', '433321111', '433331111', '433332111', '433332211'].map((x) => [...x].map(Number));
/** Ячейки договора: сколько и какого круга. */
const PACT = [[1, 1], [2, 1], [2, 2], [2, 2], [2, 3], [2, 3], [2, 4], [2, 4], [2, 5], [2, 5], [3, 5], [3, 5], [3, 5], [3, 5], [3, 5], [3, 5], [4, 5], [4, 5], [4, 5], [4, 5]];
/** Что даёт класс, взятый вторым: доспехи и оружие (таблица «Multiclassing Proficiencies»; изобретатель — «Котёл Таши»). */
const GIVES = /** @type {Record<string, {armor?: string[], weapons?: string[]}>} */ ({
  barbarian: { armor: ['shield'], weapons: ['simple', 'martial'] }, bard: { armor: ['light'] }, cleric: { armor: ['light', 'medium', 'shield'] },
  druid: { armor: ['light', 'medium', 'shield'] }, fighter: { armor: ['light', 'medium', 'shield'], weapons: ['simple', 'martial'] },
  monk: { weapons: ['simple', 'shortsword'] }, paladin: { armor: ['light', 'medium', 'shield'], weapons: ['simple', 'martial'] },
  ranger: { armor: ['light', 'medium', 'shield'], weapons: ['simple', 'martial'] }, rogue: { armor: ['light'] }, sorcerer: {},
  warlock: { armor: ['light'], weapons: ['simple'] }, wizard: {}, artificer: { armor: ['light', 'medium', 'shield'] },
});
const CLS = Object.keys(HD);
/** Доля уровня класса в общей таблице: 1, половина вниз, треть вниз; у изобретателя — половина вверх. @param {string} c @param {string|undefined} sub @param {number} n */
const part = (c, sub, n) => (['bard', 'cleric', 'druid', 'sorcerer', 'wizard'].includes(c) ? ['full', n]
  : c === 'paladin' || c === 'ranger' ? n >= 2 ? ['half', Math.floor(n / 2)] : null
    : c === 'artificer' ? ['half-up', Math.ceil(n / 2)]
      : sub === 'eldritch-knight' || sub === 'arcane-trickster' ? n >= 3 ? ['third', Math.floor(n / 3)] : null : null);

/** @param {Record<string, number>} lv @param {Record<string, string>} subs */
function bookSlots(lv, subs) {
  const from = Object.entries(lv).map(([c, n]) => ({ n, p: part(c, subs[c], n) })).filter((x) => x.p);
  if (!from.length) return [];
  // заклинателем делает один класс: его собственная таблица (у половинных и третных — вверх)
  const one = from.length === 1 ? { full: 1, half: 2, 'half-up': 2, third: 3 }[/** @type {'full'} */ (from[0].p?.[0])] : 0;
  return SLOTS[(one ? Math.ceil(from[0].n / one) : from.reduce((s, x) => s + Number(x.p?.[1]), 0)) - 1] || [];
}
/** Атак за действие «Атака» (умения не складываются). @param {string} c @param {string|undefined} sub @param {number} n */
const hits = (c, sub, n) => (c === 'fighter' ? 1 + Number(n >= 5) + Number(n >= 11) + Number(n >= 20)
  : ['barbarian', 'monk', 'paladin', 'ranger'].includes(c) || ['armorer', 'battle-smith'].includes(String(sub)) ? 1 + Number(n >= 5)
    : ['valor', 'swords', 'bladesinging'].includes(String(sub)) ? 1 + Number(n >= 6) : 1);

/** Сверить лист с книгой; расхождения словами. @param {[string, number][]} plan @returns {string[]} */
function against(plan) {
  const h = mixHero(L, plan), s = D(h);
  const tag = plan.map(([id, n]) => `${id} ${n}`).join(' + ');
  /** @type {string[]} */
  const bad = [];
  const eq = (/** @type {string} */ what, /** @type {any} */ book, /** @type {any} */ sheet) => { if (JSON.stringify(book) !== JSON.stringify(sheet)) bad.push(`${tag}: ${what} по книге ${JSON.stringify(book)}, в листе ${JSON.stringify(sheet)}`); };
  eq('запись', [], checkHero(h, R).slice(0, 1));
  /** @type {Record<string, number>} */
  const lv = {};
  /** @type {Record<string, string>} */
  const subs = {};
  for (const [id, n] of plan) {
    const c = R.subclasses.get(id).cls;
    lv[c] = (lv[c] || 0) + n;
    if (lv[c] >= R.classes.get(c).sub.at) subs[c] = id;
  }
  const first = R.subclasses.get(plan[0][0]).cls, all = plan.reduce((a, [, n]) => a + n, 0), pb = 2 + Math.floor((all - 1) / 4);
  eq('бонус мастерства', pb, s.pb);
  eq('хиты', Object.entries(lv).reduce((a, [c, n]) => a + n * (HD[c] / 2 + 1 + s.mod.con), HD[first] / 2 - 1) + (subs.sorcerer === 'draconic-bloodline' ? lv.sorcerer : 0), s.hp.max);
  /** @type {Record<string, number>} */
  const hd = {};
  for (const [c, n] of Object.entries(lv)) hd[HD[c]] = (hd[HD[c]] || 0) + n;
  eq('кости хитов', hd, Object.fromEntries(Object.entries(s.hd).map(([d, x]) => [d, /** @type {any} */ (x).max])));
  eq('спасброски', [...SAVES[first]].sort(), [...new Set(s.prof.saves)].sort());
  eq('ячейки', bookSlots(lv, subs), s.slots.map((/** @type {any} */ x) => x.max));
  eq('договор', lv.warlock ? PACT[lv.warlock - 1] : null, s.pact ? [s.pact.n, s.pact.lvl] : null);
  eq('атак', Math.max(...Object.entries(lv).map(([c, n]) => hits(c, subs[c], n))), s.attacksPerAction);
  for (const x of s.spellcasting) eq(`колдовство (${x.cls})`, [AB[x.cls], 8 + pb + s.mod[AB[x.cls]], pb + s.mod[AB[x.cls]]], [x.ab, x.dc, x.atk]);
  for (const c of Object.keys(lv)) if (c !== first) for (const k of /** @type {['armor', 'weapons']} */ (['armor', 'weapons'])) for (const x of GIVES[c][k] || []) {
    // «воинское» включает в себя отдельное оружие, «простое» — тоже
    if (!s.prof[k].includes(x) && !(x === 'shortsword' && s.prof.weapons.includes('martial'))) bad.push(`${tag}: ${c} вторым даёт ${x}, в листе нет`);
  }
  return bad;
}

test('все пары классов: лист двух классов сходится с книгой', () => {
  const SPLIT = [[1, 1], [2, 2], [3, 3], [2, 5], [5, 2], [3, 4], [5, 5]];
  const bad = [];
  let i = 0;
  for (const a of CLS) for (const b of CLS) {
    if (a === b) continue;
    const [x, y] = SPLIT[i % SPLIT.length], sa = byCls(a), sb = byCls(b);
    bad.push(...against([[sa[i % sa.length], x], [sb[(i * 7 + 3) % sb.length], y]]));
    i++;
  }
  assert.equal(i, 156);
  assert.deepEqual(bad, []);
});

test('три и четыре класса вперемешку, в том числе вернулись к первому', () => {
  assert.deepEqual([
    /** @type {[string, number][]} */ ([['eldritch-knight', 3], ['school-of-evocation', 2], ['arcane-trickster', 4]]),
    /** @type {[string, number][]} */ ([['fiend', 2], ['draconic-bloodline', 3], ['fiend', 1], ['lore', 3]]),
    /** @type {[string, number][]} */ ([['oath-of-devotion', 2], ['alchemist', 3], ['hunter', 3], ['oath-of-devotion', 1]]),
    /** @type {[string, number][]} */ ([['berserker', 1], ['way-of-the-open-hand', 2], ['life', 1], ['moon', 2]]),
  ].flatMap((plan) => against(plan.map(([id, n]) => [R.subclasses.has(id) ? id : byCls(/** @type {Record<string, string>} */ ({ 'oath-of-devotion': 'paladin', berserker: 'barbarian', life: 'cleric', moon: 'druid', hunter: 'ranger', alchemist: 'artificer' })[id])[0], n]))), []);
});

test('умения второго класса: чего второй класс не даёт, того нет, и обещаний нет', () => {
  const h = mixHero(L, [['champion', 1], [byCls('monk')[0], 1]]), one = mixHero(L, [[byCls('monk')[0], 1]]);
  // монах вторым не даёт навыков и инструмента: ни вопроса, ни умения «Владения монаха» у героя нет
  const picks = h.build.lv[1].picks || {};
  assert.deepEqual(Object.keys(picks).filter((k) => /skill|tool/.test(k)), []);
  assert.ok(Object.keys(one.build.picks || {}).concat(Object.keys(one.build.lv[0].picks || {})).some((k) => /skill|tool/.test(k)));
  for (const f of D(h).feats) assert.ok(!/monk-tool/.test(f.id), f.id);
  // снаряжение даёт только класс, с которого начали
  assert.equal(h.bag.items.length, mixHero(L, [['champion', 1]]).bag.items.length);
});

// ——— повторное владение ———
test('владение пришло вторым классом повторно: берут другое того же вида; друид с набором травника и инструментом плута становится плутом', () => {
  // предыстория отшельника и друид дают набор травника: вместо повтора взяты воровские инструменты, и плут даёт их второй раз
  let h = newHero('druid', { sub: byCls('druid')[0], house: { opt: { multi: true } } });
  h = { ...h, build: { ...h.build, gen: 'manual', base: { str: 15, dex: 15, con: 15, int: 15, wis: 15, cha: 15 }, bg: 'hermit', picks: { ...h.build.picks, 'dup-tool': ['thieves-tools'] } } };
  const q = L.questions(h, L.start(h, 'rogue')).find((x) => x.id === 'dup-tool');
  assert.ok(q, 'вместо повтора предложен другой инструмент');
  assert.match(q.about || '', /Воровские инструменты.*уже есть/);
  assert.equal(q.options.find((/** @type {any} */ o) => o.id === 'thieves-tools')?.ok, false, 'то, что уже есть, не взять');
  const { entry, no } = nextLevel(L, h, { id: byCls('rogue')[0], cls: 'rogue' });
  assert.ok(entry, no);
  const r = play(h, { t: 'level.up', entry });
  assert.equal(r.no, undefined, r.no?.n);
  const had = new Set(D(h).prof.tools), now = D(r.hero).prof.tools;
  assert.equal(now.filter((/** @type {string} */ t) => !had.has(t)).length, 1, 'одним инструментом больше');
  assert.equal(new Set(now).size, now.length);
});

test('повтор бывает и у одного класса: убийца, у которого набор для грима от предыстории', () => {
  let h = newHero('rogue', { sub: 'assassin' });
  h = { ...h, build: { ...h.build, bg: 'charlatan', picks: Object.fromEntries(Object.entries(h.build.picks || {}).filter(([k]) => !/dup|bg/.test(k))) } };
  while (h.build.lv.length < 2) h = play(h, { t: 'level.up', entry: nextLevel(L, h, { id: 'assassin', cls: 'rogue' }).entry }).hero;
  if (!D(h).prof.tools.includes('disguise-kit')) return assert.fail('у шарлатана есть набор для грима');
  const dr = L.answer(h, L.start(h, 'rogue'), 'sub', 'assassin');
  assert.match(L.questions(h, dr).find((x) => x.id === 'dup-tool')?.about || '', /грим/i);
});

// ——— требования ———
test('требования 13: сказано, чего не хватает и сколько есть; свой класс не дотягивает — закрыты все', () => {
  const h = (/** @type {Record<string, number>} */ base, /** @type {string} */ id = 'champion') => mixHero(L, [[id, 1]], { base });
  const list = L.classes(h({ wis: 10, dex: 12, cha: 8 }));
  const of = (/** @type {any} */ l, /** @type {string} */ id) => l.find((/** @type {any} */ o) => o.id === id);
  assert.equal(list.off, undefined);
  assert.equal(of(list, 'wizard').ok, true);
  assert.equal(of(list, 'cleric').why, 'Нужно: Мудрость 13 (у вас 10).');
  assert.equal(of(list, 'monk').why, 'Нужно: Ловкость 13 (у вас 12), Мудрость 13 (у вас 10).');
  // воину хватает любой из двух
  const w = L.classes(h({ str: 8, dex: 13 }, 'school-of-evocation'));
  assert.equal(of(w, 'fighter').ok, true);
  assert.match(of(L.classes(h({ str: 8, dex: 9 }, 'school-of-evocation')), 'fighter').why, /^Нужно: Сила или Ловкость 13 \(у вас \d+ и 9\)\.$/);
  // свой класс ниже 13 закрывает все остальные, и это сказано один раз
  const own = L.classes(h({ str: 10, dex: 10 }));
  assert.equal(own.off, 'own');
  assert.match(own.ownWhy || '', /у своего класса\. «Воин»: Сила или Ловкость 13 \(у вас \d+ и 10\)/);
  assert.ok(own.every((o) => o.ok === (o.id === 'fighter')));
  // не хватает и новому, и своему: названы оба
  assert.match(of(L.classes(h({ str: 10, dex: 10, int: 10 })), 'wizard').why, /^Нужно: Интеллект 13 \(у вас 10\), а ещё требование своего класса\. «Воин»: Сила или Ловкость 13/);
  // то же говорит ядро
  const e = { cls: 'cleric', hp: 'avg', picks: {} };
  assert.ok(play(h({ wis: 10 }), { t: 'level.up', entry: e }).no);
});

/** Мастер разрешил (v 1) или передумал (v 0) пускать в класс без 13. @param {string} id @param {number} [v] */
const allow = (id, v = 1) => ({ t: 'gm.set', k: 'cls', id, v });
/** Лист числами и списками, без самих решений мастера: сравнить два листа. @param {any} h */
const sheetOf = (h) => JSON.stringify(D(h), (k, v) => (k === 'gm' || k === 'changes' || typeof v === 'function' ? undefined : v instanceof Map || v instanceof Set ? [...v] : v));

test('мастер разрешил класс и так: открылся он один, уровень берётся, герой верен — каждый из 13 классов и первым, и вторым', () => {
  const base = { str: 8, dex: 8, con: 8, int: 8, wis: 8, cha: 8 };
  const ok = (/** @type {any} */ h) => L.classes(h).filter((o) => o.ok).map((o) => o.id);
  for (const [i, cls] of CLS.entries()) {
    const two = CLS[(i + 1) % CLS.length], n = `${cls} + ${two}`;
    const one = mixHero(L, [[byCls(cls)[0], 1]], { base });
    assert.deepEqual(ok(one), [cls], `${cls}: характеристик не хватает ни на один`);
    assert.ok(L.classes(one).slice(1).every((o) => o.gm === 'may' && o.why), `${cls}: про каждый сказано, чего не хватает`);
    const yes = play(one, allow(two)).hero;
    assert.deepEqual(ok(yes), [cls, two]);
    assert.equal(L.classes(yes).find((o) => o.id === two)?.gm, 'gave');
    assert.equal(L.classes(yes).off, 'own', 'остальным по-прежнему нельзя');
    assert.equal(sheetOf(yes), sheetOf(one), `${n}: чисел листа разрешение не меняет`);
    const { entry, no } = nextLevel(L, yes, { id: byCls(two)[0], cls: two });
    assert.ok(entry, `${n}: ${no}`);
    assert.ok(play(one, { t: 'level.up', entry }).no, `${n}: без слова мастера ядро не пускает`);
    const r = play(yes, { t: 'level.up', entry });
    assert.equal(r.no, undefined, `${n}: ${r.no?.n}`);
    assert.deepEqual(checkHero(r.hero, R), [], n);
    assert.deepEqual(play(yes, allow(two, 0)).hero, one, `${n}: передумал раньше, чем взяли, — записи как не было`);
  }
  for (const bad of [allow('nope'), allow('wizard', 2), allow('wizard', -1)]) assert.ok(play(mixHero(L, [['champion', 1]]), bad).no, JSON.stringify(bad));
});

test('разрешение забрали, когда уровень уже взят: уровень остаётся, а требование снова держит следующие классы', () => {
  const h = mixHero(L, [['champion', 3]], { base: { int: 10 } });
  const of = (/** @type {any} */ x, /** @type {string} */ id) => L.classes(x).find((o) => o.id === id);
  const up = (/** @type {any} */ x) => play(x, { t: 'level.up', entry: nextLevel(L, x, { id: 'school-of-evocation', cls: 'wizard' }).entry }).hero;
  const two = up(play(h, allow('wizard')).hero);
  assert.deepEqual(two.build.lv.map((/** @type {any} */ e) => e.cls), ['fighter', 'fighter', 'fighter', 'wizard']);
  assert.equal(of(two, 'bard')?.ok, true, 'Интеллект волшебника больше никого не держит');
  for (const cmd of [allow('wizard', 0), { t: 'gm.reset' }]) {
    const off = play(two, cmd).hero;
    assert.deepEqual(checkHero(off, R), []);
    assert.deepEqual(off.build.lv, two.build.lv);
    assert.deepEqual(off.build.gm.map((/** @type {any} */ g) => [g.v, g.at]), [[1, 3], [0, 4]], 'остаётся история: разрешил на 3, передумал на 4');
    assert.deepEqual(gmView(off, R).list, [], 'отличий от правил нет');
    assert.equal(of(off, 'bard')?.why, 'Требование есть и у своего класса. «Волшебник»: Интеллект 13 (у вас 10).');
    assert.equal(up(off).build.lv.length, 5, 'взятый класс растёт дальше');
  }
  // уровень отменили: слово мастера в силе, взять его можно снова
  const back = play(two, { t: 'level.down' }).hero;
  assert.equal(of(back, 'wizard')?.ok, true);
  assert.deepEqual(up(back).build.lv, two.build.lv);
});

test('книга, навсегда поднявшая Мудрость, открывает жреца', () => {
  const h = mixHero(L, [['champion', 1]], { base: { wis: 11 } });
  const up = { ...h, build: { ...h.build, gain: [...(h.build.gain || []), { kind: 'ab', id: 'wis', n: 2, by: 'tome-of-understanding' }] } };
  assert.deepEqual(checkHero(up, R), []);
  const ok = (/** @type {any} */ x) => L.classes(x).find((o) => o.id === 'cleric')?.ok;
  assert.deepEqual([ok(h), ok(up)], [false, true]);
  const { entry, no } = nextLevel(L, up, { id: byCls('cleric')[0], cls: 'cleric' });
  assert.ok(entry, no);
  assert.equal(play(up, { t: 'level.up', entry }).no, undefined);
});

test('правило «Второй класс» выключают, только пока класс один: отказ говорит, что сделать', () => {
  const two = mixHero(L, [['champion', 1], ['school-of-evocation', 1]]), off = { t: 'house.set', opt: 'multi', on: false };
  const { no } = play(two, off);
  assert.match(no?.n || '', /Воин, Волшебник.*Пути героя/);
  assert.ok(!/house|opt|multi/.test(no?.n || ''));
  assert.equal(play(mixHero(L, [['champion', 2]]), off).no, undefined);
});

// ——— короткий отдых ———
test('короткий отдых: какие кости хитов бросить, выбирает игрок; не назвал — сначала большие', () => {
  const h = mixHero(L, [['champion', 2], ['school-of-evocation', 3]]);
  const hurt = { ...h, state: { ...h.state, hp: { ...h.state.hp, cur: 1 } } };
  const spent = (/** @type {any} */ cmd) => play(hurt, { t: 'rest.short', ...cmd });
  assert.deepEqual(spent({ dice: { 6: 2 } }).hero.state.hd, { 6: 2 });
  assert.deepEqual(spent({ dice: { 10: 1, 6: 3 } }).hero.state.hd, { 6: 3, 10: 1 });
  assert.deepEqual(spent({ hd: 3 }).hero.state.hd, { 6: 1, 10: 2 });
  assert.equal(spent({ dice: { 6: 2 } }).out.rested.hd, 2);
  assert.match(spent({ dice: { 6: 4 } }).no?.n || '', /к6 осталось 3/);
  assert.match(spent({ dice: { 12: 1 } }).no?.n || '', /к12 у героя нет/);
  assert.equal(spent({ dice: { 6: 0, 10: 0 } }).out.rested, undefined, 'ни одной — просто отдых');
});

test('умение тратит кость хитов: подходят разные — какую, решает игрок; одна подходит — берётся сама', () => {
  const auto = (/** @type {any[]} */ plan) => { const x = mixHero(L, plan); return { ...x, build: { ...x.build, race: 'autognome', sub: undefined, picks: { ...x.build.picks, 'autognome-tools': ['flute', 'lute'] } }, state: { ...x.state, hp: { ...x.state.hp, cur: 1 } } }; };
  const h = auto([['champion', 2], ['school-of-evocation', 3]]), use = (/** @type {any} */ opts = null) => ({ t: 'use', act: 'healing-machine', ...(opts ? { opts } : {}) });
  const ask = play(h, use()).no;
  assert.deepEqual([ask?.code, ask?.need?.field, ask?.need?.from, ask?.need?.words], ['need', 'hd', [10, 6], { 10: 'к10, осталось 2', 6: 'к6, осталось 3' }]);
  const small = play(h, use({ hd: 6 }), 5);
  assert.deepEqual([small.hero.state.hd, small.hero.state.hp.cur], [{ 6: 1 }, 1 + 6 + D(h).mod.con]);
  const big = play(h, use({ hd: 10 }), 9);
  assert.deepEqual([big.hero.state.hd, big.hero.state.hp.cur], [{ 10: 1 }, 1 + 10 + D(h).mod.con]);
  assert.match(play(h, use({ hd: 12 })).no?.n || '', /к10 осталось 2, к6 осталось 3/);
  const last = { ...h, state: { ...h.state, hd: { 10: 2 } } };
  assert.deepEqual(play(last, use()).hero.state.hd, { 10: 2, 6: 1 }, 'к10 кончились: спрашивать не о чем');
  assert.deepEqual(play(auto([['champion', 2]]), use()).hero.state.hd, { 10: 1 }, 'один класс: вопроса нет');
});

test('умение тратит несколько костей хитов: одного размера или вперемешку, решает игрок; бросаются те, что отданы', () => {
  const h = mixHero(L, [['champion', 3], ['school-of-evocation', 2]]), con = D(h).mod.con;
  const wears = (/** @type {string} */ id, /** @type {string} */ eq) => ({ ...h, bag: { ...h.bag, items: [...h.bag.items.map((/** @type {any} */ x) => ({ ...x, eq: undefined })), { uid: 'hd', id, n: 1, eq, att: true }] }, state: { ...h.state, hp: { ...h.state.hp, cur: 1 } } });
  const claws = wears('delvers-claws', 'hands'), use = (/** @type {any} */ opts) => ({ t: 'use', act: 'delvers-claws-k1', opts });
  const ask = play(claws, use({ n: 3 })).no;
  assert.deepEqual([ask?.need?.field, ask?.need?.from, ask?.need?.words], ['hd', [10, '1d10+2d6'], { 10: '3к10', '1d10+2d6': '1к10 и 2к6' }]);
  const mix = play(claws, use({ n: 3, hd: '1d10+2d6' }), 5), same = play(claws, use({ n: 3, hd: 10 }), 5);
  assert.deepEqual([mix.hero.state.hd, mix.hero.log.at(-1).dice.map((/** @type {any} */ x) => x.d), mix.hero.state.hp.cur], [{ 6: 2, 10: 1 }, [10, 6, 6], 1 + 6 * 3 + con]);
  assert.deepEqual([same.hero.state.hd, same.hero.log.at(-1).dice.map((/** @type {any} */ x) => x.d)], [{ 10: 3 }, [10, 10, 10]]);
  assert.match(play(claws, use({ n: 3, hd: 6 })).no?.n || '', /к10 осталось 3, к6 осталось 2/);
  // доспех ест половину костей, а одного размера столько нет: не отказ, а разные
  const armor = wears('living-armor', 'armor'), fed = play({ ...armor, state: { ...armor.state, hd: { 10: 1, 6: 1 } } }, { t: 'use', act: 'living-armor-k1', opts: { n: 3 } });
  assert.deepEqual(fed.hero.state.hd, { 10: 3, 6: 2 });
  assert.match(play(armor, { t: 'use', act: 'living-armor-k1', opts: { n: 6 } }).no?.n || '', /кончились/);
});

test('возвращение ячеек и книга считаются по своему классу: старшие ячейки не предлагают, старшее заклинание ждёт его уровня', () => {
  const h = mixHero(L, [['life-domain', 5], ['school-of-evocation', 3]]), full = Object.fromEntries(D(h).slots.map((/** @type {any} */ x) => [x.lvl, x.max]));
  assert.deepEqual(full, { 1: 4, 2: 3, 3: 3, 4: 2 }, 'общая таблица: 8 уровень заклинателя');
  const use = (/** @type {any} */ used, /** @type {any} */ opts) => play({ ...h, state: { ...h.state, rest: { k: 'short' }, slots: { used } } }, { t: 'use', act: 'arcane-recovery', ...(opts ? { opts } : {}) });
  const ask = use(full, null).no;
  assert.deepEqual([ask?.need?.from, ask?.need?.sum], [[1, 2], 2], 'волшебник 3 уровня: сумма кругов до 2');
  assert.deepEqual(use(full, { slots: [2] }).hero.state.slots.used, { ...full, 2: 2 });
  assert.match(use({ 4: 1 }, null).no?.n || '', /до 2 круга, а потрачены только старше/);
  const rich = { ...h, bag: { ...h.bag, money: { gp: 5000 } } }, have = new Set(D(h).book.wizard);
  const spell = (/** @type {number} */ lvl) => [...R.spells.values()].find((x) => x.lvl === lvl && x.lists?.includes('wizard') && !have.has(x.id))?.id;
  assert.equal(play(rich, { t: 'book.copy', spell: spell(2) }).no, undefined);
  assert.match(play(rich, { t: 'book.copy', spell: spell(3) }).no?.n || '', /до нового уровня класса «Волшебник»/);
});

test('умения и запасы двух классов с одним именем подписаны, чьи они; у героя одного класса имена прежние', () => {
  const two = D(mixHero(L, [['oath-of-conquest', 3], ['war-domain', 3]], { opt: { tce: true } }));
  const same = two.acts.filter((/** @type {any} */ a) => a.n === 'Направленный удар');
  assert.deepEqual(same.map((/** @type {any} */ a) => a.of).sort(), ['жрец', 'паладин']);
  assert.deepEqual(Object.values(two.res).filter((/** @type {any} */ r) => /^Обуздание/.test(r.n)).map((/** @type {any} */ r) => r.n).sort(), ['Обуздание божественной силы (жрец)', 'Обуздание божественной силы (паладин)']);
  assert.ok(two.acts.filter((/** @type {any} */ a) => !/Направленный удар|Обуздание/.test(a.n || a.src.n)).every((/** @type {any} */ a) => a.of === undefined), 'остальным слово не нужно');
  const one = D(mixHero(L, [['oath-of-conquest', 3]], { opt: { tce: true } }));
  assert.ok(one.acts.every((/** @type {any} */ a) => a.of === undefined));
  assert.ok(Object.values(one.res).some((/** @type {any} */ r) => r.n === 'Обуздание божественной силы'));
});
