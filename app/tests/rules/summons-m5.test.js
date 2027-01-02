// Волна 4, М5: призывы, которые раньше жили словами, и общие свойства существ.
// Восставший труп (PHB 2014): скелет или зомби, 1 + 2 за круг выше 3; власть 24 часа; повторное наложение продлевает её
// до четырёх существ (+2 за круг выше 3) вместо новых. Сотворение нежити: 3 гуля на 6 круге, на 8 — 5 гулей или 2 вурдалака
// или умертвия, на 9 — 6 гулей, 3 вурдалака или умертвия, 2 мумии. Пляска смерти (XGE): прибавка модификатора к атакам и урону.
// Оживление вещей: 10 вещей на 5 круге (+2 за круг), средняя — за две, большая — за четыре, огромная — за восемь.
// Свойства существ («Бестиарий»): немагическое оружие, стойкость нежити, взрыв при смерти, натиск, тактика стаи,
// сопротивление магии.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { makeRules } from '../../engine/format/check.js';
import { derive } from '../../engine/core/derive.js';
import { apply } from '../../engine/core/apply.js';
import { standInBundle, walk } from './helpers.js';
import { checkHero } from '../../engine/format/hero.js';

const bundle = standInBundle();
const rules = makeRules(bundle);

/** @type {any} */
let base = null;
walk('circle-of-the-land', bundle, (lvl, h) => { if (lvl === 17) base = structuredClone(h); }, 'druid');
base.state.prep = { druid: ['animate-dead', 'create-undead', 'danse-macabre', 'animate-objects', 'spiritual-weapon', 'conjure-elemental', 'conjure-minor-elementals', 'conjure-animals', 'conjure-woodland-beings', 'bigbys-hand', 'giant-insect', 'phantom-steed', 'flaming-sphere', 'guardian-of-faith', 'planar-binding'] };

/** Цепочка команд; k — что «выпадает» (число − 1 на любой кости). @param {any} h @param {any[]} cmds @param {number} [k] */
function run(h, cmds, k = 0) {
  let hero = h;
  /** @type {any} */
  let last = null;
  for (const cmd of cmds) {
    last = apply(hero, cmd, rules, { src: () => k });
    assert.equal(last.no ?? null, null, `${cmd.t}: ${last.no?.n}`);
    hero = last.hero;
  }
  return { hero, out: last.out, sum: derive(hero, rules).sum };
}
const ok = (/** @type {any} */ h) => assert.deepEqual(checkHero(h, rules).filter((/** @type {string} */ x) => !x.startsWith('state.prep')), []);

test('Восставший труп: скелет или зомби, число от ячейки, власть 24 часа', () => {
  assert.equal(apply(base, { t: 'cast', spell: 'animate-dead', slot: 3 }, rules).no?.need?.field, 'creature');
  const one = run(base, [{ t: 'cast', spell: 'animate-dead', slot: 3, opts: { creature: 'skeleton' } }]);
  assert.equal(one.sum.length, 1);
  assert.deepEqual([one.sum[0].id, one.sum[0].ctrl, one.sum[0].hp.max, one.sum[0].vuln[0]], ['skeleton', '24 h', 13, 'blunt']);
  ok(one.hero);
  const five = run(base, [{ t: 'cast', spell: 'animate-dead', slot: 5, opts: { creature: 'zombie' } }]);
  assert.equal(five.sum.length, 5);
});

test('Восставший труп: новые не прогоняют прежних; повторно — продлить власть до 4 (+2 за круг); срок вышел — не слушается, но остаётся', () => {
  const a = run(base, [{ t: 'cast', spell: 'animate-dead', slot: 5, opts: { creature: 'skeleton' } }]);
  // второй раз: ядро спрашивает, поднять новых или продлить
  assert.equal(apply(a.hero, { t: 'cast', spell: 'animate-dead', slot: 3 }, rules).no?.need?.field, 'renew');
  const more = run(a.hero, [{ t: 'cast', spell: 'animate-dead', slot: 3, opts: { renew: false, creature: 'zombie' } }]);
  assert.equal(more.sum.length, 6, 'пять скелетов и новый зомби');
  // 20 часов спустя продлеваем ячейкой 3: власть над четырьмя
  const later = run(more.hero, [{ t: 'time.pass', min: 20 * 60 }]);
  assert.ok(later.sum.every((/** @type {any} */ s) => s.ctrl === '4 h'));
  const renew = run(later.hero, [{ t: 'cast', spell: 'animate-dead', slot: 3, opts: { renew: true } }]);
  assert.equal(renew.out.renewed.length, 4);
  assert.equal(renew.out.renewLeft.length, 2);
  assert.equal(renew.sum.filter((/** @type {any} */ s) => s.ctrl === '24 h').length, 4);
  // ещё 5 часов: у двоих власть кончилась — они остаются, но вне контроля и приказов не слушаются
  const wild = run(renew.hero, [{ t: 'time.pass', min: 5 * 60 }]);
  assert.equal(wild.sum.length, 6);
  const free = wild.sum.filter((/** @type {any} */ s) => s.wild);
  assert.equal(free.length, 2);
  assert.ok(free.every((/** @type {any} */ s) => s.loose && s.ctrl === undefined));
  assert.equal(apply(wild.hero, { t: 'summon.order', uid: free[0].uid }, rules).no?.code, 'loose');
  ok(wild.hero);
  // продлевать некого
  const none = run(base, [{ t: 'cast', spell: 'animate-dead', slot: 3, opts: { creature: 'skeleton' } }, { t: 'time.pass', min: 25 * 60 }]);
  assert.equal(apply(none.hero, { t: 'cast', spell: 'animate-dead', slot: 3, opts: { renew: true } }, rules).no?.code, 'none');
});

test('Сотворение нежити: гули, вурдалаки и умертвия с 8 круга, мумии с 9', () => {
  const onyx = run(base, [{ t: 'item.add', name: 'чёрный оникс 150 зм' }]).hero;
  const comp = onyx.bag.items.at(-1).uid;
  assert.equal(run(onyx, [{ t: 'cast', spell: 'create-undead', slot: 6, opts: { creature: 'ghoul', comp } }]).sum.length, 3);
  assert.equal(run(onyx, [{ t: 'cast', spell: 'create-undead', slot: 8, opts: { creature: 'ghast', comp } }]).sum.length, 2);
  assert.equal(apply(onyx, { t: 'cast', spell: 'create-undead', slot: 8, opts: { creature: 'mummy', comp } }, rules).no?.code, 'bad-creature');
  const m = run(onyx, [{ t: 'cast', spell: 'create-undead', slot: 9, opts: { creature: 'mummy', comp } }]);
  assert.deepEqual([m.sum.length, m.sum[0].hp.max, m.sum[0].props.nm && true], [2, 58, true]);
});

test('Пляска смерти: модификатор заклинателя к атакам и урону нежити; уходят с концентрацией', () => {
  const r = run(base, [{ t: 'cast', spell: 'danse-macabre', slot: 5, opts: { creature: 'skeleton' } }]);
  assert.equal(r.sum.length, 5);
  const mod = derive(base, rules).casting?.druid?.mod ?? derive(r.hero, rules).mod.wis;
  const sword = r.sum[0].attacks.find((/** @type {any} */ a) => a.with === 'skeleton-shortsword');
  assert.equal(sword.hit, 4 + mod);
  assert.match(sword.dmg[0].d, new RegExp(`^1.6 \\+ ${2 + mod}$`));
  assert.equal(run(r.hero, [{ t: 'conc.drop' }]).sum.length, 0);
});

test('Оживление вещей: сколько вещей каждого размера', () => {
  const n = (/** @type {string} */ c, /** @type {number} */ slot) => run(base, [{ t: 'cast', spell: 'animate-objects', slot, opts: { creature: c } }]).sum.length;
  assert.deepEqual([n('animated-object-tiny', 5), n('animated-object-medium', 5), n('animated-object-large', 5), n('animated-object-huge', 5)], [10, 5, 2, 1]);
  assert.deepEqual([n('animated-object-small', 6), n('animated-object-medium', 7), n('animated-object-huge', 9)], [12, 7, 2]);
});

test('Божественное оружие и Страж веры: создания заклинаний, ранить нельзя; Могучая рука — хиты как у героя', () => {
  const w = run(base, [{ t: 'cast', spell: 'spiritual-weapon', slot: 2 }]);
  assert.equal(w.sum.length, 1);
  assert.equal(w.sum[0].noHarm, true);
  assert.equal(apply(w.hero, { t: 'summon.hurt', uid: w.sum[0].uid, n: 5 }, rules).no?.code, 'no-harm');
  const g = run(base, [{ t: 'cast', spell: 'guardian-of-faith', slot: 4 }]);
  // кара стража срабатывает сама, в чужой ход тоже
  const hit = run(g.hero, [{ t: 'fight.start' }, { t: 'summon.use', uid: g.sum[0].uid, act: 'guardian-of-faith-strike' }]);
  // провал — 20, успех — 10: две кнопки, чтобы запас в 60 урона считался сам
  assert.equal(hit.out.use.save, 'dex');
  assert.equal(hit.hero.state.sum[0].pool, 20);
  const hand = run(base, [{ t: 'cast', spell: 'bigbys-hand', slot: 5 }]);
  assert.equal(hand.sum[0].hp.max, derive(base, rules).hp.max);
  assert.equal(hand.sum[0].ac, 20);
});

test('Гигантское насекомое и Призрачный скакун', () => {
  assert.equal(run(base, [{ t: 'cast', spell: 'giant-insect', slot: 4, opts: { creature: 'giant-wasp' } }]).sum.length, 5);
  const st = run(base, [{ t: 'cast', spell: 'phantom-steed', slot: 3 }]);
  assert.deepEqual([st.sum[0].kind, st.sum[0].hp.max, st.sum[0].speed.walk], ['steed', 1, 100]);
  assert.equal(run(st.hero, [{ t: 'summon.hurt', uid: st.sum[0].uid, n: 1 }]).sum.length, 0, 'любой урон — исчезает');
});

test('немагическое оружие: ядро спрашивает, магический ли удар; немагический — половина', () => {
  const r = run(base, [{ t: 'cast', spell: 'conjure-elemental', slot: 5, opts: { creature: 'earth-elemental' } }]);
  const uid = r.sum[0].uid;
  assert.equal(apply(r.hero, { t: 'summon.hurt', uid, n: 20, type: 'slash' }, rules).no?.need?.field, 'magic');
  assert.equal(run(r.hero, [{ t: 'summon.hurt', uid, n: 20, type: 'slash', magic: false }]).out.taken, 10);
  assert.equal(run(r.hero, [{ t: 'summon.hurt', uid, n: 20, type: 'slash', magic: true }]).out.taken, 20);
  // огонь не спрашивает
  assert.equal(run(r.hero, [{ t: 'summon.hurt', uid, n: 20, type: 'fire' }]).out.taken, 20);
  assert.equal(r.sum[0].props.nm && true, true);
});

test('стойкость нежити: зомби на 0 хитов спасается Телосложением Сл 5 + урон; излучение и крит — нет', () => {
  const r = run(base, [{ t: 'cast', spell: 'animate-dead', slot: 3, opts: { creature: 'zombie' } }]);
  const uid = r.sum[0].uid;
  // 22 хита, урон 23: Сл 28; к20 = 20 (+3) = 23 — провал
  const fall = run(r.hero, [{ t: 'summon.hurt', uid, n: 23, type: 'slash', magic: true, crit: false }], 19);
  assert.deepEqual([fall.out.fort.dc, fall.out.fort.ok, fall.sum.length], [28, false, 0]);
  // урон 22 ровно: Сл 27 — тоже провал; урон до нуля небольшой сначала
  const hurt = run(r.hero, [{ t: 'summon.hurt', uid, n: 20, type: 'slash', magic: true }]);
  const keep = run(hurt.hero, [{ t: 'summon.hurt', uid, n: 5, type: 'slash', magic: true, crit: false }], 19);
  assert.deepEqual([keep.out.fort.dc, keep.out.fort.ok, keep.sum[0].hp.cur], [10, true, 1]);
  const rad = run(hurt.hero, [{ t: 'summon.hurt', uid, n: 5, type: 'rad' }], 19);
  assert.equal(rad.out.fort, undefined);
  assert.equal(rad.sum.length, 0);
  const crit = run(hurt.hero, [{ t: 'summon.hurt', uid, n: 5, type: 'slash', magic: true, crit: true }], 19);
  assert.equal(crit.sum.length, 0);
});

test('взрыв при смерти: магматический мефит бросает 2к6 огня, спасбросок Ловкости Сл 11, половина', () => {
  const r = run(base, [{ t: 'cast', spell: 'conjure-minor-elementals', slot: 4, opts: { creature: 'magma-mephit' } }]);
  const s = r.sum[0];
  const dead = run(r.hero, [{ t: 'summon.hurt', uid: s.uid, n: 100, type: 'cold' }], 2);
  assert.deepEqual([dead.out.burst.save, dead.out.burst.dc, dead.out.burst.half, dead.out.burst.rolls.length], ['dex', 11, true, 1]);
  assert.equal(dead.hero.log.find((/** @type {any} */ e) => e.id === dead.out.burst.rolls[0]).total, 6);
});

test('натиск кабана: пробежал 20 футов — ещё 1к6 и спасбросок Силы Сл 11; тактика стаи волка — преимущество, если союзник рядом', () => {
  const b = run(base, [{ t: 'cast', spell: 'conjure-animals', slot: 3, opts: { creature: 'boar' } }]);
  const uid = b.sum[0].uid;
  const plain = run(b.hero, [{ t: 'summon.attack', uid, with: 'boar-tusk', mode: 'dmg' }]);
  assert.equal(plain.out.rolls.length, 1);
  assert.equal(plain.out.charge, undefined);
  const charge = run(b.hero, [{ t: 'summon.attack', uid, with: 'boar-tusk', mode: 'dmg', charge: true }]);
  assert.equal(charge.out.rolls.length, 2);
  assert.deepEqual([charge.out.charge.save, charge.out.charge.dc, charge.out.charge.cond], ['str', 11, ['prone']]);
  const w = run(base, [{ t: 'cast', spell: 'conjure-animals', slot: 3, opts: { creature: 'wolf' } }]);
  const wu = w.sum[0].uid;
  const ask = run(w.hero, [{ t: 'summon.attack', uid: wu, with: 'wolf-bite' }]);
  assert.deepEqual(ask.out.attack.ask, ['near']);
  const near = run(w.hero, [{ t: 'summon.attack', uid: wu, with: 'wolf-bite', near: true }]);
  assert.equal(near.hero.log.at(-1).adv, 1);
});

test('цель боя: атака призванного видит состояния цели, урон отнимается сам', () => {
  const w = run(base, [{ t: 'cast', spell: 'conjure-animals', slot: 3, opts: { creature: 'wolf' } }, { t: 'foe.add', hp: 30, ac: 12 }]);
  const foe = w.hero.state.foes[0].id;
  const uid = w.sum[0].uid;
  const prone = run(w.hero, [{ t: 'foe.cond', foe, id: 'prone' }, { t: 'summon.attack', uid, with: 'wolf-bite', near: false, foe }]);
  assert.equal(prone.hero.log.at(-1).adv, 1, 'цель сбита с ног — рукопашная с преимуществом');
  const dmg = run(w.hero, [{ t: 'summon.attack', uid, with: 'wolf-bite', mode: 'dmg', foe }], 3);
  const total = dmg.out.rolls.reduce((/** @type {number} */ n, /** @type {string} */ id) => n + dmg.hero.log.find((/** @type {any} */ e) => e.id === id).total, 0);
  assert.equal(total, 2 * 4 + 2, 'укус волка 2к4 + 2, на костях по 4');
  assert.equal(dmg.hero.state.foes[0].hp.cur, 30 - total);
});

test('сопротивление магии: дриада спасается от заклинания с преимуществом; парализованный проваливает Ловкость', () => {
  const r = run(base, [{ t: 'cast', spell: 'conjure-woodland-beings', slot: 4, opts: { creature: 'dryad' } }]);
  const uid = r.sum[0].uid;
  const s = run(r.hero, [{ t: 'summon.save', uid, ab: 'wis', dc: 15, magic: true }], 10);
  assert.equal(s.hero.log.at(-1).adv, 1);
  const plain = run(r.hero, [{ t: 'summon.save', uid, ab: 'wis', dc: 15 }], 10);
  assert.equal(plain.hero.log.at(-1).adv, 0);
  const par = run(r.hero, [{ t: 'summon.cond', uid, id: 'paralyzed' }, { t: 'summon.save', uid, ab: 'dex', dc: 5 }], 19);
  assert.deepEqual([par.out.save.ok, par.out.save.auto], [false, true]);
});

test('Планарные узы: небожитель, элементаль, фея или исчадие; власть по кругу ячейки; заклинание кончилось — существо остаётся', () => {
  const gem = run(base, [{ t: 'item.add', name: 'алмаз 1000 зм' }]);
  const comp = gem.hero.bag.items.at(-1).uid;
  const r = run(gem.hero, [{ t: 'cast', spell: 'planar-binding', slot: 6, opts: { creature: 'earth-elemental', comp } }]);
  assert.deepEqual([r.sum.length, r.sum[0].ctrl], [1, '10 d']);
  // сутки прошли: само заклинание (24 часа) кончилось, а служба по ячейке 6 идёт дальше
  const day = run(r.hero, [{ t: 'time.pass', min: 25 * 60 }]);
  assert.deepEqual([day.sum.length, day.sum[0].ctrl, day.sum[0].loose], [1, '215 h', false]);
  assert.equal(apply(gem.hero, { t: 'cast', spell: 'planar-binding', slot: 5, opts: { creature: 'wolf', comp } }, rules).no?.code, 'bad-creature');
});
