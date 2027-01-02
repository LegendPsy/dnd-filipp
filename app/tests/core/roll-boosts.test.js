// Усиления бросков (тред «Починить усиления бросков в левой шторке», 2026-12-13): всё, что меняет к20 проверок,
// спасбросков и атак, работает само. Поток хаоса — преимущество на следующий бросок, видно и отменяется;
// кости к броску (Благословение, Указание, Сопротивление, Порча) бросаются вместе с к20; «один раз» гаснет после
// своего броска; варианты на выбор (Улучшение характеристики, Проклятие); «после броска» — переброс, кость,
// ещё к20 (Везунчик), провал стал успехом, 20 на к20; Огонь фей и Направляющий снаряд — преимущество по цели.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { rules2014 } from '../../rules/2014/index.js';
import { makeRules } from '../../engine/format/check.js';
import { checkHero } from '../../engine/format/hero.js';
import { checkEvent, checkCommand } from '../../engine/format/messages.js';
import { apply } from '../../engine/core/apply.js';
import { derive } from '../../engine/core/derive.js';
import { rollInfo } from '../../engine/core/rolls.js';
import { offers } from '../../engine/core/offers.js';
import { FIXTURE } from '../../stand/sheet/fixture.js';
import { WIZ20 } from '../../samples/wiz20.js';

const real = rules2014();
/** @param {any[]} have @param {any[]} add */
const join = (have, add) => [...have, ...add.filter((x) => !have.some((h) => h.id === x.id))];
const rules = makeRules({
  ...real,
  races: join(FIXTURE.races, real.races || []),
  backgrounds: join(real.backgrounds || [], FIXTURE.backgrounds),
  items: join(real.items || [], FIXTURE.items),
});
/** Чародей дикой магии 5 уровня (Поток хаоса). */
const hero = () => structuredClone(FIXTURE.hero);
/** Кубик по списку (значения граней). @param {number[]} vals */
const seq = (vals) => {
  let i = 0;
  const src = () => {
    if (i >= vals.length) throw new Error(`кубиков не хватило: брошено ${i}`);
    return vals[i++] - 1;
  };
  return src;
};
/** @param {any} h @param {any} cmd @param {number[]} [vals] */
const ok = (h, cmd, vals) => {
  assert.deepEqual(checkCommand(cmd), [], cmd.t);
  const r = apply(h, cmd, rules, vals ? { src: seq(vals) } : undefined);
  assert.equal(r.no, undefined, JSON.stringify(r.no));
  for (const e of r.events) assert.deepEqual(checkEvent(e), [], e.t);
  assert.deepEqual(checkHero(r.hero, rules), []);
  return r;
};
/** @param {any} h @param {any} cmd */
const no = (h, cmd) => {
  const r = apply(h, cmd, rules);
  assert.ok(r.no, `ждал отказ: ${cmd.t}`);
  return r.no;
};
/** @param {any} r */
const last = (r) => r.hero.log.at(-1);
/** @param {any} h @param {string} id */
const has = (h, id) => (h.state.act || []).some((/** @type {any} */ a) => a.id === id);

// ——— Поток хаоса ———

test('Поток хаоса: преимущество на следующий бросок, после броска гаснет; использование тратится одно', () => {
  const r = ok(hero(), { t: 'use', act: 'tides-of-chaos' });
  assert.ok(has(r.hero, 'tides-of-chaos'), 'включено до броска');
  assert.equal(derive(r.hero, rules).res['tides-of-chaos'].left, 0);
  assert.equal(rollInfo(derive(r.hero, rules), { kind: 'skill', skill: 'stealth' }).adv, 1, 'бросок пойдёт с преимуществом');
  const s = ok(r.hero, { t: 'roll.check', ab: 'dex', skill: 'stealth' }, [3, 15]);
  assert.equal(last(s).adv, 1);
  assert.equal(last(s).nat, 15, 'взят больший к20');
  assert.ok(!has(s.hero, 'tides-of-chaos'), 'после броска погасло');
  const s2 = ok(s.hero, { t: 'roll.check', ab: 'dex' }, [7]);
  assert.equal(last(s2).adv, 0, 'следующий — обычный');
});

test('взятое на бросок и не потраченное за ночь гаснет: запас вернулся, двух преимуществ утром нет (СМ-10)', () => {
  const on = ok(hero(), { t: 'use', act: 'tides-of-chaos' }).hero;
  assert.ok(has(ok(on, { t: 'rest.short' }).hero, 'tides-of-chaos'), 'короткий отдых запаса не возвращает, и взятое остаётся');
  const r = ok(on, { t: 'rest.long' }).hero;
  assert.ok(!has(r, 'tides-of-chaos'));
  assert.equal(derive(r, rules).res['tides-of-chaos'].left, 1);
  assert.equal(rollInfo(derive(r, rules), { kind: 'skill', skill: 'stealth' }).adv, 0);
});

test('Поток хаоса: передумал до броска — отмена возвращает использование', () => {
  const r = ok(hero(), { t: 'use', act: 'tides-of-chaos' });
  const e = ok(r.hero, { t: 'act.end', id: 'tides-of-chaos' });
  assert.ok(!has(e.hero, 'tides-of-chaos'));
  assert.equal(derive(e.hero, rules).res['tides-of-chaos'].left, 1, 'использование вернулось');
  assert.ok(e.events.some((/** @type {any} */ x) => x.t === 'res.gain' && x.res === 'tides-of-chaos'));
  ok(e.hero, { t: 'use', act: 'tides-of-chaos' });
});

test('Поток хаоса: при помехе от экрана они гасят друг друга (PHB), но эффект всё равно тратится', () => {
  const r = ok(hero(), { t: 'use', act: 'tides-of-chaos' });
  const s = ok(r.hero, { t: 'roll.save', ab: 'wis', adv: -1 }, [5]);
  assert.equal(last(s).adv, 0);
  assert.ok(!has(s.hero, 'tides-of-chaos'));
});

// ——— кости к броску ———

test('Благословение: +к4 к спасброску и атаке бросается вместе с к20; к проверке — нет', () => {
  const h = ok(hero(), { t: 'eff.add', spell: 'bless', by: 'Жрец' }).hero;
  const sh = derive(h, rules);
  assert.deepEqual(sh.problems ?? [], [], 'кость в листе не ломает формулы');
  const s = ok(h, { t: 'roll.save', ab: 'wis' }, [10, 3]);
  const e = last(s);
  assert.equal(e.total, 10 + sh.saves.wis.v + 3);
  assert.deepEqual(e.plus.map((/** @type {any} */ x) => [x.d, x.v, x.neg ?? false]), [[4, 3, false]]);
  assert.match(e.plus[0].n, /Благословение/);
  const c = ok(h, { t: 'roll.check', ab: 'wis' }, [10]);
  assert.equal(last(c).plus, undefined, 'проверку Благословение не трогает');
  assert.ok(has(c.hero, 'o-bless'), 'Благословение держится, а не гаснет');
});

test('Порча на герое: −к4 к атакам и спасброскам', () => {
  const h = ok(hero(), { t: 'eff.add', spell: 'bane', by: 'Культист' }).hero;
  const sh = derive(h, rules);
  const s = ok(h, { t: 'roll.save', ab: 'con' }, [12, 4]);
  assert.equal(last(s).total, 12 + sh.saves.con.v - 4);
  assert.equal(last(s).plus[0].neg, true);
  const fb = sh.attacks.find((/** @type {any} */ a) => a.with === 'fire-bolt');
  const a = ok(h, { t: 'cast', spell: 'fire-bolt' }, [14, 2, 5]);
  const atk = a.hero.log.find((/** @type {any} */ x) => x.kind === 'attack');
  assert.equal(atk.total, 14 + fb.hit - 2, 'атака заклинанием тоже');
});

test('Указание: +к4 к одной проверке — сам не встаёт, тратится по нажатию до или после броска; спасбросок его не берёт', () => {
  const h = ok(hero(), { t: 'eff.add', spell: 'guidance', by: 'Друид' }).hero;
  // по книге игрок сам выбирает проверку: обычный бросок кость не трогает
  const c0 = ok(h, { t: 'roll.check', ab: 'wis', skill: 'perception' }, [9]);
  assert.equal(last(c0).plus, undefined, 'само не прибавилось');
  assert.ok(has(c0.hero, 'o-guidance'), 'ждёт, пока потратят');
  // после броска, пока итог не объявлен: к4 к тому же броску
  const was = last(c0).total;
  const sp = ok(c0.hero, { t: 'eff.spend', id: 'o-guidance', roll: last(c0).id }, [2]);
  const e = sp.hero.log.find((/** @type {any} */ x) => x.id === last(c0).id);
  assert.equal(e.total, was + 2);
  assert.equal(e.plus[0].v, 2);
  assert.ok(!has(sp.hero, 'o-guidance'), 'одна проверка — и всё');
  // к спасброску не прибавляется
  const s = ok(h, { t: 'roll.save', ab: 'dex' }, [9]);
  assert.equal(no(s.hero, { t: 'eff.spend', id: 'o-guidance', roll: last(s).id }).code, 'not-this');
  // до броска (лоток): эффект встаёт в бросок, кость бросается вместе с к20
  const g = ok(h, { t: 'eff.spend', id: 'o-guidance' });
  const c = ok(g.hero, { t: 'roll.check', ab: 'wis', skill: 'perception' }, [9, 3]);
  assert.equal(last(c).plus[0].v, 3);
  assert.ok(!has(c.hero, 'o-guidance'), 'потрачено');
});

test('Вдохновение барда от другого героя: кость тратит сам игрок — к атаке, проверке или спасброску, можно после броска', () => {
  assert.ok(no(hero(), { t: 'eff.add', gift: 'bardic-inspiration' }).need, 'сначала спросит кость');
  const h = ok(hero(), { t: 'eff.add', gift: 'bardic-inspiration', die: 8, by: 'Бард' }).hero;
  const a = h.state.act.find((/** @type {any} */ x) => x.id === 'o-bardic-inspiration');
  assert.equal(a.n, 'Вдохновение барда (к8)');
  assert.equal(a.left, '10 min');
  // вторая кость заменяет первую: у существа только одна
  const h2 = ok(h, { t: 'eff.add', gift: 'bardic-inspiration', die: 10 }).hero;
  assert.equal(h2.state.act.filter((/** @type {any} */ x) => x.src === 'other').length, 1);
  assert.equal(rollInfo(derive(h2, rules), { kind: 'save', ab: 'dex' }).dice.length, 0, 'в бросок само не встаёт');
  const s = ok(h2, { t: 'roll.save', ab: 'dex' }, [9]);
  assert.equal(last(s).plus, undefined);
  assert.ok(has(s.hero, 'o-bardic-inspiration'), 'бросок прошёл без кости — она ждёт');
  // под броском: предложение «Добавить» с костью к10
  const o = offers(s.hero, { t: 'fail-save', roll: last(s).id }, rules).list.find((/** @type {any} */ x) => x.kind === 'spend');
  assert.ok(o && o.can, 'предложено под броском');
  assert.equal(o.roll, '1d10');
  const r = ok(s.hero, o.cmd, [7]);
  const e = r.hero.log.find((/** @type {any} */ x) => x.id === last(s).id);
  assert.equal(e.plus[0].v, 7);
  assert.equal(e.plus[0].d, 10);
  assert.equal(e.total, last(s).total + 7);
  assert.ok(!has(r.hero, 'o-bardic-inspiration'), 'одна кость — один бросок');
  assert.equal(no(r.hero, { t: 'eff.spend', id: 'o-bardic-inspiration', roll: last(s).id }).code, 'none');
});

test('Сопротивление: к4 к спасброску по выбору, только по нажатию', () => {
  const r = ok(hero(), { t: 'eff.add', spell: 'resistance' });
  const s = ok(r.hero, { t: 'roll.save', ab: 'con' }, [8]);
  assert.equal(last(s).plus, undefined);
  const sp = ok(s.hero, { t: 'eff.spend', id: 'o-resistance', roll: last(s).id }, [4]);
  assert.equal(sp.hero.log.find((/** @type {any} */ x) => x.id === last(s).id).plus[0].v, 4);
  assert.ok(!has(sp.hero, 'o-resistance'), 'Сопротивление — один спасбросок');
});

test('Злая насмешка на герое: помеха на следующую атаку, потом гаснет; проверку не трогает', () => {
  const h = ok(hero(), { t: 'eff.add', spell: 'vicious-mockery', by: 'Бард' }).hero;
  assert.equal(h.state.act.find((/** @type {any} */ a) => a.id === 'o-vicious-mockery').left, 'roll');
  const c = ok(h, { t: 'roll.check', ab: 'str' }, [6]);
  assert.ok(has(c.hero, 'o-vicious-mockery'));
  const a = ok(c.hero, { t: 'cast', spell: 'fire-bolt' }, [4, 16, 3]);
  const atk = a.hero.log.find((/** @type {any} */ x) => x.kind === 'attack');
  assert.equal(atk.adv, -1);
  assert.ok(!has(a.hero, 'o-vicious-mockery'));
});

// ——— варианты на выбор ———

test('Улучшение характеристики: без варианта — вопрос; Кошачья грация — преимущество на проверки Ловкости', () => {
  const n = no(hero(), { t: 'eff.add', spell: 'enhance-ability' });
  assert.equal(n.code, 'need');
  assert.equal(n.need.field, 'way');
  assert.equal(n.need.words.dex, 'Кошачья грация');
  const h = ok(hero(), { t: 'eff.add', spell: 'enhance-ability', way: 'dex' }).hero;
  const sh = derive(h, rules);
  assert.equal(rollInfo(sh, { kind: 'skill', skill: 'acrobatics' }).adv, 1);
  assert.equal(rollInfo(sh, { kind: 'check', ab: 'str' }).adv, 0);
  assert.equal(rollInfo(sh, { kind: 'save', ab: 'dex' }).adv, 0, 'спасброски не трогает');
});

test('Проклятие на герое: помеха на проверки и спасброски выбранной характеристики; Разящее око — Паника пугает', () => {
  const h = ok(hero(), { t: 'eff.add', spell: 'bestow-curse', way: 'wis', by: 'Ведьма' }).hero;
  const sh = derive(h, rules);
  assert.equal(rollInfo(sh, { kind: 'save', ab: 'wis' }).adv, -1);
  assert.equal(rollInfo(sh, { kind: 'skill', skill: 'perception' }).adv, -1);
  assert.equal(rollInfo(sh, { kind: 'save', ab: 'dex' }).adv, 0);
  const e = ok(hero(), { t: 'eff.add', spell: 'eyebite', way: 'panicked' }).hero;
  assert.ok(derive(e, rules).cond.includes('frightened'));
  // а тот, кто сам накладывает, не засыпает и сосредоточение не теряет
  const w = structuredClone(WIZ20);
  if (!w.state.prep.wizard.includes('eyebite')) w.state.prep.wizard = ['eyebite', ...w.state.prep.wizard.slice(1)];
  const me = ok(w, { t: 'cast', spell: 'eyebite', slot: 6, opts: { way: 'asleep' } }).hero;
  assert.deepEqual(derive(me, rules).cond, []);
  assert.equal(me.state.conc.id, 'eyebite');
});

test('Маяк надежды: преимущество на спасброски Мудрости и от смерти; Газообразная форма — Сила, Ловкость, Телосложение', () => {
  const h = ok(hero(), { t: 'eff.add', spell: 'beacon-of-hope' }).hero;
  const sh = derive(h, rules);
  assert.equal(rollInfo(sh, { kind: 'save', ab: 'wis' }).adv, 1);
  assert.equal(rollInfo(sh, { kind: 'death' }).adv, 1);
  const g = derive(ok(hero(), { t: 'eff.add', spell: 'gaseous-form' }).hero, rules);
  for (const ab of ['str', 'dex', 'con']) assert.equal(rollInfo(g, { kind: 'save', ab }).adv, 1, ab);
});

// ——— интуиции рас: к4 к навыку сама ———

test('интуиции рас (метки драконов): к4 к своим навыкам бросается сама, в листе число не меняется', () => {
  const mark = rules.races.get('halfling')?.subs?.find((/** @type {any} */ s) => s.id === 'mark-of-healing') || null;
  const f = rules.features.get('medical-intuition')?.f;
  assert.ok(f, 'Врачебная интуиция есть');
  assert.deepEqual(f.mods, [{ k: 'skill.medicine', v: '1d4' }]);
  // к навыку — сама; кнопка только у проверки инструментом: её бросают характеристикой, лист не знает, что в руках
  assert.deepEqual(f.acts.map((/** @type {any} */ a) => [a.id, a.when, a.kinds]), [['medical-intuition-tool', 'check', ['check']]]);
  assert.ok(mark !== undefined);
  for (const [, { f: x }] of rules.features) {
    for (const m of x.mods || []) if (/^skill\./.test(m.k) && typeof m.v === 'string' && /\dd\d/.test(m.v)) assert.equal(m.v, '1d4', x.id);
  }
});

// ——— после броска ———

/** Тот же чародей, но с чертой Везунчик вместо повышения на 4 уровне. */
const lucky = () => {
  const h = hero();
  h.build.lv[3].picks.asi = { feat: 'lucky' };
  return h;
};

test('Везунчик: очко удачи — ещё к20 к проваленной проверке, берётся лучший; очки кончаются', () => {
  let h = lucky();
  assert.deepEqual(checkHero(h, rules), []);
  const r = ok(h, { t: 'roll.check', ab: 'int' }, [4]);
  const id = last(r).id;
  const list = offers(r.hero, { t: 'fail-check', roll: id }, rules).list;
  const o = list.find((x) => x.id === 'lucky-roll');
  assert.ok(o?.can, 'Везунчик предлагает себя');
  assert.equal(o?.cmd?.opts?.roll, id);
  const u = ok(r.hero, /** @type {any} */ (o).cmd, [17]);
  const e = u.hero.log.find((/** @type {any} */ x) => x.id === id);
  assert.equal(e.nat, 17);
  assert.equal(e.dice.length, 2);
  assert.equal(derive(u.hero, rules).res['luck-points'].left, 2);
  h = u.hero;
  for (let i = 0; i < 2; i++) {
    const rr = ok(h, { t: 'roll.save', ab: 'wis' }, [2]);
    h = ok(rr.hero, { t: 'use', act: 'lucky-roll', opts: { roll: last(rr).id } }, [3]).hero;
  }
  const rr = ok(h, { t: 'roll.save', ab: 'wis' }, [2]);
  assert.equal(no(rr.hero, { t: 'use', act: 'lucky-roll', opts: { roll: last(rr).id } }).code !== undefined, true, 'очков нет');
});

test('Везунчик по книге: к20 выбирает игрок — roll.take берёт другой кубик, без Везунчика нельзя', () => {
  const r = ok(lucky(), { t: 'roll.check', ab: 'int' }, [4]);
  const id = last(r).id;
  assert.equal(no(r.hero, { t: 'roll.take', roll: id, die: 0 }).code, 'not-this', 'без очка удачи выбирать не из чего');
  const u = ok(r.hero, { t: 'use', act: 'lucky-roll', opts: { roll: id } }, [17]);
  const e = () => t.hero.log.find((/** @type {any} */ x) => x.id === id);
  let t = ok(u.hero, { t: 'roll.take', roll: id, die: 0 });
  assert.equal(e().nat, 4, 'взят первый к20');
  assert.equal(e().dice[1].off, true);
  assert.equal(derive(t.hero, rules).res['luck-points'].left, 2, 'выбор очков не тратит');
  t = ok(t.hero, { t: 'roll.take', roll: id, die: 1 });
  assert.equal(e().nat, 17);
  assert.equal(no(t.hero, { t: 'roll.take', roll: id, die: 2 }).code, 'bad');
});

test('после броска: каждое умение «к своему броску» — нужного вида (переброс, кость, успех, 20)', () => {
  const want = {
    'reroll-fail': ['magical-guidance', 'indomitable', 'diamond-soul', 'fanatical-focus', 'draconic-presence', 'mm-seeking', 'unerring-accuracy'],
    'add-to-roll': ['dark-ones-own-luck', 'favored-by-the-gods', 'lucky-footwork', 'talisman-d4', 'talisman-save', 'psi-bolstered-knack', 'peerless-skill', 'flash-of-genius', 'knowledge-from-a-past-life', 'supernatural-defense'],
    'roll-pass': ['mind-sharpener', 'ring-of-evasion-p1', 'scarab-of-protection-p1', 'amulet-of-protection-from-turning-m1', 'mask-of-the-dragon-queen-l1'],
    'roll-twenty': ['stroke-of-luck'],
    lucky: ['lucky-roll'],
  };
  for (const [hook, ids] of Object.entries(want)) {
    for (const id of ids) assert.equal(rules.acts.get(id)?.a?.hook, hook, id);
  }
  // ни одного «после проваленной проверки/спасброска» без понятного вида: иначе кнопка тратит цену без результата
  // и те, что самого броска не меняют: жезл снимает то, что он впустил
  const SKIP = new Set(['arcane-deflection', 'deflecting-shroud', 'unstable-backlash', 'ruby-rod-of-asmodeus-cast-lesser-restoration', 'ruby-rod-of-asmodeus-cast-greater-restoration']);
  for (const [id, { a, owner }] of rules.acts) {
    if (owner?.kind === 'creature') continue;   // удача самого существа: его броски ведёт игрок
    const when = /** @type {string[]} */ ([]).concat(a.when ?? []);
    if (!when.some((w) => w === 'fail-check' || w === 'fail-save') || SKIP.has(id)) continue;
    assert.ok(['reroll-fail', 'add-to-roll', 'roll-pass', 'roll-twenty', 'lucky'].includes(a.hook), `${id}: нет вида «после броска»`);
  }
});

// ——— по цели ———

test('Огонь фей: атаки героя по провалившей цели с преимуществом; Направляющий снаряд — следующая после попадания', () => {
  const add = ok(ok(ok(hero(), { t: 'fight.start' }).hero, { t: 'turn.start' }).hero, { t: 'foe.add', n: 'Гоблин' });
  /** Следующий свой ход. @param {any} h */
  const next = (h) => ok(ok(h, { t: 'turn.end' }).hero, { t: 'turn.start' }).hero;
  const foe = add.hero.state.foes[0].id;
  // Направляющий снаряд — эффект на цели появляется при попадании (урон по цели) и гаснет после следующей атаки
  const h = add.hero;
  const gb = rules.spells.get('guiding-bolt');
  assert.equal(gb.eff.hit, true);
  assert.equal(gb.eff.foeAdv, true);
  const st = { ...h, state: { ...h.state, act: [...(h.state.act || []), { id: 'guiding-bolt', src: 'spell', left: '1 round', opts: { foe } }] } };
  const a = ok(st, { t: 'attack', with: 'fire-bolt', foe }, [5, 18]);
  const atk = a.hero.log.find((/** @type {any} */ x) => x.kind === 'attack');
  assert.equal(atk.adv, 1, 'с преимуществом');
  assert.ok(!has(a.hero, 'guiding-bolt'), 'преимущество ушло с атакой');
  const b = ok(next(a.hero), { t: 'attack', with: 'fire-bolt', foe }, [5]);
  assert.equal(b.hero.log.at(-1).adv, 0);
  // Огонь фей держится, пока концентрация
  const ff = { ...h, state: { ...h.state, act: [...(h.state.act || []), { id: 'faerie-fire', src: 'spell', left: '1 min', conc: true, opts: { foes: [foe] } }], conc: { id: 'faerie-fire' } } };
  const c = ok(ff, { t: 'attack', with: 'fire-bolt', foe }, [5, 18]);
  assert.equal(c.hero.log.at(-1).adv, 1);
  assert.ok(has(c.hero, 'faerie-fire'), 'Огонь фей не гаснет от атаки');
});

// ——— всё, что дают «Усиления бросков» ———

test('данные: у эффектов с «один раз» и «до броска» есть изменения бросков; варианты на выбор — с изменениями или состоянием', () => {
  for (const [id, s] of rules.spells) {
    if (s.eff?.once && !s.eff.foeAdv) assert.ok((s.eff.mods || []).length, `${id}: once без изменений`);
    for (const w of s.eff?.pick || []) assert.ok(w.mods || w.cond || w.note || w.to || w.off || w.dur || typeof s.eff.many === 'number' || s.eff.acts?.some((/** @type {any} */ a) => a.way === w.id), `${id}.${w.id}: пустой вариант`);
  }
});

// ——— До броска одним нажатием (тред «Включать усиления бросков одним нажатием», 2026-12-15) ———
const wiz = () => structuredClone(WIZ20);

test('Везунчик до броска: очко удачи — ещё один к20, берётся наибольший; отмена возвращает очко', () => {
  const r = ok(wiz(), { t: 'use', act: 'lucky-pre' });
  assert.equal(derive(r.hero, rules).res['luck-points'].left, 2);
  assert.ok(has(r.hero, 'lucky-pre'));
  const s = ok(r.hero, { t: 'roll.save', ab: 'wis' }, [4, 17]);
  assert.equal(last(s).nat, 17, 'взят наибольший из двух');
  assert.equal(last(s).luck, true);
  assert.ok(!has(s.hero, 'lucky-pre'), 'после броска погас');
  const e = ok(ok(s.hero, { t: 'use', act: 'lucky-pre' }).hero, { t: 'act.end', id: 'lucky-pre' });
  assert.equal(derive(e.hero, rules).res['luck-points'].left, 2, 'очко вернулось');
});

test('Знамение на свой бросок: выбранное число встаёт вместо к20; отмена возвращает число', () => {
  const h = wiz();
  assert.equal(no(h, { t: 'use', act: 'portent-self' }).code, 'need', 'спрашивает, какое число');
  const r = ok(h, { t: 'use', act: 'portent-self', opts: { v: 17 } });
  assert.deepEqual(r.hero.state.dice.portent, [4, 12]);
  assert.equal(no(r.hero, { t: 'use', act: 'portent-self', opts: { v: 4 } }).code, 'once');
  const s = ok(r.hero, { t: 'roll.check', ab: 'str', skill: 'athletics' }, []);
  assert.equal(last(s).nat, 17);
  assert.equal(last(s).fate, true);
  assert.ok(!has(s.hero, 'portent-self'));
  const e = ok(ok(s.hero, { t: 'use', act: 'portent-self', opts: { v: 4 } }).hero, { t: 'act.end', id: 'portent-self' });
  assert.deepEqual([...e.hero.state.dice.portent].sort((a, b) => a - b), [4, 12], 'число вернулось');
});

test('Знамение: долгий отдых бросает числа сам (прежние пропадают); решают до броска, упавший кубик не меняется', () => {
  const h = wiz();
  const rest = ok(h, { t: 'rest.long' }, Array.from({ length: 30 }, (_x, i) => 5 + (i % 3)));
  const n = rest.hero.state.dice.portent;
  assert.equal(n.length, 3, 'на 20 уровне три знамения');
  const s = ok(rest.hero, { t: 'roll.save', ab: 'dex' }, [2]);
  // кубик лёг: числом его уже не заменить, и число не тратится (PHB: «before the roll»)
  const late = no(s.hero, { t: 'use', act: 'portent', opts: { v: n[0], roll: last(s).id } });
  assert.equal(late.code, 'late');
  assert.match(late.n, /до броска/);
  assert.deepEqual(s.hero.state.dice.portent, n);
  assert.equal(no(s.hero, { t: 'use', act: 'portent', opts: { v: 99 } }).code, 'need');
  // чужой бросок: число просто уходит, бросок делает мастер или друг
  const r = ok(s.hero, { t: 'use', act: 'portent', opts: { v: n[0] } });
  assert.equal(r.hero.state.dice.portent.length, 2);
  assert.equal(r.hero.log.find((/** @type {any} */ x) => x.id === last(s).id).nat, 2, 'прежний бросок цел');
});
