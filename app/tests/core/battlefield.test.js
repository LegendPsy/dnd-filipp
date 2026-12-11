// «Поле боя» (замысел Алексея 2026-12-11) и остаток волны 2: враги пачкой с хитами и состояниями, союзники,
// внезапность, урон области каждый ход, подсказки после своего заклинания, атака по цели заранее.
// Числа по «Книге игрока» 2014: гл. 9 «Внезапность» (застигнутый врасплох в первый ход не действует и не реагирует
// до конца этого хода), «Сопротивление и уязвимость» (после всех прочих изменений, половина вниз), приложение А
// (сбитый с ног: рукопашная по нему с преимуществом, дальнобойная с помехой); гл. 3 «Ликвидация» (попадание по застигнутому
// врасплох — критическое); черта «Бдительный» (вас не застать врасплох); гл. 11 «Лунный луч» (урон при входе и в начале хода,
// спасбросок Телосложения, половина при успехе), «Малое восстановление», «Благословение» (до трёх существ ячейкой 1 круга).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { makeRules } from '../../engine/format/check.js';
import { checkHero } from '../../engine/format/hero.js';
import { checkEvent, checkCommand } from '../../engine/format/messages.js';
import { apply } from '../../engine/core/apply.js';
import { allyView } from '../../engine/core/allies.js';
import { allyOffersOf, hitPlan, moments, offers } from '../../engine/core/offers.js';
import { standInBundle, walk, blankSorcerer } from '../rules/helpers.js';
import { rules2014 } from '../../rules/2014/index.js';

const bundle = standInBundle();
const rules = makeRules(bundle);

/** @param {string} cls @param {string} sub @param {number} L */
function at(cls, sub, L) {
  /** @type {any} */
  let out = null;
  walk(sub, bundle, (lvl, hero) => { if (lvl === L) out = structuredClone(hero); }, cls);
  return out;
}

/** @param {any} hero @param {string} cls @param {string[]} ids */
function prep(hero, cls, ids) {
  const h = structuredClone(hero);
  h.state.prep = { ...(h.state.prep || {}), [cls]: ids };
  assert.deepEqual(checkHero(h, rules), []);
  return h;
}

/** @param {any} hero @param {string} id */
function arm(hero, id) {
  const h = structuredClone(hero);
  h.bag.items = [...h.bag.items.filter((/** @type {any} */ x) => x.eq !== 'main' && x.eq !== 'both'), { uid: `w-${id}`, id, eq: 'main' }];
  assert.deepEqual(checkHero(h, rules), []);
  return h;
}

/** Команды подряд; отказ — ошибка; кубики по очереди (что выпадет), остальные — единицы. @param {any} hero @param {any[]} cmds @param {number[]} [vals] */
function run(hero, cmds, vals = []) {
  let i = 0;
  const src = () => (i < vals.length ? vals[i++] - 1 : 0);
  let h = hero;
  /** @type {any} */
  let r = null;
  /** @type {any[]} */
  const events = [];
  for (const cmd of cmds) {
    assert.deepEqual(checkCommand(cmd), [], `команда ${cmd.t}`);
    r = apply(h, cmd, rules, { src });
    assert.equal(r.no, undefined, `${cmd.t}: отказ «${r.no?.n}»`);
    for (const ev of r.events) assert.deepEqual(checkEvent(ev), [], `событие ${ev.t}`);
    events.push(...r.events);
    h = r.hero;
  }
  assert.deepEqual(checkHero(h, rules), []);
  return { hero: h, out: r.out, events };
}

/** @param {any} hero @param {any} cmd */
const refuse = (hero, cmd) => {
  const r = apply(hero, cmd, rules, { src: () => 0 });
  assert.ok(r.no, `${cmd.t} должна отказать`);
  return r.no;
};

/** Последний бросок к20 в журнале. @param {any} hero */
const lastD20 = (hero) => [...hero.log].reverse().find((/** @type {any} */ e) => e.kind === 'attack');

const fighter = () => arm(at('fighter', 'champion', 3), 'longsword');
const cleric = () => prep(at('cleric', 'light-domain', 5), 'cleric', ['cure-wounds', 'lesser-restoration', 'bless', 'spirit-guardians']);

// ——— враги ———

test('враги пачкой: четыре одинаковых гоблина с хитами и КД; пачка разных; имена с номерами', () => {
  const w = fighter();
  const { hero, out } = run(w, [{ t: 'fight.start' }, { t: 'foe.add', n: 'Гоблин', count: 4, hp: 7, ac: 15 }]);
  assert.deepEqual(hero.state.foes.map((/** @type {any} */ f) => f.n), ['Гоблин 1', 'Гоблин 2', 'Гоблин 3', 'Гоблин 4']);
  assert.ok(hero.state.foes.every((/** @type {any} */ f) => f.hp.cur === 7 && f.hp.max === 7 && f.ac === 15));
  assert.equal(out.foes.length, 4);
  // ещё двое — номера продолжаются; пачка разных
  const more = run(hero, [{ t: 'foe.add', n: 'Гоблин', count: 2 }, { t: 'foe.add', list: [{ n: 'Вожак', hp: 21, ac: 17 }, { n: 'Волк', hp: 11, kind: 'beast' }] }]).hero;
  assert.deepEqual(more.state.foes.slice(4).map((/** @type {any} */ f) => f.n), ['Гоблин 5', 'Гоблин 6', 'Вожак', 'Волк']);
  assert.equal(more.state.foes[7].kind, 'beast');
  // без хитов цель живёт как прежде
  assert.equal(more.state.foes[4].hp, undefined);
  assert.equal(refuse(w, { t: 'foe.add', count: 21 }).code, 'bad');
});

test('удар по цели с хитами отнимается сам; сопротивление вдвое меньше; на 0 хитов цель падает', () => {
  const w = fighter();
  const start = run(w, [{ t: 'fight.start' }, { t: 'foe.add', n: 'Скелет', hp: 13, ac: 13 }, { t: 'foe.set', foe: 'f1', res: ['pierce'] }, { t: 'turn.start' }]).hero;
  const hit = run(start, [{ t: 'attack', with: 'longsword', foe: 'f1' }, { t: 'attack', with: 'longsword', foe: 'f1', mode: 'dmg' }], [15, 6]);
  const sum = hit.out.sum.total;
  assert.equal(hit.out.hurt.foe, 'f1');
  assert.equal(hit.hero.state.foes[0].hp.cur, 13 - sum, 'рубящий урон длинного меча — без сопротивления');
  // колющий — вдвое меньше, половина вниз
  const pierced = run(hit.hero, [{ t: 'foe.hurt', foe: 'f1', n: 5, type: 'pierce' }]);
  assert.equal(pierced.out.hurt.n, 2);
  assert.match(pierced.out.hurt.res[0], /сопротивление/);
  const down = run(pierced.hero, [{ t: 'foe.hurt', foe: 'f1', n: 99 }]);
  assert.equal(down.hero.state.foes[0].hp.cur, 0);
  assert.equal(down.hero.state.foes[0].down, true);
  // вылечили — снова на ногах
  const up = run(down.hero, [{ t: 'foe.heal', foe: 'f1', n: 4 }]).hero;
  assert.equal(up.state.foes[0].down, undefined);
  assert.equal(up.state.foes[0].hp.cur, 4);
});

test('состояния цели: сбитого с ног бьют рукопашной с преимуществом; опутанного — тоже; снять состояние', () => {
  const w = fighter();
  const h = run(w, [{ t: 'fight.start' }, { t: 'foe.add' }, { t: 'foe.cond', foe: 'f1', id: 'prone' }, { t: 'turn.start' }]).hero;
  const r = run(h, [{ t: 'attack', with: 'longsword', foe: 'f1' }], [4, 17]);
  assert.deepEqual(r.out.foeAdv, ['цель сбита с ног: рукопашная атака с преимуществом']);
  assert.equal(lastD20(r.hero).dice.length, 2, 'два к20: преимущество');
  const plan = hitPlan(h, { with: 'longsword', foe: 'f1' }, rules);
  assert.equal(plan?.adv, 1);
  const off = run(h, [{ t: 'foe.cond', foe: 'f1', id: 'prone', off: true }]).hero;
  assert.equal(off.state.foes[0].cond, undefined);
  assert.equal(refuse(off, { t: 'foe.cond', foe: 'f1', id: 'prone', off: true }).code, 'already');
});

// ——— внезапность ———

test('внезапность: застигнутый врасплох пропускает первый ход и не реагирует до его конца', () => {
  const w = fighter();
  const h = run(w, [{ t: 'fight.start', surp: true }]).hero;
  assert.equal(h.state.turn.surp, true);
  assert.equal(refuse(h, { t: 'attack', with: 'longsword' }).code, 'surprised', 'реакцией тоже нельзя');
  const my = run(h, [{ t: 'turn.start' }]);
  assert.equal(my.out.surp, true);
  const no = refuse(my.hero, { t: 'attack', with: 'longsword' });
  assert.equal(no.code, 'surprised');
  assert.equal(no.go, 'turn.end');
  const after = run(my.hero, [{ t: 'turn.end' }]).hero;
  assert.equal(after.state.turn.surp, undefined);
  // после первого хода реакция есть: провоцированная атака в чужой ход
  run(after, [{ t: 'attack', with: 'longsword' }], [10]);
});

test('черта «Бдительный»: героя нельзя застать врасплох', () => {
  const h = blankSorcerer('alert');
  h.build.race = 'human-variant';
  h.build.base = { str: 15, dex: 15, con: 14, int: 8, wis: 10, cha: 8 };
  h.build.picks = { 'variant-human-asi': { str: 1, dex: 1 }, 'variant-human-feat': 'alert', 'variant-human-skill': 'arcana', 'variant-human-language': 'elvish' };
  h.build.lv = [{ cls: 'fighter', hp: 'max', picks: { 'fighter-skills': ['athletics', 'perception'], 'fighter-style': 'defense' } }];
  const full = makeRules(rules2014());
  assert.deepEqual(checkHero(h, full), []);
  const r = apply(h, { t: 'fight.start', surp: true }, full, { src: () => 0 });
  assert.equal(r.out.alert, true);
  assert.equal(r.hero.state.turn.surp, undefined);
});

test('Ликвидация убийцы: попадание по застигнутой врасплох цели в первом раунде — критическое само', () => {
  const r = arm(at('rogue', 'assassin', 3), 'shortsword');
  const h = run(r, [{ t: 'fight.start' }, { t: 'foe.add', n: 'Часовой', hp: 11, surp: true }, { t: 'turn.start' }]).hero;
  // преимущество по тому, кто ещё не ходил — само
  const plan = hitPlan(h, { with: 'shortsword', foe: 'f1' }, rules);
  assert.equal(plan?.adv, 1);
  assert.ok(plan?.autoCrit);
  const dmg = run(h, [{ t: 'attack', with: 'shortsword', foe: 'f1' }, { t: 'attack', with: 'shortsword', foe: 'f1', mode: 'dmg' }], [12, 12]);
  assert.equal(dmg.out.autoCrit, 'assassinate-crit');
  // во втором раунде — уже не врасплох
  const r2 = run(h, [{ t: 'turn.end' }, { t: 'turn.start' }, { t: 'attack', with: 'shortsword', foe: 'f1' }, { t: 'attack', with: 'shortsword', foe: 'f1', mode: 'dmg' }], [12, 12]);
  assert.equal(r2.out.autoCrit, undefined);
});

// ——— союзники ———

test('союзник: хиты, лечение заклинанием на него; при полных хитах лечение не предлагается', () => {
  const c = cleric();
  const h = run(c, [{ t: 'ally.add', n: 'Торн', hp: 9, max: 44, ac: 18 }]).hero;
  const offs = allyOffersOf(h, 'a1', rules);
  const cure = offs.find((o) => o.id === 'cure-wounds');
  assert.ok(cure && cure.can && cure.why === 'heal');
  assert.ok(!offs.some((o) => o.id === 'lesser-restoration'), 'на нём нет состояний — снимать нечего');
  const healed = run(h, [cure.cmd]);
  const roll = [...healed.hero.log].reverse().find((/** @type {any} */ e) => e.kind === 'heal');
  assert.equal(healed.hero.state.allies[0].hp.cur, Math.min(44, 9 + roll.total));
  assert.equal(healed.out.allyHeal[0].ally, 'a1');
  const full = run(h, [{ t: 'ally.set', ally: 'a1', hp: 44 }]).hero;
  assert.ok(!allyOffersOf(full, 'a1', rules).some((o) => o.why === 'heal'));
});

test('союзник испуган и отравлен: «Малое восстановление» предлагается и снимает отравление', () => {
  const c = cleric();
  const h = run(c, [{ t: 'ally.add', n: 'Арадия', hp: 18, max: 24 }, { t: 'ally.cond', ally: 'a1', id: 'poisoned' }, { t: 'ally.cond', ally: 'a1', id: 'frightened' }]).hero;
  const lr = allyOffersOf(h, 'a1', rules).find((o) => o.id === 'lesser-restoration');
  assert.ok(lr && lr.why === 'cure');
  assert.deepEqual(lr.cure, ['poisoned']);
  const r = run(h, [lr.cmd]);
  assert.deepEqual(r.hero.state.allies[0].cond, ['frightened']);
  assert.deepEqual(r.out.allyCured, [{ ally: 'a1', ids: ['poisoned'] }]);
});

test('Благословение на двух союзников: эффект у героя с opts.allies, виден на них; кончилась концентрация — ушёл', () => {
  const c = cleric();
  const h = run(c, [{ t: 'ally.add', n: 'Торн' }, { t: 'ally.add', n: 'Мира' }, { t: 'ally.add', n: 'Ворон' }]).hero;
  assert.ok(allyOffersOf(h, 'a1', rules).some((o) => o.id === 'bless' && o.why === 'buff'));
  const b = run(h, [{ t: 'cast', spell: 'bless', slot: 1, opts: { allies: ['a1', 'a2'] } }]).hero;
  const act = b.state.act.find((/** @type {any} */ a) => a.id === 'bless');
  assert.deepEqual(act.opts.allies, ['a1', 'a2']);
  assert.equal(act.opts.self, false, 'на себя не накладывали');
  assert.deepEqual(allyView(b, rules).map((a) => a.mine.map((x) => x.n)), [['Благословение'], ['Благословение'], []]);
  // уже есть — второй раз не предлагается
  assert.ok(!allyOffersOf(b, 'a1', rules).some((o) => o.id === 'bless'));
  // целей больше, чем можно ячейкой 1 круга: себя и троих — четыре
  assert.equal(refuse(h, { t: 'cast', spell: 'bless', slot: 1, opts: { allies: ['a1', 'a2', 'a3'], self: true } }).code, 'too-many');
  const gone = run(b, [{ t: 'conc.drop' }]).hero;
  assert.deepEqual(allyView(gone, rules).map((a) => a.mine.length), [0, 0, 0]);
  // союзник ушёл — с эффекта снимается
  const left = run(b, [{ t: 'ally.off', ally: 'a1' }]).hero;
  assert.deepEqual(left.state.act.find((/** @type {any} */ a) => a.id === 'bless').opts.allies, ['a2']);
});

test('живая связь заложена: запись с live своими командами не правится', () => {
  const c = cleric();
  const h = run(c, [{ t: 'ally.add', n: 'Торн', hp: 30 }]).hero;
  h.state.allies[0].live = { hero: 'srv-1', at: '2026-12-11T23:00:00Z' };
  assert.deepEqual(checkHero(h, rules), []);
  assert.equal(refuse(h, { t: 'ally.hurt', ally: 'a1', n: 5 }).code, 'live');
});

// ——— область каждый ход ———

test('Духовные стражи: при накладывании урон не бросается, вид — при накладывании; урон области по цели с хитами', () => {
  const c = cleric();
  const h = run(c, [{ t: 'fight.start' }, { t: 'foe.add', n: 'Гуль', hp: 22 }, { t: 'turn.start' }]).hero;
  assert.equal(refuse(h, { t: 'cast', spell: 'spirit-guardians', slot: 3 }).code, 'need');
  const cast = run(h, [{ t: 'cast', spell: 'spirit-guardians', slot: 3, opts: { type: 'rad' } }]);
  assert.deepEqual(cast.out.cast.rolls, [], 'урон — когда враг войдёт или начнёт ход внутри');
  const m = moments(cast.hero, rules).find((x) => x.t === 'zone');
  assert.deepEqual(m?.zone, ['spirit-guardians']);
  // провалил спасбросок Мудрости: 3к8 излучением
  const fail = run(cast.hero, [{ t: 'zone.hit', id: 'spirit-guardians', foe: 'f1', save: 'fail' }], [5, 5, 5]);
  assert.equal(fail.out.zone.total, 15);
  assert.equal(fail.hero.state.foes[0].hp.cur, 7);
  assert.equal(fail.out.zone.by.rad, 15);
  // спасся: половина вниз
  const ok = run(cast.hero, [{ t: 'zone.hit', id: 'spirit-guardians', foe: 'f1', save: 'ok' }], [5, 5, 5]);
  assert.equal(ok.out.zone.total, 7);
  assert.equal(ok.hero.state.foes[0].hp.cur, 15);
  // спасбросок не назван — спросит
  assert.equal(refuse(cast.hero, { t: 'zone.hit', id: 'spirit-guardians', foe: 'f1' }).code, 'need');
});

// ——— после своего заклинания ———

test('подсказки после своего заклинания: умения «когда вы накладываете» без изменения самого заклинания', () => {
  const c = cleric();
  // у жреца Света таких умений нет — список пуст и не ломается
  const o = offers(c, { t: 'cast', spell: 'bless' }, rules);
  assert.ok(Array.isArray(o.list));
  assert.ok(o.list.every((x) => x.kind === 'act'));
});
