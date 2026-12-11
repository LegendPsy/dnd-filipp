// Подготовка заклинаний и переписывание со свитка (волна 1) на настоящих правилах rules/2014.
// Герои — стенда: волшебник 3 уровня (собран созданием), друидка и паладин.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { makeRules } from '../../engine/format/check.js';
import { checkHero } from '../../engine/format/hero.js';
import { prepPlan } from '../../engine/create/prep.js';
import { apply } from '../../engine/core/apply.js';
import { derive } from '../../engine/core/derive.js';
import { rules2014 } from '../../rules/2014/index.js';
import { WIZARD } from '../../stand/sheet/wizard.js';
import { DRUID } from '../../stand/sheet/druid.js';

const R = makeRules(rules2014());

test('волшебник готовит только из книги, предел — Интеллект + уровень; подготовка уходит в отдых', () => {
  const [p] = prepPlan(WIZARD, R);
  const sh = derive(WIZARD, R);
  assert.equal(p.cls, 'wizard');
  assert.equal(p.book, true);
  assert.equal(p.max, Math.max(1, sh.mod.int + 3));
  assert.ok(p.options.every((o) => sh.book.wizard.includes(o.id) && o.lvl >= 1 && o.lvl <= 2), 'книга, 1–2 круг');
  const pick = p.options.slice(0, p.max).map((o) => o.id);
  const r = apply(WIZARD, { t: 'rest.long', prep: { wizard: pick } }, R, {});
  assert.equal(r.no, undefined);
  assert.deepEqual(r.hero.state.prep.wizard, pick);
  assert.deepEqual(checkHero(r.hero, R), []);
  assert.deepEqual(prepPlan(r.hero, R)[0].have, pick, 'утром отмечено вчерашнее');
});

test('друид готовит из всего списка до доступного круга; заклинания круга всегда готовы и в счёт не идут', () => {
  const [p] = prepPlan(DRUID, R);
  const sh = derive(DRUID, R);
  const top = Math.max(...sh.slots.filter((/** @type {any} */ s) => s.max).map((/** @type {any} */ s) => s.lvl));
  assert.equal(p.book, false);
  assert.ok(p.options.length > 40);
  assert.ok(p.options.every((o) => o.lvl <= top));
  assert.ok(p.always.every((s) => s.lvl <= top));
  const ids = new Set(p.options.map((o) => o.id));
  assert.ok(p.always.every((s) => !ids.has(s.id)), 'всегда готовые не в списке выбора');
});

test('переписать со свитка: свиток из сумки уходит при любом исходе; другое заклинание — отказ', () => {
  const scroll = /** @type {any} */ (WIZARD.bag.items.find((/** @type {any} */ i) => i.id === 'spell-scroll-1st-level'));
  const ok = apply(WIZARD, { t: 'book.copy', spell: scroll.sp, uid: scroll.uid }, R, { src: () => 19 });
  assert.equal(ok.no, undefined, ok.no?.n);
  assert.ok(ok.hero.state.book.wizard.includes(scroll.sp));
  assert.ok(!ok.hero.bag.items.some((/** @type {any} */ i) => i.uid === scroll.uid), 'свиток ушёл');
  assert.equal(ok.hero.bag.money.gp, WIZARD.bag.money.gp - 50);
  const fail = apply(WIZARD, { t: 'book.copy', spell: scroll.sp, uid: scroll.uid }, R, { src: () => 0 });
  assert.ok(!(fail.hero.state.book?.wizard || []).includes(scroll.sp));
  assert.ok(!fail.hero.bag.items.some((/** @type {any} */ i) => i.uid === scroll.uid), 'и при неудаче');
  const other = apply(WIZARD, { t: 'book.copy', spell: 'magic-missile', uid: scroll.uid }, R, {});
  assert.equal(other.no?.code, 'bad');
});
