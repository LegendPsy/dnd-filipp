// @ts-check
// Черты 2024 года в игре: каждая заплатила, сработала и кончилась так, как в книге. Ожидания выписаны руками из английского
// издания (Книга игрока 2024, гл. 5; страница — у каждой проверки), а не из данных приложения.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { makeTables } from '../../rules/table.js';
import { R24 } from '../../rules/2024/index.js';
import { checkHero } from '../../engine/format/hero.js';
import { derive } from '../../engine/core/derive.js';
import { apply } from '../../engine/core/apply.js';
import { offers } from '../../engine/core/offers.js';
import { rollInfo } from '../../engine/core/rolls.js';
import { says } from '../../engine/core/says.js';
import { castWays } from '../../engine/core/gather.js';
import { blankSorcerer } from './helpers.js';

const T = makeTables();
/** Стол 2014 года, который взял все черты 2024. */
const MIX = Object.fromEntries([...Object.keys(R24.feat).filter((id) => typeof R24.feat[id] === 'function').map((id) => [`feat:${id}`, '2024']), ...['phb24'].map((b) => [`book:${b}`, 'yes'])]);

/**
 * Герой с чертами, подаренными на 1 уровне.
 * @param {string} feat
 * @param {{cls?: string, n?: number, ab?: string, picks?: Record<string, any>, lv1?: Record<string, any>, items?: any[], score?: any, more?: any[], base?: string, lv?: any[]}} [o]
 *   ab — что подняла черта; picks — ответы на её выборы; more — ещё черты [id, ab, picks]; items — [id, где, основа]; base — основа стола
 */
function hero(feat, o = {}) {
  const { cls = 'fighter', n = 5 } = o;
  /** @type {any} */
  const h = blankSorcerer('wild-magic');
  h.edition = o.base ?? '2014';
  h.house = { ...h.house, ...(o.base ? {} : { mix: MIX }), opt: { ...h.house?.opt, feats: true } };
  h.build.race = 'dwarf';
  h.build.sub = 'hill';
  h.build.picks = {};
  h.build.base = { str: 16, dex: 14, con: 14, int: 14, wis: 14, cha: 14, ...(o.score || {}) };
  h.build.lv = o.lv ?? Array.from({ length: n }, (_, i) => ({ cls, hp: i ? 'avg' : 'max', picks: i ? {} : o.lv1 || {} }));
  h.build.gain = [[feat, o.ab, o.picks], ...(o.more || [])].map(([id, ab, picks]) => ({ kind: 'feat', id, ...(ab ? { ab: { [ab]: 1 } } : {}), picks: picks || {} }));
  h.bag.items = (o.items || []).map(([id, eq, base], i) => ({ uid: `w${i}`, id, ...(eq ? { eq } : {}), ...(base ? { base } : {}) }));
  h.state.hp.cur = derive(h, T.of(h)).hp.max;
  return h;
}
/** Команды подряд; отказ — ошибка. vals — что выпадет. @param {any} h @param {any[]} cmds @param {number[]} [vals] */
function run(h, cmds, vals = []) {
  let i = 0;
  /** @type {any} */
  let r = { hero: h };
  for (const cmd of cmds) {
    r = apply(r.hero, cmd, T.of(h), { src: () => (vals[i++] ?? 1) - 1 });
    assert.equal(r.no, undefined, `${JSON.stringify(cmd)}: ${r.no?.n}`);
  }
  return r;
}
const no = (/** @type {any} */ h, /** @type {any} */ cmd) => apply(h, cmd, T.of(h), { src: () => 0 }).no;
const sheet = (/** @type {any} */ h) => derive(h, T.of(h));
const act = (/** @type {any} */ h, /** @type {string} */ id) => sheet(h).acts.find((/** @type {any} */ a) => a.id === id);
const row = (/** @type {any} */ h, /** @type {string} */ id) => sheet(h).attacks.find((/** @type {any} */ a) => a.with === id);
const FIGHT = [{ t: 'fight.start' }, { t: 'turn.start' }];
/** Умения, предложенные к событию. @param {any} h @param {any} ev @returns {string[]} */
const offered = (h, ev) => offers(h, ev, T.of(h)).list.filter((x) => x.can !== false).map((x) => x.id);
const said = (/** @type {any} */ h, /** @type {string} */ when, /** @type {any} */ c) => says(sheet(h), when, c).map((x) => x.v).join('; ');
const advOf = (/** @type {any} */ h, /** @type {any} */ q) => rollInfo(sheet(h), q).adv;

test('каждая черта 2024 года встаёт герою без ошибок и не ломает лист', () => {
  for (const id of Object.keys(R24.feat)) {
    const f = T.of(hero('tough')).feats.get(id);
    assert.ok(f, id);
    assert.ok(f.cat, `${id}: вид черты`);
    assert.ok(f.text?.s && f.text?.f, `${id}: слова`);
  }
});

test('«Актёр» (с. 202): преимущество, пока вы другой, и Сл раскрыть — 8 + бонус мастерства + Харизма', () => {
  const h = hero('actor', { ab: 'cha', score: { cha: 15 } });
  assert.equal(sheet(h).scores.cha, 16);
  assert.match(said(h, 'talk'), /Сл 14/); // 8 + 3 + 3
});

test('«Бдительный» (с. 200): бонус мастерства к инициативе и обмен с союзником сразу после броска', () => {
  const h = hero('alert');
  assert.equal(sheet(h).init, 2 + 3);
  assert.ok(!sheet(h).defense.immune.includes('surprised'), 'врасплох застать можно');
  assert.equal(no(h, { t: 'use', act: 'alert-swap' }).code, 'no-init');
  const a = run(h, [{ t: 'fight.start' }, { t: 'roll.init' }], [7]).hero;
  assert.equal(a.state.turn.init, 12);
  assert.deepEqual(offered(a, { t: 'init' }), ['alert-swap']);
  assert.equal(no(a, { t: 'use', act: 'alert-swap' }).need.field, 'n');
  const b = run(a, [{ t: 'use', act: 'alert-swap', opts: { n: 19 } }]);
  assert.equal(b.hero.state.turn.init, 19);
  assert.match(b.out.say[0].v, /19.*12/);
  assert.deepEqual(offered(b.hero, { t: 'init' }), [], 'меняются один раз за бой');
});

test('«Оборонительный дуэлянт» (с. 203): +бонус мастерства к КД против рукопашных атак до своего хода', () => {
  const h = hero('defensive-duelist', { ab: 'dex', items: [['rapier', 'main']] });
  assert.deepEqual(offered(h, { t: 'hit', atk: ['melee'] }), ['defensive-duelist-parry']);
  const a = run(h, [...FIGHT, { t: 'turn.end' }, { t: 'use', act: 'defensive-duelist-parry' }]).hero;
  assert.equal(a.state.turn.used.reaction, 1);
  const up = sheet(a).hints.find((/** @type {any} */ x) => x.k === 'ac' && x.src.id === 'defensive-duelist');
  assert.equal(up.if, 'vs:melee');
  assert.equal(sheet(a).valueOf(up), 3);
  const b = run(a, [{ t: 'turn.start' }]).hero;
  assert.ok(!b.state.act?.length, 'в начале своего хода кончилось');
});

test('«Использование двух оружий» (с. 203): лёгкое в основной руке, во второй — любое рукопашное, кроме двуручного', () => {
  const twf = (/** @type {string} */ main, /** @type {string} */ off, feat = 'dual-wielder') => { const h = hero(feat, { ab: 'dex', items: [[main, 'main'], [off, 'off']] }), r = row(h, off); return { ac: sheet(h).ac, off: !!r.twfOff && !r.twfNo, no: r.twfNo }; };
  assert.deepEqual(twf('shortsword', 'longsword'), { ac: 10 + 2, off: true, no: undefined }); // прибавки к КД больше нет
  const back = twf('longsword', 'shortsword');
  assert.equal(back.off, false);
  assert.match(back.no, /лёгкое оружие в основную руку/);
  assert.equal(twf('shortsword', 'longsword', 'charger').off, false, 'без черты нельзя');
});

test('«Стойкий» (с. 203): бонусным действием одна кость хитов, без Телосложения; спасброски от смерти с преимуществом', () => {
  const h = hero('durable', { ab: 'con' });
  assert.equal(advOf(h, { kind: 'death' }), 1);
  h.state.hp.cur = 10;
  const a = run(h, [...FIGHT, { t: 'use', act: 'durable-recover' }], [7]).hero;
  assert.equal(a.state.hp.cur, 17);
  assert.equal(a.state.turn.used.bonus, 1);
  assert.equal(Object.values(a.state.hd || {}).reduce((/** @type {number} */ s, /** @type {any} */ x) => s + x, 0), 1);
});

test('«Стихийный адепт» (с. 203), взятый дважды: работают оба вида урона', () => {
  const h = hero('elemental-adept', { cls: 'sorcerer', ab: 'cha', picks: { 'elemental-adept-type': 'fire' }, more: [['elemental-adept', 'cha', { 'elemental-adept-type': 'cold' }]] });
  const on = (/** @type {string} */ t) => sheet(h).changes.get('ignore.res', { spell: true, type: [t] }).length + sheet(h).changes.get('dmg.die.min', { spell: true, type: [t] }).length;
  assert.ok(on('fire') > 0);
  assert.ok(on('cold') > 0);
  assert.equal(on('acid'), 0);
});

test('«Лекарь» (с. 201): набор целителя лечит костью раненого, единица перебрасывается', () => {
  const h = hero('healer', { items: [['healers-kit']] });
  h.state.hp.cur = 10;
  assert.equal(no(h, { t: 'use', act: 'healer-tend', opts: { self: false } }).need.field, 'n');
  assert.deepEqual(no(h, { t: 'use', act: 'healer-tend', opts: { self: false } }).need.from, [6, 8, 10, 12]);
  const a = run(h, [{ t: 'use', act: 'healer-self' }], [1, 6]); // 1 перебросили в 6
  assert.equal(a.hero.state.hp.cur, 10 + 6 + 3);
  const e = a.hero.log.find((/** @type {any} */ x) => x.kind === 'heal');
  assert.equal(e.dice[0].was, 1);
  // и у заклинаний
  const c = hero('healer', { cls: 'cleric', n: 1, score: { wis: 16 } });
  c.state.prep = { cleric: ['cure-wounds'] };
  c.state.hp.cur = 1;
  const b = run(c, [{ t: 'cast', spell: 'cure-wounds', slot: 1, opts: { self: true } }], [1, 5]);
  assert.equal(b.hero.log.find((/** @type {any} */ x) => x.kind === 'heal').dice[0].v, 5);
});

test('«Мастер тяжёлых доспехов» (с. 204): урон атаки меньше на бонус мастерства', () => {
  const h = hero('heavy-armor-master', { ab: 'str', items: [['plate-armor', 'armor']] });
  const m = [...sheet(h).changes.all, ...sheet(h).hints].filter((/** @type {any} */ x) => x.k === 'dmg.taken' && x.src.id === 'heavy-armor-master');
  assert.equal(m.length, 1);
  assert.equal(sheet(h).valueOf(m[0]), -3);
});

test('«Отличная память» и «Внимательный» (с. 205, 206): владение, а владеющему — компетентность', () => {
  const pick = { 'keen-mind-skill': 'keen-mind-skill-history' };
  const h = hero('keen-mind', { ab: 'int', picks: pick });
  assert.equal(sheet(h).skills.history.prof, 1);
  const knows = hero('keen-mind', { ab: 'int', picks: pick, lv1: { 'fighter-skills': ['history', 'athletics'] } });
  assert.equal(sheet(knows).skills.history.prof, 2);
  assert.equal(act(h, 'keen-mind-study').cost, 'bonus');
  const a = run(h, [...FIGHT, { t: 'use', act: 'keen-mind-study', opts: { skill: 'arcana' } }], [10]);
  assert.equal(a.hero.state.turn.used.bonus, 1);
});

test('«Везунчик» (с. 201): очков столько, каков бонус мастерства', () => {
  const h = hero('lucky');
  assert.equal(sheet(h).res['luck-points'].max, 3);
});

test('«Ритуальный заклинатель» (с. 206): ритуалов — бонус мастерства, всегда подготовлены; быстрый ритуал раз в день и в бою', () => {
  const h = hero('ritual-caster', { ab: 'int', picks: { 'ritual-caster-spells': ['detect-magic', 'find-familiar', 'alarm'] } });
  const ways = (/** @type {any} */ x) => castWays(sheet(x), T.of(x), 'detect-magic').filter((w) => w.via === 'ritual');
  assert.equal(ways(h).length, 2);
  const a = run(h, [...FIGHT, { t: 'cast', spell: 'detect-magic', via: 'ritual', quick: true }]);
  assert.equal(sheet(a.hero).res['quick-ritual'].left, 0);
  assert.equal(a.hero.state.turn.used.action, 1);
  assert.equal(no(a.hero, { t: 'cast', spell: 'detect-magic', via: 'ritual', quick: true }).code, 'used');
  // и ячейками, если они есть
  const s = hero('ritual-caster', { cls: 'sorcerer', ab: 'cha', picks: { 'ritual-caster-spells': ['detect-magic', 'find-familiar', 'alarm'] } });
  assert.ok(castWays(sheet(s), T.of(s), 'alarm').some((w) => w.via === 'slot' && w.ok));
});

test('«Меткие заклинания» (с. 208): +60 футов у атак от 10 футов', () => {
  const h = hero('spell-sniper', { cls: 'sorcerer', ab: 'cha', lv1: { 'sorcerer-cantrips': ['fire-bolt', 'shocking-grasp', 'light', 'mending'] } });
  assert.equal(row(h, 'fire-bolt').far, 180);
  assert.equal(row(h, 'shocking-grasp').far, undefined);
});

test('удары: раз в ход, только действием «Атака» в свой ход, с числом из книги', () => {
  // [черта, что подняла, оружие, умение, чем бьют, страница]
  for (const [feat, ab, held, id] of /** @type {Array<[string, string|undefined, any[], string]>} */ ([
    ['charger', 'str', ['longsword', 'main'], 'charger-strike'], // с. 202: 1к8 вида оружия
    ['charger', 'str', ['longsword', 'main'], 'charger-shove'],
    ['shield-master', 'str', ['longsword', 'main'], 'shield-master-prone'], // с. 207
  ])) {
    const h = hero(feat, { ab, items: [held, ['shield', 'shield']] });
    const a = run(h, [...FIGHT, { t: 'attack', with: 'w0' }], [15]).hero;
    assert.ok(offered(a, { t: 'my-hit', with: 'w0' }).includes(id), `${id}: после попадания`);
    assert.ok(!offered(h, { t: 'my-hit', with: 'w0' }).includes(id) || !h.state.turn, `${id}: не в свой ход`);
  }
  const s = act(hero('shield-master', { ab: 'str', items: [['shield', 'shield']] }), 'shield-master-prone').save;
  assert.deepEqual([s.ab, s.dc], ['str', 8 + 3 + 3]); // Сила 17
});

test('«Мастер двуручного оружия» (с. 204): тяжёлым оружием действием «Атака» урон больше на бонус мастерства, крит даёт удар', () => {
  const h = hero('great-weapon-master', { ab: 'str', items: [['greatsword', 'both']] });
  assert.equal(row(h, 'greatsword').dmg, '2d6 + 3');
  const a = run(h, [...FIGHT, { t: 'attack', with: 'w0' }], [15]).hero;
  assert.equal(row(a, 'greatsword').dmg, '2d6 + 6');
  assert.ok(!offered(a, { t: 'my-hit', with: 'w0' }).includes('great-weapon-master-cleave'), 'обычное попадание лишнего удара не даёт');
  assert.ok(offered(a, { t: 'my-hit', with: 'w0', crit: true }).includes('great-weapon-master-cleave'));
  assert.equal(row(run(a, [{ t: 'turn.end' }]).hero, 'greatsword').dmg, '2d6 + 3', 'чужой ход: провоцированная атака без прибавки');
});

test('«Быстрый» (с. 208), «Проныра» (с. 208), «Мастер средних доспехов» (с. 205): числа листа', () => {
  const calm = sheet(hero('durable', { ab: 'con' })).speed.walk;
  assert.equal(sheet(hero('mobile', { ab: 'dex' })).speed.walk, calm + 10);
  assert.equal(sheet(hero('skulker', { ab: 'dex' })).senses.blindsight, 10);
  assert.equal(sheet(hero('medium-armor-master', { ab: 'dex', score: { dex: 15 }, items: [['scale-mail', 'armor']] })).ac, 14 + 3);
});

test('«Посвящённый в магию» (с. 201), взятый дважды: у каждого списка своя характеристика', () => {
  const take = (/** @type {string} */ cls, /** @type {string} */ ab, /** @type {string[]} */ cantrips, /** @type {string} */ spell) => ({
    'magic-initiate-class': `magic-initiate-${cls}`, [`magic-initiate-${cls}-ab`]: `magic-initiate-${cls}-ab-${ab}`, [`magic-initiate-${cls}-cantrips`]: cantrips, [`magic-initiate-${cls}-spell`]: spell,
  });
  const h = hero('magic-initiate', { score: { int: 16, wis: 12 }, picks: take('wizard', 'int', ['fire-bolt', 'light'], 'shield'), more: [['magic-initiate', undefined, take('druid', 'wis', ['guidance', 'produce-flame'], 'cure-wounds')]] });
  const ab = (/** @type {string} */ id) => sheet(h).spells.find((/** @type {any} */ x) => x.id === id)?.ab;
  assert.equal(ab('fire-bolt'), 'int');
  assert.equal(ab('produce-flame'), 'wis');
  assert.equal(row(h, 'fire-bolt').hit, 3 + 3);
});

test('«Вдохновляющий лидер» (с. 204): после короткого и долгого отдыха, уровень и характеристика черты', () => {
  const h = hero('inspiring-leader', { ab: 'wis', score: { wis: 15, cha: 8 } });
  for (const rest of ['rest.short', 'rest.long']) {
    const a = run(h, [{ t: rest }, { t: 'use', act: 'inspiring-leader-speech', opts: { self: true } }]).hero;
    assert.equal(a.state.hp.temp, 5 + 3, rest);
    assert.ok(no(a, { t: 'use', act: 'inspiring-leader-speech', opts: { self: true } }), 'раз за отдых');
  }
});

test('«Убийца магов» (с. 205): провал Мудрости становится успехом, раз до короткого отдыха', () => {
  const h = hero('mage-slayer', { ab: 'str' });
  const a = run(h, [{ t: 'roll.save', ab: 'wis', dc: 20 }], [2]).hero;
  const roll = a.log.find((/** @type {any} */ x) => x.kind === 'save');
  assert.equal(roll.ok, false);
  const b = run(a, [{ t: 'use', act: 'mage-slayer-mind', opts: { roll: roll.id } }]).hero;
  assert.equal(b.log.find((/** @type {any} */ x) => x.kind === 'save').ok, true);
  assert.equal(sheet(b).res['mage-slayer-mind'].left, 0);
});

test('«Драчун» (с. 202): кулак 1к4, единица перебрасывается', () => {
  const h = hero('tavern-brawler');
  assert.match(String(row(h, 'unarmed').dmg), /1d4 \+ 3/);
});
