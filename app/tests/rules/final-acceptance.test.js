// Последняя сверка правил 2014, шаг 9: слепая приёмка 120 случайных записей. Каждая найденная ошибка — семья,
// здесь проверка на всю семью: ответы заклинанию из вещи, сроки «до конца следующего хода», оплата другим запасом,
// «особое» время в бою, обычные вещи без волшебства, условия книги в описаниях.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { apply } from '../../engine/core/apply.js';
import { sellPrice } from '../../engine/core/things.js';
import { spellTexts } from '../../texts/ru/spells/index.js';
import { rules, D, hero, run, FIGHT } from './final-kit.js';

/** @typedef {any} Any */

/** Ответ на вопрос ядра туда же, куда кладёт его экран (withField в fight.js). @param {Any} o @param {string} f @param {Any} v @returns {Any} */
const put = (o, f, v) => {
  const [a, ...rest] = f.split('.');
  return rest.length ? { ...o, [a]: put(o[a] || {}, rest.join('.'), v) } : { ...o, [a]: v };
};

/** Нажать кнопку и ответить на все вопросы первым вариантом. @param {Any} h @param {string} act @param {Any} [opts] */
function answer(h, act, opts = {}) {
  /** @type {string[]} */
  const asked = [];
  for (;;) {
    const r = apply(h, { t: 'use', act, ...(Object.keys(opts).length ? { opts } : {}) }, rules, { src: () => 19 });
    if (!r.no) return { r, asked };
    const need = r.no.need;
    if (!need?.field) return { no: r.no, asked };
    assert.ok(!asked.includes(need.field), `${act}: вопрос «${r.no.n}» задан снова после ответа`);
    asked.push(need.field);
    const v = need.from?.[0];
    opts = put(opts, need.field, (typeof v === 'object' && v ? v.id ?? v.uid : v) ?? 1);
  }
}

const NTH = ['', '1st', '2nd', '3rd'];

test('свиток: любое заклинание, которое что-то спрашивает (вид урона, вариант, кого призвать), после ответа накладывается', () => {
  let n = 0;
  for (const s of rules.spells.values()) {
    if (s.lvl < 1) continue;
    // Плут, вор 13 уровня и выше читает любые свитки
    const h = hero('rogue', 20, 'thief', { items: [[`spell-scroll-${NTH[s.lvl] ?? `${s.lvl}th`}-level`, 'main']] });
    h.bag.items[0].sp = s.id;
    h.state.hp.cur = 60;
    const act = D(h).acts.find((/** @type {Any} */ a) => a.item === 'w0').id;
    const { asked } = answer(h, act);
    if (asked.some((f) => !f.startsWith('spell.'))) n++;
  }
  assert.ok(n > 50, `заклинаний со своим вопросом ${n}`);
});

test('свиток «Призыв зверя» зовёт того, кого назвали', () => {
  const h = hero('rogue', 20, 'thief', { items: [['spell-scroll-2nd-level', 'main']] });
  h.bag.items[0].sp = 'summon-beast';
  const act = D(h).acts.find((/** @type {Any} */ a) => a.item === 'w0').id;
  const r = apply(h, { t: 'use', act, opts: { creature: 'bestial-spirit-land' } }, rules, { src: () => 19 });
  assert.equal(r.hero.state.sum[0].id, 'bestial-spirit-land');
});

/** Когда действует: сразу, после конца этого хода, в следующий свой ход, после него. @param {Any} h @param {string} act @param {string} [id] */
function span(h, act, id = act) {
  let r = answer(run(h, FIGHT), act).r?.hero;
  assert.ok(r, `${act} нажимается`);
  const on = () => (r.state.act || []).some((/** @type {Any} */ a) => a.id === id);
  const out = [on()];
  for (const t of ['turn.end', 'turn.start', 'turn.end']) {
    r = apply(r, { t }, rules, { src: () => 9 }).hero;
    out.push(on());
  }
  return out;
}

test('«до конца вашего следующего хода» держится весь следующий ход', () => {
  for (const [item, eq, act] of [
    ['robe-of-scintillating-colors', 'body', 'robe-of-scintillating-colors-p1'],
    ['sapphire-buckler', 'shield', 'sapphire-buckler-k1'],
    ['gloves-of-soul-catching', 'hands', 'gloves-of-soul-catching-v1'],
    ['ingot-of-the-skold-rune', 'body', 'ingot-of-the-skold-rune-v1'],
    ['potion-of-mind-control-beast', 'main', 'potion-of-mind-control-beast-use'],
  ]) {
    const h = hero('fighter', 9, null, { items: [[item, eq]] });
    h.bag.items[0].att = true;
    assert.deepEqual(span(h, act), [true, true, true, false], item);
  }
});

test('Эфирный шаг кончается в конце этого же хода', () => {
  assert.deepEqual(span(hero('ranger', 7, 'horizon-walker'), 'ethereal-step', 'etherealness'), [true, false, false, false]);
});

test('срок «до конца следующего хода», названный словами, не записан раундом: он кончился бы в начале хода', () => {
  /** @type {string[]} */
  const bad = [];
  for (const [id, { a }] of /** @type {Any} */ (rules.acts)) {
    if (!/до конца (вашего |своего |его |её )?следующего хода/.test(a.note || '')) continue;
    const list = [a.eff?.dur, ...(a.cond || []).map((/** @type {Any} */ c) => c.dur)];
    if (list.some((d) => typeof d === 'string' && /round$/.test(d))) bad.push(id);
  }
  assert.deepEqual(bad, []);
});

test('запас кончился, а заплатить можно иначе: ядро спрашивает, а не отказывает (Аспект вирма, Усиленное дыхание)', () => {
  let h = run(hero('monk', 17, 'way-of-the-ascendant-dragon'), FIGHT);
  h = apply(h, { t: 'use', act: 'aspect-of-the-wyrm-fear' }, rules, { src: () => 9 }).hero;
  for (const t of ['turn.end', 'turn.start']) h = apply(h, { t }, rules, { src: () => 9 }).hero;
  const no = /** @type {Any} */ (apply(h, { t: 'use', act: 'aspect-of-the-wyrm-resist' }, rules, { src: () => 9 })).no;
  assert.equal(no.need.field, 'alt');
  assert.match(no.n, /3 — «Очки ци»/);
  const ok = /** @type {Any} */ (answer(h, 'aspect-of-the-wyrm-resist').r);
  assert.equal(ok.hero.state.res.ki, 3);
  h.state.res['breath-of-the-dragon'] = 6;
  assert.deepEqual(answer(h, 'augment-breath').asked[0], 'alt');
});

test('«особое» время не занимает ход: в бою кнопка нажимается', () => {
  const h = hero('fighter', 9, null, { items: [['ring-of-water-elemental-command', 'worn']] });
  h.bag.items[0].att = true;
  const f = run(h, FIGHT);
  const r = apply(f, { t: 'use', act: 'ring-of-water-elemental-command-k1' }, rules, { src: () => 9 });
  assert.equal(r.no, undefined);
  assert.deepEqual(r.hero.state.turn.used, f.state.turn.used);
});

test('посеребрённое и адамантиновое — обычные вещи: не волшебные, цена — отделка и основа', () => {
  for (const id of ['silvered-weapon', 'silvered-ammunition', 'adamantine-weapon', 'adamantine-ammunition', 'barding']) assert.equal(rules.items.get(id).magic, undefined, id);
  const h = hero('fighter', 5, null, { items: [['silvered-weapon', 'main']] });
  h.bag.items[0].base = 'longsword';
  assert.equal(D(h).attacks[0].magic, false);
  // меч 15 зм и серебро 100 зм, пополам
  assert.deepEqual(sellPrice(rules, h.bag.items[0]), { cp: 5750, why: 'half' });
  assert.equal(sellPrice(rules, { id: 'barding', base: 'plate-armor' }).cp, undefined, 'конский доспех вчетверо дороже: цену называет мастер');
});

test('настроились — вещь работает, надевать её не нужно (шар, каменная таблица, машина)', () => {
  const list = [...rules.items.values()].filter((/** @type {Any} */ x) => x.when === 'attuned');
  assert.ok(list.length >= 9);
  for (const x of list) {
    const h = hero('wizard', 9, null, { items: [[x.id]] });
    h.bag.items[0].att = true;
    delete h.bag.items[0].eq;
    if (x.acts?.length) assert.ok(D(h).acts.some((/** @type {Any} */ a) => a.item === 'w0'), x.id);
  }
});

test('колода иллюзий: карту тянет кнопка, в таблице все 34', () => {
  const a = rules.items.get('deck-of-illusions').acts[0];
  assert.equal(a.roll, '1d34');
  let at = 1;
  for (const [from, to] of a.table) {
    assert.equal(from, at);
    at = to + 1;
  }
  assert.equal(at, 35);
});

test('заклинание по видимой цели: описание говорит, что её нужно видеть', () => {
  // выборка приёмки и её семья: книга говорит «that you can see», описание молчало
  for (const id of ['dust-devil', 'fortunes-favor', 'conjure-minor-elementals', 'guardian-of-faith', 'conjure-woodland-beings', 'gravity-sinkhole', 'harm', 'feeblemind', 'maze']) {
    assert.match(spellTexts[id].f, /котор(ое|ую|ые|ый) (вы )?видите/, id);
  }
  assert.match(spellTexts['warding-wind'].f, /внутрь не проникают/);
});

test('к игроку везде на «вы»: в описаниях вещей и заклинаний нет «потрать», «брось», «бьёшь»', () => {
  const L = '[а-яёА-ЯЁ]';
  const re = new RegExp(`(?<!${L})(?:потрать|сотвори|выпусти|произнеси|подожги|бросай|совершай|добавляешь|создаёшь|бьёшь|получаешь|можешь|владеешь|заканчиваешь|тратишь|накладываешь)(?!${L})`, 'i');
  /** @type {string[]} */
  const bad = [];
  /** @param {string} dir */
  const go = (dir) => {
    for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
      const p = path.join(dir, e.name);
      if (e.isDirectory()) go(p);
      else if (p.endsWith('.js')) {
        fs.readFileSync(p, 'utf8').split('\n').forEach((line, i) => {
          if (/^\s*(\/\/|\/?\*)/.test(line)) return;
          const m = re.exec(line);
          if (m) bad.push(`${p}:${i + 1} «${m[0]}»`);
        });
      }
    }
  };
  const root = path.join(import.meta.dirname, '../..');
  for (const d of ['texts', 'rules']) go(path.join(root, d));
  assert.deepEqual(bad, []);
});
