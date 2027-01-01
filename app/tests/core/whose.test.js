// Чьё заклинание и какой ячейкой (engine/core/whose.js, slots.js): герой двух заклинательных классов.
//  — одно заклинание двух классов: накладывают тем, чей класс назван; не назван — тем, у кого числа лучше; урон, лучи и
//    выпущенное подготовленное идут от того же класса, что и бросок;
//  — ячейки договора и обычные годятся любому своему заклинанию; что потратится само, названо в подсказках верно;
//  — заклинание из вещи и умения берёт нужный класс, а не первый попавшийся.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { apply } from '../../engine/core/apply.js';
import { derive } from '../../engine/core/derive.js';
import { offers } from '../../engine/core/offers.js';
import { castWays } from '../../engine/core/gather.js';
import { attackCls, bestCast, bestFirst, clsPerks, entryOf, ownersOf, spellRow } from '../../engine/core/whose.js';
import { defaultWay, payWith, slotKind, slotsBack } from '../../engine/core/slots.js';
import { checkCommand } from '../../engine/format/messages.js';
import { checkHero } from '../../engine/format/hero.js';
import { leveler } from '../../engine/create/levelup.js';
import { clsFact, clsOf } from '../../engine/ui/whose.js';
import { C, mixHero } from '../helpers/new-hero.js';

const R = C.rules, L = leveler(R);
const D = (/** @type {any} */ h) => derive(h, R);
/** @param {any} h @param {any} cmd @param {number} [v] что выпадет на каждой кости */
const play = (h, cmd, v = 10) => {
  assert.deepEqual(checkCommand(cmd), [], JSON.stringify(cmd));
  const r = apply(h, cmd, R, { src: (/** @type {number | undefined} */ n) => Math.min(n ?? v, v) });
  if (!r.no) assert.deepEqual(checkHero(r.hero, R), [], JSON.stringify(cmd));
  return r;
};
const go = (/** @type {any} */ h, /** @type {any} */ cmd, /** @type {number} */ v = 10) => { const r = play(h, cmd, v); assert.equal(r.no, undefined, r.no?.n); return r; };
/** Научить класс героя этим заклинаниям: вместо других его заклинаний, там, где запись остаётся верной. @param {any} h @param {string} cls @param {string[]} ids */
function teach(h, cls, ids) {
  let out = structuredClone(h);
  for (const id of ids) {
    const has = (/** @type {any} */ x) => D(x).spells.some((/** @type {any} */ s) => s.id === id && s.cls === cls && s.how !== 'innate');
    const sc = D(out).spellcasting.find((/** @type {any} */ x) => x.cls === cls);
    const tries = has(out) ? [] : out.build.lv.flatMap((/** @type {any} */ e, /** @type {number} */ i) => (e.cls !== cls ? [] : Object.entries(e.picks || {})
      .flatMap(([k, v]) => [v].flat().map((/** @type {any} */ x, /** @type {number} */ j) => ({ i, k, j, x })).filter((/** @type {any} */ y) => R.spells.has(y.x) && !ids.includes(y.x)))));
    if (!has(out)) {
      const next = tries.map((/** @type {any} */ t) => {
        const x = structuredClone(out);
        const was = x.build.lv[t.i].picks[t.k];
        if (Array.isArray(was)) was[t.j] = id; else x.build.lv[t.i].picks[t.k] = id;
        if (R.spells.get(id).lvl && sc.prep) x.state.prep = { ...x.state.prep, [cls]: [...new Set([...ids.filter((y) => R.spells.get(y).lvl), ...(x.state.prep?.[cls] || [])])].filter((y) => D(x).book?.[cls]?.includes(y)).slice(0, sc.prep.max) };
        return x;
      }).find((/** @type {any} */ x) => !checkHero(x, R).length && has(x));
      assert.ok(next, `${cls} выучил ${id}`);
      out = next;
    }
  }
  return out;
}
/** Чародей 5 (Харизма 18) и волшебник 5 (Интеллект 14), оба знают одно и то же. */
const SAME = ['fire-bolt', 'scorching-ray', 'shield'];
const two = () => teach(teach(mixHero(L, [['draconic-bloodline', 5], ['school-of-evocation', 5]], { base: { cha: 18, int: 14 } }), 'sorcerer', SAME), 'wizard', SAME);
/** Колдун 3 и чародей 4. */
const pact = () => teach(teach(mixHero(L, [['fiend', 3], ['draconic-bloodline', 4]], { base: { cha: 16 } }), 'warlock', ['hellish-rebuke']), 'sorcerer', ['shield']);
const spent = (/** @type {any} */ h) => ({ slots: h.state.slots?.used || {}, pact: h.state.res?.['pact-slots'] || 0 });

test('лучшие числа: сложность, потом атака, потом модификатор; при равных — класс, взятый раньше', () => {
  const a = { cls: 'a', dc: 13, atk: 5, mod: 2 }, b = { cls: 'b', dc: 15, atk: 7, mod: 4 }, c = { cls: 'c', dc: 15, atk: 7, mod: 4 };
  assert.equal(bestCast([a, b, c]).cls, 'b');
  assert.equal(bestCast([]), undefined);
  // врождённое со своим счётом места не меняет, у остальных первым — лучшее
  const list = [{ id: 'x', cls: 'a', lvl: 1, how: 'known', dc: 13 }, { id: 'x', how: 'innate', res: 'r', lvl: 1, dc: 16 }, { id: 'x', cls: 'b', lvl: 1, how: 'known', dc: 15 }];
  assert.deepEqual(bestFirst(/** @type {any[]} */ (list)).map((s) => s.cls), ['b', undefined, 'a']);
});

test('одно заклинание двух классов: в листе две записи и две атаки, первым стоит класс с лучшими числами', () => {
  const sh = D(two());
  assert.deepEqual(ownersOf(sh, 'fire-bolt').map((s) => s.cls), ['sorcerer', 'wizard']);
  assert.equal(sh.attacks.filter((/** @type {any} */ a) => a.with === 'fire-bolt').length, 2);
  const [best, other] = [spellRow(sh, 'fire-bolt'), spellRow(sh, 'fire-bolt', 'wizard')];
  assert.deepEqual([best.cls, best.hit, other.cls, other.hit], ['sorcerer', sh.pb + 4, 'wizard', sh.pb + 2]);
  assert.equal(spellRow(sh, 'fire-bolt', 'cleric').cls, 'sorcerer', 'такого класса нет — лучший');
  assert.equal(ownersOf(sh, 'no-such-spell').length, 0);
});

test('cast {cls}: сложность, атака и прибавки названного класса; без него — лучшего', () => {
  const h = two(), sh = D(h);
  const roll = (/** @type {any} */ cmd) => { const r = go(h, cmd); return r.hero.log[r.hero.log.length - 1]; };
  assert.equal(roll({ t: 'cast', spell: 'fire-bolt' }).mod, sh.pb + 4);
  assert.equal(roll({ t: 'cast', spell: 'fire-bolt', cls: 'sorcerer' }).mod, sh.pb + 4);
  assert.equal(roll({ t: 'cast', spell: 'fire-bolt', cls: 'wizard' }).mod, sh.pb + 2);
  // заклинание одного класса: чужой класс назван — отказ словами, а не молчаливая подмена
  const no = play(teach(h, 'sorcerer', ['chaos-bolt']), { t: 'cast', spell: 'chaos-bolt', cls: 'wizard', slot: 1 }).no;
  assert.match(no?.n || '', /Волшебник.*Чародей/);
});

test('урон после «Попал» — того же класса, что бросок, хотя экран класс не повторил', () => {
  // «Усиленная магия» воплотителя (10 уровень): Интеллект к урону только заклинаний волшебника
  const h = teach(teach(mixHero(L, [['storm-sorcery', 1], ['school-of-evocation', 10]], { base: { cha: 18, int: 14 } }), 'sorcerer', ['fire-bolt']), 'wizard', ['fire-bolt']);
  const dmg = (/** @type {any} */ cls) => {
    const hit = go(h, { t: 'cast', spell: 'fire-bolt', ...(cls ? { cls } : {}) });
    const r = go(hit.hero, { t: 'attack', with: 'fire-bolt', mode: 'dmg' }, 1);
    return r.hero.log[r.hero.log.length - 1].mod || 0;
  };
  assert.equal(dmg('wizard') - dmg('sorcerer'), D(h).mod.int);
  assert.equal(dmg(undefined), dmg('sorcerer'), 'не назван — лучший, чародей');
});

test('лучи по одному помнят класс до последнего', () => {
  const h = two(), sh = D(h);
  let r = go(h, { t: 'cast', spell: 'scorching-ray', cls: 'wizard', slot: 2, one: true });
  assert.equal(r.hero.state.rays.cls, 'wizard');
  for (let i = 0; i < 3; i++) {
    r = go(r.hero, { t: 'attack', with: 'scorching-ray', ray: true });
    const e = r.hero.log[r.hero.log.length - 1];
    assert.deepEqual([e.mod, e.cls], [sh.pb + 2, 'wizard'], `луч ${i + 1}`);
  }
  assert.equal(r.hero.state.rays, undefined);
  // заклинание одного класса лишнего в запись не кладёт
  const one = go(teach(mixHero(L, [['storm-sorcery', 5]]), 'sorcerer', ['fire-bolt']), { t: 'cast', spell: 'fire-bolt' });
  assert.equal('cls' in one.hero.log[one.hero.log.length - 1], false);
});

test('ячейки договора: любому своему заклинанию; сама команда берёт свою, а кончилась — другую', () => {
  const h = pact(), sh = D(h);
  assert.deepEqual([sh.pact.n, sh.pact.lvl, sh.slots.map((/** @type {any} */ s) => s.max)], [2, 2, [4, 3]]);
  const way = (/** @type {any} */ s, /** @type {string} */ id) => defaultWay(s, R, R.spells.get(id), s.spells.filter((/** @type {any} */ x) => x.id === id));
  assert.equal(way(sh, 'hellish-rebuke'), 'pact');
  assert.equal(way(sh, 'shield'), 'slot');
  // обе стороны руками
  assert.deepEqual(spent(go(h, { t: 'cast', spell: 'shield', via: 'pact' }).hero), { slots: {}, pact: 1 });
  assert.deepEqual(spent(go(h, { t: 'cast', spell: 'hellish-rebuke', via: 'slot', slot: 1 }).hero), { slots: { 1: 1 }, pact: 0 });
  // названный круг — обычная ячейка: у договора круг всегда свой
  assert.deepEqual(spent(go(h, { t: 'cast', spell: 'hellish-rebuke', slot: 1 }).hero), { slots: { 1: 1 }, pact: 0 });
  // свои кончились
  const dry = { ...h, state: { ...h.state, res: { ...h.state.res, 'pact-slots': 2 } } };
  assert.equal(way(D(dry), 'hellish-rebuke'), 'slot');
  const bare = { ...h, state: { ...h.state, slots: { used: { 1: 4, 2: 3 } } } };
  assert.equal(way(D(bare), 'shield'), 'pact');
  assert.deepEqual(spent(go(bare, { t: 'cast', spell: 'shield' }).hero), { slots: { 1: 4, 2: 3 }, pact: 1 });
  // кончились и те и другие: сказано, какой отдых что вернёт
  const none = { ...bare, state: { ...bare.state, res: { ...bare.state.res, 'pact-slots': 2 } } };
  assert.equal(slotsBack(D(none), 1), 'both');
  assert.match(play(none, { t: 'cast', spell: 'shield', slot: 1 }).no?.n || '', /договора вернёт и короткий отдых/);
  // заклинание выше круга договора им не наложить
  assert.equal(slotKind(D(bare), R, { lvl: 3 }, undefined), 'slot');
});

test('подсказка-реакция называет ту ячейку, которую потратит команда', () => {
  const h = pact();
  const ask = (/** @type {any} */ x, /** @type {any} */ ev, /** @type {string} */ id) => offers(x, ev, R).list.find((o) => o.id === id && o.kind === 'spell');
  const hurt = { t: 'damage', type: 'slash', n: 5 }, hit = { t: 'hit', atk: ['melee', 'weapon'] };
  for (const [x, ev, id] of /** @type {any[]} */ ([[h, hurt, 'hellish-rebuke'], [h, hit, 'shield'],
    [{ ...h, state: { ...h.state, slots: { used: { 1: 4, 2: 3 } } } }, hit, 'shield']])) {
    const o = ask(x, ev, id);
    assert.ok(o?.can, `${id}: ${o?.no?.n}`);
    const after = spent(go(x, o.cmd).hero), before = spent(x);
    const byPact = after.pact > before.pact;
    assert.equal(!!o.slots?.length, !byPact, `${id}: обещана ${o.slots?.length ? 'обычная' : 'не обычная'}, потрачена ${byPact ? 'договора' : 'обычная'}`);
  }
  // врождённое с бесплатным разом ячейку не обещает: она и не тратится (раньше кнопка говорила «Ячейкой II»)
  const sh = D(h), own = { ...sh, spells: [{ id: 'hellish-rebuke', lvl: 1, how: 'innate', res: 'r' }], res: { ...sh.res, r: { left: 1, max: 1 } } };
  assert.deepEqual(payWith(own, R, R.spells.get('hellish-rebuke')), { lvl: 1, cmd: { via: 'res' } });
});

test('способы наложить для двух классов: каждый способ с названным классом принимает ядро', () => {
  const h = two(), sh = D(h);
  for (const id of ['fire-bolt', 'scorching-ray', 'shield']) for (const { cls } of ownersOf(sh, id)) {
    const ways = castWays(sh, R, id, cls);
    assert.ok(ways.length, `${id} ${cls}`);
    for (const w of ways) {
      assert.equal(w.cmd.cls, cls);
      go(h, w.cmd);
    }
  }
});

test('заклинание из вещи и из умения: вещи — лучший класс, хоть он и взят вторым; умению — его характеристика', () => {
  // посох огня: «your spell save DC». Первым взят волшебник (Сл 13), лучшие числа у барда (Сл 15)
  const h = mixHero(L, [['school-of-evocation', 1], ['glamour', 6]], { base: { cha: 18, int: 14 } });
  const staff = { ...h, bag: { ...h.bag, items: [...h.bag.items.map(({ eq: _eq, ...x }) => x), { uid: 'w1', id: 'staff-of-fire', n: 1, att: true, eq: 'main' }] } };
  assert.deepEqual(D(staff).spellcasting.map((/** @type {any} */ x) => x.dc), [13, 15]);
  assert.equal(go(staff, { t: 'use', act: 'staff-of-fire-cast-fireball' }).out.cast.dc, 15);
  // «Пожатие северного ветра» монаха: Мудрость, хотя у чародея числа лучше
  const k = mixHero(L, [['draconic-bloodline', 1], ['way-of-the-four-elements', 6]], { base: { cha: 18, wis: 14 } });
  const held = k.build.lv.findIndex((/** @type {any} */ e) => Object.values(e.picks || {}).flat().includes('clench-of-the-north-wind'));
  assert.ok(held > 0, 'у героя есть эта дисциплина');
  assert.equal(go(k, { t: 'use', act: 'clench-of-the-north-wind' }).out.cast.dc, 8 + D(k).pb + 2);
});

test('итог накладывания называет класс, только когда его выбирали из двух; запись и бросок берутся у того же класса', () => {
  const h = two(), sh = D(h);
  assert.equal(go(h, { t: 'cast', spell: 'shield', cls: 'wizard' }).out.cast.cls, 'wizard');
  assert.equal(go(h, { t: 'cast', spell: 'shield' }).out.cast.cls, 'sorcerer');
  const one = sh.spells.find((/** @type {any} */ s) => s.lvl === 1 && ownersOf(sh, s.id).length === 1 && !R.spells.get(s.id).atk && s.cls === 'sorcerer');
  const r = play(h, { t: 'cast', spell: one.id });
  assert.ok(r.no?.need || r.out.cast.cls === undefined, 'заклинание одного класса: говорить не о чем');
  assert.deepEqual(['sorcerer', 'wizard', 'bard', undefined].map((c) => entryOf(sh, 'scorching-ray', c).cls), ['sorcerer', 'wizard', 'sorcerer', 'sorcerer'], 'класс его не держит — запись с лучшими числами');
  assert.equal(entryOf(sh, 'wish'), null);
  const shot = go(h, { t: 'attack', with: 'fire-bolt', mode: 'hit', cls: 'wizard' }).hero;
  assert.equal(attackCls(shot, { with: 'fire-bolt', mode: 'dmg' }), 'wizard', 'урон — того же класса, что бросок');
  assert.equal(attackCls(shot, { with: 'fire-bolt', mode: 'hit' }), undefined, 'новый бросок выбирают заново');
  assert.equal(attackCls(shot, { with: 'fire-bolt', mode: 'dmg', cls: 'sorcerer' }), 'sorcerer');
});

test('класс назван, а бесплатный раз от расы остаётся на месте: он ничей и у него свои числа', () => {
  const h = mixHero(L, [['knowledge-domain', 3], ['school-of-divination', 3]], { base: { wis: 16, int: 14 } });
  h.build.race = 'firbolg';
  delete h.build.sub;
  h.build.lv.find((/** @type {any} */ l) => l.cls === 'wizard').picks['wizard-spellbook'][0] = 'detect-magic';
  h.state.prep = { cleric: ['detect-magic'], wizard: ['detect-magic'] };
  const sh = D(h);
  assert.deepEqual(ownersOf(sh, 'detect-magic').map((s) => s.cls).sort(), ['cleric', 'wizard']);
  for (const cls of ['cleric', 'wizard']) {
    const ways = castWays(sh, R, 'detect-magic', cls);
    const own = ways.find((w) => w.via === 'res'), slot = ways.find((w) => w.via === 'slot');
    assert.ok(own && slot, 'и ячейкой, и даром');
    assert.equal(slot.cmd.cls, cls);
    assert.equal(own.cmd.cls, undefined, 'раз от расы не заклинание класса');
    for (const w of ways) assert.equal(apply(h, w.cmd, R, { src: () => 1 }).no, undefined, `${cls}: ${w.n}`);
  }
});

test('выбор «чьим классом» есть там и только там, где он что-то меняет: общие заклинания сыграны обоими классами', () => {
  const src = (/** @type {number|undefined} */ n) => Math.floor((n ?? 20) / 2);
  /** Сыграть, отвечая на вопросы ядра первым подходящим. @param {any} h @param {any} cmd @returns {any} */
  const run = (h, cmd) => {
    for (let c = structuredClone(cmd), i = 0; i < 12; i++) {
      const r = apply(h, c, R, { src });
      const nd = r.no?.need;
      if (!nd) return r;
      const from = Array.isArray(nd.from) ? nd.from : nd.from ? Object.keys(nd.from) : null;
      let v = from ? (from.includes('gm') ? 'gm' : from.includes(true) ? true : from[0]) : nd.max ?? 1;
      if (v && typeof v === 'object') v = v.id ?? v.uid ?? v.v ?? v;
      if (from && nd.n > 1) v = from.slice(0, nd.n);
      c.opts = { ...c.opts, [nd.field]: v };
    }
    return { no: { n: 'вопросы не кончаются' } };
  };
  /** Всё, что вышло: итог, состояние героя и сами броски; класс и сложность, которую никто не бросает, не в счёт. @param {any} r */
  const all = (r) => JSON.stringify(r.no ? r.no.code : [{ ...r.out, cast: { ...r.out.cast, dc: 0, atk: 0 } }, r.hero.state, (r.hero.log || []).map((/** @type {any} */ e) => [e.kind, e.total, e.tags])], (k, v) => (k === 'cls' ? undefined : v));
  let asked = 0, quiet = 0;
  for (const [plan, base] of /** @type {any[]} */ ([
    [[['wild-magic', 6], ['school-of-evocation', 10]], {}], [[['wild-magic', 3], ['hexblade', 3]], {}], [[['lore', 5], ['life-domain', 5]], { wis: 17, cha: 13 }], [[['alchemist', 5], ['school-of-divination', 5]], {}],
  ])) {
    const h = mixHero(L, plan, { base }), cs = plan.map((/** @type {any} */ [id]) => R.subclasses.get(id).cls);
    for (const rec of [...R.spells.values()].filter((/** @type {any} */ x) => x.lvl <= 2 && cs.every((/** @type {string} */ c) => x.lists.includes(c)))) {
      const x = structuredClone(h);
      x.state.prep = {};
      for (const c of cs) {
        const key = rec.lvl ? (c === 'wizard' ? 'wizard-spellbook' : `${c}-spells`) : `${c}-cantrips`, l = x.build.lv.find((/** @type {any} */ y) => y.cls === c && Array.isArray(y.picks?.[key]));
        if (l && !l.picks[key].includes(rec.id)) l.picks[key][0] = rec.id;
        if (rec.lvl && ['cleric', 'wizard', 'artificer'].includes(c)) x.state.prep[c] = [rec.id];
      }
      const sh = D(x), own = ownersOf(sh, rec.id);
      assert.equal(own.length, 2, `${rec.id}: держат оба`);
      const has = clsOf({ sheet: sh, rules: R }, rec, own[0]) !== undefined;
      assert.equal(clsFact({ sheet: sh, rules: R }, rec, own[0], {}) === '', has, `${rec.id}: либо переключатель, либо плашка с обоими классами`);
      const fight = apply(apply(x, { t: 'fight.start' }, R, { src }).hero, { t: 'turn.start' }, R, { src }).hero;
      const res = own.map((s) => { const r = run(fight, { t: 'cast', spell: rec.id, cls: s.cls, ...(rec.lvl ? { via: 'slot', slot: 2 } : {}) }); return [all(r), r.hero && rec.atk ? all(run(r.hero, { t: 'attack', with: rec.id, mode: 'dmg', cls: s.cls, ...(rec.lvl ? { slot: 2 } : {}) })) : '']; });
      if (!has) assert.deepEqual(res[0], res[1], `${rec.id} (${cs.join(' и ')}): класс меняет дело, а выбора нет`);
      has ? asked++ : quiet++;
    }
  }
  assert.ok(asked > 20 && quiet > 20, `есть и те, где спрашиваем (${asked}), и те, где нет (${quiet})`);
});

test('что действует только на заклинания своего класса, названо: волна чародея, «Усиленное воплощение» волшебника', () => {
  const sh = D(mixHero(L, [['wild-magic', 6], ['school-of-evocation', 10]]));
  const of = (/** @type {string} */ id) => clsPerks(sh, R, R.spells.get(id));
  assert.deepEqual(of('magic-missile'), { wizard: ['Усиленное воплощение'], sorcerer: ['surge'] });
  assert.deepEqual(of('fire-bolt'), { wizard: ['Усиленное воплощение'] }, 'заговор волну не поднимает');
  assert.deepEqual(of('continual-flame'), { sorcerer: ['surge'] }, 'воплощение без урона: прибавлять не к чему');
  assert.deepEqual(of('mage-hand'), {});
});
