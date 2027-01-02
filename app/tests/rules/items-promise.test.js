// Вещи держат обещания (находки команды «Обещания» ОЩ-49, 121…152, 165…175; разбор 2027-01-01): по проверке на каждую
// починенную причину. Данные: rules/2014/items/check-promise.js, ядро: engine/core/item-off.js, says.js.

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { rules2014 } from '../../rules/2014/index.js';
import { tableRules } from '../../rules/table.js';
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
import { tellOf } from '../../engine/ui/tell.js';
import { itemHero } from '../helpers/item-hero.js';
import { itemCast } from '../../engine/core/ready.js';
import { condText } from '../../engine/core/when.js';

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

// ——— вещи приключений, второй проход (ОЩ-194…203) ———
const whole = makeRules(real);
/** Герой с настоящими классами и вещами на своих местах; команды по настоящим правилам. */
const live = (/** @type {string[]} */ ids, /** @type {any} */ o = {}) => itemHero(ids, o);
const go = (/** @type {any} */ h, /** @type {any} */ cmd, /** @type {number[]} */ vals = []) => {
  let i = 0;
  const r = apply(h, cmd, whole, { src: () => (vals[i++] ?? 1) - 1 });
  assert.equal(r.no, undefined, `${JSON.stringify(cmd)}: ${JSON.stringify(r.no)}`);
  // герой-образец неполный (выборы не сделаны), но команда не портит запись: новых ошибок нет
  const had = new Set(checkHero(h, whole));
  assert.deepEqual(checkHero(r.hero, whole).filter((x) => !had.has(x)), [], JSON.stringify(cmd));
  return r;
};
const why = (/** @type {any} */ h, /** @type {any} */ cmd) => apply(h, cmd, whole, { src: () => 0 }).no?.n ?? '';
const view = (/** @type {any} */ h) => derive(h, whole);
const uidOf = (/** @type {any} */ h, /** @type {string} */ id) => h.bag.items.find((/** @type {any} */ x) => x.id === id).uid;

test('бросок самой вещи с преимуществом: два к20, в счёт больший, герою преимущество не достаётся (ОЩ-194)', () => {
  const id = 'accounting-and-valuation-of-all-things';
  const r = go(live([id]), { t: 'use', act: `${id}-v2` }, [4, 17]);
  const e = r.hero.log.at(-1);
  assert.deepEqual([e.dice.map((/** @type {any} */ d) => d.v), e.adv, e.total], [[4, 17], 1, 29]);
  assert.equal(view(r.hero).changes.get('adv.skill-persuasion', {}).length > 0, false);
  for (const s of ['spear', 'javelin']) assert.equal(whole.acts.get(`${s}-of-backbiting-v1`)?.a.rollAdv, true);
  // все броски «с преимуществом» у вещей так и бросаются
  const bad = [...whole.items.values()].flatMap((/** @type {any} */ it) => (it.acts || []).filter((/** @type {any} */ a) => /^1d20/.test(String(a.roll)) && !a.rollAdv && /атака с преимуществом|и с преимуществом/.test(a.note || '')).map((/** @type {any} */ a) => a.id));
  assert.deepEqual(bad, []);
});

test('«Бросить топор» встаёт на место одной атаки (ОЩ-195)', () => {
  const axe = live(['azuredge']);
  axe.bag.items[0].base = 'battleaxe';
  let h = go(axe, { t: 'turn.start' }).hero;
  h = go(h, { t: 'use', act: 'azuredge-p1' }, [10]).hero;
  assert.equal(h.state.turn.used.atk, 2);
  h = go(h, { t: 'attack', with: uidOf(h, 'azuredge') }, [10]).hero;
  assert.equal(h.state.turn.used.atk, 1);
});

test('«Ярость руидия»: прибавка к попаданию атакой, но не к огненному шару и волшебной стреле (ОЩ-196)', () => {
  const h = go(live(['ring-of-red-fury'], { cls: 'wizard', n: 20 }), { t: 'use', act: 'ring-of-red-fury-a1' }).hero;
  const of = (/** @type {any} */ c) => view(h).changes.get('dmg.all', c).length;
  assert.equal(of({ atk: new Set(['melee', 'weapon']) }), 1);
  assert.equal(of({ atk: new Set(['ranged', 'spell']), spell: true }), 1);
  assert.equal(of({ spell: true, spellId: 'fireball' }), 0);
  // у других вещей прибавки ко всему урону без «это атака» тоже нет
  const bad = [...whole.items.values()].filter((/** @type {any} */ it) => JSON.stringify(it).match(/"k":"dmg\.all","v":[^,}]*}/)).map((/** @type {any} */ it) => it.id);
  assert.deepEqual(bad, []);
});

test('серебряная икона защищает и без настройки, остальное ждёт её (ОЩ-197)', () => {
  const { h } = put(hero(), 'silver-holy-icon');
  const mine = sheet(h).acts.filter((/** @type {any} */ a) => a.src?.id === 'silver-holy-icon').map((/** @type {any} */ a) => a.id);
  assert.deepEqual(mine, ['silver-holy-icon-cast-protection-from-evil-and-good']);
});

test('«Меткость линз»: преимущество и ещё одна кость этого оружия, если попали (ОЩ-201)', () => {
  let h = live(['obviators-lenses', 'dagger']);
  const dagger = uidOf(h, 'dagger'), lens = uidOf(h, 'obviators-lenses');
  h = go(h, { t: 'item.wear', uid: lens, slot: 'off' }).hero;
  h = go(h, { t: 'item.wear', uid: dagger, slot: 'main' }).hero;
  h = go(h, { t: 'use', act: 'obviators-lenses-b2' }).hero;
  const a = go(h, { t: 'attack', with: dagger }, [5, 15]);
  assert.equal(a.hero.log.at(-1).dice.length, 2);
  const d = go(a.hero, { t: 'attack', with: dagger, mode: 'dmg' }, [3, 4]);
  const dice = d.hero.log.filter((/** @type {any} */ e) => e.kind === 'dmg').map((/** @type {any} */ e) => e.dice.map((/** @type {any} */ x) => [x.d, x.v]));
  assert.deepEqual(dice, [[[4, 3]], [[4, 4]]]);
  // второй удар уже обычный
  const b = go(d.hero, { t: 'attack', with: dagger }, [5, 15]);
  assert.equal(b.hero.log.at(-1).dice.length, 1);
});

test('сняли вещь — кончилось и её заклинание; шестичасовая Маскировка забирает магию булавки (ОЩ-202)', () => {
  const pin = live(['masque-charm']);
  const off = { t: 'item.off', uid: uidOf(pin, 'masque-charm') };
  const a = go(pin, { t: 'use', act: 'masque-charm-cast-disguise-self' }).hero;
  assert.ok(on(a, 'disguise-self'));
  const b = go(a, off).hero;
  assert.ok(!on(b, 'disguise-self'));
  assert.ok(b.bag.items.some((/** @type {any} */ x) => x.id === 'masque-charm'), 'на час магия остаётся');
  const c = go(go(pin, { t: 'use', act: 'masque-charm-long' }).hero, off);
  assert.ok(!c.hero.bag.items.some((/** @type {any} */ x) => x.id === 'masque-charm'));
  assert.ok(c.hero.bag.items.some((/** @type {any} */ x) => /магия ушла/.test(x.name || '')));
  assert.match(c.out.say.map((/** @type {any} */ x) => x.v).join(), /простая вещь/);
  const plate = live(['plate-armor-of-etherealness']);
  const e = go(plate, { t: 'use', act: 'plate-armor-of-etherealness-cast-etherealness' }).hero;
  assert.ok(on(e, 'etherealness'));
  assert.ok(!on(go(e, { t: 'item.off', uid: uidOf(plate, 'plate-armor-of-etherealness') }).hero, 'etherealness'));
});

test('осечка огнемёта: номер применения прибавлен, дальше отказ до долгого отдыха (ОЩ-203)', () => {
  let h = live(['pyroconverger']);
  h = go(h, { t: 'use', act: 'pyroconverger-b1' }).hero;
  h = go(h, { t: 'use', act: 'pyroconverger-b1' }).hero;
  const k = go(h, { t: 'use', act: 'pyroconverger-k1' }, [9]);
  assert.equal(k.hero.log.at(-1).total, 11);
  h = go(k.hero, { t: 'use', act: 'pyroconverger-k2' }).hero;
  assert.match(why(h, { t: 'use', act: 'pyroconverger-b1' }), /уже использовано/);
  // осечка на последнем применении: тратить нечего, но урон всё равно ваш
  assert.equal(go(h, { t: 'use', act: 'pyroconverger-k2' }).out.selfHurt.n, 4);
});

test('кнопка и описание говорят одно: кувшинка, перо диатримы, жезл (ОЩ-200)', () => {
  const lily = go(live(['bobbing-lily-pad']), { t: 'use', act: 'bobbing-lily-pad-l1' }).hero;
  assert.deepEqual(['walk', 'fly', 'swim'].map((k) => view(lily).speed[k]), [20, 20, 20]);
  const bird = go(live(['feather-of-diatryma-summoning']), { t: 'use', act: 'feather-of-diatryma-summoning-b1' }).hero;
  assert.equal(view(bird).sum[0].attacks[0].dmg[0].t, 'pierce');
  const hit = go(bird, { t: 'summon.attack', uid: bird.state.sum[0].uid, with: 'axe-beak-beak', mode: 'dmg' }, [3]);
  assert.deepEqual(hit.hero.log.at(-1).tags.includes('pierce'), true);
  for (const s of ['lesser', 'greater']) assert.equal(whole.acts.get(`ruby-rod-of-asmodeus-cast-${s}-restoration`)?.a.cost, 'reaction');
});

test('сила вещи звучит в своём окне: канал, бой, заклинание, промах (ОЩ-199)', () => {
  const words = (/** @type {any} */ h, /** @type {string} */ w, /** @type {any} */ c = {}) => says(view(h), w, c).map((x) => x.v).join(' ');
  const sun = live(['sunstone-holy-symbol'], { cls: 'cleric' });
  assert.match(words(sun, 'use', { with: 'turn-undead' }), /помеха на спасбросок/);
  assert.equal(words(sun, 'use', { with: 'harness-divine-power' }), '');
  // молоток: помеха стоит сама, пока не пришёл первый ход
  const g = live(['gavel-of-the-venn-rune']);
  const shielded = (/** @type {any} */ h) => view(h).changes.get('dis.attacked', {}).length;
  const wait = structuredClone(g);
  wait.state.turn = { round: 0 };
  assert.deepEqual([shielded(g), shielded(wait), shielded(go(wait, { t: 'turn.start' }).hero)], [0, 1, 0]);
  assert.match(words(live(['snicker-snack']), 'miss', { with: 'snicker-snack' }), /третий промах/);
  assert.match(words(live(['orcsplitter']), 'start'), /орки/);
  assert.match(words(live(['black-crystal-tablet'], { cls: 'wizard' }), 'rest-long'), /Мудрости Сл 20/);
});

test('кристаллы разума: один на заклинание, не вместе с метамагией, дальность названа (ОЩ-199)', () => {
  const h = live(['mind-crystal-distant', 'mind-crystal-subtle'], { cls: 'sorcerer' });
  h.bag.items.forEach((/** @type {any} */ x, /** @type {number} */ i) => { if (/^mind/.test(x.id)) x.eq = i % 2 ? 'off' : 'main'; });
  const a = go(h, { t: 'use', act: 'mind-crystal-distant-l1' }).hero;
  assert.match(says(view(a), 'cast', { spell: true, has: new Set(['range']), time: 'action' }).map((x) => x.v).join(), /кристалл изменит/);
  const other = a.bag.items.some((/** @type {any} */ x) => x.id === 'mind-crystal-subtle');
  assert.ok(other);
  assert.match(why(a, { t: 'use', act: 'mind-crystal-subtle-l1' }), /только один кристалл/);
  const f = press(put(hero(), 'mind-crystal-distant', { slot: 'main' }).h, 'mind-crystal-distant-l1').hero;
  const r = run(f, { t: 'cast', spell: 'fireball' });
  assert.deepEqual(r.out.cast.alter, [{ k: 'range.add', v: 100 }]);
  assert.ok(!on(r.hero, 'mind-crystal-distant-l1'));
  assert.match(tellOf({ rules, hero: r.hero, sheet: sheet(r.hero) }, r, {}).lines.join(' '), /Дальность 250 футов вместо 150/);
});

test('бич без настройки ранит владельца, монета души рассыпается, самоцвет не берёт реакцию (ОЩ-199)', () => {
  const s = put(hero((h) => { h.state.hp = { cur: 20, temp: 0 }; }), 'scourge-of-shadow', { slot: 'main' });
  assert.match(says(sheet(s.h), 'attack', { with: 'scourge-of-shadow' }).map((x) => x.v).join(), /ранит и вас/);
  const cut = press(s.h, 'scourge-of-shadow-burn', {}, [2, 3]);
  assert.equal(cut.hero.state.hp.cur, 15);
  const tuned = run(s.h, { t: 'item.attune', uid: s.uid, on: true }).hero;
  assert.equal(says(sheet(tuned), 'attack', { with: 'scourge-of-shadow' }).length, 0);
  let c = put(hero(), 'soul-coin').h;
  for (let i = 0; i < 3; i++) c = press(c, 'soul-coin-l1').hero;
  assert.equal(c.bag.items.length, 0);
  const gem = live(['spell-gem-amber']);
  assert.match(why(gem, { t: 'item.write', uid: uidOf(gem, 'spell-gem-amber'), spell: 'shield' }), /реакцией/);
  go(gem, { t: 'item.write', uid: uidOf(gem, 'spell-gem-amber'), spell: 'fireball' });
});

test('несчастья осколка ложатся на героя, золотая рыба даёт хиты (ОЩ-199)', () => {
  const s = go(live(['shard-of-xeluan']), { t: 'use', act: 'shard-of-xeluan-v1' }, [1]).hero;
  assert.ok(cured(go(s, { t: 'use', act: 'shard-of-xeluan-cut' }).hero).includes('poisoned'));
  const v = go(s, { t: 'use', act: 'shard-of-xeluan-vision' }).hero;
  assert.ok(on(v, 'shard-of-xeluan-vision') && JSON.stringify(view(v).conds ?? view(v).cond ?? '').includes('stunned'), JSON.stringify(Object.keys(view(v))));
  assert.ok(view(go(s, { t: 'use', act: 'shard-of-xeluan-luckless' }).hero).changes.get('dis.check', {}).length > 0);
  const f = go(live(['hook-of-fishers-delight']), { t: 'use', act: whole.items.get('hook-of-fishers-delight').acts.at(-1).id, opts: { self: true } }, [5, 6]).hero;
  assert.equal(f.state.hp.temp, 11);
});

// ——— третья проверка: ОЩ-206…210 ———

test('заклинание из эффекта вещи — такое же заклинание вещи: имя, Сл, атака (ОЩ-208)', () => {
  let n = 0;
  for (const it of real.items) for (const a of it.acts || []) for (const b of a.eff?.acts || []) {
    if (!b.spell) continue;
    n++;
    const h = live([it.id]);
    h.state.act = [{ id: a.id, src: 'item', opts: { self: true, ...(b.way ? { way: b.way } : {}) } }];
    for (const gone of [false, true]) {
      // зелье выпито, вещи уже нет, а заклинание ещё в руках
      if (gone) h.bag.items = h.bag.items.filter((/** @type {any} */ x) => x.id !== it.id);
      const v = view(h).acts.find((/** @type {any} */ x) => x.id === b.id);
      if (gone && !v) continue;
      assert.ok(v, b.id);
      assert.ok(itemCast(v), `${b.id}: окно вещи`);
      assert.deepEqual([v.dc, v.slot], [b.dc, b.slot], b.id);
      if (!gone) assert.ok(v.item, `${b.id}: вещь на месте, а карточка её не знает`);
    }
  }
  assert.ok(n >= 30, `заклинаний из эффектов вещей ${n}`);
});

test('условие словами игрока, а не пояснением для того, кто пишет правила (ОЩ-207)', () => {
  assert.equal(condText('turn:before'), 'бой начался, а ваш первый ход ещё не пришёл');
  const seen = new WeakSet();
  let n = 0;
  /** @param {any} x */
  const go2 = (x) => {
    if (!x || typeof x !== 'object' || seen.has(x)) return;
    seen.add(x);
    if (typeof x.if === 'string') for (const t of x.if.split(' & ')) {
      if (t.includes('$')) continue;
      n++;
      assert.doesNotMatch(condText(t, () => 'имя'), /[a-z]{2,}| \/ /i, t);
    }
    for (const v of Array.isArray(x) ? x : Object.values(x)) go2(v);
  };
  go2(real);
  go2(tableRules({ edition: '2024' }));
  assert.ok(n > 500);
});

test('молоток говорит о защите там, где игрок её увидит: начало боя и окно КД (ОЩ-207)', () => {
  const g = live(['gavel-of-the-venn-rune']);
  const words = (/** @type {any} */ h, /** @type {string} */ w) => says(view(h), w).map((x) => x.v).join(' ');
  const on = go(g, { t: 'turn.start' }).hero;
  assert.match(words(on, 'start'), /с помехой/);
  assert.match(words(on, 'attacked'), /первый ход в этом бою/);
  const second = go(go(on, { t: 'turn.end' }).hero, { t: 'turn.start' }).hero;
  assert.equal(words(second, 'attacked'), '');
});

test('вещи договаривают своё: камень, котёл, браслет, фонарь (ОЩ-206)', () => {
  assert.match(whole.acts.get('keystone-of-creation-cast-mighty-fortress')?.a.note, /150 кубов.*стражей-слуг.*равно вашему/);
  const cast = (/** @type {any} */ h, /** @type {string} */ id) => says(view(h), 'cast', { spell: true, spellId: id }).map((x) => x.v).join(' ');
  const pot = live(['iggwilvs-cauldron'], { cls: 'wizard' });
  assert.match(cast(pot, 'scrying'), /сама проваливает/);
  assert.equal(cast(pot, 'fireball'), '');
  // преимущество каменных существ — часть проклятия: тайна мастера, пока он её не раскрыл
  const rock = live(['bracelet-of-rock-magic']);
  assert.equal(cast(rock, 'flesh-to-stone'), '');
  const told = go(rock, { t: 'item.curse', uid: 't1' }).hero;
  assert.match(cast(told, 'flesh-to-stone'), /дварфов.*преимущество/);
  for (const eq of ['main', undefined]) {
    const lamp = live(['ghost-lantern']);
    if (eq) lamp.bag.items[0].eq = eq; else delete lamp.bag.items[0].eq;
    lamp.state.hp = { cur: 0, temp: 0 };
    assert.match(says(view(lamp), 'zero').map((x) => x.v).join(), /дух сам стабилизирует/);
  }
});

test('отказ второго кристалла называет вещь по-русски (ОЩ-209)', () => {
  const h = live(['mind-crystal-careful', 'mind-crystal-subtle'], { cls: 'sorcerer' });
  h.bag.items.forEach((/** @type {any} */ x, /** @type {number} */ i) => { if (/^mind/.test(x.id)) x.eq = i % 2 ? 'off' : 'main'; });
  const a = go(h, { t: 'use', act: 'mind-crystal-careful-l1' }).hero;
  const w = why(a, { t: 'use', act: 'mind-crystal-subtle-l1' });
  assert.match(w, /«Кристалл разума \(осторожное\)»/);
  assert.doesNotMatch(w, /[a-z]/i);
});

test('раковина и топор под землю переносят без броска и без неудачи, на поверхность топор бросает (ОЩ-210)', () => {
  const rolls = (/** @type {any} */ r) => r.events.filter((/** @type {any} */ e) => e.t === 'roll').length;
  const conch = go(live(['conch-of-teleportation']), { t: 'use', act: 'conch-of-teleportation-cast-teleport' });
  assert.equal(rolls(conch), 0);
  assert.ok(!view(conch.hero).acts.some((/** @type {any} */ a) => a.id === 'teleport-mishap'));
  const axe = live(['axe-of-the-dwarvish-lords']);
  const deep = go(axe, { t: 'use', act: 'axe-of-the-dwarvish-lords-deep' });
  assert.equal(rolls(deep), 0);
  assert.equal(view(deep.hero).res['axe-of-the-dwarvish-lords-k1'].left, 0, 'раз в три дня на оба способа');
  assert.equal(rolls(go(axe, { t: 'use', act: 'axe-of-the-dwarvish-lords-k1' })), 1);
});
