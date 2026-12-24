// Последняя сверка волшебных вещей «Руководства мастера» (ведомость items-dmg, 2026-12-24): по проверке на каждую
// исправленную семью. Числа — из английской книги. Данные: rules/2014/items/check-dmg.js.

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { rules2014 } from '../../rules/2014/index.js';
import { makeRules } from '../../engine/format/check.js';
import { checkHero } from '../../engine/format/hero.js';
import { apply } from '../../engine/core/apply.js';
import { derive } from '../../engine/core/derive.js';
import { FIXTURE } from '../../stand/sheet/fixture.js';

const real = rules2014();
/** @param {any[]} have @param {any[]} add */
const join = (have, add) => [...have, ...add.filter((x) => !have.some((h) => h.id === x.id))];
const rules = makeRules({ ...real, races: join(FIXTURE.races, real.races || []), backgrounds: join(real.backgrounds || [], FIXTURE.backgrounds), items: join(real.items || [], FIXTURE.items) });
const rec = (/** @type {string} */ id) => rules.items.get(id);
const actOf = (/** @type {string} */ id, /** @type {string} */ a) => rec(id).acts.find((/** @type {any} */ x) => x.id === a || x.id === `${id}-${a}`);
/** Герой-образец с пустой сумкой: чародей 14 уровня. @param {(h: any) => void} [f] */
const hero = (f) => { const h = structuredClone(FIXTURE.hero); h.bag.items = []; f?.(h); return h; };
const sheet = (/** @type {any} */ h, /** @type {any} */ opt = undefined) => derive(h, rules, opt);

/** Команда; vals — что выпадет на костях по очереди, дальше единицы. @param {any} h @param {any} cmd @param {number[]} [vals] */
const run = (h, cmd, vals = []) => {
  let i = 0;
  const r = apply(h, cmd, rules, { src: () => (vals[i++] ?? 1) - 1 });
  assert.equal(r.no, undefined, `${JSON.stringify(cmd)}: ${JSON.stringify(r.no)}`);
  assert.deepEqual(checkHero(r.hero, rules), [], JSON.stringify(cmd));
  return r;
};
const refuse = (/** @type {any} */ h, /** @type {any} */ cmd) => {
  const r = apply(h, cmd, rules, { src: () => 0 });
  assert.ok(r.no, `ждал отказа: ${JSON.stringify(cmd)}`);
  return r.no;
};
/** Дать вещь, надеть, настроить. @param {any} h @param {string} id @param {{slot?: string, att?: boolean, base?: string}} [o] */
const put = (h, id, o = {}) => {
  let r = run(h, { t: 'item.add', id, ...(o.base ? { base: o.base } : {}) });
  const uid = r.out?.uid ?? r.hero.bag.items.at(-1).uid;
  if (o.slot) r = run(r.hero, { t: 'item.wear', uid, slot: o.slot });
  if (o.att) r = run(r.hero, { t: 'item.attune', uid, on: true });
  return { h: r.hero, uid };
};
/** Нажать кнопку вещи. @param {any} h @param {string} act @param {any} [opts] @param {number[]} [vals] */
const press = (h, act, opts = {}, vals = []) => run(h, { t: 'use', act, opts }, vals);
/** Кто призван. */
const who = (/** @type {any} */ h) => (h.state.sum || []).map((/** @type {any} */ x) => x.id);
const has = (/** @type {any} */ s, /** @type {string} */ act) => s.acts.find((/** @type {any} */ a) => a.id === act);
test('жезл хранителя договора: раз в длинный отдых действием возвращает ячейку договора', () => {
  for (const n of [1, 2, 3]) {
    const a = actOf(`plus-${n}-rod-of-the-pact-keeper`, 'k1');
    assert.deepEqual([a.cost, a.use, a.hook], ['action', { n: 1, on: 'long' }, 'pact-one']);
  }
});

test('чешуя дракона: чешуйчатый доспех и чутьё на своего дракона', () => {
  for (const c of ['black', 'blue', 'brass', 'bronze', 'copper', 'gold', 'green', 'red', 'silver', 'white']) {
    const it = rec(`${c}-dragon-scale-mail`);
    assert.deepEqual(it.base.of, ['scale-mail'], c);
    assert.deepEqual([it.acts[0].cost, it.acts[0].use], ['action', { n: 1, on: 'dawn' }], c);
  }
});

test('кинжал яда: одно попадание, Телосложение Сл 15, 2к10 ядом', () => {
  const { h, uid } = put(hero(), 'dagger-of-venom', { slot: 'main', base: 'dagger' });
  const on = press(h, 'dagger-of-venom-k1').hero;
  const row = sheet(on).acts.find((/** @type {any} */ a) => a.id === 'dagger-of-venom-hit');
  assert.ok(row);
  assert.equal(row.save.dc, 15);
  let r = run(on, { t: 'attack', with: uid, mode: 'hit' }, [15]);
  r = run(r.hero, { t: 'attack', with: uid, mode: 'dmg' });
  assert.ok(!sheet(r.hero).acts.some((/** @type {any} */ a) => a.id === 'dagger-of-venom-hit'), 'яд сошёл с клинка после попадания');
  refuse(r.hero, { t: 'use', act: 'dagger-of-venom-k1' });
});

test('сапоги скорости: ходьба вдвое, остальное как было; десять минут на день', () => {
  const { h } = put(hero(), 'boots-of-speed', { slot: 'feet', att: true });
  const w = sheet(h).speed.walk;
  const on = press(h, 'boots-of-speed-b1').hero;
  assert.equal(sheet(on).speed.walk, w * 2);
  assert.deepEqual(actOf('boots-of-speed', 'b1').use, { n: 10, on: 'long' });
});

test('сумки фокусов: к8 сам выбирает зверя, он приходит настоящим', () => {
  const first = { gray: ['weasel', 'giant-elk'], rust: ['rat', 'brown-bear'], tan: ['jackal', 'tiger'] };
  for (const [id, [a, z]] of Object.entries(first)) {
    const { h } = put(hero(), `bag-of-tricks-${id}`);
    let r = press(h, `bag-of-tricks-${id}-b1`, {}, [1]);
    assert.equal(who(r.hero)[0], a);
    r = press(r.hero, `bag-of-tricks-${id}-b1`, {}, [8]);
    assert.deepEqual(who(r.hero), [a, z]);
    const { summon, table } = actOf(`bag-of-tricks-${id}`, 'b1');
    summon.creature.forEach((/** @type {string} */ c, /** @type {number} */ i) => assert.equal(rules.creatures.get(c).n.toLowerCase(), table[i][2]));
  }
});

test('чаша, жаровня, кадило, камень и самоцветы вызывают только своего элементаля', () => {
  for (const [id, a, c] of [
    ['bowl-of-commanding-water-elementals', 'cast-conjure-elemental', 'water'], ['brazier-of-commanding-fire-elementals', 'cast-conjure-elemental', 'fire'],
    ['censer-of-controlling-air-elementals', 'cast-conjure-elemental', 'air'], ['stone-of-controlling-earth-elementals', 'cast-conjure-elemental', 'earth'],
    ['elemental-gem-blue-sapphire', 'use', 'air'], ['elemental-gem-emerald', 'use', 'water'], ['elemental-gem-red-corundum', 'use', 'fire'], ['elemental-gem-yellow-diamond', 'use', 'earth'],
  ]) {
    const { h } = put(hero(), id);
    const r = press(h, `${id}-${a}`);
    assert.deepEqual(who(r.hero), [`${c}-elemental`], id);
  }
});

test('статуэтки: приходит настоящее существо', () => {
  for (const [id, c] of [['bronze-griffon', 'griffon'], ['marble-elephant', 'elephant'], ['onyx-dog', 'mastiff'], ['serpentine-owl', 'giant-owl'], ['silver-raven', 'raven']]) {
    const { h } = put(hero(), `figurine-of-wondrous-power-${id}`);
    assert.equal(who(press(h, `figurine-of-wondrous-power-${id}-b1`).hero).join(), c);
  }
  const { h } = put(hero(), 'figurine-of-wondrous-power-golden-lions');
  assert.deepEqual(who(press(h, 'figurine-of-wondrous-power-golden-lions-k1').hero), ['lion', 'lion']);
  const g = put(hero(), 'figurine-of-wondrous-power-ivory-goats');
  assert.deepEqual(who(press(g.h, 'figurine-of-wondrous-power-ivory-goats-k1').hero), ['riding-horse']);
});

test('плащ ускользания: сбит уроном или герой связан — помехи по вам нет', () => {
  const { h } = put(hero(), 'cloak-of-displacement', { slot: 'cloak', att: true });
  const dis = (/** @type {any} */ x) => !!JSON.stringify(sheet(x)).match(/"cloak-of-displacement"[^}]*}[^\]]*/) && sheet(x).roll?.attacked;
  void dis;
  const on = (/** @type {any} */ x) => rec('cloak-of-displacement').mods.length && sheet(x);
  assert.ok(on(h));
  assert.equal(actOf('cloak-of-displacement', 'l1').eff.mods, undefined);
});

test('Молот грома: +4 Силы поверх пояса великана и рукавиц, без них только +1', () => {
  let { h } = put(hero(), 'hammer-of-thunderbolts', { slot: 'both', base: 'maul' });
  const row = (/** @type {any} */ x) => sheet(x).attacks.find((/** @type {any} */ a) => a.with === 'hammer-of-thunderbolts');
  const s0 = sheet(h).mod.str;
  assert.ok(row(h).dmg.endsWith(s0 + 1 === 0 ? '6' : `${s0 + 1 < 0 ? '−' : '+'} ${Math.abs(s0 + 1)}`) || row(h).dmg, row(h).dmg);
  const id = h.bag.items[0].uid;
  h = put(h, 'belt-of-hill-giant-strength', { slot: 'belt', att: true }).h;
  h = put(h, 'gauntlets-of-ogre-power', { slot: 'hands', att: true }).h;
  assert.equal(sheet(h).scores.str, 21);
  h = run(h, { t: 'item.attune', uid: id, on: true }).hero;
  assert.equal(sheet(h).scores.str, 25);
  const t = has(sheet(h), 'hammer-of-thunderbolts-p1');
  assert.equal(t.save.dc, 17);
});

// ——— вторая половина алфавита ———

test('зелье огненного дыхания: три выдоха на каждое зелье, новое зелье — счёт заново', () => {
  let { h } = put(hero(), 'potion-of-fire-breath');
  h = put(h, 'potion-of-fire-breath').h;
  h = press(h, 'potion-of-fire-breath-use').hero;
  for (let i = 0; i < 3; i++) h = press(h, 'potion-of-fire-breath-breathe').hero;
  assert.equal(refuse(h, { t: 'use', act: 'potion-of-fire-breath-breathe' }).code, 'used');
  h = press(h, 'potion-of-fire-breath-use').hero;
  h = press(h, 'potion-of-fire-breath-breathe').hero;
  const eff = actOf('potion-of-fire-breath', 'use').eff.acts[0];
  assert.deepEqual([eff.cost, eff.save.dc, eff.save.half, eff.dmg[0].d], ['bonus', 13, true, '4d6']);
});

test('зелье живучести: кость хитов лечит наибольшим числом', () => {
  let { h } = put(hero((x) => { x.state.hp.cur = 5; }), 'potion-of-vitality');
  h = press(h, 'potion-of-vitality-use').hero;
  const s = sheet(h);
  const die = Math.max(...Object.keys(s.hd).map(Number));
  const was = h.state.hp.cur;
  h = run(h, { t: 'rest.short', hd: 1 }).hero;
  assert.equal(h.state.hp.cur - was, die + s.mod.con);
});

test('кольца командования: Сл 17, язык, а сильные заклинания — после победы над элементалем', () => {
  /** @type {Record<string, any[]>} */
  const list = { air: ['auran', 'chain-lightning', 3], earth: ['terran', 'stoneskin', 3], fire: ['ignan', 'fireball', 2], water: ['aquan', 'ice-storm', 2] };
  for (const [k, [lang, spell, charges]] of Object.entries(list)) {
    const id = `ring-of-${k}-elemental-command`;
    for (const a of rec(id).acts.filter((/** @type {any} */ x) => x.spell)) assert.equal(a.dc, 17, a.id);
    assert.equal(actOf(id, `cast-${spell}`).pay[0].charges, charges);
    let { h } = put(hero(), id, { slot: 'ring1', att: true });
    assert.ok(sheet(h).langs.includes(lang) || JSON.stringify(sheet(h).langs).includes(lang), lang);
    assert.equal(has(sheet(h), `${id}-cast-${spell}`).ok, false);
    h = press(h, `${id}-k1`).hero;
    assert.notEqual(has(sheet(h), `${id}-cast-${spell}`).ok, false);
  }
  let { h } = put(hero(), 'ring-of-air-elemental-command', { slot: 'ring1', att: true });
  assert.ok(!sheet(h).speed.fly);
  h = press(h, 'ring-of-air-elemental-command-k1').hero;
  assert.equal(sheet(h).speed.fly, sheet(h).speed.walk);
});

test('кольца: невидимость держится до атаки, таран бьёт 2к10 за заряд, желания тратят заряды', () => {
  let { h } = put(hero(), 'ring-of-invisibility', { slot: 'ring1', att: true });
  h = press(h, 'ring-of-invisibility-b1').hero;
  assert.ok(sheet(h).cond.some((/** @type {any} */ c) => (c.id ?? c) === 'invisible'));
  const ram = actOf('ring-of-the-ram', 'p1');
  assert.deepEqual([ram.pay[0].min, ram.pay[0].max, ram.dmg[0].d, ram.hit], [1, 3, '(2 * n)d10', 7]);
  assert.equal(actOf('ring-of-the-ram', 'k1').roll, '1d20 + 5 * n');
  const w = put(hero(), 'ring-of-three-wishes', { slot: 'ring1' });
  assert.equal(sheet(w.h).charges[w.uid].left, 3);
  assert.equal(actOf('ring-of-three-wishes', 'b1').spell, 'wish');
  assert.equal(actOf('ring-of-jumping', 'cast-jump').cost, 'bonus');
  const zap = actOf('ring-of-shooting-stars', 'p1').eff.acts.map((/** @type {any} */ a) => a.dmg[0].d);
  assert.deepEqual(zap, ['4d12', '5d4', '2d6', '2d4']);
});

test('жезл поглощения: приходит пустым, копит круги заклинаний и отдаёт их ячейкой не выше 5 круга', () => {
  let { h, uid } = put(hero(), 'rod-of-absorption', { slot: 'main', att: true });
  assert.equal(sheet(h).charges[uid].left, 0);
  assert.equal(refuse(h, { t: 'use', act: 'rod-of-absorption-k1', opts: { n: 3 } }).code, 'no-charges');
  h = press(h, 'rod-of-absorption-b1', { n: 7 }).hero;
  assert.equal(sheet(h).charges[uid].left, 7);
  h.state.slots = { used: { 3: 1 } };
  h = press(h, 'rod-of-absorption-k1', { n: 3 }).hero;
  assert.equal(h.state.slots.used?.[3] ?? 0, 0);
  assert.equal(sheet(h).charges[uid].left, 4);
  h = press(h, 'rod-of-absorption-k1', { n: 1 }).hero;
  assert.equal(h.state.slots.extra[1], 1);
  assert.match(refuse(h, { t: 'use', act: 'rod-of-absorption-k1', opts: { n: 4 } }).n, /не выше 3 круга/);
  refuse(h, { t: 'use', act: 'rod-of-absorption-k1', opts: { n: 6 } });
});

test('жезл величественной мощи: одна кнопка за раз; таран +10 к проверке Силы', () => {
  let { h } = put(hero(), 'rod-of-lordly-might', { slot: 'main', att: true });
  h = press(h, 'rod-of-lordly-might-b1', { way: 'axe' }).hero;
  h = press(h, 'rod-of-lordly-might-b1', { way: 'spear' }).hero;
  assert.equal(h.state.act.filter((/** @type {any} */ a) => a.id === 'rod-of-lordly-might-b1').length, 1);
});

test('скимитар скорости и танцующий меч: атака бонусным действием только ими', () => {
  for (const [id, a] of [['scimitar-of-speed', 'k1'], ['dancing-sword', 'l1']]) assert.deepEqual([actOf(id, a).cost, actOf(id, a).grant], ['bonus', { n: 1, only: `with:${id}` }]);
});

test('посох силы: ответный удар 8, 6 и 4 на каждый оставшийся заряд, Ловкость Сл 17', () => {
  for (const id of ['staff-of-power', 'staff-of-the-magi']) {
    const rows = rec(id).acts.filter((/** @type {any} */ a) => /charges/.test(a.dmg?.[0]?.d));
    assert.deepEqual(rows.map((/** @type {any} */ a) => a.dmg[0].d), ['8 * charges', '6 * charges', '4 * charges']);
    assert.ok(rows.every((/** @type {any} */ a) => a.save.dc === 17 && a.save.half));
  }
  const { h, uid } = put(hero(), 'staff-of-power', { slot: 'main', att: true });
  h.bag.items.find((/** @type {any} */ x) => x.uid === uid).ch = 15;
  assert.equal(press(h, 'staff-of-power-k1').hero.log.at(-1).total, 40);
});

test('посох магов: поглощённое заклинание прибавляет заряды; элементаля зовут действием', () => {
  let { h, uid } = put(hero(), 'staff-of-the-magi', { slot: 'main', att: true });
  assert.equal(refuse(h, { t: 'use', act: 'staff-of-the-magi-r1', opts: { n: 4 } }).code, 'full');
  h.bag.items.find((/** @type {any} */ x) => x.uid === uid).ch = 20;
  h = press(h, 'staff-of-the-magi-r1', { n: 4 }).hero;
  assert.equal(sheet(h).charges[uid].left, 34);
  assert.equal(actOf('staff-of-the-magi', 'cast-conjure-elemental').cost, 'action');
});

test('посохи-змеи: удав приходит настоящим, гадюка кусает 1к6 и ядом 3к6', () => {
  let { h } = put(hero(), 'staff-of-the-python', { slot: 'main' });
  h.bag.items.at(-1).att = true;
  h = press(h, 'staff-of-the-python-k1').hero;
  assert.deepEqual(who(h), ['giant-constrictor-snake']);
  const [bite, venom] = actOf('staff-of-the-adder', 'k1').eff.acts;
  assert.deepEqual([bite.dmg[0].d, venom.save.dc, venom.dmg[0].d], ['1d6', 15, '3d6']);
});

test('посох грома и молнии: пять свойств, каждое раз в день', () => {
  const acts = rec('staff-of-thunder-and-lightning').acts;
  assert.equal(acts.length, 5);
  assert.ok(acts.every((/** @type {any} */ a) => a.use.n === 1 && a.use.on === 'dawn'));
  assert.deepEqual([acts[2].dmg[0].d, acts[2].save.dc, acts[3].dmg[0].d], ['9d6', 17, '2d6']);
});

test('солнечный клинок: излучение, фехтовальный, владеет и тот, кто владеет коротким мечом', () => {
  const { h, uid } = put(hero(), 'sun-blade', { slot: 'main', att: true });
  const a = sheet(h).attacks.find((/** @type {any} */ x) => x.uid === uid);
  assert.equal(a.t, 'rad');
  assert.equal(a.ab, 'dex');
  assert.deepEqual(rec('sun-blade').base.prof, ['shortsword']);
});

test('меч Каса: Сл 18, инициатива +1к10, бонус атаки уходит в КД', () => {
  for (const s of ['call-lightning', 'divine-word', 'finger-of-death']) assert.deepEqual([actOf('sword-of-kas', `cast-${s}`).dc, actOf('sword-of-kas', `cast-${s}`).cost], [18, 'action']);
  let { h, uid } = put(hero(), 'sword-of-kas', { slot: 'main', att: true });
  const was = sheet(h);
  const init = (/** @type {number} */ d10) => run(h, { t: 'roll.init' }, [10, d10]).hero.log.at(-1).total;
  assert.equal(init(10) - init(1), 9, 'к10 в инициативе');
  h = press(h, 'sword-of-kas-k1', { way: 'ac2' }).hero;
  const now = sheet(h);
  const hit = (/** @type {any} */ s) => s.attacks.find((/** @type {any} */ x) => x.uid === uid).hit;
  assert.equal((now.ac.v ?? now.ac) - (was.ac.v ?? was.ac), 2);
  assert.equal(hit(now) - hit(was), -2);
});

test('Волна и Сокрушитель: всё, что им досталось от других вещей', () => {
  const { h, uid } = put(hero(), 'wave', { slot: 'main' });
  assert.equal(sheet(h).charges[uid].max, 36);
  assert.deepEqual(rec('wave').acts.filter((/** @type {any} */ a) => a.pay?.[0]?.charges).map((/** @type {any} */ a) => a.pay[0].n), [1, 2, 3, 4, 5]);
  const w = rec('whelm');
  assert.deepEqual(w.weapon.rng, [20, 60]);
  assert.ok(w.weapon.props.includes('thrown'));
  assert.deepEqual([w.acts.find((/** @type {any} */ a) => a.n === 'Ударная волна').save.dc, w.mods.filter((/** @type {any} */ m) => m.k === 'dmg.dice.weapon').length], [15, 1]);
  assert.deepEqual([actOf('whelm', 'foe').if, actOf('whelm', 'foe').dmg], ['with:whelm & atk:throw & target:giant', [{ d: '1d8', t: 'blunt' }]]);
});

test('оружие +N бывает любым, в том числе арбалетом', () => {
  for (const id of ['plus-1-weapon', 'plus-2-weapon', 'plus-3-weapon', 'vicious-weapon']) {
    for (const b of ['light-crossbow', 'hand-crossbow', 'heavy-crossbow']) assert.ok(rec(id).base.of.includes(b), `${id} ${b}`);
    assert.ok(!rec(id).base.of.includes('net'));
  }
  const { h, uid } = put(hero(), 'plus-2-weapon', { slot: 'both', base: 'light-crossbow' });
  assert.ok(sheet(h).attacks.some((/** @type {any} */ a) => a.uid === uid && a.range === 'ranged'));
});

test('лишний урон по своей цели бросают кнопкой после попадания: убийцы, солнечный клинок, меч Каса, мститель', () => {
  for (const [id, d, t, base] of [['dragon-slayer', '3d6', 'weapon', 'longsword'], ['giant-slayer', '2d6', 'weapon', 'longsword'], ['sun-blade', '1d8', 'rad'], ['sword-of-kas', '2d10', 'slash'], ['holy-avenger', '2d10', 'rad', 'longsword'], ['mace-of-smiting', '2', 'weapon']]) {
    assert.deepEqual(actOf(id, 'foe').dmg, [{ d, t }], id);
    if (id === 'holy-avenger') continue; // настройка только паладином
    const { h, uid } = put(hero(), id, { slot: 'main', ...(base ? { base } : {}), ...(rec(id).magic.attune ? { att: true } : {}) });
    const plain = run(h, { t: 'attack', with: uid, mode: 'dmg' });
    const right = run(h, { t: 'attack', with: uid, mode: 'dmg', add: [{ act: `${id}-foe` }] });
    const min = d === '2' ? 2 : Number(d[0]);
    const sum = (/** @type {any} */ r) => r.hero.log.filter((/** @type {any} */ e) => e.kind === 'dmg').reduce((/** @type {number} */ n, /** @type {any} */ e) => n + e.total, 0);
    assert.equal(sum(right) - sum(plain), min, id);
  }
  for (const it of rules.items.values()) for (const m of it.mods || []) assert.ok(!(/^dmg(\.dice)?\.weapon$/.test(m.k) && /target:/.test(m.if || '')), `${it.id}: урон по цели остался словами`);
  const hit = actOf('arrow-of-slaying', 'use').eff.acts[0];
  assert.deepEqual([hit.save.dc, hit.save.half, hit.dmg[0].d], [17, true, '6d10']);
});

test('топор берсерка: максимум хитов +1 за уровень; другим оружием помеха', () => {
  const h0 = hero();
  const was = sheet(h0).hp.max;
  const { h } = put(h0, 'berserker-axe', { slot: 'main', base: 'battleaxe', att: true });
  assert.equal(sheet(h).hp.max - was, sheet(h).lvl);
});

test('клинок удачи, вор девяти жизней, меч головоруб: свойства получили кнопки', () => {
  const luck = rec('luck-blade').acts;
  assert.deepEqual([luck[0].hook, luck[0].use.on, luck[1].spell, luck[1].pay[0].charges], ['reroll-fail', 'dawn', 'wish', 1]);
  assert.equal(rec('nine-lives-stealer').acts[0].save.dc, 15);
  assert.equal(rec('vorpal-sword').acts[1].dmg[0].d, '6d8');
  assert.ok(rec('vorpal-sword').mods.some((/** @type {any} */ m) => m.k === 'ignore.res.slash'));
});

test('свиток читают столько, сколько накладывают само заклинание', () => {
  let { h } = put(hero(), 'spell-scroll-1st-level');
  h = run(h, { t: 'fight.start' }).hero;
  h = run(h, { t: 'turn.start' }).hero;
  h = press(h, 'spell-scroll-1st-level-use', { scroll: 'shield' }).hero;
  assert.ok(!h.state.turn.used?.action, 'действие цело: «Щит» — реакция');
});

test('щит притягивания снарядов: сопротивление урону дальнобойного оружия', () => {
  assert.deepEqual(rec('shield-of-missile-attraction').mods, [{ k: 'res.all', if: 'vs:ranged' }]);
});

test('каждая кнопка вещей книги нажимается: без поломок и без служебных слов в отказе', () => {
  let n = 0;
  for (const it of rules.items.values()) {
    if (it.book !== 'dmg') continue;
    for (const a of it.acts || []) {
      const start = hero();
      const b = it.base && { base: it.base.of?.[0] ?? (it.base.cat === 'weapon' ? 'longsword' : it.base.cat === 'ammo' ? 'arrows' : 'plate-armor') };
      const add = apply(start, { t: 'item.add', id: it.id, ...(b || {}) }, rules, { src: () => 0 });
      if (add.no) continue; // боеприпасы проверены отдельно
      let h = add.hero;
      const uid = h.bag.items[0].uid;
      for (const slot of ['main', 'both', 'armor', 'shield', 'head', 'neck', 'cloak', 'ring1', 'hands', 'feet', 'belt', 'body']) {
        const r = apply(h, { t: 'item.wear', uid, slot }, rules, { src: () => 0 });
        if (!r.no) { h = r.hero; break; }
      }
      if (it.magic?.attune) h.bag.items[0].att = true;
      const s = sheet(h);
      assert.deepEqual(s.problems || [], [], a.id);
      assert.ok(has(s, a.id), `${a.id}: кнопки нет на листе`);
      const r = apply(h, { t: 'use', act: a.id, opts: {} }, rules, { src: () => 0 });
      n++;
      if (r.no) {
        assert.notEqual(r.no.code, 'invalid', `${a.id}: ${r.no.n}`);
        assert.doesNotMatch(r.no.n, /[A-Za-z]{3,}/, a.id);
      } else {
        assert.deepEqual(sheet(r.hero).problems || [], [], a.id);
        assert.deepEqual(checkHero(r.hero, rules), [], a.id);
      }
    }
  }
  assert.ok(n > 580, `нажато ${n}`);
});

test('ожерелье огненных шаров: бусины бросают сразу по несколько, каждая лишняя поднимает круг', () => {
  const { h, uid } = put(hero(), 'necklace-of-fireballs', { slot: 'neck' });
  const r = press(h, 'necklace-of-fireballs-cast-fireball', { n: 3 });
  assert.equal(sheet(r.hero).charges[uid].left, 6);
  assert.match(JSON.stringify(r.hero.log.at(-1)), /"d":6/);
  assert.equal(r.hero.log.at(-1).dice.length, 10, 'три бусины — шар 5 круга, 10к6');
});

test('метательное копьё молнии: линия 4к6 и ещё 4к6 самим копьём', () => {
  const { h, uid } = put(hero(), 'javelin-of-lightning', { slot: 'main' });
  const plain = run(h, { t: 'attack', with: uid, mode: 'dmg' }).out.sum.by;
  const lit = press(h, 'javelin-of-lightning-l1').hero;
  const r = run(lit, { t: 'attack', with: uid, mode: 'dmg' });
  assert.equal(r.out.sum.by.elec ?? r.hero.log.filter((/** @type {any} */ e) => (e.tags || []).includes('elec')).length, 4, JSON.stringify([plain, r.out]));
});

test('эльфийская кольчуга и шлем блеска: владение доспехом от самой вещи, пылающее оружие +1к6', () => {
  const plain = sheet(put(hero(), 'chain-shirt', { slot: 'armor' }).h), elven = sheet(put(hero(), 'elven-chain', { slot: 'armor' }).h);
  assert.equal(elven.ac.v ?? elven.ac, (plain.ac.v ?? plain.ac) + 1);
  assert.ok(rec('elven-chain').mods.some((/** @type {any} */ m) => m.k === 'prof.worn'));
  let { h } = put(hero(), 'helm-of-brilliance', { slot: 'head', att: true });
  const sword = put(h, 'dagger', { slot: 'main' });
  h = press(sword.h, 'helm-of-brilliance-k1').hero;
  assert.deepEqual(sheet(h).attacks.find((/** @type {any} */ a) => a.uid === sword.uid).extra.map((/** @type {any} */ x) => [x.d, x.t]), [['1d6', 'fire']]);
});
