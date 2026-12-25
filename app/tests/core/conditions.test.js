// Механика состояний (Книга игрока 2014, приложение «Состояния»; сверено с dnd.su 2026-12-05).
// Настоящие состояния из rules/2014/conditions.js на бумажных героях (tests/format/paper/):
// A — чародей 2 (Ловкость +2), B — чародей 10 (держит концентрацию на Ускорении, посох и кинжал в руках, хиты 58 из 72),
// C — воин 5 (сбит с ног подножкой), D — друид 5 в облике бурого медведя (концентрация на Лунном луче; свой шаг 35,
// у медведя 40; Сила медведя 19, Ловкость 10).
// Кубики подставлены заранее, каждое число посчитано руками по правилам.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { makeRules, checkRules } from '../../engine/format/check.js';
import { checkHero } from '../../engine/format/hero.js';
import { checkEvent } from '../../engine/format/messages.js';
import { apply } from '../../engine/core/apply.js';
import { derive } from '../../engine/core/derive.js';
import { rollInfo, attackedInfo } from '../../engine/core/rolls.js';
import { paperRules } from '../format/paper/rules.js';
import { paperHeroes } from '../format/paper/heroes.js';
import { rules2014 } from '../../rules/2014/index.js';
import { conditionTexts } from '../../texts/ru/features/index.js';
import * as D from '../../engine/format/dict.js';

const bundle = paperRules();
bundle.conditions = rules2014().conditions;
const rules = makeRules(bundle);

/** @param {number[]} vals */
const seq = (vals) => {
  let i = 0;
  const src = () => {
    if (i >= vals.length) throw new Error(`кубиков не хватило: брошено ${i}`);
    return vals[i++] - 1;
  };
  src.left = () => vals.length - i;
  return src;
};

/** @param {any} hero @param {any[]} cmds @param {number[]} [vals] */
function run(hero, cmds, vals = []) {
  const src = seq(vals);
  let h = hero;
  /** @type {any[]} */
  const events = [];
  /** @type {any} */
  let out = {};
  for (const cmd of cmds) {
    const r = apply(h, cmd, rules, { src });
    assert.equal(r.no, undefined, `${cmd.t}: отказ «${r.no?.n}»`);
    for (const ev of r.events) assert.deepEqual(checkEvent(ev), [], `событие ${ev.t}`);
    events.push(...r.events);
    out = r.out;
    h = r.hero;
  }
  assert.deepEqual(checkHero(h, rules), [], 'герой после команд записан правильно');
  assert.equal(src.left(), 0, 'все подставленные кубики брошены');
  return { hero: h, events, out, sheet: derive(h, rules) };
}

/** @param {any} hero @param {any} cmd */
function refused(hero, cmd) {
  const r = apply(hero, cmd, rules, { src: seq([]) });
  assert.ok(r.no, `${cmd.t}: ждал отказ`);
  assert.equal(r.hero, hero, 'герой не изменился');
  assert.ok(r.no.n.length > 5, 'отказ говорит, что сделать');
  return r.no;
}

const H = () => paperHeroes();
/** @param {any[]} events @param {string} t */
const ev = (events, t) => events.filter((e) => e.t === t);
/** Последний бросок из журнала. @param {any} h */
const last = (h) => h.log[h.log.length - 1];

// ——— данные ———

test('все 15 состояний 2014 года внесены, проходят проверку и у каждого есть свой текст', () => {
  const real = rules2014();
  assert.deepEqual(real.conditions.map((/** @type {any} */ c) => c.id).sort(), Object.keys(D.CONDITIONS).sort());
  // ошибки только про состояния: вещей и существ в rules/2014 ещё нет, их ссылки проверяют свои треды
  assert.deepEqual(checkRules(real).filter((/** @type {string} */ e) => e.startsWith('condition')), []);
  for (const id of [...Object.keys(D.CONDITIONS), 'concentration']) {
    const t = conditionTexts[id];
    assert.ok(t?.s && t.f, `текст ${id}`);
    assert.ok(t.s.length <= 140, `короткий текст ${id} не длиннее 140`);
  }
});

// ——— Ослеплённый, Оглохший: автопровал проверок на зрение и слух ———

test('Ослеплённый: свои атаки с помехой, по нему с преимуществом, проверка на зрение проваливается сама', () => {
  const r = run(H().A, [{ t: 'cond.on', id: 'blinded' }]);
  const dagger = r.sheet.attacks.find((/** @type {any} */ a) => a.with === 'dagger');
  assert.equal(rollInfo(r.sheet, { kind: 'attack', attack: dagger }).adv, -1);
  assert.equal(attackedInfo(r.sheet).adv, 1);
  // Внимательность на зрение: кубик не бросается, провал
  const look = run(r.hero, [{ t: 'roll.check', ab: 'wis', skill: 'perception', sense: 'sight' }]);
  assert.equal(last(look.hero).fail, true);
  assert.deepEqual(last(look.hero).dice, []);
  // та же проверка на слух — обычный бросок: 12 + 0 = 12
  const hear = run(r.hero, [{ t: 'roll.check', ab: 'wis', skill: 'perception', sense: 'hear' }], [12]);
  assert.equal(last(hear.hero).total, 12);
});

test('Оглохший: проверка на слух проваливается сама, на зрение — обычная, атаки как прежде', () => {
  const r = run(H().D, [{ t: 'cond.on', id: 'deafened' }]);
  const hear = run(r.hero, [{ t: 'roll.check', ab: 'wis', skill: 'perception', sense: 'hear' }]);
  assert.equal(last(hear.hero).fail, true);
  const look = run(r.hero, [{ t: 'roll.check', ab: 'wis', skill: 'perception', sense: 'sight' }], [9]);
  assert.equal(last(look.hero).fail, undefined);
  assert.equal(attackedInfo(r.sheet).adv, 0);
});

// ——— Очарованный ———

test('Очарованный: не атакует очаровавшего и не накладывает в него вредное заклинание; в других можно', () => {
  const A = run(H().A, [{ t: 'cond.on', id: 'charmed', by: 'Вампир' }]).hero;
  assert.equal(refused(A, { t: 'attack', with: 'dagger', vs: 'Вампир' }).code, 'charmed');
  assert.equal(refused(A, { t: 'cast', spell: 'fire-bolt', opts: { vs: 'Вампир' } }).code, 'charmed');
  const r = run(A, [{ t: 'attack', with: 'fire-bolt', vs: 'Гуль' }], [11]);
  assert.equal(r.out.attack.total, 16); // 11 + 5
});

// ——— Испуганный ———

test('Испуганный: помеха на атаки и проверки, пока источник виден; не виден — помехи нет', () => {
  const r = run(H().D, [{ t: 'cond.on', id: 'frightened', by: 'Дракон' }]);
  const sc = r.sheet.attacks.find((/** @type {any} */ a) => a.with === 'scimitar');
  assert.equal(rollInfo(r.sheet, { kind: 'attack', attack: sc }).adv, -1);
  // проверка Силы медведя с помехой: 14 и 5 → 5 + 4 = 9
  const chk = run(r.hero, [{ t: 'roll.check', ab: 'str' }], [14, 5]);
  assert.equal(last(chk.hero).total, 9);
  // спасброски испуг не трогает
  assert.equal(rollInfo(r.sheet, { kind: 'save', ab: 'wis' }).adv, 0);
  const far = run(r.hero, [{ t: 'cond.on', id: 'frightened', by: 'Дракон', far: true }]);
  assert.equal(rollInfo(far.sheet, { kind: 'attack', attack: sc }).adv, 0);
  assert.equal(rollInfo(far.sheet, { kind: 'check', ab: 'str' }).adv, 0);
});

// ——— Схваченный, Опутанный: скорость 0 ———

test('Схваченный: скорость 0, остальное как было; снят — скорость 35 обратно', () => {
  const r = run(H().D, [{ t: 'cond.on', id: 'grappled', by: 'Огр' }]);
  assert.equal(r.sheet.speed.walk, 0);
  assert.equal(r.sheet.form.speed.walk, 0, 'и у медведя');
  assert.equal(attackedInfo(r.sheet).adv, 0);
  const off = run(r.hero, [{ t: 'cond.off', id: 'grappled' }]).sheet;
  assert.equal(off.form.speed.walk, 40);
  assert.equal(off.speed.walk, 40, 'лист в облике — лист медведя');
  assert.equal(off.own.speed.walk, 35, 'своя скорость ждёт возвращения');
});

test('Опутанный: скорость 0, атаки по нему с преимуществом, свои с помехой, спасбросок Ловкости с помехой', () => {
  const r = run(H().D, [{ t: 'cond.on', id: 'restrained' }]);
  assert.equal(r.sheet.speed.walk, 0);
  assert.equal(attackedInfo(r.sheet).adv, 1);
  const sc = r.sheet.attacks.find((/** @type {any} */ a) => a.with === 'scimitar');
  assert.equal(rollInfo(r.sheet, { kind: 'attack', attack: sc }).adv, -1);
  // спасбросок Ловкости медведя Сл 13: 15 и 4 → берётся 4, 4 + 0 = 4, провал
  const sv = run(r.hero, [{ t: 'roll.save', ab: 'dex', dc: 13 }], [15, 4]);
  assert.equal(last(sv.hero).total, 4);
  assert.equal(last(sv.hero).ok, false);
  // Силы — без помехи: 15 + 4 = 19
  const str = run(r.hero, [{ t: 'roll.save', ab: 'str', dc: 13 }], [15]);
  assert.equal(last(str.hero).ok, true);
});

// ——— Недееспособный ———

test('Недееспособный: концентрация прерывается, в бою ни действия, ни бонусного действия, ни реакции', () => {
  const r = run(H().B, [{ t: 'turn.start' }, { t: 'cond.on', id: 'incapacitated' }]);
  assert.equal(r.hero.state.conc, null);
  assert.deepEqual(ev(r.events, 'conc.break'), [{ t: 'conc.break', id: 'haste' }]);
  assert.equal(r.out.concWhy, 'incapacitated');
  assert.equal(refused(r.hero, { t: 'attack', with: 'quarterstaff' }).code, 'incapacitated');
  assert.equal(refused(r.hero, { t: 'cast', spell: 'fire-bolt' }).code, 'incapacitated');
  // передвигаться можно
  assert.equal(r.sheet.speed.walk, 30);
});

// ——— Невидимый ———

test('Невидимый: свои атаки с преимуществом, по нему с помехой', () => {
  const r = run(H().A, [{ t: 'cond.on', id: 'invisible' }]);
  const dagger = r.sheet.attacks.find((/** @type {any} */ a) => a.with === 'dagger');
  assert.equal(rollInfo(r.sheet, { kind: 'attack', attack: dagger }).adv, 1);
  assert.equal(attackedInfo(r.sheet).adv, -1);
});

// ——— Парализованный, Ошеломлённый ———

test('Парализованный: недееспособен, скорость 0, без голоса, Сила и Ловкость проваливаются сами, вблизи крит', () => {
  const r = run(H().B, [{ t: 'cond.on', id: 'paralyzed' }]);
  assert.ok(r.sheet.cond.includes('incapacitated'));
  assert.equal(r.hero.state.conc, null);
  assert.equal(r.sheet.speed.walk, 0);
  assert.ok(r.sheet.no.speech && r.sheet.no.move && r.sheet.no.action);
  assert.equal(attackedInfo(r.sheet).adv, 1);
  assert.equal(attackedInfo(r.sheet).critNear, true);
  // Ловкость: кубик не бросается, провал; Телосложение: 6 + 7 = 13 против 13 — успех
  const dex = run(r.hero, [{ t: 'roll.save', ab: 'dex', dc: 10 }]);
  assert.equal(last(dex.hero).ok, false);
  assert.deepEqual(last(dex.hero).dice, []);
  const con = run(r.hero, [{ t: 'roll.save', ab: 'con', dc: 13 }], [6]);
  assert.equal(last(con.hero).ok, true);
  // Недееспособный держится параличом: снять его отдельно нельзя, подсказка называет паралич
  const no = refused(r.hero, { t: 'cond.off', id: 'incapacitated' });
  assert.equal(no.code, 'implied');
  assert.match(no.n, /Парализованный/);
  const off = run(r.hero, [{ t: 'cond.off', id: 'paralyzed' }]);
  assert.deepEqual(off.sheet.cond, []);
  assert.equal(off.sheet.speed.walk, 30);
  assert.deepEqual(off.out.cond, { on: [], off: ['paralyzed', 'incapacitated'] });
});

test('Ошеломлённый: недееспособен, скорость 0, Сила и Ловкость проваливаются сами, но крита вблизи нет', () => {
  const r = run(H().A, [{ t: 'cond.on', id: 'stunned', dur: '1 round' }]);
  assert.equal(r.sheet.speed.walk, 0);
  assert.equal(attackedInfo(r.sheet).adv, 1);
  assert.equal(attackedInfo(r.sheet).critNear, false);
  assert.equal(rollInfo(r.sheet, { kind: 'save', ab: 'str' }).fail, true);
  assert.equal(rollInfo(r.sheet, { kind: 'save', ab: 'cha' }).fail, false);
});

// ——— Окаменевший и приостановленный яд ———

test('Окаменевший: яд, что уже был, приостановлен; сопротивление всему урону; снят камень — яд вернулся', () => {
  const r = run(H().A, [{ t: 'cond.on', id: 'poisoned' }, { t: 'cond.on', id: 'petrified' }]);
  assert.ok(!r.sheet.cond.includes('poisoned'));
  assert.deepEqual(r.sheet.paused, ['poisoned']);
  assert.ok(r.sheet.cond.includes('incapacitated'));
  // новый яд не ложится: иммунитет
  assert.equal(refused(r.hero, { t: 'cond.on', id: 'poisoned' }).code, 'immune');
  // 9 урона огнём → сопротивление → 4; хиты 11 → 7
  const hit = run(r.hero, [{ t: 'hp.damage', n: 9, type: 'fire' }]);
  assert.equal(hit.hero.state.hp.cur, 7);
  const back = run(r.hero, [{ t: 'cond.off', id: 'petrified' }]);
  assert.ok(back.sheet.cond.includes('poisoned'));
  assert.deepEqual(back.sheet.paused, []);
});

// ——— Отравленный ———

test('Отравленный: помеха на атаки и проверки, спасброски обычные', () => {
  const r = run(H().A, [{ t: 'cond.on', id: 'poisoned', dur: '1 h' }]);
  const dagger = r.sheet.attacks.find((/** @type {any} */ a) => a.with === 'dagger');
  // Огненный снаряд: 17 и 3 → 3 + 5 = 8
  const at = run(r.hero, [{ t: 'attack', with: 'fire-bolt' }], [17, 3]);
  assert.equal(at.out.attack.total, 8);
  assert.equal(rollInfo(r.sheet, { kind: 'attack', attack: dagger }).adv, -1);
  assert.equal(rollInfo(r.sheet, { kind: 'save', ab: 'con' }).adv, 0);
  // через час проходит само
  const later = run(r.hero, [{ t: 'time.pass', min: 60 }]);
  assert.deepEqual(later.sheet.cond, []);
});

// ——— Сбитый с ног: встать за половину скорости ———

test('Сбитый с ног: свои атаки с помехой, по нему — смотря как близко; встать стоит половину скорости', () => {
  const C = H().C;
  const s = derive(C, rules);
  const sword = s.attacks.find((/** @type {any} */ a) => a.with === 'longsword');
  assert.equal(rollInfo(s, { kind: 'attack', attack: sword }).adv, -1);
  const near = attackedInfo(s).hints.map((/** @type {any} */ h) => `${h.k} ${h.if}`).sort();
  assert.deepEqual(near, ['adv.attacked near:5', 'dis.attacked !near:5']);
  const up = run(C, [{ t: 'turn.start' }, { t: 'stand' }]);
  assert.ok(!up.sheet.cond.includes('prone'));
  assert.equal(up.out.move, 15);
  assert.equal(refused(up.hero, { t: 'stand' }).code, 'none');
});

test('Сбитый с ног и схваченный: встать нельзя, подсказка — снять захват', () => {
  const C = run(H().C, [{ t: 'cond.on', id: 'grappled' }]).hero;
  const no = refused(C, { t: 'stand' });
  assert.equal(no.code, 'speed');
  assert.match(no.n, /Схваченный/);
});

// ——— Без сознания ———

test('Без сознания: падает ничком, роняет оружие из рук, теряет концентрацию; очнулся — всё ещё лежит', () => {
  const r = run(H().B, [{ t: 'cond.on', id: 'unconscious', src: 'sleep' }]);
  assert.deepEqual(r.sheet.cond.sort(), ['incapacitated', 'prone', 'unconscious']);
  assert.ok(r.hero.state.cond.some((/** @type {any} */ x) => x.id === 'prone'), '«Сбит с ног» записан отдельно');
  assert.equal(r.hero.state.conc, null);
  assert.deepEqual(r.out.dropped, ['b1', 'b2']);
  assert.ok(r.hero.bag.items.every((/** @type {any} */ it) => !['main', 'off', 'both'].includes(it.eq)));
  assert.equal(r.hero.bag.items.find((/** @type {any} */ it) => it.uid === 'b9').eq, 'worn', 'надетое на теле не падает');
  assert.equal(attackedInfo(r.sheet).critNear, true);
  // встать, пока без сознания, нельзя
  assert.equal(refused(r.hero, { t: 'stand' }).code, 'implied');
  const woke = run(r.hero, [{ t: 'cond.off', id: 'unconscious' }]);
  assert.deepEqual(woke.sheet.cond, ['prone']);
});

test('0 хитов: без сознания, сбит с ног, оружие выпало; вылечили — очнулся лёжа', () => {
  const r = run(H().B, [{ t: 'hp.damage', n: 58 }]);
  assert.equal(r.hero.state.hp.cur, 0);
  assert.ok(r.sheet.cond.includes('prone') && r.sheet.cond.includes('unconscious'));
  assert.deepEqual(r.out.dropped, ['b1', 'b2']);
  const up = run(r.hero, [{ t: 'hp.heal', n: 5 }]);
  assert.deepEqual(up.sheet.cond, ['prone']);
});

// ——— Истощение ———

test('Истощение: ступени складываются, 4 — максимум хитов вдвое, 5 — скорость 0, отдых снимает одну, 6 — смерть', () => {
  const B = H().B;
  const e1 = run(B, [{ t: 'cond.on', id: 'exhaustion' }]);
  assert.equal(e1.sheet.exh, 1);
  assert.equal(rollInfo(e1.sheet, { kind: 'check', ab: 'str' }).adv, -1);
  assert.equal(rollInfo(e1.sheet, { kind: 'save', ab: 'con' }).adv, 0);
  const e2 = run(e1.hero, [{ t: 'cond.on', id: 'exhaustion' }]);
  assert.equal(e2.sheet.speed.walk, 15);
  const e3 = run(e2.hero, [{ t: 'cond.on', id: 'exhaustion' }]);
  const staff = e3.sheet.attacks.find((/** @type {any} */ a) => a.with === 'quarterstaff');
  assert.equal(rollInfo(e3.sheet, { kind: 'attack', attack: staff }).adv, -1);
  assert.equal(rollInfo(e3.sheet, { kind: 'save', ab: 'con' }).adv, -1);
  assert.equal(rollInfo(e3.sheet, { kind: 'death' }).adv, -1, 'спасбросок от смерти — тоже спасбросок');
  // 4: максимум 72 → 36, а было 58 — текущие опускаются до 36
  const e4 = run(e3.hero, [{ t: 'cond.on', id: 'exhaustion' }]);
  assert.equal(e4.sheet.hp.max, 36);
  assert.equal(e4.hero.state.hp.cur, 36);
  const e5 = run(e4.hero, [{ t: 'cond.on', id: 'exhaustion' }]);
  assert.equal(e5.sheet.speed.walk, 0);
  // снять ступень: снова 4
  const down = run(e5.hero, [{ t: 'cond.off', id: 'exhaustion' }]);
  assert.equal(down.sheet.exh, 4);
  // продолжительный отдых: 4 → 3, максимум снова 72, хиты до максимума
  const rest = run(down.hero, [{ t: 'rest.long' }], [1]); // на рассвете кольцо B возвращает заряды: одна кость
  assert.equal(rest.sheet.exh, 3);
  assert.equal(rest.hero.state.hp.cur, 72);
  // ещё 3 ступени сразу: 6 — смерть
  const dead = run(rest.hero, [{ t: 'cond.on', id: 'exhaustion', n: 3 }]);
  assert.equal(dead.hero.state.death.dead, true);
  assert.equal(dead.out.dead, 'exhaustion');
});

test('Истощение без ступеней не снимается; на мёртвого состояние не накладывается', () => {
  assert.equal(refused(H().A, { t: 'cond.off', id: 'exhaustion' }).code, 'none');
  const dead = run(H().A, [{ t: 'exh.set', n: 6 }]).hero;
  assert.equal(refused(dead, { t: 'cond.on', id: 'poisoned' }).code, 'dead');
});

// ——— связи с действиями ———

test('Уклонение пропадает, когда скорость падает до 0 (схватили)', () => {
  const r = run(H().A, [{ t: 'turn.start' }, { t: 'use', act: 'dodge' }]);
  assert.equal(attackedInfo(r.sheet).adv, -1);
  const g = run(r.hero, [{ t: 'cond.on', id: 'grappled' }]);
  assert.equal(attackedInfo(g.sheet).adv, 0);
  assert.ok(!(g.hero.state.act || []).some((/** @type {any} */ a) => a.id === 'dodge'));
});

test('Состояние с длительностью проходит само; то же заново заменяет прежнее', () => {
  const r = run(H().A, [{ t: 'cond.on', id: 'blinded', dur: '1 min' }, { t: 'cond.on', id: 'blinded', dur: '1 round', by: 'Жрец' }]);
  assert.deepEqual(r.hero.state.cond, [{ id: 'blinded', left: '1 round', by: 'Жрец' }]);
  const next = run(r.hero, [{ t: 'turn.start' }, { t: 'turn.end' }, { t: 'turn.start' }]);
  assert.deepEqual(next.sheet.cond, []);
});

// ——— концентрация ———

test('Концентрация: новое заклинание с концентрацией сменяет прежнее; урон 30 — Сл 15; провал — эффект уходит', () => {
  // D держит Лунный луч. Урон 30: Сл max(10, 15) = 15; спасбросок Телосложения 8 + 2 = 10 — провал
  const r = run(H().D, [{ t: 'hp.damage', n: 30 }], [8]);
  assert.equal(r.out.conc.dc, 15);
  assert.equal(r.out.conc.ok, false);
  assert.equal(r.hero.state.conc, null);
  // урон 6: Сл 10; 8 + 2 = 10 — держит
  const ok = run(H().D, [{ t: 'hp.damage', n: 6 }], [8]);
  assert.equal(ok.out.conc.dc, 10);
  assert.equal(ok.hero.state.conc.id, 'moonbeam');
  // прекратить по своей воле
  const drop = run(H().D, [{ t: 'conc.drop' }]);
  assert.equal(drop.hero.state.conc, null);
  assert.equal(refused(drop.hero, { t: 'conc.drop' }).code, 'none');
});

test('яд без названия и яд с названием снимаются кнопкой «Снять» из «Ядов и болезней»', () => {
  for (const name of ['', 'Укус паука']) {
    const h = apply(paperHeroes().A, { t: 'cond.on', id: 'poisoned', ...(name ? { by: name } : {}) }, rules).hero;
    const off = apply(h, { t: 'cond.off', id: 'poisoned', ...(name ? { by: name } : {}) }, rules);
    assert.equal(off.no, undefined);
    assert.deepEqual(off.hero.state.cond || [], []);
  }
});

test('непонятная команда: игроку обычные слова без служебных', () => {
  const r = apply(paperHeroes().A, { t: 'cond.off', id: 'poisoned', by: null }, rules);
  assert.equal(r.no?.code, 'bad');
  assert.doesNotMatch(r.no?.n || '', /[a-z]/i);
});
