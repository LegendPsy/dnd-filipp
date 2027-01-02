// Изобретатель в ядре (показ одобрен Алексеем 2026-12-25; «Котёл Таши», стр. 9–18):
//  — вливание помнит вещь: в одной вещи одно, вещь ушла — вливание у друга, доспех снят — молчит;
//  — Бронник с 9 уровня: доспех = четыре вещи, на два места больше, и лишние только для частей доспеха;
//  — хранящий предмет: другое заклинание или вещь после отдыха, пустая вещь, все заклинания из неё на «Бое»;
//  — эликсиры: отданный флакон уходит с полки, вернуть можно, к утру склянки пусты;
//  — мистический доспех: нужен доспех на теле, снять — действие, другой доспех его кончает, без него модель молчит;
//  — пушка помнит вид; две разные, каждая раз за ход; взрыв и «Убрать» касаются одной. Всё отменяется.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { makeRules } from '../../engine/format/check.js';
import { checkHero } from '../../engine/format/hero.js';
import { derive } from '../../engine/core/derive.js';
import { apply } from '../../engine/core/apply.js';
import { journal, play } from '../../engine/core/journal.js';
import { fightPlaces } from '../../engine/core/places.js';
import { goesOut, infusions, seats, storeItems } from '../../engine/core/artificer.js';
import { rules2014 } from '../../rules/2014/index.js';
import { armorHero, forgeHero, gunHero, shelfHero } from '../helpers/feature-heroes.js';

const R = makeRules(rules2014());
const D = (/** @type {any} */ h) => derive(h, R);
/** Команды подряд; отказ — ошибка. @param {any} h @param {any[]} cmds @returns {any} */
function run(h, ...cmds) {
  for (const c of cmds) {
    const r = apply(h, c, R, { src: () => 0 });
    assert.equal(r.no, undefined, `${JSON.stringify(c)}: ${r.no?.n}`);
    h = r.hero;
  }
  assert.deepEqual(checkHero(h, R).filter((x) => x.startsWith('state')), [], 'запись героя верна');
  return h;
}
const no = (/** @type {any} */ h, /** @type {any} */ c) => apply(h, c, R, { src: () => 0 }).no;
const use = (/** @type {string} */ act, /** @type {any} */ opts = undefined) => ({ t: 'use', act, ...(opts ? { opts } : {}) });
const inf = (/** @type {string} */ id, /** @type {string} */ uid) => use(`infuse-${id}`, { uid });
const acts = (/** @type {any} */ h) => (h.state.act || []).map((/** @type {any} */ a) => a.id);
const FIGHT = [{ t: 'fight.start' }, { t: 'turn.start' }];

test('Вливание помнит вещь: в занятую второе не ложится, проданная вещь остаётся у друга, снятый щит молчит', () => {
  let h = run(forgeHero(6), inf('enhanced-defense', 'i1'));
  assert.equal(h.state.act[0].opts.uid, 'i1');
  assert.equal(no(h, inf('repulsion-shield', 'i1'))?.code, 'busy');
  assert.equal(no(h, inf('enhanced-weapon', 'i1'))?.code, 'need-weapon', 'щит не оружие');
  const ac = D(h).ac;
  const off = run(h, { t: 'item.off', uid: 'i1' });
  assert.deepEqual(D(off).idle, ['infuse-enhanced-defense']);
  assert.equal(ac - D(off).ac, 3, 'ушли и щит, и +1 вливания');
  h = run(h, { t: 'item.drop', uid: 'i1' });
  assert.deepEqual(h.state.act[0].opts, { self: false });
  assert.equal(ac - D(h).ac, 3);
});

test('Лишнее вливание: ядро и окно называют одно и то же, самое старое', () => {
  const h = run(forgeHero(6), inf('enhanced-weapon', 'i0'), inf('enhanced-defense', 'i2'), inf('repulsion-shield', 'i1'));
  const st = infusions(h, R, D(h));
  assert.deepEqual([st.list.length, st.max, st.extra, st.free], [3, 3, 0, 0]);
  assert.equal(/** @type {any} */ (goesOut(h, R, D(h), 'infuse-mind-sharpener', undefined)).id, 'infuse-enhanced-weapon');
  assert.ok(!acts(run(h, use('infuse-mind-sharpener', { uid: 'mine' }))).includes('infuse-enhanced-weapon'));
});

test('Бронник 9 уровня: четыре части доспеха, у каждой своё вливание; два лишних места только для них', () => {
  const h0 = armorHero(9);
  const on = (/** @type {string} */ id) => /** @type {any} */ (R.acts.get(`infuse-${id}`)).a.eff.on;
  assert.deepEqual(seats(h0, R, D(h0), on('enhanced-defense')).map((x) => [x.key, x.part]), [['i2', 'chest']]);
  assert.deepEqual(seats(h0, R, D(h0), on('boots-of-the-winding-path')).map((x) => x.key), ['i2/boots']);
  // оружие модели — часть доспеха; кинжал остаётся обычной вещью
  assert.deepEqual(seats(h0, R, D(h0), on('enhanced-weapon')).map((x) => x.key), ['i2/weapon', 'i3']);
  const bare = armorHero(9, false);
  assert.deepEqual(seats(bare, R, D(bare), on('enhanced-weapon')).map((x) => x.key), ['i3'], 'доспех не мистический: частей нет');
  const six = armorHero(6);
  assert.deepEqual(seats(six, R, D(six), on('enhanced-weapon')).map((x) => x.key), ['i3'], 'до 9 уровня частей нет');

  const hit = (/** @type {any} */ h, /** @type {string} */ w) => D(h).attacks.find((/** @type {any} */ a) => a.with === w || a.uid === w)?.hit;
  const was = hit(h0, 'thunder-gauntlets'), knife = hit(h0, 'i3');
  let h = run(h0, inf('enhanced-weapon', 'i2/weapon'));
  assert.equal(hit(h, 'thunder-gauntlets'), was + 1, '+1 к атаке оружием модели');
  assert.equal(hit(h, 'i3'), knife, 'кинжал не при чём');
  assert.equal(hit(run(h, { t: 'mode.set', mode: 'armor-model', opt: 'infiltrator' }), 'lightning-launcher'), was + 1, 'модель сменили: вливание на новом оружии');
  h = run(h, inf('enhanced-defense', 'i2'), inf('boots-of-the-winding-path', 'i2/boots'));
  let st = infusions(h, R, D(h));
  assert.deepEqual([st.list.length, st.max, st.extra, st.free], [3, 5, 2, 2]);
  // три обычных места: сумка, вещь друга и ещё одна вещь друга не помещаются, пока доспех держит три
  h = run(h, use('infuse-replicate-bag-of-holding'), use('infuse-mind-sharpener', { uid: 'mine' }));
  assert.equal(infusions(h, R, D(h)).free, 0);
  // сапоги можно вложить и не в доспех, но обычных мест три, а два из пяти только для доспеха
  const four = run(armorHero(9), inf('enhanced-weapon', 'i3'), use('infuse-replicate-bag-of-holding'), use('infuse-mind-sharpener', { uid: 'mine' }));
  assert.equal(infusions(four, R, D(four)).free, 0, 'мест всего пять, обычные три заняты');
  assert.ok(!acts(run(four, use('infuse-boots-of-the-winding-path', { uid: 'mine' }))).includes('infuse-enhanced-weapon'), 'четвёртое обычное снимает самое старое');
  assert.equal(infusions(run(four, inf('boots-of-the-winding-path', 'i2/boots')), R, D(four)).list.length, 4, 'а в доспех ложится сверх трёх');
  // сняли мистический доспех: части молчат, вливания на месте
  const off = run(h, { t: 'act.end', id: 'arcane-armor' });
  assert.ok(D(off).idle.includes('infuse-boots-of-the-winding-path'));
  assert.ok(acts(off).includes('infuse-enhanced-weapon'));
});

test('Хранящий предмет: сменить заклинание и вещь, снять; счёт заново; из вещи на «Бой» попадает любое', () => {
  const h0 = forgeHero(11);
  const res = (/** @type {any} */ h) => Object.entries(D(h).res).find(([, r]) => /** @type {any} */ (r).src?.id === 'spell-storing-item');
  let h = run(h0, { t: 'cast', spell: 'cure-wounds', via: 'res', opts: { self: true } });
  assert.equal(/** @type {any} */ (res(h))[1].used, 1);
  assert.equal(no(h, { t: 'store.set', spell: 'enhance-ability', uid: 'i3' })?.code, 'rest', 'из вещи уже накладывали: до отдыха не наполнить');
  h = run(h, { t: 'rest.long' }, { t: 'store.set', spell: 'enhance-ability', uid: 'i3' });
  assert.deepEqual([res(h)?.[0], /** @type {any} */ (res(h))[1].used, h.state.store], ['enhance-ability', 0, { uid: 'i3' }]);
  const from = /** @type {any} */ (R.features.get('spell-storing-item')).f.choose[0].from.spells;
  const all = [...R.spells.values()].filter((/** @type {any} */ s) => from.lvl.includes(s.lvl) && s.time === from.time && s.lists?.includes('artificer'));
  assert.ok(all.length > 20);
  for (const s of all) {
    const g = run(h, { t: 'store.set', spell: s.id, uid: 'i0' });
    assert.ok(JSON.stringify(fightPlaces(g, D(g), R)).includes(`:${s.id}"`), `«${s.n}» на «Бое»`);
    // вещь даёт сам эффект: дорогой порошок и свиток компонентов не спрашивают
    assert.notEqual(no(g, { t: 'cast', spell: s.id, via: 'res', res: /** @type {any} */ (res(g))[0] })?.need?.field, 'comp', s.n);
  }
  h = run(h, { t: 'store.set' });
  assert.equal(res(h), undefined);
  assert.deepEqual(h.state.store, { uid: 'i3', off: true });
  assert.equal(no(h, { t: 'store.set' })?.code, 'same');
  assert.equal(no(h, { t: 'store.set', spell: 'fireball', uid: 'i3' })?.code, 'bad');
  assert.equal(no(h, { t: 'store.set', spell: 'web', uid: 'i2' })?.code, 'bad', 'доспех не подходит');
  assert.equal(no(run(h, ...FIGHT), { t: 'store.set', spell: 'web', uid: 'i3' })?.code, 'fight');
  assert.deepEqual(storeItems(h, R, D(h)).map((/** @type {any} */ x) => x.uid), ['i0', 'i3', 'i4']);
  h = run(h, { t: 'store.set', spell: 'web', uid: 'i3' }, { t: 'item.drop', uid: 'i3' });
  assert.equal(h.state.store.uid, 'other', 'кинжал отдали: заклинание у друга');
});

test('Эликсиры: отданный флакон уходит с полки без траты хода, его можно вернуть, утром склянки пусты', () => {
  let h = run(shelfHero(6), ...FIGHT, { t: 'elixir.give', row: 'elixir-healing' });
  assert.deepEqual([h.state.act[0].opts.rows, h.state.flasks], [['elixir-healing', 'elixir-flight'], ['elixir-healing']]);
  assert.ok(!h.state.turn.used?.action);
  assert.equal(no(h, { t: 'elixir.give', row: 'elixir-boldness' })?.code, 'none');
  h = run(h, { t: 'elixir.give', row: 'elixir-healing', back: true });
  assert.equal(h.state.flasks, undefined);
  assert.equal(h.state.act[0].opts.rows.length, 3);
  h = run(h, ...['elixir-healing', 'elixir-healing', 'elixir-flight'].map((row) => ({ t: 'elixir.give', row })));
  assert.deepEqual(acts(h), [], 'полка пуста: эффекта нет');
  h = run(h, { t: 'elixir.give', row: 'elixir-flight', back: true });
  assert.deepEqual(h.state.act[0].opts.rows, ['elixir-flight'], 'вернули на пустую полку');
  h = run(h, { t: 'fight.end' }, { t: 'rest.long' });
  assert.equal(h.state.flasks, undefined);
});

test('Мистический доспех: снять — действие; другой доспех его кончает; снятый доспех и другая модель гасят «Защитное поле»', () => {
  const h = armorHero(6), ok = (/** @type {any} */ x, /** @type {string} */ id) => D(x).acts.find((/** @type {any} */ a) => a.id === id)?.ok !== false;
  const keys = (/** @type {any} */ x) => JSON.stringify(fightPlaces(x, D(x), R));
  assert.ok(ok(h, 'defensive-field') && keys(h).includes('act:defensive-field'));
  const inside = run(h, { t: 'mode.set', mode: 'armor-model', opt: 'infiltrator' });
  assert.ok(!ok(inside, 'defensive-field') && !keys(inside).includes('act:defensive-field'), 'у Лазутчика поля нет и плитки нет');
  const f = run(h, ...FIGHT, { t: 'act.end', id: 'arcane-armor' });
  assert.ok(f.state.turn.used.action);
  assert.ok(!ok(f, 'defensive-field'));
  assert.equal(no(run(h, ...FIGHT, use('dodge')), { t: 'act.end', id: 'arcane-armor' })?.code, 'no-action');
  const bare = run(h, { t: 'item.off', uid: 'i2' });
  assert.ok(D(bare).idle.includes('arcane-armor') && !ok(bare, 'defensive-field'));
  h.bag.items.push({ uid: 'x', id: 'chain-mail' });
  assert.ok(!acts(run(h, { t: 'item.off', uid: 'i2' }, { t: 'item.wear', uid: 'x', slot: 'armor' })).includes('arcane-armor'));
});

const GUN = (/** @type {string} */ k, /** @type {any} */ more = {}) => use('eldritch-cannon', { pick: { 'cannon-kind': `cannon-${k}` }, ...more });
test('Две разные пушки: каждая помнит вид и срабатывает раз за ход; взрыв касается одной', () => {
  let h = run(gunHero(15), ...FIGHT, GUN('flamethrower'), GUN('protector', { alt: true, slot: 1 }));
  const [a, b] = h.state.sum.map((/** @type {any} */ s) => s.uid);
  assert.equal(no(h, { t: 'attack', with: 'cannon-force-ballista' })?.code, 'no-gun', 'баллисты нет');
  assert.equal(no(h, use('cannon-flamethrower', { sum: b }))?.code, 'gun-shot');
  h = run(h, use('cannon-flamethrower', { sum: a }));
  assert.equal(no(h, use('cannon-flamethrower', { sum: a }))?.code, 'gun-shot');
  h = run(h, use('cannon-protector', { sum: b, self: true }));
  assert.deepEqual(h.state.turn.used.guns, [a, b]);
  h = run(h, { t: 'turn.end' }, { t: 'turn.start' }, use('cannon-detonate', { sum: b }));
  assert.deepEqual(h.state.sum.map((/** @type {any} */ s) => s.uid), [a]);
  assert.ok(acts(h).includes('eldritch-cannon'), 'вторая стоит');
  h = run(h, { t: 'fight.end' }, { t: 'summon.end', uid: a });
  assert.ok(!acts(h).includes('eldritch-cannon'), 'последняя ушла: кончилось и умение');
});

test('Баллиста бьёт броском атаки той пушкой, которую назвали; прежняя запись без вида остаётся огнемётом', () => {
  let h = run(gunHero(15), ...FIGHT, GUN('force-ballista'), GUN('force-ballista', { alt: true, slot: 1 }));
  const [a, b] = h.state.sum.map((/** @type {any} */ s) => s.uid);
  h = run(h, { t: 'attack', with: 'cannon-force-ballista', opts: { sum: b } });
  assert.deepEqual(h.state.turn.used.guns, [b]);
  h = run(h, { t: 'attack', with: 'cannon-force-ballista', opts: { sum: a } });
  assert.deepEqual(h.state.turn.used.guns, [b, a]);
  const old = run(gunHero(6), GUN('flamethrower'));
  delete old.state.sum[0].pick;
  assert.equal(no(old, use('cannon-flamethrower')), undefined);
});

test('Новые шаги отменяются целиком', () => {
  const list = /** @type {Array<[any, any]>} */ ([[forgeHero(11), { t: 'store.set', spell: 'web', uid: 'i3' }], [shelfHero(6), { t: 'elixir.give', row: 'elixir-flight' }], [armorHero(9), inf('enhanced-weapon', 'i2/weapon')], [gunHero(6), GUN('protector')]]);
  for (const [h, cmd] of list) {
    const r = play(journal(h), cmd, R, { src: () => 0 });
    assert.equal(r.no, undefined, r.no?.n);
    const back = play(r.journal, { t: 'undo' }, R, {}).journal.hero;
    const bare = (/** @type {any} */ x) => { const { log, ...rest } = x; return rest; };
    assert.deepEqual(bare(back), bare(h), cmd.t);
  }
});
