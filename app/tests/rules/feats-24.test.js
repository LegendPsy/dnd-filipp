// @ts-check
// Черты 2024 года в игре: каждая заплатила, сработала и кончилась так, как в книге. Ожидания выписаны руками из английского
// издания (Книга игрока 2024, гл. 5; страница — у каждой проверки), а не из данных приложения.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { R24 } from '../../rules/2024/index.js';
import { checkHero } from '../../engine/format/hero.js';
import { creator } from '../../engine/create/create.js';
import { offers } from '../../engine/core/offers.js';
import { castWays } from '../../engine/core/gather.js';
import { basicAct, basicRoll } from '../../engine/format/basic.js';
import { rollMeaning } from '../../engine/ui/roll-meaning.js';
import { T, MIX, hero, run, no, sheet, act, row, FIGHT, offered, said, advOf } from './feats24-hero.js';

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
  // число под кубиком тоже знает про обмен
  const rolled = b.events.find((/** @type {any} */ e) => e.t === 'roll' && e.re);
  assert.match(rollMeaning(rolled, b.events), /ваша инициатива 19, у союзника 12/);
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
  const on = (/** @type {string} */ t) => [sheet(h).changes.get(`ignore.res.${t}`, { spell: true, type: [t] }).length > 0, sheet(h).changes.get('dmg.die.min', { spell: true, type: [t] }).length > 0];
  assert.deepEqual(['fire', 'cold', 'acid'].map(on), [[true, true], [true, true], [false, false]]);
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

test('черта и общее действие стола: «Поиск», «Изучение» и захват берут правила того же стола, что и черта', () => {
  /** Тот же герой, но сами действия (или захват) уже по 2024 году. @param {any} h @param {string} rule */
  const turn = (h, rule) => ({ ...h, house: { ...h.house, mix: { ...MIX, [`rule:${rule}`]: '2024' } } });
  // «Внимательный» (с. 206) — это «Поиск» бонусным действием: в 2024 году им ищут и Проницательностью, и Медициной
  const o = hero('observant', { ab: 'wis', picks: { 'observant-skill': 'observant-skill-perception' } });
  assert.deepEqual(act(o, 'observant-search').check, { skill: basicAct(T.of(o), 'search').rolls.skills, act: 'search' });
  assert.deepEqual(act(o, 'observant-search').check.skill, ['perception', 'investigation']);
  assert.deepEqual(act(turn(o, 'actions'), 'observant-search').check.skill, ['perception', 'insight', 'medicine', 'survival']);
  // «Отличная память» (с. 205) — «Изучение»; где такого действия нет, черта приносит свои навыки
  const k = hero('keen-mind', { ab: 'int', picks: { 'keen-mind-skill': 'keen-mind-skill-history' } });
  const five = ['arcana', 'history', 'investigation', 'nature', 'religion'];
  assert.deepEqual(act(k, 'keen-mind-study').check, { skill: five });
  assert.deepEqual(act(turn(k, 'actions'), 'keen-mind-study').check, { act: 'study', skill: five });
  // «Наблюдатели» (RHW, с. 35): бросок самого «Поиска» знает, что он и есть, — кость к4 встаёт без вопроса
  const w = hero('watchers', { ab: 'wis', picks: { 'watchers-ab': 'watchers-ab-wis' } });
  const roll = (/** @type {any} */ x) => run(w, [{ t: 'roll.check', ab: 'wis', skill: 'perception', ...x }], [10, 4]).hero.log.at(-1).total;
  assert.equal(roll(basicRoll(basicAct(T.of(w), 'search'))), roll({}) + 4);
  // «Борец» (с. 203): схватить ударом — по захвату этого стола: состязание или спасбросок цели Сл 8 + Сила + мастерство
  const g = hero('grappler', { ab: 'str' });
  assert.equal(act(g, 'grappler-grab').save, undefined);
  assert.equal(act(turn(g, 'grapple'), 'grappler-grab').save.dc, 8 + 3 + 3);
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

// ——— новые черты и эпические дары, с. 200–211 ———

test('«Ремесленник» (с. 200): вещь своим инструментом после долгого отдыха, на следующем она разваливается', () => {
  const pick = { 'crafter-tools': ['smiths-tools', 'woodcarvers-tools', 'potters-tools'] };
  const bare = hero('crafter', { picks: pick });
  assert.equal(no(run(bare, [{ t: 'rest.long' }]).hero, { t: 'use', act: 'crafter-make' }).code, 'no-item', 'без инструмента в сумке');
  const h = hero('crafter', { picks: pick, items: [['woodcarvers-tools'], ['weavers-tools']] });
  assert.equal(no(run(h, [...FIGHT, { t: 'turn.end' }, { t: 'fight.end' }]).hero, { t: 'use', act: 'crafter-make', opts: { give: 'club' } }).code, 'rest', 'только после отдыха');
  const a = run(h, [{ t: 'rest.long' }]).hero;
  assert.deepEqual(no(a, { t: 'use', act: 'crafter-make' }).need.from, ['club', 'greatclub', 'quarterstaff'], 'ткачом он не владеет');
  const b = run(a, [{ t: 'use', act: 'crafter-make', opts: { give: 'quarterstaff' } }]).hero;
  const has = (/** @type {any} */ x) => x.bag.items.some((/** @type {any} */ i) => i.id === 'quarterstaff');
  assert.ok(has(b));
  assert.deepEqual(checkHero(b, T.of(b)).filter((x) => !x.startsWith('build')), []);
  assert.ok(has(run(b, [{ t: 'rest.short' }]).hero));
  assert.ok(!has(run(b, [{ t: 'rest.long' }]).hero));
});

test('«Музыкант» (с. 201): после отдыха, союзников — бонус мастерства', () => {
  const h = hero('musician', { picks: { 'musician-instruments': ['lute', 'flute', 'drum'] } });
  assert.ok(sheet(h).prof.tools.includes('lute'));
  const a = run(h, [{ t: 'rest.short' }, { t: 'use', act: 'musician-song', opts: { self: false } }]).hero;
  assert.ok(no(a, { t: 'use', act: 'musician-song', opts: { self: false } }));
  assert.ok(!a.state.insp, 'себе вдохновения нет');
});

const TOP = { n: 19 };
test('эпический дар поднимает характеристику до 30, обычная черта только до 20', () => {
  const at = (/** @type {number} */ str) => sheet(hero('boon-of-truesight', { ...TOP, ab: 'str', score: { str } })).scores.str;
  assert.deepEqual([at(20), at(18)], [21, 19]);
  assert.equal(sheet(hero('athlete', { ...TOP, ab: 'str', score: { str: 20 } })).scores.str, 20);
  assert.equal(sheet(hero('boon-of-truesight', { ...TOP, ab: 'str' })).senses.truesight, 60);
});

test('«Дар боевого мастерства» (с. 210): промах становится попаданием, снова с начала своего хода', () => {
  const h = hero('boon-of-combat-prowess', { ...TOP, ab: 'str', items: [['longsword', 'main']] });
  const a = run(h, [...FIGHT, { t: 'attack', with: 'w0' }], [2]).hero;
  const roll = a.log.find((/** @type {any} */ x) => x.kind === 'attack').id;
  assert.ok(offered(a, { t: 'miss', with: 'w0', roll }).includes('boon-of-combat-prowess'));
  const b = run(a, [{ t: 'use', act: 'boon-of-combat-prowess', opts: { roll } }]);
  assert.equal(b.out.hit, true);
  // кубик остаётся каким выпал: это попадание, а не «20 на к20», и мастера не спрашивают
  const said20 = b.events.find((/** @type {any} */ e) => e.t === 'roll' && e.id === roll);
  assert.deepEqual([said20.dice.map((/** @type {any} */ d) => d.v), rollMeaning(said20, b.events)], [[2], 'Промах стал попаданием']);
  assert.equal(sheet(b.hero).res['boon-of-combat-prowess'].left, 0);
  assert.equal(sheet(run(b.hero, [{ t: 'turn.end' }]).hero).res['boon-of-combat-prowess'].left, 0, 'на чужом ходу ещё нет');
  assert.equal(sheet(run(b.hero, [{ t: 'turn.end' }, { t: 'turn.start' }]).hero).res['boon-of-combat-prowess'].left, 1);
});

test('«Дар пространственного шага» (с. 210): сразу после атаки или заклинания действием', () => {
  const h = hero('boon-of-dimensional-travel', { ...TOP, ab: 'str', items: [['longsword', 'main']] });
  const a = run(h, FIGHT).hero;
  assert.equal(no(a, { t: 'use', act: 'boon-of-dimensional-travel' }).code, 'act-first');
  run(a, [{ t: 'attack', with: 'w0' }, { t: 'use', act: 'boon-of-dimensional-travel' }], [5]);
});

test('«Дар стойкости к стихиям» (с. 210): два сопротивления, и урон того же вида летит в другого', () => {
  const h = hero('boon-of-energy-resistance', { ...TOP, ab: 'con', score: { con: 15 }, picks: { 'boon-of-energy-resistance-type': ['fire', 'cold'] } });
  assert.deepEqual(sheet(h).defense.res.filter((/** @type {string} */ x) => ['fire', 'cold', 'acid'].includes(x)).sort(), ['cold', 'fire']);
  const on = (/** @type {string} */ type) => offers(h, { t: 'damage', type, n: 10 }, T.of(h)).list.find((x) => x.id === 'boon-of-energy-resistance-turn');
  assert.equal(on('acid'), undefined);
  const o = on('cold');
  assert.equal(o?.cmd.opts.type, 'cold');
  assert.deepEqual([o?.save.ab, o?.save.dc], ['dex', 8 + 6 + 4]);
  const a = run(h, [{ t: 'use', act: 'boon-of-energy-resistance-turn', opts: { ...o?.cmd.opts, self: false } }], [12, 12]).hero;
  const e = a.log.find((/** @type {any} */ x) => x.kind === 'dmg');
  assert.deepEqual([e.total, e.tags[0]], [24 + 4, 'cold']);
});

test('«Дар судьбы» (с. 210): 2к4 к броску рядом, снова с инициативой или после отдыха', () => {
  const h = hero('boon-of-fate', { ...TOP, ab: 'str' });
  const a = run(h, [{ t: 'roll.save', ab: 'wis', dc: 30 }], [10]).hero, roll = a.log.find((/** @type {any} */ x) => x.kind === 'save');
  const b = run(a, [{ t: 'use', act: 'boon-of-fate', opts: { roll: roll.id } }], [4, 3]).hero;
  assert.equal(b.log.find((/** @type {any} */ x) => x.id === roll.id).total, roll.total + 7);
  assert.equal(sheet(b).res['boon-of-fate'].left, 0);
  for (const t of ['fight.start', 'rest.short', 'rest.long']) assert.equal(sheet(run(b, [{ t }]).hero).res['boon-of-fate'].left, 1, t);
});

test('«Дар крепости» (с. 210): хитов +40, лечение больше на Телосложение раз до своего хода', () => {
  const calm = sheet(hero('boon-of-truesight', { ...TOP, ab: 'con', score: { con: 15 } })).hp.max;
  const h = hero('boon-of-fortitude', { ...TOP, ab: 'con', score: { con: 15 } });
  assert.equal(sheet(h).hp.max, calm + 40);
  h.state.hp.cur = 10;
  const a = run(h, [...FIGHT, { t: 'hp.heal', n: 5 }, { t: 'hp.heal', n: 5 }]).hero;
  assert.equal(a.state.hp.cur, 10 + 5 + 4 + 5);
  const b = run(a, [{ t: 'turn.end' }, { t: 'turn.start' }, { t: 'hp.heal', n: 5 }]).hero;
  assert.equal(b.state.hp.cur, 24 + 5 + 4);
});

test('«Дар неодолимого натиска» (с. 211): 20 на к20 — урон ещё на значение характеристики', () => {
  const h = hero('boon-of-irresistible-offense', { ...TOP, ab: 'str', score: { str: 20 }, items: [['longsword', 'main']] });
  assert.ok(['blunt', 'pierce', 'slash'].every((t) => sheet(h).changes.get(`ignore.res.${t}`).length));
  const hit = (/** @type {number} */ d) => { const a = run(h, [...FIGHT, { t: 'attack', with: 'w0' }], [d]).hero; return offers(a, { t: 'my-hit', with: 'w0', crit: d === 20 }, T.of(h)).list.find((x) => x.id === 'boon-of-irresistible-offense-strike'); };
  assert.equal(hit(19), undefined);
  assert.equal(String(hit(20)?.dmg?.[0].d), '21');
});

test('«Дар восстановления» (с. 211): вместо падения 1 хит и половина максимума, даже от смертельного урона; десять к10', () => {
  const h = hero('boon-of-recovery', { ...TOP, ab: 'con' }), max = sheet(h).hp.max;
  const a = run(h, [{ t: 'hp.damage', n: max * 3 }]).hero;
  assert.equal(a.state.hp.cur, 1 + Math.floor(max / 2));
  assert.equal(run(a, [{ t: 'hp.damage', n: max - 20 }]).hero.state.hp.cur, 0, 'второй раз только после долгого отдыха');
  h.state.hp.cur = 20;
  const b = run(h, [...FIGHT, { t: 'use', act: 'boon-of-recovery-heal', opts: { n: 3 } }], [10, 1, 4]).hero;
  assert.equal(b.state.hp.cur, 35);
  assert.equal(sheet(b).res['boon-of-recovery-dice'].left, 7);
  assert.equal(b.state.turn.used.bonus, 1);
});

test('«Дар умелости» и «Дар быстроты» (с. 211)', () => {
  const h = sheet(hero('boon-of-skill', { ...TOP, ab: 'dex', picks: { 'boon-of-skill-exp': 'boon-of-skill-exp-stealth' } }));
  assert.ok(Object.values(h.skills).every((/** @type {any} */ s) => s.prof >= 1));
  assert.equal(h.skills.stealth.prof, 2);
  const s = hero('boon-of-speed', { ...TOP, ab: 'dex' });
  assert.equal(sheet(s).speed.walk, 25 + 30);
  const a = run(s, [...FIGHT, { t: 'cond.on', id: 'grappled' }, { t: 'use', act: 'boon-of-speed-disengage' }]).hero;
  assert.ok(!sheet(a).cond.includes('grappled'));
  run(s, [...FIGHT, { t: 'use', act: 'boon-of-speed-disengage' }]); // и когда никто не держит
});

test('«Дар памяти на заклинания» (с. 211): к4 показал круг ячейки — она цела', () => {
  const h = hero('boon-of-spell-recall', { ...TOP, cls: 'sorcerer', ab: 'cha' });
  h.build.lv[0].picks = { 'sorcerer-spells': ['magic-missile', 'shield'] };
  const cast = (/** @type {number} */ slot, /** @type {number} */ d) => run(h, [{ t: 'cast', spell: 'magic-missile', slot }], [d, 1, 1, 1, 1, 1, 1, 1]);
  assert.ok(!cast(2, 2).hero.state.slots?.used?.[2]);
  assert.equal(cast(2, 3).hero.state.slots.used[2], 1);
  assert.match(cast(2, 2).out.say[0].v, /не потрачена/);
  const five = cast(5, 2);
  assert.equal(five.hero.state.slots.used[5], 1);
  assert.ok(!five.out.say?.some((/** @type {any} */ x) => /ячейка/.test(x.v)), 'для 5 круга кость не бросают');
});

test('«Дар ночного духа» (с. 211): невидимость до любого действия, в тени сопротивление', () => {
  const h = hero('boon-of-the-night-spirit', { ...TOP, ab: 'dex' });
  const a = run(h, [...FIGHT, { t: 'use', act: 'boon-of-the-night-spirit-hide' }]).hero;
  assert.ok(sheet(a).cond.includes('invisible'));
  const b = run(a, [{ t: 'turn.end' }, { t: 'turn.start' }, { t: 'use', act: 'second-wind' }], [5]);
  assert.ok(sheet(b.hero).cond.includes('invisible') === false);
  const res = sheet(h).hints.filter((/** @type {any} */ x) => x.k.startsWith('res.') && x.src.id === 'boon-of-the-night-spirit').map((/** @type {any} */ x) => x.k.slice(4));
  assert.equal(res.length, 11);
  assert.ok(!res.includes('psy') && !res.includes('rad'));
});

// ——— боевые стили, с. 209–210 ———

test('«Сражение большим оружием» (с. 209): 1 и 2 на кости урона считаются за 3, ничего не перебрасывают', () => {
  const at = (/** @type {any} */ mix) => { const h = hero('boon-of-truesight', { ...TOP, ab: 'dex', lv1: { 'fighter-style': 'great-weapon-fighting' }, items: [['greatsword', 'both']] }); h.house.mix = { ...MIX, ...mix }; return h; };
  const dmg = (/** @type {any} */ h, /** @type {number[]} */ d) => run(h, [...FIGHT, { t: 'attack', with: 'w0', mode: 'dmg' }], d).hero.log.find((/** @type {any} */ e) => e.kind === 'dmg').total;
  assert.equal(dmg(at({ 'opt:great-weapon-fighting': '2024' }), [1, 2]), 3 + 3 + 3);
  assert.equal(dmg(at({}), [1, 6, 2, 5]), 6 + 5 + 3, 'в 2014 году это переброс');
});

test('«Защита» (с. 209): до своего хода все бьют прикрытого с помехой; «Бой метательным оружием» больше не ждёт «Котла Таши»', () => {
  const h = hero('boon-of-truesight', { ...TOP, ab: 'dex', lv1: { 'fighter-style': 'protection' }, items: [['shield', 'shield']] });
  h.house.mix = { ...MIX, 'opt:protection': '2024', 'opt:thrown-weapon-fighting': '2024' };
  const a = run(h, [...FIGHT, { t: 'turn.end' }, { t: 'use', act: 'protection' }]).hero;
  const on = (/** @type {any} */ x) => (x.state.act || []).some((/** @type {any} */ e) => e.id === 'protection');
  assert.ok(on(a));
  assert.ok(!on(run(a, [{ t: 'turn.start' }]).hero));
  assert.equal(T.of(h).options.get('thrown-weapon-fighting').opt, undefined);
  assert.equal(T.of(h).options.get('blind-fighting').opt, 'tce');
});

test('основа 2024: перепечатанное в «Книге игрока» живёт по ней, а не по «Котлу Таши»', () => {
  /** @param {any} [mix] @param {any} [opt] */
  const at = (mix, opt) => ({ edition: '2024', house: { ...(mix ? { mix } : {}), ...(opt ? { opt } : {}) } });
  const rec = (/** @type {any} */ h, /** @type {string} */ id) => T.of(h).feats.get(id);
  assert.deepEqual(['book', 'page', 'cat', 'pre'].map((k) => rec(at(), 'crusher')[k]), ['phb', 203, 'general', { lvl: 4 }]);
  assert.deepEqual([rec(at(), 'tough').cat, rec(at(), 'tough').pre], ['origin', undefined]);
  assert.equal(T.now(at(), 'opt:blind-fighting'), 'yes', 'согласия на дополнение не ждёт');
  assert.equal(T.now(at(), 'opt:superior-technique'), 'no');
  const no = at({ 'book:tce': 'no' });
  assert.equal(T.now(no, 'feat:crusher'), 'yes');
  assert.equal(rec(no, 'crusher').off, undefined);
  assert.equal(rec(no, 'gunner').off, 'new');
  assert.equal(rec({ edition: '2014' }, 'crusher').pre, undefined, 'в основе 2014 всё по-прежнему');
});

test('«Мастер оружия» (с. 209): свойство мастерства одного вида оружия, владеть им надо; вид меняют после долгого отдыха', () => {
  const o = { n: 4, items: [['longsword', 'main'], ['mace']], lv1: { 'fighter-mastery': ['mastery-dagger', 'mastery-spear', 'mastery-maul'] } };
  const h = hero('weapon-master', { ab: 'str', picks: { 'weapon-master-kind': ['mastery-longsword'] }, ...o });
  h.house.mix = { ...h.house.mix, 'rule:mastery': '2024' };
  assert.equal(row(h, 'longsword').mastery, 'sap');
  assert.equal(row(h, 'mace').mastery, undefined, 'булаву он не освоил');
  // без черты воин длинный меч не освоил
  const no1 = hero('tough', o);
  no1.house.mix = { ...no1.house.mix, 'rule:mastery': '2024' };
  assert.equal(row(no1, 'longsword').mastery, undefined);
  // волшебник длинным мечом не владеет: мастерства нет
  const w = hero('weapon-master', { cls: 'wizard', ab: 'str', n: 4, items: [['longsword', 'main']], picks: { 'weapon-master-kind': ['mastery-longsword'] } });
  w.house.mix = { ...w.house.mix, 'rule:mastery': '2024' };
  assert.ok(checkHero(w, T.of(w)).some((/** @type {string} */ e) => e.includes('weapon-master-kind')));
});

test('«Мастер оружия» у человека с 1 уровня: оружие выбирают из того, которым владеет класс, хотя черта идёт раньше класса', () => {
  const house = { opt: { feats: true }, mix: { 'rule:mastery': '2024', 'feat:weapon-master': '2024' } }, R = T.of({ edition: '2014', house }), K = creator(R, { quick: () => null });
  const kinds = (/** @type {string} */ cls) => {
    let dr = K.start(/** @type {any} */ ({ house }));
    for (const [q, v] of /** @type {Array<[string, any]>} */ ([['camp', 'any'], ['class', cls], ['race', 'human-variant'], ['variant-human-feat', { feat: 'weapon-master', ab: { str: 1 } }]])) dr = K.answer(dr, q, v);
    return (K.questions(dr).find((/** @type {any} */ q) => q.id === 'weapon-master-kind')?.options || []).map((/** @type {any} */ o) => o.id.replace('mastery-', '')).sort();
  };
  assert.deepEqual(kinds('wizard'), ['dagger', 'dart', 'light-crossbow', 'quarterstaff', 'sling']);
  assert.ok(kinds('monk').includes('shortsword') && !kinds('monk').includes('longsword'));
  assert.ok(kinds('fighter').includes('longsword'));
});
