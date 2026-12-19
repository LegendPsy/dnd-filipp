// Сверка заклинаний приложения не из SRD (дополнения и PHB вне SRD) с базой «как работает»
// tests/sources/supplements/spells.json: факты из английского оригинала, ссылка и короткая цитата dnd.su.
// Поля: круг, школа, время, дальность, компоненты, ритуал, длительность, концентрация,
// атака заклинанием, спасброски и виды урона (ищутся во всей записи, включая эффекты и действия).
// Разошлось с оригиналом — сначала исправить данные; если у нас верно, объяснить в KNOWN.

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { rules2014 } from '../../rules/2014/index.js';

/** @type {any[]} */
const BASE = JSON.parse(readFileSync(new URL('../sources/supplements/spells.json', import.meta.url), 'utf8'));
/** @type {Map<string, any>} */
const OURS = new Map(rules2014().spells.map((/** @type {any} */ s) => [s.id, s]));

/**
 * Известные отличия. ok — у нас верно, объяснение почему; todo — у нас неполно, ждёт починки
 * (список для треда «что к чему применимо»). Новое расхождение без записи здесь роняет проверку.
 * @type {Record<string, Record<string, string>>}
 */
const KNOWN = {
  'control-flames': { dur: 'ok: «мгновенная или 1 час» — у нас special' },
  'mold-earth': { dur: 'ok: «мгновенная или 1 час» — у нас special' },
  'shape-water': { dur: 'ok: «мгновенная или 1 час» — у нас special' },
  'chaos-bolt': { dmg: 'ok: вид урона выбирает кубик в hook chaos-bolt' },
  'conjure-barrage': { dmg: 'ok: урон вида оружия или боеприпаса, в оригинале вид не назван' },
  'conjure-volley': { dmg: 'ok: урон вида оружия или боеприпаса, в оригинале вид не назван' },
  'create-homunculus': { dmg: 'ok: колющий урон от пореза при накладывании (2к4), в метках оригинала не отмечен' },
  'armor-of-agathys': { dmg: 'todo: урон холодом атакующему записан словами' },
  'kinetic-jaunt': { dmg: 'todo: урон силовым полем при проходе сквозь существо записан словами' },
  'phantasmal-force': { dmg: 'todo: урон психической энергией от иллюзии записан словами' },
  'flame-arrows': { dmg: 'todo: +1к6 огнём у боеприпасов из колчана записан словами' },
  'crusaders-mantle': { dmg: 'todo: +1к4 излучением союзникам в ауре записан словами' },
  'elemental-weapon': { dmg: 'todo: +1к4 урона выбранного вида оружию записан словами' },
  'elemental-bane': { dmg: 'todo: +2к6 урона выбранного вида записан словами' },
  'shadow-of-moil': { dmg: 'todo: 2к8 некротической энергией атакующему записан словами' },
  'transmute-rock': { save: 'todo: спасбросок Силы и урон дробящий при обрушении записаны словами', dmg: 'todo: см. save' },
  'holy-weapon': { save: 'todo: вспышка с Телосложением и излучением записана словами', dmg: 'todo: см. save' },
  'tensers-transformation': { save: 'todo: Телосложение в конце, урон силовым полем записаны словами', dmg: 'todo: см. save' },
  'control-winds': { save: 'todo: спасбросок Силы у восходящего потока записан словами' },
  'summon-draconic-spirit': { save: 'todo: спасбросок Ловкости у дыхания духа в существе, не в заклинании' },
  'synaptic-static': { save: 'ok: спасбросок Телосложения не у цели, а за концентрацию (вычитается к6), записан в эффекте' },
  'whirlwind': { save: 'todo: второй спасбросок (Сила) у затянутого в смерч записан словами' },
  'illusory-dragon': { save: 'todo: спасбросок Интеллекта от дыхания записан словами' },
  'power-word-pain': { save: 'todo: спасбросок Телосложения в конце хода цели записан словами' },
  'nathairs-mischief': { save: 'todo: спасброски Ловкости и Мудрости у эффектов таблицы к4 записаны словами' },
  'wrath-of-nature': { atk: 'todo: дальнобойная атака заклинанием камнями записана словами', save: 'todo: спасбросок Ловкости корней и Силы деревьев записаны словами' },
};

/** Заклинания, которых на dnd.su нет (книга не переведена) или страница не скачалась. */
const NO_DNDSU = ['create-spelljamming-helm', 'catnap'];

/** @param {any} o @param {{dmg:Set<string>, save:Set<string>, atk:Set<string>}} acc */
const deep = (o, acc) => {
  if (Array.isArray(o)) { for (const x of o) deep(x, acc); return acc; }
  if (!o || typeof o !== 'object') return acc;
  for (const [k, v] of Object.entries(o)) {
    if (k === 'dmg' && Array.isArray(v)) for (const d of v) if (d && d.t) for (const t of [].concat(d.t)) if (t !== 'roll') acc.dmg.add(t);
    if (k === 'save' && v && v.ab) for (const a of [].concat(v.ab)) acc.save.add(a);
    if (k === 'atk' && typeof v === 'string') acc.atk.add(v);
    deep(v, acc);
  }
  return acc;
};
/** @param {any} d */
const durOf = (d) => String(d).replace(/^upto /, '');

test('база дополнений: 187 заклинаний, у каждого ссылка на источник и цитата', () => {
  assert.equal(BASE.length, 187);
  for (const b of BASE) {
    assert.ok(OURS.has(b.id), `${b.id}: нет в приложении`);
    assert.ok(b.quote && b.quote.en, `${b.id}: нет цитаты оригинала`);
  }
  // dnd.su есть у всех, кроме заклинания из книги, которой там нет
  const noUrl = BASE.filter((b) => !b.url).map((b) => b.id);
  assert.ok(noUrl.every((i) => NO_DNDSU.includes(i)), `без ссылки на dnd.su: ${noUrl.join(', ')}`);
});

test('поля заклинаний совпали с оригиналом', () => {
  /** @type {string[]} */
  const bad = [];
  /** @type {string[]} */
  const todo = [];
  for (const b of BASE) {
    const s = OURS.get(b.id);
    const skip = KNOWN[b.id] || {};
    /** @param {string} f @param {any} orig @param {any} ours */
    const cmp = (f, orig, ours) => {
      if (String(orig) === String(ours)) return;
      if (skip[f]) { if (skip[f].startsWith('todo')) todo.push(`${b.id}.${f}`); return; }
      bad.push(`${b.id}.${f}: в оригинале «${orig}», у нас «${ours}»`);
    };
    cmp('lvl', b.lvl, s.lvl);
    cmp('school', b.school, s.school);
    cmp('time', b.time, s.time);
    cmp('range', b.range, s.range);
    cmp('comp', b.comp, s.comp);
    cmp('ritual', b.ritual, !!s.ritual);
    cmp('dur', b.dur, durOf(s.dur));
    cmp('conc', b.conc, !!s.conc);
    const acc = deep(s, { dmg: new Set(), save: new Set(), atk: new Set() });
    // Атака оружием как часть накладывания (Громовой клинок) — не атака заклинанием
    const atk = b.atk === 'weapon-melee' ? null : b.atk;
    const ourAtk = s.atk || (acc.atk.has('melee-spell') ? 'melee-spell' : acc.atk.has('ranged-spell') ? 'ranged-spell' : null);
    cmp('atk', atk, ourAtk);
    const lost = (/** @type {string[]} */ need, /** @type {Set<string>} */ have) => need.filter((x) => !have.has(x)).join(',');
    if (b.save) cmp('save', '', lost(b.save, acc.save));
    if (b.dmg) cmp('dmg', '', lost(b.dmg, acc.dmg));
    const extra = [...acc.dmg].filter((x) => !(b.dmg || []).includes(x)).join(',');
    cmp('dmg', '', extra);
  }
  if (todo.length) console.log(`ждут починки (${todo.length}): ${todo.join(', ')}`);
  assert.deepEqual(bad, []);
});

test('в KNOWN нет лишних записей', () => {
  for (const id of Object.keys(KNOWN)) assert.ok(BASE.find((b) => b.id === id), `${id}: нет в базе`);
});
