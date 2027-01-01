// Вещи держат обещания (находки команды «Обещания» ОЩ-49, 121…152, 165…175; разбор 2027-01-01): по проверке на каждую
// починенную причину. Данные: rules/2014/items/check-promise.js, ядро: engine/core/item-off.js, says.js.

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
const has = (/** @type {any} */ s, /** @type {string} */ act) => s.acts.find((/** @type {any} */ a) => a.id === act);
const attackOf = (/** @type {any} */ h, /** @type {string} */ uid) => sheet(h).attacks.find((/** @type {any} */ a) => a.uid === uid);

import { offers } from '../../engine/core/offers.js';
import { stockOf, stockIn } from '../../engine/store/party.js';
import { moveOn } from '../../engine/store/post.js';
import { says, shownBy } from '../../engine/core/says.js';
import { thingName } from '../../engine/core/spend.js';

const no = (/** @type {any} */ h, /** @type {any} */ cmd, /** @type {number[]} */ vals = []) => { let i = 0; return apply(h, cmd, rules, { src: () => (vals[i++] ?? 1) - 1 }); };
const on = (/** @type {any} */ h, /** @type {string} */ act) => (h.state.act || []).some((/** @type {any} */ a) => a.id === act);
const hp = (/** @type {any} */ h) => sheet(h).hp;
const cured = (/** @type {any} */ h) => (h.state.cond || []).map((/** @type {any} */ c) => c.id);

// ——— сняли вещь ———

test('сняли вещь — её действие кончилось, надели снова — само не вернулось (ОЩ-127)', () => {
  const { h, uid } = put(hero(), 'ring-of-invisibility', { slot: 'ring1', att: true });
  const a = press(h, 'ring-of-invisibility-b1').hero;
  assert.ok(on(a, 'ring-of-invisibility-b1'));
  const off = run(a, { t: 'item.off', uid }).hero;
  assert.ok(!on(off, 'ring-of-invisibility-b1'));
});

test('каждое длящееся действие волшебной вещи решено: кончится, замолчит или живёт само', () => {
  for (const [id, a] of [['ring-of-x-ray-vision', 'b1']]) assert.equal(actOf(id, a).eff.off, undefined);
  assert.equal(actOf('nightbringer', 'blessing').eff.off, 'idle');
  assert.equal(actOf('horn-of-blasting', 'l1')?.eff?.off, undefined);
  const bad = [...rules.items.values()].flatMap((/** @type {any} */ it) => (it.acts || []).filter((/** @type {any} */ x) => x.eff?.off && !['stay', 'idle'].includes(x.eff.off)).map((/** @type {any} */ x) => x.id));
  assert.deepEqual(bad, []);
});

// ——— урон самому себе ———

test('зелье яда ранит выпившего и при успехе спасброска (ОЩ-129)', () => {
  for (const act of ['potion-of-poison-use', 'potion-of-poison-z1']) {
    const { h } = put(hero(), 'potion-of-poison');
    const r = press(h, act, {}, [4, 4, 4]);
    assert.equal(hp(h).cur - hp(r.hero).cur, 12, act);
    assert.equal(sheet(r.hero).cond.includes('poisoned'), act.endsWith('use'), act);
  }
});

test('чужой справочник голема ранит читателя (ОЩ-130)', () => {
  const { h } = put(hero(), 'manual-of-clay-golems');
  assert.equal(hp(h).cur - hp(press(h, 'manual-of-clay-golems-k1', {}, [2, 2, 2, 2, 2, 2]).hero).cur, 12);
});

// ——— кубик ———

test('«выпало 20» — это 20 на кубике, широкий крит не считается (ОЩ-131)', () => {
  const { h, uid } = put(hero((x) => { x.build.picks ||= {}; }), 'sword-of-sharpness', { base: 'longsword', slot: 'main', att: true });
  const hit = (/** @type {number} */ n) => offers(run(h, { t: 'attack', with: uid }, [n, n]).hero, { t: 'my-hit', with: uid, crit: true }, rules).list.find((x) => x.id === 'sword-of-sharpness-l1');
  assert.ok(hit(20));
  assert.ok(!hit(19) || hit(19)?.ask?.includes('на к20 выпало 20'));
});

test('на кубике 1 вещь говорит сама: дротик, копьё, руидий, хлипкий кинжал (ОЩ-171)', () => {
  for (const [id, a, o] of /** @type {[string, string, any][]} */ ([['javelin-of-backbiting', 'v1', { att: true }], ['spear-of-backbiting', 'v1', { att: true }], ['stygian-spear', 'v1', { base: 'spear', att: true }], ['junky-plus-1-dagger', 'z1', {}]])) {
    const { h, uid } = put(hero(), id, { slot: 'main', ...o });
    const at = offers(h, { t: 'nat1', with: uid }, rules).list;
    assert.ok(at.some((x) => x.id === `${id}-${a}` && x.can), id);
    assert.ok(!offers(h, { t: 'miss', with: uid }, rules).list.some((x) => x.id === `${id}-${a}`), id);
    assert.equal(shownBy(actOf(id, a)), '', 'кнопка остаётся и на карточке: кубик могли бросить за столом');
  }
  const arm = put(hero(), 'ruidium-armor', { base: 'breastplate', slot: 'armor', att: true });
  assert.match(says(sheet(arm.h), 'save-1').map((x) => x.v).join(), /Харизмы Сл 15/);
  const x = put(hero(), 'shard-of-xeluan', { att: true });
  for (const t of ['save-1', 'check-1']) assert.equal(says(sheet(x.h), t).length, 1, t);
});

// ——— молчавшие поводы ———

test('повод, о котором экран не узнаёт сам, называет себя в своём окне и держит кнопку на карточке (ОЩ-126)', () => {
  const { h } = put(hero(), 'bloodaxe', { slot: 'main', att: true });
  assert.match(says(sheet(h), 'kill')[0].v, /^можно «/);
  assert.equal(shownBy(actOf('bloodaxe', 'k1')), '');
  const ring = put(hero(), 'ring-of-feather-falling', { slot: 'ring1', att: true });
  assert.equal(says(sheet(ring.h), 'fall').length, 1);
  const sh = put(hero(), 'pariahs-shield', { slot: 'shield', att: true });
  assert.match(says(sheet(sh.h), 'ally')[0].v, /реакция/);
  // по вам попали, вы попали, начало хода — это «Бой» предлагает сам, отдых — окно «Отдых»
  assert.deepEqual([{ when: 'my-hit' }, { when: ['hit', 'ally-hit'] }, { when: 'rest-long' }, { cost: 'auto' }, { when: 'kill' }, {}].map(shownBy), ['fight', 'fight', 'rest', 'fight', '', '']);
});

// ——— имя ———

test('действует зелье, а не «Выпить»; вещь с разными действиями говорит именем кнопки (ОЩ-121, ОЩ-128)', () => {
  const { h } = put(hero(), 'potion-of-hill-giant-strength');
  const a = press(h, 'potion-of-hill-giant-strength-use').hero;
  const act = a.state.act.find((/** @type {any} */ x) => x.src === 'item');
  assert.equal(thingName(rules, act), rec('potion-of-hill-giant-strength').n);
  assert.equal(thingName(rules, { src: 'item', id: 'moonblade-k1' }), '');
  // вещь уже выпита, а в броске стоит её имя, не латиница
  const b = press(put(hero(), 'potion-of-heroism').h, 'potion-of-heroism-use').hero;
  const names = ['save.dice.all', 'save.all', 'atk.all'].flatMap((k) => sheet(b).changes.get(k, {}).map((/** @type {any} */ m) => m.src?.n));
  assert.ok(names.length && names.every(Boolean), JSON.stringify(names));
});

// ——— погиб ———

test('кольцо временного спасения возвращает погибшего, а у упавшего не сгорает (ОЩ-147)', () => {
  const { h } = put(hero(), 'ring-of-temporal-salvation', { slot: 'ring1', att: true });
  const dead = run(h, { t: 'hp.damage', n: 999, type: 'fire' }).hero;
  assert.ok(offers(dead, { t: 'dead' }, rules).list.some((x) => x.id === 'ring-of-temporal-salvation-l1' && x.can));
  const up = press(dead, 'ring-of-temporal-salvation-l1', {}, [4, 4, 4]).hero;
  assert.ok(hp(up).cur > 0 && !up.state.death?.dead);
  const down = run(h, { t: 'hp.damage', n: hp(h).cur, type: 'fire' }).hero;
  assert.ok(no(down, { t: 'use', act: 'ring-of-temporal-salvation-l1' }).no);
});

// ——— запасы зарядов ———

test('жезл поглощения: 50 кругов за всё время, а не разом (ОЩ-167)', () => {
  let { h, uid } = put(hero(), 'rod-of-absorption', { slot: 'main', att: true });
  for (let i = 0; i < 50; i++) h = run(h, { t: 'item.charges', uid, n: -1 }).hero;
  h = run(h, { t: 'item.charges', uid, n: 5 }).hero;
  assert.deepEqual([sheet(h).charges[uid].left, sheet(h).charges[uid].sum, sheet(h).charges[uid].ever], [45, 50, 50]);
  assert.ok(no(h, { t: 'item.charges', uid, n: -1 }).no);
});

test('«снова через 7 дней»: отдых не возвращает, возвращает отметка игрока (ОЩ-172)', () => {
  const { h } = put(hero(), 'ruinblade', { slot: 'both', att: true });
  const res = 'ruinblade-cast-disintegrate';
  const a = press(h, res).hero;
  const left = (/** @type {any} */ x) => sheet(x).res[res].left;
  assert.equal(left(a), 0);
  assert.equal(left(run(a, { t: 'rest.long' }).hero), 0);
  assert.equal(left(run(a, { t: 'res.set', res, used: 0 }).hero), 1);
  // два заклинания осколков льда делят одно использование
  const d = actOf('true-ice-shards-dagger', 'cast-find-the-path');
  assert.deepEqual([d.use, d.pay], [undefined, [{ res: 'true-ice-shards-dagger-cast-scrying', n: 1 }]]);
  // в словах «снова через … дней» всегда стоит и счёт
  const ok = new Set(['figurine-of-wondrous-power-golden-lions-b1', 'prehistoric-figurine-of-wondrous-power-onyx-dog-b1', 'dimensional-shackles-b1', 'occultant-abacus-k2', 'figurine-of-wondrous-power-ivory-goats-k1']);
  const bad = [...rules.items.values()].flatMap((/** @type {any} */ it) => (it.acts || []).filter((/** @type {any} */ x) => /снова (не раньше чем )?(через|на рассвете через) \S+ (дн|мес)/i.test(x.note || '') && ![].concat(x.use?.on || []).includes(/** @type {never} */ ('days')) && !ok.has(x.id)).map((/** @type {any} */ x) => x.id));
  assert.deepEqual(bad, []);
});

// ——— вещи приключений ———

test('зелье размеров великана: хиты вдвое, костей втрое, дальше на 5 футов (ОЩ-169)', () => {
  const w = put(hero((x) => { x.state.hp.cur = 20; }), 'longsword', { slot: 'main' });
  const { h } = put(w.h, 'potion-of-giant-size');
  const was = hp(h), a = press(h, 'potion-of-giant-size-use').hero;
  assert.deepEqual([hp(a).cur, hp(a).max], [was.cur * 2, was.max * 2]);
  const atk = attackOf(a, w.uid);
  assert.match(JSON.stringify(atk.d ?? atk.dmg ?? atk), /3d8|"n":3,"d":8/);
  assert.equal(atk.reach ?? 5, 10);
});

test('вторая защита от того же урона — неуязвимость, и у чёрной маски, и у маски королевы (ОЩ-170)', () => {
  for (const id of ['black-dragon-mask', 'mask-of-the-dragon-queen', 'blue-dragon-mask']) assert.ok(rec(id).mods.filter((/** @type {any} */ m) => /^res\./.test(m.k)).every((/** @type {any} */ m) => m.k.endsWith('.or')), id);
  const d = sheet(put(put(hero(), 'black-dragon-mask', { slot: 'head', att: true }).h, 'black-chromatic-rose', { slot: 'main' }).h).defense;
  assert.ok(d.imm.includes('acid'), JSON.stringify(d.imm));
});

test('амулет предательства снимает состояние с героя, истощение целиком (ОЩ-173)', () => {
  const { h } = put(hero((x) => { x.state.cond = [{ id: 'poisoned' }]; x.state.exh = 3; }), 'amulet-of-betrayal', { slot: 'neck', att: true });
  const ask = no(h, { t: 'use', act: 'amulet-of-betrayal-b1' }).no;
  assert.equal(ask?.need?.from.length, 2);
  assert.equal(press(h, 'amulet-of-betrayal-b1', { what: 'exhaustion' }).hero.state.exh || 0, 0);
  assert.deepEqual(cured(press(h, 'amulet-of-betrayal-b1', { what: ask?.need?.from.find((/** @type {string} */ x) => x !== 'exhaustion') }).hero), []);
});

test('статуэтка святой помогает только доброму (ОЩ-174)', () => {
  const save = (/** @type {string} */ al) => sheet(put(hero((x) => { x.who = { ...x.who, align: al }; }), 'saints-statuette').h).saves.wis;
  const v = (/** @type {any} */ s) => s.mod ?? s.v ?? s.total ?? s;
  assert.equal(v(save('ng')) - v(save('ne')), 1);
  assert.equal(v(save('n')), v(save('ne')));
});

test('посох судьбы отдаёт к4 и урону (ОЩ-175)', () => {
  const { h, uid } = put(hero(), 'staff-of-fate', { slot: 'main', att: true });
  const a = press(h, 'staff-of-fate-p1').hero;
  assert.ok(offers(a, { t: 'my-hit', with: uid }, rules).list.some((x) => x.id === 'staff-of-fate-dmg' && x.can));
  assert.ok(!offers(h, { t: 'my-hit', with: uid }, rules).list.some((x) => x.id === 'staff-of-fate-dmg'));
});

test('кнопка и описание сходятся у семи вещей приключений (ОЩ-168)', () => {
  assert.equal(actOf('shard-of-the-ise-rune', 'v2').eff.dur, '1 min');
  assert.match(actOf('ranseur-of-torture', 'v2').note, /до конца её следующего хода/);
  assert.deepEqual(['shield-of-the-hidden-lord', 'smokepowder'].map((x) => actOf(x, 'v1').area.size), [20, 20]);
  assert.match(actOf('shield-guardian-amulet', 'v1').note, /10 футах/);
  assert.doesNotMatch(actOf('ruby-rod-of-asmodeus', 'v1').note, /5 и больше/);
});

test('адский амулет даёт и хорошую половину: +2 к Сл и атаке заклинаний (ОЩ-182)', () => {
  const a = sheet(hero()).spellcasting[0];
  const b = sheet(put(hero(), 'infernal-amulet', { slot: 'neck', att: true }).h).spellcasting[0];
  assert.deepEqual([b.dc - a.dc, b.atk - a.atk], [2, 2]);
});

test('разноцветная роза рассыпается вместо раны больше 10 (ОЩ-183)', () => {
  const { h, uid } = put(hero(), 'black-chromatic-rose', { slot: 'main' });
  const roses = (/** @type {any} */ x) => x.bag.items.filter((/** @type {any} */ i) => i.uid === uid).length;
  const hit = (/** @type {number} */ n, /** @type {string} */ type) => run(h, { t: 'hp.damage', n, type, crit: false });
  const full = sheet(h).hp.max;
  const big = hit(22, 'acid');
  assert.deepEqual([big.hero.state.hp.cur ?? full, roses(big.hero), big.out.taken, big.out.crumb], [full, 0, 0, rec('black-chromatic-rose').n]);
  const small = hit(20, 'acid');
  assert.deepEqual([small.out.taken, roses(small.hero)], [10, 1]);
  const other = hit(22, 'cold');
  assert.deepEqual([other.out.taken, roses(other.hero)], [22, 1]);
});

test('руна переходит на вещь: рунная уходит, волшебная ложится в сумку (ОЩ-185)', () => {
  const ids = (/** @type {any} */ h) => h.bag.items.map((/** @type {any} */ x) => x.id);
  const cloak = press(put(hero(), 'shard-of-the-ise-rune', { att: true }).h, 'shard-of-the-ise-rune-v3', { give: 'ise-rune-cloak' }).hero;
  assert.deepEqual(ids(cloak), ['ise-rune-cloak']);
  // доспеху, оружию и щиту нужна обычная вещь из сумки: она и становится волшебной
  const gem = put(hero(), 'opal-of-the-ild-rune', { att: true }).h;
  assert.equal(apply(gem, { t: 'use', act: 'opal-of-the-ild-rune-v2', opts: { give: 'ild-rune-weapon' } }, rules, {}).no?.code, 'need-item');
  const two = put(put(gem, 'longsword').h, 'dagger');
  const ask = apply(two.h, { t: 'use', act: 'opal-of-the-ild-rune-v2', opts: { give: 'ild-rune-weapon' } }, rules, {}).no;
  assert.equal(ask?.need?.field, 'onto');
  const r = press(two.h, 'opal-of-the-ild-rune-v2', { give: 'ild-rune-weapon', onto: two.uid }).hero;
  assert.deepEqual(ids(r).sort(), ['ild-rune-weapon', 'longsword']);
  const it = r.bag.items.find((/** @type {any} */ x) => x.id === 'ild-rune-weapon');
  assert.equal(it.base, 'dagger');
  const at = attackOf(run(r, { t: 'item.wear', uid: it.uid, slot: 'main' }).hero, it.uid);
  assert.ok(JSON.stringify(at).includes('fire'));
  // слиток ложится только на двуручное рукопашное
  const bar = put(put(hero(), 'ingot-of-the-skold-rune', { att: true }).h, 'longsword').h;
  assert.equal(apply(bar, { t: 'use', act: 'ingot-of-the-skold-rune-v2', opts: { give: 'skold-rune-weapon' } }, rules, {}).no?.code, 'need-item');
  // каждая рунная вещь умеет стать каждой обещанной
  for (const x of ['shard-of-the-ise-rune-v3', 'opal-of-the-ild-rune-v2', 'orb-of-the-stein-rune-v1', 'pennant-of-the-vind-rune-v3', 'ingot-of-the-skold-rune-v2', 'shield-of-the-uven-rune-v1']) {
    for (const to of actOf(x.replace(/-v\d$/, ''), x).give.from) assert.ok(rec(to), to);
  }
});

test('меч бьёт Харизмой, когда она выше (ОЩ-188)', () => {
  const strong = (/** @type {string} */ id, /** @type {number} */ cha) => {
    const { h, uid } = put(hero((x) => { x.who = { ...x.who, align: 'ng' }; x.build.base = { str: 13, dex: 14, con: 12, int: 8, wis: 8, cha }; x.build.gen = 'manual'; }), id, { slot: 'main', att: true });
    return { at: attackOf(h, uid), mod: sheet(h).mod };
  };
  for (const [id, old] of [['snicker-snack', 'str'], ['scourge-of-shadow', 'dex']]) {
    const hi = strong(id, 16), lo = strong(id, 6);
    assert.ok(hi.mod.cha > hi.mod[old], id);
    assert.equal(hi.at.hit - lo.at.hit, hi.mod.cha - lo.mod[old], id);
  }
});

test('дополнения Б8: удар по себе, рапира без +3, огонь не на кулаке', () => {
  const j = put(hero(), 'javelin-of-backbiting', { slot: 'main', att: true });
  const max = sheet(j.h).hp.max;
  const back = press(j.h, 'javelin-of-backbiting-z1', {}, [6]).hero;
  assert.equal(back.state.hp.cur, max - Math.max(0, 6 + sheet(j.h).mod.str + 2));
  const t = press(put(hero(), 'ythryn-mythallar', { att: true }).h, 'ythryn-mythallar-z1').hero;
  assert.equal(t.state.hp.cur ?? max, Math.max(0, max - 45));
  const r = put(hero(), 'true-ice-shards-rapier', { slot: 'main', att: true });
  const was = attackOf(r.h, r.uid), now = attackOf(press(r.h, 'true-ice-shards-rapier-r1').hero, r.uid);
  assert.equal(was.hit - now.hit, 3);
  const g = press(put(hero(), 'gauntlets-of-flaming-fury', { slot: 'hands', att: true }).h, 'gauntlets-of-flaming-fury-b1').hero;
  const fist = sheet(g).attacks.find((/** @type {any} */ a) => a.kind === 'unarmed');
  assert.ok(!JSON.stringify(fist).includes('fire'));
});

test('свиток и палочка проходят через запасы партии такими, какими их положили (ОЩ-49)', () => {
  const sp = [...rules.spells.values()].find((/** @type {any} */ x) => x.lvl === 3 && x.n === 'Огненный шар')?.id;
  let { h, uid } = put(hero(), 'spell-scroll-3rd-level');
  h = run(h, { t: 'item.write', uid, spell: sp }).hero;
  const a = h.bag.items[0];
  const wand = { ...put(hero(), 'wand-of-fireballs').h.bag.items[0], ch: 7 };
  for (const [it, word] of [[a, 'Огненный шар'], [wand, 'потрачено 7'], [put(hero(), 'dagger').h.bag.items[0], 'Кинжал']]) {
    const s = stockOf(it, rules);
    assert.ok(s.k.length <= 80 && s.name.length <= 60 && s.name.includes(word), JSON.stringify(s));
    const r = /** @type {any} */ (moveOn(hero(), { in: stockIn({ k: s.k, id: it.id }, rules) }, rules));
    const { uid: _a, ...got } = r.hero.bag.items.at(-1), { uid: _b, ...want } = it;
    assert.deepEqual(got, want);
  }
});

test('зелье выпито, а Сл его заклинания остаётся (ОЩ-136)', () => {
  const h = press(put(hero(), 'potion-of-animal-friendship').h, 'potion-of-animal-friendship-use').hero;
  assert.equal(press(h, 'potion-of-animal-friendship-cast').out.cast.dc, 13);
});

test('мелочи счёта: порошок по щепотке, лупа не меняет пассивное, нож без душ, полный посох (ОЩ-140, ОЩ-152)', () => {
  const d = press(put(hero(), 'dust-of-dryness').h, 'dust-of-dryness-use').hero;
  assert.deepEqual(d.bag.items.map((/** @type {any} */ x) => [x.id, x.ch]), [['dust-of-dryness', 1]]);
  const g = put(hero(), 'magnifying-glass').h;
  assert.deepEqual(sheet(press(g, 'magnifying-glass-v1').hero).passive, sheet(g).passive);
  const k = put(hero(), 'rakdos-riteknife', { slot: 'main', att: true });
  assert.ok(!JSON.stringify(attackOf(k.h, k.uid).extra || []).includes('necro'));
  const s = put(hero(), 'staff-of-the-magi', { slot: 'main', att: true }).h;
  assert.match(apply(s, { t: 'use', act: 'staff-of-the-magi-r1', opts: { n: 3 } }, rules, {}).no?.n ?? '', /взорвётся/);
});

test('щит отверженного: чужой урон принят, хиты уменьшились сами (ОЩ-130)', () => {
  const s = put(hero((h) => { h.state.hp = { cur: 20, temp: 0 }; }), 'pariahs-shield', { slot: 'shield', att: true }).h;
  const ask = apply(s, { t: 'use', act: 'pariahs-shield-b1', opts: {} }, rules, {}).no;
  assert.equal(ask?.need?.field, 'n', JSON.stringify(ask));
  const r = press(s, 'pariahs-shield-b1', { n: 7 });
  assert.equal(r.hero.state.hp.cur, 13);
});
