// Две дырки ядра (Книга игрока 2014): сопротивление «немагическому» и «атакам оружием» (Каменная кожа,
// Защита от оружия) и «Высвободиться из захвата» (глава 9, «Захват»: состязание, ничья — всё как было).
// Бумажные герои (tests/format/paper/):
// A — чародей 2 (Ловкость +2), B — чародей 10 (держит концентрацию на Ускорении, посох и кинжал в руках, хиты 58 из 72),
// C — воин 5 (сбит с ног подножкой), D — друид 5 в облике бурого медведя (концентрация на Лунном луче; свой шаг 35,
// у медведя 40; Сила медведя 19, Ловкость 10).
// Кубики подставлены заранее, каждое число посчитано руками по правилам.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { makeRules } from '../../engine/format/check.js';
import { checkHero } from '../../engine/format/hero.js';
import { checkEvent } from '../../engine/format/messages.js';
import { apply } from '../../engine/core/apply.js';
import { derive } from '../../engine/core/derive.js';
import { paperRules } from '../format/paper/rules.js';
import { paperHeroes } from '../format/paper/heroes.js';
import { rules2014 } from '../../rules/2014/index.js';

const bundle = paperRules();
const r14 = rules2014();
bundle.conditions = r14.conditions;
// настоящие «Каменная кожа» и «Защита от оружия» из rules/2014 (их условия vs:nonmagical и vs:weapon-attack)
bundle.spells = [...bundle.spells, ...r14.spells.filter((/** @type {any} */ s) => s.id === 'stoneskin' || s.id === 'blade-ward')];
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
/** Последний бросок из журнала. @param {any} h */
const last = (h) => h.log[h.log.length - 1];

/** Чародей A (2 ур., 11 хитов из 14, сопротивление огню) под действующим заклинанием на себе. @param {any} act @param {boolean} [conc] */
function withSpell(act, conc) {
  const h = H().A;
  h.state.act = [...(h.state.act || []), act];
  if (conc) h.state.conc = { id: act.id, slot: act.slot };
  return h;
}
const stone = () => withSpell({ id: 'stoneskin', src: 'spell', slot: 4, left: '60 min', conc: true, opts: { self: true } }, true);
const ward = () => withSpell({ id: 'blade-ward', src: 'spell', slot: 0, left: '1 round' });

// ——— Каменная кожа: сопротивление немагическому дробящему, колющему и рубящему ———

test('Каменная кожа: ядро спрашивает, был ли удар магическим, и без ответа урон не считает', () => {
  const no = refused(stone(), { t: 'hp.damage', n: 10, type: 'slash' });
  assert.equal(no.code, 'need');
  assert.equal(no.need.field, 'magic');
});

test('Каменная кожа: немагический рубящий 10 → 5; магический 10 → 10', () => {
  // урон 5 → концентрация Сл 10: к20 = 15 + Телосложение
  const a = run(stone(), [{ t: 'hp.damage', n: 10, type: 'slash', magic: false }], [15]);
  assert.equal(a.out.taken, 5);
  assert.equal(a.hero.state.hp.cur, 6);
  assert.equal(a.events.find((/** @type {any} */ e) => e.t === 'hp.hit').res, 'res');
  const b = run(stone(), [{ t: 'hp.damage', n: 10, type: 'slash', magic: true }], [15]);
  assert.equal(b.out.taken, 10);
  assert.equal(b.hero.state.hp.cur, 1);
});

test('Каменная кожа не спрашивает про огонь и урон без вида: там условие ни при чём', () => {
  const a = run(stone(), [{ t: 'hp.damage', n: 10, type: 'fire' }], [15]);
  assert.equal(a.out.taken, 5); // своё сопротивление огню у A
  const b = run(stone(), [{ t: 'hp.damage', n: 4 }], [15]);
  assert.equal(b.out.taken, 4);
});

test('без Каменной кожи рубящий урон про магию не спрашивает', () => {
  const r = run(H().A, [{ t: 'hp.damage', n: 6, type: 'slash' }]);
  assert.equal(r.out.taken, 6);
});

// ——— Защита от оружия: сопротивление урону от атак оружием ———

test('Защита от оружия: спрашивает, была ли атака оружием; оружием 9 → 4, заклинанием колющий 9 → 9', () => {
  assert.equal(refused(ward(), { t: 'hp.damage', n: 9, type: 'pierce' }).need.field, 'weapon');
  assert.equal(run(ward(), [{ t: 'hp.damage', n: 9, type: 'pierce', weapon: true }]).out.taken, 4);
  assert.equal(run(ward(), [{ t: 'hp.damage', n: 9, type: 'pierce', weapon: false }]).out.taken, 9);
  // магическое оружие тоже оружие: Защите от оружия всё равно, магический ли удар
  assert.equal(run(ward(), [{ t: 'hp.damage', n: 9, type: 'pierce', weapon: true, magic: true }]).out.taken, 4);
});

// ——— Высвободиться из захвата ———

const grabbed = () => run(H().A, [{ t: 'cond.on', id: 'grappled', by: 'Огр' }]).hero;

test('Захват: Акробатика 11 + 2 = 13 против 13 — ничья, захват держится', () => {
  const r = run(grabbed(), [{ t: 'use', act: 'escape', opts: { skill: 'acrobatics', vs: 13 } }], [11]);
  assert.equal(r.out.escape.total, 13);
  assert.equal(r.out.escape.won, false);
  assert.ok(r.sheet.cond.includes('grappled'));
  assert.equal(r.sheet.speed.walk, 0);
});

test('Захват: Акробатика 12 + 2 = 14 против 13 — вырвался, скорость вернулась', () => {
  const r = run(grabbed(), [{ t: 'use', act: 'escape', opts: { skill: 'acrobatics', vs: 13 } }], [12]);
  assert.equal(r.out.escape.won, true);
  assert.ok(!r.sheet.cond.includes('grappled'));
  assert.equal(r.sheet.speed.walk, 30);
  assert.ok(r.events.some((/** @type {any} */ e) => e.t === 'cond.off' && e.id === 'grappled'));
});

test('Захват: Атлетика A = 5 − 1 = 4; без итога схватившего бросок идёт, решает мастер', () => {
  const r = run(grabbed(), [{ t: 'use', act: 'escape', opts: { skill: 'athletics' } }], [5]);
  assert.equal(r.out.escape.total, 4);
  assert.equal(r.out.escape.won, undefined);
  assert.ok(r.out.escape.n.length > 10);
  assert.ok(r.sheet.cond.includes('grappled'));
});

test('Захват: без выбора навыка ядро спрашивает; не схваченному вырываться не из чего', () => {
  const no = refused(grabbed(), { t: 'use', act: 'escape' });
  assert.equal(no.code, 'need');
  assert.deepEqual(no.need.from, ['athletics', 'acrobatics']);
  assert.equal(refused(H().A, { t: 'use', act: 'escape', opts: { skill: 'athletics' } }).code, 'none');
});

test('Захват: в облике медведя Атлетика зверя (Сила 19 → +4): 10 + 4 = 14 против 12 — вырвался', () => {
  const D = run(H().D, [{ t: 'cond.on', id: 'grappled' }]).hero;
  // D в бою: вырываться можно только в свой ход, и это действие
  assert.equal(refused(D, { t: 'use', act: 'escape', opts: { skill: 'athletics', vs: 12 } }).code, 'not-my-turn');
  const r = run(D, [{ t: 'turn.start' }, { t: 'use', act: 'escape', opts: { skill: 'athletics', vs: 12 } }], [10]);
  assert.equal(r.out.escape.total, 14);
  assert.equal(r.out.escape.won, true);
  // действие потрачено: Уклонение в этот ход уже нельзя
  assert.ok(refused(r.hero, { t: 'use', act: 'dodge' }));
});

test('Захват: Ошеломлённый (значит, Недееспособный) вырываться не может — это действие; автопровала проверки в книге нет', () => {
  // SRD 5.1, «Недееспособный»: «не может совершать действия и реакции» — и только; проверка против захвата сама не проваливается
  const h = run(grabbed(), [{ t: 'cond.on', id: 'stunned' }]).hero;
  const r = apply(h, { t: 'use', act: 'escape', opts: { skill: 'athletics', vs: 1 } }, rules, {});
  assert.equal(r.no?.code, 'incapacitated');
  assert.ok(!derive(h, rules).hints.some((/** @type {any} */ x) => x.k === 'check.fail' && x.ask.includes('vs:grapple')));
});
