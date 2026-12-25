// Всё о герое в одном месте (тред «Проверить, что приложение учитывает всё о герое», 2026-12-15): engine/core/gather.js.
//  — castWays называет ровно те способы наложить заклинание, которые принимает само ядро (cast), у всех тестовых
//    героев (все подклассы на уровнях 3, 11, 20), тестового волшебника 20 уровня и стендового чародея;
//    ядро научилось новому способу, а castWays его не знает (или наоборот), — проверка красная;
//  — у волшебника 20 уровня видны Мастерство заклинателя, бесплатный раз черты, фирменные заклинания, посох и палочки, ритуал из книги;
//  — rollSources находит постоянные прибавки (Боевой заклинатель, Бдительный, Посох силы, Кольцо защиты),
//    прибавки с условием (Чувство опасности) и каждую условную прибавку к броску, которую знает ядро.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { rules2014 } from '../../rules/2014/index.js';
import { makeRules } from '../../engine/format/check.js';
import { derive } from '../../engine/core/derive.js';
import { apply } from '../../engine/core/apply.js';
import { castWays, rollSources, keyFits, rollOffers, rollActs } from '../../engine/core/gather.js';
import { rollKeys } from '../../engine/core/rolls.js';
import { ABILITIES, SKILLS } from '../../engine/format/dict.js';
import { walk } from '../rules/helpers.js';
import { WIZ20 } from '../../samples/wiz20.js';

const bundle = rules2014();
const rules = makeRules(bundle);
const VIAS = ['free', 'slot', 'pact', 'res', 'alt', 'ritual'];
/** Отказ «так не накладывается»: способа нет. */
const NO_WAY = new Set(['bad', 'need-slot', 'no-ritual', 'no-alt', 'no-pact', 'not-prepared', 'not-known', 'not-in-book']);

/** Все тестовые герои: подклассы × уровни, плюс волшебник 20. @param {number[]} lvls */
function heroes(lvls) {
  /** @type {Array<[string, any]>} */
  const out = [['wiz20', WIZ20]];
  for (const cls of bundle.classes) {
    for (const sub of bundle.subclasses.filter((/** @type {any} */ s) => s.cls === cls.id)) {
      walk(sub.id, bundle, (lvl, h) => { if (lvls.includes(lvl)) out.push([`${sub.id}@${lvl}`, structuredClone(h)]); }, cls.id);
    }
  }
  return out;
}

/** Принимает ли ядро этот способ (на свежем герое). @param {any} h @param {any} sh @param {any} cmd */
function coreTakes(h, sh, cmd) {
  let r = apply(h, cmd, rules, { src: () => 9 });
  // ядро сначала спрашивает недостающее (вид урона, кого призвать): отвечаем первым вариантом
  for (let i = 0; i < 4 && r.no?.code === 'need' && r.no.need?.field; i++) {
    cmd = { ...cmd, opts: { ...(cmd.opts || {}), [r.no.need.field]: r.no.need.from?.[0] ?? 'x' } };
    r = apply(h, cmd, rules, { src: () => 9 });
  }
  if (r.no && (r.no.code === 'need' || r.no.code === 'no-comp')) return null; // компонента нет в сумке — способ не проверить
  if (r.no?.code === 'no-slot' && !sh.slots.some((/** @type {any} */ y) => y.max > 0)) return false;
  return !r.no || !NO_WAY.has(r.no.code);
}

test('castWays: те же способы наложить заклинание, что принимает ядро, у всех тестовых героев', () => {
  const miss = [];
  for (const [tag, h] of heroes([3, 11, 20])) {
    const sh = derive(h, rules);
    const ids = new Set([...sh.spells.map((/** @type {any} */ s) => s.id), ...Object.values(sh.book || {}).flat().filter((id) => rules.spells.get(id)?.ritual)]);
    for (const id of ids) {
      const ways = castWays(sh, rules, id);
      const resIds = [...new Set(sh.spells.filter((/** @type {any} */ s) => s.id === id && s.res).map((/** @type {any} */ s) => s.res))];
      for (const via of VIAS) {
        const cmds = via === 'res' && resIds.length ? resIds.map((res) => ({ t: 'cast', spell: id, via, res }))
          : [{ t: 'cast', spell: id, via, ...(via === 'slot' ? { slot: Math.max(1, rules.spells.get(id).lvl) } : {}) }];
        for (const cmd of cmds) {
          const core = coreTakes(h, sh, cmd);
          if (core === null) continue;
          const mine = ways.some((w) => w.via === via && (via !== 'res' || w.res === /** @type {any} */ (cmd).res));
          if (core !== mine) miss.push(`${tag} ${id} ${via}${/** @type {any} */ (cmd).res ? ':' + /** @type {any} */ (cmd).res : ''}: ядро ${core ? 'принимает' : 'не принимает'}, castWays ${mine ? 'называет' : 'не называет'}`);
        }
      }
      for (const w of ways.filter((x) => x.via === 'act')) {
        const r = apply(h, w.cmd, rules, { src: () => 9 });
        if (r.no && NO_WAY.has(r.no.code)) miss.push(`${tag} ${id}: кнопка вещи ${w.n} не накладывает (${r.no.n})`);
      }
    }
  }
  assert.deepEqual(miss, []);
});

test('castWays у волшебника 20: Мастерство, черта, фирменные, посох, палочки, ритуал из книги', () => {
  const sh = derive(WIZ20, rules);
  /** @param {string} id */
  const vias = (id) => castWays(sh, rules, id).map((w) => w.via + (w.from ? ':' + w.from : w.via === 'act' ? ':' + w.n : ''));
  // Щит: ячейкой и без ячейки (Мастерство заклинателя)
  assert.deepEqual(vias('shield'), ['slot', 'free:Мастерство заклинателя']);
  // Туманный шаг: ячейкой, без ячейки (Мастерство), бесплатный раз от черты
  assert.deepEqual(vias('misty-step'), ['slot', 'free:Мастерство заклинателя', 'res:Затронутый феями']);
  // Контрзаклинание: ячейкой и бесплатный раз (Фирменное заклинание)
  assert.deepEqual(vias('counterspell'), ['slot', 'res:Фирменное заклинание']);
  // Огненный шар: ещё и Посохом силы (настроен); палочка огненных шаров без настройки не накладывает — её нет
  assert.deepEqual(vias('fireball'), ['slot', 'res:Фирменное заклинание', 'act:Посох силы']);
  // посох тратит заряды: сколько и сколько осталось
  const staff = castWays(sh, rules, 'fireball').find((w) => w.n === 'Посох силы');
  assert.equal(staff?.price, 5);
  assert.equal(staff?.left, 20);
  // ритуал прямо из книги, хотя не подготовлено
  const book = Object.values(sh.book).flat().find((id) => rules.spells.get(id)?.ritual && !sh.spells.some((/** @type {any} */ s) => s.id === id));
  assert.ok(book);
  assert.deepEqual(vias(/** @type {string} */ (book)), ['ritual']);
  // ячейкой: какие круги сейчас есть
  const slot = castWays(sh, rules, 'shield')[0];
  assert.deepEqual(slot.lvls, [1, 2, 3, 4, 5, 6, 7, 8, 9]);
});

test('rollSources у волшебника 20: постоянные прибавки названы, а не только сложены в число', () => {
  const sh = derive(WIZ20, rules);
  /** @param {any} q */
  const names = (q) => rollSources(sh, rules, q).always.map((/** @type {any} */ e) => e.src?.n);
  assert.ok(names({ kind: 'conc' }).includes('Боевой заклинатель'));
  assert.ok(names({ kind: 'init' }).includes('Бдительный'));
  const dex = names({ kind: 'save', ab: 'dex' });
  assert.ok(dex.includes('Посох силы') && dex.includes('Кольцо защиты'), dex.join(', '));
  // проверка Ловкости — не спасбросок: Посох силы не касается
  assert.ok(!names({ kind: 'check', ab: 'dex' }).includes('Посох силы'));
  // Знамение (решают до броска) и Везунчик — умения к своему броску
  const acts = rollSources(sh, rules, { kind: 'save', ab: 'wis' }).acts.map((/** @type {any} */ a) => a.id);
  assert.ok(acts.includes('portent-self') && acts.includes('lucky-roll'), acts.join(', '));
  // Ускорение подготовлено: преимущество на спасброски Ловкости
  assert.ok(rollSources(sh, rules, { kind: 'save', ab: 'dex' }).spells.some((/** @type {any} */ s) => s.id === 'haste'));
});

test('rollSources: каждую условную прибавку к броску, которую знает ядро, найдёт хоть один бросок', () => {
  /** @type {any[]} */
  const qs = [{ kind: 'init' }, { kind: 'conc' }, { kind: 'death' }];
  for (const ab of ABILITIES) qs.push({ kind: 'save', ab }, { kind: 'check', ab });
  for (const skill of Object.keys(SKILLS)) qs.push({ kind: 'skill', skill });
  qs.push({ kind: 'attack', range: 'melee' }, { kind: 'attack', range: 'ranged' }, { kind: 'attacked' });
  const lost = new Set();
  let found = 0;
  for (const [tag, h] of heroes([20])) {
    const sh = derive(h, rules);
    for (const hint of sh.hints) {
      // к броску к20: преимущество, помеха, прибавка, «не ниже»
      if (!/^(adv|dis|noadv)\.|^roll\.min\.|^(save|check|skill)\.|^init$/.test(hint.k) || /^(save|check|skill)\.(prof|exp|or|half|fail)/.test(hint.k)) continue;
      found++;
      if (!qs.some((q) => keyFits(hint.k, q, rollKeys(q)))) lost.add(`${tag}: ${hint.src?.n} ${hint.k} если ${hint.if}`);
    }
  }
  assert.ok(found > 20, `условных прибавок к броскам у тестовых героев: ${found}`);
  assert.deepEqual([...lost], []);
  // Чувство опасности варвара: преимущество на спасброски Ловкости, если видит источник
  let barb;
  walk('path-of-the-berserker', bundle, (l, h) => { if (l === 3) barb = structuredClone(h); }, 'barbarian');
  const ifs = rollSources(derive(barb, rules), rules, { kind: 'save', ab: 'dex' }).ifs;
  assert.ok(ifs.some((/** @type {any} */ x) => x.src?.n === 'Чувство опасности'), JSON.stringify(ifs));
});

test('заклинание на себя без эффекта заклинателя работает эффектом цели; Мантия архимага посчитана целиком', () => {
  const h = structuredClone(WIZ20);
  h.state.prep.wizard.push('protection-from-evil-and-good', 'protection-from-energy');
  // Защита от зла и добра на себя: помеха атакующим из шести видов существ — подсказкой (вид атакующего ядро не знает)
  let r = apply(h, { t: 'cast', spell: 'protection-from-evil-and-good', via: 'slot', slot: 1, opts: { self: true } }, rules, { src: () => 9 });
  assert.equal(r.no, undefined);
  assert.ok(derive(r.hero, rules).hints.some((/** @type {any} */ x) => x.k === 'dis.attacked' && x.src?.id === 'protection-from-evil-and-good'));
  // Защита от энергии: «на кого?», потом «какой вид?», на себя — сопротивление
  r = apply(h, { t: 'cast', spell: 'protection-from-energy', via: 'slot', slot: 3 }, rules, { src: () => 9 });
  assert.equal(r.no?.need?.field, 'self');
  r = apply(h, { t: 'cast', spell: 'protection-from-energy', via: 'slot', slot: 3, opts: { self: true } }, rules, { src: () => 9 });
  assert.equal(r.no?.need?.field, 'way');
  r = apply(h, { t: 'cast', spell: 'protection-from-energy', via: 'slot', slot: 3, opts: { self: true, way: 'fire' } }, rules, { src: () => 9 });
  assert.ok(derive(r.hero, rules).defense.res.includes('fire'));
  // на другого — у самого героя ничего не меняется
  r = apply(h, { t: 'cast', spell: 'protection-from-energy', via: 'slot', slot: 3, opts: { self: false } }, rules, { src: () => 9 });
  assert.ok(!derive(r.hero, rules).defense.res.includes('fire'));
  // Мантия архимага: КД 15 + Ловкость без доспеха, преимущество против заклинаний и магии — подсказкой к спасброскам
  const sh = derive(WIZ20, rules);
  assert.ok(sh.acParts.some((/** @type {any} */ p) => p.what === 'calc' && p.src?.id === 'robe-of-the-archmagi'));
  const ifs = rollSources(sh, rules, { kind: 'save', ab: 'wis' }).ifs.map((/** @type {any} */ x) => `${x.src?.n} ${x.if}`);
  assert.deepEqual(ifs, ['Мантия архимага vs:spell', 'Мантия архимага vs:magic']);
});

test('rollOffers: лоток и левая шторка берут один и тот же список заклинаний и умений из ядра', () => {
  const sh = derive(WIZ20, rules);
  const o = rollOffers(sh, rules, WIZ20);
  assert.deepEqual(o.spells.map((a) => a.id), rollActs(rules, sh, WIZ20).filter((a) => a.kind === 'spell').map((a) => a.id));
  assert.ok(o.spells.length > 0 && o.acts.length > 0);
  assert.ok(o.acts.every(({ def }) => def.eff || def.spell));
});
