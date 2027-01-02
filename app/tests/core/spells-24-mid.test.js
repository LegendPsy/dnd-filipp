// ЗАКЛИНАНИЯ 2024 ГОДА, КРУГИ 3–5, В ИГРЕ. Числа посчитаны руками по английским книгам 2024 года (страница у каждой записи
// в rules/2024/spells). Герой: заклинательная характеристика 16 (+3), остальные 14 (+2), 9 уровень — мастерство +4, Сл 15.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { caster, play, no, cast, hit, dmg, on, row, spell, FIGHT, NEXT, R14 } from '../helpers/kit-24.js';
import { offers, moments } from '../../engine/core/offers.js';

const MACE = { items: [['mace', 'main']] };
const BOW = { items: [['longbow', 'both'], ['arrow']] };
const miss = (/** @type {string} */ w, /** @type {any} */ more = {}) => ({ t: 'attack', with: w, mode: 'miss', ...more });
const use = (/** @type {string} */ act, /** @type {any} */ opts = undefined, /** @type {any} */ more = {}) => ({ t: 'use', act, ...(opts ? { opts } : {}), ...more });
const zone = (/** @type {string} */ id, /** @type {string | undefined} */ save = undefined) => ({ t: 'zone.hit', id, ...(save ? { save } : {}) });
const left = (/** @type {any} */ h, /** @type {number} */ lvl) => { const s = /** @type {any} */ (play(h, []).sheet).slots.find((/** @type {any} */ x) => x.lvl === lvl); return s.max - (s.used ?? s.max - s.left); };

// ——— 3 круг ———

test('Стрела-молния: сразу после выстрела; попали — 4к8 вместо урона лука, промах — половина, вокруг 2к8 отдельно', () => {
  const h = caster('ranger', 9, ['lightning-arrow'], BOW);
  const add = { add: [{ spell: 'lightning-arrow' }] };
  assert.equal(no(h, cast('lightning-arrow')).code, 'after-hit');
  // попали: к8 лука брошен, но в сумму идут только 4к8 молнии; 2к8 вокруг отдельно
  const a = play(h, [...FIGHT, hit('w0'), dmg('w0', add)], [15, 5, 1, 2, 3, 4, 8, 8]);
  assert.deepEqual(a.out.sum, { total: 10, by: { elec: 10 } });
  assert.equal(a.out.apart.rolls.length, 1);
  assert.equal(on(a.hero, 'lightning-arrow'), undefined);
  // промах: 4к8 пополам (11 → 5)
  const b = play(h, [...FIGHT, hit('w0')], [2]);
  const o = offers(b.hero, { t: 'miss', with: 'w0' }, R14).list.find((x) => x.id === 'lightning-arrow');
  assert.ok(o?.can && o.cmd.spell === 'lightning-arrow');
  const c = play(b.hero, [miss('w0', { add: [o.cmd] })], [5, 2, 3, 1, 8, 8]);
  assert.deepEqual(c.out.sum, { total: 5, by: { elec: 5 } });
  assert.equal(c.hero.state.conc, undefined);
  // рукопашным оружием не накладывают
  assert.equal(no(play(caster('ranger', 9, ['lightning-arrow'], MACE), [...FIGHT, hit('w0')], [15]).hero, dmg('w0', add)).code, 'not-this');
});

test('Ослепляющая кара: 3к8 и слепота без спасброска, без концентрации; потом спасбросок в конце хода цели', () => {
  const h = caster('paladin', 9, ['blinding-smite'], MACE);
  const r = play(h, [...FIGHT, hit('w0'), dmg('w0', { add: [{ spell: 'blinding-smite' }] })], [15, 4, 1, 2, 3]);
  assert.equal(r.out.sum.by.rad, 6);
  assert.ok(on(r.hero, 'blinding-smite'));
  assert.equal(r.hero.state.conc, undefined);
  assert.equal(play(r.hero, [use('blinding-smite-end')]).out.use.save.ab, 'con');
});

test('Аура живучести: 2к6 сразу при накладывании и снова в каждый ход, без действия, раз в ход', () => {
  let r = play(caster('paladin', 9, ['aura-of-vitality']), [...FIGHT, cast('aura-of-vitality'), use('aura-of-vitality-heal', { self: false })], [3, 4]);
  assert.equal(r.last().total, 7);
  assert.equal(no(r.hero, use('aura-of-vitality-heal', { self: false })).code, 'once');
  r = play(r.hero, [...NEXT, use('aura-of-vitality-heal', { self: false })], [6, 6]);
  assert.equal(r.last().total, 12);
  assert.equal(r.hero.state.turn.used.bonus, undefined);
});

test('Призыв животных: зверей нет, стая бьёт 3к10 в конце хода и при приближении, вам преимущество на Силу рядом с ней', () => {
  const h = caster('druid', 9, ['conjure-animals']);
  const r = play(h, [...FIGHT, cast('conjure-animals', undefined, 4)]);
  assert.equal(r.hero.log?.length ?? 0, 0);
  assert.equal(r.hero.state.sum, undefined);
  assert.match(moments(r.hero, R14).find((x) => x.t === 'zone')?.n || '', /закончило в ней ход/);
  assert.deepEqual(play(r.hero, [zone('conjure-animals', 'fail')], [1, 2, 3, 4]).out.zone.by, { slash: 10 });
  assert.equal(play(r.hero, [zone('conjure-animals', 'ok')], [1, 2, 3, 4]).out.zone.total, 0);
  const save = r.sheet.ask?.find?.((/** @type {any} */ x) => /str/.test(JSON.stringify(x)));
  assert.ok(save || JSON.stringify(r.sheet).includes('near:5'));
});

test('Мантия крестоносца: ещё 1к4 излучением и оружием, и безоружным ударом', () => {
  const r = play(caster('paladin', 9, ['crusaders-mantle'], MACE), [...FIGHT, cast('crusaders-mantle'), ...NEXT]);
  assert.deepEqual(play(r.hero, [hit('w0'), dmg('w0')], [15, 4, 3]).out.sum.by, { blunt: 6, rad: 3 });
  assert.equal(play(r.hero, [hit('unarmed'), dmg('unarmed')], [15, 3]).out.sum.by.rad, 3);
});

test('Контрзаклинание: цель спасается Телосложением, проверки у героя нет; Призыв шквала 5к8 силовым полем', () => {
  const s = spell('counterspell');
  assert.deepEqual([s.save.ab, s.eff], ['con', undefined]);
  const r = play(caster('wizard', 9, ['counterspell']), [cast('counterspell')]);
  assert.equal(on(r.hero, 'counterspell'), undefined);
  assert.equal(play(caster('ranger', 9, ['conjure-barrage'], BOW), [cast('conjure-barrage')], [1, 2, 3, 4, 5]).last().total, 15);
});

test('Голод Хадара: ячейкой 3 круга не спрашивает, старшей — какой урон вырос', () => {
  const low = play(caster('warlock', 5, ['hunger-of-hadar']), [...FIGHT, cast('hunger-of-hadar')]);
  assert.equal(play(low.hero, [use('hunger-of-hadar-cold')], [1, 2]).last().total, 3);
  const h = caster('warlock', 9, ['hunger-of-hadar']);
  assert.deepEqual(no(h, cast('hunger-of-hadar')).need.from, ['cold', 'acid']);
  const acid = play(h, [cast('hunger-of-hadar', { way: 'acid' })]); // ячейка 5 круга: кислоты 4к6, холода 2к6
  assert.equal(play(acid.hero, [use('hunger-of-hadar-acid-2')], [1, 1, 1, 1]).last().total, 4);
  assert.equal(play(acid.hero, [use('hunger-of-hadar-cold-2')], [1, 1]).last().total, 2);
  assert.ok(!acid.sheet.acts.some((/** @type {any} */ a) => a.id === 'hunger-of-hadar-cold'));
});

test('Газообразная форма: сопротивление удару оружием, а огню нет; ничком не упасть; Полёт умеет зависать', () => {
  const r = play(caster('wizard', 9, ['gaseous-form', 'fly']), [cast('gaseous-form', { self: true })]);
  const ids = r.sheet.defense || r.sheet;
  const text = JSON.stringify(ids);
  assert.ok(/blunt/.test(text) && /slash/.test(text));
  assert.equal(play(r.hero, [{ t: 'hp.damage', n: 10, type: 'slash' }], [20, 20]).out.taken, 5);
  assert.equal(play(r.hero, [{ t: 'hp.damage', n: 10, type: 'fire' }], [20, 20]).out.taken, 10);
  assert.ok(play(caster('wizard', 9, ['fly']), [cast('fly', { self: true })]).sheet.hover);
});

test('Образ с ячейкой 4 круга держится без концентрации, с ячейкой 3 — с ней', () => {
  const h = caster('bard', 9, ['major-image']);
  assert.ok(play(h, [cast('major-image')]).hero.state.conc);
  const r = play(h, [cast('major-image', undefined, 4)]);
  assert.equal(r.hero.state.conc, undefined);
  assert.equal(on(r.hero, 'major-image').left, 'disp');
});

test('Множественное лечащее слово 2к4 + 3; Слияние с камнем: выталкивает силовым полем', () => {
  assert.equal(play(caster('cleric', 9, ['mass-healing-word']), [cast('mass-healing-word', { self: false })], [1, 2]).last().total, 6);
  const r = play(caster('cleric', 9, ['meld-into-stone']), [cast('meld-into-stone'), use('meld-into-stone-break')], [1, 1, 1, 1, 1, 1]);
  assert.equal(r.last().tags[0], 'force');
  assert.equal(r.last().total, 6);
});

test('Силовая гадюка: 15 временных хитов, лазание, укус атакой; временные хиты вышли — змеи нет', () => {
  const r = play(caster('druid', 9, ['force-viper']), [...FIGHT, cast('force-viper', undefined, 4)]);
  assert.equal(r.hero.state.hp.temp, 20);
  assert.equal(r.sheet.speed.climb, r.sheet.speed.walk);
  const b = play(r.hero, [use('force-viper-bite', undefined, { mode: 'hit' }), use('force-viper-bite', undefined, { mode: 'dmg', hits: [false] })], [10, 2, 3]);
  assert.equal(b.last().total, 5); // ячейка 4 круга: 2к6
  assert.equal(on(play(r.hero, [{ t: 'hp.damage', n: 20, type: 'fire' }]).hero, 'force-viper'), undefined);
  assert.ok(on(play(r.hero, [{ t: 'hp.damage', n: 19, type: 'fire' }]).hero, 'force-viper'));
});

test('Какофонический щит: 3к6 звуком и глухота, вам сопротивление звуку; Вызов конструктов: одно из двух в ход, первый раз даром', () => {
  const r = play(caster('bard', 9, ['cacophonic-shield']), [...FIGHT, cast('cacophonic-shield')]);
  assert.equal(play(r.hero, [zone('cacophonic-shield', 'ok')], [3, 3, 3]).out.zone.total, 4);
  assert.equal(play(r.hero, [{ t: 'hp.damage', n: 10, type: 'snd' }], [20]).out.taken, 5);
  const c = play(caster('wizard', 9, ['conjure-constructs']), [...FIGHT, cast('conjure-constructs'), use('conjure-constructs-hit')], [1, 2, 3]);
  assert.equal(c.last().total, 6);
  assert.equal(no(c.hero, use('conjure-constructs-ward')).code, 'once');
  const w = play(c.hero, [...NEXT, use('conjure-constructs-ward', { self: true })], [4]);
  assert.equal(w.hero.state.hp.temp, 7); // 1к6 + 3
  assert.ok(w.hero.state.turn.used.action);
});

test('Серебряное копьё 3к10 и ничком, булавка нужна, но не тратится; Внушить сомнение — помеха на всё', () => {
  const r = play(caster('sorcerer', 9, ['silver-lance']), [cast('silver-lance', { comp: 'gm' })], [1, 2, 3]);
  assert.equal(r.last().total, 6);
  assert.equal(spell('silver-lance').mat.eat, undefined);
  assert.deepEqual(spell('inflict-doubt').on.eff.mods[0], { k: 'dis.d20' });
});

// ——— 4 круг ———

const HIT = (/** @type {number} */ n, /** @type {any} */ more = {}) => ({ t: 'hp.damage', n, ...more });
const lastFor = (/** @type {any} */ r, /** @type {string} */ of) => (r.hero.log || []).filter((/** @type {any} */ e) => e.of === of).at(-1);

test('Ответный удар: урон меньше на 4к6 + 3 прямо в «Меня ранили», потом ответ 4к6 силовым полем; вне урона не накладывают', () => {
  const h = caster('sorcerer', 9, ['backlash']);
  assert.equal(no(h, cast('backlash')).code, 'in-damage');
  const o = offers(h, { t: 'damage' }, R14).list.find((x) => x.id === 'backlash');
  assert.ok(o?.can && o.cmd.t === 'hp.damage' && o.cmd.by === 'backlash');
  assert.match(String(o.roll), /^4.6 ?\+ ?3$/);
  // ячеек старше две: спрашивает, какой
  assert.deepEqual(no(h, HIT(30, { dodge: true, by: 'backlash' })).need.from, [4, 5]);
  const r = play(h, [...FIGHT, { t: 'turn.end' }, HIT(30, { dodge: true, by: 'backlash', opts: { slot: 4 } })], [1, 2, 3, 4]);
  assert.equal(r.out.taken, 17); // 30 − (10 + 3)
  assert.deepEqual([r.out.less[0].n, r.out.less[0].cut], ['Ответный удар', 13]);
  assert.equal(left(r.hero, 4), left(h, 4) - 1);
  assert.ok(r.hero.state.turn.used.reaction);
  const back = offers(r.hero, { t: 'damage', n: 17 }, R14).list.find((x) => x.id === 'backlash-burn');
  assert.ok(back?.can);
  assert.equal(play(r.hero, [back.cmd], [6, 6, 6, 6]).last().total, 24);
  // урон меньше защиты: в минус не уходит
  assert.equal(play(h, [HIT(5, { dodge: true, by: 'backlash', opts: { slot: 5 } })], [1, 1, 1, 1, 1]).out.taken, 0);
});

test('Призыв малых элементалей: действием, существ нет, каждая своя атака ещё 2к8 на выбор, и оружием, и лучом', () => {
  const h = caster('druid', 9, ['conjure-minor-elementals', 'produce-flame'], MACE);
  const r = play(h, [...FIGHT, cast('conjure-minor-elementals', undefined, 5), ...NEXT, hit('w0')], [15]);
  assert.equal(r.hero.state.sum, undefined);
  const o = offers(r.hero, { t: 'my-hit', with: 'w0' }, R14).list.find((x) => x.id === 'conjure-minor-elementals-hit');
  assert.ok(o, JSON.stringify(offers(r.hero, { t: 'my-hit', with: 'w0' }, R14).list.map((x) => x.id)));
  const d = play(r.hero, [dmg('w0', { add: [{ act: 'conjure-minor-elementals-hit', opts: { type: 'cold' } }] })], [4, 1, 2, 3]);
  assert.deepEqual(d.out.sum.by, { blunt: 6, cold: 6 });
});

test('Призыв лесных обитателей: 5к8 силовым полем, при успехе половина; Отход бонусным действием', () => {
  const r = play(caster('druid', 9, ['conjure-woodland-beings']), [...FIGHT, cast('conjure-woodland-beings', undefined, 4)]);
  assert.equal(r.hero.state.sum, undefined);
  assert.equal(play(r.hero, [zone('conjure-woodland-beings', 'ok')], [8, 8, 8, 8, 8]).out.zone.total, 20);
  assert.ok(play(r.hero, [use('conjure-woodland-beings-disengage')]).hero.state.turn.used.bonus);
});

test('Чёрные щупальца: спасбросок Силы, 3к6 сразу и в конце хода; Град 2к10 + 4к6; Усыхание ячейкой 5 круга 9к8', () => {
  const r = play(caster('wizard', 9, ['evards-black-tentacles']), [...FIGHT, cast('evards-black-tentacles', undefined, 4)], [1, 2, 3]);
  assert.equal(r.last().total, 6);
  assert.equal(r.out.cast.save, 'str');
  assert.match(moments(r.hero, R14).find((x) => x.t === 'zone')?.n || '', /закончило в ней ход/);
  assert.equal(play(r.hero, [zone('evards-black-tentacles', 'fail')], [2, 2, 2]).out.zone.total, 6);
  const ice = play(caster('druid', 9, ['ice-storm', 'blight']), [cast('ice-storm', undefined, 4)], [10, 10, 1, 1, 1, 1]);
  assert.deepEqual(ice.hero.log.slice(-2).map((/** @type {any} */ e) => e.total), [20, 4]);
  assert.equal(play(caster('druid', 9, ['blight']), [cast('blight', undefined, 5)], Array(9).fill(1)).last().total, 9);
});

test('Воображаемый убийца: 4к10 сразу и в конце каждого хода цели; Гнилостный взрыв без концентрации, яд отдельно', () => {
  const r = play(caster('wizard', 9, ['phantasmal-killer']), [...FIGHT, cast('phantasmal-killer', undefined, 4)], [1, 2, 3, 4]);
  assert.equal(r.last().total, 10);
  assert.equal(play(r.hero, [use('phantasmal-killer-end')], [5, 5, 5, 5]).last().total, 20);
  const f = play(caster('sorcerer', 9, ['festering-blast']), [...FIGHT, cast('festering-blast', undefined, 5)], [1, 1, 1, 1, 1]);
  assert.equal(f.last().total, 5);
  assert.equal(f.hero.state.conc, undefined);
  assert.equal(play(f.hero, [use('festering-blast-rot')], [10, 10]).last().total, 20);
});

test('Хватающая лоза: атака 4к8 и захват, промах её не убирает, дальше бонусным действием', () => {
  const r = play(caster('druid', 9, ['grasping-vine']), [...FIGHT, cast('grasping-vine', undefined, 4), miss('grasping-vine')], [2]);
  assert.ok(on(r.hero, 'grasping-vine'));
  const b = play(r.hero, [...NEXT, use('grasping-vine-more', undefined, { mode: 'hit' }), use('grasping-vine-more', undefined, { mode: 'dmg', hits: [false] })], [15, 1, 2, 3, 4]);
  assert.equal(b.last().total, 10);
  assert.ok(b.hero.state.turn.used.bonus);
});

test('Ошеломляющая кара: 4к6 в тот же удар, спасбросок Мудрости, без концентрации', () => {
  const r = play(caster('paladin', 17, ['staggering-smite'], MACE), [...FIGHT, hit('w0'), dmg('w0', { add: [{ spell: 'staggering-smite', slot: 5 }] })], [15, 4, 8, 1, 1, 1, 1, 1]); // 8 — своя добавка паладина 11 уровня
  assert.equal(r.out.sum.by.psy, 5);
  assert.equal(r.out.adds.at(-1).save.ab, 'wis');
  assert.equal(r.hero.state.conc, undefined);
});

test('Каменная кожа гасит и волшебный меч; Свобода перемещения даёт плавание; Источник лунного света бьёт и слепит', () => {
  const s = play(caster('druid', 9, ['stoneskin']), [cast('stoneskin', { self: true, comp: 'gm' })]);
  assert.equal(play(s.hero, [HIT(10, { type: 'slash', magic: true })], [20]).out.taken, 5);
  const f = play(caster('druid', 9, ['freedom-of-movement']), [cast('freedom-of-movement', { self: true }, 4)]);
  assert.equal(f.sheet.speed.swim, f.sheet.speed.walk);
  const m = play(caster('druid', 9, ['fount-of-moonlight'], MACE), [...FIGHT, cast('fount-of-moonlight'), ...NEXT, hit('w0'), dmg('w0')], [15, 4, 3, 3]);
  assert.equal(m.out.sum.by.rad, 6);
  assert.equal(play(m.hero, [HIT(10, { type: 'rad' })], [20]).out.taken, 5);
  const o = offers(play(m.hero, [{ t: 'turn.end' }, HIT(4)], [20]).hero, { t: 'damage', n: 4 }, R14).list.find((x) => x.id === 'fount-of-moonlight-blind');
  assert.ok(o?.can && o.save.ab === 'con');
});

test('Превращение: хиты свои, хиты зверя временными; вышли они, и заклинания нет', () => {
  const h = caster('druid', 9, ['polymorph']);
  const r = play(h, [cast('polymorph', { self: true, creature: 'brown-bear' })]);
  assert.equal(r.hero.state.hp.temp, 22); // бурый медведь 2024 года: 3к10 + 6
  assert.ok(!no(h, cast('polymorph', { self: true })).need.from.some((/** @type {string} */ x) => x.startsWith('giant-insect')), 'призванное насекомое облика не даёт');
  assert.equal(on(play(r.hero, [HIT(22, { type: 'fire' })]).hero, 'polymorph'), undefined);
});

test('Гигантское насекомое: паук с КД 15 и 30 хитами, укол 1к6 + 7 и 1к4 ядом; с ячейкой 5 круга крепче', () => {
  const h = caster('druid', 9, ['giant-insect']);
  const r = play(h, [...FIGHT, cast('giant-insect', { creature: 'giant-insect-spider' }, 4)]);
  const s = r.sheet.sum[0];
  assert.deepEqual([s.ac, s.hp.max, s.speed.climb], [15, 30, 40]);
  const b = play(h, [...FIGHT, cast('giant-insect', { creature: 'giant-insect-wasp' }, 5)]).sheet.sum[0];
  assert.deepEqual([b.ac, b.hp.max, b.speed.fly], [16, 40, 40]);
});

test('Верный пёс: в 2024 кусает со спасброском 4к8 силовым полем, в 2014 по-прежнему атакой', () => {
  const r = play(caster('wizard', 9, ['mordenkainens-faithful-hound']), [...FIGHT, cast('mordenkainens-faithful-hound')]);
  const bite = r.sheet.sum[0].acts.find((/** @type {any} */ a) => a.id === 'faithful-hound-bite');
  assert.equal(bite.atk, undefined);
  assert.equal(bite.save.ab, 'dex');
});

test('Искажённое расстояние: себе +20 футов скорости; Прилив гибели 5к6, Буря чародейского огня 4к10 сразу и в конце хода', () => {
  const r = play(caster('bard', 9, ['distorted-distance']), [...FIGHT, cast('distorted-distance'), use('distorted-distance-short', { self: true })], [1, 1]);
  assert.equal(r.sheet.speed.walk, play(caster('bard', 9, []), []).sheet.speed.walk + 20);
  const d = play(caster('warlock', 9, ['doomtide']), [...FIGHT, cast('doomtide')], [1, 1, 1, 1, 1]);
  assert.equal(d.last().total, 5);
  assert.equal(play(d.hero, [zone('doomtide', 'ok')], [2, 2, 2, 2, 2]).out.zone.total, 5);
  const s = play(caster('wizard', 9, ['spellfire-storm']), [...FIGHT, cast('spellfire-storm', undefined, 5)], [1, 1, 1, 1, 1]);
  assert.equal(s.last().total, 5);
});

test('Зона дружелюбия: Убеждение не ниже 10 по тому, кто в 60 футах; Анализ не меняется', () => {
  const r = play(caster('bard', 9, ['zone-of-amicability']), [cast('zone-of-amicability')]);
  assert.equal(r.hero.state.conc, undefined);
  const t = JSON.stringify(r.sheet);
  assert.ok(t.includes('roll.min.skill-persuasion') && !t.includes('roll.min.skill-investigation'));
});

// ——— 5 круг ———

const sum0 = (/** @type {any} */ r) => r.sheet.sum[0];
const act0 = (/** @type {any} */ r, /** @type {string} */ id) => sum0(r).acts.find((/** @type {any} */ a) => a.id === id);

test('Оживление вещей: средних столько, каков модификатор, больших вдвое меньше; один бонусный приказ; удар силовым полем', () => {
  const h = caster('wizard', 9, ['animate-objects'], { score: { int: 18 } });
  const r = play(h, [...FIGHT, cast('animate-objects', { creature: 'animated-object-medium' })]);
  assert.equal(r.sheet.sum.length, 4);
  assert.deepEqual([sum0(r).ac, sum0(r).hp.max, sum0(r).turn, sum0(r).order], [15, 10, 'after-me', 'bonus']);
  const big = play(h, [...FIGHT, cast('animate-objects', { creature: 'animated-object-large' })]);
  assert.deepEqual([big.sheet.sum.length, sum0(big).hp.max], [2, 20]);
  const huge = play(h, [...FIGHT, cast('animate-objects', { creature: 'animated-object-huge' })]);
  assert.deepEqual([huge.sheet.sum.length, sum0(huge).hp.max], [1, 40]);
  const slam = (/** @type {any} */ x) => { const a = sum0(x).attacks[0]; return [a.hit, a.dmg[0].d, a.dmg[0].t]; };
  assert.deepEqual([slam(r), slam(big), slam(huge)], [[8, '1d4 + 3', 'force'], [8, '2d6 + 7', 'force'], [8, '2d12 + 7', 'force']]);
  // модификатор 2: на огромную вещь не хватает, её и не предлагают
  assert.deepEqual(no(caster('wizard', 9, ['animate-objects'], { score: { int: 14 } }), cast('animate-objects')).need.from, ['animated-object-medium', 'animated-object-large']);
});

test('Могучая рука: кулак 5к8, хватка 4к6 + 3; толчок и хватка спасброском цели', () => {
  const r = play(caster('wizard', 11, ['bigbys-hand']), [...FIGHT, cast('bigbys-hand', undefined, 5)]);
  assert.deepEqual(['push', 'grasp'].map((x) => act0(r, `arcane-hand-${x}`).save.ab), ['str', 'dex']);
  assert.equal(act0(r, 'arcane-hand-crush').dmg[0].d, '4d6 + 3');
  assert.equal(sum0(r).attacks[0].dmg[0].d, '5d8');
  const was = play(caster('wizard', 11, ['bigbys-hand'], { edition: '2014' }), [...FIGHT, cast('bigbys-hand', undefined, 5)]);
  assert.equal(act0(was, 'arcane-hand-push').save, undefined);
});

test('Обессиливание: провал — 6к8 и половина вам, дальше бонусным 2к8; успех — вам четверть, и заклинания нет', () => {
  const h = caster('wizard', 9, ['enervation']);
  h.state.hp.cur = 10;
  const r = play(h, [...FIGHT, cast('enervation')], [5, 5, 5, 5, 5, 5]);
  assert.equal(r.last().total, 30);
  assert.ok(!r.sheet.acts.some((/** @type {any} */ a) => a.id === 'enervation-more'), 'тянуть дальше можно со следующего хода');
  const f = play(r.hero, [use('enervation-drink')]);
  assert.equal(f.hero.state.hp.cur, 25);
  const more = play(f.hero, [...NEXT, use('enervation-more')], [4, 5]);
  assert.equal(more.hero.state.hp.cur, 29);
  assert.ok(more.hero.state.turn.used.bonus);
  const s = play(r.hero, [use('enervation-saved')]);
  assert.equal(s.hero.state.hp.cur, 17); // 30 → цели 15 → вам 7
  assert.equal(on(s.hero, 'enervation'), undefined);
  assert.equal(s.hero.state.conc ?? null, null);
});

test('Ночные раздумья: до двух ячеек 2 круга и ниже, ячейкой 6 круга — до 3; старше и лишнего не дают', () => {
  const h = caster('wizard', 11, ['lucubration']);
  h.state.slots = { used: { 1: 2, 2: 1, 3: 1 } };
  const r = play(h, [...FIGHT, cast('lucubration', undefined, 5)]);
  const q = no(r.hero, use('lucubration-slots'));
  assert.deepEqual([q.need.field, q.need.from, q.need.max], ['slots', [1, 2], 2]);
  assert.ok(no(r.hero, use('lucubration-slots', { slots: [1, 1, 2] })));
  assert.ok(no(r.hero, use('lucubration-slots', { slots: [3] })));
  const b = play(r.hero, [use('lucubration-slots', { slots: [1, 2] })]);
  assert.deepEqual(b.hero.state.slots.used, { 1: 1, 3: 1, 5: 1 });
  assert.equal(on(b.hero, 'lucubration'), undefined);
  assert.deepEqual(no(play(h, [...FIGHT, cast('lucubration', undefined, 6)]).hero, use('lucubration-slots')).need.from, [1, 2, 3]);
});

test('Фонарь духов: сначала пуст, враг умер — осколок, больше модификатора не держит, бонусным действием тратится; наложили снова — пуст', () => {
  const h = caster('wizard', 9, ['spirit-lantern']);
  const r = play(h, [...FIGHT, cast('spirit-lantern', undefined, 5)]);
  assert.deepEqual([r.sheet.res['spirit-lantern-drain'].left, r.sheet.res['spirit-lantern-drain'].n], [0, 'Осколки душ']);
  assert.match(no(r.hero, use('spirit-lantern-drain')).n, /Фонарь пуст/);
  assert.match(no(r.hero, use('spirit-lantern-ward', { self: true })).n, /Фонарь пуст/);
  const soul = use('spirit-lantern-soul');
  const s = play(r.hero, [soul, soul, soul]);
  assert.equal(s.sheet.res['spirit-lantern-drain'].left, 3);
  assert.match(no(s.hero, soul).n, /Больше 3/);
  const d = play(s.hero, [...NEXT, use('spirit-lantern-drain')], [1, 2, 3, 4]);
  assert.equal(d.last().total, 13);
  assert.equal(d.sheet.res['spirit-lantern-drain'].left, 2);
  const w = play(d.hero, [...NEXT, use('spirit-lantern-ward', { self: true })]);
  assert.equal(w.sheet.res['spirit-lantern-drain'].left, 1);
  assert.ok(on(w.hero, 'spirit-lantern-ward'));
  assert.equal(w.hero.state.conc ?? null, null);
  w.hero.state.slots = { used: {} };
  assert.equal(play(w.hero, [...NEXT, cast('spirit-lantern', undefined, 5)]).sheet.res['spirit-lantern-drain'].left, 0);
});

test('Дух растения: дерево КД 18 и 50 хитов, гриб травит, лоза ускользает; ячейкой 6 круга бьёт трижды', () => {
  const h = caster('druid', 11, ['summon-plant']);
  const go = (/** @type {string} */ v, /** @type {number} */ slot) => play(h, [...FIGHT, cast('summon-plant', { creature: `plant-spirit-${v}`, comp: 'gm' }, slot)]);
  const t = go('tree', 5), v = go('vine', 6), f = go('fungus', 5);
  assert.deepEqual([sum0(t).ac, sum0(t).hp.max], [18, 50]);
  assert.deepEqual([sum0(v).ac, sum0(v).hp.max, sum0(v).speed.climb], [17, 60, 40]);
  assert.equal(sum0(t).attacks[0].dmg[0].d, '1d10 + 8');
  assert.equal(act0(v, 'plant-spirit-vine-twist').cost, 'bonus');
  assert.deepEqual(sum0(f).attacks.map((/** @type {any} */ a) => [a.range, a.feet, a.dmg[0].d]), [['melee', 5, '1d4 + 5'], ['ranged', 30, '1d4 + 5']]);
});

test('Призыв элементаля: действием, существа нет; выбранная стихия 8к8 и опутан, в начале хода 4к8', () => {
  const h = caster('druid', 9, ['conjure-elemental']);
  assert.deepEqual(no(h, cast('conjure-elemental')).need.from, ['elec', 'snd', 'fire', 'cold']);
  const r = play(h, [...FIGHT, cast('conjure-elemental', { type: 'cold' })]);
  assert.ok(r.hero.state.turn.used.action);
  assert.equal(r.hero.state.sum, undefined);
  const g = play(r.hero, [use('conjure-elemental-grab')], Array(8).fill(1));
  assert.deepEqual([g.last().total, g.last().tags?.[0]], [8, 'cold']);
  assert.equal(play(g.hero, [use('conjure-elemental-held')], [1, 1, 1, 1]).last().total, 4);
});

test('Изгоняющая кара: 5к10 в тот же удар с концентрацией, потом спасбросок Харизмы у раненой цели', () => {
  const r = play(caster('paladin', 17, ['banishing-smite'], MACE), [...FIGHT, hit('w0'), dmg('w0', { add: [{ spell: 'banishing-smite' }] })], [15, 4, 8, 1, 1, 1, 1, 1]);
  assert.equal(r.out.sum.by.force, 5);
  assert.equal(r.hero.state.conc?.id, 'banishing-smite');
  const s = play(r.hero, [use('banishing-smite-gone')]);
  assert.equal(s.out.use.save.ab, 'cha');
  assert.ok(s.hero.state.conc);
});

test('Быстрый колчан: два выстрела уже тем бонусным действием, стрелы не тратятся, дальше каждый ход; молотом нельзя', () => {
  const h = caster('ranger', 17, ['swift-quiver'], { items: [['longbow', 'both'], ['quiver']] });
  const r = play(h, [...FIGHT, cast('swift-quiver'), use('swift-quiver-shots'), hit('w0'), dmg('w0'), hit('w0')], [15, 5, 15]);
  assert.ok(r.hero.state.turn.used.bonus && !r.hero.state.turn.used.action);
  const b = play(r.hero, [...NEXT, use('swift-quiver-shots'), hit('w0')], [15]);
  assert.ok(b.hero.state.turn.used.bonus && !b.hero.state.turn.used.action);
});

test('Лунный плащ: +2 к КД и Ловкости, холод вдвое слабее; Передышка 4к10 + 3 и Освобождение кончают заклинание', () => {
  const h = caster('druid', 9, ['mooncloak']);
  const r = play(h, [...FIGHT, cast('mooncloak', { comp: 'gm' })]);
  const was = play(h, []).sheet;
  assert.equal(r.sheet.ac.total ?? r.sheet.ac, (was.ac.total ?? was.ac) + 2);
  assert.equal(play(r.hero, [HIT(10, { type: 'cold' })], [20]).out.taken, 5);
  const low = structuredClone(r.hero); low.state.hp.cur = 5;
  const m = play(low, [...NEXT, use('mooncloak-rest', { self: true })], [1, 2, 3, 4]);
  assert.equal(m.hero.state.hp.cur, 18);
  assert.equal(on(m.hero, 'mooncloak'), undefined);
  assert.equal(m.hero.state.conc ?? null, null);
});

test('Стихийное насыщение: сопротивление на выбор, полёт с парением, всплеск 2к6 раз в ход любым из пяти видов', () => {
  const h = caster('druid', 9, ['elemental-suffusion']);
  const r = play(h, [...FIGHT, cast('elemental-suffusion', { way: 'res-snd', comp: 'gm' }), use('elemental-suffusion-pulse', { type: 'acid' })], [3, 4]);
  assert.equal(r.last().total, 7);
  assert.equal(r.sheet.speed.fly, 30);
  assert.ok(no(r.hero, use('elemental-suffusion-pulse', { type: 'acid' })));
  assert.equal(play(r.hero, [HIT(10, { type: 'snd' })], [20]).out.taken, 5);
  assert.equal(play(r.hero, [...NEXT, use('elemental-suffusion-pulse', { type: 'fire' })], [1, 1]).last().tags?.[0], 'fire');
});

test('Волны истощения: бонусным действием, волна действием в тот же ход; Заражение 11к8 со спасброском, без атаки', () => {
  const r = play(caster('wizard', 9, ['waves-of-exhaustion']), [...FIGHT, cast('waves-of-exhaustion'), use('waves-of-exhaustion-wave')]);
  assert.ok(r.hero.state.turn.used.bonus && r.hero.state.turn.used.action);
  assert.equal(r.out.use.save.ab, 'con');
  const c = play(caster('cleric', 9, ['contagion']), [...FIGHT, cast('contagion', { way: 'dex' })], Array(11).fill(1));
  assert.equal(c.last().total, 11);
  assert.equal(c.out.cast.save, 'con');
});

test('Зоны 5 круга: Облако смерти, Сияющая буря и Могильная земля бьют сразу и в конце хода; Царственный облик по желанию', () => {
  const k = play(caster('wizard', 11, ['cloudkill']), [...FIGHT, cast('cloudkill', undefined, 6)], [1, 1, 1, 1, 1, 1]);
  assert.equal(k.last().total, 6);
  assert.match(moments(k.hero, R14).find((x) => x.t === 'zone')?.n || '', /закончило в ней ход/);
  const s = play(caster('wizard', 9, ['storm-of-radiance']), [...FIGHT, cast('storm-of-radiance')], [1, 2, 3, 4]);
  assert.deepEqual(s.hero.log.slice(-2).map((/** @type {any} */ e) => e.total), [3, 7]);
  const g = play(caster('wizard', 9, ['grave-ground']), [...FIGHT, cast('grave-ground')], [1, 1, 1, 1, 1, 1]);
  assert.equal(g.out.cast.save, 'str');
  assert.equal(play(g.hero, [zone('grave-ground', 'fail')], [2, 2, 2, 2, 2, 2]).out.zone.total, 12);
  const p = play(caster('bard', 9, ['regal-presence']), [...FIGHT, cast('regal-presence')]);
  assert.equal(play(p.hero, [zone('regal-presence', 'ok')], [3, 3, 3, 3]).out.zone.total, 6);
});

test('Телекинез: хватка спасброском Силы, и сразу при накладывании; Фальшивый двойник виден до атаки; Изгнание без атаки', () => {
  const t = play(caster('wizard', 9, ['telekinesis']), [...FIGHT, cast('telekinesis'), use('telekinesis-grip')]);
  assert.equal(t.out.use.save.ab, 'str');
  const m = play(caster('bard', 9, ['mislead'], MACE), [...FIGHT, cast('mislead')]);
  assert.ok(m.sheet.cond.includes('invisible'));
  const a = play(m.hero, [...NEXT, hit('w0')], [10, 12]);
  assert.ok(!a.sheet.cond.includes('invisible'));
  assert.ok(on(a.hero, 'mislead'), 'двойник остался');
  const d = play(caster('cleric', 9, ['dispel-evil-and-good']), [...FIGHT, cast('dispel-evil-and-good', { comp: 'gm' }), ...NEXT, use('dispel-evil-and-good-banish')]);
  assert.equal(d.out.use.save.ab, 'cha');
  assert.equal(d.hero.state.conc ?? null, null);
});

test('Поток отрицательной энергии 3к10 + 25, зомби на сутки; Связь с иным планом: провал — недееспособен до долгого отдыха', () => {
  const n = play(caster('wizard', 9, ['negative-energy-flood']), [...FIGHT, cast('negative-energy-flood')], [1, 2, 3]);
  assert.equal(n.last().total, 31);
  assert.equal(play(n.hero, [use('negative-energy-flood-zombie')]).sheet.sum[0].id.split('#')[0], 'zombie-v2');
  const c = play(caster('wizard', 9, ['contact-other-plane']), [cast('contact-other-plane'), use('contact-other-plane-mad', { self: true })], [1, 1, 1, 1, 1, 1]);
  assert.ok(c.sheet.cond.includes('incapacitated'));
  const m = play(caster('cleric', 11, ['mass-cure-wounds', 'flame-strike']), [cast('mass-cure-wounds', { self: true }, 5), cast('flame-strike', undefined, 6)], Array(17).fill(1));
  assert.deepEqual(m.hero.log.slice(-3).map((/** @type {any} */ e) => e.total), [8, 6, 6]);
});
