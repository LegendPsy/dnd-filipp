// Лоток показывает всё, что ядро знает о броске (Алексей 2026-12-20: «он не всё собирает из ядра, что может игрок применить
// для своего броска перед броском, во время, после… чтобы очень хорошо работало»).
//
// Проверка смотрит не на слова, а на дело, и не доверяет отбору самого лотка:
//  • ДО броска: каждое умение, вещь и заклинание героя по очереди применяется на копии (с каждым ответом на вопрос ядра —
//    число знамения, «на себя»); если от этого свой бросок стал лучше и сам бросок после этого всё ещё можно сделать —
//    оно обязано быть в списке лотка (boostModel);
//  • всё, что лоток предлагает до броска, обязано примениться: умение, потом бросок — без отказа;
//  • ПОСЛЕ броска: бросок делается, и каждое умение «после броска» (переброс, ещё к20, кость, «считать успехом»), которое
//    ядро принимает к этому броску, обязано быть в «Можно ещё к этому броску» (afterItems / attackItems) и заранее
//    названо в «После броска можно» (afterWill);
//  • так для всех видов бросков: спасброски, проверки, навыки, инициатива, спасбросок от смерти, атака и спасбросок
//    концентрации, который рождается из урона («Меня ранили»: до броска у него та же зона, что у любого спасброска);
//  • броски призванных: после броска лоток предлагает ровно то, что по книге меняет бросок другого существа (Знамение,
//    Проблеск гениальности, Подчинение удачи…), а умения «только к своему броску» (Везунчик, Алмазная душа) ядро к ним
//    не принимает и лоток не показывает.
// Герои: готовые (волшебник 20, изобретатель 20, чародей 5, Тембель) и каждый подкласс каждого класса на 11 и 20 уровне.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { rules2014 } from '../../rules/2014/index.js';
import { makeRules } from '../../engine/format/check.js';
import { derive } from '../../engine/core/derive.js';
import { rollInfo } from '../../engine/core/rolls.js';
import { journal, play } from '../../engine/core/journal.js';
import { AFTER_ROLL } from '../../engine/core/offers.js';
import { anyRollOk } from '../../engine/core/actions.js';
import { boostModel, afterItems, attackItems, afterWill, AFTER_EVENT, REST_WHEN, withOn } from '../../engine/ui/tray-boost.js';
import { ABILITIES, SKILLS } from '../../engine/format/dict.js';
import { walk } from '../rules/helpers.js';
import { WIZ20 } from '../../samples/wiz20.js';
import { ART20 } from '../../samples/art20.js';
import { SORC5 } from '../../samples/sorc5.js';
import { TEMBEL } from '../../samples/tembel.js';

const bundle = rules2014();
const rules = makeRules(bundle);

/**
 * Заклинания, которые делают бросок «лучше» только на бумаге, а усилением своего броска не являются:
 * невидимость — состояние, а не усиление (и стоит действия, после которого атаковать уже нечем); двойник — то же.
 */
const NOT_A_BOOST = new Set(['invisibility', 'greater-invisibility', 'mislead']);
/** Умения «после броска», которые по книге меняют ЧУЖОЙ бросок, а не свой (ядро по номеру броска этого не различает). */
const OTHERS_ROLL = new Set(['bend-luck', 'war-gods-blessing']);

/** @returns {Array<[string, any]>} */
function heroes() {
  /** @type {Array<[string, any]>} */
  const out = [['wiz20', WIZ20], ['art20', ART20], ['sorc5', SORC5], ['tembel', TEMBEL]].map(([k, v]) => [String(k), structuredClone(v)]);
  for (const cls of bundle.classes) {
    for (const sub of bundle.subclasses.filter((/** @type {any} */ s) => s.cls === cls.id)) {
      walk(sub.id, bundle, (/** @type {number} */ lvl, /** @type {any} */ h) => { if (lvl === 11 || lvl === 20) out.push([`${sub.id}@${lvl}`, structuredClone(h)]); }, cls.id);
    }
  }
  return out;
}

/** Насколько бросок хорош: преимущество, «не ниже», ещё к20, знамение, прибавка числом, число костей в плюс. @param {any} i */
const score = (i) => [i.adv, i.min, i.luck ? 1 : 0, i.fate ? 1 : 0, i.mod, i.dice.filter((/** @type {any} */ d) => !String(d.f).startsWith('-')).length];
const better = (/** @type {number[]} */ a, /** @type {number[]} */ b) => b.some((v, k) => v > a[k]) && !b.some((v, k) => v < a[k]);

/** Все ответы на вопрос ядра, по очереди. @param {any} j @param {any} cmd @returns {any[]} журналы после */
function tryAll(j, cmd) {
  const r = play(j, cmd, rules, { src: () => 0 });
  if (!r.no) return [r.journal];
  const need = r.no.code === 'need' ? r.no.need : undefined;
  if (!need?.field || !Array.isArray(need.from)) return [];
  const from = need.field === 'self' ? [true] : need.from.slice(0, 8);
  return from.map((/** @type {any} */ v) => play(j, { ...cmd, opts: { ...(cmd.opts || {}), [need.field]: v && typeof v === 'object' ? v.id : v } }, rules, { src: () => 0 })).filter((x) => !x.no).map((x) => x.journal);
}

/** Концентрация героя для проверки: любое заклинание, держимое концентрацией (урон даст спасбросок). */
const CONC = { id: 'bless', slot: 1 };
/** Урон, после которого герой с концентрацией бросает её спасбросок (Сл 10), и вопрос ядру. */
const CONC_ROLL = [{ t: 'hp.damage', n: 1 }, { kind: 'conc', yes: ['vs:concentration'] }];

/** Броски героя: команда и вопрос ядру. @param {any} sh */
function rollsOf(sh) {
  return [
    ...(sh.conc ? [CONC_ROLL] : []),
    ...ABILITIES.map((ab) => [{ t: 'roll.save', ab }, { kind: 'save', ab }]),
    ...ABILITIES.map((ab) => [{ t: 'roll.check', ab }, { kind: 'check', ab }]),
    ...Object.keys(SKILLS).map((skill) => [{ t: 'roll.check', ab: /** @type {any} */ (SKILLS)[skill].ab, skill }, { kind: 'skill', skill, ab: /** @type {any} */ (SKILLS)[skill].ab }]),
    [{ t: 'roll.init' }, { kind: 'init' }],
    ...(sh.attacks || []).slice(0, 2).map((/** @type {any} */ a) => [{ t: 'attack', with: a.uid ?? a.with, mode: 'hit' }, { kind: 'attack', attack: a }]),
  ];
}

/** дело отдыха: умение со словом rest-long / rest-short в when */
const isRest = (/** @type {any} */ def) => /** @type {string[]} */ ([]).concat(def?.when ?? []).some((w) => REST_WHEN.test(w));

/**
 * Что ОБЯЗАНО быть в лотке до броска: каждое умение, вещь и заклинание героя применяется на копии (со всеми ответами
 * на вопрос ядра); стал бросок лучше, а сам бросок после этого ещё можно сделать — ключ этого пункта.
 * @param {any} j0 журнал до броска @param {Array<[any, any]>} rolls [команда, вопрос ядру] @returns {Map<number, Set<string>>}
 */
function mustOffer(j0, rolls) {
  const hero = j0.hero;
  const sh = derive(hero, rules);
  const base = rolls.map(([, q]) => score(rollInfo(sh, q)));
  /** @type {Map<number, Set<string>>} бросок → что обязано быть в лотке */
  const want = new Map();
  const note = (/** @type {any} */ jj, /** @type {string} */ key) => {
    const sh2 = derive(jj.hero, rules);
    rolls.forEach(([cmd, q], k) => {
      if (!better(base[k], score(rollInfo(sh2, q)))) return;
      // сам бросок после этого ещё можно сделать (в бою действие могло уйти)
      const r = play(jj, cmd, rules, { src: () => 0 });
      if (r.no && r.no.code !== 'need') return;
      want.set(k, (want.get(k) || new Set()).add(key));
    });
  };
  const armed = new Set((hero.state?.act || []).map((/** @type {any} */ a) => a.id));
  for (const a of sh.acts || []) {
    const def = rules.acts.get(a.id)?.a;
    if (!def || def.cost === 'auto' || def.cost === 'special' || armed.has(a.id)) continue;
    if (def.hook === 'reroll-fail' || AFTER_ROLL.has(def.hook)) continue;
    // «Безделушка души» — ответ на чужую смерть рядом, а не добавка к своему броску
    if (def.hook === 'regain-one') continue;
    // дела отдыха (вливания изобретателя) перед броском не применить: лоток их не предлагает
    if (isRest(def)) continue;
    // другое тело — не добавка к броску: в облик превращаются ради облика, лоток его не предлагает
    if (def.form) continue;
    for (const jj of tryAll(j0, { t: 'use', act: a.id })) note(jj, 'act:' + a.id);
  }
  const seen = new Set();
  for (const sp of sh.spells || []) {
    const rec = rules.spells.get(sp.id);
    if (seen.has(sp.id) || !rec?.eff || rec.eff.them || rec.tgt?.self === false || NOT_A_BOOST.has(sp.id) || armed.has(sp.id)) continue;
    seen.add(sp.id);
    const slot = rec.lvl ? Math.min(...sh.slots.filter((/** @type {any} */ s) => s.left > 0 && s.lvl >= rec.lvl).map((/** @type {any} */ s) => s.lvl)) : undefined;
    for (const way of rec.eff.pick?.length ? rec.eff.pick.map((/** @type {any} */ p) => p.id) : [undefined]) {
      for (const cmd of [{ t: 'cast', spell: sp.id, opts: { self: true, ...(way ? { way } : {}) } }, ...(slot && Number.isFinite(slot) ? [{ t: 'cast', spell: sp.id, slot, opts: { self: true, ...(way ? { way } : {}) } }] : [])]) {
        const r = play(j0, cmd, rules, { src: () => 0 });
        if (r.no) continue;
        // кость «потрачу сам» (Указание): считается добавленной, как после «Добавить» в лотке
        const h2 = structuredClone(r.journal.hero);
        for (const x of h2.state.act || []) if (x.id === sp.id) x.go = true;
        note({ ...r.journal, hero: h2 }, 'act:spell:' + sp.id);
      }
    }
  }
  return want;
}

/** Каким пошёл бросок к20: 1, 0, −1. @param {any} r */
const d20Adv = (r) => {
  const e = r?.no ? undefined : r.events.find((/** @type {any} */ x) => x.t === 'roll' && x.dice?.some((/** @type {any} */ d) => d.d === 20));
  return e && (e.adv || 0);
};

test('до броска: всё, что улучшает бросок, лоток предлагает, а предложенное применяется', () => {
  /** @type {string[]} */
  const miss = [];
  /** @type {string[]} */
  const broken = [];
  let offered = 0;
  for (const [tag, hero] of heroes()) {
    hero.state = { ...(hero.state || {}), insp: 1, conc: CONC };
    const j0 = journal(hero);
    const sh = derive(hero, rules);
    const rolls = rollsOf(sh);
    const want = mustOffer(j0, rolls);
    const rest = (sh.acts || []).filter((/** @type {any} */ x) => isRest(rules.acts.get(x.id)?.a)).map((/** @type {any} */ x) => x.id);
    // всегда: по спасброску, инициатива, атака; остальные — где есть что искать
    rolls.forEach(([cmd, q], k) => {
      const must = want.get(k);
      const always = k <= 1 || q.kind === 'init' || q.kind === 'attack' || q.kind === 'conc';
      if (!must && !always) return;
      // сам бросок сейчас невозможен (щит мешает арбалету, шипы — только в Ярости): лотка не будет
      const r0 = play(j0, cmd, rules, { src: () => 0 });
      if (r0.no && r0.no.code !== 'need') return;
      const m = boostModel(rules, { cmd, base: j0, on: [] });
      assert.ok(m, `${tag}: у броска ${q.kind} нет зоны усилений`);
      const keys = m.items.map((/** @type {any} */ x) => x.key);
      for (const id of rest) if (keys.some((/** @type {string} */ x) => x === 'act:' + id || x.startsWith('act:' + id + ':'))) miss.push(`${tag} ${q.kind}: дело отдыха ${id} предложено перед броском`);
      for (const key of must || []) if (!keys.some((/** @type {string} */ x) => x === key || x.startsWith(key + ':'))) miss.push(`${tag} ${q.kind}${q.ab ? ' ' + q.ab : ''}${q.skill ? ' ' + q.skill : ''}: нет ${key}`);
      // у мастера вдохновение — переброс после броска (правило стола): до броска его нет
      // преимущество у броска уже есть — второе ничего не даёт (SRD 5.1), и вдохновение зря не предлагается
      if (!sh.inspReroll) {
        const offers = m.items.some((/** @type {any} */ x) => x.key === 'insp');
        const plain = d20Adv(r0);
        const with1 = d20Adv(play(j0, { ...cmd, insp: true }, rules, { src: () => 0 }));
        if (with1 !== undefined && plain !== undefined && offers !== (with1 !== plain)) miss.push(`${tag} ${q.kind}: ${offers ? 'вдохновение ничего не даст, а предложено' : 'нет вдохновения'}`);
      }
      // предложенное применяется: умение, потом бросок
      for (const it of m.items) {
        offered++;
        let jj = j0;
        let no;
        for (const p of it.pre || []) { const r = play(jj, p, rules, { src: () => 0 }); if (r.no) { no = r.no; break; } jj = r.journal; }
        const r = no ? null : play(jj, { ...cmd, ...(it.patch || {}) }, rules, { src: () => 0 });
        if (no || (r?.no && r.no.code !== 'need')) broken.push(`${tag} ${q.kind}: «${it.n}» не применяется (${(no || r?.no).n})`);
      }
    });
  }
  assert.ok(offered > 300, `проверка не пустая: предложений ${offered}`);
  assert.deepEqual([...new Set(miss)].slice(0, 40), [], 'ядро знает, что это улучшает бросок, а лоток до броска не предлагает');
  assert.deepEqual([...new Set(broken)].slice(0, 40), [], 'лоток предлагает, а «Применить» получит отказ');
});

test('после броска: всё, что ядро принимает к этому броску, лоток предлагает и заранее называет', () => {
  /** @type {string[]} */
  const miss = [];
  let shownAll = 0;
  for (const [tag, hero0] of heroes()) {
    const sh0 = derive(hero0, rules);
    const con = [{ t: 'roll.save', ab: 'con' }, { kind: 'save', ab: 'con' }];
    const list = [con, [{ t: 'roll.save', ab: 'wis' }, { kind: 'save', ab: 'wis' }], [{ t: 'roll.check', ab: 'str' }, { kind: 'check', ab: 'str' }],
      [{ t: 'roll.check', ab: 'dex', skill: 'stealth' }, { kind: 'skill', skill: 'stealth', ab: 'dex' }], [{ t: 'roll.init' }, { kind: 'init' }],
      [{ t: 'roll.death' }, { kind: 'death' }], CONC_ROLL,
      ...(sh0.attacks || []).slice(0, 2).map((/** @type {any} */ a) => [{ t: 'attack', with: a.uid ?? a.with, mode: 'hit' }, { kind: 'attack', attack: a }])];
    for (const [cmd, q] of list) {
      const hero = structuredClone(hero0);
      if (q.kind === 'death') hero.state = { ...hero.state, hp: { ...(hero.state?.hp || {}), cur: 0 } };
      if (q.kind === 'conc') hero.state = { ...hero.state, conc: CONC };
      const j0 = journal(hero);
      const r = play(j0, cmd, rules, { src: () => 1 });
      if (r.no) continue;
      const ev = (r.events || []).find((/** @type {any} */ e) => e.t === 'roll' && e.dice?.length);
      if (!ev) continue;
      const h1 = r.journal.hero;
      const ctx = { hero: h1, sheet: derive(h1, rules), rules };
      const shown = q.kind === 'attack'
        ? [...attackItems(ctx, { t: 'attack', with: cmd.with, roll: ev.id }), ...afterItems(ctx, ev.id, 'miss', { with: cmd.with }, () => {})]
        : afterItems(ctx, ev.id, AFTER_EVENT[String(q.kind)]);
      shownAll += shown.length;
      const keys = new Set(shown.map((/** @type {any} */ x) => String(x.key).split(':')[0]));
      const will = new Set(afterWill(rules, hero, derive(hero, rules), q).map((x) => x.id));
      // всё предложенное заранее названо
      for (const k of keys) if (k !== 'spend' && !will.has(k)) miss.push(`${tag} ${q.kind}: «${k}» есть после броска, но в «После броска можно» не названо`);
      // всё, что ядро принимает к этому броску, предложено
      for (const a of ctx.sheet.acts || []) {
        const def = rules.acts.get(a.id)?.a;
        if (!def || def.cost === 'auto' || OTHERS_ROLL.has(a.id)) continue;
        const re = def.hook === 'reroll-fail';
        if (!re && !AFTER_ROLL.has(def.hook)) continue;
        // «только этим оружием», «только в свой ход»: подходит ли атака — решает ответ ядра offers, а не команда по номеру броска
        if (q.kind === 'attack' && def.if) continue;
        const rr = play(r.journal, re ? { t: 'reroll', roll: ev.id, via: a.id } : { t: 'use', act: a.id, opts: { roll: ev.id } }, rules, { src: () => 5 });
        if (!rr.no && !keys.has(a.id)) miss.push(`${tag} ${q.kind}: ядро принимает «${def.n || a.id}» (${a.id}), лоток после броска не предлагает`);
      }
    }
  }
  assert.ok(shownAll > 100, `проверка не пустая: предложений после броска ${shownAll}`);
  assert.deepEqual([...new Set(miss)].slice(0, 40), []);
});

/** Герои для заклинаний: чародей с Усиленным заклинанием, волшебник-прорицатель (Знамение, Везунчик) с Палящим лучом и он же воплотителем (Перегрузка). @returns {Array<[string, any]>} */
function spellHeroes() {
  const sorc = structuredClone(SORC5);
  for (const lv of sorc.build.lv) if (lv.picks?.metamagic) lv.picks.metamagic = ['quickened', 'empowered'];
  const wiz = structuredClone(WIZ20);
  if (!wiz.state.prep.wizard.includes('scorching-ray')) wiz.state.prep.wizard.push('scorching-ray');
  const evo = structuredClone(wiz);
  for (const lv of evo.build.lv) if (lv.sub === 'school-of-divination') lv.sub = 'school-of-evocation';
  const tm = structuredClone(SORC5);
  for (const lv of tm.build.lv) if (lv.picks?.metamagic) lv.picks.metamagic = ['transmuted', 'empowered'];
  return [['sorc5-empowered', sorc], ['sorc5-transmuted', tm], ['sorc5', structuredClone(SORC5)], ['wiz20', wiz], ['wiz20-evoker', evo], ...heroes().filter(([t]) => /@(11|20)$/.test(t))];
}

test('заклинания: атака заклинанием и лучи — усиления как у атаки; урон заклинания — метамагия и Перегрузка до броска', () => {
  /** @type {string[]} */
  const miss = [];
  /** @type {string[]} */
  const broken = [];
  let atkSeen = 0;
  let raySeen = 0;
  let dmgSeen = 0;
  let metaSeen = 0;
  const kinds = (/** @type {any} */ r) => (r.events || []).filter((/** @type {any} */ e) => e.t === 'roll').map((/** @type {any} */ e) => e.kind);
  /** Предложенное применяется: умение, потом бросок. @param {string} tag @param {any} j0 @param {any} cmd @param {any} m */
  const applies = (tag, j0, cmd, m) => {
    for (const it of m.items) {
      let jj = j0;
      let no;
      for (const p of it.pre || []) { const r = play(jj, p, rules, { src: () => 0 }); if (r.no) { no = r.no; break; } jj = r.journal; }
      const r = no ? null : play(jj, withOn(cmd, [it]), rules, { src: () => 0 });
      if (no || (r?.no && r.no.code !== 'need')) broken.push(`${tag} ${cmd.t} ${cmd.spell || cmd.with}: «${it.n}» не применяется (${(no || r?.no).n})`);
    }
  };
  for (const [tag, hero] of spellHeroes()) {
    hero.state = { ...(hero.state || {}), insp: 1 };
    const j0 = journal(hero);
    const sh = derive(hero, rules);
    const dmgAlters = (sh.acts || []).filter((/** @type {any} */ a) => (rules.acts.get(a.id)?.a?.alter || []).some((/** @type {any} */ x) => x.k === 'dmg.reroll' || x.k === 'dmg.max' || x.k === 'dmg.type'));
    /** Что ядро примет: ключ пункта лотка и проба; на вопрос «каким станет урон» — каждый ответ. @param {any} jj @param {any} c0 @param {string} key @param {any} patch @returns {string[]} */
    const accepts = (jj, c0, key, patch) => {
      const rr = play(jj, withOn(c0, [{ patch }]), rules, { src: () => 0 });
      if (!rr.no) return [key];
      if (rr.no.code !== 'need' || rr.no.need?.field !== 'to') return [];
      return (rr.no.need.from || []).flatMap((/** @type {string} */ to) => accepts(jj, c0, `${key}:${to}`, c0.t === 'cast' ? { ...patch, opts: { to } } : { ...patch, to }));
    };
    const seen = new Set();
    let atkDone = false;
    for (const sp of sh.spells || []) {
      const rec = rules.spells.get(sp.id);
      if (seen.has(sp.id) || !rec || !(rec.atk || rec.dmg)) continue;
      seen.add(sp.id);
      const slot = rec.lvl ? Math.min(...sh.slots.filter((/** @type {any} */ s) => s.left > 0 && s.lvl >= rec.lvl).map((/** @type {any} */ s) => s.lvl)) : undefined;
      if (rec.lvl && !Number.isFinite(slot)) continue;
      const cmd = { t: 'cast', spell: sp.id, ...(slot ? { slot } : {}) };
      const r = play(j0, cmd, rules, { src: () => 0 });
      if (r.no) continue;
      const rolled = kinds(r);
      const m = boostModel(rules, { cmd, base: j0, on: [], rolled });
      if (rec.atk && rolled.includes('attack')) {
        atkSeen++;
        if (!m || /** @type {any} */ (m).kind === 'dmg') { miss.push(`${tag} ${sp.id}: у атаки заклинанием нет зоны усилений`); continue; }
        if (!sh.inspReroll && !m.items.some((/** @type {any} */ x) => x.key === 'insp')) miss.push(`${tag} ${sp.id}: нет вдохновения`);
        applies(tag, j0, cmd, m);
        // всё, что улучшает эту атаку, — в списке (один раз на героя: проверка дорогая)
        if (!atkDone) {
          atkDone = true;
          const row = sh.attacks.find((/** @type {any} */ a) => a.kind === 'spell' && a.with === sp.id) || { kind: 'spell', with: sp.id, range: 'ranged', hit: 0 };
          const keys = m.items.map((/** @type {any} */ x) => x.key);
          for (const key of mustOffer(j0, [[cmd, { kind: 'attack', attack: row }]]).get(0) || []) {
            if (!keys.some((/** @type {string} */ x) => x === key || x.startsWith(key + ':'))) miss.push(`${tag} ${sp.id}: нет ${key}`);
          }
        }
        // лучи по одному: каждый луч — та же атака
        if (rec.rep !== undefined) {
          const r1 = play(j0, { ...cmd, one: true }, rules, { src: () => 0 });
          if (!r1.no && r1.journal.hero.state.rays) {
            raySeen++;
            const rc = { t: 'attack', with: sp.id, ray: true };
            const mr = boostModel(rules, { cmd: rc, base: r1.journal, on: [] });
            if (!mr || /** @type {any} */ (mr).kind === 'dmg') miss.push(`${tag} ${sp.id}: у луча нет зоны усилений`);
            else {
              if (!sh.inspReroll && !mr.items.some((/** @type {any} */ x) => x.key === 'insp')) miss.push(`${tag} ${sp.id} луч: нет вдохновения`);
              applies(tag, r1.journal, rc, mr);
            }
          }
        }
        // урон атаки заклинанием: Усиленное заклинание выбирают, когда бросают урон
        const dc = { t: 'attack', with: sp.id, mode: 'dmg', ...(slot ? { slot } : {}) };
        const md = boostModel(rules, { cmd: dc, base: r.journal, on: [] });
        for (const mm of ['empowered', 'transmuted']) {
          for (const key of accepts(r.journal, dc, 'meta:' + mm, { meta: [mm] })) {
            metaSeen++;
            if (!md?.items.some((/** @type {any} */ x) => x.key === key)) miss.push(`${tag} ${sp.id} урон: ядро принимает ${key}, лоток не предлагает`);
          }
        }
        if (md) applies(tag, r.journal, dc, md);
      } else if (rec.dmg && !rec.atk && rolled.includes('dmg')) {
        dmgSeen++;
        if (!m || /** @type {any} */ (m).kind !== 'dmg') { miss.push(`${tag} ${sp.id}: у урона заклинания нет зоны`); continue; }
        const keys = new Set(m.items.map((/** @type {any} */ x) => x.key));
        for (const a of dmgAlters) {
          const meta = a.id.startsWith('mm-');
          const patch = meta ? { meta: [a.id.slice(3)] } : { opts: { with: [a.id] } };
          for (const key of accepts(j0, cmd, meta ? 'meta:' + a.id.slice(3) : 'with:' + a.id, patch)) {
            metaSeen++;
            if (!keys.has(key)) miss.push(`${tag} ${sp.id}: ядро принимает ${key}, лоток до броска урона не предлагает`);
          }
        }
        applies(tag, j0, cmd, m);
      }
    }
  }
  assert.ok(atkSeen > 5 && raySeen > 0 && dmgSeen > 5 && metaSeen > 3, `проверка не пустая: атак ${atkSeen}, лучей ${raySeen}, урона ${dmgSeen}, метамагии ${metaSeen}`);
  assert.deepEqual([...new Set(miss)].slice(0, 40), [], 'заклинание бросает, а лоток не предлагает то, что ядро примет');
  assert.deepEqual([...new Set(broken)].slice(0, 40), [], 'лоток предлагает, а «Применить» получит отказ');
});

test('броски призванных: лоток предлагает только то, что меняет бросок другого существа, и всё такое, что ядро примет', () => {
  /** @type {string[]} */
  const miss = [];
  /** @type {string[]} */
  const wrong = [];
  let rolled = 0;
  let shownAll = 0;
  for (const [tag, hero0] of heroes()) {
    const hero = structuredClone(hero0);
    // волк «Призыва животных»: числа его собственные, от заклинателя не зависят — подходит любому герою
    hero.state = { ...(hero.state || {}), sum: [{ uid: 's1', id: 'wolf', via: 'conjure-animals', slot: 3, hp: { cur: 11, temp: 0 } }], insp: 1 };
    const j0 = journal(hero);
    const s = derive(hero, rules).sum[0];
    assert.ok(s, `${tag}: волк на листе`);
    const list = [{ t: 'summon.save', uid: s.uid, ab: 'wis' }, { t: 'summon.check', uid: s.uid, skill: 'perception' }, ...(s.attacks || []).slice(0, 1).map((/** @type {any} */ a) => ({ t: 'summon.attack', uid: s.uid, with: a.with }))];
    for (const cmd of list) {
      const r = play(j0, cmd, rules, { src: () => 1 });
      if (r.no) { wrong.push(`${tag} ${cmd.t}: ${r.no.n}`); continue; }
      const ev = (r.events || []).find((/** @type {any} */ e) => e.t === 'roll' && e.dice?.length);
      if (!ev) continue;
      rolled++;
      assert.equal(ev.sum, s.uid, `${tag} ${cmd.t}: бросок помечен как бросок призванного`);
      const h1 = r.journal.hero;
      const ctx = { hero: h1, sheet: derive(h1, rules), rules };
      const shown = afterItems(ctx, ev.id, /** @type {any} */ (AFTER_EVENT[ev.kind] || 'other-roll'));
      shownAll += shown.length;
      const keys = new Set(shown.map((/** @type {any} */ x) => String(x.key).split(':')[0]));
      for (const k of keys) {
        const def = rules.acts.get(k === 'spend' ? '' : k)?.a;
        if (k === 'spend' || !anyRollOk(def)) wrong.push(`${tag} ${cmd.t}: «${def?.n || k}» к броску призванного не подходит по книге, а лоток предлагает`);
      }
      // вдохновение героя к броску призванного не идёт
      if (!play(r.journal, { t: 'reroll', roll: ev.id, via: 'insp' }, rules, { src: () => 5 }).no) wrong.push(`${tag} ${cmd.t}: вдохновение героя перебрасывает бросок призванного`);
      for (const a of ctx.sheet.acts || []) {
        const def = rules.acts.get(a.id)?.a;
        if (!def || def.cost === 'auto') continue;
        const re = def.hook === 'reroll-fail';
        if (!re && !AFTER_ROLL.has(def.hook)) continue;
        const rr = play(r.journal, re ? { t: 'reroll', roll: ev.id, via: a.id } : { t: 'use', act: a.id, opts: { roll: ev.id } }, rules, { src: () => 5 });
        if (rr.no) continue;
        if (!anyRollOk(def)) wrong.push(`${tag} ${cmd.t}: ядро принимает «${def.n || a.id}» к броску призванного, а по книге оно только к своему`);
        else if (!keys.has(a.id)) miss.push(`${tag} ${cmd.t}: ядро принимает «${def.n || a.id}», лоток после броска призванного не предлагает`);
      }
      // Знамение: каждое число к броску видимого существа
      for (const v of new Set(h1.state?.dice?.portent || [])) if (!shown.some((/** @type {any} */ x) => x.key === 'portent:' + v)) miss.push(`${tag} ${cmd.t}: нет Знамения ${v}`);
    }
  }
  assert.ok(rolled > 300, `проверка не пустая: бросков призванных ${rolled}`);
  assert.ok(shownAll > 10, `проверка не пустая: предложений к броскам призванных ${shownAll}`);
  assert.deepEqual([...new Set(wrong)].slice(0, 40), []);
  assert.deepEqual([...new Set(miss)].slice(0, 40), []);
});
