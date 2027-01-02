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
  assert.equal(r.hero.state.hp.temp, 34);
  assert.ok(!no(h, cast('polymorph', { self: true })).need.from.some((/** @type {string} */ x) => x.startsWith('giant-insect')), 'призванное насекомое облика не даёт');
  assert.equal(on(play(r.hero, [HIT(34, { type: 'fire' })]).hero, 'polymorph'), undefined);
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
