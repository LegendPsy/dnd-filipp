// Реакции и свойства «когда вы накладываете заклинание» по книгам (сверка 2026-12-24, часть 7 очереди):
// на какое событие откликаются, к чему применимы и чем платят. Ожидания выписаны руками из английских изданий
// (PHB 2014, XGE, TCE, EGW, SCC, DMG, FTD, BMT, BGG, CRCotN, GGR, WDMM), а не из данных приложения.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { rules2014 } from '../../rules/2014/index.js';
import { makeRules } from '../../engine/format/check.js';
import { apply } from '../../engine/core/apply.js';
import { derive } from '../../engine/core/derive.js';
import { offers } from '../../engine/core/offers.js';
import { blankSorcerer } from './helpers.js';

const rules = makeRules(rules2014());

/** Команды подряд; отказ — ошибка. vals — что выпадет. @param {any} h @param {any[]} cmds @param {number[]} [vals] */
function run(h, cmds, vals = []) {
  let i = 0;
  /** @type {any} */
  let r = { hero: h };
  for (const cmd of cmds) {
    r = apply(r.hero, cmd, rules, { src: () => (vals[i++] ?? 5) - 1 });
    assert.equal(r.no, undefined, `${JSON.stringify(cmd)}: ${r.no?.n}`);
  }
  return r;
}
const no = (/** @type {any} */ h, /** @type {any} */ cmd) => apply(h, cmd, rules, { src: () => 0 }).no;
const offer = (/** @type {any} */ h, /** @type {any} */ ev, /** @type {string} */ id) => offers(h, ev, rules).list.find((x) => x.id === id);
const actOf = (/** @type {string} */ id) => rules.acts.get(id)?.a;
const FOE_TURN = [{ t: 'fight.start' }, { t: 'turn.start' }, { t: 'turn.end' }];

/** Чародей 5 уровня: Волна огня, Волшебная стрела, Поглощение стихий, Щит. */
function sorcerer() {
  const h = blankSorcerer('wild-magic');
  h.build.lv = Array.from({ length: 5 }, (_, i) => ({ cls: 'sorcerer', hp: i ? 'avg' : 'max', picks: i ? {} : { 'sorcerer-spells': ['burning-hands', 'magic-missile', 'absorb-elements', 'shield'] } }));
  h.state.hp.cur = derive(h, rules).hp.max;
  return h;
}

/**
 * Чародей с вещью: взята, надета, настроена (кто может настроиться, проверяет items-fits.test.js).
 * @param {string} id @param {{slot?: string, base?: string}} [o]
 */
function withItem(id, o = {}) {
  const h = sorcerer();
  const of = rules.items.get(id)?.base?.of?.[0];
  let r = run(h, [{ t: 'item.add', id, ...(o.base || of ? { base: o.base || of } : {}) }]);
  const uid = r.out?.uid ?? r.hero.bag.items.at(-1).uid;
  Object.assign(r.hero.bag.items.at(-1), { ...(o.slot ? { eq: o.slot } : {}), att: true });
  r.hero.state.hp.cur = derive(r.hero, rules).hp.max;
  r.hero.state.hp.temp = 0;
  return { h: r.hero, uid };
}

// ——— окно «Меня ранили»: вид атаки не назван ———

test('ответ на рукопашное попадание предлагается, даже если не сказано, что ударили вблизи: с вопросом', () => {
  const { h } = withItem('shield-of-the-uven-rune', { slot: 'off' });
  const ID = 'shield-of-the-uven-rune-r1';
  const unknown = offer(h, { t: 'hit' }, ID);
  assert.equal(unknown?.can, true);
  assert.deepEqual(unknown.ask, ['рукопашная атака']);
  assert.equal(offer(h, { t: 'hit', atk: ['melee', 'weapon'] }, ID)?.ask, undefined);
  assert.equal(offer(h, { t: 'hit', atk: ['ranged', 'weapon'] }, ID), undefined);
});

test('Поглощение стихий без названного вида урона — с вопросом; дробящему урону не предлагается', () => {
  const h = sorcerer();
  const any = offer(h, { t: 'damage', n: 5 }, 'absorb-elements');
  assert.equal(any?.ask?.length, 1);
  assert.equal(offer(h, { t: 'damage', n: 5, type: 'fire' }, 'absorb-elements')?.ask, undefined);
  assert.equal(offer(h, { t: 'damage', n: 5, type: 'blunt' }, 'absorb-elements'), undefined);
});

test('реакции к чужому броску атаки предлагаются, когда попали по вам: удачу врага меняют до урона', () => {
  for (const id of ['bend-luck', 'cosmic-omen-woe', 'cutting-words', 'chronal-shift', 'convergent-future', 'astromancy-archive-p2', 'spindle-of-fate-p2', 'wheel-of-stars-r1', 'deck-of-oracles-r1']) {
    const w = [].concat(actOf(id)?.when);
    for (const t of ['other-roll', 'hit', 'ally-hit']) assert.ok(w.includes(/** @type {never} */ (t)), `${id}: ${t}`);
    assert.equal(actOf(id).cost, 'reaction', id);
  }
  assert.deepEqual(rules.spells.get('silvery-barbs').when, ['other-roll', 'hit', 'ally-hit']);
  // Вероятное будущее (EGW) — и к своему броску
  assert.ok(actOf('convergent-future').when.includes('check-or-save'));
  // эти берут до броска: после попадания поздно
  for (const id of ['restore-balance', 'warding-flare']) assert.ok(![].concat(actOf(id)?.when).includes(/** @type {never} */ ('hit')), id);
});

// ——— урона нет совсем ———

test('Татуировка поглощения: урона нет, вернулась половина того, что пришло бы после её же сопротивления', () => {
  let { h } = withItem('fire-absorbing-tattoo', { slot: 'worn' });
  h.state.hp.cur -= 10;
  const was = h.state.hp.cur;
  const by = 'fire-absorbing-tattoo-m1';
  const r = run(h, [{ t: 'hp.damage', n: 16, type: 'fire', dodge: true, by }]);
  // 16 огня → 8 с сопротивлением татуировки → вернулось 4
  assert.deepEqual([r.out.taken, r.out.gone, r.out.healed, r.hero.state.hp.cur], [0, 8, 4, was + 4]);
  assert.equal(no(r.hero, { t: 'hp.damage', n: 16, type: 'fire', dodge: true, by })?.code, 'used');
  assert.equal(no(h, { t: 'hp.damage', n: 16, type: 'cold', dodge: true, by })?.code, 'type');
  // в чужой ход тратит реакцию, второй раз за раунд нельзя
  const f = run(h, [...FOE_TURN, { t: 'hp.damage', n: 16, type: 'fire', dodge: true, by }]).hero;
  assert.equal(f.state.turn.used.reaction, 1);
  // отдельной кнопкой не жмётся: сначала сколько урона
  assert.equal(no(h, { t: 'use', act: by })?.code, 'in-damage');
});

test('все десять татуировок поглощения — раз до рассвета, только к своему виду урона', () => {
  for (const [en, t] of Object.entries({ acid: 'acid', cold: 'cold', fire: 'fire', force: 'force', lightning: 'elec', necrotic: 'necro', poison: 'poi', psychic: 'psy', radiant: 'rad', thunder: 'snd' })) {
    const a = actOf(`${en}-absorbing-tattoo-m1`);
    assert.deepEqual([a.hook, a.back, a.if, a.cost, a.use], ['void-dmg', 'half', `type:${t}`, 'reaction', { n: 1, on: 'dawn' }], en);
  }
});

test('Чешуйчатое украшение возвращает весь урон, Маска Шута — ничего, концентрация не проверяется', () => {
  const orn = withItem('wakened-scaled-ornament', { slot: 'worn' }).h;
  orn.bag.items.find((/** @type {any} */ x) => x.id === 'wakened-scaled-ornament').kin = 'cold';
  orn.state.hp.cur -= 12;
  const was = orn.state.hp.cur;
  assert.equal(run(orn, [{ t: 'hp.damage', n: 9, type: 'cold', dodge: true, by: 'wakened-scaled-ornament-r3' }]).hero.state.hp.cur, was + 9);
  const mask = withItem('jesters-mask', { slot: 'worn' }).h;
  mask.state.hp.cur -= 5;
  const r = run(mask, [{ t: 'hp.damage', n: 9, dodge: true, by: 'jesters-mask-r1' }]);
  assert.deepEqual([r.hero.state.hp.cur, r.out.taken, r.out.conc], [mask.state.hp.cur, 0, undefined]);
});

test('Клеймо Царства Теней: урон любого удара вдвое, раз до заката', () => {
  const { h } = withItem('shadowfell-brand-tattoo', { slot: 'worn' });
  const r = run(h, [{ t: 'hp.damage', n: 9, type: 'cold', dodge: true, by: 'shadowfell-brand-tattoo-m1' }]);
  assert.equal(r.out.taken, 4);
  assert.deepEqual(actOf('shadowfell-brand-tattoo-m1').use, { n: 1, on: 'dusk' });
});

// ——— ответный удар: реакция уже заплатила за атаку ———

test('Меч ответа: реакция даёт один удар этим мечом с преимуществом, второй раз платить не просит', () => {
  const { h, uid } = withItem('sword-of-answering-replier', { slot: 'main', base: 'longsword' });
  const used = run(h, [...FOE_TURN, { t: 'use', act: 'sword-of-answering-replier-a1' }]);
  const hit = run(used.hero, [{ t: 'attack', with: uid }], [4, 17]);
  const e = hit.hero.log.at(-1);
  assert.equal(e.adv, 1);
  assert.equal(hit.out.granted, 'sword-of-answering-replier-a1');
  assert.equal(no(hit.hero, { t: 'attack', with: uid })?.code, 'no-reaction');
});

test('ответные удары: цена, повод и сколько раз', () => {
  const DAWN = { n: 1, on: 'dawn' };
  const REST = { n: 1, on: ['short', 'long'] };
  for (const [id, when, use, adv] of /** @type {[string, string, any, any][]} */ ([
    ['sword-of-answering-answerer-a1', 'damage', undefined, true],
    ['ruins-wake-dormant-a1', 'hit-melee', REST, true], ['ruins-wake-awakened-r1', 'hit-melee', REST, true], ['ruins-wake-exalted-r1', 'hit-melee', REST, true],
    ['blood-fury-tattoo-p2', 'damage', undefined, true], ['demonbone-polearm-r1', 'damage', undefined, undefined], ['khrusor-spear-of-heliod-r1', 'damage', DAWN, undefined],
  ])) {
    const a = actOf(id);
    assert.deepEqual([a.cost, a.when, a.use, a.grant.n, a.grant.adv, a.eff], ['reaction', when, use, 1, adv, undefined], id);
  }
});

test('Провоцированная атака от эха и Притяжение стража: удар той же реакцией', () => {
  // провоцированная — любая рукопашная атака, и безоружный удар (PHB, гл. 9); Притяжение — атака рукопашным оружием
  assert.deepEqual(actOf('echo-opportunity').grant, { n: 1, only: 'melee' });
  assert.deepEqual(actOf('perfected-guardian-pull').grant, { n: 1, only: 'melee-weapon' });
});

// ——— к чему и когда ———

test('повод и условие вещей с реакцией — по книге', () => {
  for (const [id, when, cond] of /** @type {[string, any, any][]} */ ([
    ['arrow-catching-shield-m1', 'ally-attacked', 'atk:ranged'],
    ['gloves-of-missile-snaring-b1', 'hit', 'atk:ranged & atk:weapon'],
    ['guardian-emblem-p1', ['hit', 'ally-hit'], undefined],
    ['ring-of-evasion-p1', 'fail-save', 'ab:dex'],
    ['skyblinder-staff-r1', 'attacked', undefined],
    ['true-ice-shards-rapier-r1', 'attacked', undefined],
    ['sapphire-buckler-r1', 'damage', undefined],
    ['ruidium-shield-r1', 'damage', 'type:psy'],
    ['staff-of-the-magi-r1', 'see-cast', undefined],
    ['ruby-rod-of-asmodeus-r1', 'see-cast', undefined],
    ['sanctum-amulet-r1', 'ally-damage', undefined],
    ['chronolometer-r1', 'ally-damage', undefined],
    ['dwarven-plate-r1', 'pushed', undefined],
    ['backpack-parachute-r1', 'fall', undefined],
    ['narycrash-r1', 'fall', undefined],
    ['lyre-of-building-r1', 'thing-damage', undefined],
    ['sensory-stone-b2', 'near-feel', undefined],
  ])) {
    const a = actOf(id);
    assert.ok(a, id);
    assert.deepEqual([a.cost, a.when, a.if], ['reaction', when, cond], id);
  }
});

test('Кольцо уклонения помогает только спасброску Ловкости', () => {
  const { h } = withItem('ring-of-evasion', { slot: 'worn' });
  for (const [ab, yes] of /** @type {[string, boolean][]} */ ([['dex', true], ['wis', false]])) {
    const r = run(h, [{ t: 'roll.save', ab }], [2]);
    assert.equal(!!offer(r.hero, { t: 'fail-save', roll: r.hero.log.at(-1).id }, 'ring-of-evasion-p1'), yes, ab);
  }
});

test('Доспех Антимагии: преимущество раз до рассвета; рапира даёт +3 к КД до конца следующего хода', () => {
  const armor = withItem('antimagic-armor', { slot: 'worn', base: 'leather-armor' }).h;
  const one = run(armor, [{ t: 'use', act: 'antimagic-armor-a1' }]).hero;
  assert.equal(no(one, { t: 'use', act: 'antimagic-armor-a1' })?.code, 'used');
  const { h } = withItem('true-ice-shards-rapier', { slot: 'main', base: 'rapier' });
  const ac = derive(h, rules).ac;
  const up = run(h, [...FOE_TURN, { t: 'use', act: 'true-ice-shards-rapier-r1' }]).hero;
  assert.equal(derive(up, rules).ac, ac + 3);
  const mine = run(up, [{ t: 'turn.start' }]).hero;
  assert.equal(derive(mine, rules).ac, ac + 3);
  assert.equal(derive(run(mine, [{ t: 'turn.end' }]).hero, rules).ac, ac);
});

test('Плеть и нож: реакцией к своему попаданию этой вещью', () => {
  const { h, uid } = withItem('lash-of-immolation', { slot: 'main' });
  const f = run(h, [{ t: 'fight.start' }, { t: 'turn.start' }, { t: 'attack', with: uid }], [15]).hero;
  const o = offer(f, { t: 'my-hit', with: uid }, 'lash-of-immolation-r1');
  assert.equal(o?.can, true);
  const r = run(f, [{ t: 'attack', with: uid, mode: 'dmg', add: [o.cmd] }]).hero;
  assert.equal(r.state.turn.used.reaction, 1);
  const e = r.log.at(-1);
  assert.deepEqual([e.of, e.dice.map((/** @type {any} */ d) => d.d), e.tags], ['lash-of-immolation-r1', [6], ['fire']]);
  assert.equal(actOf('rakdos-riteknife-r1').save.dc, 15);
});

test('Посох очарования: 10 зарядов, провал в успех раз до рассвета, отражение реакцией за заряд', () => {
  const { h, uid } = withItem('staff-of-charming', { slot: 'main' });
  const back = run(h, [...FOE_TURN, { t: 'use', act: 'staff-of-charming-r2' }]).hero;
  assert.equal(back.state.turn.used.reaction, 1);
  assert.equal(back.bag.items.find((/** @type {any} */ x) => x.uid === uid).ch, 1);
  const s = run(h, [{ t: 'roll.save', ab: 'wis' }], [2]).hero;
  const roll = s.log.at(-1).id;
  const ok = run(s, [{ t: 'use', act: 'staff-of-charming-r1', opts: { roll } }]).hero;
  assert.equal(ok.log.find((/** @type {any} */ x) => x.id === roll).ok, true);
});

// ——— когда вы накладываете заклинание ———

test('книги заклинаний: Защитные строки к ограждению, Сила призванного к вызову', () => {
  assert.deepEqual(['protective-verses-p2', 'planecallers-codex-p2', 'heart-weavers-primer-p2', 'blackstaff-r1'].map((id) => [actOf(id).when, actOf(id).if]), [
    ['cast', 'school:abjuration'], ['cast', 'school:conjuration'], ['cast', 'school:enchantment & has:save'], ['cast', 'school:enchantment & lvl:1']]);
  const { h } = withItem('protective-verses', { slot: 'main' });
  assert.ok(offer(h, { t: 'cast', spell: 'shield' }, 'protective-verses-p2')?.can);
  assert.equal(offer(h, { t: 'cast', spell: 'magic-missile' }, 'protective-verses-p2'), undefined);
});

test('Жезл адского пламени и Солнечный посох меняют заклинание с огнём, а не с силовым полем', () => {
  for (const [item, act] of [['rod-of-hellish-flames', 'rod-of-hellish-flames-r1'], ['sun-staff', 'sun-staff-r1']]) {
    const { h } = withItem(item, { slot: 'main' });
    assert.equal(no(h, { t: 'cast', spell: 'magic-missile', slot: 1, opts: { with: [act] } })?.code, 'with-if', item);
    const cmd = { t: 'cast', spell: 'burning-hands', slot: 1, opts: { with: [act] } };
    const r = run(h, [cmd], [1, 1, 1, 6, 6, 6]);
    // 3к6 по единице: жезл сделал 18, посох перебросил три кости (бонус мастерства 3)
    assert.equal(r.hero.log.find((/** @type {any} */ x) => x.kind === 'dmg').total, 18, item);
    assert.equal(no(r.hero, cmd)?.code, 'used', item);
  }
  assert.deepEqual(actOf('rod-of-hellish-flames-r1').alter, [{ k: 'dmg.max' }]);
  assert.deepEqual(actOf('sun-staff-r1').alter, [{ k: 'dmg.reroll', v: 'pb' }]);
});

test('у каждой реакции вещи назван повод, и у каждого повода есть слово', () => {
  for (const it of rules.items.values()) for (const a of it.acts || []) {
    if (a.cost === 'reaction' && !a.spell) assert.ok(a.when, `${it.id}: ${a.id}`);
  }
});
