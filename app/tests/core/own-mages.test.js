// Маги, счёт (показ одобрен Алексеем 2026-12-25): умения со своим окном или полосой не дают второй плитки на «Бое»
// (Act.spot), обмен ячейки не переливает запас единиц, знамение встаёт и в спасбросок от смерти.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { rules2014 } from '../../rules/2014/index.js';
import { makeRules } from '../../engine/format/check.js';
import { apply } from '../../engine/core/apply.js';
import { derive } from '../../engine/core/derive.js';
import { fightPlaces } from '../../engine/core/places.js';
import { omenHero, sorcHero } from '../helpers/feature-heroes.js';

const rules = makeRules(rules2014());
/** @param {any} h @param {any} cmd @param {number} [face] */
const play = (h, cmd, face = 10) => apply(h, cmd, rules, { src: () => face - 1 });

test('умения, что живут в своём окне или полосе, известны правилам, а не списку имён', () => {
  const spots = Object.fromEntries([...rules.acts].filter(([, x]) => x.a.spot).map(([id, x]) => [id, x.a.spot]));
  for (const id of ['points-to-slot', 'portent', 'portent-roll', 'wizardly-quill', 'awakened-ritual']) assert.equal(spots[id], 'window', id);
  for (const id of ['portent-self', 'lunar-empowerment-light', 'lunar-phenomenon-full', 'lunar-phenomenon-new', 'lunar-phenomenon-crescent']) assert.equal(spots[id], 'bar', id);
  // на «Бое» из них нет ни одной плитки, а одна плитка «Чародейство» есть
  const ids = (/** @type {any} */ h) => JSON.stringify(fightPlaces(h, derive(h, rules), rules));
  const omen = ids(omenHero(14)), sorc = ids(sorcHero(20, 'lunar-sorcery', 5, 'full'));
  for (const id of Object.keys(spots)) assert.ok(!omen.includes(`"${id}"`) && !sorc.includes(`"${id}"`), id);
  assert.ok(sorc.includes('"slot-to-points"'));
});

test('обмен ячейки: берёт столько единиц, сколько помещается; при полном запасе отказывает и ячейку не тратит', () => {
  const r = play(sorcHero(10, 'draconic-bloodline', 2), { t: 'use', act: 'slot-to-points', opts: { slot: 5 } });
  assert.equal(r.no, undefined, JSON.stringify(r.no));
  assert.equal(derive(r.hero, rules).res['sorcery-points'].left, 10);
  assert.equal(r.events.find((/** @type {any} */ e) => e.t === 'res.gain')?.n, 2, 'в журнале столько, сколько вошло');
  const full = play(r.hero, { t: 'use', act: 'slot-to-points', opts: { slot: 1 } });
  assert.equal(full.no?.code, 'full');
});

test('Знамение: у героя без сознания число встаёт в спасбросок от смерти', () => {
  const h = omenHero();
  h.state.hp.cur = 0;
  h.state.death = { ok: 0, fail: 0 };
  h.state.cond = [{ id: 'unconscious' }];
  const r = play(h, { t: 'use', act: 'portent-self', opts: { v: 17 } });
  assert.equal(r.no, undefined, JSON.stringify(r.no));
  const d = play(r.hero, { t: 'roll.death' }, 2);
  assert.equal(d.no, undefined, JSON.stringify(d.no));
  const e = d.hero.log.at(-1);
  assert.equal(e.nat, 17);
  assert.equal(d.hero.state.death.ok, 1);
});
