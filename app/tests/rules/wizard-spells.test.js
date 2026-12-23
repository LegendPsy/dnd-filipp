// Заклинания волшебника, которых не было у чародея, друида, рас и черт (тред волшебника, F3): 100 записей в rules/2014/spells/.
// Цифры ниже переписаны руками из английской книги (PHB, XGE, TCE и книги приключений), а не вычислены из данных.
// Русские названия взяты по памяти dnd.su и ждут сверки на компьютере Алексея (список — в памяти проекта, engine-wizard).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { checkRules, makeRules } from '../../engine/format/check.js';
import { toDice, showDice, evaluate } from '../../engine/format/formula.js';
import { rules2014 } from '../../rules/2014/index.js';
import { spells } from '../../rules/2014/spells/index.js';
import { WIZARD_SPELLS, WIZARD_IDS } from './helpers.js';
import { wholeSpell } from '../helpers/spell-book.js';

const rules = makeRules(rules2014());
const byId = (/** @type {string} */ id) => wholeSpell(rules.spells.get(id));
const dice = (/** @type {string} */ f, /** @type {Record<string, number>} */ v) => showDice(toDice(f, v));

test('100 заклинаний волшебника: по кругам 1, 6, 10, 17, 13, 13, 12, 9, 11, 8; все в его списке, без ошибок формата', () => {
  assert.deepEqual(Object.values(WIZARD_SPELLS).map((l) => l.length), [1, 6, 10, 17, 13, 13, 12, 9, 11, 8]);
  assert.equal(WIZARD_IDS.length, 100);
  const errs = checkRules(rules2014()).filter((e) => e.startsWith('spell '));
  assert.deepEqual(errs, []);
  for (const [lvl, ids] of Object.entries(WIZARD_SPELLS)) for (const id of ids) {
    const s = byId(id);
    assert.ok(s, `${id}: нет записи`);
    assert.equal(s.lvl, Number(lvl), id);
    assert.ok(s.lists.includes('wizard') || (s.listsOpt || []).includes('wizard'), `${id}: не в списке волшебника`);
    assert.ok(/[а-яё]/i.test(s.n), `${id}: нет русского названия`);
  }
  // «Предсказание» у волшебника только в необязательном списке «Котла Таши»
  assert.deepEqual(byId('divination').lists, ['cleric']);
  assert.ok(byId('divination').listsOpt.includes('wizard'));
});

test('кости урона на своём круге и выше', () => {
  /** id → [круг, на нём, круг выше, ещё выше] @type {Record<string, [number, string, string, string]>} */
  const want = {
    'frost-fingers': [1, '2к8', '3к8', '4к8'], 'melfs-acid-arrow': [2, '4к4', '5к4', '6к4'], 'glyph-of-warding': [3, '5к8', '6к8', '7к8'],
    'life-transference': [3, '4к8', '5к8', '6к8'], 'phantasmal-killer': [4, '4к10', '5к10', '6к10'], 'wall-of-ice': [6, '10к6', '12к6', '14к6'],
  };
  for (const [id, [l, a, b, c]] of Object.entries(want)) {
    const f = byId(id).dmg[0].d;
    assert.deepEqual([dice(f, { slot: l }), dice(f, { slot: l + 1 }), dice(f, { slot: l + 2 })], [a, b, c], id);
  }
  // Духовный покров: 1к8 на 3 круге и ещё 1к8 за каждые два круга выше
  const sh = byId('spirit-shroud').dmg[0].d;
  assert.deepEqual([3, 4, 5, 6, 7, 9].map((slot) => dice(sh, { slot })), ['1к8', '1к8', '2к8', '2к8', '3к8', '4к8']);
  // без роста: Рассвет 4к10, Поток отрицательной энергии 5к12, Удар стального ветра 6к10, Иллюзорный дракон 7к6, Сводящая с ума тьма 8к8, Смертельный ужас 4к10
  const flat = { dawn: '4к10', 'negative-energy-flood': '5к12', 'steel-wind-strike': '6к10', 'illusory-dragon': '7к6', 'maddening-darkness': '8к8', weird: '4к10', 'mordenkainens-faithful-hound': '4к8', 'jims-magic-missile': '2к4' };
  for (const [id, d] of Object.entries(flat)) assert.equal(dice(byId(id).dmg[0].d, { slot: 9 }), d, id);
  // Погребальный звон: заговор, 1к8 → 4к8 по ступеням
  const toll = byId('toll-the-dead').dmg[0].d;
  assert.deepEqual([1, 2, 3, 4].map((tier) => dice(toll, { tier })), ['1к8', '2к8', '3к8', '4к8']);
});

test('спасброски, виды урона и цели', () => {
  assert.deepEqual(byId('frost-fingers').save, { ab: 'con', half: true });
  assert.equal(byId('frost-fingers').dmg[0].t, 'cold');
  assert.deepEqual(byId('frost-fingers').area, { shape: 'cone', size: 15 });
  assert.deepEqual(byId('illusory-dragon').save, { ab: 'wis' }, 'при появлении — страх');
  assert.deepEqual(byId('illusory-dragon').eff.acts[0].save, { ab: 'int', half: true }, 'дыхание — потом');
  assert.deepEqual(byId('illusory-dragon').eff.acts[0].area, { shape: 'cone', size: 60 });
  assert.equal(byId('melfs-acid-arrow').atk, 'ranged-spell');
  assert.equal(byId('steel-wind-strike').atk, 'melee-spell');
  assert.equal(byId('toll-the-dead').save.ab, 'wis');
  assert.equal(byId('negative-energy-flood').dmg[0].t, 'necro');
  assert.equal(byId('dawn').dmg[0].t, 'rad');
  // Выверенная стрела: три дротика и ещё один за каждый круг выше 1
  assert.deepEqual([1, 2, 5].map((slot) => evaluate(byId('jims-magic-missile').rep, { slot })), [3, 4, 7]);
  // Внушение страха: одна цель и ещё одна за круг выше 1; Быстрые друзья: с 3 круга
  assert.deepEqual([1, 3].map((slot) => evaluate(byId('cause-fear').tgt.n, { slot })), [1, 3]);
  assert.deepEqual([3, 5].map((slot) => evaluate(byId('fast-friends').tgt.n, { slot })), [1, 3]);
  // Восставший труп: одно существо на 3 круге, ещё два за каждый круг выше
  assert.deepEqual([3, 4, 5].map((slot) => evaluate(byId('animate-dead').tgt.n, { slot })), [1, 3, 5]);
  assert.equal(byId('tensers-transformation').thp, '50');
});

test('время, ритуалы, концентрация, реакции', () => {
  const rituals = WIZARD_IDS.filter((id) => byId(id).ritual).sort();
  assert.deepEqual(rituals, ['contact-other-plane', 'divination', 'drawmijs-instant-summons', 'feign-death', 'gentle-repose', 'illusory-script', 'leomunds-tiny-hut', 'skywrite']);
  assert.equal(byId('gift-of-gab').time, 'reaction');
  assert.equal(byId('gift-of-gab').when, 'i-spoke');
  assert.equal(byId('soul-cage').time, 'reaction');
  assert.equal(byId('soul-cage').when, 'near-death');
  assert.equal(byId('simulacrum').time, '12 h');
  assert.equal(byId('glyph-of-warding').time, '1 h');
  assert.equal(byId('forcecage').conc, undefined);
  assert.equal(byId('wall-of-ice').conc, true);
  assert.equal(byId('foresight').dur, '8 h');
  assert.equal(byId('telepathy').range, 'unlimited');
  assert.equal(byId('project-image').range, '500 mi');
  assert.equal(byId('gentle-repose').dur, '10 d');
});

test('платные материальные компоненты и что из них расходуется', () => {
  /** @type {Record<string, any>} */
  const want = {
    'illusory-script': { gp: 10, eat: true }, 'continual-flame': { gp: 50, eat: true }, 'glyph-of-warding': { gp: 200, eat: true },
    'magic-circle': { gp: 100, eat: true }, 'summon-fey': { gp: 300 }, 'summon-shadowspawn': { gp: 300 }, 'summon-undead': { gp: 300 },
    divination: { gp: 25, eat: true }, 'galders-speedy-courier': { gp: 25, eat: true }, 'leomunds-secret-chest': { gp: 5000 },
    'summon-elemental': { gp: 400 }, 'create-spelljamming-helm': { gp: 5000, eat: true }, dawn: { gp: 100 }, 'infernal-calling': { gp: 999 },
    'planar-binding': { gp: 1000, eat: true }, scrying: { gp: 1000 }, 'steel-wind-strike': { gp: 0.1 }, contingency: { gp: 1500 },
    'create-homunculus': { gp: 1000, eat: true }, 'create-undead': { gp: 150 }, 'drawmijs-instant-summons': { gp: 1000 },
    'guards-and-wards': { gp: 10 }, 'magic-jar': { gp: 500 }, 'programmed-illusion': { gp: 25 }, 'soul-cage': { gp: 100 },
    'summon-fiend': { gp: 600 }, 'create-magen': { gp: 500, eat: true }, forcecage: { gp: 1500 }, 'mordenkainens-magnificent-mansion': { gp: 15 },
    'mordenkainens-sword': { gp: 250 }, 'project-image': { gp: 5 }, sequester: { gp: 5000, eat: true }, simulacrum: { gp: 1500, eat: true },
    symbol: { gp: 1000, eat: true }, clone: { gp: 1000, eat: true }, 'mighty-fortress': { gp: 500, eat: true },
    'astral-projection': { gp: 1100, eat: true }, imprisonment: { gp: 500 }, invulnerability: { gp: 500, eat: true }, shapechange: { gp: 1500 },
  };
  const priced = WIZARD_IDS.filter((id) => byId(id).mat).sort();
  assert.deepEqual(priced, Object.keys(want).sort());
  for (const [id, m] of Object.entries(want)) { const { what, ...mat } = byId(id).mat; assert.deepEqual(mat, m, id); }
});

test('заклинания, которые ждали друид и волшебник, теперь настоящие', () => {
  for (const id of ['animate-dead', 'gentle-repose', 'melfs-acid-arrow', 'divination', 'locate-creature', 'dream', 'scrying']) {
    assert.ok(spells.some((s) => s.id === id), id);
    assert.ok(!byId(id).n.startsWith('Позже'), id);
  }
});
