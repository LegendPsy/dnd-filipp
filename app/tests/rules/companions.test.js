// Фамильяры, скакуны и спутники следопыта (призванные, волна 2, ядро engine/core/summons.js): кого можно призвать,
// бонус мастерства и хиты спутника Повелителя зверей, приказы (действием, бонусным действием, вместо своей атаки),
// Звериная ярость, фамильяр не атакует (кроме Договора цепи), передаёт заклинание касанием, прячется в карман,
// скакун верхом, одновременно один из группы. Числа посчитаны руками по книгам:
// PHB стр. 93 (Спутник следопыта: + бонус мастерства к КД, атакам, урону, навыкам; хиты — больший из максимума и
// 4 × уровень), «Котёл Таши» стр. 61 (Зверь суши: КД 13 + БМ, хиты 5 + 5 × уровень), PHB стр. 240 и 107 (Поиск
// фамильяра, Договор цепи), PHB стр. 240 (Поиск скакуна), «Котёл Таши» стр. 35 (Дикий спутник).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { makeRules } from '../../engine/format/check.js';
import { checkHero } from '../../engine/format/hero.js';
import { apply } from '../../engine/core/apply.js';
import { derive } from '../../engine/core/derive.js';
import { standInBundle, walk } from './helpers.js';

const bundle = standInBundle();
const rules = makeRules(bundle);
const TCE = { 'beast-master-companion-pick': 'primal-companion' };

/** Лист героя класса cls, подкласса sub, уровня L. @param {string} cls @param {string} sub @param {number} L @param {Record<string, any>} [prefer] */
function at(cls, sub, L, prefer = {}) {
  /** @type {any} */
  let out = null;
  walk(sub, bundle, (lvl, hero, sh) => { if (lvl === L) out = { hero: structuredClone(hero), sh }; }, cls, prefer);
  return out;
}

/** Команды подряд; отказ — ошибка теста. @param {any} hero @param {any[]} cmds @param {number[]} [vals] */
function run(hero, cmds, vals = []) {
  let i = 0;
  const src = () => (vals[i++] ?? 10) - 1;
  let h = hero;
  /** @type {any} */
  let r = null;
  for (const cmd of cmds) {
    r = apply(h, cmd, rules, { src });
    assert.equal(r.no, undefined, `${cmd.t} ${cmd.act ?? cmd.spell ?? cmd.with ?? ''}: отказ «${r.no?.n}»`);
    h = r.hero;
  }
  assert.deepEqual(checkHero(h, rules), [], 'герой записан правильно');
  return { ...r, sh: derive(h, rules) };
}

/** Отказ: код отказа. @param {any} hero @param {any} cmd */
function no(hero, cmd) {
  const r = apply(hero, cmd, rules, { src: () => 9 });
  assert.ok(r.no, `${cmd.t}: ждал отказ`);
  assert.equal(r.hero, hero);
  return r.no;
}

const FIGHT = [{ t: 'fight.start' }, { t: 'turn.start' }];

test('Повелитель зверей (PHB): зверь до Среднего с ПО до 1/4, бонус мастерства к цифрам, хиты не ниже 4 × уровень', () => {
  const { hero } = at('ranger', 'beast-master', 3);
  const need = no(hero, { t: 'use', act: 'rangers-companion-call' });
  assert.equal(need.code, 'need');
  assert.ok(need.need.from.includes('wolf') && need.need.from.includes('panther'));
  assert.ok(!need.need.from.includes('brown-bear'), 'бурый медведь ПО 1 — нельзя');
  assert.ok(!need.need.from.includes('axe-beak'), 'топороклюв Большой — нельзя');
  const r = run(hero, [{ t: 'use', act: 'rangers-companion-call', opts: { creature: 'wolf' } }]);
  const w = r.sh.sum[0];
  // волк: КД 13, Укус +4, 2к4 + 2, хиты 11, Восприятие +3, Скрытность +4; бонус мастерства 2; 4 × 3 = 12 хитов
  assert.equal(w.ac, 15);
  assert.equal(w.hp.max, 12);
  assert.equal(w.attacks[0].hit, 6);
  assert.equal(w.attacks[0].dmg[0].d, '2d4 + 4');
  assert.deepEqual(w.skills, { perception: 5, stealth: 6 });
  assert.equal(w.senses.pp, 15);
  assert.equal(w.kind, 'companion');
  // в бою: без приказа только Уклонение; приказ действием, одна атака (до 11 уровня)
  const f = run(r.hero, FIGHT);
  assert.equal(no(f.hero, { t: 'summon.attack', uid: 's1', with: 'wolf-bite' }).code, 'order');
  assert.equal(no(f.hero, { t: 'summon.order', uid: 's1', how: 'bonus' }).code, 'no-how', 'бонусным действием — только с 7 уровня');
  const o = run(f.hero, [{ t: 'summon.order', uid: 's1' }, { t: 'summon.attack', uid: 's1', with: 'wolf-bite' }]);
  assert.equal(o.hero.state.turn.used.action, 1, 'приказ — ваше действие');
  assert.equal(no(o.hero, { t: 'summon.attack', uid: 's1', with: 'wolf-bite' }).code, 'no-action');
  // новый спутник — прежний уходит
  const two = run(r.hero, [{ t: 'use', act: 'rangers-companion-call', opts: { creature: 'panther' } }]);
  assert.deepEqual(two.hero.state.sum.map((/** @type {any} */ s) => s.id), ['panther']);
});

test('Повелитель зверей: с Дополнительной атакой приказ даёт одну свою атаку; Исключительная дрессировка; Звериная ярость', () => {
  const five = at('ranger', 'beast-master', 5).hero;
  const a = run(five, [{ t: 'use', act: 'rangers-companion-call', opts: { creature: 'wolf' } }, ...FIGHT, { t: 'summon.order', uid: 's1' }]);
  assert.equal(a.hero.state.turn.used.atk, 1, 'одна своя атака оружием');
  const seven = at('ranger', 'beast-master', 7).hero;
  const b = run(seven, [{ t: 'use', act: 'rangers-companion-call', opts: { creature: 'wolf' } }, ...FIGHT, { t: 'summon.order', uid: 's1', how: 'bonus' }]);
  assert.equal(b.hero.state.turn.used.bonus, 1);
  assert.equal(b.hero.state.turn.used.action, undefined, 'действие героя свободно');
  assert.equal(no(b.hero, { t: 'summon.attack', uid: 's1', with: 'wolf-bite' }).code, 'order-move');
  run(b.hero, [{ t: 'summon.use', uid: 's1', act: 'dash' }]);
  const eleven = at('ranger', 'beast-master', 11).hero;
  const c = run(eleven, [{ t: 'use', act: 'rangers-companion-call', opts: { creature: 'wolf' } }, ...FIGHT, { t: 'summon.order', uid: 's1' },
    { t: 'summon.attack', uid: 's1', with: 'wolf-bite' }, { t: 'summon.attack', uid: 's1', with: 'wolf-bite' }]);
  assert.equal(c.sh.sum[0].fury, 2);
  assert.equal(c.sh.sum[0].hp.max, 44, '4 × 11');
  assert.equal(no(c.hero, { t: 'summon.attack', uid: 's1', with: 'wolf-bite' }).code, 'no-action');
});

test('Первичный спутник («Котёл Таши»): зверь суши от уровня следопыта; приказ бонусным действием или вместо своей атаки', () => {
  const { hero, sh } = at('ranger', 'beast-master', 3, TCE);
  assert.deepEqual(no(hero, { t: 'use', act: 'primal-companion-call' }).need.from, ['beast-of-the-land', 'beast-of-the-sea', 'beast-of-the-sky']);
  const r = run(hero, [{ t: 'use', act: 'primal-companion-call', opts: { creature: 'beast-of-the-land' } }]);
  const b = r.sh.sum[0];
  assert.equal(b.ac, 15, '13 + БМ 2');
  assert.equal(b.hp.max, 20, '5 + 5 × 3');
  const atk = sh.spellcasting?.ranger?.atk ?? sh.pb + sh.mod.wis;
  assert.equal(b.attacks[0].hit, atk, 'атака — бонус атаки заклинаний героя');
  assert.equal(b.attacks[0].dmg[0].d, '1d8 + 4', '1к8 + 2 + БМ');
  assert.equal(b.saves.str, 2 + 2, 'Первичная связь: + БМ к спасброскам');
  // вместо своей атаки — только атака; бонусным действием — любое
  const f = run(r.hero, [...FIGHT, { t: 'summon.order', uid: 's1', how: 'forgo' }]);
  assert.equal(f.hero.state.turn.used.action, 1, 'атака героя (единственная) отдана зверю');
  assert.equal(no(f.hero, { t: 'summon.use', uid: 's1', act: 'dash' }).code, 'order-attack');
  run(f.hero, [{ t: 'summon.attack', uid: 's1', with: 'land-maul' }]);
  const g = run(r.hero, [...FIGHT, { t: 'summon.order', uid: 's1' }, { t: 'summon.use', uid: 's1', act: 'dash' }]);
  assert.equal(g.hero.state.turn.used.bonus, 1);
});

test('Поиск скакуна: облик и вид духа, Интеллект не ниже 6, верхом только Рывок, Отход, Уклонение; одновременно один', () => {
  const { hero } = at('paladin', 'oath-of-devotion', 5);
  const rest = run(hero, [{ t: 'rest.long', prep: { paladin: ['find-steed'] } }]).hero;
  assert.equal(no(rest, { t: 'cast', spell: 'find-steed' }).need.field, 'creature');
  const asNeed = no(rest, { t: 'cast', spell: 'find-steed', opts: { creature: 'warhorse' } });
  assert.deepEqual(asNeed.need, { field: 'as', n: 'Вид духа', from: ['celestial', 'fey', 'fiend'] });
  assert.equal(rest.state.slots?.used, undefined, 'ячейка не потрачена, пока не выбрано');
  const r = run(rest, [{ t: 'cast', spell: 'find-steed', opts: { creature: 'warhorse', as: 'fey' } }]);
  const s = r.sh.sum[0];
  assert.equal(s.type, 'fey');
  assert.equal(s.scores.int, 6, 'у боевого коня 2 — скакун умнее');
  assert.equal(s.turn, 'own-init');
  const f = run(r.hero, [...FIGHT, { t: 'summon.ride', uid: 's1' }]);
  assert.equal(f.sh.sum[0].ride, true);
  assert.equal(f.sh.sum[0].turn, 'my-turn');
  assert.equal(no(f.hero, { t: 'summon.attack', uid: 's1', with: 'warhorse-hooves' }).code, 'ride');
  run(f.hero, [{ t: 'summon.use', uid: 's1', act: 'dash' }]);
  const off = run(f.hero, [{ t: 'summon.ride', uid: 's1', off: true }]);
  assert.equal(off.sh.sum[0].turn, 'own-init');
  // новое наложение — тот же один скакун
  const again = run(r.hero, [{ t: 'cast', spell: 'find-steed', opts: { creature: 'elk', as: 'celestial' } }]);
  assert.deepEqual(again.hero.state.sum.map((/** @type {any} */ x) => x.id), ['elk']);
  assert.equal(no(r.hero, { t: 'summon.away', uid: 's1' }).code, 'not-familiar');
});

test('Дикий спутник друида: фамильяр-фея за Дикий облик; не атакует; передаёт заклинание касанием реакцией; карман', () => {
  const d = at('druid', 'circle-of-the-land', 2).hero;
  d.house = { ...(d.house || {}), opt: { ...(d.house?.opt || {}), tce: true } };
  const r = run(d, [{ t: 'rest.long', prep: { druid: ['cure-wounds'] } }, { t: 'use', act: 'wild-companion', opts: { creature: 'cat' } }]);
  const cat = r.hero.state.sum[0];
  assert.equal(cat.as, 'fey', 'всегда фея — без вопроса');
  assert.equal(cat.kind, 'familiar');
  assert.equal(r.hero.state.res['wild-shape'], 1);
  assert.equal(no(r.hero, { t: 'summon.attack', uid: 's1', with: 'cat-claws' }).code, 'no-attack');
  assert.equal(no(r.hero, { t: 'summon.order', uid: 's1' }).code, 'no-order');
  // заклинание касанием через фамильяра: в бою тратит его реакцию; только «касание»
  const f = run(r.hero, [...FIGHT, { t: 'cast', spell: 'cure-wounds', opts: { by: 's1', self: false } }]);
  assert.equal(f.out.by, 's1');
  assert.equal(f.hero.state.sum[0].used.reaction, 1);
  assert.ok(f.events.some((/** @type {any} */ e) => e.t === 'summon.touch'));
  assert.equal(no(f.hero, { t: 'cast', spell: 'cure-wounds', opts: { by: 's1', self: false } }).code, 'no-reaction');
  // карман: в бою действием; оттуда не помогает
  const away = run(r.hero, [{ t: 'summon.away', uid: 's1' }]);
  assert.equal(away.sh.sum[0].away, true);
  assert.equal(no(away.hero, { t: 'cast', spell: 'cure-wounds', opts: { by: 's1', self: false } }).code, 'away');
  assert.equal(no(away.hero, { t: 'summon.use', uid: 's1', act: 'help' }).code, 'away');
  run(away.hero, [{ t: 'summon.away', uid: 's1', off: true }, { t: 'summon.use', uid: 's1', act: 'help' }]);
});

test('Договор цепи: бес среди обликов; атакует реакцией, если колдун отказался от своей атаки', () => {
  const w = structuredClone(at('warlock', 'fiend', 3).hero);
  assert.equal(w.build.lv[2].picks['pact-boon'][0], 'pact-of-the-chain');
  const r = run(w, [{ t: 'item.add', name: 'Уголь, благовония и травы', comp: 'find-familiar' }, { t: 'cast', spell: 'find-familiar', via: 'ritual', opts: { creature: 'imp' } }]);
  assert.equal(r.sh.sum[0].chain, true);
  assert.equal(r.hero.state.sum[0].as, undefined, 'бес остаётся исчадием: вид духа выбирают только звери');
  const f = run(r.hero, FIGHT);
  assert.equal(no(f.hero, { t: 'summon.attack', uid: 's1', with: 'imp-sting' }).code, 'no-attack');
  assert.equal(no(f.hero, { t: 'summon.order', uid: 's1', how: 'bonus' }).code, 'no-how', 'бонусным — только с Наделением повелителя цепи');
  const o = run(f.hero, [{ t: 'summon.order', uid: 's1', how: 'forgo' }, { t: 'summon.attack', uid: 's1', with: 'imp-sting' }]);
  assert.equal(o.hero.state.turn.used.action, 1, 'атака колдуна отдана бесу');
  assert.equal(o.hero.state.sum[0].used.reaction, 1, 'бес атакует реакцией');
  assert.equal(o.hero.state.sum[0].atkOk, undefined);
});
