// Свои тексты умений двенадцати классов (кроме чародея: его проверяет texts-features.test.js) и вариантов групп.
// Класс или группа проверяются, как только у них появился хотя бы один текст: тогда тексты нужны всем записям,
// лишних нет, форма и разметка целы, кости в тексте есть в данных, нет торговых марок и названий кампании.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { classFeatTexts, CLASH_IDS } from '../../texts/ru/features/classes/index.js';
import { groupTexts } from '../../texts/ru/features/options/index.js';
import { featTexts, featText, optionTexts } from '../../texts/ru/features/index.js';
import { parseMarkup, plain, DAMAGE_TYPES } from '../../texts/markup.js';

const R = '../../rules/2014/';
const SUBS = {
  artificer: 'artificerSpecialists', barbarian: 'barbarianPaths', bard: 'bardColleges', cleric: 'clericDomains', druid: 'druidCircles',
  fighter: 'fighterArchetypes', monk: 'monkTraditions', paladin: 'paladinOaths', ranger: 'rangerArchetypes', rogue: 'rogueArchetypes',
  warlock: 'warlockPatrons', wizard: 'wizardTraditions',
};
/** Группа → имя массива в файле группы. */
const GROUPS = {
  'fighting-styles': 'fightingStyles', maneuvers: 'maneuvers', 'arcane-shots': 'arcaneShots', runes: 'runes',
  invocations: 'invocations', 'pact-boons': 'pactBoons', 'elemental-disciplines': 'elementalDisciplines', infusions: 'infusions',
};

const DICE = /\d+к\d+/g;
/** Кости данных: «2d10» → «2к10». @param {any} data */
const diceOfData = (data) => new Set((JSON.stringify(data).match(/\d+d\d+/g) || []).map((d) => d.replace('d', 'к')));
/** Торговые марки и названия кампании, которых в текстах быть не должно (brand-names, завет о кампании). */
const BAD = /Таши|Бигби|Мельф|Тензер|Леомунд|Морденкайнен|Эвард|Отилюк|Нистул|Драумидж|Отто(?![а-яё])|Рэри|Аганаззар|Максимилиан|Сниллок|Райм[аы]|Аби-Далзим|Джим(?![а-яё])|Физбан|Раулотим|Гальдер|Натайр|Ашардалон|Моил|[Бб]ехолдер|[Сс]лаад|Страд(?![а-яё])|Барови|Рейвенлофт|Ravenloft|Barovia|Strahd|dnd\.su/;

/** Ключи текстов класса: умения, подклассы, варианты выбора; с владельцем для одинаковых id. */
async function classKeys(cls) {
  const m = await import(`${R}classes/${cls}/index.js`);
  /** @type {{key:string, owner:any, needF:boolean}[]} */
  const out = [];
  const feat = (/** @type {any} */ f, /** @type {any} */ owner, /** @type {string} */ ownerId) => {
    const base = CLASH_IDS.includes(f.id) ? `${ownerId}:${f.id}` : f.id;
    out.push({ key: base, owner, needF: true });
    for (const c of f.choose || []) for (const o of c.from?.opts || []) out.push({ key: `${base}/${o.id}`, owner, needF: false });
  };
  const C = m[cls];
  for (const f of C.feats || []) feat(f, C, cls);
  for (const s of m[SUBS[cls]] || []) {
    out.push({ key: CLASH_IDS.includes(s.id) ? `${cls}:${s.id}` : s.id, owner: { s, C }, needF: true });
    for (const f of s.feats || []) feat(f, { s, C }, s.id);
  }
  return out;
}

/** Проверка одной записи. @param {string} id @param {any} t @param {boolean} needF @param {any} owner */
function checkEntry(id, t, needF, owner) {
  assert.ok(t.s && t.s.length >= 15 && t.s.length <= 140, `${id}: «коротко» ${t.s?.length} знаков (нужно 15–140)`);
  if (needF) assert.ok(t.f && t.f.length >= 20, `${id}: «полно» нет или слишком короткое`);
  for (const [k, txt] of /** @type {[string,string][]} */ ([['s', t.s || ''], ['f', t.f || ''], ['up', t.up || '']])) {
    assert.ok(!/[{}]/.test(plain(txt)), `${id}.${k}: непарная скобка разметки`);
    assert.ok(!/  /.test(txt) && txt === txt.trim(), `${id}.${k}: лишние пробелы`);
    assert.ok(!BAD.test(txt), `${id}.${k}: торговая марка, название кампании или ссылка: ${txt.match(BAD)?.[0]}`);
    for (const p of parseMarkup(txt)) {
      if (p.kind === 'd') assert.ok(DAMAGE_TYPES.includes(p.type || ''), `${id}.${k}: вид урона «${p.type}»`);
      if (p.kind !== 'text') assert.ok(p.text.length > 0, `${id}.${k}: пустая метка`);
    }
  }
  const have = diceOfData(owner);
  for (const d of plain(`${t.s} ${t.f || ''} ${t.up || ''}`).match(DICE) || []) assert.ok(have.has(d), `${id}: кость ${d} в тексте есть, в данных нет`);
}

for (const cls of Object.keys(SUBS)) {
  const texts = classFeatTexts[cls];
  test(`тексты класса ${cls}: у каждой записи есть текст, лишних нет, форма и кости верны`, { skip: Object.keys(texts).length ? false : 'ещё не написаны' }, async () => {
    const keys = await classKeys(cls);
    assert.deepEqual(keys.filter((k) => !texts[k.key]).map((k) => k.key), [], 'нет текста');
    // свой текст бывает и у отдельной кнопки умения (Неистовство бури: у трёх бурь один ответ, а слова разные);
    // «класс:кнопка» — когда голый id занят другим классом (Драконье присутствие монаха и чародея)
    const acts = keys.flatMap((k) => [...JSON.stringify(k.owner).matchAll(/"id":"([a-z0-9-]+)"/g)].map((m) => m[1]));
    const known = new Set([...keys.map((k) => k.key), ...acts, ...acts.map((a) => `${cls}:${a}`)]);
    assert.deepEqual(Object.keys(texts).filter((k) => !known.has(k)), [], 'лишние ключи');
    for (const k of keys) checkEntry(k.key, texts[k.key], k.needF, k.owner);
  });
}

for (const [g, arr] of Object.entries(GROUPS)) {
  const texts = groupTexts[g];
  test(`тексты группы ${g}: у каждого варианта есть текст, лишних нет, форма и кости верны`, { skip: Object.keys(texts).length ? false : 'ещё не написаны' }, async () => {
    const opts = (await import(`${R}options/${g}.js`))[arr];
    const ids = opts.map((/** @type {any} */ o) => o.id);
    assert.deepEqual(ids.filter((/** @type {string} */ i) => !texts[i]), [], 'нет текста');
    assert.deepEqual(Object.keys(texts).filter((k) => !ids.includes(k)), [], 'лишние ключи');
    for (const o of opts) checkEntry(o.id, texts[o.id], true, o);
  });
}

test('тексты классов: ключи разных классов не пересекаются, одинаковые id разведены по владельцу', () => {
  const seen = new Map();
  for (const [cls, texts] of Object.entries(classFeatTexts)) for (const k of Object.keys(texts)) {
    assert.ok(!seen.has(k), `${k}: есть и у ${seen.get(k)}, и у ${cls}`);
    seen.set(k, cls);
  }
  for (const id of CLASH_IDS) assert.equal(featTexts[id], undefined, `${id}: должен лежать только под «владелец:${id}»`);
  assert.equal(featText('x-none', 'y'), undefined);
  assert.ok(Object.keys(optionTexts).length >= 10, 'метамагия на месте');
});
