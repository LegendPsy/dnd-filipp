// ЗАКЛИНАНИЯ 2024 ГОДА (rules/2024/spells): то же, что проверки держат у записей 2014 года, — у изменённых и новых.
// Числа против английской книги сверяет tools/spells-2024.js check (книги в репозитории нет), здесь — что запись сама себе
// не противоречит: слова говорят те же кости, после броска лист знает, что случилось, плитка подписана, всё нажимается.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spells } from '../../rules/2024/spells/index.js';
import { LISTS } from '../../rules/2024/spells/lists.js';
import { apply } from '../../engine/core/apply.js';
import { derive } from '../../engine/core/derive.js';
import { offers } from '../../engine/core/offers.js';
import { textsOf } from '../../engine/ui/texts.js';
import { spellGist } from '../../engine/ui/tabs/fight.js';
import { textShape, textDice } from '../helpers/spell-words.js';
import { R14, R24, caster, cast, hit, FIGHT, NEXT } from '../helpers/kit-24.js';

const IDS = Object.keys(spells);
const all = IDS.map((id) => /** @type {any} */ (R24.spells.get(id)));
const W = textsOf(R24);

test('записи: у каждой страница книги 2024 года, свой id и свои слова; новая названа целиком', () => {
  for (const [i, s] of all.entries()) {
    assert.ok(s, `${IDS[i]}: записи нет в наборе 2024 года`);
    assert.equal(s.id, IDS[i]);
    assert.ok(s.page > 0, `${s.id}: впишите page`);
    assert.ok(s.text?.s && s.text.f, `${s.id}: слова (text.s и text.f) лежат рядом с записью`);
    if (typeof spells[s.id] === 'function') assert.ok(R14.spells.has(s.id) && !R14.spells.get(s.id).off, `${s.id}: правка записи 2014 года, а её нет`);
    else for (const k of ['n', 'en', 'book', 'lvl', 'school', 'time', 'range', 'comp', 'dur', 'lists']) assert.ok(s[k] !== undefined, `${s.id}: нет ${k}`);
  }
});

test('слова: коротко и целиком, кости те же, что в числах', () => {
  for (const s of all) {
    textShape(s, s.text);
    textDice(s, s.text);
  }
});

/** Провал значит только урон (или ничего, кроме состояния, которое лист говорит сам). */
const ONLY_DMG = new Set([
  'acid-splash', 'inflict-wounds', 'shatter', 'wither-and-bloom', // круги 0–2
  'conjure-animals', 'conjure-barrage', 'glyph-of-warding', 'wind-wall', 'spirit-guardians', 'hunger-of-hadar', // круг 3
  'blight', 'conjure-woodland-beings', 'ice-storm', 'control-water', 'spellfire-storm', 'mordenkainens-faithful-hound', // круг 4
  'cloudkill', 'flame-strike', 'negative-energy-flood', 'conjure-volley', 'storm-of-radiance', // круг 5
  'finger-of-death', 'circle-of-death', 'otilukes-freezing-sphere', 'blade-barrier', 'conjure-celestial', 'incendiary-cloud', 'tsunami', 'detonate', // круги 6–9
]);
test('после броска: лист знает, что при провале; фраза без точки, попадание с точкой', () => {
  for (const s of all) {
    const t = W.after(s.id) || {};
    if (s.save && !s.cond && !s.eff?.pick && !ONLY_DMG.has(s.id)) assert.ok(t.fail, `${s.id}: впишите text.fail или, если провал значит только урон, в ONLY_DMG`);
    if (s.text.fail || s.text.ok) assert.ok(s.save, `${s.id}: провал без спасброска`);
    if (s.text.hit) assert.ok(s.atk, `${s.id}: попадание без броска атаки`);
    for (const w of [t.fail, t.ok]) if (w) assert.doesNotMatch(w, /[.!]$/, `${s.id}: продолжение фразы, точку ставит лист`);
    if (t.hit) assert.match(t.hit, /\.$/, `${s.id}: полное предложение`);
  }
});

test('плитка: подпись не длиннее 16 знаков, длинную заметку вместо неё не показываем', () => {
  for (const s of all) {
    if (s.text.g) assert.ok(s.text.g.length <= 16, `${s.id}: «${s.text.g}» ${s.text.g.length} знаков`);
    const g = spellGist({ sheet: { lvl: 1 }, rules: R24 }, s);
    assert.ok(!(s.note && g === String(s.note).split(/[;.]/)[0] && g.length > 16), `${s.id}: впишите text.g вместо «${g}»`);
  }
});

test('атака со сроком: сказано, что с заклинанием после промаха', () => {
  const fine = new Set(['produce-flame', 'starry-wisp', 'melfs-acid-arrow', 'spiritual-weapon', 'grasping-vine', 'witch-bolt', 'conjure-fey', 'mordenkainens-sword', 'holy-star', 'blade-of-disaster']);
  for (const s of all) {
    if (!s.atk || (s.dur === 'inst' && !s.eff?.dur) || fine.has(s.id)) continue;
    assert.ok([].concat(s.eff?.endBy ?? []).includes(/** @type {never} */ ('miss')), `${s.id}: впишите eff.endBy: 'miss' или добавьте в список повторяемых`);
  }
});

test('списки классов: настоящие классы, по порядку, и не те же, что в 2014', () => {
  for (const [id, l] of Object.entries(LISTS)) {
    assert.ok(R14.spells.has(id), id);
    assert.deepEqual(l, [...new Set(l)].sort(), id);
    for (const c of l) assert.ok(R24.classes.has(c), `${id}: ${c}`);
    const was = R14.spells.get(id);
    assert.ok(was.listsOpt || String([...was.lists].sort()) !== String(l), `${id}: список тот же, строка лишняя`);
  }
});

// ——— всё нажимается ———

const src = () => 9;
const go = (/** @type {any} */ h, /** @type {any} */ cmd) => apply(h, cmd, R14, { src });
/** Ответить на вопросы ядра первым ответом. @param {any} h @param {any} cmd @param {string} id */
function ask(h, cmd, id) {
  for (let i = 0; i < 6; i++) {
    const r = /** @type {any} */ (go(h, cmd));
    if (!r.no) return r;
    const f = r.no.need?.field;
    assert.ok(f && r.no.need.from, `${id}: отказ «${r.no.n}»`);
    const v = f === 'comp' ? 'gm' : f === 'slots' ? [r.no.need.from[0]] : r.no.need.from[0];
    cmd = { ...cmd, opts: { ...cmd.opts, ...(f.startsWith('pick.') ? { pick: { ...cmd.opts?.pick, [f.slice(5)]: v } } : { [f]: v }) } };
  }
  throw new Error(`${id}: вопросы не кончаются`);
}

/** Ответ, который игрок пишет словами, и заклинание, без которого это не накладывается. @type {Record<string, {opts: any, also: string[]}>} */
const WORDS = { contingency: { opts: { when: 'у меня 0 хитов' }, also: ['haste'] } };

test('каждое накладывается своей и старшей ячейкой, и каждая его кнопка нажимается', () => {
  let n = 0;
  for (const s of all) {
    // колдун последним: старшие круги у него таинственным арканумом, а не ячейкой
    const cls = [...s.lists].sort((a, b) => Number(a === 'warlock') - Number(b === 'warlock')).find((/** @type {string} */ x) => x !== 'artificer') || 'artificer';
    for (const slot of s.lvl ? [s.lvl, Math.min(9, s.lvl + 1)] : [0]) {
      const calm = !['action', 'bonus', 'reaction'].includes(s.time);
      // два выстрела («Быстрый колчан») делают тем, что в руках: если заклинание называет оружие, герой держит его
      const held = (s.eff?.acts || []).map((/** @type {any} */ a) => a.grant?.only).find((/** @type {any} */ x) => String(x).startsWith('with:'))?.slice(5).split('|')[0];
      let h = caster(cls, 20, [s.id, ...(WORDS[s.id]?.also || [])], { items: [held ? [held, 'both'] : ['quarterstaff', 'main'], ['emblem']] });
      // возвращать можно только потраченное
      h.state.slots = { used: (s.eff?.acts || []).some((/** @type {any} */ a) => a.slotBack) ? { 1: 1 } : {} };
      const sh0 = /** @type {any} */ (derive(h, R14));
      const cell = s.lvl && sh0.slots.some((/** @type {any} */ x) => x.lvl === slot && x.max) ? { slot } : {};
      if (!calm) for (const c of FIGHT) h = go(h, c).hero;
      if ([].concat(s.when).includes(/** @type {never} */ ('my-hit'))) {
        if (/ranged/.test(s.if)) continue;
        h = go(h, hit('w0')).hero;
        const o = offers(h, { t: 'my-hit', with: 'w0' }, R14).list.filter((x) => x.kind === 'spell' && x.id.split(':')[0] === s.id);
        assert.ok(o.length && o.every((x) => x.can), `${s.id}: после попадания не предлагается`);
        h = go(h, { t: 'attack', with: 'w0', mode: 'dmg', add: [{ ...o[0].cmd, ...cell }] }).hero;
      } else if (s.less) h = ask(h, { t: 'hp.damage', n: 60, dodge: true, by: s.id, ...(cell.slot ? { opts: cell } : {}) }, s.id).hero; // вычитает сама запись урона
      else h = ask(h, { ...cast(s.id), ...cell, ...(WORDS[s.id] && { opts: WORDS[s.id].opts }) }, s.id).hero;
      n++;
      if (!calm) for (const c of NEXT) h = go(h, c).hero;
      const sh = /** @type {any} */ (derive(h, R14));
      for (const a of s.eff?.acts || []) {
        if (a.next || a.cost === 'auto' || a.less || a.hook === 'res-dmg' || !sh.acts.some((/** @type {any} */ x) => x.id === a.id)) continue;
        // запас, который сначала копят (use.gain): сперва нажать то, что его пополняет
        const box = a.use?.gain ? a.id : (a.pay || []).map((/** @type {any} */ p) => p.res).find((/** @type {any} */ id) => s.eff.acts.some((/** @type {any} */ x) => x.id === id && x.use?.gain));
        const fill = box && s.eff.acts.find((/** @type {any} */ x) => x.regain?.res === box);
        ask(fill ? ask(h, { t: 'use', act: fill.id }, fill.id).hero : h, { t: 'use', act: a.id }, a.id);
      }
    }
  }
  assert.ok(n >= IDS.length, `${n}`);
});
