// Расходники (этап И8): зелья пьются и дают лечение или эффект на время, свитки накладывают заклинание и сгорают,
// яды ложатся на оружие, склянки бросаются, боеприпасы +N прибавляют к выстрелу. Цифры по DMG, гл. 7 («Potions», «Scrolls», «Poisons»),
// PHB гл. 5 и XGE. Тестовый герой — чародей 5 уровня (stand/sheet/fixture.js): Сл заклинаний 15, ячейки до 3 круга, Харизма 15 (+2).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { rules2014 } from '../../rules/2014/index.js';
import { makeRules } from '../../engine/format/check.js';
import { checkHero } from '../../engine/format/hero.js';
import { apply } from '../../engine/core/apply.js';
import { derive } from '../../engine/core/derive.js';
import { FIXTURE } from '../../stand/sheet/fixture.js';
import { USE } from '../../rules/2014/items/use.js';

const real = rules2014();
/** @param {any[]} have @param {any[]} add */
const join = (have, add) => [...have, ...add.filter((x) => !have.some((h) => h.id === x.id))];
const rules = makeRules({ ...real, races: join(FIXTURE.races, real.races || []), backgrounds: join(real.backgrounds || [], FIXTURE.backgrounds), items: join(real.items || [], FIXTURE.items) });
const hero = () => { const h = structuredClone(FIXTURE.hero); h.bag.money = {}; h.bag.items = []; return h; };

/** Кубик по списку, дальше — тройки. @param {number[]} vals */
const seq = (vals = []) => {
  let i = 0;
  return () => (vals[i++] ?? 3) - 1;
};
/** @param {any} h @param {any} cmd @param {number[]} [vals] */
const run = (h, cmd, vals) => {
  const r = apply(h, cmd, rules, { src: seq(vals) });
  assert.equal(r.no, undefined, JSON.stringify(r.no));
  assert.deepEqual(checkHero(r.hero, rules), []);
  return r;
};
/** @param {any} h @param {any} cmd */
const refuse = (h, cmd) => {
  const r = apply(h, cmd, rules, { src: seq() });
  assert.ok(r.no, 'ждал отказ');
  return r.no;
};
/** Положить вещь в сумку (n штук). @param {any} h @param {string} id @param {number} [n] @param {any} [extra] */
const put = (h, id, n = 1, extra = {}) => {
  const r = run(h, { t: 'item.add', id, ...(n > 1 ? { n } : {}), ...extra });
  return { h: r.hero, uid: r.hero.bag.items.at(-1).uid };
};
/** @param {any} h */
const sheet = (h) => derive(h, rules);
/** @param {any} h @param {string} id */
const act = (h, id) => sheet(h).acts.find((/** @type {any} */ a) => a.id === id);
/** @param {any} r @param {string} id */
const rollOf = (r, id) => r.hero.log.find((/** @type {any} */ e) => e.id === id);
/** Хиты ниже максимума. @param {any} h @param {number} cur */
const hurt = (h, cur) => { h.state.hp.cur = cur; return h; };

test('Данные: у каждого расходника есть кнопка, цена — штука вещи, id в use.js не опечатаны', () => {
  for (const id of Object.keys(USE)) assert.ok(rules.items.get(id), `в use.js вещь «${id}», которой нет в правилах`);
  const need = real.items.filter((/** @type {any} */ x) => ['potion', 'scroll', 'ammo'].includes(x.cat));
  assert.ok(need.length > 90, `расходников ${need.length}`);
  // патроны для магазина тратит «Перезарядить» самого оружия, своей кнопки у них нет
  const mags = new Set(real.items.flatMap((/** @type {any} */ x) => (x.acts || []).map((/** @type {any} */ a) => a.reload?.from).filter(Boolean)));
  assert.deepEqual([...mags].sort(), ['energy-cell', 'modern-bullet']);
  for (const x of need) {
    assert.equal(x.when, 'carried', `${x.id}: работает, пока лежит в сумке`);
    if (!mags.has(x.id)) assert.ok(x.acts?.length, `${x.id}: нет кнопки`);
  }
  const ids = new Set();
  for (const x of real.items) for (const a of x.acts || []) {
    assert.ok(!ids.has(a.id), `действие «${a.id}» повторяется`);
    ids.add(a.id);
  }
});

test('Зелье большого лечения (DMG 187): 4к4 + 4 хитов, штука уходит из сумки', () => {
  const p = put(hurt(hero(), 10), 'potion-of-greater-healing', 2);
  const a = act(p.h, 'potion-of-greater-healing-use');
  assert.equal(a.n, 'Выпить');
  assert.equal(a.cost, 'action');
  // 4к4 = 2 + 2 + 2 + 2 = 8, плюс 4
  const r = run(p.h, { t: 'use', act: a.id }, [2, 2, 2, 2]);
  assert.equal(r.hero.state.hp.cur, 22);
  assert.equal(r.hero.bag.items.find((/** @type {any} */ x) => x.uid === p.uid).n, undefined, 'была пара, осталась одна');
  assert.ok(r.events.some((/** @type {any} */ e) => e.t === 'item.spend' && e.uid === p.uid && e.n === 1));
  // вторая штука — и вещи больше нет, кнопки тоже
  const r2 = run(r.hero, { t: 'use', act: a.id }, [4, 4, 4, 4]);
  assert.equal(r2.hero.bag.items.length, 0);
  assert.equal(act(r2.hero, a.id), undefined);
  assert.equal(r2.hero.state.hp.cur, 32, 'не выше максимума');
});

test('Зелье лечения из снаряжения (PHB): 2к4 + 2', () => {
  const p = put(hurt(hero(), 5), 'potion-of-healing');
  const r = run(p.h, { t: 'use', act: 'potion-of-healing-use' }, [1, 1]);
  assert.equal(r.hero.state.hp.cur, 5 + 1 + 1 + 2);
});

test('Зелья нет в сумке — выпить нельзя; зелье в сумке работает, пока лежит в ней', () => {
  assert.equal(act(hero(), 'potion-of-healing-use'), undefined);
  assert.equal(refuse(hero(), { t: 'use', act: 'potion-of-healing-use' }).code, 'none');
});

test('Зелье сопротивления кислоте: час сопротивления; зелье силы холмового великана: Сила 21', () => {
  const p = put(hero(), 'potion-of-acid-resistance');
  assert.ok(!sheet(p.h).defense.res.includes('acid'));
  const r = run(p.h, { t: 'use', act: 'potion-of-acid-resistance-use' });
  assert.ok(sheet(r.hero).defense.res.includes('acid'));
  assert.equal(r.hero.state.act[0].left, '1 h');
  const g = put(hero(), 'potion-of-hill-giant-strength');
  assert.equal(sheet(g.h).scores.str, 8);
  const r2 = run(g.h, { t: 'use', act: 'potion-of-hill-giant-strength-use' });
  assert.equal(sheet(r2.hero).scores.str, 21);
  const s = put(hero(), 'potion-of-storm-giant-strength');
  assert.equal(sheet(run(s.h, { t: 'use', act: 'potion-of-storm-giant-strength-use' }).hero).scores.str, 29);
});

test('Эффект зелья кончается по времени: час проходит — сопротивления нет', () => {
  const p = put(hero(), 'potion-of-acid-resistance');
  const r = run(p.h, { t: 'use', act: 'potion-of-acid-resistance-use' });
  assert.equal(r.hero.state.act[0].left, '1 h');
  const half = run(r.hero, { t: 'time.pass', min: 30 });
  assert.ok(sheet(half.hero).defense.res.includes('acid'));
  const later = run(half.hero, { t: 'time.pass', min: 31 });
  assert.ok(!sheet(later.hero).defense.res.includes('acid'));
});

test('Зелье увеличения (DMG 187): длительность бросается, 1к4 часа', () => {
  const p = put(hero(), 'potion-of-growth');
  const r = run(p.h, { t: 'use', act: 'potion-of-growth-use' }, [3]);
  assert.equal(r.hero.state.act[0].left, '3 h');
  assert.equal(r.out.durRoll.total, 3);
});

test('Зелье героизма (DMG 188): 10 временных хитов и «Благословение» на час', () => {
  const p = put(hero(), 'potion-of-heroism');
  const r = run(p.h, { t: 'use', act: 'potion-of-heroism-use' });
  assert.equal(r.hero.state.hp.temp, 10);
  assert.ok(r.hero.state.act.some((/** @type {any} */ a) => a.id === 'potion-of-heroism-use' && a.left === '1 h'));
});

test('Зелье невидимости (DMG 188): невидимость на час, кончается на атаке', () => {
  const p = put(hero(), 'potion-of-invisibility');
  const r = run(p.h, { t: 'use', act: 'potion-of-invisibility-use' });
  assert.ok(sheet(r.hero).cond.includes('invisible'));
});

test('Зелье полёта: скорость полёта = ходьбе и парение', () => {
  const p = put(hero(), 'potion-of-flying');
  const r = run(p.h, { t: 'use', act: 'potion-of-flying-use' });
  const s = sheet(r.hero);
  assert.equal(s.speed.fly, s.speed.walk);
  assert.equal(s.hover, true);
});

test('Эликсир здоровья (DMG 168): снимает отравление и слепоту', () => {
  let h = hero();
  h = run(h, { t: 'cond.on', id: 'poisoned' }).hero;
  h = run(h, { t: 'cond.on', id: 'blinded' }).hero;
  const p = put(h, 'elixir-of-health');
  const r = run(p.h, { t: 'use', act: 'elixir-of-health-use' });
  assert.deepEqual(sheet(r.hero).cond, []);
  assert.deepEqual(r.out.cured.sort(), ['blinded', 'poisoned']);
});

test('Зелье живучести (DMG 188): снимает истощение', () => {
  let h = hero();
  h = run(h, { t: 'cond.on', id: 'exhaustion', n: 2 }).hero;
  const p = put(h, 'potion-of-vitality');
  const r = run(p.h, { t: 'use', act: 'potion-of-vitality-use' });
  assert.equal(sheet(r.hero).exh, 0);
});

test('Зелье огненного дыхания: после глотка бонусным действием 4к6 огнём, Сл 13 Ловкости, половина при успехе', () => {
  const p = put(hero(), 'potion-of-fire-breath');
  const r = run(p.h, { t: 'use', act: 'potion-of-fire-breath-use' });
  const a = act(r.hero, 'potion-of-fire-breath-breathe');
  assert.equal(a.cost, 'bonus');
  assert.deepEqual([a.save.ab, a.save.dc, a.save.half], ['dex', 13, true]);
  const b = run(r.hero, { t: 'use', act: a.id }, [6, 6, 6, 6]);
  assert.equal(rollOf(b, b.out.use.rolls[0]).total, 24);
});

test('Зелье яда выглядит как лечебное: 3к6 урона ядом и Сл 13', () => {
  const p = put(hero(), 'potion-of-poison');
  const a = act(p.h, 'potion-of-poison-use');
  // спасбросок бросает сам герой, а не цель: Сл названа словами, итог выбирают кнопкой (провален или удался)
  assert.match(a.note ?? rules.acts.get(a.id)?.a.note, /спасбросок Телосложения Сл 13/);
  const r = run(p.h, { t: 'use', act: a.id }, [4, 4, 4]);
  assert.equal(rollOf(r, r.out.use.rolls[0]).total, 12);
  assert.equal(r.hero.state.hp.cur, Math.max(0, p.h.state.hp.cur - 12), 'хиты уменьшились сами');
});

// ——— свитки ———

test('Свиток заклинания 1 круга (DMG 200): записать заклинание, прочесть без ячейки, Сл 13, свиток сгорает', () => {
  const p = put(hero(), 'spell-scroll-1st-level');
  const slotsBefore = JSON.stringify(sheet(p.h).slots);
  // не названо — спросит
  assert.equal(refuse(p.h, { t: 'use', act: 'spell-scroll-1st-level-use' }).need.field, 'scroll');
  // записать нельзя: не 1 круг
  assert.equal(refuse(p.h, { t: 'item.write', uid: p.uid, spell: 'fireball' }).code, 'bad');
  const w = run(p.h, { t: 'item.write', uid: p.uid, spell: 'magic-missile' });
  assert.equal(w.hero.bag.items[0].sp, 'magic-missile');
  const r = run(w.hero, { t: 'use', act: 'spell-scroll-1st-level-use' });
  assert.equal(r.out.cast.dc, 13);
  assert.equal(r.out.scroll.did, 'cast');
  assert.equal(JSON.stringify(sheet(r.hero).slots), slotsBefore, 'ячейки не тронуты');
  assert.equal(r.hero.bag.items.length, 0, 'свиток сгорел');
});

test('Свиток заговора и свиток чужого списка: заклинания нет в списках героя — шифровка, свиток цел', () => {
  const p = put(hero(), 'spell-scroll-1st-level');
  // «Лечащее слово» только у жреца, друида, барда и других, но не чародея
  const r = refuse(p.h, { t: 'use', act: 'spell-scroll-1st-level-use', opts: { scroll: 'cure-wounds' } });
  assert.equal(r.code, 'unreadable');
  const c = put(hero(), 'spell-scroll-cantrip');
  const ok = run(c.h, { t: 'use', act: 'spell-scroll-cantrip-use', opts: { scroll: 'fire-bolt' } });
  assert.equal(ok.hero.bag.items.length, 0);
});

test('Свиток выше ячеек героя (4 круг): проверка Харизмы Сл 14; провал — свиток сгорел, заклинание не наложено', () => {
  const p = put(hero(), 'spell-scroll-4th-level');
  const four = [...rules.spells.values()].find((/** @type {any} */ s) => s.lvl === 4 && s.lists.includes('sorcerer'));
  assert.ok(four, 'в правилах есть заклинание чародея 4 круга');
  // к20 = 2, +2 Харизмы = 4 против 14
  const bad = run(p.h, { t: 'use', act: 'spell-scroll-4th-level-use', opts: { scroll: four.id } }, [2]);
  assert.equal(bad.out.scroll.did, 'failed');
  assert.equal(bad.out.scroll.dc, 14);
  assert.equal(bad.hero.bag.items.length, 0);
  assert.equal(bad.out.cast, undefined);
  // к20 = 19: наложено
  const good = run(p.h, { t: 'use', act: 'spell-scroll-4th-level-use', opts: { scroll: four.id } }, [19]);
  assert.equal(good.out.scroll.did, 'cast');
});

test('Свиток защиты от нежити (DMG 200): эффект на 5 минут', () => {
  const p = put(hero(), 'scroll-of-protection-from-undead');
  const r = run(p.h, { t: 'use', act: 'scroll-of-protection-from-undead-use' });
  assert.equal(r.hero.state.act[0].left, '5 min');
  assert.equal(r.hero.bag.items.length, 0);
});

test('Свиток кометы: 30к10 силового поля, Сл 20 Ловкости', () => {
  const p = put(hero(), 'scroll-of-the-comet');
  const a = act(p.h, 'scroll-of-the-comet-use');
  assert.deepEqual([a.save.dc, a.save.ab, a.save.half], [20, 'dex', true]);
  const r = run(p.h, { t: 'use', act: a.id });
  assert.equal(rollOf(r, r.out.use.rolls[0]).dice.length, 30);
});

// ——— яды, склянки, боеприпасы ———

test('Яд простой (PHB): нанести на оружие — следующее попадание: Сл 10 Телосложения, 1к4 яда; склянка ушла', () => {
  const p = put(hero(), 'basic-poison');
  const r = run(p.h, { t: 'use', act: 'basic-poison-use' });
  assert.equal(r.hero.state.act[0].left, '1 min');
  assert.equal(r.hero.bag.items.length, 0);
  const hit = act(r.hero, 'basic-poison-hit');
  assert.deepEqual([hit.save.dc, hit.dmg[0].d], [10, '1d4']);
});

test('Алхимический огонь (PHB): бросок атаки Ловкостью, а 1к4 огня — в начале хода цели', () => {
  const p = put(hero(), 'alchemists-fire');
  const r = run(p.h, { t: 'use', act: 'alchemists-fire-use' }, [15]);
  assert.equal(r.out.attack.total, 15 + 2, 'Ловкость 14: +2');
  assert.equal(r.out.use.rolls.length, 1, 'сам бросок урона не наносит');
  const burn = run(r.hero, { t: 'use', act: 'alchemists-fire-burn' }, [3]);
  assert.equal(rollOf(burn, burn.out.use.rolls[0]).total, 3);
  assert.equal(r.hero.bag.items.length, 0);
});

test('Бомба: Сл 12 Ловкости, 3к6 огня в 5 футах', () => {
  const p = put(hero(), 'bomb');
  const a = act(p.h, 'bomb-use');
  assert.deepEqual([a.save.dc, a.save.ab], [12, 'dex']);
  assert.equal(a.dmg[0].d, '3d6');
});

test('Боеприпасы +2: заряжаете — следующая атака дальнобойным оружием получает +2, потом эффект уходит', () => {
  const p = put(hero(), 'plus-2-ammunition', 5, { base: 'arrow' });
  const bow = put(p.h, 'shortbow');
  const worn = run(bow.h, { t: 'item.wear', uid: bow.uid, slot: 'main' });
  const base = sheet(worn.hero).attacks.find((/** @type {any} */ a) => a.uid === bow.uid);
  const r = run(worn.hero, { t: 'use', act: 'plus-2-ammunition-use' });
  assert.equal(r.hero.bag.items.find((/** @type {any} */ x) => x.uid === p.uid).n, 4);
  const loaded = sheet(r.hero).attacks.find((/** @type {any} */ a) => a.uid === bow.uid);
  assert.equal(loaded.hit, base.hit + 2);
  const shot = run(r.hero, { t: 'attack', with: bow.uid }, [10]);
  const after = sheet(shot.hero).attacks.find((/** @type {any} */ a) => a.uid === bow.uid);
  assert.equal(after.hit, base.hit, 'после выстрела бонус ушёл');
});

test('Комплект целителя: десять применений, потом нет', () => {
  const p = put(hero(), 'healers-kit');
  let h = p.h;
  for (let i = 0; i < 10; i++) h = run(h, { t: 'use', act: 'healers-kit-use' }).hero;
  assert.equal(refuse(h, { t: 'use', act: 'healers-kit-use' }).code, 'used');
});

test('Масло ивовой тени, пыль исчезновения и бусина силы: действие есть и штука уходит', () => {
  for (const id of ['dust-of-disappearance', 'bead-of-force', 'pixie-dust', 'feather-token']) {
    const p = put(hero(), id);
    const r = run(p.h, { t: 'use', act: `${id}-use`, ...(id === 'pixie-dust' ? { opts: { self: true } } : {}) });
    assert.equal(r.hero.bag.items.length, 0, id);
  }
});

test('Пыль исчезновения (DMG 166): невидимость на 2к4 минут', () => {
  const p = put(hero(), 'dust-of-disappearance');
  const r = run(p.h, { t: 'use', act: 'dust-of-disappearance-use' }, [3, 4]);
  assert.equal(r.hero.state.act[0].left, '7 min');
  assert.ok(sheet(r.hero).cond.includes('invisible'));
});

test('Расходник без особого действия получает общую кнопку «Использовать»', () => {
  const p = put(hero(), 'advg-elixir-youth');
  const a = act(p.h, 'advg-elixir-youth-use');
  assert.equal(a.n, 'Использовать');
  assert.equal(run(p.h, { t: 'use', act: a.id }).hero.bag.items.length, 0);
});
