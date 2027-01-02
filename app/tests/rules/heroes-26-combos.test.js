// Шаг 8 последней сверки правил 2014: ход боя тех же 26 героев. Ожидания посчитаны руками по книгам до запуска;
// кости заданы, поэтому каждое число проверяется точно. Что нашли и поправили — в тестах со словом «находка».
import test from 'node:test';
import assert from 'node:assert/strict';
import { HEROES } from './heroes-26.js';
import { go, all, attempt, denied, hp } from './heroes-26-kit.js';
import { D } from './final-kit.js';
import { rollInfo } from '../../engine/core/rolls.js';

const FIGHT = [{ t: 'fight.start' }, { t: 'turn.start' }];
const NEXT = [{ t: 'turn.end' }, { t: 'turn.start' }];
/** @param {string} k */
const make = (k) => HEROES[k].make();
/** В бою, в свой ход. @param {string} k */
const inFight = (k) => all(make(k), FIGHT);
/** @param {string} act @param {any} [opts] */
const use = (act, opts) => ({ t: 'use', act, ...(opts ? { opts } : {}) });
/** @param {string} spell @param {any} [x] */
const cast = (spell, x = {}) => ({ t: 'cast', spell, ...x });
/** Последний бросок журнала. @param {any} h */
const last = (h) => h.log[h.log.length - 1];
/** Атака: попали. @param {any} h @param {string} w @param {number|number[]} [d] @param {any} [x] */
const hit = (h, w, d = 10, x = {}) => go(h, { t: 'attack', with: w, ...x }, d).h;
/** Урон после попадания: {сумма, кости}. @param {any} h @param {string} w @param {any[]} add @param {number|number[]} d @param {any} [x] */
const dmg = (h, w, add, d, x = {}) => {
  const r = go(h, { t: 'attack', with: w, mode: 'dmg', ...(add.length ? { add } : {}), ...x }, d);
  return { ...r.out.sum, n: r.dice.length, h: r.h };
};
const CRIT = { mode: 'crit' };
const SELF = { opts: { self: true } };

test('1, 2. Варвары: Ярость, крит, сопротивления, две реакции', () => {
  const bear = all(make('bearbarian'), [...FIGHT, use('rage')]);
  // тотем медведя: сопротивление всему, кроме психического
  assert.equal(go(bear, { t: 'hp.damage', n: 31, type: 'fire' }).out.taken, 15);
  assert.equal(go(bear, { t: 'hp.damage', n: 31, type: 'psy' }).out.taken, 31);
  // Неукротимая мощь: проверка Силы не меньше самой Силы (24)
  assert.equal(last(go(bear, { t: 'roll.check', ab: 'str', skill: 'athletics' }, 1).h).total, 24);
  assert.ok(D(bear).no.cast && D(bear).no.conc, 'в Ярости не колдуют и не концентрируются');

  const rogue = all(make('ragerogue'), [...FIGHT, use('rage')]);
  // рапира Силой: Сил 5 + меч 1 + Ярость 2 = 8; Скрытая атака 3к6
  assert.equal(dmg(hit(rogue, 'w0'), 'w0', ['sneak-attack'], [5, 4, 4, 4]).total, 25);
  assert.equal(dmg(hit(rogue, 'w0', 20), 'w0', ['sneak-attack'], 3, CRIT).total, 32, '2к8 + 8 + 6к6 по 3');
  // Невероятное уклонение и Ярость: 41 → 20 → 10
  const dodge = go(rogue, { t: 'hp.damage', n: 41, type: 'slash', dodge: true, by: 'uncanny-dodge' });
  assert.equal(dodge.out.taken, 10);
  // Выносливость камня снимает до сопротивления: (41 − 9) / 2
  assert.equal(go(rogue, { t: 'hp.damage', n: 41, type: 'slash', dodge: true, by: 'stones-endurance' }, 6).out.taken, 16);
  assert.ok(attempt(dodge.h, { t: 'hp.damage', n: 20, type: 'slash', dodge: true, by: 'stones-endurance' }, 6).no, 'реакция одна');
});

test('5. Жрец Жизни: лечение другого и себя (находка: вместе с другом себе не возвращалось)', () => {
  const h = make('lifecleric');
  h.state.prep = { cleric: ['mass-healing-word', 'spirit-guardians'] };
  const w = hp(all(h, [{ t: 'ally.add', n: 'Друг', hp: 100 }, { t: 'ally.hurt', ally: 'a1', n: 90 }]), 100);
  // Высшее исцеление: 5к8 = 40, Мдр 5, Ученик жизни 2 + 5; себе 2 + 5
  const a = go(w, cast('cure-wounds', { slot: 5, opts: { ally: 'a1' } })).out;
  assert.deepEqual([a.allyHeal[0].n, a.healed], [52, 7]);
  assert.equal(go(w, cast('cure-wounds', { slot: 5, ...SELF })).out.healed, 52, 'себя: Благословенный целитель не нужен');
  // Массовое лечащее слово 3 кругом: 4 + 5 + 5 каждому, и ещё 5 себе: лечили и другого
  const m = go(w, cast('mass-healing-word', { slot: 3, opts: { allies: ['a1'], self: true } }));
  assert.equal(m.out.allyHeal[0].n, 14);
  assert.equal(m.h.state.hp.cur - w.state.hp.cur, 19);
});

test('5. Мастер тяжёлых доспехов: −3 от немагического удара (находка: не снимал никогда)', () => {
  const h = make('lifecleric');
  const cut = go(h, { t: 'hp.damage', n: 20, type: 'slash', magic: false, weapon: true });
  assert.equal(cut.out.taken, 17);
  assert.deepEqual(cut.out.less, [{ n: 'Мастер тяжёлых доспехов', v: 3, cut: 3, from: 20 }], 'окно говорит, кто снял');
  assert.equal(go(h, { t: 'hp.damage', n: 2, type: 'blunt', magic: false }).out.taken, 0, 'меньше нуля не бывает');
  assert.equal(go(h, { t: 'hp.damage', n: 20, type: 'slash', magic: true, weapon: true }).out.taken, 20, 'волшебный удар');
  assert.equal(denied(h, { t: 'hp.damage', n: 20, type: 'slash' }).need.field, 'magic', 'не сказали, волшебный ли удар: спросить');
  assert.equal(go(h, { t: 'hp.damage', n: 20, type: 'fire' }).out.taken, 20, 'огонь');
  const bare = go(h, { t: 'item.off', uid: h.bag.items.find((/** @type {any} */ x) => x.eq === 'armor').uid }).h;
  assert.equal(go(bare, { t: 'hp.damage', n: 20, type: 'slash' }).out.taken, 20, 'без лат');
  // яд: Дварфийская устойчивость
  assert.equal(go(h, { t: 'hp.damage', n: 21, type: 'poi' }).out.taken, 10);
});

test('6. Чародей и жрец бури: Разрушительный гнев, ускоренное заклинание, Гнев бури', () => {
  const f = inFight('stormsorc');
  const bolt = go(f, cast('lightning-bolt', { slot: 3 }), 3);
  assert.equal(last(bolt.h).total, 28, '8к6 по 3 + Хар 4');
  assert.equal(last(go(bolt.h, use('destructive-wrath', { rolls: [last(bolt.h).id] })).h).total, 52, '48 + 4');
  const quick = go(f, cast('lightning-bolt', { slot: 3, meta: ['quickened'] }), 3).h;
  assert.equal(denied(quick, cast('burning-hands', { slot: 1 })).code, 'bonus-spell');
  assert.ok(go(quick, cast('fire-bolt'), 10));
  assert.equal(go(f, { t: 'hp.damage', n: 21, type: 'elec' }).out.taken, 10, 'синий дракон');
});

test('7. Варвар и друид луны: Ярость в облике медведя', () => {
  const rage = all(make('rageMoon'), [...FIGHT, use('rage')]);
  assert.ok(denied(rage, use('wild-shape-bonus', { creature: 'polar-bear' })), 'бонусное действие уже ушло на Ярость');
  const b = go(all(rage, [{ t: 'turn.end', rage: true }, { t: 'turn.start' }]), use('wild-shape-bonus', { creature: 'polar-bear' }));
  assert.equal(b.s.ac, 13, 'Защита без доспехов в облике: 10 + 0 + Тел 3');
  assert.deepEqual([b.s.saves.str.v, b.s.saves.con.v], [9, 7]);
  assert.equal(b.s.speed.walk, 40);
  assert.equal(denied(b.h, cast('frostbite')).code, 'form');
  // 100 рубящего: Ярость 50, у медведя 42, друиду остаток 8
  assert.equal(go(b.h, { t: 'hp.damage', n: 100, type: 'slash' }).h.state.hp.cur, 74 - 8);
});

test('8. Друид звёзд и жрец Жизни: Чаша, ягоды, Дубовая кора, Дракон', () => {
  const f = all(hp(make('starhealer'), 20), FIGHT);
  const cup = go(f, use('starry-form-chalice')).h;
  const cured = go(cup, cast('cure-wounds', { slot: 1, ...SELF }), 4);
  assert.equal(cured.out.healed, 11, '1к8 + Мдр 4 + Ученик жизни 3');
  assert.equal(cured.s.acts.find((/** @type {any} */ a) => a.id === 'starry-chalice-heal').heal, '2d8 + 4');
  assert.equal(go(f, cast('barkskin', { slot: 2, ...SELF })).s.ac, 19, 'КД уже выше 16: кора ничего не даёт');
  assert.equal(go(f, use('shell-defense')).s.ac, 23);
  // Дракон: 9 и ниже на к20 концентрации считаются 10
  const dragon = go(go(f, use('starry-form-dragon')).h, cast('barkskin', { slot: 2, ...SELF })).h;
  assert.equal(last(go(dragon, { t: 'conc.check' }, 2).h).total, 16);
});

test('8. Чудо-ягоды и Ученик жизни (находка: ягода лечила 1 вместо 4)', () => {
  const f = all(hp(make('starhealer'), 20), FIGHT);
  const eat = (/** @type {number} */ slot) => go(all(go(f, cast('goodberry', { slot })).h, NEXT), use('goodberry-eat', { self: true }));
  assert.equal(eat(1).out.healed, 4, 'разъяснение правил: 1 + 2 + круг 1');
  assert.equal(eat(2).out.healed, 5);
  const berry = go(f, cast('goodberry', { slot: 1 })).s.acts.find((/** @type {any} */ a) => a.id === 'goodberry-eat');
  assert.equal(berry.heal, '4', 'лист показывает то же число');
  // Аура живучести у жреца Жизни 20: 2к6 по максимуму 12 + 2 + круг 3
  const h = hp(make('lifecleric'), 50);
  h.state.prep = { cleric: ['aura-of-vitality'] };
  const aura = go(all(go(all(h, FIGHT), cast('aura-of-vitality', { slot: 3 })).h, NEXT), use('aura-of-vitality-heal', { self: true }));
  assert.equal(aura.out.healed, 17);
});

test('9. Чемпион: Выживший, Великое оружие, Всплеск действий', () => {
  const start = (/** @type {number} */ cur) => all(hp(make('champion'), cur), FIGHT).state.hp.cur;
  assert.deepEqual([start(100), start(132), start(133), start(0)], [110, 142, 133, 0], 'половина от 264 — ещё да; 0 хитов — нет');
  const f = inFight('champion');
  const flame = go(f, use('flame-tongue-m1')).h;
  // крит с 18: 4к6 + 5 + 10 и 4к6 огня
  assert.deepEqual(dmg(hit(flame, 'w0', 18, { power: true }), 'w0', [], 3, { ...CRIT, power: true }).by, { slash: 27, fire: 12 });
  const surge = go(f, use('action-surge')).h;
  assert.ok(denied(surge, use('action-surge')), 'раз в ход');
  assert.ok(go(all(surge, NEXT), use('action-surge')));
  assert.equal(go(make('champion'), { t: 'exh.set', n: 4 }).s.hp.max, 132);
});

test('9. Сражение большим оружием перебрасывает только кости оружия (находка: перебрасывало и огонь меча)', () => {
  const flame = go(inFight('champion'), use('flame-tongue-m1')).h;
  // 1 → 5, 2 → 6 у меча; единицы огня остаются
  assert.deepEqual(dmg(hit(flame, 'w0'), 'w0', [], [1, 5, 2, 6, 1, 1]).by, { slash: 16, fire: 2 });
});

test('10. Мистический рыцарь и ограждение: Щит, заслон, стрелы', () => {
  const f = inFight('wardknight');
  const sh = go(f, cast('shield', { slot: 1 }));
  assert.deepEqual([sh.s.ac, sh.s.res['ward-hp'].left], [23, 10]);
  const hurt = go(sh.h, { t: 'hp.damage', n: 14, type: 'slash' });
  assert.equal(hurt.out.taken, 4);
  assert.equal(go(all(hurt.h, NEXT), cast('shield', { slot: 1 })).s.res['ward-hp'].left, 2, 'новое ограждение 1 круга: +2');
  assert.ok(D(f).problems.length === 0);
});

test('10. Боевая магия: только после заговора действием (находка: нажималась без него)', () => {
  const f = inFight('wardknight');
  assert.equal(denied(f, use('war-magic')).code, 'act-first');
  const blade = go(f, cast('booming-blade')).h;
  // рапира 1к8 + 8 и гром 1к8 (с 5 уровня)
  assert.equal(dmg(hit(blade, 'w0'), 'w0', [], 3).total, 14);
  assert.equal(hit(go(blade, use('war-magic')).h, 'w0').state.turn.used.bonus, 1);
  assert.equal(denied(go(f, cast('shield', { slot: 1 })).h, use('war-magic')).code, 'act-first', 'заклинание реакцией не считается');
});

test('10. «Доспехи мага» не ложатся на того, кто в доспехе (находка: ячейка уходила впустую)', () => {
  const f = inFight('wardknight');
  const no = denied(f, cast('mage-armor', { slot: 1, ...SELF }));
  assert.deepEqual([no.code, no.go], ['armor', 'item.off']);
});

test('11. Монах 20: щит, скорость, инициатива, шквал', () => {
  const h = make('openhand');
  const sh = go(go(h, { t: 'item.off', uid: 'w0' }).h, { t: 'item.wear', uid: 'w4', slot: 'shield' });
  assert.deepEqual([sh.s.ac, sh.s.speed.walk], [19, 45], 'со щитом нет Защиты без доспехов и скорости монаха');
  const f = inFight('openhand');
  const fast = go(go(f, { t: 'item.add', id: 'potion-of-speed' }).h, use('potion-of-speed-use', { self: true }));
  assert.deepEqual([fast.s.ac, fast.s.speed.walk], [26, 150]);
  assert.equal(go(h, { t: 'exh.set', n: 2 }).s.speed.walk, 37);
  const dry = structuredClone(h);
  dry.state.res.ki = 20;
  assert.equal(go(dry, { t: 'roll.init' }, 10).s.res.ki.left, 4, 'Безупречность');
  const flurry = go(hit(f, 'w0'), use('flurry-of-blows')).h;
  const a = go(hit(flurry, 'unarmed'), { t: 'attack', with: 'unarmed', mode: 'dmg', add: ['stunning-strike', 'open-hand-prone'] }, 4);
  assert.deepEqual([a.out.sum.total, a.s.res.ki.left], [9, 18]);
});

test('12. Кэнсэй и следопыт сумрака: первый ход боя, метка, выстрел', () => {
  const f = inFight('kenseiGloom');
  assert.ok(denied(f, use('dread-ambusher')), 'сначала действие «Атака»');
  let x = f;
  const got = [];
  for (let i = 0; i < 3; i++) { x = hit(x, 'w0'); got.push(dmg(x, 'w0', [], 2).total); if (!i) { const go1 = go(x, use('dread-ambusher')); assert.equal(go1.s.speed.walk, 55); x = go1.h; } }
  assert.deepEqual(got, [6, 8, 6], 'лишняя атака с +1к8');
  assert.ok(attempt(x, { t: 'attack', with: 'w0' }, 10).no);
  const mark = go(f, cast('hunters-mark', { slot: 1 })).h;
  assert.equal(dmg(hit(mark, 'w0'), 'w0', [{ act: 'hunters-mark-hit' }], 2).total, 8);
  assert.ok(denied(mark, use('kenseis-shot')), 'бонусное действие одно');
  assert.equal(dmg(hit(go(f, use('kenseis-shot')).h, 'w0'), 'w0', [{ act: 'kenseis-shot-hit' }], 2).total, 8);
});

test('12. «Угроза из засады» только в первый ход боя (находка: можно было и во второй)', () => {
  assert.equal(denied(all(inFight('kenseiGloom'), NEXT), use('dread-ambusher')).code, 'if');
  assert.equal(denied(go(make('kenseiGloom'), { t: 'fight.start' }).h, use('dread-ambusher')).code, 'if', 'чужой ход');
  // то же у багбира (Внезапное нападение)
  const amb = D(all(inFight('ambusher'), NEXT)).acts.find((/** @type {any} */ a) => a.id === 'surprise-attack');
  assert.equal(amb.ok, false);
});

test('12. Пойманный снаряд бросают рукой: «Стрельба» к нему не прибавляется (находка)', () => {
  const s = D(make('kenseiGloom'));
  const by = (/** @type {string} */ w) => s.attacks.find((/** @type {any} */ a) => a.with === w).hit;
  assert.deepEqual([by('longbow'), by('deflect-missiles-throw')], [10, 8]);
});

test('13. Паладин преданности 18: кары, древко, ауры, Сияющая душа', () => {
  const f = inFight('devotion');
  const smite = (/** @type {number} */ slot, act = 'divine-smite') => ({ act, opts: { slot } });
  assert.equal(dmg(hit(f, 'w0', 20), 'w0', [smite(1)], 1, CRIT).total, 13, '2к10 + 5, Улучшенная кара 2к8, кара 4к8');
  assert.equal(dmg(hit(f, 'w0'), 'w0', [smite(4, 'divine-smite-undead')], 3).by.rad, 21, 'нежить: 5к8 + 1к8 и Улучшенная 1к8');
  assert.equal(dmg(hit(f, 'w0'), 'w0', [smite(5)], 3).by.rad, 18, 'предел 5к8 и Улучшенная 1к8');
  assert.deepEqual(dmg(hit(hit(hit(f, 'w0'), 'w0'), 'polearm-master-butt'), 'polearm-master-butt', [], 1).by, { blunt: 6, rad: 1 });
  assert.equal(go(f, use('sacred-weapon')).s.attacks[0].hit, 15);
  assert.equal(go(make('devotion'), { t: 'cond.on', id: 'unconscious' }).s.saves.wis.v, 6, 'без сознания ауры нет');
  const soul = all(go(f, use('radiant-soul')).h, NEXT);
  assert.equal(dmg(hit(soul, 'w0'), 'w0', ['radiant-soul-hit'], 1).by.rad, 19, 'уровень 18 и Улучшенная 1к8');
});

test('14. Паладин и ведьмовской клинок: две кары на крите, Проклятие', () => {
  const cursed = go(inFight('hexadin'), use('hexblades-curse')).h;
  // меч стал оружием договора ещё до боя: без этого Таинственной кары нет
  cursed.state.act.push({ id: 'pact-weapon', src: 'act', opts: { uid: 'w0' } });
  const a = go(cursed, { t: 'attack', with: 'w0', foe: 'f1' }, 19);
  assert.equal(a.out.attack.crit, true, 'по проклятому крит с 19');
  // 4к6 + 6 + проклятие 4; кара 2 ячейкой 6к8; Таинственная кара договором 3 круга 8к8; все кости 1
  const d = go(a.h, { t: 'attack', with: 'w0', foe: 'f1', ...CRIT, add: [{ act: 'divine-smite', opts: { slot: 2 } }, { act: 'eldritch-smite' }] }, 1);
  assert.deepEqual(d.out.sum, { total: 28, by: { slash: 14, rad: 6, force: 8 } });
  assert.equal(d.s.pact.left, 1);
});

test('14. Божественная кара ячейкой договора (находка: предлагались только обычные ячейки)', () => {
  const h = hit(inFight('hexadin'), 'w0');
  // «потратьте ячейку заклинания»: любая, и договора; 3 круг = 4к8
  const r = go(h, { t: 'attack', with: 'w0', mode: 'dmg', add: [{ act: 'divine-smite', opts: { slot: 3 } }] }, 1);
  assert.equal(r.out.sum.by.rad, 4);
  assert.deepEqual([r.s.pact.left, r.h.state.slots?.used], [1, undefined], 'ушла ячейка договора, обычные целы');
  assert.deepEqual(D(h).slotsPay.map((/** @type {any} */ s) => s.lvl), [1, 2, 3]);
  // «ячейка следопыта» (Первозданная осведомлённость) — только обычная
  const pay = (/** @type {string} */ k) => D(make(k)).acts.find((/** @type {any} */ a) => a.id === 'primeval-awareness').pay[0];
  assert.equal(pay('hunter').own, true);
});

test('15, 16. Следопыты: Меткий стрелок, раз в ход, крит из засады', () => {
  const f = inFight('hunter');
  const shot = go(f, { t: 'attack', with: 'w0', power: true }, 10);
  assert.equal(shot.out.attack.total, 19);
  assert.equal(dmg(shot.h, 'w0', [], 1, { power: true }).total, 17);
  const once = go(hit(f, 'w0'), { t: 'attack', with: 'w0', mode: 'dmg', add: ['colossus-slayer'] }, 4).h;
  assert.equal(attempt(hit(once, 'w0'), { t: 'attack', with: 'w0', mode: 'dmg', add: ['colossus-slayer'] }, 4).no?.code, 'used');
  const mark = go(f, cast('hunters-mark', { slot: 1 })).h;
  assert.equal(dmg(hit(mark, 'w0'), 'w0', [{ act: 'hunters-mark-hit' }, 'colossus-slayer', 'foe-slayer-dmg'], 4).total, 22);

  // 2к8 + 3, Скрытая 4к6, Внезапное нападение 4к6, Планарный воин 2к8 — всё силовым полем
  const p = go(inFight('ambusher'), use('planar-warrior')).h;
  const d = dmg(hit(p, 'w0', 20), 'w0', ['sneak-attack', 'surprise-attack', 'planar-warrior-hit'], 1, CRIT);
  assert.deepEqual(d.by, { force: 15 });
});

test('17, 18. Плуты: три к20, Надёжный талант, Неуловимость, Везучий', () => {
  const f = inFight('trickster');
  const blade = go(f, cast('booming-blade')).h;
  assert.equal(dmg(hit(blade, 'w0', 20), 'w0', ['sneak-attack'], 1, CRIT).total, 33, '2к8 + 5, гром 6к8, Скрытая 20к6');
  assert.equal(go(f, { t: 'attack', with: 'w0', adv: 1 }, [3, 9, 17]).out.attack.total, 28, 'Эльфийская точность');
  assert.equal(last(go(f, { t: 'roll.check', ab: 'dex', skill: 'stealth' }, 3).h).total, 27);
  const adv = (/** @type {string} */ id) => rollInfo(go(make('trickster'), { t: 'cond.on', id }).s, { kind: 'attacked' }).adv;
  assert.deepEqual([adv('blinded'), adv('stunned')], [0, 1], 'Неуловимость, пока не лишён действий');

  const r = inFight('reliable');
  const check = (/** @type {string} */ ab, /** @type {string} */ skill, /** @type {any} */ d) => last(go(r, { t: 'roll.check', ab, skill }, d).h).total;
  assert.deepEqual([check('str', 'athletics', 4), check('dex', 'stealth', 3), check('int', 'history', 3)], [5, 25, 16]);
  assert.equal(check('str', 'athletics', [1, 12]), 13, 'Везучий: единица перебрасывается');
});

test('19, 20. Чародеи: Стихийный адепт, посох, Всплеск действий и ускоренное заклинание', () => {
  const f = inFight('divinesoul');
  assert.equal(last(go(f, cast('fireball', { slot: 5 })).h).total, 20, '10к6, единицы как двойки');
  const staff = go(f, use('staff-of-power-cast-fireball'));
  assert.deepEqual([last(staff.h).total, staff.s.charges.w0.left], [20, 15]);
  assert.equal(go(f, cast('mage-armor', { slot: 1, ...SELF })).s.ac, 19, 'мантия архимага лучше');
  assert.equal(go(f, { t: 'hp.damage', n: 30, type: 'poi' }).out.taken, 0);

  const s = inFight('surgesorc');
  const two = go(go(go(s, cast('fireball', { slot: 3 }), 3).h, use('action-surge')).h, cast('fireball', { slot: 3 }), 3).h;
  assert.ok(denied(two, cast('fireball', { slot: 3, meta: ['quickened'] })), 'два действием можно, бонусным уже нет');
  const quick = go(s, cast('fireball', { slot: 3, meta: ['quickened'] }), 3).h;
  assert.equal(denied(quick, cast('fireball', { slot: 3 })).code, 'bonus-spell');
  assert.equal(denied(go(go(quick, cast('fire-bolt'), 10).h, use('action-surge')).h, cast('fireball', { slot: 3 })).code, 'bonus-spell');
  const haste = go(s, cast('haste', { slot: 3, ...SELF }));
  assert.deepEqual([haste.s.ac, haste.s.speed.walk], [21, 60]);
  assert.equal(go(s, cast('shield', { slot: 1 })).s.ac, 24);
});

test('21, 22. Колдуны: Сглаз на каждый луч, ячейки договора для чужих заклинаний и единиц чародейства', () => {
  const f = inFight('fiendlock');
  const hex = go(f, cast('hex', { opts: { way: 'str' } })).h;
  const shot = go(hex, cast('eldritch-blast', { foe: 'f1' }), 15).h;
  const d = go(shot, { t: 'attack', with: 'eldritch-blast', mode: 'dmg', rays: [false, false, false, false], foe: 'f1' }, 1);
  assert.deepEqual(d.out.sum, { total: 28, by: { force: 24, necro: 4 } });
  assert.equal(go(f, cast('armor-of-agathys')).h.state.hp.temp, 25);
  assert.equal(go(f, use('dark-ones-blessing')).h.state.hp.temp, 25);

  const s = inFight('sorlock');
  const sh = go(s, cast('shield', { via: 'pact' }));
  assert.deepEqual([sh.s.ac, sh.s.pact.left], [18, 1]);
  assert.equal(go(hp(s, 20), cast('healing-word', { via: 'pact', ...SELF }), 2).out.healed, 11, '3к4 + 5');
  assert.equal(go(hp(s, 20), use('healing-light', { n: 5, self: true }), 2).out.healed, 10);
  assert.equal(denied(hp(s, 20), use('healing-light', { n: 6, self: true })).code, 'bad', 'за раз не больше Харизмы');
  const spent = structuredClone(s);
  spent.state.res = { 'sorcery-points': 4 };
  const pt = go(spent, use('slot-to-points', { slot: 3 }));
  assert.deepEqual([pt.s.res['sorcery-points'].left, pt.s.pact.left], [3, 1]);
});

test('23. Песнь клинка: сочетания с КД, концентрацией и конец (находка: щит её не заканчивал)', () => {
  const f = inFight('bladesinger');
  const mage = go(f, cast('mage-armor', { slot: 1, ...SELF }));
  const song = go(all(mage.h, NEXT), use('bladesong'));
  assert.deepEqual([mage.s.ac, song.s.ac, go(song.h, cast('shield', { slot: 1 })).s.ac], [19, 24, 29]);
  assert.equal(song.s.attacks[0].dmg, '1d8 + 9');
  const haste = go(song.h, cast('haste', { slot: 3, ...SELF })).h;
  assert.equal(last(go(haste, { t: 'conc.check' }, 10).h).total, 17, 'Тел 2 + Инт 5');
  // взял щит — песнь кончилась совсем: убрал щит, она не вернулась
  const add = go(all(make('bladesinger'), [use('bladesong')]), { t: 'item.add', id: 'shield' }).h;
  const uid = add.bag.items.at(-1).uid;
  const off = all(add, [{ t: 'item.wear', uid, slot: 'shield' }, { t: 'item.off', uid }]);
  assert.ok(!(off.state.act || []).some((/** @type {any} */ a) => a.id === 'bladesong'));
  // со щитом не начать, и отказ говорит только про щит
  const no = denied(go(add, { t: 'item.wear', uid, slot: 'shield' }).h, use('bladesong'));
  assert.match(no.n, /: уберите щит$/);
  // выстрел из оружия в двух руках тоже кончает
  const bow = go(go(go(f, { t: 'item.add', id: 'arrow', n: 20 }).h, { t: 'item.add', id: 'longbow' }).h, { t: 'item.off', uid: 'w0' }).h;
  const two = go(go(bow, { t: 'item.wear', uid: bow.bag.items.at(-1).uid, slot: 'both' }).h, use('bladesong')).h;
  assert.ok(!(hit(two, bow.bag.items.at(-1).uid).state.act || []).some((/** @type {any} */ a) => a.id === 'bladesong'));
});

test('24. Построитель и изобретатель: Усиленное воплощение только к заклинаниям волшебника', () => {
  const f = inFight('evoker');
  assert.equal(last(go(f, cast('fireball', { slot: 3 })).h).total, 13);
  assert.equal(dmg(go(f, cast('fire-bolt'), 15).h, 'fire-bolt', [], 1).total, 8);
  assert.equal(go(hp(f, 10), cast('cure-wounds', { slot: 6, ...SELF }), 2).out.healed, 17);
  const mm = go(f, cast('magic-missile', { slot: 1 })).h.log.slice(-3).map((/** @type {any} */ e) => e.total);
  assert.deepEqual(mm.sort(), [2, 2, 7], 'прибавка к одному броску урона');
});

test('25. Бронник 20: вливание, вспышка гения, Душа изобретения', () => {
  const h = make('armorer');
  const plate = go(h, use('infuse-enhanced-defense', { uid: 'w0' }));
  assert.equal(plate.s.ac, 25);
  const save = go(all(h, FIGHT), { t: 'roll.save', ab: 'wis' }, 5).h;
  const id = last(save).id;
  assert.equal(go(save, use('flash-of-genius', { roll: id })).h.log.find((/** @type {any} */ e) => e.id === id).total, 19);
  // Душа изобретения: +1 за каждую настройку; сняли обруч — минус 1; 0 хитов — 1 хит ценой вливания
  assert.equal(go(h, { t: 'item.attune', uid: 'w7', on: false }).s.saves.wis.v, D(h).saves.wis.v - 1);
  const down = go(hp(all(plate.h, FIGHT), 10), { t: 'hp.damage', n: 30, type: 'fire' }).h;
  const up = go(down, use('soul-of-artifice'));
  assert.deepEqual([up.h.state.hp.cur, up.s.ac], [1, 23]);
  // Страж: перчатки БМ 6 + Инт 5
  const suit = all(h, [use('arcane-armor'), { t: 'mode.set', mode: 'armor-model', opt: 'guardian' }]);
  const fist = D(suit).attacks.find((/** @type {any} */ a) => a.with === 'thunder-gauntlets');
  assert.deepEqual([fist.hit, fist.dmg, fist.ok], [11, '1d8 + 5', undefined]);
});

test('26. Боевой кузнец и мастер боевых искусств: четыре атаки, приём на крите, защитник', () => {
  let x = inFight('battlesmith');
  x = hit(hit(x, 'w0'), 'w0');
  assert.ok(attempt(x, { t: 'attack', with: 'w0' }, 10).no);
  x = hit(hit(go(x, use('action-surge')).h, 'w0'), 'w0');
  assert.ok(attempt(x, { t: 'attack', with: 'w0' }, 10).no);
  assert.equal(dmg(hit(inFight('battlesmith'), 'w0', 20), 'w0', ['man-trip-attack'], 1, CRIT).total, 12, '2к8 + 8 и 2к8 приёма');
  const pet = go(make('battlesmith'), use('steel-defender')).s.sum[0];
  assert.deepEqual([pet.hp.max, pet.ac], [32, 15]);
});
