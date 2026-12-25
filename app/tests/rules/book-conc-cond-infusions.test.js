// Таблицы-проверки по книге (тред «Сверить вливания, состояния и концентрацию с правилами», 2026-12-19):
// 1) 15 состояний — что запрещают и дают, что тянут за собой, как снимаются, иммунитеты (SRD 5.1, приложение «Состояния»);
// 2) концентрация — когда теряется, спасбросок, одна за раз, умения и вещи (SRD 5.1, «Накладывание заклинаний» → «Концентрация»);
// 3) вливания изобретателя — уровень, на что, настройка, заряды и как работают («Котёл Таши» 2020, стр. 20–23; английский оригинал).
// Каждая строка — ожидание, записанное руками из книги; ядро и данные сверяются с ним, а не сами с собой.
// Если в репозитории есть дословная база SRD 5.1 (app/srd/5.1), цитаты строк ищутся в ней слово в слово.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { makeRules } from '../../engine/format/check.js';
import { checkHero } from '../../engine/format/hero.js';
import { derive } from '../../engine/core/derive.js';
import { apply } from '../../engine/core/apply.js';
import { rollInfo } from '../../engine/core/rolls.js';
import { offers } from '../../engine/core/offers.js';
import { rules2014 } from '../../rules/2014/index.js';
import { standInBundle, walk } from './helpers.js';

const bundle = standInBundle();
const rules = makeRules(bundle);

/** Дословный SRD 5.1, если он уже в репозитории (PR «Дословная база правил 2014»). @param {string} file */
const srd = (file) => {
  const p = new URL(`../../srd/5.1/${file}`, import.meta.url);
  return existsSync(p) ? readFileSync(p, 'utf8').replace(/[’‘]/g, "'") : null;
};

/** Команды подряд; отказ — ошибка теста. vals — что выпадет на к20 и костях по очереди. @param {any} hero @param {any[]} cmds @param {number[]} [vals] */
function run(hero, cmds, vals = []) {
  let i = 0;
  const src = () => (vals[i++] ?? 10) - 1;
  let h = hero;
  /** @type {any} */
  let r = null;
  for (const cmd of cmds) {
    r = apply(h, cmd, rules, { src });
    assert.equal(r.no, undefined, `${cmd.t} ${cmd.act ?? cmd.spell ?? cmd.id ?? ''}: отказ «${r.no?.n}»`);
    h = r.hero;
  }
  return r;
}

/** Герой класса cls подкласса sub на уровне L (как его поднял бы аккуратный игрок). @param {string} cls @param {string} sub @param {number} L */
function at(cls, sub, L) {
  /** @type {any} */
  let out = null;
  walk(sub, bundle, (lvl, hero) => { if (lvl === L) out = structuredClone(hero); }, cls);
  return out;
}

// ——— 1. Состояния ———

/**
 * Состояние → что в книге (цитата SRD 5.1) → чем это записано в данных. mods — ключи изменений с условием (k или k?if),
 * implies — какие состояния идут вместе. Всё, что в книге словами без цифр (вес ×10, «не знает об окружении»,
 * «не может подойти к источнику страха»), — текстом, в mods его нет.
 * @type {Record<string, {quote: string[], mods: string[], implies?: string[]}>}
 */
const CONDITIONS_BOOK = {
  blinded: { quote: ["automatically fails any ability check that requires sight", "Attack rolls against the creature have advantage, and the creature's attack rolls have disadvantage"], mods: ['dis.attack', 'adv.attacked', 'check.fail?sense:sight'] },
  charmed: { quote: ["can't attack the charmer or target the charmer with harmful abilities or magical effects"], mods: [] },
  deafened: { quote: ["automatically fails any ability check that requires hearing"], mods: ['check.fail?sense:hear'] },
  frightened: { quote: ['has disadvantage on ability checks and attack rolls while the source of its fear is within line of sight', "can't willingly move closer to the source of its fear"], mods: ['dis.check?see:frightened', 'dis.attack?see:frightened'] },
  grappled: { quote: ["speed becomes 0, and it can't benefit from any bonus to its speed", 'The condition ends if the grappler is incapacitated'], mods: ['speed.mul'] },
  // только это: ни действий, ни реакций (бонусное действие — тоже действие). Автопровала против захвата в книге нет
  incapacitated: { quote: ["An incapacitated creature can't take actions or reactions."], mods: ['no.action', 'no.bonus', 'no.reaction'] },
  invisible: { quote: ["Attack rolls against the creature have disadvantage, and the creature's attack rolls have advantage"], mods: ['adv.attack', 'dis.attacked'] },
  paralyzed: { quote: ["is incapacitated (see the condition) and can't move or speak", 'automatically fails Strength and Dexterity saving throws', 'Any attack that hits the creature is a critical hit if the attacker is within 5 feet'], mods: ['no.move', 'no.speech', 'save.fail.str', 'save.fail.dex', 'adv.attacked', 'crit.taken.near'], implies: ['incapacitated'] },
  // критического с 5 футов у окаменевшего нет
  petrified: { quote: ['Its weight increases by a factor of ten', 'The creature has resistance to all damage', 'a poison or disease already in its system is suspended, not neutralized'], mods: ['no.move', 'no.speech', 'save.fail.str', 'save.fail.dex', 'adv.attacked', 'res.all', 'cimm.poisoned', 'immune.poison', 'immune.disease'], implies: ['incapacitated'] },
  poisoned: { quote: ['has disadvantage on attack rolls and ability checks'], mods: ['dis.attack', 'dis.check'] },
  prone: { quote: ["only movement option is to crawl, unless it stands up", 'An attack roll against the creature has advantage if the attacker is within 5 feet of the creature. Otherwise, the attack roll has disadvantage'], mods: ['dis.attack', 'adv.attacked?near:5', 'dis.attacked?!near:5'] },
  restrained: { quote: ['The creature has disadvantage on Dexterity saving throws'], mods: ['speed.mul', 'adv.attacked', 'dis.attack', 'dis.save-dex'] },
  // говорит, запинаясь: речь не запрещена; критического с 5 футов нет
  stunned: { quote: ["can't move, and can speak only falteringly"], mods: ['no.move', 'save.fail.str', 'save.fail.dex', 'adv.attacked'], implies: ['incapacitated'] },
  unconscious: { quote: ["can't move or speak, and is unaware of its surroundings", "drops whatever it's holding and falls prone"], mods: ['no.move', 'no.speech', 'save.fail.str', 'save.fail.dex', 'adv.attacked', 'crit.taken.near'], implies: ['incapacitated', 'prone'] },
  exhaustion: { quote: ['Finishing a long rest reduces a creature\'s exhaustion level by 1, provided that the creature has also ingested some food and drink'], mods: [] },
};

/** Ступени истощения по таблице книги: 1 помеха проверкам … 5 скорость 0, 6 смерть. */
const EXHAUSTION_BOOK = [['dis.check'], ['speed.mul'], ['dis.attack', 'dis.save'], ['hp.max.mul'], ['speed.mul'], []];

test('состояния: 15 штук, изменения каждого ровно как в книге', () => {
  const list = rules2014().conditions;
  assert.deepEqual(list.map((/** @type {any} */ c) => c.id).sort(), Object.keys(CONDITIONS_BOOK).sort());
  for (const c of list) {
    const want = CONDITIONS_BOOK[c.id];
    const got = (c.mods || []).map((/** @type {any} */ m) => (m.if ? `${m.k}?${m.if}` : m.k));
    assert.deepEqual(got.sort(), [...want.mods].sort(), `«${c.n}»: изменения`);
    assert.deepEqual([...(c.implies || [])].sort(), [...(want.implies || [])].sort(), `«${c.n}»: что тянет за собой`);
  }
  const exh = list.find((/** @type {any} */ c) => c.id === 'exhaustion');
  assert.deepEqual(exh.steps.map((/** @type {any[]} */ s) => s.map((m) => m.k)), EXHAUSTION_BOOK);
});

test('состояния: цитаты строк таблицы есть в дословном SRD 5.1 (когда база в репозитории)', (t) => {
  const text = srd('conditions.md');
  if (!text) {
    t.skip('app/srd/5.1 ещё не влит');
    return;
  }
  for (const [id, row] of Object.entries(CONDITIONS_BOOK)) for (const q of row.quote) assert.ok(text.includes(q), `${id}: «${q}» нет в SRD 5.1`);
});

test('иммунитет к состоянию от умения приостанавливает уже наложенное, а не снимает (Бездумная ярость)', () => {
  const h = at('barbarian', 'berserker', 6);
  const r = run(h, [{ t: 'cond.on', id: 'frightened' }, { t: 'cond.on', id: 'charmed' }]);
  assert.deepEqual(derive(r.hero, rules).cond.sort(), ['charmed', 'frightened']);
  const rage = run(r.hero, [{ t: 'use', act: 'rage' }]);
  const sh = derive(rage.hero, rules);
  assert.deepEqual(sh.cond, [], 'в Ярости испуг и очарование не действуют');
  assert.deepEqual(sh.paused.sort(), ['charmed', 'frightened'], 'но и не сняты');
  assert.equal(rollInfo(sh, { kind: 'check', ab: 'str' }).adv, 1, 'помехи от испуга нет (а преимущество Ярости есть)');
  const off = run(rage.hero, [{ t: 'act.end', id: 'rage' }]);
  assert.deepEqual(derive(off.hero, rules).cond.sort(), ['charmed', 'frightened'], 'Ярость кончилась — состояния снова действуют');
});

test('приостановленное состояние не тянет за собой своё: иммунитет к параличу — нет и Недееспособности', () => {
  const h = at('wizard', 'school-of-evocation', 5);
  const r = run(h, [{ t: 'cond.on', id: 'paralyzed' }]);
  r.hero.over = [{ k: 'cimm.paralyzed' }];
  const sh = derive(r.hero, rules);
  assert.deepEqual(sh.cond, []);
  assert.deepEqual(sh.paused, ['paralyzed']);
  assert.deepEqual(sh.no, {});
});

test('недееспособный не действует и вне боя: вырваться из захвата нельзя, заклинание тоже', () => {
  const h = at('sorcerer', 'draconic-bloodline', 5);
  const r = run(h, [{ t: 'cond.on', id: 'grappled', by: 'Огр' }, { t: 'cond.on', id: 'stunned' }]);
  assert.equal(apply(r.hero, { t: 'use', act: 'escape', opts: { skill: 'athletics' } }, rules, {}).no?.code, 'incapacitated');
  assert.equal(apply(r.hero, { t: 'cast', spell: 'darkness' }, rules, {}).no?.code, 'incapacitated');
});

test('истощение: ступени складываются, продолжительный отдых снимает одну, 6 — смерть', () => {
  const h = at('wizard', 'school-of-evocation', 5);
  const max = derive(h, rules).hp.max;
  let r = run(h, [{ t: 'cond.on', id: 'exhaustion', n: 4 }]);
  assert.equal(derive(r.hero, rules).hp.max, Math.floor(max / 2));
  assert.equal(rollInfo(derive(r.hero, rules), { kind: 'conc' }).adv, -1, 'ступень 3: помеха спасброскам, концентрации тоже');
  r = run(r.hero, [{ t: 'rest.long' }]);
  assert.equal(r.hero.state.exh, 3);
  r = run(h, [{ t: 'cond.on', id: 'exhaustion', n: 6 }]);
  assert.equal(r.hero.state.death?.dead, true);
});

// ——— 2. Концентрация ———

/** Чародей 5 уровня (тифлинг) с настоящими заклинаниями: Туманное облако и Ведьмин снаряд (концентрация), Волшебная стрела (нет). */
function caster() {
  const h = at('sorcerer', 'draconic-bloodline', 5);
  const one = h.build.lv[0].picks['sorcerer-spells'];
  h.build.lv[0].picks['sorcerer-spells'] = ['fog-cloud', 'witch-bolt', ...one.slice(2)];
  h.build.lv[1].picks['sorcerer-spells'] = ['magic-missile'];
  assert.deepEqual(checkHero(h, rules), []);
  return h;
}
const FOG = { t: 'cast', spell: 'fog-cloud', slot: 1 };

/**
 * Когда концентрация теряется (SRD 5.1): другое заклинание с концентрацией; урон и провал спасброска; недееспособность; смерть.
 * Ярость варвара: «не можете накладывать заклинания и концентрироваться на них». Не теряется: обычное действие, заклинание
 * без концентрации, урон при успешном спасброске, состояния без недееспособности.
 * Строка: [что случилось, команды, Сл спасброска концентрации или null (броска нет), концентрация осталась].
 * Кубик подбирается так, чтобы итог был ровно Сл (успех) или на 1 меньше (провал): так проверяется и сама Сл.
 * @type {Array<[string, any[], number|null, boolean]>}
 */
const CONC_BOOK = [
  ['другое заклинание с концентрацией', [{ t: 'cast', spell: 'witch-bolt', slot: 1 }], null, false],
  ['заклинание без концентрации', [{ t: 'cast', spell: 'magic-missile', slot: 1 }], null, true],
  ['урон 9: Сл 10, итог на 1 меньше — провал', [{ t: 'hp.damage', n: 9 }], 10, false],
  ['урон 9: Сл 10, итог ровно 10 — успех', [{ t: 'hp.damage', n: 9 }], 10, true],
  ['урон 31: Сл 15 (половина урона вниз больше 10), итог 14 — провал', [{ t: 'hp.damage', n: 31 }], 15, false],
  ['урон 31: Сл 15, итог ровно 15 — успех', [{ t: 'hp.damage', n: 31 }], 15, true],
  ['урон весь во временные хиты — спасбросок всё равно, провал', [{ t: 'hp.temp', n: 40 }, { t: 'hp.damage', n: 9 }], 10, false],
  ['хиты до 0 (без сознания)', [{ t: 'hp.damage', n: 'all' }], null, false],
  ...['incapacitated', 'paralyzed', 'stunned', 'petrified', 'unconscious'].map((id) => /** @type {[string, any[], null, boolean]} */ ([`состояние ${id}`, [{ t: 'cond.on', id }], null, false])),
  ...['blinded', 'charmed', 'deafened', 'frightened', 'grappled', 'invisible', 'poisoned', 'prone', 'restrained'].map((id) => /** @type {[string, any[], null, boolean]} */ ([`состояние ${id}`, [{ t: 'cond.on', id }], null, true])),
  ['истощение 5', [{ t: 'cond.on', id: 'exhaustion', n: 5 }], null, true],
  ['истощение 6 — смерть', [{ t: 'cond.on', id: 'exhaustion', n: 6 }], null, false],
  ['мастер просит спасбросок (волна): Сл 10, провал', [{ t: 'conc.check' }], 10, false],
  ['мастер просит спасбросок: Сл 10, успех', [{ t: 'conc.check' }], 10, true],
  ['мастер просит спасбросок Сл 15: провал', [{ t: 'conc.check', dc: 15 }], 15, false],
];

for (const [what, cmds, dc, kept] of CONC_BOOK) {
  test(`концентрация по книге: ${what} — ${kept ? 'держится' : 'прерывается'}`, () => {
    const h = run(caster(), [FOG]).hero;
    assert.deepEqual(h.state.conc, { id: 'fog-cloud', slot: 1 });
    const mod = derive(h, rules).saves.con.v;
    const list = cmds.map((c) => (c.n === 'all' ? { ...c, n: h.state.hp.cur } : c));
    const vals = dc === null ? [] : [kept ? dc - mod : dc - mod - 1];
    const r = run(h, list, vals);
    if (dc !== null) {
      const e = r.hero.log.filter((/** @type {any} */ x) => x.kind === 'conc').at(-1);
      assert.equal(e?.dc, dc, 'Сл спасброска');
    }
    assert.equal(r.hero.state.conc?.id === 'fog-cloud', kept);
    if (!kept) assert.ok(!(r.hero.state.act || []).some((/** @type {any} */ a) => a.id === 'fog-cloud'), 'заклинание ушло вместе с концентрацией');
  });
}

test('концентрация: Сл = 10 или половина урона (вниз), если больше; отдельный спасбросок на каждый источник', () => {
  const h = run(caster(), [FOG]).hero;
  for (const [n, dc] of [[1, 10], [21, 10], [22, 11], [23, 11], [30, 15]]) {
    const r = run(h, [{ t: 'hp.damage', n }], [20]);
    assert.equal(r.out.conc.dc, dc, `урон ${n}`);
  }
  const two = run(h, [{ t: 'hp.damage', n: 4 }, { t: 'hp.damage', n: 4 }], [20, 20]);
  assert.equal(two.hero.log.filter((/** @type {any} */ e) => e.kind === 'conc').length, 2);
});

test('концентрация: Ярость прерывает концентрацию на заклинании и не даёт накладывать заклинания', () => {
  const h = at('barbarian', 'berserker', 5);
  h.state.conc = { id: 'bless' };
  h.state.act = [{ id: 'bless', src: 'spell', conc: true, left: '1 min' }];
  const r = run(h, [{ t: 'use', act: 'rage' }]);
  assert.equal(r.hero.state.conc, null);
  assert.equal(r.out.concWhy, 'no-conc');
  assert.ok(derive(r.hero, rules).no.conc);
  assert.ok(rules2014().classes.find((/** @type {any} */ c) => c.id === 'barbarian').feats.find((/** @type {any} */ f) => f.id === 'rage').acts[0].eff.mods.some((/** @type {any} */ m) => m.k === 'no.conc'));
});

test('концентрация: что меняет спасбросок по книге — Боевой заклинатель и Таинственный разум (преимущество), Песнь клинка (+Интеллект), Звёздный дракон (не ниже 10)', () => {
  const all = rules2014();
  const modsOf = (/** @type {any[]} */ list, /** @type {string} */ id) => list.find((x) => x.id === id).mods.map((/** @type {any} */ m) => m.k);
  assert.ok(modsOf(all.feats, 'war-caster').includes('adv.conc'));
  assert.ok(modsOf(all.options, 'eldritch-mind').includes('adv.conc'));
  // Песнь клинка: + Интеллект прибавляется к спасброску концентрации сам (условие «против концентрации» — это он и есть)
  const blade = at('wizard', 'bladesinging', 5);
  const sh = derive(blade, rules);
  const r = run(blade, [{ t: 'use', act: 'bladesong' }, { t: 'cast', spell: 'darkness' }, { t: 'hp.damage', n: 4 }], [5]);
  const e = r.hero.log.at(-1);
  assert.equal(e.kind, 'conc');
  assert.equal(e.mod, sh.saves.con.v + Math.max(1, sh.mod.int));
  assert.equal(e.ok, true, '5 + Телосложение + Интеллект против Сл 10');
});

test('концентрация: умения «как будто концентрируетесь на заклинании» — одна концентрация на всё', () => {
  const all = rules2014();
  /** @type {string[]} */
  const ids = [];
  /** @param {any} x */
  const walkIn = (x) => {
    if (!x || typeof x !== 'object') return;
    if (Array.isArray(x)) { x.forEach(walkIn); return; }
    if (x.eff?.conc && typeof x.id === 'string' && x.cost) ids.push(x.id);
    for (const v of Object.values(x)) walkIn(v);
  };
  walkIn([all.classes, all.subclasses, all.options, all.feats, all.races]);
  // по книге: Призрачный взгляд, Управление тяжестью, Горизонт событий, Предпочтительный противник, Видения прошлого,
  // Призыв двойника, Драконье присутствие (трепет или страх), Тёмное исступление, Проекция духа, Мантия величия, Малая алхимия (держится концентрацией до часа)
  assert.deepEqual([...new Set(ids)].sort(), ['adjust-density', 'dark-delirium', 'draconic-presence-awe', 'draconic-presence-fear', 'event-horizon', 'favored-foe', 'ghostly-gaze', 'invoke-duplicity', 'mantle-of-majesty', 'minor-alchemy', 'spirit-projection', 'visions-of-the-past']);
});

test('концентрация: перебросы и «провал стал успехом» после броска возвращают концентрацию (Везунчик)', () => {
  const h = run(caster(), [FOG]).hero;
  h.state.res = { ...(h.state.res || {}) };
  const r = run(h, [{ t: 'hp.damage', n: 4 }], [3]);
  assert.equal(r.hero.state.conc, null);
  const id = r.hero.log.at(-1).id;
  // кость к проваленному спасброску (Любимчик богов и подобное) — через add-to-roll; здесь проверяется общий код: переброс
  const re = run(r.hero, [{ t: 'house.set', rule: 'insp_any', on: true }, { t: 'insp.set', n: 1 }, { t: 'reroll', roll: id, via: 'insp' }], [15]);
  assert.equal(re.hero.state.conc?.id, 'fog-cloud');
});

test('Мысленный клинок воина-псионика: атака бонусным действием — только пока держится «Телекинез»', () => {
  const f = rules2014().subclasses.flatMap((/** @type {any} */ s) => s.feats).flatMap((/** @type {any} */ x) => x.acts || []).find((/** @type {any} */ a) => a.id === 'telekinetic-master-attack');
  assert.equal(f.if, 'act:telekinesis');
});

// ——— 3. Вливания изобретателя ———

/**
 * Вливание → [уровень изобретателя, нужна ли настройка, на какую вещь (слово из описания), заряды {max, back}].
 * «Котёл Таши», стр. 20–23 (английский оригинал).
 * @type {Record<string, [number, boolean, string, {max:number, roll:string}|null]>}
 */
const INFUSIONS_BOOK = {
  'arcane-propulsion-armor': [14, true, 'доспех', null],
  'armor-of-magical-strength': [2, true, 'доспех', { max: 6, roll: '1d6' }],
  'boots-of-the-winding-path': [6, true, 'сапоги', null],
  'enhanced-arcane-focus': [2, true, 'жезл, посох или волшебная палочка', null],
  'enhanced-defense': [2, false, 'доспех или щит', null],
  'enhanced-weapon': [2, false, 'простое или воинское оружие', null],
  'helm-of-awareness': [10, true, 'шлем', null],
  'homunculus-servant': [2, false, 'самоцвет или кристалл', null],
  'mind-sharpener': [2, false, 'доспех или мантия', { max: 4, roll: '1d4' }],
  'radiant-weapon': [6, true, 'простое или воинское оружие', { max: 4, roll: '1d4' }],
  'repeating-shot': [2, true, 'простое или воинское оружие со свойством «боеприпас»', null],
  'repulsion-shield': [6, true, 'щит', { max: 4, roll: '1d4' }],
  'resistant-armor': [6, true, 'доспех', null],
  'returning-weapon': [2, false, 'простое или воинское оружие со свойством «метательное»', null],
  'spell-refueling-ring': [6, true, 'кольцо', null],
};

test('вливания: уровень, настройка, вещь и заряды каждого — как в книге', () => {
  const all = rules2014().options.filter((/** @type {any} */ o) => o.grp === 'artificer-infusion' && !o.id.startsWith('replicate-'));
  assert.deepEqual(all.map((/** @type {any} */ o) => o.id).sort(), Object.keys(INFUSIONS_BOOK).sort());
  for (const o of all) {
    const [lvl, att, what, charges] = INFUSIONS_BOOK[o.id];
    assert.equal(o.lvl ?? 2, lvl === 2 ? 2 : lvl, `${o.id}: уровень`);
    const inf = o.acts.find((/** @type {any} */ a) => a.id === `infuse-${o.id}`);
    assert.equal(!!inf.eff.att, att, `${o.id}: настройка`);
    assert.ok(inf.note.startsWith(`вещь: ${what}`), `${o.id}: на что — «${inf.note}»`);
    assert.equal(inf.eff.cap?.tag, 'infusion', `${o.id}: считается в «Вещи с вливанием»`);
    assert.equal(inf.when, 'rest-long', `${o.id}: после продолжительного отдыха`);
    const res = (o.res || [])[0];
    assert.deepEqual(res ? { max: res.max, roll: res.roll } : null, charges, `${o.id}: заряды`);
    if (res) assert.equal(res.on, 'dawn', `${o.id}: заряды возвращаются на рассвете`);
  }
});

test('вливания: копии волшебных вещей — 51 вещь, таблицы по уровням 2/6/10/14 и настройка как в книге', () => {
  const rep = rules2014().options.filter((/** @type {any} */ o) => o.grp === 'artificer-infusion' && o.id.startsWith('replicate-') && !o.id.startsWith('replicate-common'));
  const by = /** @type {Record<number, number>} */ ({});
  for (const o of rep) by[o.lvl ?? 2] = (by[o.lvl ?? 2] || 0) + 1;
  assert.deepEqual(by, { 2: 8, 6: 8, 10: 22, 14: 13 });
  // без настройки по книге: вся таблица 2 уровня, у 6 — всё, кроме Эльфийского плаща и Очаровывающих линз; Колчан Элонны, кандалы, рог
  const noAtt = rep.filter((/** @type {any} */ o) => !/нужна настройка/.test(o.note)).map((/** @type {any} */ o) => o.id.slice(10)).sort();
  assert.deepEqual(noAtt, ['alchemy-jug', 'bag-of-holding', 'boots-of-elvenkind', 'cap-of-water-breathing', 'cloak-of-the-manta-ray', 'dimensional-shackles', 'gloves-of-thievery', 'goggles-of-night', 'horn-of-blasting', 'lantern-of-revealing', 'pipes-of-haunting', 'quiver-of-ehlonna', 'ring-of-water-walking', 'rope-of-climbing', 'sending-stones', 'wand-of-magic-detection', 'wand-of-secrets']);
});

/** Изобретатель-алхимик уровня L с вливаниями: на 2 уровне list2, остальные уровни как выбрал walk без повторов. @param {number} L @param {string[]} list2 */
function artificer(L, list2) {
  const h = at('artificer', 'alchemist', L);
  const later = h.build.lv.slice(2).flatMap((/** @type {any} */ e) => e.picks['artificer-infusions'] || []);
  for (const e of h.build.lv.slice(2)) if (e.picks['artificer-infusions']) e.picks['artificer-infusions'] = e.picks['artificer-infusions'].map((/** @type {string} */ id) => (list2.includes(id) ? Object.keys(INFUSIONS_BOOK).find((x) => !list2.includes(x) && !later.includes(x)) : id));
  h.build.lv[1].picks['artificer-infusions'] = list2;
  assert.deepEqual(checkHero(h, rules), []);
  return h;
}

test('вливания: вещь с настройкой занимает место настройки; места нет — вливание «на себя» не встаёт', () => {
  const h = artificer(2, ['enhanced-arcane-focus', 'enhanced-defense', 'mind-sharpener', 'armor-of-magical-strength']);
  const r = run(h, [{ t: 'use', act: 'infuse-enhanced-arcane-focus', opts: { self: true } }]);
  const sh = derive(r.hero, rules);
  // три вещи из сумки с настройкой + фокусировка = 4 > 3
  const full = structuredClone(h);
  full.bag.items.push(...['ring-of-protection', 'cloak-of-protection', 'amulet-of-health'].map((id, i) => ({ uid: `a${i}`, id, att: true })));
  const no = apply(full, { t: 'use', act: 'infuse-enhanced-arcane-focus', opts: { self: true } }, rules, {});
  assert.equal(no.no?.code, 'three');
  // вливание без настройки встаёт
  assert.equal(apply(full, { t: 'use', act: 'infuse-enhanced-defense', opts: { self: true } }, rules, {}).no, undefined);
  // отдал союзнику — место настройки не занимает
  assert.equal(apply(full, { t: 'use', act: 'infuse-enhanced-arcane-focus', opts: { self: false } }, rules, {}).no, undefined);
  assert.ok(sh.spells !== undefined);
});

test('вливания: Обостритель разума — проваленный спасбросок концентрации реакцией становится успехом, концентрация возвращается', () => {
  const h = run(artificer(5, ['mind-sharpener', 'enhanced-defense', 'enhanced-weapon', 'armor-of-magical-strength']), [{ t: 'use', act: 'infuse-mind-sharpener', opts: { self: true } }]).hero;
  const cast = derive(h, rules).spells.find((/** @type {any} */ s) => rules.spells.get(s.id)?.conc && s.how !== 'innate');
  const conc = run(h, [{ t: 'cast', spell: cast.id, slot: Math.max(1, rules.spells.get(cast.id).lvl) }]).hero;
  const r = run(conc, [{ t: 'hp.damage', n: 4 }], [2]);
  assert.equal(r.hero.state.conc, null);
  const roll = r.hero.log.at(-1).id;
  const o = offers(r.hero, { t: 'fail-save', roll }, rules).list.find((/** @type {any} */ x) => x.id === 'mind-sharpener');
  assert.ok(o?.can, 'предложен после провала концентрации');
  const back = run(r.hero, [o.cmd]);
  assert.equal(back.hero.state.conc?.id, cast.id);
  assert.equal(derive(back.hero, rules).res['mind-sharpener-charges'].left, 3);
  // к обычному спасброску Телосложения — нет
  const plain = run(h, [{ t: 'roll.save', ab: 'con', dc: 20 }], [2]);
  assert.ok(!offers(plain.hero, { t: 'fail-save', roll: plain.hero.log.at(-1).id }, rules).list.some((/** @type {any} */ x) => x.id === 'mind-sharpener'));
  assert.equal(apply(plain.hero, { t: 'use', act: 'mind-sharpener', opts: { roll: plain.hero.log.at(-1).id } }, rules, {}).no?.code, 'not-this');
});

test('вливания: Кольцо восполнения заклинаний возвращает одну потраченную ячейку не выше 3 круга, раз до рассвета', () => {
  const h = artificer(6, ['enhanced-defense', 'enhanced-weapon', 'mind-sharpener', 'armor-of-magical-strength']);
  h.build.lv[5].picks['artificer-infusions'] = ['spell-refueling-ring', 'homunculus-servant'];
  assert.deepEqual(checkHero(h, rules), []);
  const sp = derive(h, rules).spells.find((/** @type {any} */ s) => rules.spells.get(s.id)?.lvl === 2 && s.how === 'prepared');
  const r = run(h, [{ t: 'use', act: 'infuse-spell-refueling-ring', opts: { self: true } }, { t: 'cast', spell: sp.id, slot: 2 }]);
  assert.deepEqual(r.hero.state.slots.used, { 2: 1 });
  const back = run(r.hero, [{ t: 'use', act: 'spell-refueling', opts: { slot: 2 } }]);
  assert.deepEqual(back.hero.state.slots.used, {});
  assert.ok(apply(back.hero, { t: 'use', act: 'spell-refueling', opts: { slot: 1 } }, rules, {}).no, 'второй раз до рассвета — нет');
});

test('вливания: свойства доспеха и щита — только пока доспех или щит на вас', () => {
  const opts = rules2014().options;
  const mods = (/** @type {string} */ id) => opts.find((/** @type {any} */ o) => o.id === id).acts[0].eff.mods;
  assert.equal(mods('resistant-armor')[0].if, 'armor:any');
  assert.equal(mods('arcane-propulsion-armor')[0].if, 'armor:any');
  assert.equal(mods('repulsion-shield')[0].if, 'shield');
});
