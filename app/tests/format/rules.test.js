// Проверка правил: бумажные правила проходят, испорченные — нет, и ошибка говорит, где и что.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { checkRules, makeRules } from '../../engine/format/check.js';
import { paperRules } from './paper/rules.js';

/** @param {any} b @param {string} id */
const cls = (b, id) => b.classes.find((/** @type {any} */ c) => c.id === id);
/** @param {any} list @param {string} id */
const byId = (list, id) => list.find((/** @type {any} */ x) => x.id === id);

/**
 * Портит копию правил и проверяет, что ошибка нашлась.
 * @param {string} name @param {(b:any) => void} spoil @param {RegExp} want
 */
function broken(name, spoil, want) {
  test(`ловит: ${name}`, () => {
    const b = paperRules();
    spoil(b);
    const errs = checkRules(b);
    assert.ok(errs.some((e) => want.test(e)), `ждал ${want}, а пришло:\n${errs.join('\n')}`);
  });
}

test('бумажные правила проходят проверку без единой ошибки', () => {
  assert.deepEqual(checkRules(paperRules()), []);
});

test('makeRules собирает записи, выборы, ресурсы и группы', () => {
  const r = makeRules(paperRules());
  assert.equal(r.classes.size, 3);
  assert.equal(r.spells.get('fireball')?.lvl, 3);
  assert.equal(r.choices.get('metamagic')?.owner.cls, 'sorcerer');
  assert.equal(r.choices.get('maneuvers')?.owner.kind, 'subclass');
  assert.ok(r.resources.has('sorcery-points'));
  assert.ok(r.resources.has('breath-weapon'), 'использования действия — ресурс с id действия');
  assert.ok(r.resources.has('hellish-rebuke'), 'врождённое заклинание с ограничением — ресурс с id заклинания');
  assert.deepEqual(r.groups.get('metamagic')?.length, 10);
  assert.ok(r.xvars.has('wild_cr'));
});

test('чародей из всех книг: восемь происхождений проходят проверку', () => {
  const r = makeRules(paperRules());
  /** @type {Record<string, string[]>} */
  const byBook = {};
  for (const s of r.subclasses.values()) if (s.cls === 'sorcerer') (byBook[s.book] ||= []).push(s.id);
  assert.deepEqual(byBook, {
    phb: ['wild-magic', 'draconic-bloodline'],
    xge: ['divine-soul', 'shadow-magic', 'storm-sorcery'],
    tce: ['aberrant-mind', 'clockwork-soul'],
    dsotdq: ['lunar-sorcery'],
  });
  assert.ok(r.modes.has('lunar-phase'), 'фаза луны — режим героя');
  assert.ok(r.resources.has('ray-of-sickness'), 'бесплатное заклинание фазы — ресурс с id заклинания');
});

/** @param {any} b @param {string} sub @param {string} f */
const feat = (b, sub, f) => byId(byId(b.subclasses, sub).feats, f);

broken('лишнее поле', (b) => { byId(b.spells, 'fireball').mana = 3; }, /spell fireball: лишнее поле «mana»/);
broken('нет обязательного поля', (b) => { delete byId(b.spells, 'fireball').school; }, /spell fireball: нет поля «school»/);
broken('незнакомое слово в словаре', (b) => { byId(b.spells, 'fireball').school = 'pyromancy'; }, /«pyromancy» — нет такого слова/);
broken('сломанная формула', (b) => { byId(b.spells, 'fireball').dmg[0].d = '(slot+5)d'; }, /spell fireball\.dmg\[0\]\.d/);
broken('неизвестная переменная', (b) => { byId(b.spells, 'fireball').dmg[0].d = '(level+5)d6'; }, /неизвестная переменная «level»/);
broken('ключ изменения не из словаря', (b) => { cls(b, 'fighter').feats[0].mods = [{ k: 'ac.magic', v: 1 }]; }, /ключа изменения «ac\.magic» нет/);
broken('ресурс, которого нет', (b) => { b.options[0].acts[0].pay[0].res = 'mana'; }, /ресурса «mana» нет/);
broken('заклинание, которого нет', (b) => { b.races[0].feats[2].spells[0].id = 'eldritch-blast'; }, /заклинания «eldritch-blast» нет/);
broken('вещь не того вида', (b) => { cls(b, 'druid').prof.weapons.push('shield'); }, /«shield» — не weapon/);
broken('умение в таблице, которого нет', (b) => { cls(b, 'sorcerer').levels[7] = ['dragon-breath']; }, /умения «dragon-breath» нет/);
broken('умение, не стоящее на уровне', (b) => { cls(b, 'sorcerer').feats.push({ id: 'lost', n: 'Потерянное' }); }, /«lost» не стоит ни на одном уровне/);
broken('колонка таблицы не на 20 уровней', (b) => { cls(b, 'sorcerer').cols.known.pop(); }, /cols\.known: 20 чисел/);
broken('колонка, которой нет', (b) => { cls(b, 'sorcerer').feats[0].choose[0].total = 'col.tricks'; }, /нет колонки «tricks»/);
broken('подкласс начинается не на своём уровне', (b) => { byId(b.subclasses, 'battle-master').levels = { 2: ['combat-superiority', 'student-of-war'] }; }, /первое умение подкласса на 2 уровне/);
broken('подстановка без данных', (b) => { byId(b.races, 'dragonborn').feats[1].mods[0].k = 'res.$dragon-ancestry.type'; }, /нет поля data\.type/);
broken('подстановка без выбора', (b) => { byId(b.races, 'dragonborn').feats[1].mods[0].k = 'res.$ancestry.dmg'; }, /выбора «ancestry» нет/);
broken('выбор с одним вариантом', (b) => { byId(b.races, 'dragonborn').choose[0].from.opts.splice(1); }, /хотя бы два/);
broken('выбор объявлен дважды', (b) => { cls(b, 'druid').feats[1].choose[0].id = 'sorcerer-cantrips'; }, /выбор «sorcerer-cantrips» объявлен дважды/);
broken('группа вариантов, которой нет', (b) => { cls(b, 'sorcerer').feats[4].choose[0].from.grp = 'metamagik'; }, /группы вариантов «metamagik» нет/);
broken('реакция без события', (b) => { delete byId(b.spells, 'shield').when; }, /реакции нужно when/);
broken('концентрация у мгновенного', (b) => { byId(b.spells, 'fireball').conc = true; }, /концентрация с мгновенной длительностью/);
broken('расходуемый бесплатный компонент', (b) => { byId(b.spells, 'chromatic-orb').mat = { eat: true }; }, /расходуется только платный/);
broken('метательное без дистанции', (b) => { delete byId(b.items, 'dagger').weapon.rng; }, /метательному и стрелковому нужна дистанция/);
broken('средний доспех без предела Ловкости', (b) => { byId(b.items, 'chain-mail').armor.cat = 'medium'; }, /Ловкость не больше 2/);
broken('вещь с изменениями без when', (b) => { delete byId(b.items, 'ring-of-protection').when; }, /нужно when/);
broken('среднее хитов не как в книге', (b) => { byId(b.creatures, 'wolf').hpAvg = 12; }, /в книге 12/);
broken('пассивное Восприятие не сходится', (b) => { byId(b.creatures, 'brown-bear').senses.pp = 11; }, /по навыку выходит 13/);
broken('опыт не по показателю опасности', (b) => { byId(b.creatures, 'dire-wolf').xp = 100; }, /опыт за ПО 1 — 200/);
broken('мультиатака на несуществующее действие', (b) => { byId(b.creatures, 'brown-bear').actions[0].multi[1].a = 'bear-tail'; }, /действия «bear-tail» нет/);
broken('условие не из словаря', (b) => { cls(b, 'fighter').feats[0].choose[0].opt = 'feats'; byId(b.options, 'defense').mods[0].if = 'armour:any'; }, /неизвестное слово «armour»/);
broken('режим, которого нет', (b) => { byId(b.options, 'defense').mods[0].if = 'mode:moon=full'; }, /режима «moon» нет/);
broken('величина x, которую никто не задаёт', (b) => { cls(b, 'druid').feats[2].acts[0].form = { ...cls(b, 'druid').feats[2].acts[0].form, cr: 'x.wild_crr' }; }, /«x\.wild_crr» никто не задаёт/);
broken('особая механика не из словаря', (b) => { byId(b.spells, 'chaos-bolt').hook = 'random-colour'; }, /«random-colour» — нет такого слова/);
broken('урон «roll» без механики', (b) => { delete byId(b.spells, 'chaos-bolt').hook; }, /вид урона «roll» решает hook/);
broken('книга не из словаря', (b) => { byId(b.spells, 'fireball').book = 'homebrew'; }, /«homebrew» — нет такого слова \(книга\)/);
broken('неизвестная редакция', (b) => { b.edition = 'classic'; }, /edition — год основы/);
broken('замена заклинаний подкласса: школа не из словаря', (b) => { feat(b, 'aberrant-mind', 'psionic-spells').spells[1].swap.schools = ['pyromancy']; }, /«pyromancy» — нет такого слова \(школа\)/);
broken('замена у врождённого заклинания', (b) => { feat(b, 'lunar-sorcery', 'lunar-embodiment').spells[15].swap = { schools: ['illusion'] }; }, /заменять можно только известное/);
broken('условие с вариантом режима, которого нет', (b) => { feat(b, 'lunar-sorcery', 'lunar-boons').acts[0].if = 'mode:lunar-phase=half'; }, /у режима «lunar-phase» нет варианта «half»/);
broken('спасбросок и half, и full', (b) => { feat(b, 'storm-sorcery', 'storms-fury').acts[0].save.half = true; }, /half и full вместе нельзя/);
broken('цена в золоте не числом', (b) => { b.options[0].acts[0].pay = [{ gp: 0 }]; }, /сколько золотых уходит из кошелька/);
broken('время у выбора не заклинаний', (b) => { byId(b.races, 'dragonborn').choose[0].time = 'bonus'; }, /time — только у выбора заклинаний/);
broken('готовый выбор черты не у черты', (b) => { byId(b.races, 'dragonborn').choose[0].from.set = { x: 'y' }; }, /только у выбора из одной черты/);
broken('другая цена с уровня 21', (b) => { feat(b, 'aberrant-mind', 'psionic-spells').spells[1].payAlt[0].at = 21; }, /payAlt\[0\]\.at: уровень 1–20/);
broken('изменение заклинания не из словаря', (b) => { feat(b, 'lunar-sorcery', 'moon-fire').spells[0].alter[0].k = 'tgt.many'; }, /«tgt\.many» — нет такого слова/);
broken('условие изменения заклинания с ошибкой', (b) => { feat(b, 'shadow-magic', 'eyes-of-the-dark').spells[0].alter[0].if = 'pay:free'; }, /«pay:free» — нет такого значения/);
