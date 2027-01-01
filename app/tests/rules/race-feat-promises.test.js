// Обещания рас и черт (находки ОЩ-38…48): сказано на карточке — случилось на листе и названо словами. Каждая проверка держит
// не один случай, а причину: такие же места у других рас, черт и ядов.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { apply } from '../../engine/core/apply.js';
import { offers } from '../../engine/core/offers.js';
import { resultMoved } from '../../engine/core/after.js';
import { effSays } from '../../engine/ui/eff-words.js';
import { explainRoll, luckyLine } from '../../engine/ui/roll-explain.js';
import { pickTexts } from '../../texts/ru/picks.js';
import { featHero, mageHero, one, robes } from '../helpers/feat-heroes.js';
import { rules, D, hero, run, use } from './final-kit.js';

/** Команда со всеми событиями и ответом. @param {any} h @param {any} cmd @param {number[]} [vals] */
function play(h, cmd, vals = []) {
  let i = 0;
  const r = /** @type {any} */ (apply(h, cmd, rules, { src: () => (vals[i++] ?? 1) - 1 }));
  assert.equal(r.no, undefined, `${cmd.t} ${cmd.act || ''}: ${r.no?.n}`);
  return r;
}

test('ОЩ-38: дварф в латах не теряет 10 футов, а помеха на Скрытность остаётся', () => {
  for (const [r, sub] of [['dwarf', 'hill'], ['dwarf', 'mountain']]) {
    const h = hero('fighter', 5, null, { items: [['plate-armor', 'armor']], score: { str: 10 } });
    h.build.race = r; h.build.sub = sub;
    const s = D(h);
    assert.equal(s.speed.walk, 25, `${r}/${sub}`);
    assert.ok(s.changes.all.some((/** @type {any} */ x) => x.k === 'armor.str.none'));
  }
  const man = hero('fighter', 5, null, { items: [['plate-armor', 'armor']], score: { str: 10 } });
  man.build.race = 'human'; man.build.sub = '';
  assert.equal(D(man).speed.walk, 20, 'человеку Сила для лат нужна');
});

test('ОЩ-39: Канал жизни берёт костей хитов по кругу ячейки, вид урона от заклинания, к одному урону один раз', () => {
  const h = mageHero(robes('nuitari', 'black'));
  const r = play(h, { t: 'cast', spell: 'fireball', slot: 3 }, [1, 1, 1, 1, 1, 1, 1, 1]);
  const ev = { t: 'my-dmg', spell: 'fireball', slot: 3, rolls: r.out.cast.rolls };
  const o = /** @type {any} */ (offers(r.hero, ev, rules).list.find((/** @type {any} */ x) => x.id === 'life-channel'));
  assert.ok(o.can);
  const hd = r.hero.state.hd?.[6] ?? 0;
  const done = play(r.hero, o.cmd, [2, 3, 4]);
  assert.deepEqual([done.out.after.extra, done.out.after.by], [9, { fire: 9 }]);
  assert.equal(Math.abs((done.hero.state.hd?.[6] ?? 0) - hd), 3, 'потрачено три кости хитов');
  assert.equal(apply(done.hero, o.cmd, rules, { src: () => 0 }).no?.code, 'once');
  // чужой черте без подстановки в тексте не место
  assert.doesNotMatch(JSON.stringify(offers(r.hero, ev, rules).list.map((/** @type {any} */ x) => [x.say, x.dice, x.note])), /\((n|die)\)/);
});

test('ОЩ-41: после переброса кости у прежнего удара новый итог, а не ноль', () => {
  const h = featHero(one('piercer', { asi: { feat: 'piercer', ab: { dex: 1 } } }));
  const hit = play(h, { t: 'attack', with: 'w3', mode: 'dmg' }, [1]);
  const o = /** @type {any} */ (offers(hit.hero, { t: 'my-dmg', with: 'w3', rolls: hit.out.dmg }, rules).list.find((/** @type {any} */ x) => /piercer/.test(x.id)));
  const re = play(hit.hero, o.cmd, [4]);
  const now = resultMoved(hit, re);
  assert.equal(hit.out.sum.total + 3, now.out.sum.total);
  assert.equal(now.out.sum.by.pierce, now.out.sum.total);
  assert.deepEqual(now.out.dmg, hit.out.dmg);
  assert.equal(now.events.find((/** @type {any} */ e) => e.t === 'roll').total, now.out.sum.total);
  assert.equal(resultMoved(hit, { out: {} }), null, 'умение бросок не меняло');
});

test('ОЩ-47: урон, который решает спасбросок цели, в итог удара не входит; кара и приём входят', () => {
  const h = featHero(one('poisoner'));
  h.bag.money = { gp: 500 };
  const coated = run(run(h, [use('poisoner-brew')]), [use('poisoner-coat')]);
  const r = play(coated, { t: 'attack', with: 'w1', mode: 'dmg' }, [5, 6, 7]);
  assert.equal(r.out.sum.by.poi, undefined);
  assert.equal(r.out.sum.total, 5 + D(coated).mod.str);
  assert.equal(r.out.apart.total, 13);
  assert.deepEqual(Object.values(r.out.apart.late), ['none']);
  assert.ok(r.out.dmg.includes(r.out.apart.rolls[0]), 'умения под броском видят и яд');
  // урон, который проходит в любом случае, а спасбросок решает остальное
  const giant = featHero(one('strike-of-the-giants', { 'strike-of-the-giants-kind': 'giant-strike-frost' }));
  const g = play(giant, { t: 'attack', with: 'w1', mode: 'dmg', add: [{ act: 'giant-strike-frost-use' }] }, [5, 4]);
  assert.equal(g.out.sum.by.cold, 4);
  assert.equal(g.out.apart, undefined);
});

test('ОЩ-48: «Везучий» сказал, что единицу перебросили, при любом броске и с преимуществом', () => {
  const h = featHero([], { race: 'halfling' });
  h.build.sub = 'lightfoot';
  for (const [adv, vals] of /** @type {[number, number[]][]} */ ([[0, [1, 14]], [1, [1, 5, 14]], [-1, [18, 1, 14]]])) {
    const r = play(h, { t: 'roll.check', ab: 'str', skill: 'athletics', ...(adv ? { adv } : {}) }, vals);
    const e = r.events.find((/** @type {any} */ x) => x.t === 'roll');
    assert.equal(luckyLine(e), 'Везучий: 1 переброшена, выпало 14');
    assert.match(explainRoll(e).join(' '), /Везучий: сначала была 1/);
  }
  const plain = play(h, { t: 'roll.check', ab: 'str', skill: 'athletics' }, [9]).events.find((/** @type {any} */ x) => x.t === 'roll');
  assert.equal(luckyLine(plain), '');
});

test('ОЩ-46: полный текст варианта выбора говорит, что даёт именно он', () => {
  /** @type {Map<string, string>} */
  const by = new Map();
  for (const [k, t] of Object.entries(pickTexts)) {
    if (!t.f) continue;
    assert.ok(!by.has(t.f), `одинаковый полный текст: ${k} и ${by.get(t.f)}`);
    by.set(t.f, k);
  }
  assert.match(String(pickTexts['shifter-22-beast/beasthide-2022'].f), /КД выше на 1/);
});

test('ОЩ-44: слова эффекта называют навык и не показывают формул — у всех умений', () => {
  let n = 0;
  for (const [id, x] of rules.acts.entries()) {
    const eff = /** @type {any} */ (x).a?.eff;
    if (!eff) continue;
    n++;
    for (const w of effSays(eff, {})) assert.doesNotMatch(String(w), /проверки навыка|mod\.|\bpb\b|undefined|NaN|max\(|lvl/, id);
  }
  assert.ok(n > 300, `эффектов проверено: ${n}`);
});
