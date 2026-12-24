// Волшебные вещи: к чему они применимы по книге (тред «Сверить волшебные предметы с условиями правил», 2026-12-19).
// Продолжение attack-fits.test.js: кто может настроиться, каким спасброскам и чьим заклинаниям прибавка, с каким оружием
// и по какой цели лишняя кость урона, когда вещь работает (в руке, надета, просто при себе), концентрация заклинаний вещей.
// Каждая строка таблиц сверена с английским текстом вещи. Новая вещь с прибавкой к спасброскам, к заклинаниям или с лишней
// костью урона не пройдёт проверку покрытия, пока её не разберут и не впишут сюда.

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { rules2014 } from '../../rules/2014/index.js';
import { makeRules } from '../../engine/format/check.js';
import { checkHero } from '../../engine/format/hero.js';
import { apply } from '../../engine/core/apply.js';
import { derive } from '../../engine/core/derive.js';
import { rollInfo } from '../../engine/core/rolls.js';
import { FIXTURE } from '../../stand/sheet/fixture.js';

const real = rules2014();
/** @param {any[]} have @param {any[]} add */
const join = (have, add) => [...have, ...add.filter((x) => !have.some((h) => h.id === x.id))];
const rules = makeRules({ ...real, races: join(FIXTURE.races, real.races || []), backgrounds: join(real.backgrounds || [], FIXTURE.backgrounds), items: join(real.items || [], FIXTURE.items) });
const magic = real.items.filter((/** @type {any} */ x) => x.magic);
const rec = (/** @type {string} */ id) => rules.items.get(id);
const hero = () => { const h = structuredClone(FIXTURE.hero); h.bag.money = {}; h.bag.items = []; return h; };

/** @param {any} h @param {any} cmd */
const run = (h, cmd) => {
  const r = apply(h, cmd, rules);
  assert.equal(r.no, undefined, JSON.stringify(r.no));
  assert.deepEqual(checkHero(r.hero, rules), []);
  return r;
};
/** @param {any} h @param {string} id @param {{slot?:string, att?:boolean, loose?:boolean}} [o] loose — герой с другой расой: лист не сверяем */
const put = (h, id, o = {}) => {
  const go = (/** @type {any} */ hh, /** @type {any} */ cmd) => {
    if (!o.loose) return run(hh, cmd);
    const r = apply(hh, cmd, rules);
    assert.equal(r.no, undefined, JSON.stringify(r.no));
    return r;
  };
  const bs = rec(id)?.base;
  const base = bs?.of?.[0] ?? (bs?.cat === 'weapon' ? 'longsword' : undefined);
  let r = go(h, { t: 'item.add', id, ...(base ? { base } : {}) });
  const uid = r.out?.uid ?? r.hero.bag.items.at(-1).uid;
  if (o.slot) r = go(r.hero, { t: 'item.wear', uid, slot: o.slot });
  if (o.att) r = go(r.hero, { t: 'item.attune', uid, on: true });
  return { h: r.hero, uid };
};
const sheet = (/** @type {any} */ h) => derive(h, rules);
const atk = (/** @type {any} */ s, /** @type {string} */ uid) => s.attacks.find((/** @type {any} */ a) => a.uid === uid);
/** Ключи изменений вещи (после всех слоёв), с условием. @param {string} id @param {RegExp} re */
const keysOf = (id, re) => (rec(id).mods || []).filter((/** @type {any} */ m) => re.test(m.k)).map((/** @type {any} */ m) => `${m.k}${m.v !== undefined ? `=${m.v}` : ''}${m.if ? ` if ${m.if}` : ''}`).sort();

// ——— спасброски: каким прибавка (по книге) ———
/** @type {Record<string, string[]>} */
const SAVES = {
  'cloak-of-protection': ['save.all=1'], 'ring-of-protection': ['save.all=1'], 'netherese-ring-of-protection': ['save.all=1'],
  'robe-of-stars': ['save.all=1'], 'stone-of-good-luck': ['save.all=1'], 'luck-blade': ['save.all=1'], 'harkons-bite': ['save.all=1'],
  blackstaff: ['save.all=2'], 'staff-of-power': ['save.all=2'], 'wrought-iron-tower': ['save.all=2'],
  'leather-golem-armor': ['save.all=1 if vs:spell|magic'],
  // «+1 к спасброскам Интеллекта» и т. п. (было: ко всем)
  chronolometer: ['save.int=1'], 'dimensional-loop': ['save.str=1'], 'far-gear': ['save.cha=1'], 'rotor-of-return': ['save.con=1'],
  'timepiece-of-travel': ['save.dex=1'], 'wheel-of-stars': ['save.wis=1'], 'ioun-stone-self-preservation': ['save.int=1'],
  // камень Йоун жизненной силы: только спасброски от смерти
  'ioun-stone-of-vitality': ['save.death=1'],
};
test('спасброски: прибавка ровно к тем, что в книге (и ни одной вещи без разбора)', () => {
  const have = magic.filter((/** @type {any} */ x) => keysOf(x.id, /^save\.(all|str|dex|con|int|wis|cha|death)$/).length).map((/** @type {any} */ x) => x.id).sort();
  assert.deepEqual(have, Object.keys(SAVES).sort(), 'вещь с прибавкой к спасброскам не разобрана по книге');
  for (const [id, want] of Object.entries(SAVES)) assert.deepEqual(keysOf(id, /^save\.(all|str|dex|con|int|wis|cha|death)$/), want, id);
});

test('жезл бдительности: +1 к КД и спасброскам только в свете воткнутого жезла', () => {
  assert.deepEqual(keysOf('rod-of-alertness', /^save\./), []);
  const aura = rec('rod-of-alertness').acts.find((/** @type {any} */ a) => a.id === 'rod-of-alertness-aura');
  assert.equal(aura.cost, 'action');
  assert.deepEqual(aura.eff.mods.map((/** @type {any} */ m) => m.k).sort(), ['ac', 'save.all']);
});

test('камень Йоун жизненной силы: +1 к спасброску от смерти, а не к обычным', () => {
  const s0 = sheet(hero());
  const s = sheet(put(hero(), 'ioun-stone-of-vitality', { slot: 'main', att: true }).h);
  assert.equal(rollInfo(s, { kind: 'death' }).mod, rollInfo(s0, { kind: 'death' }).mod + 1);
  assert.equal(rollInfo(s, { kind: 'save', ab: 'con' }).mod, rollInfo(s0, { kind: 'save', ab: 'con' }).mod);
});

// ——— прибавка к заклинаниям: каким классам ———
/** all — заклинаниям любого класса героя. @type {Record<string, string>} */
const SPELLS = {
  ...Object.fromEntries([1, 2, 3].flatMap((n) => [
    [`plus-${n}-all-purpose-tool`, 'artificer'], [`plus-${n}-arcane-grimoire`, 'wizard'], [`plus-${n}-bloodwell-vial`, 'sorcerer'],
    [`plus-${n}-moon-sickle`, 'druid|ranger'], [`plus-${n}-rhythm-makers-drum`, 'bard'], [`plus-${n}-rod-of-the-pact-keeper`, 'warlock'],
    // «ваших заклинаний», без класса (было: только жреца и паладина)
    [`plus-${n}-amulet-of-the-devout`, 'all'], [`plus-${n}-fate-dealers-deck`, 'all'], [`plus-${n}-wand-of-the-war-mage`, 'all'],
  ])),
  'revelers-concertina': 'bard',
  // заклинательная характеристика Харизма
  'jesters-mask': 'bard|paladin|sorcerer|warlock',
  // добрый (злой) жрец или паладин
  'talisman-of-pure-good': 'cleric|paladin', 'talisman-of-ultimate-evil': 'cleric|paladin',
  // посохи и мантия: любые заклинания (было: только чародея, колдуна, волшебника или друида)
  blackstaff: 'all', 'staff-of-power': 'all', 'staff-of-the-magi': 'all', 'staff-of-the-woodlands': 'all', 'robe-of-the-archmagi': 'all',
  'accounting-and-valuation-of-all-things': 'all', 'amulet-of-the-inferno': 'all', radiance: 'all', 'shard-of-xeluan': 'all',
  'skyblinder-staff': 'all', 'staff-of-the-ivory-claw': 'all', 'voyager-staff': 'all',
};
test('прибавка к атаке и Сл заклинаний: каким классам, по книге', () => {
  const have = magic.filter((/** @type {any} */ x) => keysOf(x.id, /^spell\.(atk|dc)$/).length).map((/** @type {any} */ x) => x.id).sort();
  assert.deepEqual(have, Object.keys(SPELLS).sort(), 'вещь с прибавкой к заклинаниям не разобрана по книге');
  for (const [id, want] of Object.entries(SPELLS)) {
    for (const m of rec(id).mods.filter((/** @type {any} */ x) => /^spell\.(atk|dc)$/.test(x.k))) {
      assert.equal(m.if ? m.if.replace(/^cls:/, '') : 'all', want, `${id} ${m.k}`);
    }
  }
});

// ——— лишняя кость урона оружием: какая и по кому ———
/** [кость, вид, по какой цели (вопрос в лотке)]. @type {Record<string, [string, string, string?]>} */
const DICE = {
  'akmon-hammer-of-purphoros': ['3d10', 'fire'], 'dekella-bident-of-thassa': ['2d10', 'cold'], 'dragontooth-dagger': ['1d6', 'acid'],
  drown: ['1d8', 'cold'], 'dyrrns-tentacle-whip': ['1d6', 'psy'], 'fate-cutter-shears': ['1d6', 'force'], ironfang: ['1d8', 'snd'],
  'khrusor-spear-of-heliod': ['2d8', 'rad'], 'lash-of-immolation': ['1d6', 'fire'], 'mastix-whip-of-erebos': ['2d8', 'necro'],
  'ruins-wake-dormant': ['1d8', 'pierce'], 'sun-staff': ['1d8', 'fire'], tinderstrike: ['2d6', 'fire'], windvane: ['1d6', 'elec'],
  'crystal-blade': ['1d8', 'rad'], 'frost-brand': ['1d6', 'cold'], 'glimmering-moonbow': ['1d6', 'rad'], 'ruidium-weapon': ['2d6', 'psy'],
  'stygian-spear': ['2d6', 'poi'], hazirawn: ['2d6', 'necro'], 'wand-of-orcus': ['2d12', 'necro'], 'witchlight-vane': ['1d8', 'rad'],
  azuredge: ['2d6', 'rad', 'fiend|undead'], dawnbringer: ['1d8', 'rad', 'undead'], duskcrusher: ['1d8', 'rad', 'undead'],
  'flayer-slayer': ['1d12', 'slash', 'aberration'], nepenthe: ['2d10', 'rad', 'fiend|undead'], 'holy-avenger': ['2d10', 'rad', 'fiend|undead'],
  'sun-blade': ['1d8', 'rad', 'undead'], ruinblade: ['1d8', 'force', 'undead'], 'sword-of-kas': ['2d10', 'slash', 'undead'],
  waythe: ['2d6', 'slash', 'giant'], 'woodcutters-axe': ['2d6', 'slash', 'plant'], dragonlance: ['3d6', 'force', 'dragon'],
  'ranseur-of-torture': ['1d10', 'necro', 'good'], 'scourge-of-shadow': ['4d4', 'necro', 'good'], 'wrought-iron-tower': ['3d6', 'fire', 'good'],
  'gurts-greataxe': ['2d12', 'slash', 'human'],
};
test('лишняя кость урона: только этим оружием; по виду цели — кнопкой после попадания, не молча', () => {
  for (const [id, [d, t, target]] of Object.entries(DICE)) {
    const two = rec(id).weapon?.props?.includes('two-handed') || rec(id).base?.of?.some((/** @type {string} */ b) => rules.items.get(b)?.weapon?.props?.includes('two-handed'));
    const a = put(hero(), id, { slot: two ? 'both' : 'main' });
    // настроен (кто может настроиться — другая проверка)
    if (rec(id).magic.attune) a.h.bag.items.find((/** @type {any} */ x) => x.uid === a.uid).att = true;
    const b = put(a.h, 'dagger', { slot: two ? undefined : 'off' });
    const s = sheet(b.h);
    const row = atk(s, a.uid);
    assert.ok(row, `${id}: нет строки атаки`);
    const ex = (row.extra || []).map((/** @type {any} */ x) => `${x.d} ${x.t}`);
    if (target) {
      assert.ok(!ex.includes(`${d} ${t}`), `${id}: по любой цели нельзя`);
      const foe = rec(id).acts.find((/** @type {any} */ x) => x.id === `${id}-foe`);
      assert.deepEqual([foe?.dmg, foe?.when, String(foe?.if).includes(`target:${target}`)], [[{ d, t }], 'my-hit', true], `${id}: кнопка «${target}»`);
    } else assert.ok(ex.includes(`${d} ${t}`), `${id}: ${ex}`);
    assert.ok(!(atk(s, b.uid)?.extra || []).some((/** @type {any} */ x) => x.from === id), `${id}: кинжал не получает`);
  }
});

test('Уэлм: 1к8 брошенным, по великану ещё 1к8; вблизи — ничего', () => {
  const m = rec('whelm').mods.filter((/** @type {any} */ x) => x.k === 'dmg.dice.weapon');
  assert.deepEqual(m.map((/** @type {any} */ x) => x.if), ['with:whelm & atk:throw']);
  assert.equal(rec('whelm').acts.find((/** @type {any} */ x) => x.id === 'whelm-foe').if, 'with:whelm & atk:throw & target:giant');
});

// ——— вещь бьёт как оружие ———
test('жезл власти, жезл Оркуса, флюгер, жезл семи частей бьют как булава или посох +3; мушкет и пистоль — своё оружие', () => {
  for (const [id, d] of [['rod-of-lordly-might', '1d6'], ['wand-of-orcus', '1d6'], ['witchlight-vane', '1d6'], ['rod-of-seven-parts', '1d6'], ['lucent-destroyer', '1d12'], ['thunderbuss', '1d10']]) {
    const two = rec(id).weapon?.props?.includes('two-handed');
    const a = put(hero(), id, { slot: two ? 'both' : 'main' });
    if (rec(id).magic.attune) a.h.bag.items.find((/** @type {any} */ x) => x.uid === a.uid).att = true;
    const plain = put(hero(), 'mace', { slot: 'main' });
    const row = atk(sheet(a.h), a.uid);
    assert.ok(row, id);
    assert.ok(String(row.dmg).startsWith(d), `${id}: ${row.dmg}`);
    if (!['lucent-destroyer', 'thunderbuss'].includes(id)) assert.equal(row.hit, atk(sheet(plain.h), plain.uid).hit + 3, id);
  }
  assert.equal(rec('lucent-destroyer').weapon.range, 'ranged');
  assert.ok(!rec('thunderbuss').base, 'пистоль — не «любое оружие»');
});

// ——— кто может настроиться ———
/** @param {Partial<{race:string, sub:string, align:string, cls:string}>} o */
const who = (o) => {
  const h = hero();
  if (o.race) { h.build.race = o.race; delete h.build.sub; }
  if (o.sub) h.build.sub = o.sub;
  if (o.align) h.who = { ...h.who, align: o.align };
  return h;
};
/** @param {any} h @param {string} id */
const attune = (h, id) => {
  const r0 = apply(h, { t: 'item.add', id, ...(rec(id).base?.of?.[0] ? { base: rec(id).base.of[0] } : {}) }, rules);
  const uid = r0.out?.uid ?? r0.hero.bag.items.at(-1).uid;
  const r = apply(r0.hero, { t: 'item.attune', uid, on: true }, rules);
  return r.no ? r.no.code : 'ok';
};
test('настройка: раса, мировоззрение, вид существа, заклинатель — как в книге', () => {
  // молот дварфов: только дварф (любой разновидности)
  assert.equal(attune(who({ race: 'dwarf', sub: 'hill' }), 'dwarven-thrower'), 'ok');
  assert.equal(attune(who({ race: 'human' }), 'dwarven-thrower'), 'who');
  // меч лунного света: эльф или полуэльф, нейтрально-добрый
  assert.equal(attune(who({ race: 'elf', sub: 'high', align: 'ng' }), 'moonblade'), 'ok');
  assert.equal(attune(who({ race: 'elf', sub: 'high', align: 'ce' }), 'moonblade'), 'who');
  assert.equal(attune(who({ race: 'human', align: 'ng' }), 'moonblade'), 'who');
  // Оркорез: дварф, воин или паладин — и добрый
  assert.equal(attune(who({ race: 'dwarf', sub: 'hill', align: 'lg' }), 'orcsplitter'), 'ok');
  assert.equal(attune(who({ race: 'dwarf', sub: 'hill', align: 'le' }), 'orcsplitter'), 'who');
  // мировоззрение не записано: решает игрок, ядро не мешает
  const free = who({ race: 'dwarf', sub: 'hill' });
  delete free.who.align;
  assert.equal(attune(free, 'orcsplitter'), 'ok');
  // Талисман чистого добра: только доброе существо
  assert.equal(attune(who({ align: 'ce' }), 'talisman-of-pure-good'), 'who');
  // ножницы теней: фея или заклинатель
  assert.equal(attune(who({ race: 'fairy' }), 'scissors-of-shadow-snipping'), 'ok');
  // окаменевшее яйцо грунга: только заклинатель
  assert.equal(rec('petrified-grung-egg').magic.by.caster, true);
  // метка расы: очки поиска — человек или полуорк с меткой Поиска
  assert.equal(attune(who({ race: 'human-mark-finding' }), 'finders-goggles'), 'ok');
  assert.equal(attune(who({ race: 'human' }), 'finders-goggles'), 'who');
});
/** Вещи с условием настройки, которое ядро проверяет (остальные условия словами: псионик). */
const BY_KEYS = ['dwarven-thrower', 'elven-thrower', 'whelm', 'moonblade', 'orcsplitter', 'fane-eater', 'docent', 'wand-sheath', 'armblade',
  'finders-goggles', 'keycharm', 'scribes-pen', 'blade-of-broken-mirrors-dormant', 'circlet-of-human-perfection', 'maddgoths-helm', 'shield-guardian-amulet',
  'lords-ensemble', 'propeller-helm', 'scissors-of-shadow-snipping', 'petrified-grung-egg', 'black-crystal-tablet', 'helm-of-devil-command', 'psi-crystal',
  'blackrazor', 'book-of-exalted-deeds', 'dawnbringer', 'heretic', 'infernal-tack', 'snicker-snack', 'steel', 'talisman-of-pure-good', 'talisman-of-ultimate-evil',
  ...['answerer', 'back-talker', 'concluder', 'last-quip', 'rebutter', 'replier', 'retorter', 'scather', 'squelcher'].map((s) => `sword-of-answering-${s}`),
  ...['azorius', 'boros', 'dimir', 'golgari', 'gruul', 'izzet', 'orzhov', 'rakdos', 'selesnya', 'simic'].map((g) => `${g}-keyrune`)];
test('настройка: у каждой вещи с особым условием оно записано для ядра', () => {
  for (const id of BY_KEYS) {
    const by = rec(id).magic.by || {};
    assert.ok(['race', 'type', 'bg', 'skill', 'lang', 'int', 'align', 'size', 'caster'].some((k) => by[k] !== undefined), id);
  }
});

// ——— когда вещь работает ———
test('руны великанов работают просто при себе, а не надетыми', () => {
  for (const id of ['claw-of-the-wyrm-rune', 'ingot-of-the-skold-rune', 'opal-of-the-ild-rune', 'orb-of-the-stein-rune', 'orb-of-the-veil', 'shard-of-the-ise-rune', 'shard-of-xeluan']) {
    assert.equal(rec(id).when, 'carried', id);
  }
  const s0 = sheet(hero());
  const s = sheet(put(hero(), 'ingot-of-the-skold-rune', { att: true }).h);
  assert.equal(s.ac, s0.ac + 1, 'слиток в сумке даёт +1 к КД');
});

test('защитник: +3 к атаке, а в КД — только выбором в свой ход', () => {
  const a = put(hero(), 'defender', { slot: 'main', att: true });
  const s0 = sheet(a.h);
  const plain = put(hero(), 'longsword', { slot: 'main' });
  assert.equal(s0.ac, sheet(plain.h).ac, 'без выбора КД как без меча');
  const act = s0.acts.find((/** @type {any} */ x) => x.item === a.uid && x.id === 'defender-ac2');
  assert.ok(act);
  const s = sheet(run(a.h, { t: 'use', act: act.id }).hero);
  assert.equal(s.ac, s0.ac + 2);
  assert.equal(atk(s, a.uid).hit, atk(s0, a.uid).hit - 2);
});

test('кинжал истинного льда: +3 к КД только во второй руке, вместе с оружием в основной', () => {
  assert.deepEqual(keysOf('true-ice-shards-dagger', /^ac$/), ['ac=3 if wield:dual']);
});

test('пояс дварфов: сопротивление яду и преимущество против яда только не дварфу', () => {
  const d = sheet(put(who({ race: 'dwarf', sub: 'hill' }), 'belt-of-dwarvenkind', { slot: 'main', att: true, loose: true }).h);
  const h = sheet(put(who({ race: 'human' }), 'belt-of-dwarvenkind', { slot: 'main', att: true, loose: true }).h);
  const res = (/** @type {any} */ s) => (s.defense.res || []).filter((/** @type {any} */ t) => t === 'poi').length > 0 && (s.defense.src['res.poi'] || []).some((/** @type {any} */ x) => x.id === 'belt-of-dwarvenkind');
  assert.equal(res(h), true);
  assert.equal(res(d), false);
});

test('пространственная петля: тёмное зрение 60, а если уже есть — +30', () => {
  const human = sheet(put(who({ race: 'human' }), 'dimensional-loop', { slot: 'main', att: true, loose: true }).h);
  assert.equal(human.senses.darkvision, 60);
  const dwarf = sheet(put(who({ race: 'dwarf', sub: 'hill' }), 'dimensional-loop', { slot: 'main', att: true, loose: true }).h);
  assert.equal(dwarf.senses.darkvision, 90);
});

// ——— кнопки вещей: на какой урон, по кому ———
test('татуировки поглощения и сферы защиты: реакция только на свой вид урона', () => {
  const act = (/** @type {string} */ item, /** @type {string} */ id) => rec(item).acts.find((/** @type {any} */ a) => a.id === id);
  for (const [en, t] of [['acid', 'acid'], ['cold', 'cold'], ['fire', 'fire'], ['force', 'force'], ['lightning', 'elec'], ['necrotic', 'necro'], ['poison', 'poi'], ['psychic', 'psy'], ['radiant', 'rad'], ['thunder', 'snd']]) {
    assert.equal(act(`${en}-absorbing-tattoo`, `${en}-absorbing-tattoo-m1`).if, `type:${t}`, en);
  }
  assert.equal(act('orb-of-shielding-kythrian-skarn', 'orb-of-shielding-kythrian-skarn-l1').if, 'type:acid|poi');
  for (const [item, id, want] of [['mace-of-disruption', 'mace-of-disruption-l1', 'target:fiend|undead'], ['saints-thighbone', 'saints-thighbone-l1', 'target:fiend|undead'], ['sling-of-giant-felling', 'sling-of-giant-felling-l1', 'target:giant']]) {
    assert.ok(String(act(item, id).if).includes(want), item);
  }
});

// ——— концентрация ———
test('заклинание из вещи без концентрации, когда книга так говорит', () => {
  /** @type {Array<[string, string, string?]>} */
  const NO_CONC = [
    ['shield-of-the-hidden-lord', 'shield-of-the-hidden-lord-cast-wall-of-fire', '1 min'], ['wrought-iron-tower', 'wrought-iron-tower-cast-searing-smite', '1 min'],
    ['crown-of-the-wrath-bringer', 'crown-of-the-wrath-bringer-cast-fear', '1 min'], ['armor-of-safeguarding', 'armor-of-safeguarding-cast-beacon-of-hope', '1 min'],
    ['ring-of-obscuring', 'ring-of-obscuring-cast-fog-cloud', '1 min'], ['balloon-pack', 'balloon-pack-cast-levitate', '10 min'],
    ['bigbys-beneficent-bracelet', 'bigbys-beneficent-bracelet-cast-bigbys-hand'], ['far-gear', 'far-gear-cast-conjure-celestial'],
    ['crystal-ball-of-mind-reading', 'crystal-ball-of-mind-reading-b2'], ['crystal-ball-of-telepathy', 'crystal-ball-of-telepathy-cast-suggestion'],
  ];
  for (const [item, id, dur] of NO_CONC) {
    const a = rec(item).acts.find((/** @type {any} */ x) => x.id === id);
    assert.equal(a.noConc, true, id);
    assert.equal(a.spellDur, dur, id);
  }
  // на деле: корона Несущего гнев — Ужас на минуту без концентрации
  const s = put(hero(), 'crown-of-the-wrath-bringer', { slot: 'main', att: true });
  const r = apply(s.h, { t: 'use', act: 'crown-of-the-wrath-bringer-cast-fear', opts: { spell: {} } }, rules);
  assert.equal(r.no, undefined, JSON.stringify(r.no));
  assert.equal(r.hero.state.conc ?? null, null, 'концентрации нет');
  const w = (r.hero.state.act || []).find((/** @type {any} */ x) => x.id === 'fear');
  assert.ok(w && w.left === '1 min' && !w.conc, JSON.stringify(w));
});
