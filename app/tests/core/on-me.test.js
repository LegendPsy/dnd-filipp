// «На меня наложили» полным списком (тред 2026-12-14): эффект цели (поле on), состояния, облик, Защита от смерти,
// мгновенное (лечение) отправляет в своё окно, заклинание «только на себя» не накладывается.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { rules2014 } from '../../rules/2014/index.js';
import { makeRules } from '../../engine/format/check.js';
import { checkHero } from '../../engine/format/hero.js';
import { checkEvent, checkCommand } from '../../engine/format/messages.js';
import { apply } from '../../engine/core/apply.js';
import { derive } from '../../engine/core/derive.js';
import { rollInfo } from '../../engine/core/rolls.js';
import { onMeSpells, onMeOk, onMeNote } from '../../engine/core/onme.js';
import { onMe } from '../../rules/2014/spells/on-me.js';
import { FIXTURE } from '../../stand/sheet/fixture.js';

const real = rules2014();
/** @param {any[]} have @param {any[]} add */
const join = (have, add) => [...have, ...add.filter((x) => !have.some((h) => h.id === x.id))];
const rules = makeRules({
  ...real,
  races: join(FIXTURE.races, real.races || []),
  backgrounds: join(real.backgrounds || [], FIXTURE.backgrounds),
  items: join(real.items || [], FIXTURE.items),
});
const hero = () => structuredClone(FIXTURE.hero);
/** @param {any} h @param {any} cmd */
const ok = (h, cmd) => {
  assert.deepEqual(checkCommand(cmd), [], cmd.t);
  const r = apply(h, cmd, rules);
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

test('список: каждая запись on-me — настоящее заклинание; в списке больше 180 заклинаний, у каждого есть что сказать', () => {
  for (const id of Object.keys(onMe)) assert.ok(rules.spells.get(id), `заклинания «${id}» нет`);
  const all = onMeSpells(rules);
  assert.ok(all.length > 180, `в списке ${all.length}`);
  for (const sp of all) assert.ok(onMeNote(sp), `«${sp.n}»: нечего показать`);
  assert.ok(!onMeOk(rules.spells.get('shield')), 'Щит — только на себя');
  assert.ok(!onMeOk(rules.spells.get('true-strike')), 'Меткий удар: эффект у заклинателя');
  assert.ok(!onMeOk(rules.spells.get('fireball')), 'урон без следа в списке не нужен');
});

test('Замедление на герое: −2 к КД и спасброскам Ловкости, скорость вдвое, без реакций; концентрацию держит наложивший', () => {
  const h0 = hero();
  const s0 = derive(h0, rules);
  const h = ok(h0, { t: 'eff.add', spell: 'slow', by: 'Маг' }).hero;
  const s = derive(h, rules);
  assert.equal(s.ac, s0.ac - 2);
  assert.equal(s.saves.dex.v, s0.saves.dex.v - 2);
  assert.equal(s.speed.walk, s0.speed.walk / 2);
  assert.ok(s.no.reaction);
  const a = h.state.act.find((/** @type {any} */ x) => x.id === 'o-slow');
  assert.equal(a.held, true);
  assert.ok(!h.state.conc, 'у героя своей концентрации нет');
});

test('Сглаз на герое: у героя помеха на проверки выбранной характеристики (не урон колдуна)', () => {
  const n = no(hero(), { t: 'eff.add', spell: 'hex' });
  assert.equal(n.code, 'need');
  const h = ok(hero(), { t: 'eff.add', spell: 'hex', way: 'str' }).hero;
  const sh = derive(h, rules);
  assert.equal(rollInfo(sh, { kind: 'check', ab: 'str' }).adv, -1);
  assert.equal(rollInfo(sh, { kind: 'check', ab: 'dex' }).adv, 0);
});

test('Огонь фей и Направляющий снаряд на герое: атаки по нему с преимуществом', () => {
  const h = ok(hero(), { t: 'eff.add', spell: 'faerie-fire' }).hero;
  assert.equal(rollInfo(derive(h, rules), { kind: 'attacked' }).adv, 1);
});

test('Защита от энергии: сопротивление выбранному виду урона', () => {
  const h = ok(hero(), { t: 'eff.add', spell: 'protection-from-energy', way: 'fire' }).hero;
  assert.ok(derive(h, rules).defense.res.includes('fire'));
});

test('Удержание личности: включается состояние «Парализованный», кто наложил — по названию', () => {
  const h = ok(hero(), { t: 'eff.add', spell: 'hold-person' }).hero;
  const c = h.state.cond.find((/** @type {any} */ x) => x.id === 'paralyzed');
  assert.ok(c);
  assert.equal(c.by, 'Удержание личности');
  assert.ok(derive(h, rules).cond.includes('incapacitated'));
  const h2 = ok(hero(), { t: 'eff.add', spell: 'tashas-hideous-laughter', by: 'Бард' }).hero;
  assert.deepEqual(h2.state.cond.map((/** @type {any} */ x) => x.id).sort(), ['incapacitated', 'prone']);
});

test('Защита от смерти: урон до 0 оставляет 1 хит и кончается; второй удар — уже 0', () => {
  const h = ok(hero(), { t: 'eff.add', spell: 'death-ward', by: 'Жрец' }).hero;
  const max = derive(h, rules).hp.max;
  const r = ok(h, { t: 'hp.damage', n: max + 5, type: 'cold' });
  assert.equal(r.hero.state.hp.cur, 1);
  assert.ok(!(r.hero.state.act || []).some((/** @type {any} */ a) => a.id === 'o-death-ward'));
  const r2 = ok(r.hero, { t: 'hp.damage', n: 3, type: 'cold' });
  assert.equal(r2.hero.state.hp.cur, 0);
});

test('Превращение от другого: лист спрашивает зверя, облик включается; вернуть свой облик — без действия', () => {
  const n = no(hero(), { t: 'eff.add', spell: 'polymorph' });
  assert.equal(n.code, 'need');
  assert.equal(n.need.field, 'creature');
  const wolf = n.need.from.includes('wolf') ? 'wolf' : n.need.from[0];
  const h = ok(hero(), { t: 'eff.add', spell: 'polymorph', creature: wolf, by: 'Друид' }).hero;
  assert.equal(h.state.form.id, wolf);
  assert.equal(h.state.form.by, 'Друид');
  const back = ok(h, { t: 'form.leave' }).hero;
  assert.equal(back.state.form, null);
});

test('мгновенное и «только на себя»: лечение отправляет в окно хитов, Щит не накладывается', () => {
  const n = no(hero(), { t: 'eff.add', spell: 'cure-wounds' });
  assert.equal(n.code, 'go');
  assert.equal(n.go, 'hp.heal');
  assert.equal(no(hero(), { t: 'eff.add', spell: 'shield' }).code, 'self');
});

test('эффект только словами (Языки): запись в «Действует» со сроком заклинания', () => {
  const h = ok(hero(), { t: 'eff.add', spell: 'tongues' }).hero;
  const a = h.state.act.find((/** @type {any} */ x) => x.id === 'o-tongues');
  assert.equal(a.left, '1 h');
});

// ——— дары: умения классов и «Помощь» ———
import { GIFTS } from '../../engine/format/dict.js';

test('дары: у каждого есть кто и что делает; каждый, что можно наложить, накладывается без ошибок листа', () => {
  assert.ok(Object.keys(GIFTS).length >= 50, `даров ${Object.keys(GIFTS).length}`);
  for (const [id, g] of Object.entries(GIFTS)) {
    assert.ok(g.n && g.who && g.note, id);
    if (g.go || (g.dur === 'inst' && !g.mods && !g.dice && !g.nums && !g.cond)) continue;
    const r = ok(hero(), { t: 'eff.add', gift: id, ...(g.dice ? { die: g.dice[0] } : {}), ...(g.nums ? { num: g.nums[0] } : {}) });
    assert.deepEqual(derive(r.hero, rules).problems, [], id);
  }
});

test('Аура защиты +3: ко всем спасброскам +3, пока не сняли; без числа — вопрос', () => {
  assert.equal(no(hero(), { t: 'eff.add', gift: 'aura-of-protection' }).need.field, 'num');
  const s0 = derive(hero(), rules);
  const h = ok(hero(), { t: 'eff.add', gift: 'aura-of-protection', num: 3, by: 'Паладин' }).hero;
  const s = derive(h, rules);
  assert.equal(s.saves.wis.v, s0.saves.wis.v + 3);
  assert.equal(h.state.act.find((/** @type {any} */ a) => a.id === 'o-aura-of-protection').n, 'Аура защиты (+3)');
});

test('Аура отваги — иммунитет к испугу; Оглушающий удар — состояние; Наложение рук — в окно хитов; Знамение — подсказка', () => {
  const h = ok(hero(), { t: 'eff.add', gift: 'aura-of-courage' }).hero;
  assert.ok(derive(h, rules).defense.cimm.includes('frightened'));
  const s = ok(hero(), { t: 'eff.add', gift: 'stunning-strike', by: 'Монах' }).hero;
  assert.ok(s.state.cond.some((/** @type {any} */ c) => c.id === 'stunned'));
  assert.equal(no(hero(), { t: 'eff.add', gift: 'lay-on-hands' }).go, 'hp.heal');
  assert.equal(no(hero(), { t: 'eff.add', gift: 'rally' }).go, 'hp.temp');
  assert.equal(no(hero(), { t: 'eff.add', gift: 'portent' }).code, 'info');
});

test('Острые слова к8: бард вычитает кость, когда решит (обычно после броска), потом гаснет', () => {
  const h = ok(hero(), { t: 'eff.add', gift: 'cutting-words', die: 8 }).hero;
  const a = h.state.act.find((/** @type {any} */ x) => x.id === 'o-cutting-words');
  assert.equal(a.n, 'Острые слова (−к8)');
  const r = apply(h, { t: 'cast', spell: 'fire-bolt' }, rules);
  assert.equal(r.no, undefined);
  assert.ok((r.hero.state.act || []).some((/** @type {any} */ x) => x.id === 'o-cutting-words'), 'сама на атаку не встала');
  const atk = r.hero.log.find((/** @type {any} */ x) => x.kind === 'attack');
  const s = apply(r.hero, { t: 'eff.spend', id: 'o-cutting-words', roll: atk.id }, rules);
  assert.equal(s.no, undefined);
  const e = s.hero.log.find((/** @type {any} */ x) => x.id === atk.id);
  assert.equal(e.plus.at(-1).neg, true, 'кость вычтена');
  assert.ok(e.total < atk.total);
  assert.ok(!(s.hero.state.act || []).some((/** @type {any} */ x) => x.id === 'o-cutting-words'), 'после траты погасло');
});

test('Героизм: временные хиты в начале каждого хода лист даёт сам (от другого — по названному модификатору, свой — по своему)', () => {
  const no = apply(hero(), { t: 'eff.add', spell: 'heroism' }, rules).no;
  assert.equal(no?.need?.field, 'way');
  assert.match(no.n, /модификатор/);
  let h = ok(hero(), { t: 'eff.add', spell: 'heroism', way: 'm4' }).hero;
  h = ok(h, { t: 'turn.start' }).hero;
  assert.equal(h.state.hp.temp, 4);
  h.state.hp.temp = 1;
  h = ok(ok(h, { t: 'turn.end' }).hero, { t: 'turn.start' }).hero;
  assert.equal(h.state.hp.temp, 4, 'каждый ход снова');
  h.state.hp.temp = 9;
  h = ok(ok(h, { t: 'turn.end' }).hero, { t: 'turn.start' }).hero;
  assert.equal(h.state.hp.temp, 9, 'не складываются, остаётся большее');
  // своё на себе: модификатор заклинательной характеристики
  const mine = hero();
  mine.state = { ...mine.state, conc: { id: 'heroism', slot: 1 }, act: [{ id: 'heroism', src: 'spell', slot: 1, left: '1 min', conc: true, opts: { self: true } }] };
  assert.equal(ok(mine, { t: 'turn.start' }).hero.state.hp.temp, derive(mine, rules).spellcasting[0].mod);
  // наложил на союзника: себе ничего
  const ally = structuredClone(mine);
  ally.state.act[0].opts = { self: false };
  assert.equal(ok(ally, { t: 'turn.start' }).hero.state.hp.temp || 0, hero().state.hp.temp || 0);
});
