// Заклинания чародея 3–9 кругов как данные (тред D2, часть 2): rules/2014/spells/level3.js … level9.js.
// Все цифры ниже переписаны руками из книги (текст dnd.su), а не вычислены из самих данных.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { makeRules } from '../../engine/format/check.js';
import { toDice, showDice, evaluate } from '../../engine/format/formula.js';
import { rules2014 } from '../../rules/2014/index.js';
import { spells as allSpells } from '../../rules/2014/spells/index.js';
import { WIZARD_IDS, CLERIC_IDS, WARLOCK_IDS, PALADIN_IDS, RANGER_IDS, BARD_IDS, ARTIFICER_IDS, ITEM_SPELL_IDS } from './helpers.js';
import { wholeSpell } from '../helpers/spell-book.js';

/** Волшебничьи (F3) проверяет wizard-spells.test.js. */
const spells = allSpells.filter((s) => !WIZARD_IDS.includes(s.id) && !CLERIC_IDS.includes(s.id) && !WARLOCK_IDS.includes(s.id) && !PALADIN_IDS.includes(s.id) && !RANGER_IDS.includes(s.id) && !BARD_IDS.includes(s.id) && !ARTIFICER_IDS.includes(s.id) && !ITEM_SPELL_IDS.includes(s.id));

const rules = makeRules(rules2014());
const byId = (/** @type {string} */ id) => wholeSpell(rules.spells.get(id));

/** Урон заклинания: свой, у заряда «следующее попадание» или лишней костью эффекта (dmg.dice.*, тред Б4). @param {any} r */
const dmgOf = (r) => r.dmg || r.eff?.acts?.find((/** @type {any} */ a) => a.next)?.dmg || (r.eff?.mods || []).filter((/** @type {any} */ m) => m.k.startsWith('dmg.dice.')).map((/** @type {any} */ m) => ({ d: m.v, t: m.t }));
const dice = (/** @type {string} */ f, /** @type {Record<string, number>} */ v) => showDice(toDice(f, v));

test('круги 3–9: сколько заклинаний и что у каждого есть круг, школа, книга, время, дальность, длительность', () => {
  const by = (/** @type {number} */ l) => spells.filter((s) => s.lvl === l);
  assert.deepEqual([3, 4, 5, 6, 7, 8, 9].map((l) => by(l).length), [42, 29, 30, 20, 13, 7, 8]);
  // в списке чародея dnd.su на этих кругах 33+19+20+20+13+7+8 = 120 (с добавками «Котла Таши»); остальное нужно происхождениям
  const own = spells.filter((s) => s.lvl >= 3 && (s.lists.includes('sorcerer') || (s.listsOpt || []).includes('sorcerer')));
  assert.equal(own.length, 120);
  for (const s of spells.filter((x) => x.lvl >= 3)) {
    for (const k of ['school', 'book', 'time', 'range', 'dur', 'comp']) assert.ok(s[k] !== undefined, `${s.id}: нет ${k}`);
  }
});

/** id → [круг, [бросок на круге, на круг выше, ещё выше]] последней кости урона по порядку записи (или указанной). */
const SLOT_DMG = {
  fireball: [3, '8к6', '9к6', '10к6'], 'lightning-bolt': [3, '8к6', '9к6', '10к6'], 'vampiric-touch': [3, '3к6', '4к6', '5к6'],
  'erupting-earth': [3, '3к12', '4к12', '5к12'], 'thunder-step': [3, '3к10', '4к10', '5к10'], antagonize: [3, '4к4', '5к4', '6к4'],
  'ashardalons-stride': [3, '1к6', '2к6', '3к6'], blight: [4, '8к8', '9к8', '10к8'], 'wall-of-fire': [4, '5к8', '6к8', '7к8'],
  'vitriolic-sphere': [4, '10к4', '12к4', '14к4'], 'raulothims-psychic-lance': [4, '7к6', '8к6', '9к6'],
  'cone-of-cold': [5, '8к8', '9к8', '10к8'], 'insect-plague': [5, '4к10', '5к10', '6к10'], cloudkill: [5, '5к8', '6к8', '7к8'],
  enervation: [5, '4к8', '5к8', '6к8'], 'wall-of-light': [5, '4к8', '5к8', '6к8'],
  'circle-of-death': [6, '8к6', '10к6', '12к6'], 'otilukes-freezing-sphere': [6, '10к6', '11к6', '12к6'],
  disintegrate: [6, '10к6 + 40', '13к6 + 40', '16к6 + 40'], 'delayed-blast-fireball': [7, '12к6', '13к6', '14к6'],
};

test('урон на ячейке своего круга и выше растёт по книге', () => {
  for (const [id, [first, ...want]] of Object.entries(SLOT_DMG)) {
    const base = /** @type {number} */ (first);
    const r = byId(id);
    assert.equal(r.lvl, base, `${id}: круг`);
    want.forEach((w, i) => assert.equal(dice(r.dmg[0].d, { slot: base + i }), w, `${id}, ячейка ${base + i}`));
  }
  // два вида урона с ростом
  const ice = byId('ice-storm');
  assert.deepEqual(ice.dmg.map((/** @type {any} */ d) => d.t), ['blunt', 'cold']);
  assert.deepEqual([4, 5, 6].map((slot) => dice(ice.dmg[0].d, { slot })), ['2к8', '3к8', '4к8']);
  assert.equal(dice(ice.dmg[1].d, { slot: 6 }), '4к6');
  const storm = byId('storm-sphere');
  assert.deepEqual([4, 5].map((slot) => dice(storm.dmg[0].d, { slot })), ['2к6', '3к6']);
  assert.deepEqual([4, 5].map((slot) => dice(storm.dmg[1].d, { slot })), ['4к6', '5к6']);
  const bigby = byId('bigbys-hand');
  assert.deepEqual([5, 6, 7].map((slot) => dice(bigby.dmg[0].d, { slot })), ['4к8', '6к8', '8к8']);
  assert.deepEqual([5, 6, 7].map((slot) => dice(bigby.dmg[1].d, { slot, 'spell.mod': 3 })), ['2к6 + 3', '4к6 + 3', '6к6 + 3']);
  assert.deepEqual(bigby.dmg.map((/** @type {any} */ d) => d.t), ['force', 'blunt']);
});

/** Урон без роста: id → [кость, вид]. */
const FIXED_DMG = {
  'melfs-minute-meteors': ['2к6', 'fire'], 'tidal-wave': ['4к8', 'blunt'], 'flame-arrows': ['1к6', 'fire'],
  'chain-lightning': ['10к8', 'elec'], sunbeam: ['6к8', 'rad'], 'mental-prison': ['5к10', 'psy'], 'investiture-of-wind': ['2к10', 'blunt'],
  'investiture-of-ice': ['4к6', 'cold'], 'finger-of-death': ['7к8 + 30', 'necro'], whirlwind: ['10к6', 'blunt'], 'fire-storm': ['7к10', 'fire'],
  'crown-of-stars': ['4к12', 'rad'], 'synaptic-static': ['8к6', 'psy'], immolation: ['8к6', 'fire'], 'incendiary-cloud': ['10к8', 'fire'],
  sunburst: ['12к6', 'rad'], 'abi-dalzims-horrid-wilting': ['12к8', 'necro'], 'psychic-scream': ['14к6', 'psy'], 'blade-of-disaster': ['4к12', 'force'],
  'draconic-transformation': ['6к8', 'force'], 'evards-black-tentacles': ['3к6', 'blunt'], 'sickening-radiance': ['4к10', 'rad'],
  'hunger-of-hadar': ['2к6', 'cold'],
};

test('урон без роста с ячейкой и вид урона', () => {
  for (const [id, [d, t]] of Object.entries(FIXED_DMG)) {
    const r = byId(id);
    const dm = dmgOf(r);
    assert.equal(dice(dm[0].d, { slot: r.lvl }), d, id);
    assert.equal(dm[0].t, t, `${id}: вид`);
    assert.equal(dice(dm[0].d, { slot: r.lvl + 1 }), d, `${id}: на круг выше то же`);
  }
  assert.equal(dice(byId('immolation').dmg[1].d, {}), '4к6');
  assert.equal(dice(byId('hunger-of-hadar').dmg[1].d, {}), '2к6');
  assert.equal(byId('hunger-of-hadar').dmg[1].t, 'acid');
  // «Метеоритный дождь»: 20к6 огнём и 20к6 дробящим, «Огненный щит» 2к8, «Радужные брызги» пять видов по 10к6
  const meteor = byId('meteor-swarm');
  assert.deepEqual(meteor.dmg.map((/** @type {any} */ d) => [dice(d.d, {}), d.t]), [['20к6', 'fire'], ['20к6', 'blunt']]);
  assert.equal(dice(byId('fire-shield').dmg[0].d, {}), '2к8');
  assert.deepEqual(byId('fire-shield').dmg[0].t, ['fire', 'cold']);
  const spray = byId('prismatic-spray').dmg[0];
  assert.equal(dice(spray.d, {}), '10к6');
  assert.deepEqual(spray.t, ['fire', 'acid', 'elec', 'poi', 'cold']);
  assert.equal(dice(byId('vitriolic-sphere').dmg[1].d, {}), '5к4');
  assert.equal(dice(byId('investiture-of-flame').dmg[0].d, {}), '4к8');
  assert.equal(dice(byId('storm-sphere').dmg[1].d, { slot: 4 }), '4к6');
});

test('число целей растёт с ячейкой, у рассеянных на одну: по книге', () => {
  assert.deepEqual([3, 4, 5].map((slot) => evaluate(byId('fly').tgt.n, { slot })), [1, 2, 3]);
  assert.deepEqual([3, 4].map((slot) => evaluate(byId('catnap').tgt.n, { slot })), [3, 4]);
  assert.deepEqual([4, 5, 6].map((slot) => evaluate(byId('banishment').tgt.n, { slot })), [1, 2, 3]);
  assert.deepEqual([4, 5].map((slot) => evaluate(byId('charm-monster').tgt.n, { slot })), [1, 2]);
  assert.deepEqual([5, 6, 7].map((slot) => evaluate(byId('hold-monster').tgt.n, { slot })), [1, 2, 3]);
  assert.deepEqual([3, 4].map((slot) => evaluate(byId('intellect-fortress').tgt.n, { slot })), [1, 2]);
  assert.equal(byId('slow').tgt.n, 6);
  assert.equal(byId('mass-suggestion').tgt.n, 12);
  assert.equal(byId('mass-polymorph').tgt.n, 10);
  assert.equal(byId('psychic-scream').tgt.n, 10);
  assert.equal(byId('rarys-telepathic-bond').tgt.n, 8);
  assert.equal(byId('scatter').tgt.n, 5);
});

test('спасброски: характеристика и половина урона по книге', () => {
  /** @type {Record<string, [string, boolean]>} */
  const save = {
    fireball: ['dex', true], 'lightning-bolt': ['dex', true], 'hypnotic-pattern': ['wis', false], slow: ['wis', false], fear: ['wis', false],
    'stinking-cloud': ['con', false], 'sleet-storm': ['dex', false], 'erupting-earth': ['dex', true], 'tidal-wave': ['dex', true],
    'thunder-step': ['con', true], antagonize: ['wis', true], 'hunger-of-hadar': ['dex', false], 'enemies-abound': ['int', false], 'incite-greed': ['wis', false],
    blight: ['con', true], banishment: ['cha', false], 'ice-storm': ['dex', true], 'wall-of-fire': ['dex', true], confusion: ['wis', false],
    polymorph: ['wis', false], 'watery-sphere': ['str', false], 'vitriolic-sphere': ['dex', true], 'storm-sphere': ['str', false],
    'sickening-radiance': ['con', false], 'raulothims-psychic-lance': ['int', true], 'charm-monster': ['wis', false], 'evards-black-tentacles': ['dex', false],
    'dominate-beast': ['wis', false], 'hold-monster': ['wis', false], 'cone-of-cold': ['con', true], 'insect-plague': ['con', true], cloudkill: ['con', true],
    'dominate-person': ['wis', false], seeming: ['cha', false], 'synaptic-static': ['int', true], 'wall-of-light': ['con', true], enervation: ['dex', false],
    immolation: ['dex', true], 'circle-of-death': ['con', true], 'otilukes-freezing-sphere': ['con', true], 'chain-lightning': ['dex', true],
    eyebite: ['wis', false], disintegrate: ['dex', false], sunbeam: ['con', true], 'mental-prison': ['int', false], 'flesh-to-stone': ['con', false],
    'mass-suggestion': ['wis', false], scatter: ['wis', false], 'investiture-of-wind': ['con', true], 'investiture-of-stone': ['dex', false],
    'investiture-of-ice': ['con', true], 'investiture-of-flame': ['dex', true], 'finger-of-death': ['con', true], 'prismatic-spray': ['dex', true],
    whirlwind: ['dex', true], 'fire-storm': ['dex', true], 'reverse-gravity': ['dex', false],
    'draconic-transformation': ['dex', true], 'incendiary-cloud': ['dex', true], earthquake: ['dex', true], 'dominate-monster': ['wis', false],
    sunburst: ['con', true], 'abi-dalzims-horrid-wilting': ['con', true], 'meteor-swarm': ['dex', true], 'mass-polymorph': ['wis', false],
    'psychic-scream': ['int', true], 'melfs-minute-meteors': ['dex', true],
  };
  for (const [id, [ab, half]] of Object.entries(save)) assert.deepEqual([byId(id).save.ab, !!byId(id).save.half], [ab, half], id);
  assert.deepEqual(byId('plane-shift').eff.acts[0].save, { ab: 'cha' }, 'изгнание касанием — потом, после атаки');
  // атаки заклинанием
  assert.equal(byId('vampiric-touch').atk, 'melee-spell');
  assert.equal(byId('crown-of-stars').atk, 'ranged-spell');
  assert.equal(byId('storm-sphere').atk, 'ranged-spell');
  assert.equal(byId('wall-of-light').atk, 'ranged-spell');
  assert.equal(byId('bigbys-hand').atk, 'melee-spell');
  assert.equal(byId('blade-of-disaster').atk, 'melee-spell');
  // без спасброска и урона
  for (const id of ['counterspell', 'fly', 'haste', 'dispel-magic', 'wish', 'time-stop', 'power-word-kill', 'power-word-pain']) assert.equal(rules.spells.get(id).save, undefined, id);
});

/** [время, дальность, компоненты, длительность, концентрация, ритуал] — по книге. */
const CAST = {
  counterspell: ['reaction', 60, 'S', 'inst', false, false], fireball: ['action', 150, 'VSM', 'inst', false, false],
  fly: ['action', 'touch', 'VSM', '10 min', true, false], haste: ['action', 30, 'VSM', '1 min', true, false],
  'hypnotic-pattern': ['action', 120, 'SM', '1 min', true, false], 'lightning-bolt': ['action', 'self', 'VSM', 'inst', false, false],
  'major-image': ['action', 120, 'VSM', '10 min', true, false], clairvoyance: ['10 min', '1 mi', 'VSM', '10 min', true, false],
  sending: ['action', 'unlimited', 'VSM', '1 round', false, false], 'phantom-steed': ['1 min', 30, 'VS', '1 h', false, true],
  tongues: ['action', 'touch', 'VM', '1 h', false, false], 'water-breathing': ['action', 30, 'VSM', '24 h', false, true],
  'water-walk': ['action', 30, 'VSM', '1 h', false, true], 'gaseous-form': ['action', 'touch', 'VSM', '1 h', true, false],
  'ashardalons-stride': ['bonus', 'self', 'VS', '1 min', true, false], 'thunder-step': ['action', 90, 'V', 'inst', false, false],
  'dimension-door': ['action', 500, 'V', 'inst', false, false], polymorph: ['action', 60, 'VSM', '1 h', true, false],
  banishment: ['action', 60, 'VSM', '1 min', true, false], stoneskin: ['action', 'touch', 'VSM', '1 h', true, false],
  'ice-storm': ['action', 300, 'VSM', 'inst', false, false], 'gate-seal': ['1 min', 60, 'VSM', '24 h', false, false],
  'death-ward': ['action', 'touch', 'VS', '8 h', false, false], 'hallucinatory-terrain': ['10 min', 300, 'VSM', '24 h', false, false],
  'cone-of-cold': ['action', 'self', 'VSM', 'inst', false, false], 'far-step': ['bonus', 'self', 'V', '1 min', true, false],
  'teleportation-circle': ['1 min', 10, 'VM', '1 round', false, false], 'rarys-telepathic-bond': ['action', 30, 'VSM', '1 h', false, true],
  mislead: ['action', 'self', 'S', '1 h', true, false], creation: ['1 min', 30, 'VSM', 'special', false, false],
  'globe-of-invulnerability': ['action', 'self', 'VSM', '1 min', true, false], 'tashas-otherworldly-guise': ['bonus', 'self', 'VSM', '1 min', true, false],
  'fizbans-platinum-shield': ['bonus', 60, 'VSM', '1 min', true, false], 'true-seeing': ['action', 'touch', 'VSM', '1 h', false, false],
  'mass-suggestion': ['action', 60, 'VM', '24 h', false, false], 'chain-lightning': ['action', 150, 'VSM', 'inst', false, false],
  scatter: ['action', 30, 'V', 'inst', false, false], 'arcane-gate': ['action', 500, 'VS', '10 min', true, false],
  teleport: ['action', 10, 'V', 'inst', false, false], etherealness: ['action', 'self', 'VS', 'upto 8 h', false, false],
  'finger-of-death': ['action', 60, 'VS', 'inst', false, false], 'dream-of-the-blue-veil': ['10 min', 20, 'VSM', '6 h', false, false],
  'draconic-transformation': ['bonus', 'self', 'VSM', '1 min', true, false], 'crown-of-stars': ['action', 'self', 'VS', '1 h', false, false],
  'reverse-gravity': ['action', 100, 'VSM', '1 min', true, false], 'power-word-stun': ['action', 60, 'V', 'inst', false, false],
  earthquake: ['action', 500, 'VSM', '1 min', true, false], 'incendiary-cloud': ['action', 150, 'VS', '1 min', true, false],
  demiplane: ['action', 60, 'S', '1 h', false, false], 'meteor-swarm': ['action', '1 mi', 'VS', 'inst', false, false],
  'time-stop': ['action', 'self', 'V', 'inst', false, false], gate: ['action', 60, 'VSM', '1 min', true, false],
  wish: ['action', 'self', 'V', 'inst', false, false], 'mass-polymorph': ['action', 120, 'VSM', '1 h', true, false],
  'psychic-scream': ['action', 90, 'S', 'inst', false, false], 'blade-of-disaster': ['bonus', 60, 'VS', '1 min', true, false],
};

test('время, дальность, компоненты, длительность, концентрация и ритуал по книге', () => {
  for (const [id, [time, range, comp, dur, conc, ritual]] of Object.entries(CAST)) {
    const r = byId(id);
    assert.deepEqual([r.time, r.range, r.comp, r.dur, !!r.conc, !!r.ritual], [time, range, comp, dur, conc, ritual], id);
  }
  assert.equal(byId('counterspell').when, 'see-cast');
  // заклинания с областью «на себя»
  assert.deepEqual(byId('fear').area, { shape: 'cone', size: 30 });
  assert.deepEqual(byId('lightning-bolt').area, { shape: 'line', size: 100, w: 5 });
  assert.deepEqual(byId('sunbeam').area, { shape: 'line', size: 60, w: 5 });
  assert.deepEqual(byId('fireball').area, { shape: 'sphere', size: 20 });
  assert.deepEqual(byId('meteor-swarm').area, { shape: 'sphere', size: 40 });
});

test('платные материальные компоненты и что из них расходуется', () => {
  /** @type {Record<string, any>} */
  const want = {
    clairvoyance: { gp: 100 }, 'incite-greed': { gp: 50 }, 'spirit-of-death': { gp: 400 }, stoneskin: { gp: 100, eat: true },
    'summon-aberration': { gp: 400 }, 'summon-construct': { gp: 400 }, 'greater-restoration': { gp: 100, eat: true },
    'summon-draconic-spirit': { gp: 500 }, 'teleportation-circle': { gp: 50, eat: true }, 'circle-of-death': { gp: 500 },
    'fizbans-platinum-shield': { gp: 500 }, 'tashas-otherworldly-guise': { gp: 500 }, 'true-seeing': { gp: 25, eat: true },
    'draconic-transformation': { gp: 500 }, 'plane-shift': { gp: 250 }, gate: { gp: 5000 }, 'gate-seal': {}, // без цены: сломанный ключ портала
   
    nondetection: { gp: 25, eat: true }, // черты (E8)
    revivify: { gp: 300, eat: true }, 'legend-lore': { gp: 250, eat: true }, // факультеты Стриксхейвена
  };
  const priced = spells.filter((s) => s.lvl >= 3 && s.mat).map((s) => s.id).sort();
  assert.deepEqual(priced, Object.keys(want).sort());
  // what — что за компонент словами (для сумки, C5); здесь сверяются цена и расход
  for (const [id, m] of Object.entries(want)) { const { what, ...mat } = byId(id).mat; assert.deepEqual(mat, m, id); if (what !== undefined) assert.ok(typeof what === 'string' && what, id); }
});

test('книги: откуда заклинание', () => {
  /** @type {Record<string, string>} */
  const book = {
    fireball: 'phb', counterspell: 'phb', 'melfs-minute-meteors': 'xge', 'tidal-wave': 'xge', 'thunder-step': 'xge', antagonize: 'bmt',
    'ashardalons-stride': 'ftd', 'intellect-fortress': 'tce', catnap: 'xge', 'enemies-abound': 'xge', 'incite-greed': 'ai',
    'raulothims-psychic-lance': 'ftd', 'summon-aberration': 'tce', 'summon-construct': 'tce', 'spirit-of-death': 'bmt',
    'gate-seal': 'paitm', 'synaptic-static': 'xge', 'wall-of-light': 'xge', enervation: 'xge', 'skill-empowerment': 'xge',
    'summon-draconic-spirit': 'ftd', 'tashas-otherworldly-guise': 'tce', 'fizbans-platinum-shield': 'ftd', 'investiture-of-flame': 'xge',
    'mental-prison': 'xge', scatter: 'xge', 'draconic-transformation': 'ftd', 'crown-of-stars': 'xge', 'power-word-pain': 'xge',
    'dream-of-the-blue-veil': 'tce', 'abi-dalzims-horrid-wilting': 'xge', 'psychic-scream': 'xge', 'blade-of-disaster': 'tce',
    'mass-polymorph': 'xge', wish: 'phb',
  };
  for (const [id, b] of Object.entries(book)) assert.equal(byId(id).book, b, id);
});

test('состояния и особые записи', () => {
  assert.deepEqual(byId('hypnotic-pattern').cond.map((/** @type {any} */ c) => c.id), ['charmed', 'incapacitated']);
  assert.deepEqual(byId('fear').cond[0], { id: 'frightened', dur: '1 min' });
  assert.deepEqual(byId('hold-monster').cond[0], { id: 'paralyzed', dur: '1 min' });
  assert.equal(byId('power-word-stun').cond[0].id, 'stunned');
  assert.equal(byId('sunburst').cond[0].id, 'blinded');
  assert.deepEqual(byId('fly').eff.mods, [{ k: 'speed.fly', v: 60 }]);
  assert.deepEqual(byId('haste').eff.mods.slice(0, 2), [{ k: 'ac', v: 2 }, { k: 'speed.mul', v: 2 }]);
  // «Огненная поступь»: скорость +20 и ещё +5 за круг выше третьего
  const stride = byId('ashardalons-stride').eff.mods[0].v;
  assert.deepEqual([3, 4, 5].map((slot) => evaluate(stride, { slot })), [20, 25, 30]);
});
