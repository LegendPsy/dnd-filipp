// Умения и прибавки «к атаке»: к какой атаке их можно применить. Продолжение проверки метамагии (meta-fits.test.js):
// приложение не должно предлагать умение к атаке, к которой книга его не даёт.
// Строки атак берутся из листа настоящего героя (лук, арбалет, меч, брошенный топор, дротик, кулак), атака заклинанием и
// природное оружие — как их пишет лист. Ожидания — по книге, поимённо; новая запись «при попадании / промахе / атаке»
// без условия не пройдёт последнюю проверку, пока её не разберут.

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { rules2014 } from '../../rules/2014/index.js';
import { makeRules } from '../../engine/format/check.js';
import { derive } from '../../engine/core/derive.js';
import { rowCtx, fitIf, throwRow } from '../../engine/core/when.js';
import { walk } from './helpers.js';

const bundle = rules2014();
const rules = makeRules(bundle);
/** @type {any} */
let hero;
walk('champion', bundle, (/** @type {number} */ l, /** @type {any} */ h) => { if (l === 5) hero = structuredClone(h); }, 'fighter');
hero.bag.items = [
  { uid: 'lb', id: 'longbow', n: 1 }, { uid: 'sb', id: 'shortbow', n: 1 }, { uid: 'xb', id: 'light-crossbow', n: 1 },
  { uid: 'ls', id: 'longsword', n: 1, eq: 'main' }, { uid: 'ax', id: 'handaxe', n: 1 }, { uid: 'dt', id: 'dart', n: 1 },
];
const sh = derive(hero, rules);
const row = (/** @type {string} */ uid) => sh.attacks.find((/** @type {any} */ a) => a.uid === uid);
/** Атаки по видам. @type {Record<string, any>} */
const ROWS = {
  longbow: rowCtx(row('lb')), shortbow: rowCtx(row('sb')), crossbow: rowCtx(row('xb')), sword: rowCtx(row('ls')),
  axeThrown: rowCtx(throwRow(row('ax'))), dart: rowCtx(row('dt')),
  fist: rowCtx(sh.attacks.find((/** @type {any} */ a) => a.kind === 'unarmed')),
  spell: rowCtx({ kind: 'spell', range: 'ranged', with: 'fire-bolt', lvl: 0, t: 'fire' }),
  bite: rowCtx({ kind: 'weapon', range: 'melee', with: 'bite', props: [], t: 'pierce' }),
};
const ALL = Object.keys(ROWS);
const WEAPON = ALL.filter((k) => k !== 'spell');

test('строки атак собраны', () => {
  for (const k of ALL) assert.ok(ROWS[k].atk, k);
  assert.ok(ROWS.axeThrown.atk.has('throw'));
  assert.ok(!ROWS.dart.atk.has('throw'), 'дротик — дальнобойное оружие, а не брошенное рукопашное');
});

/** К каким атакам умение подходит по своему условию. @param {string} id */
function actFits(id) {
  const a = rules.acts.get(id)?.a;
  assert.ok(a, `нет умения ${id}`);
  // слова о состоянии героя (ярость, хиты) здесь не важны: смотрим только слова об атаке
  const cond = String(a.if || '').split('&').map((s) => s.trim()).filter((s) => /^!?(atk|weapon|with|type|spell|ab):?/.test(s)).join(' & ');
  return ALL.filter((k) => !cond || fitIf(cond, ROWS[k]).ok);
}

/** По книге: умение → к каким атакам. @type {Record<string, string[]>} */
const ACTS = {
  // Мистический лучник (XGE): стрела из короткого или длинного лука
  'shot-banishing-arrow': ['longbow', 'shortbow'], 'shot-bursting-arrow': ['longbow', 'shortbow'], 'shot-seeking-arrow': ['longbow', 'shortbow'],
  'shot-piercing-arrow': ['longbow', 'shortbow'], 'shot-shadow-arrow': ['longbow', 'shortbow'],
  'curving-shot': ['longbow', 'shortbow'],
  // Удар великанов (BGG): рукопашная атака оружием или дальнобойная метательным оружием
  'giant-strike-fire-use': ['sword', 'axeThrown', 'dart', 'fist', 'bite'],
  // Сумрачный охотник (XGE): промах атакой оружием; Убийца орды (PHB): атака оружием; Мистический рыцарь: попадание оружием
  'stalkers-flurry': WEAPON, 'horde-breaker': WEAPON, 'eldritch-strike': WEAPON,
  // Домен порядка (TCE): после урона Божественным ударом — это атака оружием
  'orders-wrath': WEAPON,
  // Дуэлянт (XGE): рукопашная атака
  'fancy-footwork': ['sword', 'fist', 'bite'],
  // Вместе со Скрытой атакой: фехтовальное или дальнобойное оружие
  'sneak-attack': ['longbow', 'shortbow', 'crossbow', 'dart'], 'eye-for-weakness': ['longbow', 'shortbow', 'crossbow', 'dart'],
  // Кэнсэй (XGE): промах оружием монаха (не безоружным ударом)
  'unerring-accuracy': WEAPON.filter((k) => k !== 'fist'),
  // Татуировка кровавой ярости (TCE): атака оружием; Перчатки ловли душ: безоружный удар
  'blood-fury-tattoo-p1': WEAPON, 'gloves-of-soul-catching-a1': ['fist'],
  // Божественная кара (PHB; Советы мудреца): рукопашная атака оружием, безоружный удар не подходит; Улучшенная: попадание рукопашным оружием, брошенным тоже
  'divine-smite': ['sword', 'bite'], 'divine-smite-undead': ['sword', 'bite'], 'improved-divine-smite': ['sword', 'axeThrown', 'bite'],
};
test('умения «к атаке»: условие совпало с книгой', () => {
  for (const [id, want] of Object.entries(ACTS)) {
    if (!rules.acts.get(id)) { assert.fail(`нет умения ${id}`); }
    assert.deepEqual(actFits(id).sort(), [...want].sort(), id);
  }
});

test('Улучшенный критический удар чемпиона: только атаки оружием', () => {
  const sub = bundle.subclasses.find((/** @type {any} */ x) => x.id === 'champion');
  for (const id of ['improved-critical', 'superior-critical']) {
    const m = sub.feats.find((/** @type {any} */ x) => x.id === id).mods.find((/** @type {any} */ x) => x.k === 'crit.range');
    assert.equal(fitIf(m.if, ROWS.sword).ok, true, `${id}: мечом`);
    assert.equal(fitIf(m.if, ROWS.spell).ok, false, `${id}: не заклинанием`);
  }
  assert.equal(row('ls').crit, 19, 'в листе: меч критует с 19');
  assert.equal(row('lb').crit, 19, 'в листе: лук критует с 19');
});

test('Стрельба (+2): дальнобойное оружие, включая дротик, но не брошенный топор', () => {
  const m = bundle.options.find((/** @type {any} */ o) => o.id === 'archery').mods[0];
  assert.equal(m.k, 'atk.ranged-weapon');
  const fit = (/** @type {string} */ k) => ROWS[k].atk.has('ranged') && ROWS[k].atk.has('weapon') && fitIf(m.if, ROWS[k]).ok;
  assert.deepEqual(ALL.filter(fit).sort(), ['crossbow', 'dart', 'longbow', 'shortbow']);
});

// ——— реакции на урон: вид урона и повод по книге ———

test('реакции на урон: вид урона и повод по книге', () => {
  const act = (/** @type {string} */ id) => rules.acts.get(id)?.a;
  const fits = (/** @type {string} */ id, /** @type {string} */ type) => fitIf(String(act(id).if).split('&').map((s) => s.trim()).filter((s) => s.startsWith('type:')).join(' & '), { type: [type] }).ok;
  // Дар хроматического дракона: кислота, холод, огонь, электричество, яд
  assert.deepEqual(['acid', 'cold', 'fire', 'elec', 'poi', 'snd', 'force', 'slash'].filter((t) => fits('reactive-resistance', t)), ['acid', 'cold', 'fire', 'elec', 'poi']);
  // Астральное «я»: кислота, холод, огонь, силовое поле, электричество, звук
  assert.deepEqual(['acid', 'cold', 'fire', 'elec', 'poi', 'snd', 'force', 'slash'].filter((t) => fits('deflect-energy', t)), ['acid', 'cold', 'fire', 'elec', 'snd', 'force']);
  // «получает урон» — любой урон, не только попадание атакой
  for (const id of ['protective-ward', 'soothe-pain']) assert.deepEqual([].concat(act(id).when), ['damage', 'ally-damage'], id);
});
