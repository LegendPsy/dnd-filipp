// Четыре бумажных героя описаны в формате без дыр: проходят проверку, а то, что считает сам формат
// (характеристики, ячейки, что выбирать на уровне), сходится с цифрами, посчитанными руками.
// Испорченные герои ловятся с понятной ошибкой.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { makeRules, Report } from '../../engine/format/check.js';
import { checkHero, walkHero, heroPlan, spellSlots, maxSpellLvl, classSlots } from '../../engine/format/hero.js';
import { paperRules } from './paper/rules.js';
import { paperHeroes } from './paper/heroes.js';
import { expected } from './paper/expected.js';

const rules = makeRules(paperRules());

for (const key of /** @type {const} */ (['A', 'B', 'C', 'D'])) {
  const want = /** @type {any} */ (expected)[key];
  test(`герой ${key} (${want.name}) проходит проверку`, () => {
    assert.deepEqual(checkHero(paperHeroes()[key], rules), []);
  });
  test(`герой ${key}: характеристики и ячейки как посчитано руками`, () => {
    const w = walkHero(paperHeroes()[key], rules, new Report());
    assert.deepEqual(w.scores, want.scores);
    for (const [ab, m] of Object.entries(want.mods)) assert.equal(Math.floor((w.scores[ab] - 10) / 2), m, ab);
    assert.deepEqual(spellSlots(rules, w.levels, w.subs), want.spell?.slots ?? []);
  });
}

test('план выборов по уровням', () => {
  const H = paperHeroes();
  /** @param {any} h */
  const flat = (h) => heroPlan(h, rules).map((q) => q.map((d) => `${d.id}:${d.n}`));
  assert.deepEqual(flat(H.A), expected.A.plan);
  assert.deepEqual(flat(H.C), expected.C.plan);
  assert.deepEqual(flat(H.D), expected.D.plan);
  const b = flat(H.B);
  assert.deepEqual(b[4], ['sorcerer-cantrips:1', 'sorcerer-spells:1', 'asi:1'], '4 уровень: заговор, заклинание, увеличение');
  assert.deepEqual(b[10], ['sorcerer-cantrips:1', 'sorcerer-spells:1', 'metamagic:1'], '10 уровень');
});

test('сколько выбрано у чародея 10 уровня', () => {
  const w = walkHero(paperHeroes().B, rules, new Report());
  assert.equal(w.picked.get('sorcerer-cantrips')?.length, expected.B.spell.cantrips);
  assert.deepEqual(w.picked.get('sorcerer-spells'), expected.B.known);
  assert.deepEqual(w.picked.get('metamagic'), expected.B.metamagic);
  assert.deepEqual(w.feats, expected.B.feats);
});

test('ячейки: один класс по своей таблице, несколько — по сумме', () => {
  assert.deepEqual(classSlots('half', 1), []);
  assert.deepEqual(classSlots('half', 2), [2]);
  assert.deepEqual(classSlots('half', 5), [4, 2]);
  assert.deepEqual(classSlots('third', 3), [2]);
  assert.deepEqual(classSlots('third', 7), [4, 2]);
  assert.deepEqual(classSlots('half-up', 1), [2]);
  // чародей 3 + друид 2 = уровень заклинателя 5
  assert.deepEqual(spellSlots(rules, { sorcerer: 3, druid: 2 }), [4, 3, 2]);
  // воин без Мистического рыцаря не заклинатель
  assert.deepEqual(spellSlots(rules, { fighter: 5, sorcerer: 1 }), [2]);
  assert.equal(maxSpellLvl(rules.classes.get('sorcerer')?.cast, rules.classes.get('sorcerer'), 9), 5);
});

/**
 * Портит копию героя и проверяет, что ошибка нашлась.
 * @param {string} name @param {'A'|'B'|'C'|'D'} key @param {(h:any) => void} spoil @param {RegExp} want
 */
function broken(name, key, spoil, want) {
  test(`ловит у героя ${key}: ${name}`, () => {
    const h = paperHeroes()[key];
    spoil(h);
    const errs = checkHero(h, rules);
    assert.ok(errs.some((e) => want.test(e)), `ждал ${want}, а пришло:\n${errs.join('\n')}`);
  });
}

// создание
broken('покупка дороже 27 очков', 'A', (h) => { h.build.base.cha = 15; h.build.base.str = 15; }, /потрачено 36 очков/);
broken('стандартный набор не тот', 'B', (h) => { h.build.base.wis = 9; }, /стандартный набор/);
broken('раса, которой нет', 'A', (h) => { h.build.race = 'tabaxi'; }, /расы «tabaxi» нет/);
broken('эльф без разновидности', 'D', (h) => { delete h.build.sub; }, /нужно выбрать разновидность/);
broken('не выбрано происхождение драконорождённого', 'B', (h) => { delete h.build.picks['dragon-ancestry']; }, /не выбрано «dragon-ancestry»/);
broken('языков мудреца не два', 'B', (h) => { h.build.picks['sage-langs'] = ['elvish']; }, /нужно выбрать 2, а выбрано 1/);
broken('лишний ответ при создании', 'C', (h) => { h.build.picks.lucky = 'yes'; }, /build\.picks\.lucky: лишний ответ/);
broken('замена навыка без повтора', 'A', (h) => { h.build.picks['dup-skill'] = ['history']; }, /повторов владения навыками 0, а замен 1/);
broken('замена навыка на уже имеющийся', 'C', (h) => { h.build.picks['dup-skill'] = ['athletics']; }, /«athletics» уже есть/);

// уровни
broken('хиты не максимум на 1 уровне', 'C', (h) => { h.build.lv[0].hp = 'avg'; }, /на 1 уровне хиты всегда максимум/);
broken('выпало больше кости хитов', 'C', (h) => { h.build.lv[1].hp = 11; }, /выпавшее на к10: 1–10/);
broken('подкласс не на своём уровне', 'C', (h) => { h.build.lv[1].sub = 'battle-master'; }, /выбирают на 3 уровне класса, а это 2/);
broken('подкласс не выбран', 'D', (h) => { delete h.build.lv[1].sub; }, /на 2 уровне класса «druid» выбирают Круг друидов/);
broken('навык класса не из списка', 'A', (h) => { h.build.lv[0].picks['sorcerer-skills'] = ['arcana', 'stealth']; }, /«stealth» — не из списка/);
broken('заговор не из списка класса', 'A', (h) => { h.build.lv[0].picks['sorcerer-cantrips'][3] = 'sacred-flame'; }, /«sacred-flame» — нет в списке sorcerer/);
broken('заклинание выше доступного круга', 'B', (h) => { h.build.lv[1].picks['sorcerer-spells'] = ['scorching-ray']; }, /круг 2, а сейчас доступны круги 1–1/);
broken('заговор вместо заклинания', 'A', (h) => { h.build.lv[1].picks['sorcerer-spells'] = ['light']; }, /круг 0, а сейчас доступны круги 1–1/);
broken('выбрано больше, чем положено', 'A', (h) => { h.build.lv[1].picks['sorcerer-spells'] = ['magic-missile', 'mage-armor']; }, /нужно выбрать 1, а выбрано 2/);
broken('одно и то же дважды', 'B', (h) => { h.build.lv[1].picks['sorcerer-spells'] = ['shield']; }, /«shield» уже выбрано/);
broken('лишний ответ на уровне', 'C', (h) => { h.build.lv[1].picks = { maneuvers: ['parry'] }; }, /lv\[1\]\.picks\.maneuvers: лишний ответ/);
broken('приёмов не три', 'C', (h) => { h.build.lv[2].picks.maneuvers.pop(); }, /нужно выбрать 3, а выбрано 2/);
broken('инструмент не ремесленника', 'C', (h) => { h.build.lv[2].picks['student-of-war'] = 'dice-set'; }, /«dice-set» — не из списка/);
broken('увеличение не на +2', 'D', (h) => { h.build.lv[3].picks.asi = { ab: { wis: 3 } }; }, /\+2 к одной или \+1 к двум/);
broken('характеристика выше 20', 'C', (h) => { h.build.base.str = 15; h.build.lv[3].picks.asi = { ab: { str: 2 } }; h.build.lv.push({ cls: 'fighter', hp: 'avg', picks: { asi: { ab: { str: 2 } } } }); }, /Сила стала бы 21|стала бы 21/);
broken('черта без разрешения мастера', 'B', (h) => { h.house.opt.feats = false; }, /черты вместо увеличения характеристик выключены/);
broken('черта без требования', 'C', (h) => { h.house = { opt: { feats: true } }; h.build.lv[3].picks.asi = { feat: 'war-caster' }; }, /не выполнено требование/);
broken('черта второй раз', 'B', (h) => { h.build.lv[3].picks.asi = { feat: 'war-caster' }; }, /уже взята/);
broken('получерта без характеристики', 'B', (h) => { h.build.lv[7].picks.asi = { feat: 'observant' }; }, /\+1 к 1 из int, wis/);
broken('черта с выбором без ответа', 'B', (h) => { h.build.lv[7].picks.asi = { feat: 'elemental-adept' }; }, /не выбрано «elemental-adept-type»/);
broken('мультикласс без разрешения', 'A', (h) => { h.build.lv.push({ cls: 'fighter', hp: 'avg', picks: { 'fighter-skills': ['athletics'] } }); }, /мультикласс выключен/);
broken('мультикласс без характеристик', 'C', (h) => { h.house = { opt: { multi: true } }; h.build.lv.push({ cls: 'sorcerer', hp: 'avg', sub: 'wild-magic', picks: { 'sorcerer-cantrips': ['light', 'mage-hand', 'fire-bolt', 'prestidigitation'], 'sorcerer-spells': ['shield', 'magic-missile'] } }); }, /не хватает характеристик для «sorcerer»/);
broken('книга выключена', 'C', (h) => { h.books = ['xge']; }, /из книги «phb», а она выключена/);
broken('необязательное правило не включено', 'B', (h) => { h.house.opt.tce = false; h.build.lv[2].picks.metamagic = ['quickened', 'seeking']; }, /«seeking» — необязательное правило «tce»/);

// вложенный выбор: Превосходящая техника даёт приём из той же группы
test('вложенный выбор варианта: Превосходящая техника просит свой приём', () => {
  const h = paperHeroes().C;
  h.books = ['phb', 'tce'];
  h.house = { opt: { tce: true } };
  h.build.lv[0].picks['fighter-style'] = 'superior-technique';
  assert.ok(checkHero(h, rules).some((e) => /не выбрано «superior-technique-maneuver»/.test(e)));
  h.build.lv[0].picks['superior-technique-maneuver'] = 'parry';
  assert.deepEqual(checkHero(h, rules), []);
});

// замены
broken('замена того, чего нет', 'B', (h) => { h.build.lv[4].swap[0].out = 'fire-bolt'; }, /«fire-bolt» не выбрано раньше/);
broken('замена на заклинание выше круга', 'B', (h) => { h.build.lv[4].swap[0].in = 'wall-of-fire'; }, /круг 4, а сейчас доступны круги 1–3/);
broken('две замены за уровень', 'B', (h) => { h.build.lv[4].swap.push({ c: 'sorcerer-spells', out: 'shield', in: 'mage-armor' }); }, /за уровень меняют только одно/);
broken('замена метамагии без Котла Таши', 'B', (h) => { h.house.opt.tce = false; h.build.lv[3].swap = [{ c: 'metamagic', out: 'twinned', in: 'careful' }]; }, /«metamagic» на этом уровне менять нельзя/);
test('замена метамагии на уровне с увеличением, если Котёл Таши включён', () => {
  const h = paperHeroes().B;
  h.build.lv[3].swap = [{ c: 'metamagic', out: 'twinned', in: 'careful' }];
  assert.deepEqual(checkHero(h, rules), []);
});
test('приём меняют только когда учат новые', () => {
  const h = paperHeroes().C;
  h.build.lv[4].swap = [{ c: 'maneuvers', out: 'riposte', in: 'parry' }];
  assert.ok(checkHero(h, rules).some((e) => /«maneuvers» на этом уровне менять нельзя/.test(e)));
  h.build.lv[4].swap = [];
  h.build.lv[2].swap = [{ c: 'maneuvers', out: 'riposte', in: 'parry' }];
  assert.deepEqual(checkHero(h, rules), []);
});

// чародей из всех книг: любое происхождение на 1 уровне
/** Герой A с другим происхождением чародея. @param {string} sub */
function sorcA(sub) {
  const h = paperHeroes().A;
  h.build.lv[0].sub = sub;
  delete h.state.res['tides-of-chaos'];
  if (sub === 'divine-soul') h.build.lv[0].picks['divine-affinity'] = 'law';
  return h;
}
for (const sub of ['wild-magic', 'draconic-bloodline', 'divine-soul', 'shadow-magic', 'storm-sorcery', 'aberrant-mind', 'clockwork-soul', 'lunar-sorcery']) {
  test(`чародей 2 уровня с происхождением «${sub}» проходит проверку`, () => {
    const h = sorcA(sub);
    if (sub === 'wild-magic') h.state.res['tides-of-chaos'] = 1;
    if (sub === 'draconic-bloodline') h.build.lv[0].picks['draconic-ancestor'] = 'red';
    assert.deepEqual(checkHero(h, rules), []);
  });
}

test('Божественная душа: заклинания жреца выбирают как заклинания чародея', () => {
  const h = sorcA('divine-soul');
  h.build.lv[0].picks['sorcerer-spells'] = ['cure-wounds', 'shield'];
  assert.deepEqual(checkHero(h, rules), []);
  delete h.build.lv[0].picks['divine-affinity'];
  assert.ok(checkHero(h, rules).some((e) => /не выбрано «divine-affinity»/.test(e)));
  const w = paperHeroes().A;
  w.build.lv[0].picks['sorcerer-spells'] = ['cure-wounds', 'shield'];
  assert.ok(checkHero(w, rules).some((e) => /«cure-wounds» — нет в списке sorcerer/.test(e)), 'без Божественной души жреца брать нельзя');
  const old = sorcA('divine-soul');
  old.books = ['phb'];
  assert.ok(checkHero(old, rules).some((e) => /из книги «xge», а она выключена/.test(e)));
});

test('Аберрантный разум: заклинание подкласса меняют на прорицание или очарование того же круга', () => {
  const h = sorcA('aberrant-mind');
  h.build.lv[1].swap = [{ c: 'psionic-spells', out: 'arms-of-hadar', in: 'charm-person' }];
  assert.deepEqual(checkHero(h, rules), []);
  const w = walkHero(h, rules, new Report());
  assert.equal(w.gswap.get('psionic-spells')?.get('arms-of-hadar'), 'charm-person');
});
/** @param {string} name @param {any[]} swap @param {RegExp} want */
function badSwap(name, swap, want) {
  test(`ловит замену заклинания подкласса: ${name}`, () => {
    const h = sorcA('aberrant-mind');
    h.build.lv[1].swap = swap;
    const errs = checkHero(h, rules);
    assert.ok(errs.some((e) => want.test(e)), `ждал ${want}, а пришло:\n${errs.join('\n')}`);
  });
}
badSwap('не та школа', [{ c: 'psionic-spells', out: 'arms-of-hadar', in: 'magic-missile' }], /не той школы/);
badSwap('не тот круг', [{ c: 'psionic-spells', out: 'arms-of-hadar', in: 'detect-thoughts' }], /2 круга, а менять можно только на 1 круг/);
badSwap('заклинание ещё не дано', [{ c: 'psionic-spells', out: 'calm-emotions', in: 'charm-person' }], /«calm-emotions» умение «psionic-spells» сейчас не даёт/);
badSwap('две за уровень', [{ c: 'psionic-spells', out: 'arms-of-hadar', in: 'charm-person' }, { c: 'psionic-spells', out: 'dissonant-whisper', in: 'detect-thoughts' }], /за уровень меняют только одно/);
badSwap('умение без заменяемых заклинаний', [{ c: 'telepathic-speech', out: 'mind-sliver', in: 'charm-person' }], /заклинания умения «telepathic-speech» не заменяют/);

test('Лунное чародейство: фаза луны — режим, бесплатное заклинание фазы — ресурс', () => {
  const h = sorcA('lunar-sorcery');
  h.state.modes = { 'lunar-phase': 'new' };
  h.state.res['ray-of-sickness'] = 1;
  assert.deepEqual(checkHero(h, rules), []);
  h.state.modes = { 'lunar-phase': 'half' };
  assert.ok(checkHero(h, rules).some((e) => /варианта «half» нет/.test(e)));
});

// состояние и сумка
broken('ресурс, которого у героя нет', 'C', (h) => { h.state.res['sorcery-points'] = 1; }, /ресурса «sorcery-points» у героя нет/);
broken('потрачено больше ячеек, чем есть', 'D', (h) => { h.state.slots.used[3] = 3; }, /потрачено 3, а ячеек 3 круга 2/);
broken('кости хитов не того размера', 'C', (h) => { h.state.hd = { 6: 1 }; }, /костей к6 у героя нет/);
broken('истощение больше 6', 'C', (h) => { h.state.exh = 7; }, /истощение 0–6/);
broken('истощение как состояние', 'C', (h) => { h.state.cond.push({ id: 'exhaustion' }); }, /истощение — state\.exh/);
broken('концентрация без эффекта', 'B', (h) => { h.state.act = []; }, /концентрация есть, а действующего эффекта/);
broken('облик через чужое умение', 'D', (h) => { h.state.form.via = 'action-surge'; }, /нет такого умения или заклинания/);
broken('подготовлено больше, чем бывает с любой вещью', 'D', (h) => { h.state.prep.druid = Array(40).fill('thunderwave'); }, /подготовлено \d+, а больше \d+ не бывает/);
broken('подготовлено чужое заклинание', 'D', (h) => { h.state.prep.druid[0] = 'fireball'; }, /«fireball» нет в списке «druid»/);
broken('подготовлено выше круга', 'D', (h) => { h.state.prep.druid[0] = 'wall-of-fire'; }, /4 круга, а готовить можно 1–3/);
broken('чародей не готовит заклинания', 'A', (h) => { h.state.prep = { sorcerer: ['shield'] }; }, /нет такого готовящего класса/);
broken('два предмета в одной руке', 'C', (h) => { h.bag.items[3].eq = 'main'; }, /место «main» уже занято/);
broken('доспех не на месте доспеха', 'D', (h) => { h.bag.items[2].eq = 'worn'; }, /доспех надевают в armor/);
broken('настройка на вещь без настройки', 'B', (h) => { h.bag.items[11].att = true; }, /настраиваться не нужно/);
broken('вещь лежит в сумке, которой нет', 'A', (h) => { h.bag.items[6].in = 'z9'; }, /сумки «z9» нет/);
broken('своя вещь без имени', 'A', (h) => { delete h.bag.items[7].name; }, /своей вещи нужно имя/);
broken('монеты не те', 'A', (h) => { h.bag.money.dollars = 3; }, /монеты «dollars» нет/);
broken('правка мастера не из словаря', 'A', (h) => { h.over = [{ k: 'luck', v: 1, note: 'подарок' }]; }, /ключа изменения «luck» нет/);
test('правка мастера по словарю проходит', () => {
  const h = paperHeroes().A;
  h.over = [{ k: 'ac', v: 1, note: 'благословение храма' }];
  assert.deepEqual(checkHero(h, rules), []);
});
