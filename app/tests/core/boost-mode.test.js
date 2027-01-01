// Усиления броска в лотке меняют бросок НА САМОМ ДЕЛЕ (Алексей 2026-12-14: «включил Поток хаоса, а на преимущество
// не переключилось… сделай, чтобы в будущем, когда будем что-то новое добавлять, тоже так не было»).
// Обходит героев всех подклассов (20 уровень) и всех рас, а также героя со всеми вещами, у которых есть усиление.
// Для каждого броска к20 и каждого усиления, которое лоток предлагает: применили —
//   1) переключатель «Мастер сказал» горит тем режимом, который даёт усиление, и называет его;
//   2) настоящий бросок ядра идёт с этим режимом (два к20 при преимуществе) или с этой костью прибавки;
//   3) другой режим в лотке снимает мешающее усиление.
// Новое умение, вещь или подкласс с преимуществом, помехой или костью прибавки попадёт сюда само.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { rules2014 } from '../../rules/2014/index.js';
import { makeRules } from '../../engine/format/check.js';
import { boostModel } from '../../engine/ui/tray-boost.js';
import { play } from '../../engine/core/journal.js';
import { FIXTURE } from '../../stand/sheet/fixture.js';

const real = rules2014();
/** @param {any[]} have @param {any[]} add */
const join = (have, add) => [...have, ...add.filter((x) => !have.some((h) => h.id === x.id))];
const rules = makeRules({ ...real, races: join(FIXTURE.races, real.races || []), backgrounds: join(real.backgrounds || [], FIXTURE.backgrounds), items: join(real.items || [], FIXTURE.items) });

/** Герой одного класса и подкласса, уровень lv. @param {string} cls @param {string|undefined} sub @param {number} lv @param {string} [race] @returns {any} */
function hero(cls, sub, lv, race = 'human') {
  const c = rules.classes.get(cls);
  const at = c?.sub?.at ?? 3;
  return {
    fmt: 1, id: `t-${cls}-${sub}-${race}`, edition: '2014', books: 'all', who: { name: 'Проба' },
    build: {
      gen: 'array', base: { str: 14, dex: 14, con: 14, int: 14, wis: 14, cha: 14 }, race, bg: 'acolyte', picks: {},
      lv: Array.from({ length: lv }, (_, i) => ({ cls, hp: i ? 'avg' : 'max', ...(sub && i === at - 1 ? { sub } : {}), picks: {} })),
    },
    state: { hp: { cur: 200, temp: 0 } }, bag: { items: [{ uid: 'w1', id: 'longsword', eq: 'main' }] },
  };
}

const CMDS = [
  { t: 'roll.save', ab: 'dex' }, { t: 'roll.save', ab: 'wis' }, { t: 'roll.check', skill: 'perception', ab: 'wis' },
  { t: 'roll.check', skill: 'stealth', ab: 'dex' }, { t: 'roll.check', ab: 'str' }, { t: 'roll.init' },
];

/** Бросок ядра после усилений: событие броска к20. @param {any} j @param {any[]} on @param {any} cmd @param {number} adv */
function realRoll(j, on, cmd, adv) {
  let jj = j;
  for (const it of on) for (const p of it.pre || []) { const r = play(jj, p, rules, { src: () => 0.5 }); if (r.no) return { no: r.no }; jj = r.journal; }
  const c2 = { ...cmd, ...Object.assign({}, ...on.map((x) => x.patch || {})), ...(adv ? { adv } : {}) };
  const r = play(jj, c2, rules, { src: () => 0.5 });
  if (r.no) return { no: r.no };
  return { e: r.events.find((/** @type {any} */ x) => x.t === 'roll' && (x.dice || []).some((/** @type {any} */ d) => d.d === 20)) || r.events.find((/** @type {any} */ x) => x.t === 'roll') };
}

/** Проверить все усиления героя. @param {any} h @param {string[]} bad @param {Set<string>} seen */
function checkHero(h, bad, seen) {
  const base = { hero: h, past: [] };
  for (const cmd of CMDS) {
    let m;
    try { m = boostModel(rules, { cmd, base, on: [] }); } catch (e) { bad.push(`${h.id} ${cmd.t}: модель упала: ${/** @type {any} */ (e).message}`); continue; }
    if (!m) continue;
    for (const it of m.items) {
      const tag = `${h.id} · ${it.n} · ${cmd.t}${cmd.skill ? ':' + cmd.skill : cmd.ab ? ':' + cmd.ab : ''}`;
      seen.add(it.key);
      if (/[A-Za-z]/.test(it.n) || /[A-Za-z]{2}/.test(it.what)) bad.push(`${tag}: латиница в названии «${it.n}» / «${it.what}»`);
      const m2 = boostModel(rules, { cmd, base, on: [it] });
      if (!m2) { bad.push(`${tag}: после применения нет зоны`); continue; }
      const roll = realRoll(base, [it], cmd, 0);
      if (roll.no) { bad.push(`${tag}: применить не вышло — ${roll.no.n}`); continue; }
      if (it.dir) {
        // обратное уже действует само (вещь с преимуществом и помеха другой вещи): вместе они гасят друг друга
        const want = m.eff === -it.dir ? 0 : it.dir;
        if (m2.eff !== want) bad.push(`${tag}: переключатель «${m2.eff}», а усиление даёт «${want}»`);
        if (want && !m2.by.includes(it.n) && !m2.by.length) bad.push(`${tag}: на переключателе не названо, кто включил`);
        const e = roll.e;
        if (e && (e.adv || 0) !== want) bad.push(`${tag}: бросок ядра пошёл с режимом ${e.adv}, а не ${want}`);
        // «Обычно» в лотке снимает усиление: бросок снова обычный
        const keep = m2.on.filter((x) => !(x.dir && x.dir !== 0));
        const m3 = boostModel(rules, { cmd, base, on: keep, adv: 0 });
        if (m3 && m3.eff !== 0 && m.eff === 0) bad.push(`${tag}: «Обычно» не вернуло обычный бросок`);
      }
      if (/[+−]к\d/.test(it.what) && roll.e && roll.e.dice.filter((/** @type {any} */ d) => d.d !== 20).length === 0 && !(roll.e.plus || roll.e.extra)) {
        // прибавка костью должна попасть в бросок: кости кроме к20 или отдельной записью
        const dice = JSON.stringify(roll.e);
        if (!/"d":(4|6|8|10|12)/.test(dice)) bad.push(`${tag}: «${it.what}», а в броске ядра этой кости нет`);
      }
    }
  }
}

test('лоток: каждое усиление подклассов (20 уровень) реально меняет переключатель и бросок', () => {
  const bad = /** @type {string[]} */ ([]);
  const seen = new Set();
  for (const [id, s] of rules.subclasses) checkHero(hero(s.cls, id, 20), bad, seen);
  assert.ok(seen.has('act:tides-of-chaos'), 'Поток хаоса проверен');
  assert.deepEqual(bad, []);
});

test('лоток: усиления рас реально меняют переключатель и бросок', () => {
  const bad = /** @type {string[]} */ ([]);
  const seen = new Set();
  for (const [id] of rules.races) checkHero(hero('fighter', undefined, 5, id), bad, seen);
  assert.deepEqual(bad, []);
});

test('лоток: усиления вещей реально меняют переключатель и бросок', () => {
  const bad = /** @type {string[]} */ ([]);
  const seen = new Set();
  // вещи, у которых есть действие с преимуществом, помехой или прибавкой к броску к20
  const boosty = [...rules.items.values()].filter((i) => (i.acts || []).some((/** @type {any} */ a) => (a.eff?.mods || []).some((/** @type {any} */ m) => /^(adv|dis)\.|^(save|check|skill|atk|d20)\b/.test(String(m.k)))));
  for (let k = 0; k < boosty.length; k += 8) {
    const h = hero('fighter', undefined, 5);
    h.id = `t-items-${k}`;
    h.bag.items = boosty.slice(k, k + 8).map((i, n) => ({ uid: `b${n}`, id: i.id, att: true }));
    checkHero(h, bad, seen);
  }
  assert.ok(seen.size >= 3, `вещей с усилением нашлось ${seen.size}`);
  assert.deepEqual(bad, []);
});
