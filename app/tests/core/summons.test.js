// Призванные существа (карта механик П1+П2, engine/core/summons.js): призыв заклинанием, выбор существа и его
// семейства до оплаты, цифры от круга ячейки и героя, хиты и состояния призванного, атаки и мультиатака, ход в бою
// (сразу после героя, своя инициатива, в ход героя), приказ, уход на 0 хитов и вместе с концентрацией.
// Бумажные герои (tests/format/paper/): Сайрекс (B, чародей 10, держит «Ускорение»), Ильва (D, друид 5, Круг Луны).
// Кубики подставлены, числа посчитаны руками по книгам: «Сокровищница драконов Физбана» (Призыв духа дракона:
// КД 14 + круг, хиты 50 + 10 за круг выше 5, атака — бонус атаки заклинаний, Раздирание 1к6 + 4 + круг,
// мультиатака — половина круга), «Книга игрока» (Призыв животных: восемь ПО 1/4 ячейкой 3 круга).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { makeRules } from '../../engine/format/check.js';
import { checkHero } from '../../engine/format/hero.js';
import { checkEvent } from '../../engine/format/messages.js';
import { apply } from '../../engine/core/apply.js';
import { derive } from '../../engine/core/derive.js';
import { paperRules } from '../format/paper/rules.js';
import { paperHeroes } from '../format/paper/heroes.js';

const rules = makeRules(paperRules());

/** Кубик по списку. @param {number[]} vals */
const seq = (vals) => {
  let i = 0;
  const src = () => {
    if (i >= vals.length) throw new Error(`кубиков не хватило: брошено ${i}`);
    return vals[i++] - 1;
  };
  src.left = () => vals.length - i;
  return src;
};

/** Команды подряд; отказ — ошибка. @param {any} hero @param {any[]} cmds @param {number[]} [vals] @param {any} [rs] */
function run(hero, cmds, vals = [], rs = rules) {
  const src = seq(vals);
  let h = hero;
  /** @type {any[]} */
  const events = [];
  /** @type {any} */
  let out = {};
  for (const cmd of cmds) {
    const r = apply(h, cmd, rs, { src });
    assert.equal(r.no, undefined, `${cmd.t}: отказ «${r.no?.n}»`);
    for (const e of r.events) assert.deepEqual(checkEvent(e), [], `событие ${e.t}`);
    events.push(...r.events);
    out = r.out;
    h = r.hero;
  }
  assert.deepEqual(checkHero(h, rs), [], 'герой после команд записан правильно');
  assert.equal(src.left(), 0, 'все подставленные кубики брошены');
  return { hero: h, events, out, sheet: derive(h, rs) };
}

/** Отказ: герой не изменился. @param {any} hero @param {any} cmd @param {any} [rs] */
function refused(hero, cmd, rs = rules) {
  const r = apply(hero, cmd, rs, { src: seq([]) });
  assert.ok(r.no, `${cmd.t}: ждал отказ`);
  assert.equal(r.hero, hero);
  assert.ok(r.no.n.length > 5, 'отказ говорит, что сделать');
  return r.no;
}

/** @param {any[]} events @param {string} t */
const ev = (events, t) => events.filter((e) => e.t === t);
const H = () => paperHeroes();
const PICK = { 'spirit-family': 'gem', 'spirit-share': 'force' };

/** Сайрекс с самоцветом за 500 зм. */
function sairex() {
  const r = run(H().B, [{ t: 'item.add', name: 'Самоцвет за 500 зм' }]);
  return { hero: r.hero, gem: r.out.uid };
}

/** Сайрекс призвал духа дракона (ячейка 5 круга). @param {any} [extra] */
function withSpirit(extra = {}, rs = rules) {
  const { hero, gem } = sairex();
  return run(hero, [{ t: 'cast', spell: 'summon-draconic-spirit', opts: { comp: gem, pick: PICK, ...extra } }], [], rs);
}

test('призыв духа дракона: выбор семейства до оплаты, ячейка не тратится, пока не выбрано', () => {
  const { hero, gem } = sairex();
  const no = refused(hero, { t: 'cast', spell: 'summon-draconic-spirit', opts: { comp: gem } });
  assert.equal(no.code, 'need');
  assert.equal(no.need.field, 'pick.spirit-family');
  assert.deepEqual(no.need.from, ['chromatic', 'gem', 'metallic']);
  const no2 = refused(hero, { t: 'cast', spell: 'summon-draconic-spirit', opts: { comp: gem, pick: { 'spirit-family': 'gem' } } });
  assert.equal(no2.need.field, 'pick.spirit-share');
  assert.deepEqual(no2.need.from, ['force', 'necro', 'psy', 'rad', 'snd'], 'общее сопротивление — из видов семейства');
});

test('призыв духа дракона: цифры от круга ячейки и героя, концентрация «Ускорения» уходит', () => {
  const r = withSpirit();
  const sum = r.hero.state.sum;
  assert.equal(sum.length, 1);
  assert.deepEqual(sum[0], { uid: 's1', id: 'draconic-spirit', via: 'summon-draconic-spirit', slot: 5, cls: 'sorcerer', pick: PICK, hp: { cur: 50, temp: 0 } });
  assert.deepEqual(ev(r.events, 'summon.in'), [{ t: 'summon.in', uid: 's1', creature: 'draconic-spirit' }]);
  assert.equal(r.hero.state.conc.id, 'summon-draconic-spirit');
  const s = r.sheet.sum[0];
  assert.equal(s.ac, 19, 'КД 14 + 5');
  assert.deepEqual(s.hp, { max: 50, cur: 50, temp: 0 });
  const atk = r.sheet.spellcasting.find((/** @type {any} */ c) => c.cls === 'sorcerer').atk;
  assert.equal(s.attacks[0].hit, atk, 'атака — бонус атаки заклинаний героя');
  assert.deepEqual(s.attacks[0].dmg, [{ d: '1d6 + 9', t: 'pierce' }]);
  assert.deepEqual(s.multi.list, [{ a: 'spirit-rend', n: 2 }, { a: 'spirit-breath', n: 1 }]);
  assert.deepEqual(s.res, ['force', 'necro', 'psy', 'rad', 'snd'], 'сопротивления выбранного семейства');
  const dc = r.sheet.spellcasting.find((/** @type {any} */ c) => c.cls === 'sorcerer').dc;
  assert.deepEqual(s.acts[0].save, { ab: 'dex', dc, half: true });
  assert.deepEqual(s.acts[0].dmg, [{ d: '2d6', t: ['force', 'necro', 'psy', 'rad', 'snd'] }]);
});

test('призванного ранили: сопротивление семейства, временные хиты нет, на 0 хитов уходит', () => {
  const r = withSpirit();
  const a = run(r.hero, [{ t: 'summon.hurt', uid: 's1', n: 21, type: 'force' }]);
  assert.equal(a.hero.state.sum[0].hp.cur, 40, 'силовое поле — сопротивление: 10');
  assert.deepEqual(ev(a.events, 'summon.hp'), [{ t: 'summon.hp', uid: 's1', n: -10, cur: 40, res: 'res' }]);
  const b = run(a.hero, [{ t: 'summon.heal', uid: 's1', n: 30 }]);
  assert.equal(b.hero.state.sum[0].hp.cur, 50, 'лечение не выше максимума');
  const c = run(b.hero, [{ t: 'summon.hurt', uid: 's1', n: 60, type: 'fire' }]);
  assert.equal(c.hero.state.sum, undefined, 'на 0 хитов дух исчезает');
  assert.deepEqual(ev(c.events, 'summon.out'), [{ t: 'summon.out', uid: 's1', why: 'zero' }]);
  assert.equal(c.hero.state.conc.id, 'summon-draconic-spirit', 'концентрация сама не прерывается');
});

test('состояния призванного: иммунитет — отказ, остальные включаются и снимаются', () => {
  const r = withSpirit();
  const no = refused(r.hero, { t: 'summon.cond', uid: 's1', id: 'charmed' });
  assert.equal(no.code, 'immune');
  const a = run(r.hero, [{ t: 'summon.cond', uid: 's1', id: 'prone' }]);
  assert.deepEqual(a.hero.state.sum[0].cond, ['prone']);
  assert.deepEqual(a.sheet.sum[0].cond, ['prone']);
  // сбит с ног: атака с помехой (берётся меньшее из двух)
  const b = run(a.hero, [{ t: 'summon.attack', uid: 's1', with: 'spirit-rend' }], [15, 4]);
  assert.equal(ev(b.events, 'roll')[0].adv, -1);
  assert.equal(b.out.attack.total, 4 + b.sheet.sum[0].attacks[0].hit);
  const c = run(a.hero, [{ t: 'summon.cond', uid: 's1', id: 'prone', off: true }]);
  assert.equal(c.hero.state.sum[0].cond, undefined);
  const d = run(c.hero, [{ t: 'summon.cond', uid: 's1', id: 'stunned' }]);
  assert.equal(refused(d.hero, { t: 'summon.attack', uid: 's1', with: 'spirit-rend' }).code, 'incapacitated');
});

test('конец концентрации — дух уходит вместе с заклинанием', () => {
  const r = withSpirit();
  const a = run(r.hero, [{ t: 'conc.drop' }]);
  assert.equal(a.hero.state.sum, undefined);
  assert.deepEqual(ev(a.events, 'summon.out'), [{ t: 'summon.out', uid: 's1', why: 'spell' }]);
  // провал проверки концентрации от урона по герою — тоже
  const b = run(r.hero, [{ t: 'hp.damage', n: 30, type: 'pierce' }], [2, 3]);
  assert.equal(b.hero.state.sum, undefined);
});

test('атака духа вне боя: бросок атаки, урон после попадания, крит удваивает кости', () => {
  const r = withSpirit();
  const hit = r.sheet.sum[0].attacks[0].hit;
  const a = run(r.hero, [{ t: 'summon.attack', uid: 's1', with: 'spirit-rend' }], [20]);
  assert.deepEqual(a.out.attack, { roll: ev(a.events, 'roll')[0].id, total: 20 + hit, crit: true, fumble: false, with: 'spirit-rend', uid: 's1' });
  const b = run(a.hero, [{ t: 'summon.attack', uid: 's1', with: 'spirit-rend', mode: 'crit' }], [3, 6]);
  const roll = ev(b.events, 'roll')[0];
  assert.equal(roll.total, 3 + 6 + 9, 'крит: 2к6 + 9');
  assert.deepEqual(roll.tags, ['pierce']);
});

test('дыхание духа: Сл заклинаний героя, вид урона из семейства на выбор', () => {
  const r = withSpirit();
  const no = refused(r.hero, { t: 'summon.use', uid: 's1', act: 'spirit-breath' });
  assert.equal(no.need.field, 'type');
  const a = run(r.hero, [{ t: 'summon.use', uid: 's1', act: 'spirit-breath', type: 'psy' }], [5, 2]);
  const dc = a.sheet.spellcasting.find((/** @type {any} */ c) => c.cls === 'sorcerer').dc;
  assert.equal(a.out.use.dc, dc);
  assert.equal(a.out.use.save, 'dex');
  assert.equal(a.out.use.half, true);
  assert.equal(ev(a.events, 'roll')[0].total, 7);
  assert.equal(refused(r.hero, { t: 'summon.attack', uid: 's1', with: 'spirit-breath' }).code, 'bad', 'дыхание — не бросок атаки');
});

test('ход в бою: дух ходит сразу после героя, мультиатака — два раздирания и дыхание', () => {
  const { hero, gem } = sairex();
  const f = run(hero, [{ t: 'turn.start' }, { t: 'cast', spell: 'summon-draconic-spirit', opts: { comp: gem, pick: PICK } }]);
  const wait = refused(f.hero, { t: 'summon.attack', uid: 's1', with: 'spirit-rend' });
  assert.equal(wait.code, 'wait');
  assert.equal(wait.go, 'turn.end');
  const t = run(f.hero, [{ t: 'turn.end' }]);
  assert.equal(t.hero.state.sum[0].on, true);
  assert.equal(t.sheet.sum[0].on, true);
  const a = run(t.hero, [
    { t: 'summon.attack', uid: 's1', with: 'spirit-rend' },
    { t: 'summon.attack', uid: 's1', with: 'spirit-rend' },
    { t: 'summon.use', uid: 's1', act: 'spirit-breath', type: 'force' },
  ], [10, 11, 3, 3]);
  assert.deepEqual(a.hero.state.sum[0].used, { action: 1, multi: 'spirit-multiattack', atk: { 'spirit-rend': 2, 'spirit-breath': 1 } });
  // половина круга 5 — два раздирания, третье нельзя
  assert.equal(refused(a.hero, { t: 'summon.attack', uid: 's1', with: 'spirit-rend' }).code, 'no-action');
  // реакция: провоцированная атака в чужой ход
  const re = run(a.hero, [{ t: 'summon.attack', uid: 's1', with: 'spirit-rend', react: true }], [9]);
  assert.equal(re.hero.state.sum[0].used.reaction, 1);
  assert.equal(refused(re.hero, { t: 'summon.attack', uid: 's1', with: 'spirit-rend', react: true }).code, 'no-reaction');
  // ход героя: ход духа кончился, реакция ждёт его хода
  const n = run(re.hero, [{ t: 'turn.start' }]);
  assert.equal(n.hero.state.sum[0].on, undefined);
  assert.deepEqual(n.hero.state.sum[0].used, { reaction: 1 });
  assert.equal(refused(n.hero, { t: 'summon.attack', uid: 's1', with: 'spirit-rend' }).code, 'wait');
  const n2 = run(n.hero, [{ t: 'turn.end' }]);
  assert.deepEqual(n2.hero.state.sum[0].used, {});
  // бой окончен: всё свободно
  const over = run(n2.hero, [{ t: 'fight.end' }]);
  assert.equal(over.hero.state.sum[0].on, undefined);
  assert.equal(over.hero.state.sum[0].used, undefined);
});

test('приказ: без приказа только Уклонение; приказ бонусным действием в свой ход', () => {
  const p = paperRules();
  Object.assign(p.spells.find((/** @type {any} */ s) => s.id === 'summon-draconic-spirit').summon, { order: 'bonus' });
  const rs = makeRules(p);
  const { hero, gem } = sairex();
  const f = run(hero, [{ t: 'turn.start' }, { t: 'cast', spell: 'summon-draconic-spirit', opts: { comp: gem, pick: PICK } }], [], rs);
  assert.equal(f.hero.state.sum[0].order, 'bonus');
  const t = run(f.hero, [{ t: 'turn.end' }], [], rs);
  const no = refused(t.hero, { t: 'summon.attack', uid: 's1', with: 'spirit-rend' }, rs);
  assert.equal(no.code, 'order');
  assert.equal(no.go, 'summon.order');
  run(t.hero, [{ t: 'summon.use', uid: 's1', act: 'dodge' }], [], rs);
  assert.equal(refused(t.hero, { t: 'summon.order', uid: 's1' }, rs).code, 'not-my-turn');
  // следующий ход героя: приказ бонусным действием, дух слушается в своём ходу
  const o = run(t.hero, [{ t: 'turn.start' }, { t: 'summon.order', uid: 's1' }], [], rs);
  assert.equal(o.hero.state.turn.used.bonus, 1);
  assert.equal(o.sheet.sum[0].ordered, true);
  assert.equal(refused(o.hero, { t: 'summon.order', uid: 's1' }, rs).code, 'already');
  const go = run(o.hero, [{ t: 'turn.end' }, { t: 'summon.attack', uid: 's1', with: 'spirit-rend' }], [12], rs);
  assert.equal(go.hero.state.sum[0].go, true);
  // ещё через ход приказ кончился
  const later = run(go.hero, [{ t: 'turn.start' }, { t: 'turn.end' }], [], rs);
  assert.equal(refused(later.hero, { t: 'summon.attack', uid: 's1', with: 'spirit-rend' }, rs).code, 'order');
});

test('Призыв животных: выбор зверя до оплаты, число по таблице, своя инициатива — кнопка «их ход»', () => {
  const p = paperRules();
  Object.assign(p.spells.find((/** @type {any} */ s) => s.id === 'conjure-animals').summon, { turn: 'own-init' });
  const rs = makeRules(p);
  const me = run(H().D, [{ t: 'fight.end' }, { t: 'form.leave' }], [], rs).hero;
  const no = refused(me, { t: 'cast', spell: 'conjure-animals', slot: 3 }, rs);
  assert.equal(no.need.field, 'creature');
  // список даёт настоящая книга зверей: все звери ПО до 2, среди них эти три
  for (const id of ['brown-bear', 'dire-wolf', 'wolf']) assert.ok(no.need.from.includes(id), id);
  assert.ok(no.need.from.every((/** @type {string} */ id) => { const c = p.creatures.find((/** @type {any} */ x) => x.id === id); return c.type === 'beast' && eval(String(c.cr)) <= 2; }), 'только звери ПО до 2');
  assert.deepEqual(me.state.slots, H().D.state.slots, 'ячейка не потрачена');
  const wolves = run(me, [{ t: 'cast', spell: 'conjure-animals', slot: 3, opts: { creature: 'wolf' } }], [], rs);
  assert.equal(wolves.hero.state.sum.length, 8, 'восемь волков ПО 1/4');
  assert.ok(wolves.hero.state.sum.every((/** @type {any} */ s) => s.hp.cur === 11 && s.turn === 'own-init'));
  assert.equal(ev(wolves.events, 'conc.break').length, 1, 'Лунный луч уходит');
  const bear = run(me, [{ t: 'cast', spell: 'conjure-animals', slot: 3, opts: { creature: 'brown-bear' } }], [], rs);
  assert.equal(bear.hero.state.sum.length, 2, 'два ПО 1');
  // бой: ход волков — своей кнопкой, пока идёт ход героя — нельзя
  const fight = run(wolves.hero, [{ t: 'turn.start' }], [], rs);
  assert.equal(refused(fight.hero, { t: 'summon.turn', uid: 's1' }, rs).code, 'my-turn-now');
  const theirs = run(fight.hero, [{ t: 'turn.end' }, { t: 'summon.turn', uid: 's3' }], [], rs);
  assert.ok(theirs.hero.state.sum.every((/** @type {any} */ s) => s.on), 'ход у всех волков этого заклинания');
  const bite = run(theirs.hero, [{ t: 'summon.attack', uid: 's2', with: 'wolf-bite' }, { t: 'summon.attack', uid: 's2', with: 'wolf-bite', mode: 'dmg' }], [14, 3, 1], rs);
  assert.equal(bite.out.rolls.length, 1);
  assert.equal(refused(bite.hero, { t: 'summon.attack', uid: 's2', with: 'wolf-bite' }, rs).code, 'no-action');
  // ход героя — ход волков кончился
  const back = run(bite.hero, [{ t: 'turn.start' }], [], rs);
  assert.ok(back.hero.state.sum.every((/** @type {any} */ s) => !s.on));
});

test('ограниченные использования и перезарядка у действий призванного', () => {
  const p = paperRules();
  const spirit = p.creatures.find((/** @type {any} */ c) => c.id === 'draconic-spirit');
  spirit.actions.find((/** @type {any} */ a) => a.id === 'spirit-breath').use = { n: 1, on: 'long' };
  const rs = makeRules(p);
  const r = withSpirit({}, rs);
  const a = run(r.hero, [{ t: 'summon.use', uid: 's1', act: 'spirit-breath', type: 'snd' }], [1, 1], rs);
  assert.equal(a.sheet.sum[0].acts[0].left, 0);
  const no = refused(a.hero, { t: 'summon.use', uid: 's1', act: 'spirit-breath', type: 'snd' }, rs);
  assert.equal(no.code, 'no-uses');
  assert.equal(no.go, 'rest.long');

  const p2 = paperRules();
  p2.creatures.find((/** @type {any} */ c) => c.id === 'draconic-spirit').actions.find((/** @type {any} */ a) => a.id === 'spirit-breath').recharge = 5;
  const rs2 = makeRules(p2);
  const { hero, gem } = sairex();
  const f = run(hero, [{ t: 'turn.start' }, { t: 'cast', spell: 'summon-draconic-spirit', opts: { comp: gem, pick: PICK } }, { t: 'turn.end' }], [], rs2);
  const b = run(f.hero, [{ t: 'summon.use', uid: 's1', act: 'spirit-breath', type: 'snd' }], [2, 2], rs2);
  assert.equal(b.sheet.sum[0].acts[0].recharge.ready, false);
  // следующий ход духа: к6 = 4 — не перезарядилось, ещё ход: 5 — готово
  const c = run(b.hero, [{ t: 'turn.start' }, { t: 'turn.end' }], [4], rs2);
  assert.equal(refused(c.hero, { t: 'summon.use', uid: 's1', act: 'spirit-breath', type: 'snd' }, rs2).code, 'recharge');
  const d = run(c.hero, [{ t: 'turn.start' }, { t: 'turn.end' }], [5], rs2);
  assert.equal(d.sheet.sum[0].acts[0].recharge.ready, true);
});

test('отозвать: всех одного призыва разом; фамильяр и скакун стоят действия в бою', () => {
  const r = withSpirit();
  const two = run(r.hero, [{ t: 'summon.add', creature: 'draconic-spirit', via: 'summon-draconic-spirit', slot: 6, pick: PICK }]);
  assert.equal(two.hero.state.sum.length, 2);
  assert.equal(run(two.hero, [{ t: 'summon.end', uid: 's1' }]).hero.state.sum.length, 1, 'ушёл один');
  assert.equal(run(two.hero, [{ t: 'summon.end', uid: 's1', all: true }]).hero.state.sum, undefined, 'ушли все');
  const calm = run(r.hero, [{ t: 'summon.end', uid: 's1', act: true }]);
  assert.equal(calm.hero.state.sum, undefined, 'вне боя действие не считают');
  const mine = run(r.hero, [{ t: 'turn.start' }]);
  const gone = run(mine.hero, [{ t: 'summon.end', uid: 's1', act: true }]);
  assert.ok(gone.hero.state.turn.used.action, 'в бою потрачено действие');
  assert.equal(refused(run(mine.hero, [{ t: 'turn.end' }]).hero, { t: 'summon.end', uid: 's1', act: true }).code, 'not-my-turn');
});

test('отпустить призванного и призвать «вручную» (слово мастера)', () => {
  const r = withSpirit();
  const a = run(r.hero, [{ t: 'summon.end', uid: 's1' }]);
  assert.equal(a.hero.state.sum, undefined);
  assert.deepEqual(ev(a.events, 'summon.out'), [{ t: 'summon.out', uid: 's1', why: 'gone' }]);
  const no = refused(r.hero, { t: 'summon.add', creature: 'draconic-spirit', via: 'summon-draconic-spirit' });
  assert.equal(no.need.field, 'pick.spirit-family');
  const b = run(r.hero, [{ t: 'summon.add', creature: 'draconic-spirit', via: 'summon-draconic-spirit', slot: 6, pick: PICK }]);
  assert.equal(b.hero.state.sum.length, 2);
  assert.equal(b.sheet.sum[1].ac, 20);
  assert.equal(b.sheet.sum[1].hp.max, 60);
  assert.equal(refused(r.hero, { t: 'summon.add', creature: 'wolf', via: 'fireball' }).code, 'none');
});
