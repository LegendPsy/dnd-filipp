// Последняя сверка волшебных вещей из остальных книг правил и миров (ведомость items-books, 2026-12-24): по проверке на
// каждую исправленную семью и на каждое новое слово ядра. Числа — из английских книг. Данные: rules/2014/items/check-books.js.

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
/** Герой-образец с пустой сумкой: чародей 5 уровня. @param {(h: any) => void} [f] */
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
const attackOf = (/** @type {any} */ h, /** @type {string} */ uid) => sheet(h).attacks.find((/** @type {any} */ a) => a.uid === uid);
/** Владение лёгким доспехом чертой. @param {any} h */
const light = (h) => { h.build.lv[3].picks.asi = { feat: 'lightly-armored', ab: { dex: 1 } }; };

// ——— новые слова ядра ———

test('татуировка кровавой ярости: некротический урон лечит на столько же', () => {
  const { h } = put(hero((x) => { x.state.hp.cur = 10; }), 'blood-fury-tattoo', { slot: 'worn', att: true });
  const r = press(h, 'blood-fury-tattoo-p1', {}, [1, 2, 3, 4]);
  assert.equal(r.hero.state.hp.cur, 20, '4к6 = 10 урона, столько же хитов');
});

test('часовой амулет: перед броском атаки выпало 10', () => {
  let { h } = put(hero(), 'clockwork-amulet', { slot: 'neck', att: !!rec('clockwork-amulet').magic.attune });
  const w = put(h, 'dagger', { slot: 'main' });
  h = press(w.h, 'clockwork-amulet-l1').hero;
  let r = run(h, { t: 'attack', with: w.uid, mode: 'hit' }, [19]);
  assert.equal(r.hero.log.at(-1).total, 10 + attackOf(h, w.uid).hit);
  r = run(r.hero, { t: 'attack', with: w.uid, mode: 'hit' }, [19]);
  assert.equal(r.hero.log.at(-1).total, 19 + attackOf(h, w.uid).hit, 'только один бросок');
});

test('оружие, которое возвращается в руку: брошенное не лежит на земле', () => {
  for (const [id, base] of [['blade-of-broken-mirrors-dormant', 'dagger'], ['dwarven-thrower', 'warhammer'], ['elven-thrower', 'spear']]) {
    const w = put(hero(), id, { slot: 'main', base });
    w.h.bag.items[0].att = true;
    const row = attackOf(w.h, w.uid);
    assert.equal(row.returns, true, id);
    const r = run(w.h, { t: 'attack', with: w.uid, mode: 'hit', throw: true }, [15]);
    assert.ok(!r.hero.bag.items.find((/** @type {any} */ x) => x.uid === w.uid).away, id);
  }
});

test('когти копателя: сам выбираешь, сколько костей хитов потратить', () => {
  const { h } = put(hero((x) => { x.state.hp.cur = 5; }), 'delvers-claws', { slot: 'hands', att: true });
  const no = refuse(h, { t: 'use', act: 'delvers-claws-k1' });
  assert.deepEqual(no.need.from, [1, 2, 3]);
  const r = press(h, 'delvers-claws-k1', { n: 2 }, [3, 4]);
  assert.equal(r.hero.state.hp.cur, 5 + 7 + sheet(h).mod.con);
  assert.deepEqual(r.hero.state.hd, { 6: 2 });
});

test('колода многих вещей: две разные карты действуют вместе', () => {
  let { h } = put(hero(), 'deck-of-many-things', { slot: 'main' });
  const gift = rec('deck-of-many-things').acts.find((/** @type {any} */ a) => a.eff?.many).id;
  const cha = sheet(h).scores.cha;
  h = press(h, gift, { way: 'star-cha' }).hero;
  h = press(h, gift, { way: 'euryale' }).hero;
  assert.equal(sheet(h).scores.cha, cha + 2);
  assert.equal(h.state.act.filter((/** @type {any} */ a) => a.id === gift).length, 2);
});

test('шкура дикого стража: в облике ум свой, доспех и его +1, +2, +3 остаются', () => {
  for (const [s, n] of /** @type {[string, number][]} */ ([['dormant', 1], ['awakened', 2], ['exalted', 3]])) {
    const id = `hide-of-the-feral-guardian-${s}`;
    const { h } = put(hero(light), id, { slot: 'armor', att: true });
    const r = press(h, `${id}-cast-polymorph`).hero;
    const f = sheet(r).form;
    assert.deepEqual([f.id, f.kind], ['giant-owl', 'shapes']);
    assert.equal(sheet(r).scores.cha, sheet(h).scores.cha, 'Харизма своя');
    const owl = rules.creatures.get('giant-owl');
    assert.equal(f.ac, owl.ac + n, 'КД облика + доспех');
    assert.equal(f.attacks[0].hit, owl.actions[0].hit + n);
    refuse(r, { t: 'use', act: `${id}-cast-polymorph` });
  }
});

test('шлем богов: хранит заклинание одного бога, прежнее стирается', () => {
  let { h } = put(hero(), 'helm-of-the-gods', { slot: 'head', att: true });
  h = press(h, 'helm-of-the-gods-k1', { way: 'heliod' }).hero;
  assert.ok(has(sheet(h), 'helm-of-the-gods-cast-guiding-bolt'));
  assert.ok(!has(sheet(h), 'helm-of-the-gods-cast-identify'));
  h = press(h, 'helm-of-the-gods-k1', { way: 'thassa' }).hero;
  assert.ok(!has(sheet(h), 'helm-of-the-gods-cast-guiding-bolt'));
  h = press(h, 'helm-of-the-gods-cast-identify').hero;
  assert.equal(Object.values(sheet(h).charges)[0].left, 2, 'заряд потрачен');
});

// ——— числа и условия ———

test('молот рунного фокуса: +3 только в круге рун', () => {
  const w = put(hero(), 'hammer-of-runic-focus', { slot: 'both', att: true });
  const was = attackOf(w.h, w.uid).hit;
  assert.equal(attackOf(press(w.h, 'hammer-of-runic-focus-p1').hero, w.uid).hit, was + 3);
});

test('ножницы судьбы: 19 критует только по той цели, которой обрезали нити', () => {
  const w = put(hero(), 'fate-cutter-shears', { slot: 'main', att: true });
  assert.equal(attackOf(w.h, w.uid).crit, 20);
  const a = actOf('fate-cutter-shears', 'k1');
  assert.deepEqual([a.use, a.eff.mods[0]], [{ n: 1, on: 'dawn' }, { k: 'crit.range', v: 19, if: 'foe:fate-cutter-shears-k1' }]);
});

test('разумный молот: лишние 2к6 на половине хитов только у возвышенного, заклинания у каждого свои, Сл 17', () => {
  const g = rec('grovelthrash-exalted');
  assert.ok(g.mods.some((/** @type {any} */ m) => m.k === 'dmg.dice.weapon' && m.v === '2d6' && m.if === 'hp:under'));
  for (const s of ['earthquake', 'meld-into-stone', 'stone-shape']) assert.deepEqual([actOf('grovelthrash-exalted', `cast-${s}`).use, actOf('grovelthrash-exalted', `cast-${s}`).dc], [{ n: 1, on: 'dawn' }, 17]);
  assert.ok(sheet(put(hero(), 'grovelthrash-awakened', { slot: 'both', att: true }).h).speed.burrow > 0);
});

test('рунные ключи гильдий призывают своё существо', () => {
  for (const [g, c] of [['azorius', 'giant-eagle'], ['golgari', 'giant-scorpion'], ['gruul', 'rhinoceros']]) {
    const { h } = put(hero(), `${g}-keyrune`);
    h.bag.items[0].att = true; // настройка — только члену гильдии
    assert.deepEqual(who(press(h, `${g}-keyrune-b1`).hero), [c], g);
  }
});

test('щит, который работает «пока держите», работает в руке', () => {
  const { h } = put(hero(light), 'pariahs-shield', { slot: 'shield', att: true });
  assert.ok(has(sheet(h), 'pariahs-shield-k1'));
  const ac = sheet(h).ac.v ?? sheet(h).ac;
  const r = press(h, 'pariahs-shield-k1', { way: 'ac-2' });
  assert.equal(sheet(r.hero).ac.v ?? sheet(r.hero).ac, ac + 2);
});

test('щит черепахи: инициатива всегда от 1 на к20', () => {
  const { h } = put(hero(light), 'shield-of-the-tortoise', { slot: 'shield', att: true });
  const r = run(h, { t: 'roll.init' }, [15]);
  assert.equal(r.hero.log.at(-1).total, 1 + sheet(h).init);
});

test('лечит урон самого удара: весь (Сеющий разорение) или только излучение клинка (Хрустальный клинок)', () => {
  const low = (/** @type {any} */ x) => { x.state.hp.cur = 5; };
  const w = put(hero(low), 'crystal-blade', { slot: 'main', base: 'longsword' });
  w.h.bag.items[0].att = true;
  assert.equal(refuse(w.h, { t: 'use', act: 'crystal-blade-k1' }).code, 'need-roll', 'сначала урон');
  const hit = run(w.h, { t: 'attack', with: w.uid, mode: 'dmg' }, [7, 5]).hero;
  assert.equal(press(hit, 'crystal-blade-k1').hero.state.hp.cur, 5 + 5, 'к8 излучением, без к8 меча');
  const s = put(hero(low), 'ruins-wake-exalted', { slot: 'main', base: 'spear' });
  s.h.bag.items[0].att = true;
  const b = run(s.h, { t: 'attack', with: s.uid, mode: 'dmg' }, [4, 3, 3]).hero;
  const sum = b.log.filter((/** @type {any} */ e) => e.kind === 'dmg').reduce((/** @type {number} */ n, /** @type {any} */ e) => n + e.total, 0);
  assert.equal(press(b, 'ruins-wake-exalted-k3').hero.state.hp.cur, 5 + sum);
});

test('заводные доспехи: выпавшее на к20 становится 10, в любом броске', () => {
  const { h } = put(hero(), 'clockwork-armor', { slot: 'armor', base: 'ring-mail' });
  h.bag.items[0].att = true;
  const cast = run(h, { t: 'roll.save', ab: 'wis', dc: 15 }, [2]).hero;
  const e = cast.log.at(-1);
  const r = press(cast, 'clockwork-armor-k1', { roll: e.id });
  assert.equal(r.hero.log.at(-1).nat, 10);
  assert.equal(r.hero.log.at(-1).total, 10 + e.mod);
  assert.equal(r.out.hit, undefined, 'это не двадцатка');
});

test('штормовой аватар: дробящий урон звуком, колющий и рубящий электричеством', () => {
  let { h } = put(hero(), 'stormgirdle-exalted', { slot: 'belt', att: true });
  const [mace, sword] = [put(h, 'mace', { slot: 'main' }), put(h, 'longsword', { slot: 'main' })];
  assert.equal(attackOf(press(mace.h, 'stormgirdle-exalted-k1').hero, mace.uid).t, 'snd');
  assert.equal(attackOf(press(sword.h, 'stormgirdle-exalted-k1').hero, sword.uid).t, 'elec');
  h = press(mace.h, 'stormgirdle-exalted-k1').hero;
  assert.ok(has(sheet(h), 'stormgirdle-exalted-bolt'));
});

test('зубы Дальвер-Нара: вживить можно несколько, у каждого свои кнопки', () => {
  let { h } = put(hero(), 'teeth-of-dahlver-nar', { att: true });
  assert.ok(!has(sheet(h), 'teeth-of-dahlver-nar-t11'));
  h = press(h, 'teeth-of-dahlver-nar-k2', { way: 't11' }).hero;
  h = press(h, 'teeth-of-dahlver-nar-k2', { way: 't19' }).hero;
  const s = sheet(h);
  assert.ok(has(s, 'teeth-of-dahlver-nar-t11'), 'укус вампира');
  assert.equal(has(s, 'teeth-of-dahlver-nar-t19').dmg[0].d, '26d6');
  assert.ok(!has(s, 'teeth-of-dahlver-nar-t18'), 'невживлённый зуб молчит');
});

test('ритуальный нож: каждая душа внутри — ещё к4 урона', () => {
  let { h, uid } = put(hero(), 'rakdos-riteknife', { slot: 'main', base: 'dagger' });
  h.bag.items[0].att = true;
  h = press(press(h, 'rakdos-riteknife-k1').hero, 'rakdos-riteknife-k1').hero;
  assert.deepEqual(attackOf(h, uid).extra.map((/** @type {any} */ d) => [d.d, d.t]), [['2d4', 'necro']]);
  h.state.hp.cur = 5;
  h = press(h, 'rakdos-riteknife-k2', { n: 2 }, [6, 7]).hero;
  assert.equal(h.state.hp.cur, 18);
  assert.ok(!(attackOf(h, uid).extra || []).some((/** @type {any} */ d) => /[1-9]d/.test(d.d)), 'души ушли');
});

test('особый боеприпас: выстрел тратит штуку, а свойство действует на одну атаку', () => {
  const bow = put(hero(), 'shortbow', { slot: 'both' });
  let r = run(bow.h, { t: 'item.add', id: 'bloodseeker-ammunition', base: 'arrow', n: 3 });
  const n = () => r.hero.bag.items.find((/** @type {any} */ x) => x.id === 'bloodseeker-ammunition').n;
  assert.equal(n(), 3);
  r = press(r.hero, 'bloodseeker-ammunition-use');
  assert.equal(n(), 2);
  r = run(r.hero, { t: 'attack', with: bow.uid, mode: 'hit', yes: ['vs:bloodseeker'] }, [4, 17]);
  assert.equal(r.hero.log.at(-1).nat, 17, 'раненая цель: преимущество');
  assert.ok(!(r.hero.state.act || []).some((/** @type {any} */ a) => a.id === 'bloodseeker-ammunition-use'), 'эффект кончился с атакой');
  // обычная стрела — часть выстрела, а не действие
  assert.equal(rec('arrow').acts[0].cost, 'free');
});

test('снаряд для пращи тратится, только когда попал', () => {
  let r = run(hero(), { t: 'item.add', id: 'sling-bullets-of-althemone', base: 'sling-bullet', n: 2 });
  const n = () => r.hero.bag.items.find((/** @type {any} */ x) => x.id === 'sling-bullets-of-althemone').n ?? 1;
  r = press(r.hero, 'sling-bullets-of-althemone-use');
  assert.equal(n(), 2);
  r = press(r.hero, 'sling-bullets-of-althemone-stun');
  assert.equal(n(), 1);
});

test('клинок игрока: прибавка меча вычитается из спасбросков от смерти', () => {
  const { h, uid } = put(hero(), 'gamblers-blade', { slot: 'main', base: 'longsword' });
  h.bag.items[0].att = true;
  const was = attackOf(h, uid).hit;
  const g = press(h, 'gamblers-blade-k1', { way: 'plus-3' }).hero;
  assert.equal(attackOf(g, uid).hit, was + 3);
  g.state.hp.cur = 0;
  assert.equal(run(g, { t: 'roll.death' }, [12]).hero.log.at(-1).total, 9);
});

test('доспех защиты: максимум хитов +10 и ещё уровень', () => {
  const { h } = put(hero(), 'armor-of-safeguarding', { slot: 'armor', base: 'ring-mail' });
  const was = sheet(h).hp.max;
  h.bag.items[0].att = true;
  assert.equal(sheet(h).hp.max, was + 10 + sheet(h).lvl);
});

test('клинок кровопролития: урон с Телосложением, руна тратит кости хитов', () => {
  const { h, uid } = put(hero(), 'bloodshed-blade', { slot: 'main', base: 'longsword' });
  h.bag.items[0].att = true;
  const con = Math.max(1, sheet(h).mod.con);
  assert.deepEqual(rec('bloodshed-blade').mods, [{ k: 'dmg.weapon', v: 'max(1, mod.con)' }]);
  assert.equal(attackOf(h, uid).dmg, `1d8${con + sheet(h).mod.str > 0 ? ` + ${con + sheet(h).mod.str}` : ''}`);
  const r = press(h, 'bloodshed-blade-k2', { n: 2 }, [3, 4]);
  assert.equal(r.hero.log.at(-1).total, 7);
  assert.deepEqual(r.hero.state.hd, { 6: 2 });
});

test('воля когтя: сила ступеней и пять видов дыхания, каждый раз в день', () => {
  for (const [st, dc, d] of /** @type {[string, number, string][]} */ ([['dormant', 13, '3d6'], ['awakened', 15, '4d6'], ['exalted', 17, '5d6']])) {
    const id = `will-of-the-talon-${st}`;
    const b = rec(id).acts.filter((/** @type {any} */ a) => a.dmg);
    assert.equal(b.length, 5);
    for (const a of b) assert.deepEqual([a.save.dc, a.dmg[0].d, a.save.half, a.use.n], [dc, d, true, 1], a.id);
    assert.equal(rec(id).mods.filter((/** @type {any} */ m) => m.k.startsWith('res.')).length, st === 'dormant' ? 0 : 5);
  }
  const w = put(hero(), 'will-of-the-talon-dormant', { slot: 'main', base: 'war-pick' });
  w.h.bag.items[0].att = true;
  const r = press(w.h, 'will-of-the-talon-dormant-fire');
  refuse(r.hero, { t: 'use', act: 'will-of-the-talon-dormant-fire' });
  press(r.hero, 'will-of-the-talon-dormant-cold');
});

test('оружие драконьего гнева: выбранный вид добавляет урон, и растёт со ступенью', () => {
  for (const [st, d] of [['stirring', '1d6'], ['wakened', '2d6'], ['ascendant', '3d6']]) {
    const id = `${st}-dragons-wrath-weapon`;
    const { h, uid } = put(hero(), id, { slot: 'main', base: 'longsword' });
    h.bag.items[0].att = true;
    const no = refuse(h, { t: 'use', act: `${id}-k1` });
    const r = press(h, `${id}-k1`, { [no.need.field]: 'cold' });
    assert.ok(attackOf(r.hero, uid).extra.some((/** @type {any} */ x) => x.d === d && x.t === 'cold'), id);
  }
});

test('трость ветерана: навсегда становится обычным длинным мечом', () => {
  const { h } = put(hero(), 'veterans-cane', { slot: 'main' });
  const r = press(h, 'veterans-cane-b1');
  assert.deepEqual(r.hero.bag.items.map((/** @type {any} */ x) => x.id), ['longsword']);
});

test('дробитель чар: материальный компонент по цене заряда', () => {
  for (const [id, gp] of /** @type {[string, number][]} */ ([['orb-of-skoraeus', 300], ['ruby-weave-gem', 500]])) {
    const paid = rec(id).acts.filter((/** @type {any} */ a) => a.alter?.[0]?.k === 'comp');
    assert.deepEqual(paid.map((/** @type {any} */ a) => [a.pay[0].charges, a.alter[0].v]), [[1, `ME${gp}`], [2, `ME${gp * 2}`], [3, `ME${gp * 3}`]], id);
  }
});

test('слизь Кирзина: линия кислоты 8к8, Сл 15, раз в день', () => {
  const { h } = put(hero(), 'kyrzins-ooze', { slot: 'worn', att: true });
  const a = rec('kyrzins-ooze').acts.find((/** @type {any} */ x) => x.dmg);
  assert.deepEqual([a.dmg, a.save, a.area], [[{ d: '8d8', t: 'acid' }], { ab: 'dex', dc: 15, half: true }, { shape: 'line', size: 30, w: 5 }]);
  refuse(press(h, a.id).hero, { t: 'use', act: a.id });
});

test('каждая кнопка вещей остальных книг нажимается: без поломок и без служебных слов в отказе', () => {
  let n = 0;
  for (const it of rules.items.values()) {
    if (it.book === 'dmg') continue;   // эти проверены в items-dmg.test.js
    for (const a of it.acts || []) {
      const b = it.base && { base: it.base.of?.[0] ?? (it.base.cat === 'weapon' ? 'longsword' : it.base.cat === 'ammo' ? 'arrow' : 'plate-armor') };
      const add = apply(hero(), { t: 'item.add', id: it.id, ...(b || {}) }, rules, { src: () => 0 });
      assert.equal(add.no, undefined, `${it.id}: ${add.no?.n}`);
      let h = add.hero;
      const uid = h.bag.items[0].uid;
      for (const slot of ['main', 'both', 'armor', 'shield', 'head', 'neck', 'cloak', 'ring1', 'hands', 'feet', 'belt', 'body']) {
        const r = apply(h, { t: 'item.wear', uid, slot }, rules, { src: () => 0 });
        if (!r.no) { h = r.hero; break; }
      }
      if (it.magic?.attune) h.bag.items[0].att = true;
      if (a.kin) h.bag.items[0].kin = a.kin;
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
  assert.ok(n > 850, `нажато ${n}`);
});
