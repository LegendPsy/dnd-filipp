// @ts-check
// «Правила стола»: сборщик набора (rules/table.js). Без исключений набор тот же, что был; с ними — каждая вещь одной версии,
// а что стол не берёт, помечено. Игра по такому набору: tests/core/table.test.js.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { rules2014 } from '../../rules/2014/index.js';
import { needs24, R24, TIED } from '../../rules/2024/index.js';
import { KINDS, makeTables, tableKey, tableRules } from '../../rules/table.js';
import { checkRules } from '../../engine/format/check.js';
import { BOOKS } from '../../engine/format/dict.js';
import { TABLE_WORDS } from '../../texts/ru/table.js';
import { tableWords } from '../../tools/ledger-2024.js';
import { mayTake, offered, onList, wasOnList } from '../../engine/format/allow.js';

const T = makeTables();
/** Герой, от которого набору нужен только стол. @param {Record<string, string>} [mix] @param {any} [opt] @returns {any} */
const at = (mix, opt) => ({ edition: '2014', house: { ...(mix ? { mix } : {}), ...(opt ? { opt } : {}) } });
/** Все ключи записей 2024 года, о которых стол решает (small идут за основой). */
const YEARS = Object.entries(R24).flatMap(([kind, m]) => Object.entries(m).filter(([, x]) => !(kind === 'rule' && /** @type {any} */ (x).small)).map(([id]) => `${kind}:${id}`));
/** Новое: записи целиком, в 2014 их не было. */
const FRESH = Object.entries(R24).flatMap(([kind, m]) => (kind === 'rule' ? [] : Object.entries(m).filter(([, r]) => typeof r === 'object').map(([id]) => `${kind}:${id}`)));
/** Набор без нового: то, что стол получает из 2014. @param {any} b */
// призываемые существа 2024 года в наборе есть всегда, без метки: выбрать их нельзя, зовёт только своё заклинание
const old = (b) => JSON.stringify(Object.fromEntries(Object.entries(b).map(([k, l]) => [k, Array.isArray(l) ? l.filter((x) => (k === 'creatures' ? !x.year : x.off !== 'new' || x.year !== '2024')) : l])));

test('без исключений набор побайтно тот же, что rules2014(), а новое из 2024 года в нём только с меткой «не берём»', () => {
  const was = JSON.stringify(rules2014());
  for (const h of [undefined, {}, at(), at({}), at(undefined, { tce: false }), at(undefined, { tce: true, swaps: true })]) {
    const b = tableRules(h);
    assert.equal(old(b), was);
    const late = Object.entries(KINDS).flatMap(([kind, list]) => b[list].filter((/** @type {any} */ r) => r.year).map((/** @type {any} */ r) => `${kind}:${r.id}`));
    assert.deepEqual(late.sort(), [...FRESH].sort());
  }
});

test('стол узнаётся по решениям, а не по порядку, в котором их принимали', () => {
  assert.equal(tableKey(at({ 'feat:lucky': '2024', 'book:tce': 'no' })), tableKey(at({ 'book:tce': 'no', 'feat:lucky': '2024' })));
  assert.notEqual(tableKey(at({ 'feat:lucky': '2024' })), tableKey(at()));
  assert.equal(T.of(at({ 'feat:lucky': '2024', 'book:tce': 'no' })), T.of(at({ 'book:tce': 'no', 'feat:lucky': '2024' })), 'один стол — один набор');
  assert.equal(T.of(at()), T.of({}));
});

test('каждая запись 2024 года по отдельности и все вместе проходят проверку формата', () => {
  // По одной их сотни, и каждая проверка собирает весь набор. Поэтому делим записи пополам столько раз, сколько в их номере двоичных
  // цифр: у любых двух записей номера где-то разные, и каждая хоть раз стоит без другой. Записи, которой нужна соседка, негде спрятаться.
  // Связанные (TIED) ходят вместе: «Мастер оружия» осваивает то, что приносит правило мастерства.
  const groups = [...new Set(YEARS.map((k) => TIED.find((p) => p.includes(k)) || k))].map((x) => [x].flat());
  for (let bit = 1; bit < groups.length; bit *= 2) for (const on of [0, bit]) {
    const list = groups.filter((_, i) => (i & bit) === on).flat();
    assert.deepEqual(checkRules(tableRules(at(Object.fromEntries(list.map((k) => [k, '2024']))))), [], `половина ${bit}/${on ? 'с' : 'без'}`);
  }
  assert.deepEqual(checkRules(tableRules(at(Object.fromEntries(YEARS.map((k) => [k, '2024']))))), []);
  assert.deepEqual(checkRules(tableRules({ edition: '2024' })), []);
});

test('запись 2024 года: есть чему отличаться, год и свои слова на месте', () => {
  const base = T.of({}), next = T.of({ edition: '2024' });
  for (const [kind, list] of Object.entries(KINDS)) for (const id of Object.keys(/** @type {any} */ (R24)[kind] || {})) {
    const a = /** @type {any} */ (base)[list].get(id), b = /** @type {any} */ (next)[list].get(id);
    assert.equal(b.year, '2024');
    assert.equal(b.id, id);
    if (FRESH.includes(`${kind}:${id}`)) {
      assert.ok(a.off === 'new' && !b.off && b.n && b.en && b.book && b.page, `${kind}:${id}: новая запись — целиком, в основе 2014 не предлагается`);
      assert.ok(b.text?.s && b.text?.f, `${kind}:${id} без слов`);
      continue;
    }
    assert.ok(a && !a.year, `${kind}:${id} — правка записи, которой нет`);
    assert.notDeepEqual({ ...b, year: undefined, page: undefined, text: undefined }, { ...a, year: undefined, page: undefined, text: undefined }, `${kind}:${id} ничем не отличается`);
    assert.ok(b.text?.s && b.text?.f, `${kind}:${id}: слова 2014 года про эту запись уже неправда, нужны свои`);
  }
  for (const [id, x] of Object.entries(R24.rule)) assert.ok(x.text || Object.keys(x.cond || {}).every((c) => next.conditions.get(c)?.text), `rule:${id} без слов`);
});

test('основа 2024 с вещью 2014 года — та же вещь, что в основе 2014', () => {
  const r = T.of({ edition: '2024', house: { mix: { 'feat:lucky': '2014' } } });
  assert.deepEqual(r.feats.get('lucky'), T.of({}).feats.get('lucky'));
  assert.equal(r.feats.get('lightly-armored').year, '2024');
  // требование «4 уровень» есть только там, где каждый начинает с черты происхождения
  assert.equal(r.feats.get('lightly-armored').pre.lvl, 4);
  assert.equal(r.feats.get('moderately-armored').pre.lvl, 4);
  assert.equal(T.of(at({ 'feat:lightly-armored': '2024' })).feats.get('lightly-armored').pre, undefined);
});

test('связка: вещи, которые 2024 год поменял вместе, меняют год вместе', () => {
  for (const pair of TIED) for (const k of pair) {
    const h = T.set(at(), { k, v: '2024' });
    for (const x of pair) assert.equal(h.mix[x], '2024', `${k} тянет ${x}`);
    assert.equal(T.set(at(h.mix), { k, v: '2014' }), undefined, 'и возвращаются вместе');
  }
});

test('«Котёл Таши» частями: частное сильнее общего, последнее слово о книге снимает прежние частности', () => {
  const now = (/** @type {any} */ h, /** @type {string} */ k) => T.now(h, k);
  const fresh = at();
  // пока стол молчит, необязательное из Таши не действует, остальное из неё доступно, как и было
  assert.equal(now(fresh, 'book:tce'), 'part');
  assert.equal(now(fresh, 'cf:monk:focused-aim'), 'no');
  assert.equal(now(fresh, 'feat:crusher'), 'yes');
  // не берём книгу, но одно заклинание из неё берём
  let h = at(T.set(fresh, { k: 'book:tce', v: 'no' }).mix);
  assert.equal(now(h, 'book:tce'), 'no');
  h = at(T.set(h, { k: 'spell:mind-sliver', v: 'yes' }).mix);
  assert.deepEqual([now(h, 'spell:mind-sliver'), now(h, 'spell:booming-blade'), now(h, 'feat:crusher'), now(h, 'book:tce')], ['yes', 'no', 'no', 'part']);
  const r = T.of(h);
  const given = new Set(offered(r.spells).map((/** @type {any} */ s) => s.id));
  assert.deepEqual([given.has('mind-sliver'), given.has('booming-blade'), given.has('fire-bolt')], [true, false, true]);
  assert.equal(mayTake(h, r, r.subclasses.get('aberrant-mind')), false, 'подкласс из Таши не предлагается');
  // раздел книги
  h = at(T.set(h, { k: 'book:tce/spell', v: 'yes' }).mix);
  assert.deepEqual([now(h, 'spell:booming-blade'), now(h, 'feat:crusher'), h.house.mix['spell:mind-sliver']], ['yes', 'no', undefined]);
  // слово обо всей книге сказано позже: частности сняты
  h = at(T.set(h, { k: 'book:tce', v: 'yes' }).mix);
  assert.deepEqual(h.house.mix, { 'book:tce': 'yes' });
  assert.equal(now(h, 'book:tce'), 'yes');
  // годы вещей решением о книге не меняются
  assert.equal(T.set(at({ 'feat:lucky': '2024' }), { k: 'book:phb', v: 'no' }).mix['feat:lucky'], '2024');
});

test('решение, которое и так действует, исключением не становится; «как в основе» снимает всё', () => {
  assert.equal(T.set(at(), { k: 'feat:lucky', v: '2014' }), undefined);
  assert.equal(T.set(at(), { k: 'feat:crusher', v: 'yes' }), undefined);
  assert.equal(T.set(at({ 'feat:lucky': '2024', 'rule:exhaustion': '2024' }), { k: 'feat:lucky' }).mix['feat:lucky'], undefined);
  assert.equal(T.set(at({ 'feat:lucky': '2024', 'book:tce': 'no' }), { k: '*' }), undefined);
  assert.equal(T.set(at({ 'book:tce': 'yes' }, { swaps: true }), { k: '*' }), undefined, 'вместе с Ташей уходят и её замены');
  assert.deepEqual(T.set(at(undefined, { tce: true, feats: true }), { k: '*' }), { opt: { feats: true } });
});

test('прежнее согласие «Дополнительные умения классов» действует, как было, и переезжает при первом решении о книге', () => {
  const old = at(undefined, { tce: true });
  assert.equal(T.now(old, 'cf:monk:focused-aim'), 'yes');
  assert.equal(T.of(old), T.of({}), 'пока о книге не решали, набор прежний');
  const h = T.set(old, { k: 'book:tce/spell', v: 'no' });
  // замены при росте (swaps) входили в то же согласие: о них никто не просил, они остаются (СМ-4)
  assert.deepEqual(h, { opt: { swaps: true }, mix: { 'book:tce/cf': 'yes', 'book:tce/opt': 'yes', 'book:tce/spell': 'no' } });
  assert.equal(T.now({ house: h }, 'cf:monk:focused-aim'), 'yes');
  assert.deepEqual(T.set(old, { k: 'book:tce/cf', v: 'no' }), { mix: { 'book:tce/opt': 'yes', 'book:tce/cf': 'no' } }, 'не берём умения — не берём и замены');
  assert.deepEqual(T.set(at({ 'book:tce': 'yes', 'book:tce/cf': 'no' }), { k: 'book:tce/cf' }), { opt: { swaps: true }, mix: { 'book:tce': 'yes' } }, 'раздел снова как вся книга, и замены с ним');
});

test('вещь, пришедшая вместе с хозяином из той же книги, уходит только с ним: вливания, руны, разновидность расы (СМ-6)', () => {
  const off = (/** @type {any} */ h, /** @type {string} */ grp) => { const all = [...T.of(h).options.values()].filter((o) => o.grp === grp); return [all.filter((o) => o.off).length, all.length]; };
  const h = at({ 'book:tce/opt': 'no' });
  for (const grp of ['artificer-infusion', 'rune']) assert.equal(off(h, grp)[0], 0, grp);
  assert.ok(off(h, 'maneuver')[0] > 0, 'приёмы, которые Таша добавила воину из другой книги, не берём');
  assert.equal(off(at({ 'book:xge': 'no' }), 'arcane-shot')[0], 0);
  assert.ok(off(at({ 'book:xge': 'no' }), 'invocation')[0] > 0);
  // в счёт книги они не идут, но решить о каждой по отдельности можно
  assert.equal(T.list().books.tce.opt, [...T.of({}).options.values()].filter((o) => o.book === 'tce' && o.opt).length);
  const one = at({ 'opt:enhanced-weapon': 'no' });
  assert.deepEqual([T.can('opt:enhanced-weapon', 'no'), T.now(one, 'opt:enhanced-weapon'), T.now(one, 'book:tce/opt')], [true, 'no', T.now(at(), 'book:tce/opt')]);
  // раса взята, а книга нет: её разновидности с ней; разновидность из чужой книги подчиняется своей
  const r = T.of(at({ 'book:phb': 'no', 'book:mtf': 'no', 'race:elf': 'yes' })).races.get('elf');
  assert.deepEqual([r.off, r.subs.find((/** @type {any} */ s) => s.id === 'high').off, r.subs.find((/** @type {any} */ s) => s.book === 'mtf').off], [undefined, undefined, 'new']);
});

test('расширенный список заклинаний класса: берём, не берём, взятое раньше остаётся верным', () => {
  const s0 = [...T.of({}).spells.values()].find((s) => s.listsOpt?.includes('sorcerer'));
  const see = (/** @type {any} */ h) => { const r = T.of(h), s = r.spells.get(s0.id); return [onList(h, s, ['sorcerer']), wasOnList(h, r, s, ['sorcerer'])]; };
  assert.deepEqual(see(at()), [false, true]);
  assert.deepEqual(see(at({ 'book:tce/cf': 'yes' })), [true, true]);
  assert.deepEqual(see(at({ 'cf:sorcerer:sorcerer-extra-spells': 'yes' })), [true, true]);
  assert.deepEqual(see(at({ 'book:tce/cf': 'yes', 'cf:sorcerer:sorcerer-extra-spells': 'no' })), [false, true]);
});

test('о чём решать нельзя: нет такой вещи, нет второй версии, не то слово', () => {
  for (const [k, v] of [['feat:lucky', '2024'], ['feat:lucky', 'no'], ['rule:exhaustion', '2024'], ['book:tce', 'no'], ['book:tce/spell', 'yes'], ['cf:monk:focused-aim', 'yes'], ['race:elf/drow', 'no']]) assert.equal(T.can(k, v), true, `${k} ${v}`);
  for (const [k, v] of [['feat:nope', 'no'], ['feat:crusher', '2024'], ['rule:exhaustion', 'no'], ['rule:nope', '2024'], ['book:nope', 'no'], ['book:tce/nope', 'no'], ['feat:lucky', 'maybe'], ['feat', 'no'], ['', 'no']]) assert.equal(T.can(k, v), false, `${k} ${v}`);
});

test('решения одного стола не задевают другой: общие записи не портятся', () => {
  const was = JSON.stringify(tableRules());
  T.of(at(Object.fromEntries(YEARS.map((k) => [k, '2024']))));
  T.of(at({ 'book:tce': 'no', 'book:xge': 'no' }));
  assert.equal(JSON.stringify(tableRules()), was);
  assert.equal(T.of({}).feats.get('lucky').year, undefined);
});

test('справочник знает, что бывает разного года и какие есть книги', () => {
  const l = T.list();
  assert.deepEqual([...l.years, ...l.fresh].sort(), [...YEARS].sort());
  assert.deepEqual([...l.fresh].sort(), [...FRESH].sort());
  assert.ok(l.books.tce.cf > 30 && l.books.tce.spell > 15, JSON.stringify(l.books.tce));
  assert.equal(l.books.undefined, undefined);
  // каждая книга, где одно новое, стоит в списке книг 2024 года: иначе экран положит её к приключениям
  const late = Object.keys(l.books).filter((b) => T.now(at(), `book:${b}`) === 'no');
  assert.deepEqual([...l.next.books].sort(), late.sort());
  assert.ok(late.every((b) => BOOKS[b]), 'у книги есть имя');
});

test('экрану: вещи с именами, годы, решения; слова «чем отличается» те же, что в ведомости', () => {
  assert.deepEqual(T.years('feat:lucky'), ['2014', '2024']);
  assert.deepEqual(T.years('feat:alert-xxx'), []);
  assert.equal(T.item('sub:wild-magic')?.n, 'Дикая магия');
  assert.deepEqual(T.refs('rule:longRest'), ['rule:long', 'rule:hd']);
  const tce = T.items({ book: 'tce' });
  assert.equal(tce.length, Object.values(T.list().books.tce).reduce((a, b) => a + b, 0), 'список и счёт книги сходятся');
  assert.ok(tce.every((i) => i.n && T.can(i.k, 'no')), 'о каждой вещи из списка можно решить');
  assert.deepEqual(Object.keys(TABLE_WORDS), T.list().years);
  const file = readFileSync(fileURLToPath(new URL('../../texts/ru/table.js', import.meta.url)), 'utf8');
  assert.equal(file, tableWords(T.list().years), 'соберите заново: node tools/ledger-2024.js words');
});

test('вдохновение-переброс, включённое по-старому домашним правилом, — решение о вдохновении: видно и снимается', () => {
  const h = { edition: '2014', house: { rules: { insp_any: true, feet: true } } };
  assert.equal(T.now(h, 'rule:insp'), '2024');
  assert.deepEqual(T.said(h), { 'rule:insp': '2024' });
  assert.deepEqual(T.set(h, { k: 'rule:insp', v: '2014' }), { rules: { feet: true } });
  assert.deepEqual(T.set(h, { k: '*' }), { rules: { feet: true } });
});

test('год и книги знает только rules/: в engine/ нет ни года, ни книги в условии', () => {
  const root = fileURLToPath(new URL('../../engine', import.meta.url));
  /** @type {string[]} */
  const bad = [];
  const walk = (/** @type {string} */ d) => {
    for (const e of readdirSync(d, { withFileTypes: true })) {
      const p = join(d, e.name);
      if (e.isDirectory()) { walk(p); continue; }
      if (!e.name.endsWith('.js') || /engine.shell.(version|loadmap)\.js$/.test(p)) continue;
      const code = readFileSync(p, 'utf8').replace(/\/\*[\s\S]*?\*\//g, '').replace(/(^|[^:'"`\\])\/\/.*$/gm, '$1');
      if (/2024/.test(code)) bad.push(p.slice(root.length + 1));
    }
  };
  walk(root);
  assert.deepEqual(bad, []);
});

test('новое из 2024 года: в основе 2014 его нет, пока не взяли его само или его книгу; передумали — взятое остаётся у героя', () => {
  const k = 'feat:martial-weapon-training', see = (/** @type {any} */ h) => { const x = T.of(h).feats.get('martial-weapon-training'); return [T.now(h, k), mayTake(h, T.of(h), x), !!x]; };
  assert.deepEqual([T.years(k), T.list().fresh.includes(k), T.list().years.includes(k)], [[], true, false]);
  assert.deepEqual(see(at()), ['no', false, true], 'запись на месте, но не предлагается');
  assert.deepEqual(see({ edition: '2024' }), ['yes', true, true]);
  for (const v of ['yes', '2024']) {
    assert.equal(T.can(k, v), true, v);
    const h = at(T.set(at(), { k, v }).mix);
    assert.deepEqual([h.house.mix, ...see(h)], [{ [k]: 'yes' }, 'yes', true, true]);
    assert.equal(T.set(h, { k, v: 'no' }), undefined, 'передумали: так и было в основе');
    assert.equal(T.set(h, { k }), undefined);
  }
  assert.deepEqual(see(at({ [k]: '2024' })), ['yes', true, true], 'и записанное годом читается так же');
  assert.equal(T.can(k, '2014'), false);
  // новое из главной книги — отдельная книга для решений: сама «Книга игрока» 2014 тут ни при чём
  assert.equal(T.item(k)?.book, 'phb24');
  const b = at(T.set(at(), { k: 'book:phb24', v: 'yes' }).mix);
  assert.deepEqual([b.house.mix, ...see(b)], [{ 'book:phb24': 'yes' }, 'yes', true, true]);
  assert.deepEqual(see(at({ 'book:phb': 'yes' })), ['no', false, true]);
  assert.equal(T.now(at(), 'book:phb24'), 'no');
  assert.deepEqual(T.set(b, { k, v: 'no' }).mix, { 'book:phb24': 'yes', [k]: 'no' });
  assert.equal(T.set(b, { k: 'book:phb24', v: 'no' }), undefined);
  // в основе 2024 всё наоборот: есть само, убрать — исключение
  const late = { edition: '2024' };
  assert.equal(T.set(late, { k, v: 'yes' }), undefined);
  assert.deepEqual(T.set(late, { k, v: 'no' }), { mix: { [k]: 'no' } });
});

test('черту, которую в 2024 году даёт предыстория, стол 2014 года берёт обычным местом черты, и карточка это говорит', () => {
  const say = (/** @type {any} */ h, /** @type {string} */ id) => T.of(h).feats.get(id).text?.f || '';
  const mix = { 'feat:lucky': '2024', 'feat:tough': '2024', 'book:efa': 'yes', 'book:phb24': 'yes' };
  for (const id of ['lucky', 'crafter', 'dragonmark-shadow']) {
    assert.match(say(at(mix), id), /черту берут на обычном месте/, id);
    assert.doesNotMatch(say({ edition: '2024', house: { mix: { 'book:efa': 'yes' } } }, id), /черту берут на обычном месте/, id);
  }
  assert.doesNotMatch(say(at(mix), 'martial-weapon-training'), /на обычном месте/, 'общая черта и так на своём месте');
});

test('чужой облик: что новым умениям 2024 года нужно от тела, знает каждый стол не 2014 года, и всё названное есть', () => {
  const r = T.of({ edition: '2024' });
  for (const [k, l] of Object.entries(needs24)) for (const id of l) {
    assert.ok(r.acts.has(id), id);
    assert.ok(r.forms.needs[k].includes(id), id);
  }
});
