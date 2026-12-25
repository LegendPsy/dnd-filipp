// Последняя сверка правил 2014, шаг 9, второй заход: в трёх разделах приёмка нашла по две ошибки, и по плану они
// прочитаны заново целиком (подклассы, вещи из дополнительных книг, заклинания). Здесь проверка на каждую находку.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { rules, D, hero, run, act, refuse, use, FIGHT } from './final-kit.js';

/** @typedef {any} Any */

const on = (/** @type {Any} */ h, /** @type {string} */ id) => (h.state.act || []).find((/** @type {Any} */ a) => a.id === id);
/** Свой ход, потом конец хода: дальше чужие ходы. */
const OTHERS = [...FIGHT, { t: 'turn.end' }];

test('«раз в ход» — в любой ход: после своего хода удар реакцией снова может ранить, поразить, покарать', () => {
  /** @type {[Any, string][]} */
  const list = [
    [hero('monk', 6, 'way-of-mercy'), 'hand-of-harm'],
    [hero('warlock', 5, 'fiend', { picks: { 'pact-boon': ['pact-of-the-blade'], invocations: ['eldritch-smite'] } }), 'eldritch-smite'],
  ];
  for (const [h, id] of list) {
    const a = /** @type {Any} */ (rules.acts.get(id))?.a;
    assert.deepEqual(a.use, { n: 1, on: 'each-turn' }, id);
    assert.ok(h);
  }
  const mercy = run(list[0][0], [...FIGHT, use('hand-of-harm')]);
  refuse(mercy, use('hand-of-harm'));
  assert.ok(run(mercy, [{ t: 'turn.end' }, use('hand-of-harm')]), 'в чужой ход снова можно');
  for (const id of ['heretic', 'sword-of-wounding']) {
    const it = rules.items.get(id);
    assert.ok((it.acts || []).some((/** @type {Any} */ a) => a.use?.on === 'each-turn'), id);
  }
});

test('Всплеск мощи: один на ход, сколько бы всплесков ни накопилось; кончились — отказ не обещает «вернётся»', () => {
  let h = run(hero('wizard', 6, 'war-magic', { score: { int: 18 } }), [{ t: 'rest.long' }, ...FIGHT]);
  h.state.res = { ...h.state.res, 'power-surge': -2 };
  assert.equal(D(h).res['power-surge'].left, 2);
  h = run(h, [use('power-surge')]);
  assert.match(refuse(h, use('power-surge')).n, /ход/);
  h = run(h, [{ t: 'turn.end' }]);
  assert.ok(run(h, [use('power-surge')]));
  h.state.res['power-surge'] = 0;
  assert.doesNotMatch(refuse(h, use('power-surge')).n, /Вернётся/);
});

test('Чтение мыслей: Внушение после него — один раз, чтение на этом кончается', () => {
  const h = run(hero('cleric', 6, 'knowledge-domain'), [...FIGHT, use('read-thoughts', { foe: 'new', saves: { f1: 'fail' } })]);
  const s = D(h).spells.find((/** @type {Any} */ x) => x.id === 'suggestion' && x.how === 'innate');
  assert.ok(s, 'пока идёт чтение, Внушение на листе без ячейки');
  const next = run(h, [{ t: 'turn.end' }, { t: 'turn.start' }, { t: 'cast', spell: 'suggestion', via: 'free' }]);
  assert.ok(!on(next, 'read-thoughts'));
  assert.ok(!D(next).spells.some((/** @type {Any} */ x) => x.id === 'suggestion' && x.how === 'innate'));
});

test('свет Лунного усиления гасят бонусным действием', () => {
  const h = run(hero('sorcerer', 14, 'lunar-sorcery'), [{ t: 'mode.set', mode: 'lunar-phase', opt: 'full' }, ...FIGHT, use('lunar-empowerment-light')]);
  const off = run(h, [{ t: 'turn.end' }, { t: 'turn.start' }, { t: 'act.leave', id: 'lunar-empowerment-light' }]);
  assert.ok(on(h, 'lunar-empowerment-light') && !on(off, 'lunar-empowerment-light'));
  assert.ok(off.state.turn.used.bonus);
});

test('Метка засады — весь первый раунд, и в чужой ход; во втором раунде уже нет', () => {
  const h = hero('rogue', 13, 'scout');
  const go = use('ambush-master', { foe: 'new' });
  assert.ok(on(run(h, [{ t: 'fight.start' }, go]), 'ambush-master'), 'до своего первого хода, реакцией');
  assert.ok(on(run(h, [...OTHERS, go]), 'ambush-master'), 'после своего первого хода');
  assert.match(refuse(run(h, [...OTHERS, { t: 'turn.start' }]), go).n, /в первом раунде боя/);
});

test('Чарующий поворот: очарование или испуг на выбор, у цели', () => {
  const h = run(hero('ranger', 7, 'fey-wanderer'), FIGHT);
  assert.deepEqual(refuse(h, use('beguiling-twist')).need.from, ['charmed', 'frightened']);
  for (const way of ['charmed', 'frightened']) assert.ok(run(h, [use('beguiling-twist', { way })]), way);
});

test('умение с вариантом на себя или на другого: сначала спрашивает, на кого; другому вариант не нужен', () => {
  const h = run(hero('wizard', 2, 'graviturgy-magic'), FIGHT);
  const id = 'adjust-density';
  const n = refuse(h, use(id));
  assert.equal(n.need.field, 'self');
  assert.equal(refuse(h, use(id, { self: true })).need.field, 'way');
  assert.ok(!on(run(h, [use(id, { self: false })]), id)?.opts?.way);
});

/** Все строки папки с описаниями и данными: [файл, номер, строка]. @param {string[]} dirs @returns {[string, number, string][]} */
function lines(dirs) {
  /** @type {[string, number, string][]} */
  const out = [];
  const root = path.join(import.meta.dirname, '../..');
  const walk = (/** @type {string} */ d) => {
    for (const e of fs.readdirSync(path.join(root, d), { withFileTypes: true })) {
      const p = `${d}/${e.name}`;
      if (e.isDirectory()) walk(p);
      else if (p.endsWith('.js')) fs.readFileSync(path.join(root, p), 'utf8').split('\n').forEach((l, i) => { if (!/^\s*(\/\/|\/?\*)/.test(l)) out.push([p, i + 1, l]); });
    }
  };
  dirs.forEach(walk);
  return out;
}
/** @param {[string, number, string][]} all @param {RegExp} re */
const found = (all, re) => all.filter(([, , l]) => re.test(l)).map(([f, i, l]) => `${f}:${i} ${l.match(re)?.[0]}`);

test('слова, понятные игроку: «показатель опасности» вместо «ПО», «исчадие» вместо «изверг»', () => {
  const all = lines(['texts/ru', 'rules/2014']);
  assert.deepEqual(found(all, /(?<![А-Яа-яЁё])ПО(?![А-Яа-яЁё-])/), []);
  assert.deepEqual(found(all, /(?<![а-яё])[Ии]зверг(?:а|и|ов|ам|ами|ах|у|ом|е)?(?![а-яё])/), []);
});

test('полное укрытие в книге — «полное укрытие» в описании: видеть и чувствовать мешает только оно', () => {
  assert.deepEqual(found(lines(['texts/ru', 'rules/2014']), /(?:не (?:скрыт\S+ )?за|не прячется за|без) укрыти/), []);
});

test('имена заклинаний в описаниях рас — в кавычках', () => {
  const names = [...new Set([...rules.spells.values()].map((s) => s.n))].filter((n) => n !== 'Тёмное зрение')
    .map((n) => (n[0].toLowerCase() + n.slice(1)).replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).sort((a, b) => b.length - a.length);
  const re = new RegExp(`(?:заговор|заклинани[ея]|накладываете|наложить|применить) (?:${names.join('|')})(?![а-яё])`);
  assert.deepEqual(found(lines(['texts/ru/races', 'texts/ru/features']), re).filter((x) => !/накладывающее/.test(x)), []);
});
