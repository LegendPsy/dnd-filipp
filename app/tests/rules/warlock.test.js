// Колдун как данные (этап F): rules/2014/classes/warlock/ — класс, магия договора, воззвания, дары договора, покровители.
// Цифры сверяются с таблицей книги, переписанной руками (PACT_BOOK в helpers.js и WARLOCK_BOOK ниже), а не с формулами данных.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { checkRules, makeRules } from '../../engine/format/check.js';
import { checkHero } from '../../engine/format/hero.js';
import { apply } from '../../engine/core/apply.js';
import { derive } from '../../engine/core/derive.js';
import { rules2014 } from '../../rules/2014/index.js';
import { standInBundle, walk, PACT_BOOK } from './helpers.js';

const bundle = standInBundle();
const rules = makeRules(bundle);

/**
 * Таблица «Колдун» из книги по уровням 1–20 (PHB 2014 стр. 106; английский оригинал, зеркало 5etools, редакция classic):
 * бонус мастерства, известные заговоры, известные заклинания, известные воззвания. Ячейки и их круг — PACT_BOOK.
 */
const WARLOCK_BOOK = [
  // ур, бм, заговоры, заклинания, воззвания
  [1, 2, 2, 2, 0], [2, 2, 2, 3, 2], [3, 2, 2, 4, 2], [4, 2, 3, 5, 2], [5, 3, 3, 6, 3], [6, 3, 3, 7, 3], [7, 3, 3, 8, 4], [8, 3, 3, 9, 4],
  [9, 4, 3, 10, 5], [10, 4, 4, 10, 5], [11, 4, 4, 11, 5], [12, 4, 4, 11, 6], [13, 5, 4, 12, 6], [14, 5, 4, 12, 6], [15, 5, 4, 13, 7], [16, 5, 4, 13, 7],
  [17, 6, 4, 14, 7], [18, 6, 4, 14, 8], [19, 6, 4, 15, 8], [20, 6, 4, 15, 8],
];

/** Расширенные списки покровителей (PHB 2014 стр. 108–110): по два заклинания на круги 1–5. */
const EXPANDED = {
  archfey: ['faerie-fire', 'sleep', 'calm-emotions', 'phantasmal-force', 'blink', 'plant-growth', 'dominate-beast', 'greater-invisibility', 'dominate-person', 'seeming'],
  fiend: ['burning-hands', 'command', 'blindness-deafness', 'scorching-ray', 'fireball', 'stinking-cloud', 'fire-shield', 'wall-of-fire', 'flame-strike', 'hallow'],
  'great-old-one': ['dissonant-whispers', 'tashas-hideous-laughter', 'detect-thoughts', 'phantasmal-force', 'clairvoyance', 'sending', 'dominate-beast', 'evards-black-tentacles', 'dominate-person', 'telekinesis'],
  // другие книги (английский оригинал, зеркало 5etools): SCAG стр. 139, XGE стр. 54–55, TCE стр. 73–74, VRGR стр. 30
  undying: ['false-life', 'ray-of-sickness', 'blindness-deafness', 'silence', 'feign-death', 'speak-with-dead', 'aura-of-life', 'death-ward', 'contagion', 'legend-lore'],
  celestial: ['cure-wounds', 'guiding-bolt', 'flaming-sphere', 'lesser-restoration', 'daylight', 'revivify', 'guardian-of-faith', 'wall-of-fire', 'flame-strike', 'greater-restoration'],
  hexblade: ['shield', 'wrathful-smite', 'blur', 'branding-smite', 'blink', 'elemental-weapon', 'phantasmal-killer', 'staggering-smite', 'banishing-smite', 'cone-of-cold'],
  fathomless: ['create-or-destroy-water', 'thunderwave', 'gust-of-wind', 'silence', 'lightning-bolt', 'sleet-storm', 'control-water', 'summon-elemental', 'bigbys-hand', 'cone-of-cold'],
  // у Гения общее заклинание на круг, второе — по виду гения (тут вид, который выберет autoPick)
  genie: ['detect-evil-and-good', null, 'phantasmal-force', null, 'create-food-and-water', null, 'phantasmal-killer', null, 'creation', null],
  undead: ['bane', 'false-life', 'blindness-deafness', 'phantasmal-force', 'phantom-steed', 'speak-with-dead', 'death-ward', 'greater-invisibility', 'antilife-shell', 'cloudkill'],
};
const PATRONS = Object.keys(EXPANDED);

/** Лист колдуна покровителя sub на уровне L (Харизма 15 весь путь). @param {string} sub @param {number} L */
function at(sub, L) {
  /** @type {any} */
  let out = null;
  walk(sub, bundle, (lvl, hero, sh) => { if (lvl === L) out = { hero: structuredClone(hero), sh }; }, 'warlock');
  return out;
}

/** Команды подряд; отказ — ошибка теста. vals — что выпадет на костях по очереди. @param {any} hero @param {any[]} cmds @param {number[]} [vals] */
function run(hero, cmds, vals = []) {
  let i = 0;
  const src = () => (vals[i++] ?? 1) - 1;
  let h = hero;
  /** @type {any} */
  let r = null;
  for (const cmd of cmds) {
    r = apply(h, cmd, rules, { src });
    assert.equal(r.no, undefined, `${cmd.t} ${cmd.act ?? cmd.spell ?? ''}: отказ «${r.no?.n}»`);
    h = r.hero;
  }
  return r;
}
/** Отказ команды (код и куда вести). @param {any} hero @param {any} cmd @returns {any} */
const refused = (hero, cmd) => apply(hero, cmd, rules, { src: () => 0 }).no;
/** Заменить выбор уровня (уровни с 1). @param {any} hero @param {number} lvl @param {string} id @param {any} v */
function pick(hero, lvl, id, v) {
  const h = structuredClone(hero);
  h.build.lv[lvl - 1].picks[id] = v;
  return h;
}
/** Сколько выбрано всего по выбору id на всех уровнях. @param {any} hero @param {string} id */
const pickedN = (hero, id) => hero.build.lv.reduce((/** @type {number} */ s, /** @type {any} */ e) => s + [e.picks?.[id] ?? []].flat().length, 0);

test('в rules/2014 колдун, покровители, воззвания и дары договора; подставной набор без ошибок', () => {
  const b = rules2014();
  assert.ok(b.classes.some((/** @type {any} */ c) => c.id === 'warlock'));
  assert.deepEqual(b.subclasses.filter((/** @type {any} */ s) => s.cls === 'warlock').map((/** @type {any} */ s) => s.id), PATRONS);
  assert.deepEqual(b.options.filter((/** @type {any} */ o) => o.grp === 'pact-boon').map((/** @type {any} */ o) => o.id), ['pact-of-the-chain', 'pact-of-the-blade', 'pact-of-the-tome', 'pact-of-the-talisman']);
  // воззвания: 32 из «Книги игрока», 14 из «Руководства Занатара», 8 из «Котла Таши»
  const inv = b.options.filter((/** @type {any} */ o) => o.grp === 'invocation');
  assert.deepEqual([inv.filter((/** @type {any} */ o) => o.book === 'phb').length, inv.filter((/** @type {any} */ o) => o.book === 'xge').length, inv.filter((/** @type {any} */ o) => o.book === 'tce').length], [32, 14, 8]);
  assert.deepEqual(checkRules(bundle), []);
});

test('таблица «Колдун» 1→20 у каждого покровителя: бонус, заговоры, заклинания, ячейки договора и их круг, воззвания', () => {
  for (const sub of PATRONS) {
    walk(sub, bundle, (lvl, hero, sh) => {
      const [, pb, cantrips, known, inv] = WARLOCK_BOOK[lvl - 1];
      const [n, slotLvl] = PACT_BOOK[lvl - 1];
      assert.deepEqual(checkHero(hero, rules).filter((e) => !e.includes('hp')), [], `${sub} ${lvl}`);
      assert.equal(sh.pb, pb, `${sub} ${lvl}: бонус`);
      assert.equal(pickedN(hero, 'warlock-cantrips'), cantrips, `${sub} ${lvl}: заговоры`);
      assert.equal(pickedN(hero, 'warlock-spells'), known, `${sub} ${lvl}: заклинания`);
      assert.equal(pickedN(hero, 'invocations'), inv, `${sub} ${lvl}: воззвания`);
      assert.deepEqual([sh.pact.n, sh.pact.lvl, sh.pact.left], [n, slotLvl, n], `${sub} ${lvl}: ячейки договора`);
      assert.equal(sh.res['pact-slots'].max, n);
      assert.equal(sh.res['pact-slots'].on, 'short');
      // обычных ячеек у колдуна нет
      assert.deepEqual(sh.slots.filter((/** @type {any} */ s) => s.max > 0), [], `${sub} ${lvl}: обычные ячейки`);
      // дар договора с 3 уровня, арканум 6/7/8/9 кругов на 11/13/15/17
      assert.equal(pickedN(hero, 'pact-boon'), lvl >= 3 ? 1 : 0);
      for (const [c, from] of [[6, 11], [7, 13], [8, 15], [9, 17]]) assert.equal(pickedN(hero, `arcanum-${c}`), lvl >= from ? 1 : 0, `${sub} ${lvl}: арканум ${c}`);
      assert.equal(sh.acts.some((/** @type {any} */ a) => a.id === 'eldritch-master'), lvl === 20);
    }, 'warlock');
  }
});

test('Магия договора: заклинание колдуна — ячейкой договора на её круге; кончились — короткий отдых', () => {
  // 5 уровень: две ячейки 3 круга; Сглаз 1 круга накладывается на 3 круге
  const five = pick(at('fiend', 5).hero, 1, 'warlock-spells', ['hex', 'tst-1-2']);
  const r1 = run(five, [{ t: 'cast', spell: 'hex', opts: { way: 'str' } }]);
  assert.equal(r1.out.cast.slot, 3);
  assert.equal(r1.out.cast.via, 'pact');
  assert.equal(r1.hero.state.res['pact-slots'], 1);
  assert.equal(derive(r1.hero, rules).pact.left, 1);
  const r2 = run(r1.hero, [{ t: 'conc.drop' }, { t: 'cast', spell: 'hex', opts: { way: 'str' } }]);
  assert.equal(r2.hero.state.res['pact-slots'], 2);
  const no = refused(r2.hero, { t: 'cast', spell: 'hex', opts: { way: 'str' } });
  assert.equal(no.code, 'no-slot');
  assert.equal(no.go, 'rest.short');
  // короткий отдых возвращает все ячейки договора
  const rested = run(r2.hero, [{ t: 'rest.short' }]);
  assert.equal(rested.hero.state.res['pact-slots'], undefined);
  assert.equal(derive(rested.hero, rules).pact.left, 2);
  // обычной ячейкой колдун без других классов не накладывает
  assert.equal(refused(five, { t: 'cast', spell: 'hex', via: 'slot', slot: 1, opts: { way: 'str' } }).code, 'no-slot');
});

test('заклинание круга выше ячеек договора не накладывается; заговор — без ячейки', () => {
  const three = at('fiend', 3).hero;
  const sh = derive(three, rules);
  assert.equal(sh.pact.lvl, 2);
  // учебное 2 круга знает, 3 круга — нет: проверим отказ на ячейке через известное 2 круга и подставное 3 круга
  const known = three.build.lv.flatMap((/** @type {any} */ e) => e.picks?.['warlock-spells'] || []);
  assert.ok(known.includes('tst-2-1'));
  const r = run(three, [{ t: 'cast', spell: 'tst-2-1' }]);
  assert.equal(r.out.cast.slot, 2);
  const cheat = structuredClone(three);
  cheat.state.res = {};
  cheat.build.lv[2].picks['warlock-spells'] = ['tst-3-1'];
  assert.ok(checkHero(cheat, rules).some((e) => e.includes('tst-3-1')), 'выбрать круг выше ячеек нельзя');
  const c = run(three, [{ t: 'cast', spell: 'tst-0-1' }]);
  assert.equal(c.hero.state.res?.['pact-slots'], undefined);
});

test('мультикласс: ячейки договора отдельно, обычные — по другому классу; ими можно накладывать и заклинания колдуна', () => {
  const h = structuredClone(at('fiend', 3).hero);
  h.build.lv[0].picks['warlock-spells'] = ['hex', 'tst-1-2'];
  // ещё два уровня чародея (Харизма 15 — мультикласс можно)
  h.build.lv.push({ cls: 'sorcerer', hp: 'avg', sub: 'draconic-bloodline', picks: { 'sorcerer-cantrips': ['tst-0-3', 'tst-0-4', 'tst-0-5', 'tst-0-6'], 'sorcerer-spells': ['tst-1-3', 'tst-1-4'], 'draconic-ancestor': 'red' } });
  const sh = derive(h, rules);
  assert.deepEqual(sh.slots.map((/** @type {any} */ s) => s.max), [2], 'чародей 1 уровня: две ячейки 1 круга');
  assert.deepEqual([sh.pact.n, sh.pact.lvl], [2, 2]);
  const bySlot = run(h, [{ t: 'cast', spell: 'hex', via: 'slot', slot: 1, opts: { way: 'str' } }]);
  assert.equal(bySlot.hero.state.slots.used[1], 1);
  assert.equal(bySlot.hero.state.res?.['pact-slots'], undefined);
  // заклинание чародея — ячейкой договора (круг договора)
  const sorcByPact = run(h, [{ t: 'cast', spell: 'tst-1-3', via: 'pact' }]);
  assert.equal(sorcByPact.out.cast.slot, 2);
  assert.equal(sorcByPact.hero.state.res['pact-slots'], 1);
});

test('Таинственный арканум: без ячейки раз до продолжительного отдыха; короткий отдых его не возвращает', () => {
  const eleven = at('archfey', 11).hero;
  const id = eleven.build.lv[10].picks['arcanum-6'][0];
  const r = run(eleven, [{ t: 'cast', spell: id }]);
  assert.equal(r.out.cast.via, 'res');
  assert.equal(r.out.cast.slot, 6);
  assert.equal(r.hero.state.res?.['pact-slots'], undefined);
  assert.equal(refused(r.hero, { t: 'cast', spell: id }).code, 'used');
  assert.equal(refused(run(r.hero, [{ t: 'rest.short' }]).hero, { t: 'cast', spell: id }).code, 'used');
  run(run(r.hero, [{ t: 'rest.long' }]).hero, [{ t: 'cast', spell: id }]);
  // арканум — только из 6 круга списка колдуна
  assert.ok(checkHero(pick(eleven, 11, 'arcanum-6', ['tst-7-1']), rules).length > 0);
});

test('Таинственный мастер (20): вернуть все ячейки договора, раз до продолжительного отдыха', () => {
  const top = at('great-old-one', 20).hero;
  top.state.res['pact-slots'] = 4;
  const r = run(top, [{ t: 'use', act: 'eldritch-master' }]);
  assert.equal(r.hero.state.res['pact-slots'], undefined);
  assert.equal(r.out.pact, 4);
  r.hero.state.res['pact-slots'] = 1;
  assert.ok(refused(r.hero, { t: 'use', act: 'eldritch-master' }));
  // нечего возвращать — отказ, использование не тратится
  assert.equal(refused(at('great-old-one', 20).hero, { t: 'use', act: 'eldritch-master' }).code, 'none');
});

test('расширенный список: заклинание покровителя можно выучить, чужого покровителя — нельзя', () => {
  for (const sub of PATRONS) {
    const h = at(sub, 9).hero;
    for (const [i, id] of EXPANDED[/** @type {keyof EXPANDED} */ (sub)].entries()) {
      if (!id) continue;
      const lvl = [1, 3, 5, 7, 9][Math.floor(i / 2)];
      const t = pick(h, lvl, 'warlock-spells', [id, ...h.build.lv[lvl - 1].picks['warlock-spells'].slice(1)]);
      assert.deepEqual(checkHero(t, rules), [], `${sub}: ${id}`);
    }
  }
  // Огонь фей у Исчадия не в списке
  const f = at('fiend', 1).hero;
  assert.ok(checkHero(pick(f, 1, 'warlock-spells', ['faerie-fire', 'tst-1-2']), rules).some((e) => e.includes('faerie-fire')));
  // список расширяется, но заклинания сами не известны
  assert.ok(!derive(at('archfey', 9).hero, rules).spells.some((/** @type {any} */ s) => s.id === 'faerie-fire'));
});

test('воззвания: требования уровня, договора и заговора', () => {
  const two = at('fiend', 2).hero;
  // Мучительный взрыв без Мистического заряда — нельзя; с ним — можно, и к урону каждого луча + Харизма
  assert.ok(checkHero(pick(two, 2, 'invocations', ['agonizing-blast', 'armor-of-shadows']), rules).some((e) => e.includes('agonizing-blast')));
  const blast = pick(pick(two, 1, 'warlock-cantrips', ['eldritch-blast', 'tst-0-2']), 2, 'invocations', ['agonizing-blast', 'armor-of-shadows']);
  assert.deepEqual(checkHero(blast, rules), []);
  const r = run(blast, [{ t: 'cast', spell: 'eldritch-blast' }, { t: 'attack', with: 'eldritch-blast', mode: 'dmg' }], [15, 6]);
  const dmg = r.events.filter((/** @type {any} */ e) => e.t === 'roll' && e.kind === 'dmg').at(-1);
  assert.equal(dmg.total, 6 + derive(blast, rules).mod.cha, 'к10 = 6, плюс модификатор Харизмы');
  // 5 уровень: два луча
  const five = pick(at('fiend', 5).hero, 1, 'warlock-cantrips', ['eldritch-blast', 'tst-0-2']);
  const two5 = run(five, [{ t: 'cast', spell: 'eldritch-blast' }], [10, 10]);
  assert.equal(two5.out.cast.rolls.length, 2);
  // уровень: Восходящий шаг с 9; договор: Жаждущий клинок только с Договором клинка
  assert.ok(checkHero(pick(two, 2, 'invocations', ['ascendant-step', 'armor-of-shadows']), rules).some((e) => e.includes('9 уровня')));
  const five2 = at('fiend', 5).hero;
  assert.ok(checkHero(pick(five2, 5, 'invocations', ['thirsting-blade']), rules).some((e) => e.includes('thirsting-blade')));
  const blade = pick(pick(five2, 3, 'pact-boon', ['pact-of-the-blade']), 5, 'invocations', ['thirsting-blade']);
  assert.deepEqual(checkHero(blade, rules), []);
  // вторая атака только у оружия договора: tests/rules/final-tails.test.js
  assert.equal(derive(blade, rules).attacksPerAction, 1);
});

test('воззвания «раз ячейкой колдуна» и «по желанию»', () => {
  const h = pick(at('fiend', 5).hero, 2, 'invocations', ['thief-of-five-fates', 'armor-of-shadows']);
  assert.deepEqual(checkHero(h, rules), []);
  // Вор пяти судеб: Порча ячейкой договора (на 3 круге), раз до продолжительного отдыха
  const r = run(h, [{ t: 'cast', spell: 'bane' }]);
  assert.equal(r.out.cast.slot, 3);
  assert.equal(r.hero.state.res['pact-slots'], 1);
  assert.equal(r.hero.state.res.bane, 1);
  const again = run(r.hero, [{ t: 'conc.drop' }, { t: 'rest.short' }]).hero;
  assert.equal(refused(again, { t: 'cast', spell: 'bane' }).code, 'used');
  // без ячеек договора — нельзя
  const empty = structuredClone(h);
  empty.state.res['pact-slots'] = 2;
  assert.equal(refused(empty, { t: 'cast', spell: 'bane' }).code, 'no-slot');
  // Доспех теней: Доспех мага по желанию, ячейки не тратятся
  const m = run(h, [{ t: 'cast', spell: 'mage-armor' }, { t: 'cast', spell: 'mage-armor' }]);
  assert.equal(m.hero.state.res?.['pact-slots'], undefined);
  // и только на себя: «на кого» не спрашивается, КД без доспеха сразу 13 + Ловкость
  const bare = structuredClone(h);
  for (const it of bare.bag.items) if (it.eq === 'armor' || it.eq === 'shield') delete it.eq;
  const worn = run(bare, [{ t: 'cast', spell: 'mage-armor' }]).hero;
  const sh = derive(worn, rules);
  assert.equal(sh.ac, 13 + sh.mod.dex, 'Доспех теней: Доспехи мага на себе');
});

test('Таинственная кара: ячейка договора, (1 + круг ячейки)к8 силовым полем', () => {
  const h = pick(pick(at('fiend', 5).hero, 3, 'pact-boon', ['pact-of-the-blade']), 5, 'invocations', ['eldritch-smite']);
  assert.deepEqual(checkHero(h, rules), []);
  const r = run(h, [{ t: 'use', act: 'eldritch-smite' }], [1, 2, 3, 4]);
  const dmg = r.events.find((/** @type {any} */ e) => e.t === 'roll' && e.kind === 'dmg');
  assert.equal(dmg.dice.length, 4, '5 уровень: ячейка 3 круга → 4к8');
  assert.ok(dmg.dice.every((/** @type {any} */ d) => d.d === 8));
  assert.equal(r.hero.state.res['pact-slots'], 1);
});

test('дары договора: гримуар (3 заговора любых списков), цепь (Поиск фамильяра ритуалом), Книга древних секретов', () => {
  const three = at('fiend', 3).hero;
  // гримуар: три заговора не из списка колдуна
  const tome = pick(three, 3, 'pact-boon', ['pact-of-the-tome']);
  tome.build.lv[2].picks['tome-cantrips'] = ['sacred-flame', 'guidance', 'shillelagh'];
  assert.deepEqual(checkHero(tome, rules), []);
  const sh = derive(tome, rules);
  for (const id of ['sacred-flame', 'guidance', 'shillelagh']) assert.ok(sh.spells.some((/** @type {any} */ s) => s.id === id && s.cls === 'warlock'), id);
  // заговоры колдуна по колонке — не меньше и не больше: дар в счёт не идёт
  assert.equal(pickedN(tome, 'warlock-cantrips'), 2);
  // цепь: Поиск фамильяра — ритуалом без ячейки, и ячейкой тоже
  const chain = at('fiend', 3).hero;
  assert.equal(chain.build.lv[2].picks['pact-boon'][0], 'pact-of-the-chain');
  const rit = run(chain, [{ t: 'item.add', name: 'Уголь, благовония и травы', comp: 'find-familiar' }, { t: 'cast', spell: 'find-familiar', via: 'ritual', opts: { creature: 'imp' } }]);
  assert.equal(rit.hero.state.res?.['pact-slots'], undefined);
  // фамильяр Договора цепи: бес, исчадие как есть (вид духа выбирают только звериные облики)
  assert.equal(rit.hero.state.sum[0].id, 'imp');
  assert.equal(rit.hero.state.sum[0].chain, true);
  // Книга древних секретов (с Договором гримуара): два ритуала 1 круга любого списка в книгу, накладываются ритуалом
  const five = pick(pick(at('fiend', 5).hero, 3, 'pact-boon', ['pact-of-the-tome']), 5, 'invocations', ['book-of-ancient-secrets']);
  five.build.lv[2].picks['tome-cantrips'] = ['sacred-flame', 'guidance', 'shillelagh'];
  five.build.lv[4].picks['ancient-secrets-rituals'] = ['detect-magic', 'identify'];
  assert.deepEqual(checkHero(five, rules), []);
  assert.deepEqual(derive(five, rules).book.warlock, ['detect-magic', 'identify']);
  const ritual = run(five, [{ t: 'item.add', name: 'Жемчужина', comp: 'identify' }, { t: 'cast', spell: 'identify', via: 'ritual' }]);
  assert.equal(ritual.out.cast.via, 'ritual');
  assert.equal(ritual.hero.state.res?.['pact-slots'], undefined);
  // не ритуалом — нельзя: заклинание только в книге
  assert.ok(refused(five, { t: 'cast', spell: 'detect-magic' }));
  // без Договора гримуара воззвание взять нельзя
  assert.ok(checkHero(pick(at('fiend', 5).hero, 5, 'invocations', ['book-of-ancient-secrets']), rules).some((e) => e.includes('book-of-ancient-secrets')));
});

test('покровители «Книги игрока»: Исчадие, Архифея, Великий Древний', () => {
  // Исчадие: временные хиты = Харизма + уровень колдуна; Удача Тёмного к10; Устойчивость — сопротивление выбранному виду
  const f = at('fiend', 10).hero;
  const kill = run(f, [{ t: 'use', act: 'dark-ones-blessing' }]);
  assert.equal(kill.hero.state.hp.temp, derive(f, rules).mod.cha + 10);
  const res = run(f, [{ t: 'rest.short', hd: 0 }]).hero;
  res.state.modes = { 'fiendish-resilience': 'fire' };
  assert.ok(derive(res, rules).defense.res.includes('fire'));
  // Великий Древний: сопротивление психической энергии с 10 уровня
  assert.ok(derive(at('great-old-one', 10).hero, rules).defense.res.includes('psy'));
  assert.ok(!derive(at('great-old-one', 9).hero, rules).defense.res.includes('psy'));
  // Архифея: иммунитет к очарованию с 10; Фейское присутствие раз до короткого отдыха
  assert.ok(derive(at('archfey', 10).hero, rules).defense.cimm.includes('charmed'));
  const a = run(at('archfey', 1).hero, [{ t: 'use', act: 'fey-presence', opts: { way: 'charmed' } }]);
  assert.ok(refused(a.hero, { t: 'use', act: 'fey-presence' }));
  run(run(a.hero, [{ t: 'rest.short', hd: 0 }]).hero, [{ t: 'use', act: 'fey-presence', opts: { way: 'frightened' } }]);
});

test('покровители других книг: Бессмертный, Небожитель, Ведьмовской клинок, Глубинный, Гений, Нежить', () => {
  // Бессмертный: Уход за умирающим известен сверх счёта; Неразрушимая жизнь — 1к8 + уровень колдуна бонусным действием
  const u = at('undying', 14).hero;
  assert.ok(derive(u, rules).spells.some((/** @type {any} */ s) => s.id === 'spare-the-dying'));
  const hurt = structuredClone(u);
  hurt.state.hp.cur = 1;
  assert.equal(run(hurt, [{ t: 'use', act: 'indestructible-life' }], [5]).hero.state.hp.cur, 1 + 5 + 14);
  // Небожитель: запас к6 = 1 + уровень колдуна; Сияющая душа — сопротивление излучению
  const c = derive(at('celestial', 6).hero, rules);
  assert.equal(c.res['healing-light'].max, 7);
  assert.ok(c.defense.res.includes('rad'));
  assert.ok(['sacred-flame', 'light'].every((id) => c.spells.some((/** @type {any} */ s) => s.id === id)));
  // Ведьмовской клинок: средние доспехи, щиты, воинское оружие; проклятие раз до короткого отдыха; смерть проклятого — уровень + Харизма хитов
  const hx = at('hexblade', 5).hero;
  const hs = derive(hx, rules);
  const cursed = run(hx, [{ t: 'use', act: 'hexblades-curse' }]);
  assert.ok(refused(cursed.hero, { t: 'use', act: 'hexblades-curse' }));
  const low = structuredClone(cursed.hero);
  low.state.hp.cur = 1;
  assert.equal(run(low, [{ t: 'use', act: 'hexblades-curse-kill' }]).hero.state.hp.cur, 1 + 5 + hs.mod.cha);
  // проклятие Ведьмовского клинка открывает воззвания проклятий
  assert.ok(rules.options.get('relentless-hex')?.pre);
  // Глубинный: плавание 40, дыхание под водой; с 6 — сопротивление холоду
  const fa = derive(at('fathomless', 6).hero, rules);
  assert.equal(fa.speed.swim, 40);
  assert.ok(fa.defense.res.includes('cold'));
  // Гений: вид гения выбран; с 6 — сопротивление его виду урона
  const g = at('genie', 6).hero;
  const kind = g.build.lv[0].picks['genie-kind'];
  assert.ok(kind, 'вид гения выбран на 1 уровне');
  const dmg = { 'genie-dao': 'blunt', 'genie-djinni': 'snd', 'genie-efreeti': 'fire', 'genie-marid': 'cold' }[[kind].flat()[0]];
  assert.ok(derive(g, rules).defense.res.includes(dmg), `сопротивление ${dmg}`);
  // Нежить: Облик ужаса — временные хиты 1к10 + уровень колдуна, иммунитет к испугу; раз за бонус мастерства до продолжительного отдыха
  const d = run(at('undead', 1).hero, [{ t: 'use', act: 'form-of-dread' }], [4]);
  assert.equal(d.hero.state.hp.temp, 4 + 1);
  assert.ok(derive(d.hero, rules).defense.cimm.includes('frightened'));
});
