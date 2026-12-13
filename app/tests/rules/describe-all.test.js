// Описание есть у ВСЕГО (Алексей 2026-12-13: «чтобы не оставалось ничего без описания»).
// Обходит все правила 2014 и спрашивает texts/ru/describe.js так же, как окна: умения, их действия, варианты выбора,
// заклинания, вещи, состояния, языки, виды урона, размеры. Падает, если чему-то нечего показать по нажатию.
// Плюс форма новых текстов (черты, слова, варианты) и запрет на фразы-заглушки в окнах.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { rules2014 } from '../../rules/2014/index.js';
import { featureText, actText, pickText, anyText } from '../../texts/ru/describe.js';
import { charFeatTexts } from '../../texts/ru/feats/index.js';
import { langTexts, damageTexts, sizeTexts, commonTexts, classAboutTexts, landTerrainTexts, vehicleTexts } from '../../texts/ru/words.js';
import { pickTexts } from '../../texts/ru/picks.js';
import { parseMarkup, plain, DAMAGE_TYPES } from '../../texts/markup.js';
import * as D from '../../engine/format/dict.js';

const r = rules2014();
const BAD = /Таши|Бигби|Мельф|Тензер|Леомунд|Морденкайнен|Эвард|Отилюк|Нистул|Драумидж|Отто(?![а-яё])|Рэри|Аганаззар|Максимилиан|Сниллок|Райм[аы]|Аби-Далзим|Джим(?![а-яё])|Физбан|Раулотим|Гальдер|Натайр|Ашардалон|Моил|[Бб]ехолдер|[Сс]лаад|[Сс]вежевател|Страд(?![а-яё])|Барови|Рейвенлофт|Ravenloft|Barovia|Strahd|dnd\.su/;

/** @param {any} t */
const has = (t) => !!(t && (t.s || t.f));

/**
 * Кандидаты выбора так же, как их строит создание героя (engine/create/create.js candidates).
 * @param {any} f choose[].from
 */
const candidates = (f) => {
  if (!f) return [];
  if (f.opts) return f.opts;
  if (f.grp) return [...r.options].filter((o) => o.grp === f.grp && (!f.only || f.only.includes(o.id)));
  if (f.skills) return (f.skills === 'any' ? Object.keys(D.SKILLS) : f.skills).map((/** @type {string} */ id) => ({ id }));
  if (f.langs) return (f.langs === 'any' ? Object.keys(D.LANGS) : f.langs).map((/** @type {string} */ id) => ({ id }));
  if (f.tools) return r.items.filter((it) => it.cat === 'tool' && (Array.isArray(f.tools) ? f.tools.includes(it.id) : f.tools === 'any' || it.kind === f.tools));
  if (f.dmg) return f.dmg.map((/** @type {string} */ id) => ({ id }));
  if (f.feats) return r.feats.filter((x) => f.feats === 'any' || f.feats.includes(x.id));
  return []; // заклинания проверяются целиком ниже, существа показывают свои числа
};

/** Все выборы внутри записи, вместе с вложенными (у вариантов свои выборы). @param {any} rec @param {(c:any)=>void} fn */
const eachChoice = (rec, fn) => {
  for (const c of rec?.choose || []) {
    fn(c);
    for (const o of c.from?.opts || c.opts || []) eachChoice(o, fn);
  }
};

/** Пропуски, собранные по разделам. @type {Record<string, string[]>} */
const miss = {};
/** @param {string} where @param {string} what @param {any} t */
const need = (where, what, t) => { if (!has(t)) (miss[where] ||= []).push(what); };

/** Действия записи и вложенные действия эффектов. @param {any[]} acts @param {any} src @param {string} where */
const checkActs = (acts, src, where) => {
  for (const a of acts || []) {
    if (!a?.id) continue;
    need(where, `${src.id} → ${a.id}`, actText({ id: a.id, note: a.note, spell: a.spell, src }));
    checkActs(a.eff?.acts, src, where);
  }
};

/** Выборы записи: каждый вариант. @param {any} rec @param {string} where */
const checkChoices = (rec, where) => eachChoice(rec, (c) => {
  for (const o of candidates(c.from || (c.opts ? { opts: c.opts } : null))) {
    need(where, `${c.id}/${o.id}`, pickText(c.id, o));
    if (c.from?.opts || c.opts) {
      need(where, `${c.id}/${o.id} (как умение)`, featureText({ id: o.id, kind: 'option', ch: c.id }));
      checkActs(o.acts, { kind: 'option', id: o.id }, where);
    }
  }
});

test('у классов, умений, подклассов и их действий есть описание', () => {
  for (const c of r.classes) {
    need('классы', c.id, featureText({ id: c.id, kind: 'class' }));
    for (const f of c.feats || []) {
      need('классы', `${c.id}/${f.id}`, featureText({ id: f.id, kind: 'class', cls: c.id, from: c.id }));
      checkActs(f.acts, { kind: 'class', id: f.id, cls: c.id }, 'действия классов');
      checkChoices(f, 'выборы классов');
    }
  }
  for (const s of r.subclasses) {
    need('подклассы', s.id, featureText({ id: s.id, kind: 'subclass', cls: s.cls, from: s.id }));
    for (const f of s.feats || []) {
      need('подклассы', `${s.id}/${f.id}`, featureText({ id: f.id, kind: 'subclass', cls: s.cls, from: s.id }));
      checkActs(f.acts, { kind: 'subclass', id: f.id, cls: s.cls }, 'действия подклассов');
      checkChoices(f, 'выборы подклассов');
    }
  }
  for (const f of r.common) { need('общее', f.id, featureText({ id: f.id, kind: 'common' })); checkChoices(f, 'выборы общего'); }
  for (const o of r.options) {
    need('варианты групп', o.id, featureText({ id: o.id, kind: 'option' }));
    checkActs(o.acts, { kind: 'option', id: o.id }, 'действия вариантов');
    checkChoices(o, 'выборы вариантов');
  }
  assert.deepEqual(miss, {}, 'нет описания');
});

test('у рас, разновидностей, предысторий, черт и их выборов есть описание', () => {
  for (const k of Object.keys(miss)) delete miss[k];
  for (const race of r.races) {
    need('расы', race.id, anyText(race.id));
    for (const f of race.feats || []) {
      need('особенности рас', `${race.id}/${f.id}`, featureText({ id: f.id, kind: 'race', from: race.id }));
      checkActs(f.acts, { kind: 'race', id: race.id }, 'действия рас');
      checkChoices(f, 'выборы рас');
    }
    checkChoices(race, 'выборы рас');
    for (const sub of race.subs || []) {
      need('разновидности', `${race.id}/${sub.id}`, anyText(`${race.id}/${sub.id}`));
      for (const f of sub.feats || []) {
        need('особенности рас', `${race.id}/${sub.id}/${f.id}`, featureText({ id: f.id, kind: 'race', from: `${race.id}/${sub.id}` }));
        checkActs(f.acts, { kind: 'race', id: `${race.id}/${sub.id}` }, 'действия рас');
        checkChoices(f, 'выборы рас');
      }
      checkChoices(sub, 'выборы рас');
    }
  }
  for (const bg of r.backgrounds) {
    need('предыстории', bg.id, anyText(bg.id));
    for (const f of [...(bg.feats || []), ...(bg.alt ? [].concat(bg.alt) : [])]) {
      if (!f?.id) continue;
      need('умения предысторий', `${bg.id}/${f.id}`, featureText({ id: f.id, kind: 'bg', from: bg.id }));
      checkActs(f.acts, { kind: 'bg', id: bg.id }, 'действия предысторий');
    }
    checkChoices(bg, 'выборы предысторий');
  }
  for (const ft of r.feats) {
    need('черты', ft.id, featureText({ id: ft.id, kind: 'feat' }));
    checkActs(ft.acts, { kind: 'feat', id: ft.id }, 'действия черт');
    checkChoices(ft, 'выборы черт');
  }
  assert.deepEqual(miss, {}, 'нет описания');
});

test('у заклинаний, вещей, состояний, языков, видов урона и размеров есть описание', () => {
  for (const k of Object.keys(miss)) delete miss[k];
  for (const s of r.spells) need('заклинания', s.id, pickText('spell', { id: s.id, lvl: s.lvl }));
  for (const it of r.items) {
    need('вещи', it.id, anyText(it.id));
    checkActs(it.acts, { kind: 'item', id: it.id }, 'действия вещей');
  }
  for (const c of r.conditions) need('состояния', c.id, anyText(c.id));
  for (const id of Object.keys(D.LANGS)) need('языки', id, anyText(id));
  for (const id of Object.keys(D.DAMAGE)) need('виды урона', id, anyText(id));
  for (const id of Object.keys(D.SIZES)) need('размеры', id, anyText(id));
  for (const id of Object.keys(D.SKILLS)) need('навыки', id, anyText(id));
  for (const id of D.ABILITIES) need('характеристики', id, anyText(id));
  assert.deepEqual(miss, {}, 'нет описания');
});

test('умение героя из листа находит текст по своему хозяину (пример: «Поддельная личность»)', () => {
  const t = featureText({ id: 'false-identity', kind: 'bg', from: 'charlatan' });
  assert.ok(t?.s, 'у «Поддельной личности» шарлатана должен быть текст');
});

/** Новые тексты: форма, разметка, торговые марки. */
const NEW = { 'черты': charFeatTexts, 'языки': langTexts, 'урон': damageTexts, 'размеры': sizeTexts, 'общее': commonTexts, 'классы': classAboutTexts, 'местности': landTerrainTexts, 'транспорт': vehicleTexts, 'варианты': pickTexts };
test('новые тексты: форма записи, разметка, без торговых марок и названий кампании', () => {
  for (const [g, texts] of Object.entries(NEW)) {
    for (const [id, t] of Object.entries(texts)) {
      assert.equal(typeof t.s, 'string', `${g} ${id}: нет s`);
      assert.ok(t.s.length >= 10 && t.s.length <= 160, `${g} ${id}: s ${t.s.length} знаков`);
      for (const k of /** @type {const} */ (['s', 'f', 'up'])) {
        const txt = t[k];
        if (txt === undefined) continue;
        assert.ok(!BAD.test(txt), `${g} ${id}.${k}: торговая марка или название`);
        assert.ok(!/  /.test(txt) && txt === txt.trim(), `${g} ${id}.${k}: лишние пробелы`);
        for (const p of parseMarkup(txt)) if (p.kind === 'd') assert.ok(DAMAGE_TYPES.includes(String(p.type)), `${g} ${id}.${k}: вид урона ${p.type}`);
        assert.ok(!/[{}]/.test(plain(txt)), `${g} ${id}.${k}: сломана разметка`);
      }
    }
  }
});

test('у вариантов-ключей есть такой выбор и такой вариант в правилах', () => {
  const known = new Set();
  const walk = (/** @type {any} */ x) => {
    if (Array.isArray(x)) { x.forEach(walk); return; }
    if (!x || typeof x !== 'object') return;
    for (const c of x.choose || []) for (const o of c.from?.opts || c.opts || []) known.add(`${c.id}/${o.id}`);
    for (const v of Object.values(x)) walk(v);
  };
  for (const k of ['classes', 'subclasses', 'races', 'backgrounds', 'feats', 'options']) walk(/** @type {any} */ (r)[k]);
  assert.deepEqual(Object.keys(pickTexts).filter((k) => !known.has(k)), [], 'лишние ключи');
  const ids = new Set(r.feats.map((f) => f.id));
  assert.deepEqual(Object.keys(charFeatTexts).filter((k) => !ids.has(k)), [], 'лишние черты');
  const cls = new Set(r.classes.map((c) => c.id));
  assert.deepEqual(Object.keys(classAboutTexts).filter((k) => !cls.has(k)), [], 'лишние классы');
});

test('в окнах нет фраз-заглушек вместо описания', () => {
  const dir = new URL('../../engine/ui/', import.meta.url);
  const files = readdirSync(dir, { recursive: true }).map(String).filter((f) => f.endsWith('.js'));
  const STUB = /Описание появится позже|ещё пишется|Нажми, чтобы прочитать/;
  const bad = files.filter((f) => STUB.test(readFileSync(new URL(f, dir), 'utf8')));
  assert.deepEqual(bad, [], 'заглушка вместо описания');
});
