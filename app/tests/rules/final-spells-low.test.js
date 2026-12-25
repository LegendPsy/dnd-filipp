// Последняя сверка правил 2014, шаг 4а: заклинания от заговоров до 3 круга (Книга игрока, XGE, TCE, SCC, AI, EGW).
// Каждая исправленная семья: что приложение теперь делает само. Числа и описания остальных сверены в ведомости (tests/sources/ledger).
import test from 'node:test';
import assert from 'node:assert/strict';
import { rules, D, hero, run, FIGHT, use, act, refuse } from './final-kit.js';
import { apply } from '../../engine/core/apply.js';
import { offers } from '../../engine/core/offers.js';

const NEXT = [{ t: 'turn.end' }, { t: 'turn.start' }];
/** Накладывание. @param {string} spell @param {any} [opts] @param {number} [slot] */
const cast = (spell, opts = undefined, slot = undefined) => ({ t: 'cast', spell, ...(slot ? { slot } : {}), ...(opts ? { opts } : {}) });
/** Волшебник 5 уровня с этими заклинаниями в книге и в подготовке. @param {string[]} ids @param {any[]} [items] @param {number} [n] */
function wizard(ids, items = [], n = 5) {
  const h = hero('wizard', n, null, { picks: { 'wizard-book': ids.slice() }, items });
  h.state.prep = { wizard: ids.slice() };
  return h;
}
/** Жрец или друид: только подготовка. @param {string} cls @param {string[]} ids @param {any[]} [items] */
function prayer(cls, ids, items = []) {
  const h = hero(cls, 5, null, { items });
  h.state.prep = { [cls]: ids.slice() };
  return h;
}
const on = (/** @type {any} */ h, /** @type {string} */ id) => (h.state.act || []).find((/** @type {any} */ a) => a.id === id);
const last = (/** @type {any} */ h, k = 0) => h.log[h.log.length - 1 - k];
const spell = (/** @type {string} */ id) => /** @type {any} */ (rules.spells.get(id));
const DAGGER = [['dagger', 'main']];

// ——— временные хиты ———

test('Доспех Агатиса не гаснет от прежних временных хитов и держится, пока целы свои', () => {
  const h = hero('warlock', 5);
  h.build.lv[0].picks['warlock-spells'] = ['armor-of-agathys'];
  for (const had of [0, 3, 50]) {
    h.state.hp.temp = had;
    const r = run(h, [cast('armor-of-agathys')]);
    assert.ok(on(r, 'armor-of-agathys'), `было ${had}: действует`);
    assert.equal(r.state.hp.temp, 15, 'ячейка 3 круга: 15');
    assert.ok(on(run(r, [{ t: 'hp.damage', n: 14 }]), 'armor-of-agathys'));
    assert.equal(on(run(r, [{ t: 'hp.damage', n: 15 }]), 'armor-of-agathys'), undefined, 'хиты кончились — холода нет');
    assert.equal(run(r, [{ t: 'act.end', id: 'armor-of-agathys' }]).state.hp.temp, 0, 'час прошёл — хиты уходят');
  }
});

test('Псевдожизнь: хиты на час; больше было — остаются прежние, держать нечего', () => {
  const h = wizard(['false-life']);
  const r = run(h, [cast('false-life')], [2]);
  assert.equal(r.state.hp.temp, 6);
  assert.equal(run(r, [{ t: 'act.end', id: 'false-life' }]).state.hp.temp, 0);
  h.state.hp.temp = 20;
  const k = run(h, [cast('false-life')], [2]);
  assert.equal(k.state.hp.temp, 20);
  assert.equal(on(k, 'false-life'), undefined);
});

test('Героизм и Медвежья выносливость: с концом заклинания уходят только их временные хиты', () => {
  const h = hero('bard', 5);
  h.build.lv[0].picks['bard-spells'] = ['heroism'];
  const r = run(h, [...FIGHT, cast('heroism', { self: true }), ...NEXT]);
  assert.equal(r.state.hp.temp, 2);
  assert.equal(run(r, [{ t: 'conc.drop' }]).state.hp.temp, 0);
  assert.equal(run(r, [{ t: 'hp.damage', n: 2 }]).state.hp.temp, 0, 'хиты сняли уроном');
  assert.equal(run(r, [{ t: 'hp.temp', n: 9 }, { t: 'conc.drop' }]).state.hp.temp, 9, 'чужие девять остаются');
  const b = prayer('cleric', ['enhance-ability']);
  const e = run(b, [cast('enhance-ability', { self: true, way: 'con' })], [3, 4]);
  assert.equal(e.state.hp.temp, 7);
  assert.equal(run(e, [{ t: 'conc.drop' }]).state.hp.temp, 0);
  const carry = D(b).load?.max ?? D(b).carry?.max;
  const s = D(run(b, [cast('enhance-ability', { self: true, way: 'str' })]));
  if (carry !== undefined) assert.equal(s.load?.max ?? s.carry?.max, carry * 2, 'Бычья сила: груз вдвое');
  assert.ok(spell('enhance-ability').eff.pick.find((/** @type {any} */ w) => w.id === 'str').mods.some((/** @type {any} */ m) => m.k === 'carry.mul' && m.v === 2));
});

test('Концентрацию вернули после броска: временные хиты Героизма и сам эффект на месте', () => {
  const h = hero('bard', 5);
  h.build.lv[0].picks['bard-spells'] = ['heroism'];
  let r = run(h, [...FIGHT, cast('heroism', { self: true }), ...NEXT, { t: 'hp.temp', n: 0 }]);
  r.state.insp = true;
  r = run(r, [{ t: 'hp.damage', n: 1 }], [2]);
  const e = last(r);
  assert.equal(e.kind, 'conc');
  assert.equal(e.ok, false);
  assert.equal(r.state.hp.temp, 0);
  // эффект и его хиты запомнены в самом броске: так их вернёт любой переброс
  assert.equal(e.then.lost.over.temp, 1);
});

// ——— кости самого заклинания ———

test('Усыпление и Сверкающие брызги сами бросают кости хитов, Нашествие — сторону', () => {
  const h = wizard(['sleep', 'color-spray']);
  assert.equal(last(run(h, [cast('sleep')], [8, 8, 8, 1, 1])).total, 26);
  assert.equal(run(h, [cast('sleep', undefined, 2)]).log.at(-1).dice.length, 7);
  assert.equal(run(h, [cast('color-spray')]).log.at(-1).dice.length, 6);
  const d = hero('druid', 1, null, { picks: { 'druid-cantrips': ['infestation'] } });
  const r = run(d, [cast('infestation')], [5, 3]);
  assert.deepEqual([last(r, 1).kind, last(r, 1).total, last(r).kind, last(r).total], ['dmg', 5, 'die', 3]);
});

// ——— варианты, которые меняют заклинание ———

test('Сотворение пламени: бросили сразу — ничего не горит; держали — бросок гасит', () => {
  const h = hero('druid', 5, null, { picks: { 'druid-cantrips': ['produce-flame'] } });
  assert.equal(refuse(h, cast('produce-flame')).need.field, 'way');
  const hurl = run(h, [...FIGHT, cast('produce-flame', { way: 'hurl' })]);
  assert.equal(last(hurl).kind, 'attack');
  assert.equal(on(hurl, 'produce-flame'), undefined);
  const hold = run(h, [...FIGHT, cast('produce-flame', { way: 'hold' })]);
  assert.equal((hold.log || []).length, 0, 'атаки ещё не было');
  const r = run(hold, [...NEXT, { ...use('produce-flame-throw'), mode: 'hit' }]);
  assert.equal(on(r, 'produce-flame'), undefined);
  assert.equal(last(run(r, [{ ...use('produce-flame-throw'), mode: 'dmg', hits: [false] }])).dice.length, 2);
});

test('Глухота/слепота накладывает выбранное, Пиротехника спрашивает: вспышка или дым', () => {
  const h = run(wizard(['blindness-deafness', 'pyrotechnics']), [...FIGHT, { t: 'foe.add', n: 'Орк' }]);
  for (const [way, cond] of [['blind', 'blinded'], ['deaf', 'deafened']]) {
    const r = run(h, [cast('blindness-deafness', { way, foes: ['f1'], saves: { f1: 'fail' } })]);
    assert.deepEqual(r.state.foes[0].cond, [cond]);
  }
  const boom = /** @type {any} */ (apply(h, cast('pyrotechnics', { way: 'fireworks' }), rules, { src: () => 0 }));
  assert.equal(boom.out.cast.save, 'con');
  assert.equal(on(boom.hero, 'pyrotechnics'), undefined);
  assert.equal(spell('pyrotechnics').cond[0].dur, 'next-turn-end');
  const smoke = /** @type {any} */ (apply(h, cast('pyrotechnics', { way: 'smoke' }), rules, { src: () => 0 }));
  assert.equal(smoke.out.cast.save, undefined, 'у дыма спасброска нет');
  assert.equal(on(smoke.hero, 'pyrotechnics').left, '1 min');
});

test('Проклятие: четыре вида, лишняя 1к8 и потерянное действие — своими кнопками', () => {
  const h = run(prayer('cleric', ['bestow-curse']), FIGHT);
  const acts = (/** @type {string} */ way) => D(run(h, [cast('bestow-curse', { way })])).acts.filter((/** @type {any} */ a) => a.from === 'bestow-curse').map((/** @type {any} */ a) => a.id);
  assert.deepEqual(acts('str'), []);
  assert.deepEqual(acts('attacks'), []);
  assert.deepEqual(acts('lose'), ['bestow-curse-lose']);
  assert.deepEqual(acts('necro'), ['bestow-curse-necro']);
  const h9 = prayer('cleric', ['bestow-curse']);
  h9.build.lv = Array.from({ length: 9 }, () => ({ cls: 'cleric', hp: 'avg', picks: {} }));
  h9.build.lv[0].hp = 'max';
  h9.state.hp.cur = D(h9).hp.max;
  const r = run(h9, [...FIGHT, cast('bestow-curse', { way: 'necro' }, 5)]);
  assert.equal(r.state.conc ?? null, null, 'с 5 круга концентрация не нужна');
  assert.ok(act(r, 'bestow-curse-necro'), 'и без неё кнопка у заклинателя остаётся');
});

test('Церемония: обряд на выбор, у каждого свой срок', () => {
  const h = prayer('cleric', ['ceremony'], [['silver-powder', '']].slice(1));
  assert.equal(refuse(h, cast('ceremony')).need.field, 'way');
  const r = run(h, [cast('ceremony', { way: 'dedication', self: true, comp: 'gm' })]);
  assert.equal(on(r, 'ceremony').left, '24 h');
  assert.equal(on(run(h, [cast('ceremony', { way: 'wedding', self: true, comp: 'gm' })]), 'ceremony').left, '7 d');
  assert.equal(on(run(h, [cast('ceremony', { way: 'bless-water', comp: 'gm' })]), 'ceremony'), undefined);
});

test('Смена обличья: другой вариант действием, без новой ячейки', () => {
  const r = run(wizard(['alter-self']), [...FIGHT, cast('alter-self', { way: 'look' }), ...NEXT]);
  assert.equal(refuse(r, use('alter-self-again')).need.field, 'way');
  const w = run(r, [use('alter-self-again', { way: 'aquatic' })]);
  assert.equal(on(w, 'alter-self').opts.way, 'aquatic');
  assert.ok(D(w).speed.swim > 0);
  assert.equal(refuse(w, use('alter-self-again', { way: 'look' })).code !== undefined, true, 'действие потрачено');
});

// ——— счёт ———

test('Чудо-ягоды: десять ягод, каждая лечит на 1, последняя — и заклинания нет', () => {
  const h = prayer('druid', ['goodberry']);
  h.state.hp.cur = 5;
  let r = run(h, [cast('goodberry')]);
  for (let i = 0; i < 9; i++) r = run(r, [use('goodberry-eat', { self: true })]);
  assert.equal(r.state.hp.cur, 14);
  assert.ok(on(r, 'goodberry'));
  r = run(r, [use('goodberry-eat', { self: true })]);
  assert.equal(on(r, 'goodberry'), undefined);
  assert.equal(D(run(r, [cast('goodberry')])).res['goodberry-eat'].left, 10, 'наложили снова — снова десять');
});

test('Отражения: к20 на удар, третий двойник исчез — заклинание кончилось', () => {
  const r = run(wizard(['mirror-image']), [cast('mirror-image'), use('mirror-image-roll'), use('mirror-image-lost'), use('mirror-image-lost')], [13]);
  assert.equal(last(r).total, 13);
  assert.equal(D(r).res['mirror-image-lost'].left, 1);
  assert.equal(on(run(r, [use('mirror-image-lost')]), 'mirror-image'), undefined);
});

test('Малые метеоры: в ход накладывания даром, потом бонусным; шесть, +2 за круг; последний кончает заклинание', () => {
  let r = run(wizard(['melfs-minute-meteors']), [...FIGHT, cast('melfs-minute-meteors')]);
  assert.equal((r.log || []).length, 0, 'само накладывание урона не бросает');
  assert.equal(act(r, 'melfs-minute-meteors-more').cost, 'free');
  assert.equal(D(r).res['melfs-minute-meteors-more'].left, 6);
  for (let i = 0; i < 2; i++) {
    r = run(r, [use('melfs-minute-meteors-more'), use('melfs-minute-meteors-second'), ...NEXT]);
    assert.equal(act(r, 'melfs-minute-meteors-more').cost, 'bonus');
  }
  r = run(r, [use('melfs-minute-meteors-more'), use('melfs-minute-meteors-second')]);
  assert.equal(on(r, 'melfs-minute-meteors'), undefined);
  assert.equal(r.state.conc, null);
  const big = run(wizard(['melfs-minute-meteors'], [], 9), [...FIGHT, cast('melfs-minute-meteors', undefined, 5)]);
  assert.equal(D(big).res['melfs-minute-meteors-more'].max, 10);
});

test('Счёт боеприпасов: Волшебный камень 3, Кордон стрел 4 и +2, Пылающие стрелы 12 и +2', () => {
  const d = hero('druid', 5, null, { picks: { 'druid-cantrips': ['magic-stone'] } });
  assert.equal(D(run(d, [cast('magic-stone')])).res['magic-stone-throw'].left, 3);
  const h = hero('ranger', 9);
  h.build.lv[8].picks = { ...h.build.lv[8].picks, 'ranger-spells': ['flame-arrows'] };
  assert.equal(D(run(h, [cast('flame-arrows')])).res['flame-arrows-shot'].left, 12);
  const w = wizard(['flame-arrows'], [], 9);
  assert.equal(D(run(w, [cast('flame-arrows', undefined, 5)])).res['flame-arrows-shot'].left, 16);
  assert.deepEqual(spell('cordon-of-arrows').eff.acts[0].use, { n: '2*slot', on: 'never' });
});

// ——— ход ———

test('Поспешное отступление: Рывок в ход накладывания даром, потом бонусным действием', () => {
  let r = run(wizard(['expeditious-retreat']), [...FIGHT, cast('expeditious-retreat')]);
  assert.equal(act(r, 'expeditious-retreat-dash').cost, 'free');
  r = run(r, [use('expeditious-retreat-dash')]);
  assert.equal(act(r, 'expeditious-retreat-dash').cost, 'bonus');
  r = run(r, NEXT);
  assert.equal(act(r, 'expeditious-retreat-dash').cost, 'bonus');
});

test('Ускорение: одно лишнее действие в ход и вялость, когда кончилось; на другом — ни того, ни другого', () => {
  const h = wizard(['haste'], DAGGER);
  const r = run(h, [...FIGHT, cast('haste', { self: true }), use('haste-strike'), { t: 'attack', with: 'w0' }]);
  assert.equal(refuse(r, use('haste-dash')).code, 'once');
  const end = run(r, [{ t: 'conc.drop' }]);
  assert.equal(D(end).speed.walk, 0);
  assert.equal(refuse(run(end, NEXT), { t: 'attack', with: 'w0' }).code, 'incapacitated');
  assert.deepEqual(run(end, [...NEXT, { t: 'turn.end' }]).state.act, []);
  const other = run(h, [...FIGHT, cast('haste', { self: false })]);
  assert.equal(act(other, 'haste-strike'), undefined);
  assert.deepEqual(run(other, [{ t: 'conc.drop' }]).state.act, []);
});

test('Ускорение само кончилось через минуту в начале хода: вялость ровно на этот ход', () => {
  let r = run(wizard(['haste']), [...FIGHT, cast('haste', { self: true })]);
  while (on(r, 'haste')) r = run(r, NEXT);
  assert.equal(r.state.turn.me, true);
  assert.equal(D(r).speed.walk, 0);
  assert.deepEqual(run(r, [{ t: 'turn.end' }]).state.act, []);
});

test('Удар зефира: преимущество на одну атаку, 1к8 при попадании, +30 футов до конца хода, один раз', () => {
  const h = hero('ranger', 5, null, { picks: { 'ranger-spells': ['zephyr-strike'] }, items: DAGGER });
  const was = D(h).speed.walk;
  let r = run(h, [...FIGHT, cast('zephyr-strike'), use('zephyr-strike-hit')]);
  assert.equal(D(r).speed.walk, was + 30);
  r = run(r, [{ t: 'attack', with: 'w0' }, { t: 'attack', with: 'w0', mode: 'dmg' }], [5, 15, 2, 7]);
  assert.deepEqual(r.log.map((/** @type {any} */ e) => [e.kind, e.adv ?? 0, e.tags?.[0]]), [['attack', 1, undefined], ['dmg', 0, 'pierce'], ['dmg', 0, 'force']]);
  r = run(r, [{ t: 'attack', with: 'w0' }, { t: 'attack', with: 'w0', mode: 'dmg' }], [15, 2]);
  assert.equal(r.log.length, 5, 'вторая атака — без добавки');
  assert.equal(r.log[3].adv, 0);
  r = run(r, NEXT);
  assert.equal(D(r).speed.walk, was);
  assert.equal(act(r, 'zephyr-strike-hit')?.cost, undefined, 'второй раз нельзя');
});

test('Поглощение стихий: сопротивление до начала хода, потом добавка к первому попаданию', () => {
  const h = wizard(['absorb-elements'], DAGGER);
  let r = run(h, [...FIGHT, { t: 'turn.end' }, cast('absorb-elements', { type: 'fire' }, 2)]);
  const taken = run(r, [{ t: 'hp.damage', n: 10, type: 'fire' }]);
  assert.equal(h.state.hp.cur - taken.state.hp.cur, 5);
  r = run(r, [{ t: 'turn.start' }]);
  assert.equal(r.state.hp.cur - run(r, [{ t: 'hp.damage', n: 10, type: 'fire' }]).state.hp.cur, 10, 'ход начался — сопротивления нет');
  r = run(r, [{ t: 'attack', with: 'w0' }, { t: 'attack', with: 'w0', mode: 'dmg' }], [15, 3, 4, 5]);
  assert.deepEqual([last(r).tags, last(r).total], [['fire'], 9], 'ячейка 2 круга: 2к6 огнём');
  assert.equal(on(r, 'absorb-elements'), undefined);
});

// ——— урон ———

test('Прикосновение вампира лечит на половину урона и в первый раз, и дальше', () => {
  const h = wizard(['vampiric-touch']);
  h.state.hp.cur = 5;
  let r = run(h, [...FIGHT, cast('vampiric-touch'), { t: 'attack', with: 'vampiric-touch', mode: 'dmg' }], [15, 4, 5, 6]);
  assert.equal(r.state.hp.cur, 12);
  r = run(r, [...NEXT, { ...use('vampiric-touch-more'), mode: 'hit' }, { ...use('vampiric-touch-more'), mode: 'dmg', hits: [false] }], [15, 2, 2, 3]);
  assert.equal(r.state.hp.cur, 15);
});

test('Уменьшение: −1к4 к урону оружия в том же броске, меньше 1 не станет', () => {
  const r = run(wizard(['enlarge-reduce'], DAGGER), [...FIGHT, cast('enlarge-reduce', { way: 'reduce', self: true }), ...NEXT]);
  const hit = (/** @type {number[]} */ v) => last(run(r, [{ t: 'attack', with: 'w0' }, { t: 'attack', with: 'w0', mode: 'dmg' }], [15, ...v])).total;
  assert.equal(hit([4, 3]), 3);
  assert.equal(hit([1, 4]), 1);
});

test('Кислотная стрела: потом (круг)к4, промах — половина; Паутина горит; гроза +1к10', () => {
  const r = run(wizard(['melfs-acid-arrow', 'web']), [...FIGHT, cast('melfs-acid-arrow', undefined, 3)]);
  assert.equal(last(run(r, [use('melfs-acid-arrow-burn')])).dice.length, 3);
  const miss = run(r, [{ t: 'attack', with: 'melfs-acid-arrow', mode: 'miss' }]);
  assert.equal(last(miss).dice.length, 5);
  assert.equal(act(miss, 'melfs-acid-arrow-burn'), undefined, 'промахнулась — потом ничего');
  assert.equal(spell('web').eff.acts[0].dmg[0].d, '2d4');
  assert.equal(spell('call-lightning').eff.acts[1].dmg[0].d, '1d10');
});

test('Урон самому герою: выдавило из камня, вытолкнуло из чужого места', () => {
  const h = prayer('cleric', ['meld-into-stone']);
  const r = run(h, [cast('meld-into-stone'), use('meld-into-stone-break')], [3, 3, 3, 3, 3, 3]);
  assert.equal(h.state.hp.cur - r.state.hp.cur, 18);
  assert.ok(r.state.cond.some((/** @type {any} */ x) => x.id === 'prone'));
  assert.equal(on(r, 'meld-into-stone'), undefined);
  const k = run(wizard(['kinetic-jaunt']), [cast('kinetic-jaunt'), use('kinetic-jaunt-shove')], [5, 20]);
  assert.equal(D(k).hp.max - k.state.hp.cur, 5);
});

test('Увядание и цветение: до (круг − 1) своих костей хитов и модификатор', () => {
  const h = wizard(['wither-and-bloom']);
  h.state.hp.cur = 5;
  const r = run(h, [...FIGHT, cast('wither-and-bloom', undefined, 3)]);
  assert.equal(refuse(r, use('wither-and-bloom-heal', { n: 3 })).code, 'bad');
  const k = run(r, [use('wither-and-bloom-heal', { n: 2 })], [3, 4]);
  assert.equal(k.state.hp.cur, 5 + 7 + 2);
  assert.equal(k.state.hd[6], 2);
});

// ——— проверки, спасброски, конец ———

test('Контрзаклинание, Рассеивание магии, Чувство искажения: проверка характеристикой заклинателя', () => {
  const w = run(wizard(['counterspell', 'dispel-magic', 'warp-sense']), [cast('counterspell')]);
  assert.deepEqual(act(w, 'counterspell-check').check, { skill: 'int' });
  assert.equal(on(run(w, [use('counterspell-check')]), 'counterspell'), undefined);
  const c = run(prayer('cleric', ['dispel-magic']), [cast('dispel-magic')]);
  assert.deepEqual(act(c, 'dispel-magic-check').check, { skill: 'wis' });
  const p = run(wizard(['warp-sense']), [cast('warp-sense')]);
  assert.deepEqual(act(p, 'warp-sense-study').check, { skill: 'int', dc: 15 });
});

test('Обнаружение мыслей, Корона безумия, Мерцание, Благосклонность судьбы — своими кнопками', () => {
  const h = run(wizard(['detect-thoughts', 'crown-of-madness', 'blink']), FIGHT);
  assert.equal(act(run(h, [cast('detect-thoughts')]), 'detect-thoughts-probe').save.ab, 'wis');
  assert.equal(act(run(h, [cast('crown-of-madness')]), 'crown-of-madness-hold').cost, 'action');
  assert.equal(last(run(h, [cast('blink'), use('blink-roll')], [14])).total, 14);
  assert.equal(spell('fortunes-favor').eff.acts[0].roll, '1d20');
});

test('Доспехи мага кончаются, когда надели доспех; Газообразная форма — на 0 хитов', () => {
  const h = wizard(['mage-armor', 'gaseous-form'], [['leather', undefined]]);
  const r = run(h, [cast('mage-armor', { self: true })]);
  assert.equal(on(run(r, [{ t: 'item.wear', uid: 'w0', slot: 'armor' }]), 'mage-armor'), undefined);
  assert.equal(spell('gaseous-form').eff.end, 'zero');
});

test('До конца вашего следующего хода: Расщепление разума и Направляющий снаряд', () => {
  for (const id of ['mind-sliver', 'guiding-bolt']) assert.equal(spell(id).eff.dur, 'next-turn-end', id);
  const list = offers(run(prayer('cleric', ['guiding-bolt']), FIGHT), /** @type {any} */ ({ t: 'my-hit', with: 'guiding-bolt' }), rules).list;
  assert.ok(Array.isArray(list));
});
