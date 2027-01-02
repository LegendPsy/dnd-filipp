// Черты 2014 (тред E8): 105 черт из 11 книг. Цифры переписаны руками из английских книг,
// названия сверены со списком dnd.su (проектная папка «база-черт»). Здесь же — что ядро считает с чертой.

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { checkRules, makeRules } from '../../engine/format/check.js';
import { checkHero } from '../../engine/format/hero.js';
import { derive } from '../../engine/core/derive.js';
import { rules2014 } from '../../rules/2014/index.js';
import { feats } from '../../rules/2014/feats/index.js';
import { blankSorcerer } from './helpers.js';

const bundle = rules2014();
const rules = makeRules(bundle);
const byId = (/** @type {string} */ id) => feats.find((f) => f.id === id);

test('черты: 105 штук, по книгам, id не повторяются, проверка формата чистая', () => {
  assert.equal(feats.length, 105);
  assert.equal(new Set(feats.map((f) => f.id)).size, 105);
  /** @type {Record<string, number>} */
  const books = {};
  for (const f of feats) books[f.book] = (books[f.book] || 0) + 1;
  assert.deepEqual(books, { phb: 42, xge: 15, tce: 15, ftd: 3, erlw: 2, mtf: 1, bmt: 1, scc: 2, bgg: 8, dsotdq: 9, sato: 7 });
  const errs = checkRules(rules2014()).filter((e) => /^feat |^background /.test(e));
  assert.deepEqual(errs, []);
});

test('черты: какие характеристики поднимают (+1) — по книгам', () => {
  // полуторные черты: id → из чего выбрать +1
  /** @type {Record<string, string>} */
  const ASI = {
    actor: 'cha', athlete: 'str dex', durable: 'con', 'heavily-armored': 'str', 'heavy-armor-master': 'str', 'keen-mind': 'int',
    'lightly-armored': 'str dex', linguist: 'int', 'moderately-armored': 'str dex', observant: 'int wis', resilient: 'str dex con int wis cha',
    'tavern-brawler': 'str con', 'weapon-master': 'str dex',
    'dragon-fear': 'str con cha', 'dragon-hide': 'str con cha', 'dwarven-fortitude': 'con', 'elven-accuracy': 'dex int wis cha', 'fade-away': 'dex int',
    'fey-teleportation': 'int cha', 'flames-of-phlegethos': 'int cha', 'infernal-constitution': 'con', 'orcish-fury': 'str con',
    'second-chance': 'dex con cha', 'squat-nimbleness': 'str dex',
    chef: 'con wis', crusher: 'str con', 'fey-touched': 'int wis cha', gunner: 'dex', piercer: 'str dex', 'shadow-touched': 'int wis cha',
    'skill-expert': 'str dex con int wis cha', slasher: 'str dex', telekinetic: 'int wis cha', telepathic: 'int wis cha',
    'gift-of-the-gem-dragon': 'int wis cha', 'aberrant-dragonmark': 'con', 'revenant-blade': 'str dex',
    'ember-of-the-fire-giant': 'str con wis', 'fury-of-the-frost-giant': 'str con wis', 'guile-of-the-cloud-giant': 'str con cha',
    'keenness-of-the-stone-giant': 'str con wis', 'soul-of-the-storm-giant': 'str wis cha', 'vigor-of-the-hill-giant': 'str con wis',
    'knight-of-the-crown': 'str dex con', 'knight-of-the-rose': 'con wis cha', 'knight-of-the-sword': 'int wis cha',
    'agent-of-order': 'str dex con int wis cha', 'baleful-scion': 'str dex con int wis cha', 'cohort-of-chaos': 'str dex con int wis cha',
    'outlands-envoy': 'str dex con int wis cha', 'righteous-heritor': 'str dex con int wis cha',
  };
  for (const f of feats) {
    if (ASI[f.id]) assert.deepEqual([f.asi?.from.join(' '), f.asi?.n], [ASI[f.id], 1], f.id);
    else assert.equal(f.asi, undefined, f.id);
  }
});

test('черты: требования по книгам', () => {
  // 4 уровень персонажа
  const lvl4 = feats.filter((f) => f.pre?.lvl === 4).map((f) => f.id).sort();
  assert.deepEqual(lvl4, [
    'adept-of-the-black-robes', 'adept-of-the-red-robes', 'adept-of-the-white-robes', 'agent-of-order', 'baleful-scion', 'cartomancer', 'cohort-of-chaos',
    'divinely-favored', 'ember-of-the-fire-giant', 'fury-of-the-frost-giant', 'guile-of-the-cloud-giant', 'keenness-of-the-stone-giant',
    'knight-of-the-crown', 'knight-of-the-rose', 'knight-of-the-sword', 'outlands-envoy', 'planar-wanderer', 'righteous-heritor',
    'soul-of-the-storm-giant', 'strixhaven-mascot', 'vigor-of-the-hill-giant',
  ]);
  // значение характеристики 13
  assert.deepEqual(byId('defensive-duelist').pre, { score: { dex: 13 } });
  assert.deepEqual(byId('grappler').pre, { score: { str: 13 } });
  assert.deepEqual(byId('inspiring-leader').pre, { score: { cha: 13 } });
  assert.deepEqual(byId('skulker').pre, { score: { dex: 13 } });
  assert.deepEqual(byId('ritual-caster').pre, { any: [{ int: 13 }, { wis: 13 }] });
  // владение доспехами
  assert.equal(byId('heavily-armored').pre.prof, 'armor.medium');
  assert.equal(byId('heavy-armor-master').pre.prof, 'armor.heavy');
  assert.equal(byId('medium-armor-master').pre.prof, 'armor.medium');
  assert.equal(byId('moderately-armored').pre.prof, 'armor.light');
  // умение накладывать заклинания
  for (const id of ['elemental-adept', 'spell-sniper', 'war-caster']) assert.equal(byId(id).pre.cast, true, id);
  // а здесь книга требует само умение класса: заклинания от расы не в счёт (иначе Картоманту-монаху не из чего выбрать список)
  for (const id of ['eldritch-adept', 'metamagic-adept', 'cartomancer']) assert.ok(byId(id).pre.has.includes('pact-magic') && byId(id).pre.has.includes('spellcasting-ek'), id);
  assert.ok(byId('rune-shaper').pre.or[0].has.includes('spellcasting-wizard'));
  for (const x of byId('cartomancer').pre.has) assert.ok(x === 'pact-magic' || /^spellcasting-/.test(x));
  // расы «Занатара»
  assert.deepEqual(byId('drow-high-magic').pre, { race: ['elf'], sub: ['drow'] });
  assert.deepEqual(byId('squat-nimbleness').pre, { or: [{ race: ['dwarf'] }, { size: ['small'] }] });
  assert.deepEqual(byId('svirfneblin-magic').pre, { race: ['deep-gnome'] });
  // цепочки черт
  assert.deepEqual(byId('ember-of-the-fire-giant').pre.has, ['giant-strike-fire']);
  assert.deepEqual(byId('knight-of-the-rose').pre.has, ['squire-of-solamnia']);
  assert.deepEqual(byId('adept-of-the-white-robes').pre.has, ['high-sorcery-solinari']);
});

/** Числа черты без слов-напоминаний (say.*): у слов своя проверка, says.test.js. @param {string} id */
const numsOf = (id) => byId(id).mods.filter((/** @type {any} */ m) => !m.k.startsWith('say.'));

test('черты: цифры умений по книгам', () => {
  assert.deepEqual(numsOf('alert'), [{ k: 'init', v: 5 }, { k: 'immune.surprised' }]); // в сознании не застать врасплох
  assert.deepEqual(numsOf('mobile'), [{ k: 'speed.walk.add', v: 10 }]);
  assert.deepEqual(numsOf('tough'), [{ k: 'hp.max', v: '2 * lvl' }]);
  assert.deepEqual(byId('lucky').res, [{ id: 'luck-points', n: 'Очки удачи', max: 3, on: 'long' }]);
  assert.equal(byId('heavy-armor-master').mods[0].v, -3);
  assert.equal(byId('dragon-hide').mods[0].v, '13 + mod.dex');
  assert.equal(byId('healer').acts[0].heal, '1d6 + 4 + n'); // n — всего костей хитов у раненого
  assert.equal(byId('inspiring-leader').acts[0].thp, 'lvl + mod.cha');
  assert.equal(byId('gift-of-the-gem-dragon').acts[0].dmg[0].d, '2d8');
  assert.equal(byId('ember-of-the-fire-giant').acts[0].dmg[0].d, '1d8 + pb');
  assert.equal(byId('keenness-of-the-stone-giant').acts[0].dmg[0].d, '1d10');
  assert.equal(byId('baleful-scion').acts[0].dmg[0].d, '1d6 + pb');
  assert.equal(byId('agent-of-order').acts[0].dmg[0].d, '1d8');
  assert.equal(byId('martial-adept').res[0].die, 6);
  assert.equal(byId('metamagic-adept').res[0].max, 2);
  const strikes = byId('strike-of-the-giants').choose[0].from.opts.map((/** @type {any} */ o) => `${o.id}:${o.acts[0].dmg[0].d}`);
  assert.deepEqual(strikes, ['giant-strike-cloud:1d4', 'giant-strike-fire:1d10', 'giant-strike-frost:1d6', 'giant-strike-hill:1d6', 'giant-strike-stone:1d6', 'giant-strike-storm:1d6']);
});

// ——— что считает ядро ———

/** Вариант человека 1 уровня (чародей) с чертой. @param {any} feat @param {Record<string, any>} [more] */
const human = (feat, more = {}) => {
  const h = blankSorcerer('wild-magic');
  h.build.race = 'human-variant';
  h.build.picks = { 'variant-human-asi': { cha: 1, con: 1 }, 'variant-human-feat': feat, 'variant-human-skill': 'arcana', 'variant-human-language': 'elvish', ...more };
  h.build.lv = [{ cls: 'sorcerer', hp: 'max', picks: { 'sorcerer-cantrips': ['light', 'prestidigitation', 'ray-of-frost', 'shocking-grasp'], 'sorcerer-spells': ['magic-missile', 'shield'] } }];
  return h;
};
/** @param {any} h */
const errs = (h) => checkHero(h, rules).filter((/** @type {string} */ e) => /^build\.(race|picks)/.test(e));

test('Устойчивый: +1 к выбранной характеристике и владение её спасброском', () => {
  const h = human({ feat: 'resilient', ab: { con: 1 } });
  assert.deepEqual(errs(h), []);
  const s = derive(h, rules);
  assert.equal(s.scores.con, 16);
  assert.ok(s.prof.saves.includes('con'));
  assert.ok(s.prof.saves.includes('cha'), 'спасбросок класса на месте');
  assert.ok(!s.prof.saves.includes('wis'));
});

test('Бдительный, Подвижный, Крепкий: инициатива, скорость, хиты', () => {
  const base = derive(human('skilled', { 'skilled-pick': ['skilled-pick-history', 'skilled-pick-insight', 'skilled-pick-thieves-tools'] }), rules);
  const alert = derive(human('alert'), rules);
  assert.equal(alert.init - base.init, 5);
  assert.equal(derive(human('mobile'), rules).speed.walk - base.speed.walk, 10);
  assert.equal(derive(human('tough'), rules).hp.max - base.hp.max, 2);
  assert.ok(base.prof.skills.includes('history') && base.prof.tools.includes('thieves-tools'), 'Одарённый: навыки и инструмент');
});

test('Тронутый феями: «Туманный шаг» и выбранное заклинание на поднятой характеристике, раз в день без ячейки', () => {
  const h = human({ feat: 'fey-touched', ab: { wis: 1 } }, { 'fey-touched-spell': 'charm-person' });
  assert.deepEqual(errs(h), []);
  const s = derive(h, rules);
  const misty = s.spells.find((/** @type {any} */ x) => x.id === 'misty-step');
  assert.equal(misty.ab, 'wis');
  assert.equal(misty.how, 'innate');
  const charm = s.spells.find((/** @type {any} */ x) => x.id === 'charm-person' && x.by === 'fey-touched-spell');
  assert.equal(charm.ab, 'wis');
  assert.equal(charm.how, 'innate');
  assert.equal(s.res['misty-step'].max, 1);
  assert.equal(s.res['charm-person'].max, 1);
  // не той школы — нельзя
  assert.ok(errs(human({ feat: 'fey-touched', ab: { wis: 1 } }, { 'fey-touched-spell': 'magic-missile' })).some((e) => e.includes('не той школы')));
});

test('Посвящённый в магию: класс задаёт список и характеристику', () => {
  const h = human('magic-initiate', {
    'magic-initiate-class': 'magic-initiate-warlock',
    'magic-initiate-warlock-cantrips': ['chill-touch', 'minor-illusion'],
    'magic-initiate-warlock-spell': 'hex',
  });
  assert.deepEqual(errs(h), []);
  const s = derive(h, rules);
  const touch = s.spells.find((/** @type {any} */ x) => x.id === 'chill-touch');
  assert.equal(touch.ab, 'cha');
  assert.equal(touch.how, 'cantrip');
  assert.equal(s.spells.find((/** @type {any} */ x) => x.id === 'hex').how, 'innate');
  assert.equal(s.res.hex.max, 1);
  // заклинание не того списка
  const bad = human('magic-initiate', { 'magic-initiate-class': 'magic-initiate-warlock', 'magic-initiate-warlock-cantrips': ['chill-touch', 'fire-bolt'], 'magic-initiate-warlock-spell': 'hex' });
  assert.ok(errs(bad).some((e) => e.includes('fire-bolt')));
});

test('Телекинетик: Сл толчка от поднятой характеристики', () => {
  const h = human({ feat: 'telekinetic', ab: { cha: 1 } });
  assert.deepEqual(errs(h), []);
  const s = derive(h, rules);
  assert.equal(s.spells.find((/** @type {any} */ x) => x.id === 'mage-hand' && x.by === 'telekinetic').ab, 'cha');
});

test('требования: раса, разновидность, размер, «или»', () => {
  assert.ok(errs(human('drow-high-magic')).some((e) => e.includes('не выполнено требование')));
  assert.ok(errs(human({ feat: 'squat-nimbleness', ab: { dex: 1 } }, { 'squat-nimbleness-skill': 'athletics' })).some((e) => e.includes('не выполнено требование')));
  assert.ok(errs(human('grappler')).some((e) => e.includes('не выполнено требование')), 'Сила 8 меньше 13');
  // своё происхождение (Маленький размер) годится для «Приземистой ловкости»
  const h = blankSorcerer('wild-magic');
  h.house.opt.origin = true;
  h.build.race = 'custom-lineage';
  h.build.lv = human('alert').build.lv;
  const lineage = bundle.races.find((/** @type {any} */ r) => r.id === 'custom-lineage');
  assert.equal(lineage.size, 'small');
  const featChoice = [...(lineage.choose || []), ...(lineage.feats || []).flatMap((/** @type {any} */ f) => f.choose || [])].find((/** @type {any} */ c) => c.from?.feats);
  h.build.picks = { [featChoice.id]: { feat: 'squat-nimbleness', ab: { dex: 1 } }, 'squat-nimbleness-skill': 'acrobatics' };
  assert.ok(!checkHero(h, rules).some((e) => e.includes('squat-nimbleness') && e.includes('требование')), checkHero(h, rules).join('\n'));
});

test('предыстории: черты-подарки стали выбором черты', () => {
  const ids = ['giant-foundling', 'rune-carver', 'rewarded', 'ruined', 'planar-philosopher', 'gate-warden', 'astral-drifter', 'wildspacer', 'mage-of-high-sorcery', 'knight-of-solamnia', 'witherbloom-student', 'quandrix-student', 'lorehold-student', 'prismari-student', 'silverquill-student'];
  for (const id of ids) {
    const bg = bundle.backgrounds.find((/** @type {any} */ b) => b.id === id);
    const pick = (bg.feats || []).flatMap((/** @type {any} */ f) => f.choose || []).find((/** @type {any} */ c) => c.from?.feats);
    assert.ok(pick, id);
    for (const f of pick.from.feats) assert.ok(rules.feats.has(f), `${id}: ${f}`);
  }
});
