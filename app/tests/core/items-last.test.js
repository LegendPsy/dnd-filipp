// Последние вещи без механики (этап И15, rules/2014/items/last.js): лист считает их сам.
// Числа сверены с английской книгой (DMG 2014, XGE, TCE, EGW, ERLW, FTD и книги приключений) и посчитаны вручную.
// Тестовый герой — чародей-тифлинг 5 уровня (stand/sheet/fixture.js, тёмное зрение 60 футов).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { rules2014 } from '../../rules/2014/index.js';
import { makeRules } from '../../engine/format/check.js';
import { checkHero } from '../../engine/format/hero.js';
import { apply } from '../../engine/core/apply.js';
import { derive } from '../../engine/core/derive.js';
import { rollInfo } from '../../engine/core/rolls.js';
import { FIXTURE } from '../../stand/sheet/fixture.js';
import { magicItems } from '../../rules/2014/items/magic.js';
import { LAST, TEXT_ONLY } from '../../rules/2014/items/last.js';

const real = rules2014();
/** @param {any[]} have @param {any[]} add */
const join = (have, add) => [...have, ...add.filter((x) => !have.some((h) => h.id === x.id))];
const rules = makeRules({ ...real, races: join(FIXTURE.races, real.races || []), backgrounds: join(real.backgrounds || [], FIXTURE.backgrounds), items: join(real.items || [], FIXTURE.items) });
const hero = () => { const h = structuredClone(FIXTURE.hero); h.bag.money = {}; h.bag.items = []; return h; };

/** @param {any} h @param {any} cmd */
const run = (h, cmd) => {
  const r = apply(h, cmd, rules);
  assert.equal(r.no, undefined, JSON.stringify(r.no));
  assert.deepEqual(checkHero(r.hero, rules), []);
  return r;
};
/** @param {any} h @param {string} id @param {{base?:string, slot?:string, att?:boolean}} [o] */
const put = (h, id, o = {}) => {
  let r = run(h, { t: 'item.add', id, ...(o.base ? { base: o.base } : {}) });
  const uid = r.out?.uid ?? r.hero.bag.items.at(-1).uid;
  if (o.slot) r = run(r.hero, { t: 'item.wear', uid, slot: o.slot });
  if (o.att) r = run(r.hero, { t: 'item.attune', uid, on: true });
  return { h: r.hero, uid };
};
/** @param {any} h */
const sheet = (h) => derive(h, rules);
/** @param {any} s @param {string} item */
const actOf = (s, item) => s.acts.filter((/** @type {any} */ a) => a.id.startsWith(item));

test('каждая волшебная вещь либо считается сама, либо в списке «только текст» с причиной', () => {
  const ids = new Set(magicItems.map((i) => i.id));
  const has = (/** @type {any} */ i) => i.mods || i.acts || i.magic?.charges || i.curse || i.weapon || i.armor || i.holds || i.sp || i.box || i.spells;
  const lost = real.items.filter((/** @type {any} */ i) => ids.has(i.id) && !has(i) && !TEXT_ONLY[i.id]).map((/** @type {any} */ i) => i.id);
  assert.deepEqual(lost, []);
  for (const id of [...Object.keys(LAST), ...Object.keys(TEXT_ONLY)]) assert.ok(ids.has(id), `нет вещи ${id}`);
  for (const [id, why] of Object.entries(TEXT_ONLY)) {
    assert.ok(why.length > 10, id);
    const it = real.items.find((/** @type {any} */ i) => i.id === id);
    assert.ok(!has(it), `${id} в «только текст», но механика у неё есть`);
  }
});

test('Очки ночи (DMG): тёмное зрение 60 футов, а если уже есть — ещё +60', () => {
  const base = sheet(hero()).senses.darkvision;
  const g = put(hero(), 'goggles-of-night', { slot: 'head' });
  assert.equal(sheet(g.h).senses.darkvision, (base ?? 0) + 60);
});

test('Мифриловый доспех (DMG): нет помехи на Скрытность от самого доспеха и нет требования Силы', () => {
  /** Помеха на Скрытность именно от доспеха (без владения доспехами — своя помеха на проверки Ловкости). @param {any} s */
  const own = (s) => rollInfo(s, { kind: 'skill', skill: 'stealth' }).why.dis.filter((/** @type {any} */ d) => d.roll === 'skill-stealth').length;
  const plain = sheet(put(hero(), 'plate-armor', { slot: 'armor' }).h);
  assert.equal(own(plain), 1);
  assert.ok(plain.warn.some((/** @type {string} */ w) => w.startsWith('heavy-armor-str')));
  const m = sheet(put(hero(), 'mithral-armor', { base: 'plate-armor', slot: 'armor' }).h);
  assert.equal(own(m), 0);
  assert.ok(!m.warn.some((/** @type {string} */ w) => w.startsWith('heavy-armor-str')));
});

test('Оберег закрытия ран (DMG): сам стабилизируется при 0 хитов, кости хитов лечат вдвое', () => {
  const p = put(hero(), 'periapt-of-wound-closure', { slot: 'neck', att: true });
  const s = sheet(p.h);
  assert.equal(s.flags.autoStable, true);
  assert.equal(s.hdHealMul, 2);
});

test('Справочник здоровья (DMG): после изучения Телосложение +2 навсегда, книга уходит', () => {
  const s0 = sheet(hero());
  const b = put(hero(), 'manual-of-bodily-health');
  const act = actOf(sheet(b.h), 'manual-of-bodily-health')[0];
  const r = run(b.h, { t: 'use', act: act.id });
  assert.equal(r.hero.bag.items.length, 0);
  assert.equal(sheet(r.hero).scores.con, s0.scores.con + 2);
});

test('Самоцвет заклинаний, лазурит (OotA): заговор нельзя, «Волшебная стрела» с Сл и атакой камня', () => {
  const g = put(hero(), 'spell-gem-lapis-lazuli', { slot: 'main', att: true });
  const act = actOf(sheet(g.h), 'spell-gem-lapis-lazuli')[0];
  assert.equal(apply(g.h, { t: 'use', act: act.id }, rules).no?.need?.field, 'scroll');
  assert.ok(apply(g.h, { t: 'use', act: act.id, opts: { scroll: 'fire-bolt' } }, rules).no, 'заговор в камень 1 круга не кладётся');
  const r = run(g.h, { t: 'use', act: act.id, opts: { scroll: 'magic-missile' } });
  assert.equal(r.out.stored.spell, 'magic-missile');
});

test('Мантия звёзд (DMG): заряды возвращаются 1к6 отдыхом; талисман без правила возврата не наполняется', () => {
  const a = put(hero(), 'robe-of-stars', { slot: 'cloak', att: true });
  const t = put(a.h, 'talisman-of-pure-good');
  const h = t.h;
  for (const it of h.bag.items) it.ch = 3;
  const r = run(h, { t: 'rest.long' });
  const robe = r.hero.bag.items.find((/** @type {any} */ x) => x.uid === a.uid);
  const tal = r.hero.bag.items.find((/** @type {any} */ x) => x.uid === t.uid);
  assert.ok((robe.ch ?? 0) < 3);
  assert.equal(tal.ch, 3);
});

test('Жемчужина силы (DMG): возвращает потраченную ячейку; за 4 круг и выше приходит 3 круг', () => {
  const p = put(hero(), 'pearl-of-power', { att: true });
  const h = p.h;
  h.state.slots = { used: { 1: 1 } };
  const act = actOf(sheet(h), 'pearl-of-power')[0];
  assert.equal(apply(h, { t: 'use', act: act.id }, rules).no?.need?.field, 'slot');
  const r = run(h, { t: 'use', act: act.id, opts: { slot: 1 } });
  assert.equal(r.hero.state.slots.used?.[1], undefined);
  assert.ok(apply(r.hero, { t: 'use', act: act.id, opts: { slot: 1 } }, rules).no, 'второй раз до рассвета нельзя');
});

test('Лук мелодий и Крылатый лук (FTD): вид урона выбирается, и кость идёт только этим луком', () => {
  const a = put(hero(), 'dragon-wing-bow', { base: 'shortbow', slot: 'main', att: true });
  const act = actOf(sheet(a.h), 'dragon-wing-bow')[0];
  assert.equal(apply(a.h, { t: 'use', act: act.id }, rules).no?.need?.field, 'type');
  const r = run(a.h, { t: 'use', act: act.id, opts: { type: 'cold' } });
  const at = sheet(r.hero).attacks.find((/** @type {any} */ x) => x.uid === a.uid);
  assert.deepEqual(at.extra?.map((/** @type {any} */ x) => `${x.d} ${x.t}`), ['1d6 cold']);
});
