// Вещи книги приключения мастера (этап И12): всё, что можно найти по книге, под нейтральным кодом adv-g.
// Тайна мастера: ни английского имени, ни страницы, ни названия приключения, его мира, мест и жителей.
// Поиск: в списках и фильтрах этих вещей нет, они находятся только по набранному названию.
// Свиток-находка уже несёт своё заклинание; книга заклинаний — список того, что в ней записано.
// Тестовый герой — чародей 5 уровня (stand/sheet/fixture.js): Огненный шар в его списке, ячейки до 3 круга.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { rules2014 } from '../../rules/2014/index.js';
import { makeRules } from '../../engine/format/check.js';
import { checkHero } from '../../engine/format/hero.js';
import { apply } from '../../engine/core/apply.js';
import { findIndex, findItems } from '../../engine/ui/tabs/bag.js';
import { campaignItems } from '../../rules/2014/items/campaign.js';
import { FIXTURE } from '../../stand/sheet/fixture.js';

const real = rules2014();
/** @param {any[]} have @param {any[]} add */
const join = (have, add) => [...have, ...add.filter((x) => !have.some((h) => h.id === x.id))];
const rules = makeRules({ ...real, races: join(FIXTURE.races, real.races || []), backgrounds: join(real.backgrounds || [], FIXTURE.backgrounds), items: join(real.items || [], FIXTURE.items) });
const hero = () => { const h = structuredClone(FIXTURE.hero); h.bag.money = {}; h.bag.items = []; return h; };
/** @param {any} h @param {any} cmd @param {number[]} [vals] */
const run = (h, cmd, vals = []) => {
  let i = 0;
  const r = apply(h, cmd, rules, { src: () => (vals[i++] ?? 3) - 1 });
  assert.equal(r.no, undefined, JSON.stringify(r.no));
  assert.deepEqual(checkHero(r.hero, rules), []);
  return r;
};

// Слова, которых в вещах кампании быть не должно (название приключения, его мир, места, жители). Записаны кусками,
// чтобы самих слов не было и в этом файле.
const BANNED = [['стр', 'ад'], ['бар', 'ов'], ['вал', 'лаки'], ['кре', 'зк'], ['рав', 'енлофт'], ['мар', 'ков'], ['вис', 'тан'], ['ар', 'гинв'],
  ['янтарн', 'ый храм'], ['ту', 'ман'], ['ез', 'мерельд'], ['ван ', 'рихтен'], ['тар', 'окк'], ['str', 'ahd'], ['bar', 'ovia'], ['raven', 'loft']].map((p) => p.join(''));

test('все вещи кампании: код adv-g, без английского имени и страницы, id и имена без названий мира', () => {
  const all = [...rules.items.values()].filter((x) => x.book === 'adv-g');
  assert.ok(all.length >= 200, `вещей кампании ${all.length}`);
  for (const x of all) {
    assert.equal(x.en, undefined, x.id);
    assert.equal(x.page, undefined, x.id);
    const text = JSON.stringify(x).toLowerCase();
    for (const w of BANNED) assert.ok(!text.includes(w), `${x.id}: «${w}»`);
  }
  for (const x of campaignItems) assert.ok(x.id.startsWith('advg-'), x.id);
});

test('имена вещей кампании не совпадают с другими вещами правил (поиск по названию находит одну вещь)', () => {
  const seen = new Map();
  for (const x of rules.items.values()) {
    assert.ok(!seen.has(x.n) || (x.book !== 'adv-g' && seen.get(x.n) !== 'adv-g'), `имя «${x.n}» дважды`);
    seen.set(x.n, x.book);
  }
});

test('поиск: без названия вещей кампании нет ни в списке, ни в фильтрах; только по полному названию', () => {
  const idx = findIndex(rules.items);
  assert.ok(!findItems(idx, {}).some((x) => x.r.book === 'adv-g'));
  assert.ok(!findItems(idx, { cat: 'art' }).some((x) => x.r.book === 'adv-g'));
  assert.deepEqual(findItems(idx, { book: 'adv-g' }), []);
  const hit = (/** @type {string} */ q) => findItems(idx, { q }).map((x) => x.r.id);
  assert.ok(hit('Золотое ожерелье с рубиновой подвеской').includes('advg-ruby-necklace'));
  assert.ok(hit('свиток заклинания: огненный шар').includes('advg-scroll-fireball'));
  assert.ok(hit('Книга заклинаний в чёрной бархатной обложке').includes('advg-black-velvet-spellbook'));
  assert.ok(hit('Волчок с четырьмя вырезанными лицами: весёлым, грустным, гневным и мёртвым').includes('advg-trinket-4'));
  // часть названия ничего не открывает
  assert.ok(!hit('рубиновой подвеской').includes('advg-ruby-necklace'));
  assert.ok(!hit('золотое ожерелье с рубиновой').includes('advg-ruby-necklace'));
  assert.ok(!hit('волчок').includes('advg-trinket-4'));
});

test('клады: камни, украшения и предметы искусства продаются за полную цену, цена из книги', () => {
  const g = rules.items.get('advg-ruby-necklace');
  assert.equal(g.cost, '750 gp');
  assert.equal(g.sell, 'full');
  assert.equal(rules.items.get('advg-gem-500').cat, 'gem');
  assert.equal(rules.items.get('advg-battle-tapestry').lb, 10);
  assert.equal(rules.items.get('advg-iron-ingots').lb, 2500);
  const h = run(hero(), { t: 'item.add', id: 'advg-jeweled-crown' });
  const r = run(h.hero, { t: 'item.sell', uid: h.hero.bag.items[0].uid });
  assert.equal(r.hero.bag.money.gp, 2500);
});

test('свитки-находки: заклинание уже записано, круг свитка = круг заклинания, читается без записи', () => {
  const scrolls = campaignItems.filter((x) => x.cat === 'scroll');
  assert.equal(scrolls.length, 16);
  for (const s of scrolls) {
    const sp = rules.spells.get(s.sp);
    assert.ok(sp, s.sp);
    assert.equal(s.acts[0].scroll, sp.lvl, s.id);
    assert.equal(rules.items.get(s.id).acts[0].id, `${s.id}-use`);
  }
  const a = run(hero(), { t: 'item.add', id: 'advg-scroll-fireball' });
  assert.equal(a.hero.bag.items[0].sp, 'fireball');
  const r = run(a.hero, { t: 'use', act: 'advg-scroll-fireball-use' });
  assert.equal(r.out.scroll.did, 'cast');
  assert.equal(r.hero.bag.items.length, 0, 'свиток сгорел');
});

test('книги заклинаний: в списке только заклинания правил с 1 круга (заговоры в книгу не пишут)', () => {
  const books = campaignItems.filter((x) => x.holds);
  assert.equal(books.length, 7);
  for (const b of books) {
    assert.equal(new Set(b.holds).size, b.holds.length, `${b.id}: повтор`);
    for (const id of b.holds) {
      const sp = rules.spells.get(id);
      assert.ok(sp, `${b.id}: ${id}`);
      assert.ok(sp.lvl >= 1, `${b.id}: ${id} — заговор`);
    }
  }
});

test('безделушки книги: 50 строк таблицы к100, особое оружие бьёт как обычное', () => {
  assert.equal(campaignItems.filter((x) => x.cat === 'trinket').length, 50);
  const xb = rules.items.get('advg-pearl-hand-crossbow');
  assert.deepEqual(xb.weapon, rules.items.get('hand-crossbow').weapon);
  assert.equal(xb.cost, '250 gp');
});
