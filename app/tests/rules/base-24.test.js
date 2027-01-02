// @ts-check
// Основа «Правила 2024»: создание героя и рост (часть П1). Числа сверены с открытыми правилами 5.2.1 (character-creation,
// character-origins, feats) и написаны здесь руками: прибавки и первую черту даёт предыстория, языки — Общий и два на выбор, подкласс
// с 3 уровня, на 19 эпический дар. Смена основы у готового героя — base-24-turn.test.js, второй класс — base-24-multi.test.js.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import './late-classes.js';
import { makeTables, tableRules } from '../../rules/table.js';
import { rules2014 } from '../../rules/2014/index.js';
import { quick } from '../../rules/2014/create/quick.js';
import { creator } from '../../engine/create/create.js';
import { leveler } from '../../engine/create/levelup.js';
import { checkRules } from '../../engine/format/check.js';
import { checkHero } from '../../engine/format/hero.js';
import { derive } from '../../engine/core/derive.js';
import { aboutOf, factsOf } from '../../engine/ui/create/about.js';
import { hasDesc } from '../../engine/ui/desc.js';
import { originOfFeat } from '../../engine/ui/origin.js';
import { newHero, nextLevel, reply } from '../helpers/new-hero.js';
import { apply } from '../../engine/core/apply.js';

const T = makeTables(), LATE = { edition: '2024' }, R = T.of(LATE), K = creator(R, { quick });
const sheet = (/** @type {any} */ h) => /** @type {any} */ (derive(h, T.of(h)));
/** Черновик с ответами по порядку. @param {any} desk @param {Array<[string, any]>} answers */
const draft = (desk, answers) => answers.reduce((d, [id, v]) => creator(T.of(desk), { quick }).answer(d, id, v), creator(T.of(desk), { quick }).start(desk));
/** Вопрос создания по id; прибавки живут под plus:<умение>. @param {any} desk @param {any} d @param {string} id */
const ask = (desk, d, id) => /** @type {any} */ (creator(T.of(desk), { quick }).questions(d).find((/** @type {any} */ q) => q.id === id));
const ids = (/** @type {any} */ q) => q?.options.filter((/** @type {any} */ o) => o.ok).map((/** @type {any} */ o) => o.id);

test('набор основы 2024 верен по формату, и новые записи доходят до него', () => {
  const b = tableRules(LATE);
  assert.deepEqual(checkRules(b).slice(0, 5), []);
  assert.equal(b.edition, '2024');
  assert.equal(tableRules({}).edition, '2014');
  assert.ok(b.classes.every((/** @type {any} */ c) => c.sub.at === 3), 'подкласс у всех с 3 уровня');
});

test('прибавки даёт предыстория: у рас их нет ни у одной, у каждой предыстории они, черта и языки', () => {
  const b = tableRules(LATE);
  for (const r of b.races) {
    const own = [r, ...(r.subs || [])].flatMap((/** @type {any} */ x) => [x, ...(x.feats || [])]);
    assert.ok(!own.some((/** @type {any} */ x) => x.asi), `${r.id}: у расы остались прибавки`);
  }
  for (const g of b.backgrounds) {
    const all = [g, ...g.feats], choose = all.flatMap((/** @type {any} */ x) => x.choose || []);
    assert.equal(g.feats.filter((/** @type {any} */ f) => f.asi).length, 1, g.id);
    assert.equal(choose.filter((/** @type {any} */ c) => c.from.feats).length, 1, `${g.id}: одна черта`);
    assert.ok(choose.some((/** @type {any} */ c) => c.id === 'origin-langs' && c.count === 2), `${g.id}: два языка`);
    assert.ok(g.langs.includes('common'), `${g.id}: Общий`);
  }
  // а в игре 2014 года ничего не сдвинулось
  const old = tableRules({}), was = rules2014();
  assert.deepEqual(JSON.stringify(old.races), JSON.stringify(was.races));
  assert.deepEqual(JSON.stringify(old.backgrounds), JSON.stringify(was.backgrounds));
});

test('порядок вопросов: предыстория раньше расы, в игре 2014 наоборот', () => {
  const at = (/** @type {any} */ desk) => { const qs = creator(T.of(desk), { quick }).questions(draft(desk, [['class', 'fighter']])).map((/** @type {any} */ q) => q.id); return qs.indexOf('bg') - qs.indexOf('race'); };
  assert.ok(at(LATE) < 0);
  assert.ok(at({ edition: '2014' }) > 0);
});

test('Прислужник 2024: +2 и +1 только Инт, Мдр, Хар; черта жреца; 8 золотых с набором или 50 без него', () => {
  const d = draft(LATE, [['class', 'cleric'], ['bg', 'acolyte']]);
  const plus = ask(LATE, d, 'plus:bg-asi');
  assert.deepEqual(ids(plus), ['int', 'wis', 'cha']);
  assert.deepEqual(plus.rec, { wis: 2, cha: 1 }, 'совет: главной жреца +2');
  const h = newHero('cleric', { bg: 'acolyte', race: 'dwarf', C: K, edition: '2024' }), s = sheet(h);
  assert.deepEqual(checkHero(h, R), []);
  assert.equal(h.edition, '2024');
  for (const a of /** @type {const} */ (['str', 'dex', 'con'])) assert.equal(s.scores[a], h.build.base[a], `${a}: ни раса, ни предыстория не поднимают`);
  assert.equal(s.scores.wis, h.build.base.wis + 2);
  assert.equal(s.scores.cha, h.build.base.cha + 1);
  assert.ok(s.feats.some((/** @type {any} */ f) => f.id === 'magic-initiate'));
  assert.equal(h.build.picks['magic-initiate-class'], 'magic-initiate-cleric');
  assert.ok(s.prof.tools.includes('calligraphers-supplies'));
  assert.ok(s.langs.includes('common') && s.langs.length >= 3);
  // набор А и набор Б: слова карточки; сами деньги и вещи — проверка про Солдата ниже
  const gear = /** @type {any} */ (K.questions(K.answer(d, 'gear-mode', 'kit')).find((/** @type {any} */ x) => x.id.startsWith('gear:bg')));
  assert.deepEqual(gear.options.map((/** @type {any} */ o) => o.n.split(' + ').at(-1)), ['8 золотых', '50 золотых']);
});

test('снаряжение Солдата: игровой набор тот, которым владеет; деньги набора приходят золотом', () => {
  const make = (/** @type {string} */ way) => {
    let d = draft(LATE, [['class', 'fighter'], ['bg', 'soldier']]);
    for (let i = 0; i < 80; i++) {
      const q = K.questions(d).find((/** @type {any} */ x) => x.need && !x.done);
      if (!q) break;
      const ok = ids(q);
      d = K.answer(d, q.id, q.id === 'soldier-gaming' ? 'dice-set' : q.id.startsWith('gear:bg') ? way : q.kind === 'name' || q.id === 'name' ? 'Проба' : q.kind === 'yesno' ? 'yes' : q.rec ?? (q.n > 1 ? ok.slice(0, q.n) : ok[0]));
    }
    const { hero, problems } = K.finish(d);
    assert.deepEqual(problems, []);
    return hero;
  };
  const a = make('0'), b = make('1'), has = (/** @type {any} */ h, /** @type {string} */ id) => h.bag.items.find((/** @type {any} */ x) => x.id === id);
  for (const id of ['spear', 'shortbow', 'dice-set', 'healers-kit', 'quiver', 'travelers-clothes']) assert.ok(has(a, id), `в наборе А есть ${id}`);
  assert.equal(has(a, 'arrow').n, 20);
  for (const id of ['spear', 'shortbow', 'healers-kit']) assert.ok(!has(b, id), `в наборе Б нет ${id}`);
  assert.equal(b.bag.money.gp - a.bag.money.gp, 50 - 14);
  assert.ok(sheet(a).prof.tools.includes('dice-set'));
  assert.ok(!sheet(a).prof.tools.includes('vehicles-land'), 'повозками солдат 2024 не владеет');
});

test('предыстория прежней книги в игре 2024: прибавки к любым трём, черта происхождения на выбор', () => {
  const d = draft(LATE, [['class', 'barbarian'], ['bg', 'outlander']]);
  assert.deepEqual(ids(ask(LATE, d, 'plus:bg-asi')), ['str', 'dex', 'con', 'int', 'wis', 'cha']);
  const feats = ids(ask(LATE, d, 'origin-feat'));
  assert.ok(feats.includes('alert') && feats.includes('tough') && feats.includes('magic-initiate'));
  for (const id of feats) assert.equal(R.feats.get(id)?.cat, 'origin', id);
  // годится +2 и +1 или по +1 трём; +2 двум, +3 одной и четвёртая характеристика — нет
  const h = newHero('barbarian', { bg: 'outlander', C: K, edition: '2024' });
  const say = (/** @type {any} */ v) => checkHero({ ...h, build: { ...h.build, picks: { ...h.build.picks, 'bg-asi': v } } }, R).filter((e) => e.includes('bg-asi')).length;
  for (const v of [{ str: 2, con: 1 }, { str: 1, dex: 1, con: 1 }]) assert.equal(say(v), 0, JSON.stringify(v));
  for (const v of [{ str: 2, con: 2 }, { str: 3 }, { str: 1, dex: 1, con: 1, wis: 1 }, { str: 2 }, {}]) assert.ok(say(v) > 0, JSON.stringify(v));
});

test('сменили предысторию: прибавки остаются, только если новая их даёт', () => {
  let d = draft(LATE, [['class', 'fighter'], ['bg', 'soldier'], ['plus:bg-asi', { str: 2, con: 1 }]]);
  assert.deepEqual(ask(LATE, K.answer(d, 'bg', 'outlander'), 'plus:bg-asi').value, { str: 2, con: 1 }, 'любые характеристики: подходит');
  assert.ok(!ask(LATE, K.answer(d, 'bg', 'acolyte'), 'plus:bg-asi').done, 'Прислужник Силу не поднимает: спросить заново');
});

test('предыстория 2024 в игре 2014: черта и снаряжение есть, прибавок нет, их даёт раса', () => {
  const desk = { edition: '2014', house: { mix: { 'bg:acolyte': '2024' } } }, C = creator(T.of(desk), { quick });
  const h = newHero('cleric', { bg: 'acolyte', race: 'human', C, house: desk.house }), s = sheet(h);
  assert.deepEqual(checkHero(h, T.of(h)), []);
  assert.equal(ask(desk, draft(desk, [['class', 'cleric'], ['bg', 'acolyte']]), 'plus:bg-asi'), undefined);
  for (const a of Object.keys(h.build.base)) assert.equal(s.scores[a], h.build.base[a] + 1, 'человек 2014: +1 ко всем');
  assert.ok(s.feats.some((/** @type {any} */ f) => f.id === 'magic-initiate'));
});

test('черта предыстории одна: экран говорит, что выбирать не нужно; характеристику её заклинаний советуем ту, что будет выше', () => {
  const ab = (/** @type {string} */ cls, /** @type {any} */ plus) => {
    let d = draft(LATE, [['class', cls], ['bg', 'acolyte'], ['plus:bg-asi', plus]]);
    d = K.advise(d, 'acolyte-feat');
    assert.match(ask(LATE, d, 'acolyte-feat').about, /выбирать не нужно/);
    const q = ask(LATE, K.advise(d, 'magic-initiate-class'), 'magic-initiate-cleric-ab');
    assert.match(q.about, /будет выше/);
    return q.rec.slice(-3);
  };
  assert.equal(ab('wizard', { wis: 2, cha: 1 }), 'int', 'волшебник и так колдует от Интеллекта');
  assert.equal(ab('fighter', { wis: 2, cha: 1 }), 'wis');
  assert.equal(ab('fighter', { cha: 2, int: 1 }), 'cha');
});

test('создание предлагает новым только заклинания из списка класса за этим столом', () => {
  // взятое раньше остаётся, даже если ушло из списка (wasOnList), но новому герою такого не предлагают
  let gone = 0;
  for (const desk of [{}, LATE]) {
    const rules = T.of(desk), C = creator(rules, { quick });
    for (const cls of ['bard', 'sorcerer', 'warlock', 'wizard']) {
      let d = C.answer(C.start(desk), 'class', cls);
      if (rules.classes.get(cls).sub.at === 1) d = C.answer(d, 'sub', { sorcerer: 'wild-magic', warlock: 'great-old-one' }[cls]);
      const q = C.questions(d).filter((/** @type {any} */ x) => x.from?.spells?.lists?.includes(cls));
      assert.ok(q.length, cls);
      for (const o of q.flatMap((/** @type {any} */ x) => x.options)) {
        const s = rules.spells.get(o.id);
        assert.ok(s.lists?.includes(cls) || cls === 'warlock', `${JSON.stringify(desk)} ${cls}: ${o.id}`);
      }
      gone += [...rules.spells.values()].filter((s) => s.lvl < 2 && [...(s.listsWas || []), ...(s.listsOpt || [])].includes(cls)).length;
    }
  }
  assert.ok(gone > 5, 'есть что не предлагать');
});

test('начать не с 1 уровня: по таблице книги мастер даёт деньги и волшебные вещи, в 2014 году слов о числах нет', () => {
  assert.equal(T.of({}).play.riches, null);
  assert.deepEqual(R.play.riches.map((/** @type {any} */ [l, t]) => [l, t.split(',')[0]]), [
    [2, 'одну обычную волшебную вещь'], [5, '500 золотых и ещё 1к10 × 25'], [11, '5000 золотых и ещё 1к10 × 250'], [17, '20 000 золотых и ещё 1к10 × 250'],
  ]);
});

test('карточки говорят, откуда прибавки', () => {
  const say = (/** @type {any} */ desk, /** @type {string} */ kind, /** @type {string} */ id) => factsOf(T.of(desk), { id: kind, kind }, { id });
  assert.equal(say(LATE, 'bg', 'acolyte'), '+2 и +1: Интеллект, Мудрость, Харизма · черта «Посвящённый в магию» (жрец)');
  assert.equal(say(LATE, 'bg', 'soldier'), '+2 и +1: Сила, Ловкость, Телосложение · черта «Дикий атакующий»');
  assert.equal(say(LATE, 'bg', 'outlander'), '+2 и +1: любые характеристики · черта на выбор');
  assert.equal(say(LATE, 'race', 'elf'), 'Прибавки к характеристикам даёт предыстория');
  const mixed = { edition: '2014', house: { mix: { 'bg:soldier': '2024' } } };
  assert.equal(say(mixed, 'bg', 'soldier'), 'Прибавки к характеристикам даёт раса');
  assert.equal(say({}, 'bg', 'soldier'), '');
  assert.match(say({}, 'race', 'half-orc'), /Сила \+2/);
  // слова самой расы о прибавках не рассказывают
  assert.match(String(aboutOf(R, {}, { id: 'race', kind: 'race' }, { id: 'human' }).f), /даёт не раса, а предыстория/);
});

/** Уровни по одному до n; want — ответы, которые нужны. @param {any} h @param {{id: string, cls: string}} sub @param {number} n */
function up(h, sub, n) {
  while (h.build.lv.length < n) {
    const rules = T.of(h), next = nextLevel(leveler(rules), h, sub);
    assert.ok(next.entry, `${sub.id}, ${h.build.lv.length + 1} уровень: ${next.no}`);
    const r = /** @type {any} */ (apply(h, { t: 'level.up', entry: next.entry }, rules, {}));
    assert.equal(r.no, undefined, `${sub.id}: ${r.no?.n}`);
    h = r.hero;
  }
  return h;
}

test('подкласс 2014 года у класса 2024: первые умения приходят на 3 уровне, раньше их нет', () => {
  for (const [cls, sub] of [['cleric', 'war-domain'], ['sorcerer', 'draconic-bloodline'], ['warlock', 'fiend'], ['wizard', 'school-of-evocation'], ['druid', 'circle-of-the-land']]) {
    const own = (/** @type {any} */ h) => sheet(h).feats.filter((/** @type {any} */ f) => f.kind === 'subclass').map((/** @type {any} */ f) => f.id);
    const two = up(newHero(cls, { C: K, edition: '2024' }), { id: sub, cls }, 2);
    assert.deepEqual(own(two), [], `${sub} на 2 уровне`);
    const three = up(two, { id: sub, cls }, 3);
    assert.equal(three.build.lv[2].sub, sub);
    const book = rules2014().subclasses.find((/** @type {any} */ s) => s.id === sub), early = Object.entries(book.levels).filter(([l]) => Number(l) <= 3).flatMap(([, x]) => x);
    for (const id of early) assert.ok(own(three).includes(id), `${sub}: ${id} на 3 уровне`);
  }
});

test('19 уровень: сначала эпические дары, дар поднимает характеристику выше 20; другая черта и +2 тоже годятся', () => {
  const h = up(newHero('fighter', { C: K, edition: '2024', bg: 'soldier' }), { id: 'champion', cls: 'fighter' }, 18);
  const L = leveler(R), q = /** @type {any} */ (L.questions(h, L.start(h, 'fighter')).find((/** @type {any} */ x) => x.kind === 'asi'));
  assert.equal(q.title, 'Эпический дар');
  const cats = q.feats.map((/** @type {any} */ f) => R.feats.get(f.id)?.cat);
  assert.equal(cats[0], 'epic');
  assert.ok(cats.lastIndexOf('epic') < cats.findIndex((/** @type {string} */ c) => c !== 'epic'), 'дары стоят первыми');
  assert.ok(q.feats.every((/** @type {any} */ f) => (R.feats.get(f.id)?.cat === 'epic') === !!f.top));
  // умение, которое спрашивает, — «Эпический дар», а не «Увеличение характеристик», хотя выбор у них один
  assert.equal(q.src.n, 'Эпический дар');
  let dr = L.answer(h, L.start(h, 'fighter'), 'asi', { feat: 'boon-of-fortitude' });
  for (let x; (x = /** @type {any} */ (L.questions(h, dr).find((/** @type {any} */ y) => y.need && !y.done)));) dr = L.answer(h, dr, x.id, reply(x, 'champion'));
  const top = /** @type {any} */ (apply(h, { t: 'level.up', entry: L.finish(h, dr).entry }, R, {})).hero, ctx = { rules: R, sheet: sheet(top), hero: top };
  const got = ctx.sheet.feats.find((/** @type {any} */ f) => f.kind === 'feat' && R.feats.get(f.id)?.cat === 'epic');
  const from = /** @type {any} */ (originOfFeat(ctx, got));
  assert.equal(from.when, 'Выбрана на 19 уровне воина.');
  assert.deepEqual(from.chain.map((/** @type {any} */ x) => x.n).slice(-1), ['Эпический дар']);
  assert.ok(hasDesc(ctx, 'cf:fighter:epic-boon'));
  const four = up(newHero('fighter', { C: K, edition: '2024', bg: 'soldier' }), { id: 'champion', cls: 'fighter' }, 3);
  const q4 = /** @type {any} */ (L.questions(four, L.start(four, 'fighter')).find((/** @type {any} */ x) => x.kind === 'asi'));
  assert.equal(q4.title, 'Увеличение характеристик');
  assert.ok(q4.feats.length > 10 && q4.feats.every((/** @type {any} */ f) => R.feats.get(f.id)?.cat !== 'epic'), 'на 4 уровне даров нет, черты есть без согласия мастера');
});
