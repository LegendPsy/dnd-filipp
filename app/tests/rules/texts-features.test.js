// Свои тексты умений чародея, метамагии, происхождений и таблицы волн (тред D3): есть у каждой записи,
// разметка целая, цифры в тексте (кости, цены в единицах чародейства, виды стихий) равны данным.
// Совпадений с dnd.su проверяет скрипт в проектной папке «тексты-чародея» (сам dnd.su в репозиторий не кладём).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { sorcerer } from '../../rules/2014/classes/sorcerer/class.js';
import { sorcererOrigins } from '../../rules/2014/classes/sorcerer/index.js';
import { SURGE_ROWS } from '../../rules/2014/classes/sorcerer/wild-surge.js';
import { metamagic } from '../../rules/2014/options/metamagic.js';
import { featTexts, metamagicTexts, surgeResults, surgeSkip, surgeTexts } from '../../texts/ru/features/index.js';
import { parseMarkup, plain, DAMAGE_TYPES } from '../../texts/markup.js';
import { classTexts } from '../../texts/ru/features/class.js';
import { originsPhbTexts } from '../../texts/ru/features/origins-phb.js';
import { originsXgeTexts } from '../../texts/ru/features/origins-xge.js';
import { originsTceTexts } from '../../texts/ru/features/origins-tce.js';
import { originsDsotdqTexts } from '../../texts/ru/features/origins-dsotdq.js';

/** Тексты самого чародея (остальные классы проверяет texts-classes.test.js). */
const sorcererTexts = { ...classTexts, ...originsPhbTexts, ...originsXgeTexts, ...originsTceTexts, ...originsDsotdqTexts };

const DICE = /\d+к\d+/g;
/** Кости данных: «2d10» → «2к10». @param {any} data */
const diceOfData = (data) => (JSON.stringify(data).match(/\d+d\d+/g) || []).map((d) => d.replace('d', 'к'));
/** Числа-цены в единицах чародейства, записанные числом. @param {any} data @param {number[]} [out] */
function pays(data, out = []) {
  if (Array.isArray(data)) data.forEach((x) => pays(x, out));
  else if (data && typeof data === 'object') {
    if (data.res === 'sorcery-points' && typeof data.n === 'number') out.push(data.n);
    for (const v of Object.values(data)) pays(v, out);
  }
  return out;
}
/** Всё, что в тексте стоит перед «единиц(а/у) чародейства». @param {string} t */
const paysInText = (t) => [...plain(t).matchAll(/(\d+)\s+единиц\S*\s+чародейства/g)].map((m) => Number(m[1]));
/** Есть ли у данных цена формулой, а не числом (тогда число в тексте вправе быть любым). @param {any} data */
const hasFormulaPay = (data) => /"res":"sorcery-points","n":"/.test(JSON.stringify(data));

/** Умения всех происхождений и класса вместе с id владельца. */
const feats = [
  ...sorcerer.feats.map((f) => ({ f, owner: 'sorcerer' })),
  ...sorcererOrigins.flatMap((o) => o.feats.map((f) => ({ f, owner: o.id }))),
];

/** Всё, что должно иметь текст в featTexts: происхождения, умения, варианты выбора. */
function featKeys() {
  const keys = [];
  for (const o of sorcererOrigins) keys.push(o.id);
  for (const { f } of feats) {
    keys.push(f.id);
    for (const c of f.choose || []) for (const opt of c.from?.opts || []) keys.push(`${f.id}/${opt.id}`);
  }
  return keys;
}

/** Проверка записи: поля, длина, разметка. @param {string} id @param {{s?:string,f?:string}} t @param {{needF?:boolean, needS?:boolean}} o */
function checkShape(id, t, { needF = true, needS = true } = {}) {
  if (needS) assert.ok(t.s && t.s.length >= 15 && t.s.length <= 140, `${id}: «коротко» ${t.s?.length} знаков`);
  if (needF) assert.ok(t.f && t.f.length >= 20, `${id}: «полно» слишком короткое`);
  for (const [k, txt] of /** @type {[string,string][]} */ ([['s', t.s || ''], ['f', t.f || '']])) {
    assert.ok(!/[{}]/.test(plain(txt)), `${id}.${k}: непарная скобка разметки`);
    assert.ok(!/  /.test(txt) && txt === txt.trim(), `${id}.${k}: лишние пробелы`);
    for (const p of parseMarkup(txt)) {
      if (p.kind === 'd') assert.ok(DAMAGE_TYPES.includes(p.type || ''), `${id}.${k}: вид урона «${p.type}»`);
      if (p.kind !== 'text') assert.ok(p.text.length > 0, `${id}.${k}: пустая метка`);
    }
  }
}

test('тексты умений: есть у каждого умения, происхождения и варианта выбора, лишних записей нет', () => {
  const keys = featKeys();
  assert.deepEqual(keys.filter((k) => !featTexts[k]), []);
  assert.deepEqual(Object.keys(sorcererTexts).filter((k) => !keys.includes(k)), []);
});

test('тексты умений: поля на месте, коротко действительно коротко, разметка целая', () => {
  for (const [id, t] of Object.entries(sorcererTexts)) checkShape(id, t, { needF: !id.includes('/') });
});

test('тексты умений: кости в тексте равны данным умения, цены в единицах чародейства тоже', () => {
  for (const o of sorcererOrigins) {
    // у происхождения кости не названы: общее описание
    assert.ok(!((featTexts[o.id].f || "").match(DICE) || []).length, `${o.id}: у описания происхождения костей быть не должно`);
  }
  for (const { f, owner } of feats) {
    const t = featTexts[f.id];
    const ownerData = JSON.stringify(sorcererOrigins.find((o) => o.id === owner)?.feats || f);
    // кости таблицы волн проверяются построчно
    const data = f.table ? { ...f, table: undefined } : f;
    const want = diceOfData(data);
    const marked = parseMarkup(t.f || '').filter((p) => ['d', 'h', 'r'].includes(p.kind)).flatMap((p) => p.text.match(DICE) || []);
    for (const d of want) assert.ok(marked.includes(d), `${f.id}: в тексте нет ${d} (данные: ${want.join(', ')})`);
    const markedDH = parseMarkup(t.f || '').filter((p) => ['d', 'h'].includes(p.kind)).flatMap((p) => p.text.match(DICE) || []);
    for (const d of markedDH) assert.ok(want.includes(d), `${f.id}: в тексте ${d}, в данных ${want.join(', ') || 'нет костей'}`);
    // любые кости в тексте (в том числе без метки) должны быть в данных
    for (const d of plain(t.f || '').match(DICE) || []) assert.ok(want.includes(d), `${f.id}: кость ${d} в тексте есть, в данных нет`);
    // цены в единицах чародейства
    const need = [...new Set(pays(data))];
    const got = [...new Set(paysInText(`${t.s} ${t.f || ''}`))];
    for (const n of need) assert.ok(got.includes(n), `${f.id}: в тексте нет цены ${n} единиц (данные: ${need.join(', ')})`);
    if (!hasFormulaPay(data)) {
      const alt = [...new Set([...need, ...pays(data.acts?.map((a) => a.payAlt) || [])])];
      for (const n of got) assert.ok(alt.includes(n) || ownerData.includes(`"n":${n}`) || ownerData.includes(`"v":${n}`), `${f.id}: в тексте цена ${n} единиц, в данных нет`);
    }
  }
});

test('тексты умений: вид стихии дракона-предка и заклинание склонности названы верно', () => {
  const dragon = sorcererOrigins.find((o) => o.id === 'draconic-bloodline').feats.find((f) => f.id === 'dragon-ancestor');
  const WORD = { acid: 'кислота', cold: 'холод', elec: 'электричество', fire: 'огонь', poi: 'яд' };
  for (const opt of dragon.choose[0].from.opts) {
    assert.ok(featTexts[`dragon-ancestor/${opt.id}`].s.startsWith(`${opt.n} дракон`), `${opt.id}: название вида`);
    assert.ok(featTexts[`dragon-ancestor/${opt.id}`].s.includes(WORD[opt.data.dmg]), `${opt.id}: стихия ${opt.data.dmg}`);
  }
  const divine = sorcererOrigins.find((o) => o.id === 'divine-soul').feats.find((f) => f.id === 'divine-magic');
  const SPELL = { 'cure-wounds': '«Лечение ран»', 'inflict-wounds': '«Нанесение ран»', bless: '«Благословение»', bane: '«Порча»', 'protection-from-evil-and-good': '«Защита от зла и добра»' };
  for (const opt of divine.choose[0].from.opts) {
    assert.ok(featTexts[`divine-magic/${opt.id}`].s.startsWith(opt.n), `${opt.id}: название склонности`);
    assert.ok(featTexts[`divine-magic/${opt.id}`].s.includes(SPELL[opt.spells[0].id]), `${opt.id}: заклинание ${opt.spells[0].id}`);
  }
});

test('тексты метамагии: есть у каждого приёма, цена в единицах равна данным', () => {
  const ids = metamagic.map((m) => m.id);
  assert.deepEqual(ids.filter((i) => !metamagicTexts[i]), []);
  assert.deepEqual(Object.keys(metamagicTexts).filter((i) => !ids.includes(i)), []);
  for (const m of metamagic) {
    const t = metamagicTexts[m.id];
    checkShape(m.id, t);
    const pay = m.acts[0].pay[0].n;
    const got = paysInText(`${t.s} ${t.f}`);
    if (typeof pay === 'number') assert.ok(got.includes(pay) && got.every((n) => n === pay), `${m.id}: цена ${pay}, в тексте ${got.join(', ') || 'нет'}`);
    else assert.ok(/кругу заклинания/.test(t.f || ""), `${m.id}: цена по кругу заклинания не названа`);
  }
});

test('тексты волны дикой магии: есть у каждой из 50 строк, кости равны данным строки', () => {
  assert.equal(SURGE_ROWS.length, 50);
  const ids = SURGE_ROWS.map((r) => r.id);
  assert.deepEqual(ids.filter((i) => !surgeTexts[i]), []);
  assert.deepEqual(Object.keys(surgeTexts).filter((i) => !ids.includes(i)), []);
  for (const row of SURGE_ROWS) {
    const t = surgeTexts[row.id];
    checkShape(row.id, t, { needS: false });
    assert.ok(t.f.length >= 20 && t.f.length <= 400, `${row.id}: длина ${t.f.length}`);
    const want = diceOfData({ roll: row.roll, dmg: row.dmg, heal: row.heal });
    const got = (plain(t.f).match(DICE) || []);
    const marked = parseMarkup(t.f).filter((p) => ['d', 'h', 'r'].includes(p.kind)).flatMap((p) => p.text.match(DICE) || []);
    assert.deepEqual([...got].sort(), [...want].sort(), `${row.id}: кости текста ${got.join(', ')} и данных ${want.join(', ')}`);
    assert.deepEqual([...marked].sort(), [...want].sort(), `${row.id}: все кости помечены`);
  }
});

test('итог волны дикой магии: у каждой из 50 строк сказано, что случилось и что с этим делать', () => {
  assert.deepEqual(Object.keys(surgeResults).sort(), SURGE_ROWS.map((r) => r.id).sort());
  // разные ответы ядра: свой ход и чужой, хиты полные и нет, устоял и нет, чётная и нечётная кость
  const facts = [
    { die: 1, dmg: [5, 4, 3, 2, 5, 4, 3], sum: 26, dc: 15, saved: false, slot: 1, points: 3, action: true },
    { die: 6, dmg: [22], sum: 22, dc: 15, saved: true, slot: 0, points: 0, full: true, lost: true },
  ];
  for (const x of facts) {
    for (const r of SURGE_ROWS) {
      const w = surgeResults[r.id](x);
      const lines = [w.what, w.t ?? '', ...(w.done || []), ...(w.self || []), ...(w.dm || [])];
      assert.ok(w.what.length > 20 && w.what.endsWith('.'), `${r.id}: что произошло`);
      for (const l of lines) assert.doesNotMatch(l, /undefined|NaN|[A-Za-z—]/, `${r.id}: «${l}»`);
      // строка меняет героя надолго: сколько длится, сказано отдельно
      if (r.eff && !(r.save && x.saved)) assert.ok(w.t, `${r.id}: сколько длится`);
    }
  }
  assert.ok(surgeSkip.what);
  // склонения при кости
  assert.match(surgeResults['surge-11']({ die: 1, dmg: [], sum: 0 }).what, /ниже на 1 дюйм,/);
  assert.match(surgeResults['surge-35']({ die: 10, dmg: [], sum: 0 }).what, /старше на 10 лет/);
  assert.match(surgeResults['surge-37']({ die: 5, dmg: [], sum: 0 }).what, /появилось 5 фламфов/);
});
