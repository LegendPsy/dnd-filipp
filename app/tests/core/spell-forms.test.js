// Единый облик для заклинаний (волна 1 списка механик): Превращение и Истинный полиморф на себя, Изменение формы.
// Облик живёт по тем же правилам, что Дикий облик (хиты облика, лишний урон — герою), но держится заклинанием:
// концентрация прервалась — облик уходит; хиты облика кончились — уходит и заклинание.
// По «Книге игрока» 2014: Превращение (стр. 266) — тело и ум зверя, ПО не выше уровня; Изменение формы (стр. 274) — свой ум, заклинания можно.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { makeRules } from '../../engine/format/check.js';
import { checkHero } from '../../engine/format/hero.js';
import { apply } from '../../engine/core/apply.js';
import { derive } from '../../engine/core/derive.js';
import { standInBundle, walk } from '../rules/helpers.js';

const bundle = standInBundle();
const rules = makeRules(bundle);

/** @param {string} cls @param {string} sub @param {number} L */
function at(cls, sub, L) {
  /** @type {any} */
  let out = null;
  walk(sub, bundle, (lvl, hero) => { if (lvl === L) out = structuredClone(hero); }, cls);
  return out;
}

/** @param {any} h @param {any} cmd @param {number[]} [vals] */
function go(h, cmd, vals = []) {
  let i = 0;
  const r = apply(h, cmd, rules, { src: () => (vals[i++] ?? 1) - 1 });
  if (!r.no) assert.deepEqual(checkHero(r.hero, rules), [], `${cmd.t}: герой записан правильно`);
  return r;
}

/** Волшебник-преобразователь 10 уровня: «Перевёртыш» даёт Превращение без ячейки раз до короткого отдыха. */
const transmuter = () => at('wizard', 'school-of-transmutation', 10);
const poly = (/** @type {any} */ o) => ({ t: 'cast', spell: 'polymorph', via: 'res', opts: { self: true, ...o } });

test('Превращение на себя: сначала спрашивает зверя, потом облик держится концентрацией', () => {
  const h = transmuter();
  const ask = go(h, poly({}));
  assert.equal(ask.no?.code, 'need');
  assert.equal(ask.no.need.field, 'creature');
  assert.match(ask.no.need.n, /до 1$/, 'Перевёртыш: зверь с опасностью не выше 1, какой бы ни был уровень');
  assert.ok(ask.no.need.from.includes('brown-bear'));
  assert.ok(!ask.no.need.from.includes('fire-elemental'), 'только звери');
  const r = go(h, poly({ creature: 'brown-bear' }));
  assert.equal(r.no, undefined);
  assert.deepEqual(r.hero.state.form, { id: 'brown-bear', via: 'polymorph', hp: { cur: 34, temp: 0 } });
  assert.equal(r.hero.state.conc.id, 'polymorph');
  assert.ok(r.events.some((e) => e.t === 'form.in'));
});

test('Превращение: ум зверя и без своих владений; заклинаний в облике нет', () => {
  const r = go(transmuter(), poly({ creature: 'brown-bear' }));
  const s = derive(r.hero, rules);
  assert.equal(s.form.kind, 'poly');
  // бурый медведь: Сила 19, Интеллект 2, Мудрость 13, Харизма 7
  assert.deepEqual(s.form.scores, { str: 19, dex: 10, con: 16, int: 2, wis: 13, cha: 7 });
  assert.equal(s.form.saves.int.prof, false, 'спасбросок Интеллекта волшебника не остаётся');
  assert.equal(s.form.saves.int.v, -4);
  assert.equal(s.flags.castForm, false);
  assert.equal(go(r.hero, { t: 'cast', spell: 'shield', via: 'slot' }).no?.code, 'form');
});

test('Превращение не в зверя — отказ со словами', () => {
  const no = go(transmuter(), poly({ creature: 'fire-elemental' }));
  assert.equal(no.no?.code, 'form-type');
  assert.match(no.no.n, /зверь/);
});

test('хиты облика кончились: облик уходит вместе с заклинанием, лишний урон — герою', () => {
  const r = go(transmuter(), poly({ creature: 'brown-bear' }));
  const hp0 = r.hero.state.hp.cur;
  const d = go(r.hero, { t: 'hp.damage', n: 40, type: 'slash' });
  assert.equal(d.no, undefined);
  assert.equal(d.hero.state.form, null);
  assert.equal(d.hero.state.conc, null, 'концентрация ушла');
  assert.ok(!(d.hero.state.act || []).some((/** @type {any} */ a) => a.id === 'polymorph'));
  assert.equal(d.hero.state.hp.cur, hp0 - 6, '40 − 34 = 6 урона герою');
});

test('концентрация прервана — облик уходит; «вернуть облик» прерывает концентрацию без действия', () => {
  const r = go(transmuter(), poly({ creature: 'brown-bear' }));
  const drop = go(r.hero, { t: 'conc.drop' });
  assert.equal(drop.no, undefined);
  assert.equal(drop.hero.state.form, null);
  assert.ok(drop.events.some((e) => e.t === 'form.out'));
  const fight = go(go(r.hero, { t: 'fight.start' }).hero, { t: 'turn.start' }).hero;
  const back = go(fight, { t: 'form.leave' });
  assert.equal(back.no, undefined);
  assert.equal(back.hero.state.form, null);
  assert.equal(back.hero.state.conc, null);
  assert.ok(!back.hero.state.turn.used?.bonus, 'бонусное действие не потрачено');
});

test('Изменение формы: свой ум, заклинания можно, нежить и конструкты нельзя', () => {
  const d = at('druid', 'circle-of-the-moon', 17);
  d.state.prep = { druid: ['shapechange'] };
  const withJade = go(d, { t: 'item.add', name: 'Нефритовый обруч', comp: 'shapechange' }).hero;
  const zombie = go(withJade, { t: 'cast', spell: 'shapechange', via: 'slot', opts: { creature: 'zombie' } });
  assert.equal(zombie.no?.code, 'form-type');
  const r = go(withJade, { t: 'cast', spell: 'shapechange', via: 'slot', opts: { creature: 'fire-elemental' } });
  assert.equal(r.no, undefined);
  assert.equal(r.hero.state.form.via, 'shapechange');
  const s = derive(r.hero, rules);
  assert.equal(s.form.kind, 'shape');
  assert.equal(s.form.scores.wis, s.scores.wis, 'Мудрость своя');
  assert.equal(s.flags.castForm, true, 'в облике можно накладывать заклинания');
});

test('в призванное существо без показателя опасности не превращаются: ни в списке, ни по имени', () => {
  const from = go(transmuter(), poly({})).no?.need.from;
  assert.deepEqual(from.filter((/** @type {string} */ id) => rules.creatures.get(id)?.cr === null), []);
  const spirit = /** @type {any} */ ([...rules.creatures.values()].find((x) => x.type === 'beast' && x.cr === null));
  assert.equal(go(transmuter(), poly({ creature: spirit.id })).no?.code, 'form-type');
});

// ——— хиты облика обычными временными (form.thp: 'out'): свои хиты остаются, облик держится, пока есть временные ———

test('form.thp out: хиты свои, хиты зверя временные; кончились они — кончилось и заклинание', () => {
  const own = makeRules({ ...bundle, spells: bundle.spells.map((/** @type {any} */ s) => (s.id === 'polymorph' ? { ...s, form: { ...s.form, thp: 'out' } } : s)) });
  const go2 = (/** @type {any} */ h, /** @type {any} */ cmd, v = 20) => {
    const r = apply(h, cmd, own, { src: () => v - 1 });
    assert.equal(r.no, undefined, r.no?.n);
    assert.deepEqual(checkHero(r.hero, own), []);
    return r;
  };
  const r = go2(transmuter(), poly({ creature: 'brown-bear' }));
  const hp0 = r.hero.state.hp.cur;
  assert.deepEqual(r.hero.state.form, { id: 'brown-bear', via: 'polymorph' });
  assert.equal(r.hero.state.hp.temp, 34);
  const half = go2(r.hero, { t: 'hp.damage', n: 30, type: 'slash' });
  assert.deepEqual([half.hero.state.hp.temp, half.hero.state.form?.id], [4, 'brown-bear']);
  const d = go2(half.hero, { t: 'hp.damage', n: 10, type: 'slash' });
  assert.deepEqual([d.hero.state.hp.cur, d.hero.state.form, d.hero.state.conc], [hp0 - 6, null, null]);
  // пришли другие временные хиты, больше прежних: облик держится на них
  const more = go2(half.hero, { t: 'hp.temp', n: 12 });
  const e = go2(more.hero, { t: 'hp.damage', n: 10, type: 'slash' });
  assert.deepEqual([e.hero.state.hp.temp, e.hero.state.form?.id], [2, 'brown-bear']);
});
