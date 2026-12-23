// Уровень и живой герой: ячейки потрачены, подготовлено до отказа, в книгу переписано из свитков, вещи настроены, умения
// действуют. Новый уровень берётся, отменяется и берётся снова, и герой от этого не меняется (engine/core/level-fit.js).
// Поломка здесь = у игрока «Отменить» или «Взять», которые не срабатывают: так было 2026-12-23 у всех, кто готовит
// заклинания («подготовлено 6, а можно 5»), и у волшебника, который взял на новом уровне уже переписанное.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { leveler } from '../../engine/create/levelup.js';
import { prepPlan } from '../../engine/create/prep.js';
import { apply } from '../../engine/core/apply.js';
import { derive } from '../../engine/core/derive.js';
import { checkHero, walkHero, castOf, maxSpellLvl, prepLimit } from '../../engine/format/hero.js';
import { Report } from '../../engine/format/check.js';
import { C, newHero, nextLevel, grownHero } from '../helpers/new-hero.js';

const R = C.rules;
const L = leveler(R);
const SUBS = [...R.subclasses.values()];
/** Вещи, которые настраивают: изобретатель с 10 уровня держит больше трёх. */
const TUNED = [...R.items.values()].filter((x) => x.magic?.attune && !x.magic.by && !x.curse && !x.base && !['armor', 'shield', 'weapon'].includes(x.cat)).slice(0, 6).map((x) => x.id);

/** @param {any} hero @param {any} cmd */
const run = (hero, cmd) => {
  const r = apply(hero, cmd, R, {});
  assert.equal(r.no, undefined, `${cmd.t}: ${r.no?.n}`);
  return r.hero;
};

/** Герой в разгаре приключения: потрачено всё, подготовлено всё, что можно, круги старшие. @param {any} hero */
function worn(hero) {
  const h = structuredClone(hero), st = h.state, sh = derive(h, R);
  st.hp = { cur: 2, temp: 0 };
  st.slots = { used: Object.fromEntries(sh.slots.map((/** @type {any} */ s, /** @type {number} */ i) => [i + 1, s.max]).filter((/** @type {any} */ x) => x[1])) };
  st.res = Object.fromEntries(Object.entries(sh.res).filter(([, r]) => r.max > 0 && r.max < 1000).map(([id, r]) => [id, r.max]));
  st.hd = Object.fromEntries(Object.entries(sh.hd).map(([d, r]) => [d, r.max]));
  for (const cls of Object.keys(sh.levels)) {
    const cast = castOf(R, cls, sh.subs?.[cls]);
    if (cast?.kind !== 'book') continue;
    const max = maxSpellLvl(cast, R.classes.get(cls), sh.levels[cls]), have = new Set(sh.book[cls]);
    const all = [...R.spells.values()].filter((s) => s.lvl >= 1 && s.lvl <= max && !have.has(s.id) && s.lists?.includes(cast.list)).sort((a, b) => b.lvl - a.lvl);
    st.book = { [cls]: all.slice(0, 5).map((s) => s.id) };
  }
  const plan = prepPlan(h, R);
  if (plan.length) st.prep = Object.fromEntries(plan.map((p) => [p.cls, [...p.options].reverse().slice(0, p.max).map((x) => x.id)]));
  const max = Math.max(3, sh.x?.attune ?? 0);
  h.bag.items = [...(h.bag.items || []), ...TUNED.slice(0, max).map((id, i) => ({ uid: `t${i + 1}`, id, att: true }))];
  // действуют умения, которые держатся сами, и выбраны все режимы: с уровнем, который их дал, они уйдут и вернутся
  st.act = sh.acts.filter((/** @type {any} */ a) => { const r = R.acts.get(a.id)?.a; return r?.eff && !r.conc; }).map((/** @type {any} */ a) => ({ id: a.id, src: 'act', left: '1 min' }));
  const modes = walkHero(h, R, new Report()).owned.flatMap((o) => o.f.modes || []);
  if (modes.length) st.modes = Object.fromEntries(modes.map((m) => [m.id, m.opts[0].id]));
  assert.deepEqual(checkHero(h, R), [], 'проба собрана верно');
  return h;
}

/** Герой подкласса на уровне n. @param {any} sub @param {number} n */
const heroAt = (sub, n) => grownHero(L, sub, n);
/** @param {string} id */
const sub = (id) => R.subclasses.get(id);
/** То, что должно совпасть после «отменить и взять снова»: сам герой и всё его состояние. @param {any} h */
const whole = (h) => ({ build: h.build, state: h.state, bag: h.bag, back: h.prefs?.back });

for (let part = 0; part < 3; part++) {
  test(`живой герой: уровень берётся, отменяется и берётся снова без потерь, все подклассы (часть ${part + 1} из 3)`, () => {
    let n = 0;
    /** Что хоть раз ушло с уровнем и вернулось: проба должна задеть всё. @type {Set<string>} */
    const gone = new Set();
    SUBS.forEach((s, i) => {
      if (i % 3 !== part) return;
      let hero = newHero(s.cls, { sub: s.id });
      while (hero.build.lv.length < 20) {
        const lvl = hero.build.lv.length, at = `${s.n}, ${lvl} → ${lvl + 1}`;
        const next = run(hero, { t: 'level.up', entry: nextLevel(L, hero, s).entry });
        // у каждого подкласса каждый третий уровень, со сдвигом: вместе они проходят все
        if ((lvl + i) % 3 === 0 || lvl === 1) {
          n++;
          const old = worn(hero), up = nextLevel(L, old, s);
          assert.equal(up.no, undefined, `${at}: ${up.no}`);
          run(old, { t: 'level.up', entry: up.entry });
          const now = worn(next), down = run(now, { t: 'level.down' });
          assert.deepEqual(checkHero(down, R), [], at);
          assert.ok(down.state.hp.cur >= 1, `${at}: раненый не упал`);
          for (const b of down.prefs?.back || []) for (const k of [...Object.keys(b), ...Object.keys(b.parts || {})]) gone.add(k);
          const again = run(down, { t: 'level.up', entry: now.build.lv.at(-1) });
          assert.deepEqual(whole(again), whole(now), at);
        }
        hero = next;
      }
    });
    assert.ok(n > 200, `проверено переходов: ${n}`);
    for (const k of ['hp', 'book', 'att', 'slots', 'res', 'hd', 'prep', 'modes', 'act']) assert.ok(gone.has(k), `«${k}» ни разу не уходило: проба этого не задела`);
  });
}

test('два уровня подряд: отменил оба, взял оба — всё на месте', () => {
  const now = worn(heroAt(sub('life-domain'), 7));
  const [a, b] = now.build.lv.slice(-2);
  let h = run(run(now, { t: 'level.down' }), { t: 'level.down' });
  assert.equal(h.prefs.back.length, 2);
  h = run(run(h, { t: 'level.up', entry: a }), { t: 'level.up', entry: b });
  assert.deepEqual(whole(h), whole(now));
});

test('после отмены подготовил другое: новый уровень этого не меняет, а переписанное в книгу возвращает', () => {
  const now = worn(heroAt(sub('school-of-evocation'), 5));
  const top = now.state.book.wizard.filter((/** @type {string} */ id) => R.spells.get(id)?.lvl === 3);
  assert.ok(top.length, 'переписано заклинание 3 круга');
  let h = run(now, { t: 'level.down' });
  assert.ok(!h.state.book?.wizard?.some((/** @type {string} */ id) => top.includes(id)), 'пока 3 круга нет, их в книге не видно');
  const mine = prepPlan(h, R)[0].options.slice(0, 2).map((x) => x.id);
  h = run(h, { t: 'rest.long', prep: { wizard: mine } });
  h = run(h, { t: 'level.up', entry: now.build.lv.at(-1) });
  assert.deepEqual(h.state.prep.wizard, mine);
  assert.ok(top.every((/** @type {string} */ id) => h.state.book.wizard.includes(id)), 'за них платили золотом: вернулись');
  assert.equal(h.prefs?.back, undefined);
});

test('волшебник: переписанное из свитка новым заклинанием не предлагают; начал выбирать, а потом переписал — сказано словами', () => {
  const s = sub('school-of-evocation'), hero = heroAt(s, 3);
  const q0 = L.questions(hero, L.start(hero, 'wizard')).find((x) => x.id === 'wizard-spellbook');
  const [one, two] = /** @type {any} */ (q0).options.map((/** @type {any} */ o) => o.id);
  const began = L.answer(hero, L.start(hero, 'wizard'), 'wizard-spellbook', [one, two]);
  const copied = { ...hero, state: { ...hero.state, book: { wizard: [one] } } };
  const q = /** @type {any} */ (L.questions(copied, L.start(copied, 'wizard')).find((x) => x.id === 'wizard-spellbook'));
  assert.ok(!q.options.some((/** @type {any} */ o) => o.id === one), 'в списке его нет');
  const bad = /** @type {any} */ (L.questions(copied, L.start(copied, 'wizard', began)).find((x) => x.id === 'wizard-spellbook'));
  assert.equal(bad.done, false);
  assert.match(bad.bad, /уже в вашей книге: выберите другое/);
});

test('вещь поднимает характеристику заклинаний: уровень и так отменяется, подготовленное возвращается', () => {
  for (const [id, cls, item, eq] of [['life-domain', 'cleric', 'ioun-stone-insight', 'worn'], ['school-of-evocation', 'wizard', 'headband-of-intellect', 'head']]) {
    const s = sub(id), h = structuredClone(heroAt(s, 5));
    h.bag.items.push({ uid: 'up1', id: item, att: true, eq });
    const plan = prepPlan(h, R)[0], n = /** @type {number} */ (prepLimit(R, walkHero(h, R, new Report()), cls));
    assert.ok(plan.max > n, `${item} поднимает лимит на листе`);
    const full = run(h, { t: 'rest.long', prep: { [cls]: plan.options.slice(0, n).map((x) => x.id) } });
    const back = run(full, { t: 'level.down' });
    assert.ok(back.state.prep[cls].length < n);
    assert.deepEqual(run(back, { t: 'level.up', entry: full.build.lv.at(-1) }).state.prep[cls], full.state.prep[cls]);
  }
});

test('в книге уже всё, что бывает: уровень всё равно берётся', () => {
  const s = sub('school-of-evocation'), hero = heroAt(s, 3), have = new Set(derive(hero, R).book.wizard);
  const all = [...R.spells.values()].filter((x) => x.lvl >= 1 && x.lvl <= 2 && x.lists?.includes('wizard') && !have.has(x.id)).map((x) => x.id);
  const h = { ...hero, state: { ...hero.state, book: { wizard: all } } };
  const { entry, no } = nextLevel(L, h, s);
  assert.equal(no, undefined);
  const up = run(h, { t: 'level.up', entry });
  assert.equal(new Set(derive(up, R).book.wizard).size, all.length + have.size, 'и книга не распухла от повторов');
});

test('некромант переписал «Оживление мертвецов» раньше, чем его дала школа: 6 уровень берётся', () => {
  const s = sub('school-of-necromancy'), hero = heroAt(s, 5);
  const own = new Set(derive(hero, R).book.wizard);
  const h = own.has('animate-dead') ? hero : { ...hero, state: { ...hero.state, book: { wizard: ['animate-dead'] } } };
  assert.deepEqual(checkHero(h, R), []);
  const up = run(h, { t: 'level.up', entry: nextLevel(L, h, s).entry });
  assert.equal(derive(up, R).book.wizard.filter((/** @type {string} */ id) => id === 'animate-dead').length, 1);
});

test('умение, облик и спутник, которые дал уровень, с ним и уходят; взял снова — они на месте', () => {
  const druid = heroAt(sub('circle-of-the-moon'), 2);
  const wolf = run(druid, { t: 'form.enter', creature: 'wolf', via: 'wild-shape-bonus' });
  const back = run(wolf, { t: 'level.down' });
  assert.ok(!back.state.form, 'дикого облика на 1 уровне нет');
  assert.equal(run(back, { t: 'level.up', entry: wolf.build.lv.at(-1) }).state.form.id, 'wolf');
  // дрейк следопыта
  const rider = run(heroAt(sub('drakewarden'), 3), { t: 'use', act: 'drake-companion', opts: { pick: { 'drake-essence-3': 'drake3-fire' } } });
  assert.equal(rider.state.sum?.length, 1, 'дрейк призван');
  const alone = run(rider, { t: 'level.down' });
  assert.ok(!alone.state.sum, 'архетипа нет — и дрейка нет');
  assert.deepEqual(run(alone, { t: 'level.up', entry: rider.build.lv.at(-1) }).state.sum, rider.state.sum);
  // в облике растёт сам герой: хиты прибавляются ему
  const s = sub('circle-of-the-moon'), up = run(wolf, { t: 'level.up', entry: nextLevel(L, wolf, s).entry });
  assert.equal(up.state.hp.cur - wolf.state.hp.cur, derive(up, R).hp.max - derive(wolf, R).hp.max);
});
