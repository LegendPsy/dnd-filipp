// ОБЛИКИ: одно правило на все облики игры, и страж для будущих (Алексей 2026-12-23: «нужно найти их источник и все
// предотвратить, и для дальнейших тоже»; «относятся не только к друиду, а вообще по всем обликам»).
//  • всё, что меняет облик, записано в rules/2014/forms.js: чужое тело, своё с новыми силами, только внешность;
//  • умение, которому нужны голос, руки или вещь, записано там же;
//  • что бы лист ни показал в облике — ядро это принимает, а чего нельзя — отказывает с кнопкой «вернуть облик»;
//  • у каждого облика свой набор плиток «Боя», у своего тела — прежний.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { rules2014 } from '../../rules/2014/index.js';
import { makeRules } from '../../engine/format/check.js';
import { checkHero } from '../../engine/format/hero.js';
import { BASIC_ACTS } from '../../engine/format/dict.js';
import { derive } from '../../engine/core/derive.js';
import { fightPlaces } from '../../engine/core/places.js';
import { heroSheet, heroWords, needOf } from '../../engine/core/forms.js';
import { journal, play } from '../../engine/core/journal.js';
import { DRUID14 } from '../../samples/druid14.js';
import { WIZ20 } from '../../samples/wiz20.js';
import { ART20 } from '../../samples/art20.js';
import { SORC5 } from '../../samples/sorc5.js';
import { walk } from './helpers.js';

const bundle = rules2014();
const rules = makeRules(bundle);
const F = rules.forms;

test('список обликов: всё названное есть в правилах', () => {
  const has = (/** @type {string} */ id) => rules.acts.has(id) || rules.spells.has(id) || rules.features.has(id);
  const ids = [...rules.acts.keys(), ...BASIC_ACTS.map((x) => x.id)];
  const bad = [
    ...F.looks.filter((/** @type {string} */ x) => !has(x)), ...F.skins.filter((/** @type {string} */ x) => !has(x)),
    ...F.casts.filter((/** @type {string} */ x) => !rules.acts.has(x)), ...F.handed.filter((/** @type {string} */ x) => !rules.creatures.has(x)),
    ...Object.values(F.needs).flat().filter((/** @type {any} */ x) => !(x.endsWith('*') ? ids.some((i) => i.startsWith(x.slice(0, -1))) : ids.includes(x))),
    ...Object.values(F.passive || {}).flat().filter((/** @type {any} */ x) => ![...rules.features.keys()].some((i) => (x.endsWith('*') ? i.startsWith(x.slice(0, -1)) : x.startsWith('*') ? i.endsWith(x.slice(1)) : i === x))),
    ...Object.values(F.kinds).map((/** @type {any} */ k) => k.list).filter((x) => x && !rules.classes.has(x)),
  ];
  assert.deepEqual(bad, []);
  assert.deepEqual(F.looks.filter((/** @type {string} */ x) => F.skins.includes(x)), [], 'облик либо меняет, что умеет герой, либо только внешность');
});

test('новый облик не пройдёт мимо списка: похожее по имени записано', () => {
  // не облик героя: название похоже, а меняется не он
  const not = new Set(['infuse-replicate-hat-of-disguise', 'transmute-rock', 'mass-polymorph', 'plane-shift', 'elixir-transformation', 'master-transmuter']);
  const re = /облик|облич|форма|form\b|shift|transform|polymorph|visage|guise|превращ|преображ|воплощ/i;
  const known = new Set([...F.looks, ...F.skins, ...not]);
  const miss = [];
  for (const [id, x] of rules.acts) {
    if (x.owner?.kind === 'creature' || known.has(id) || x.a.form || !x.a.eff) continue;
    const f = /** @type {any} */ (rules.features.get(x.owner.id));
    if (re.test(`${x.a.n || ''} ${f?.f?.en || f?.en || ''}`)) miss.push(id);
  }
  for (const [id, s] of rules.spells) if (!known.has(id) && !s.form && (s.eff || s.on) && re.test(`${s.n} ${s.en}`)) miss.push(id);
  assert.deepEqual(miss, [], 'впишите в rules/2014/forms.js: looks (иначе действует), skins (только внешность) или сюда, в «не облик»');
});

test('умению нужны голос, руки или вещь — это записано', () => {
  // слово в описании есть, а телу ничего не нужно: чужие руки и щиты из магии, название, природное оружие тоже оружие
  const fine = new Set(['starry-archer-shot', 'surge-49', 'surge-51', 'surge-61', 'bastion-of-law', 'bastion-of-law-ward', 'protective-field', 'runic-shield', 'bladesong', 'song-of-defense',
    'knowledge-of-the-ages', 'guardian-coil', 'armor-of-hexes', 'rebuke-the-violent', 'versatile-trickster', 'whispers-of-the-dead', 'spirit-shield', 'vengeful-ancestors',
    'sun-shield', 'hand-of-harm', 'hand-of-healing', 'hand-of-ultimate-mercy', 'arms-of-the-astral-self', 'visage-of-the-astral-self', 'empowered-arms', 'awakened-astral-self', 'astral-barrage', 'physicians-touch',
    'healing-hands', 'demoralizing-strike', 'lightning-arrow-hit', 'lightning-arrow-miss', 'steel-defender-command', 'voice-of-authority',
    'maximilians-earthen-grasp-crush', 'maximilians-earthen-grasp-reach', 'fire-shield-burn', 'armor-of-agathys-burn', 'melfs-acid-arrow-burn', 'melfs-acid-arrow-miss', 'cordon-of-arrows-shot', 'flame-arrows-shot', 'gift-of-the-protectors', 'thought-shield', 'otilukes-freezing-sphere-throw',
    // память эльфов и Астрального Плана: владение оружием или инструментом, сами вещи для этого не нужны
    'astral-trance-tool', 'astral-knowledge-tool', 'eladrin-22-trance', 'sea-elf-22-trance', 'shadar-kai-22-trance']);
  const re = /символ|инструмент|говор[ия]|произнес|слов[ао]|голос|поёт|песн|(^|[^а-я])рук(а|и|у|е|ой|ах|ами)([^а-я]|$)|книг|свит(ок|к)|посох|кинжал|меч([^а-я]|$)|щит([^а-я]|$)|доспех|арбалет|стрел[аы]([^а-я]|$)/i;
  const miss = [];
  for (const [id, x] of rules.acts) {
    if (['creature', 'item'].includes(x.owner?.kind) || x.a.spell || x.a.form || needOf(rules, id) || fine.has(id)) continue;
    if (re.test(`${x.a.n || ''} · ${x.a.note || ''}`)) miss.push(`${id}: ${x.a.n} · ${x.a.note || ''}`.slice(0, 160));
  }
  assert.deepEqual(miss, [], 'впишите в needs (rules/2014/forms.js), если без этого умение не сделать, иначе сюда, в fine');
});

/** Тела, в которых герой проходит проверку: по одному на каждое правило. */
const BODIES = /** @type {Array<[string, any]>} */ ([
  ['зверь', { form: { id: 'giant-scorpion', via: 'wild-shape', hp: { cur: 10, temp: 0 } } }],
  ['зверь, вещи надеты', { form: { id: 'ape', via: 'wild-shape', hp: { cur: 10, temp: 0 }, gear: 'on' } }],
  ['стихия', { form: { id: 'air-elemental', via: 'elemental-wild-shape', hp: { cur: 10, temp: 0 } } }],
  ['Превращение', { form: { id: 'brown-bear', via: 'polymorph', hp: { cur: 10, temp: 0 } } }],
  ['Изменение формы: с руками', { form: { id: 'babau', via: 'shapechange', hp: { cur: 10, temp: 0 } } }],
  ['Изменение формы: без рук', { form: { id: 'pegasus', via: 'shapechange', hp: { cur: 10, temp: 0 } } }],
  ['облако', { act: [{ id: 'gaseous-form', src: 'spell', opts: { self: true } }] }],
  ['Боевое преображение', { act: [{ id: 'tensers-transformation', src: 'spell' }] }],
]);

/** Готовые герои (со своими заклинаниями и вещами) во всех телах; герой каждого подкласса на 20 уровне, тело — по кругу. */
function heroes() {
  /** @type {Array<[string, any]>} */
  const out = [];
  for (const [n, h] of /** @type {Array<[string, any]>} */ ([['друид 14', DRUID14], ['волшебник 20', WIZ20], ['изобретатель 20', ART20], ['чародей 5', SORC5]])) {
    for (const [name, state] of BODIES) out.push([`${n}, ${name}`, { ...structuredClone(h), state: { ...structuredClone(h.state), ...structuredClone(state) } }]);
  }
  for (const cls of bundle.classes) {
    let i = 0;
    const subs = bundle.subclasses.filter((/** @type {any} */ s) => s.cls === cls.id);
    while (i < Math.max(subs.length, BODIES.length)) {
      const sub = subs[i % subs.length];
      const [name, state] = BODIES[i++ % BODIES.length];
      walk(sub.id, bundle, (/** @type {number} */ lvl, /** @type {any} */ h) => {
        if (lvl !== 20) return;
        const hero = structuredClone(h);
        hero.state = { ...(hero.state || {}), ...structuredClone(state) };
        out.push([`${sub.id}, ${name}`, hero]);
      }, cls.id);
    }
  }
  return out;
}

/** Нажать плитку «Боя»: команда, которой её нажимает экран. @param {any} x */
const press = (x) => (x.kind === 'atk' ? { t: 'attack', with: x.a.uid ?? x.a.with, mode: 'hit' }
  : x.kind === 'spell' ? { t: 'cast', spell: x.rec.id, slot: x.rec.lvl || undefined }
    : { t: 'use', act: x.kind === 'basic' ? 'dodge' : x.act.id });

test('что лист показывает в облике — то ядро и принимает; чего нельзя — отказ с выходом', () => {
  /** @type {string[]} */
  const shown = [];
  /** @type {string[]} */
  const quiet = [];
  let tiles = 0;
  let denied = 0;
  for (const [tag, hero] of heroes()) {
    const sh = derive(hero, rules);
    const self = derive({ ...hero, state: { ...hero.state, form: undefined, act: [] } }, rules);
    assert.deepEqual(sh.problems.filter((/** @type {string} */ x) => !self.problems.includes(x)), [], `${tag}: облик не ломает счёт листа`);
    const j = journal(hero);
    const p = fightPlaces(hero, sh, rules);
    for (const l of [p.action, p.bonus, p.reaction, p.cls]) {
      for (const x of l.all) {
        tiles++;
        const r = play(j, press(x), rules, { src: () => 0 });
        if (r.no?.code === 'form') shown.push(`${tag}: ${x.key} — ${r.no.n}`);
      }
    }
    for (const x of sh.off) {
      if (x.kind === 'attack' && x.why === 'gear' && !x.id) continue;
      denied++;
      const cmd = x.kind === 'spell' ? { t: 'cast', spell: x.id } : x.kind === 'act' ? { t: 'use', act: x.id } : { t: 'attack', with: x.id, mode: 'hit' };
      const r = play(j, cmd, rules, { src: () => 0 });
      if (r.no?.code !== 'form' || !r.no.go) quiet.push(`${tag}: ${x.kind} ${x.id} (${x.why}) — ${r.no ? r.no.n : 'сделалось'}`);
    }
  }
  assert.ok(tiles > 500 && denied > 2000, `проверка не пустая: плиток ${tiles}, запретов ${denied}`);
  assert.deepEqual(shown.slice(0, 20), [], 'на «Бое» стоит то, чего в облике нельзя');
  assert.deepEqual(quiet.slice(0, 20), [], 'в облике этого нельзя, а ядро не отказало «верните облик»');
});

test('шторки в облике: состав героя весь, как без облика; чего нельзя, то помечено и названо словами', () => {
  /** @type {string[]} */
  const bad = [];
  let shut = 0;
  for (const [tag, hero] of heroes()) {
    const sh = /** @type {any} */ (derive(hero, rules));
    // то же своё тело: без чужого тела и без запрещающего эффекта
    const self = /** @type {any} */ (derive({ ...hero, state: { ...hero.state, form: undefined, act: (hero.state.act || []).filter((/** @type {any} */ a) => !F.looks.includes(a.id)) } }, rules));
    const own = heroSheet(sh, rules);
    const off = new Set(sh.off.map((/** @type {any} */ x) => `${x.kind}:${x.id}`));
    const ids = (/** @type {any[]} */ l) => new Set(l.map((x) => x.id));
    for (const k of ['acts', 'spells', 'feats']) {
      const has = ids(own[k]);
      for (const id of ids(self[k])) if (!has.has(id)) bad.push(`${tag}: из шторки пропало ${k} ${id}`);
    }
    for (const a of own.acts) if (a.src?.kind === 'creature') bad.push(`${tag}: действие существа ${a.id}: его место на «Бое»`);
    const live = new Set([...sh.acts.map((/** @type {any} */ a) => `act:${a.id}`), ...sh.spells.map((/** @type {any} */ s) => `spell:${s.id}`)]);
    for (const [kind, l] of /** @type {[string, any[]][]} */ ([['act', own.acts], ['spell', own.spells]])) {
      for (const x of l) {
        const key = `${kind}:${x.id}`;
        if (!x.no && !live.has(key)) bad.push(`${tag}: ${key} в облике нельзя, а в шторке не помечено`);
        if (x.no && x.no !== 'worn' && live.has(key) && !off.has(key)) bad.push(`${tag}: ${key} в облике можно, а в шторке помечено ${x.no}`);
        if (!x.no) continue;
        shut++;
        if (!/сним[аи]|снимете/i.test(heroWords(sh, x.no, x.n || x.id))) bad.push(`${tag}: ${key} (${x.no}) не говорит, что сделать`);
      }
    }
  }
  assert.ok(shut > 2000, `проверка не пустая: помечено ${shut}`);
  assert.deepEqual(bad.slice(0, 20), []);
});

/** @param {any} h @param {any} form */
const as = (h, form) => ({ ...structuredClone(h), state: { ...structuredClone(h.state), form: form && { hp: { cur: 10, temp: 0 }, ...form } } });
const keys = (/** @type {any} */ l) => l.items.map((/** @type {any} */ x) => x.key);
const places = (/** @type {any} */ h) => fightPlaces(h, derive(h, rules), rules);
/** Команды подряд; отказ роняет проверку. @param {any} h @param {any[]} cmds @returns {any} герой после */
const go = (h, cmds) => cmds.reduce((j, cmd) => {
  const r = play(j, cmd, rules, { src: () => 0 });
  assert.equal(r.no, undefined, `${cmd.t}: ${r.no?.n}`);
  return r.journal;
}, journal(h)).hero;

test('«Заклинания зверя» (18) и «Архидруид» (20): только заклинания друида и без материальных компонентов', () => {
  /** @type {Record<number, any>} */
  const at = {};
  walk('circle-of-the-moon', bundle, (/** @type {number} */ lvl, /** @type {any} */ h) => { if ([17, 18, 20].includes(lvl)) at[lvl] = structuredClone(h); }, 'druid');
  const prep = ['healing-word', 'faerie-fire', 'call-lightning', 'entangle', 'barkskin', 'stoneskin', 'conjure-animals'];
  const known = (/** @type {number} */ lvl) => {
    const h = as(at[lvl], { id: 'giant-scorpion', via: 'wild-shape' });
    h.state.prep = { druid: prep };
    return derive(h, rules).spells.map((/** @type {any} */ s) => s.id).filter((/** @type {string} */ x) => prep.includes(x)).sort();
  };
  assert.deepEqual(known(17), []);
  // barkskin и stoneskin требуют материальный компонент; у stoneskin он ценный и расходуется
  assert.deepEqual(known(18), prep.filter((x) => !rules.spells.get(x).comp.includes('M')).sort());
  assert.deepEqual(known(20), prep.filter((x) => { const m = rules.spells.get(x); return !(m.mat?.gp || m.mat?.eat); }).sort());
  assert.ok(known(20).includes('barkskin') && !known(20).includes('stoneskin'));
});

test('свой набор плиток у каждого облика, у своего тела прежний; правка вспоминается в следующий раз', () => {
  let h = go(DRUID14, [{ t: 'fight.pick', field: 'action', list: ['spell:entangle', 'atk:moonbeam'] }]);
  const own = keys(places(h).action);
  assert.deepEqual(own, ['spell:entangle', 'atk:moonbeam']);
  h = go(h, [{ t: 'use', act: 'wild-shape', opts: { creature: 'giant-scorpion' } }]);
  assert.deepEqual(keys(places(h).action), ['atk:giant-scorpion-claw', 'atk:giant-scorpion-sting'], 'само: атаки скорпиона');
  assert.deepEqual(keys(places(h).cls), ['act:moon-heal'], 'внизу: лечение ячейкой в облике');
  assert.equal(places(h).action.mine, undefined);
  h = go(h, [{ t: 'fight.pick', field: 'action', list: ['atk:giant-scorpion-sting'] }]);
  assert.deepEqual(keys(places(h).action), ['atk:giant-scorpion-sting']);
  assert.equal(places(h).action.mine, true);
  assert.deepEqual(checkHero(h, rules), [], 'запись героя с наборами обликов верна');
  // вышел: стоит прежнее; другой зверь: свой набор; снова скорпион: правка на месте
  h = go(h, [{ t: 'form.leave' }]);
  assert.deepEqual(keys(places(h).action), own);
  h = go(h, [{ t: 'use', act: 'wild-shape', opts: { creature: 'brown-bear' } }]);
  assert.deepEqual(keys(places(h).action), ['atk:brown-bear-bite', 'atk:brown-bear-claws']);
  h = go(h, [{ t: 'form.leave' }, { t: 'rest.long' }, { t: 'use', act: 'wild-shape', opts: { creature: 'giant-scorpion' } }]);
  assert.deepEqual(keys(places(h).action), ['atk:giant-scorpion-sting']);
  // «Само» возвращает только набор этого облика
  h = go(h, [{ t: 'fight.pick', field: 'action' }]);
  assert.equal(h.prefs.forms, undefined);
  assert.deepEqual(h.prefs.fight.action, own);
});

test('облик своего тела (Звёздный облик): первыми его действия, за ними набор героя', () => {
  /** @type {any} */
  let h;
  walk('circle-of-stars', bundle, (/** @type {number} */ lvl, /** @type {any} */ x) => { if (lvl === 10) h = structuredClone(x); }, 'druid');
  const was = places(h);
  const on = go(h, [{ t: 'use', act: 'starry-form-archer' }]);
  const now = places(on);
  assert.equal(derive(on, rules).look.key, 'starry-form-archer');
  assert.equal(keys(now.bonus)[0], 'atk:starry-archer-shot');
  assert.deepEqual(keys(now.action), keys(was.action), 'остальное на своих местах');
  const own = go(on, [{ t: 'fight.pick', field: 'bonus', list: ['atk:starry-archer-shot'] }]);
  assert.deepEqual(Object.keys(own.prefs.forms), ['starry-form-archer']);
  assert.equal(own.prefs.fight, undefined, 'набор своего тела не тронут');
});

test('внешность (Маскировка) ничего не меняет: набор и числа героя', () => {
  const h = { ...structuredClone(WIZ20) };
  h.state = { ...h.state, act: [{ id: 'disguise-self', src: 'spell' }] };
  const s = derive(h, rules);
  assert.equal(s.look, null);
  assert.equal(s.body, null);
});

test('вещи в облике: слились — молчат, надеты — действуют; доспех в КД зверя не идёт', () => {
  const h = /** @type {any} */ (structuredClone(DRUID14));
  h.bag.items.push({ uid: 'zz1', id: 'ring-of-protection', eq: 'ring', att: true }, { uid: 'zz2', id: 'goggles-of-night', eq: 'head' });
  const bear = { id: 'brown-bear', via: 'wild-shape' };
  const melt = derive(as(h, bear), rules);
  assert.equal(melt.ac, 11);
  assert.equal(melt.senses.darkvision, undefined, 'тёмное зрение эльфа у медведя не остаётся');
  const on = derive(as(h, { ...bear, gear: 'on' }), rules);
  assert.equal(on.ac, 12, 'кольцо защиты: +1');
  assert.equal(on.senses.darkvision, 60, 'очки ночи');
  assert.equal(derive(as(h, { ...bear, via: 'polymorph', gear: 'on' }), rules).ac, 11, 'в Превращении вещи слились всегда');
  const g = go(as(h, bear), [{ t: 'form.gear', on: true }]);
  assert.equal(derive(g, rules).ac, 12);
});

test('действия тела: Вихрь перезаряжается, Чернильное облако раз до отдыха, у нового облика запас полный', () => {
  let h = go(as(DRUID14, { id: 'air-elemental', via: 'elemental-wild-shape' }), [{ t: 'use', act: 'air-elemental-whirlwind' }]);
  assert.deepEqual(h.state.form.rc, ['air-elemental-whirlwind']);
  assert.deepEqual(checkHero(h, rules), []);
  assert.equal(play(journal(h), { t: 'use', act: 'air-elemental-whirlwind' }, rules, { src: () => 0 }).no?.code, 'recharge');
  assert.equal(go(h, [{ t: 'rest.short' }]).state.form.rc, undefined);
  h = go(as(DRUID14, { id: 'octopus', via: 'wild-shape' }), [{ t: 'use', act: 'octopus-ink-cloud' }]);
  assert.equal(h.state.res['octopus-ink-cloud'], 1);
  assert.equal(play(journal(h), { t: 'use', act: 'octopus-ink-cloud' }, rules, { src: () => 0 }).no?.code, 'used');
  assert.equal(go(h, [{ t: 'form.leave' }]).state.res['octopus-ink-cloud'], undefined);
});

test('облако: только полёт 10 футов, ни атак, ни заклинаний, ни вещей', () => {
  const h = structuredClone(WIZ20);
  h.state = { ...h.state, act: [{ id: 'gaseous-form', src: 'spell', opts: { self: true } }] };
  const s = derive(h, rules);
  assert.deepEqual(s.speed, { fly: 10 });
  assert.equal(s.attacks.length, 0);
  assert.equal(s.spells.length, 0);
  assert.equal(s.acts.filter((/** @type {any} */ a) => a.item).length, 0);
  assert.deepEqual(keys(fightPlaces(h, s, rules).reaction), []);
});

test('Ярость зверя: прибавка к урону идёт и к укусу в облике', () => {
  /** @type {any} */
  let h;
  walk('path-of-the-berserker', bundle, (/** @type {number} */ lvl, /** @type {any} */ x) => { if (lvl === 5) h = structuredClone(x); }, 'barbarian');
  const calm = derive(as(h, { id: 'brown-bear', via: 'wild-shape' }), rules).form.attacks[0];
  const mad = as(h, { id: 'brown-bear', via: 'wild-shape' });
  mad.state.act = [{ id: 'rage', src: 'act' }];
  const rage = derive(mad, rules).form.attacks[0];
  assert.equal(calm.dmg, '1d8 + 4');
  assert.equal(rage.dmg, '1d8 + 6');
});

test('облик, который выбирают вместо другого, кончает прежний; плитки уже принятого облика нет', () => {
  /** @type {any} */
  let h;
  walk('circle-of-stars', bundle, (/** @type {number} */ lvl, /** @type {any} */ x) => { if (lvl === 10) h = structuredClone(x); }, 'druid');
  const a = go(h, [{ t: 'use', act: 'starry-form-archer' }]);
  const tiles = (/** @type {any} */ x) => Object.values(fightPlaces(x, derive(x, rules), rules)).flatMap((/** @type {any} */ p) => (p?.all || []).map((/** @type {any} */ t) => t.key));
  assert.ok(!tiles(a).includes('act:starry-form-archer') && tiles(a).includes('act:starry-form-dragon'), 'сменить созвездие можно, принять то же ещё раз — незачем');
  const b = go(a, [{ t: 'use', act: 'starry-form-dragon' }]);
  assert.deepEqual(b.state.act.map((/** @type {any} */ x) => x.id), ['starry-form-dragon']);
  assert.equal(derive(b, rules).look.key, 'starry-form-dragon');
});
