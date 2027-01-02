// @ts-check
// Смена основы у готового героя («Правила стола», table.set {k: 'base'}): класс, подкласс, раса, предыстория и черты остаются того
// года, с каким герой создан, меняются общие правила и всё, что он возьмёт дальше; потраченное остаётся потраченным, «Отменить»
// возвращает всё. Тот же герой, переведённый туда и обратно, — слово в слово прежний лист.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { LATE } from './late-classes.js';
import { makeTables } from '../../rules/table.js';
import { quick } from '../../rules/2014/create/quick.js';
import { creator } from '../../engine/create/create.js';
import { leveler } from '../../engine/create/levelup.js';
import { checkHero } from '../../engine/format/hero.js';
import { derive } from '../../engine/core/derive.js';
import { apply } from '../../engine/core/apply.js';
import { journal, play } from '../../engine/core/journal.js';
import { newHero, nextLevel } from '../helpers/new-hero.js';

const T = makeTables(), PLAIN = T.of({}), OLD = creator(PLAIN, { quick });
const sheet = (/** @type {any} */ h) => /** @type {any} */ (derive(h, T.of(h)));
const face = (/** @type {any} */ h) => JSON.stringify({ ...sheet(h), own: undefined }, (k, v) => (v instanceof Map ? [...v] : typeof v === 'function' ? 'fn' : v));
/** @param {any} h @param {{id: string, cls: string}} sub @param {number} n */
function up(h, sub, n) {
  while (h.build.lv.length < n) {
    const rules = T.of(h), next = nextLevel(leveler(rules), h, sub), r = /** @type {any} */ (next.entry ? apply(h, { t: 'level.up', entry: next.entry }, rules, {}) : { no: { n: next.no } });
    assert.equal(r.no, undefined, `${sub.id}, ${h.build.lv.length + 1}: ${r.no?.n}`);
    h = r.hero;
  }
  return h;
}
const go = (/** @type {any} */ h, /** @type {any} */ cmd) => { const r = /** @type {any} */ (apply(h, cmd, T.of(h), { src: () => 3 })); assert.equal(r.no, undefined, `${cmd.t}: ${r.no?.n}`); return r.hero; };
const turn = (/** @type {any} */ h, /** @type {string} */ v, /** @type {any} */ picks = undefined) => apply(h, { t: 'table.set', k: 'base', v, ...(picks ? { picks } : {}) }, T.of(h), {});

test('герой 2014 года на основе 2024: свой класс, раса и предыстория остались, общие правила новые', () => {
  const was = up(newHero('sorcerer', { C: OLD, race: 'half-orc', bg: 'acolyte', sub: 'draconic-bloodline' }), { id: 'draconic-bloodline', cls: 'sorcerer' }, 5);
  const h = /** @type {any} */ (turn(was, '2024')).hero;
  assert.equal(h.edition, '2024');
  assert.deepEqual(h.build, was.build, 'взятое то же');
  assert.deepEqual(h.house.kept, { 'bg:acolyte': '2014', 'cls:sorcerer': '2014', 'rule:origin': '2014' });
  assert.deepEqual(checkHero(h, T.of(h)), []);
  const a = sheet(was), b = sheet(h);
  for (const k of ['scores', 'hp', 'slots', 'langs', 'level']) assert.deepEqual(b[k], a[k], k);
  assert.equal(T.of(h).play.insp, T.of({ edition: '2024' }).play.insp, 'вдохновение уже по новым правилам');
  assert.equal(T.of(h).classes.get('sorcerer')?.sub.at, 1);
  assert.equal(T.of(h).races.get('half-orc')?.asi?.str, 2, 'прибавки у него по-прежнему от расы');
  // у другого героя за тем же столом класс уже новый
  assert.equal(T.of({ edition: '2024' }).classes.get('sorcerer')?.sub.at, 3);
});

test('потраченное остаётся потраченным, «Отменить» возвращает всё, дорога назад — прежний лист', () => {
  let h = up(newHero('sorcerer', { C: OLD, sub: 'wild-magic' }), { id: 'wild-magic', cls: 'sorcerer' }, 7);
  h = go(go(go(h, { t: 'hp.damage', n: 9, type: 'fire' }), { t: 'res.set', res: 'sorcery-points', used: 3 }), { t: 'slot.set', lvl: 1, used: 2 });
  const r = /** @type {any} */ (turn(h, '2024'));
  assert.equal(r.no, undefined, r.no?.n);
  const a = sheet(h), b = sheet(r.hero);
  assert.equal(b.hp.cur, a.hp.cur);
  assert.deepEqual(b.slots.map((/** @type {any} */ x) => x.left), a.slots.map((/** @type {any} */ x) => x.left));
  assert.equal(b.res['sorcery-points'].left, a.res['sorcery-points'].left);
  const j = play(journal(h), { t: 'table.set', k: 'base', v: '2024' }, PLAIN);
  assert.equal(/** @type {any} */ (j.journal).hero.edition, '2024');
  assert.deepEqual(/** @type {any} */ (play(/** @type {any} */ (j.journal), { t: 'undo' }, PLAIN)).journal.hero, h);
  const back = /** @type {any} */ (turn(r.hero, '2014')).hero;
  assert.equal(back.house?.kept, undefined, 'назад на своей основе помнить нечего');
  assert.equal(face(back), face(h));
});

test('уровни после смены: класс растёт по-старому, а черты, заклинания и второй класс уже 2024 года', () => {
  const was = up(newHero('fighter', { C: OLD, bg: 'soldier' }), { id: 'champion', cls: 'fighter' }, 3);
  // «Мастерство оружия» пришло с основой: его спрашивают вместе с решением
  const no = /** @type {any} */ (turn(was, '2024')).no;
  assert.match(no?.n || '', /Мастерство|Освоенное оружие/);
  const h = { ...was, edition: '2024', house: { ...was.house, kept: T.turn(was, { k: 'base', v: '2024' }).house.kept, opt: { multi: true } } };
  const R = T.of(h), L = leveler(R), q = /** @type {any} */ (L.questions(h, L.start(h, 'fighter')).find((/** @type {any} */ x) => x.kind === 'asi'));
  assert.ok(q.feats.length > 10, 'черты в правилах 2024 года согласия мастера не ждут');
  assert.ok(q.feats.every((/** @type {any} */ f) => R.feats.get(f.id)?.cat !== 'epic'));
  assert.equal(R.classes.get('fighter')?.levels[19].includes('asi'), true, 'свой класс прежний: на 19 уровне увеличение характеристик');
  assert.equal(R.classes.get('cleric')?.sub.at, 3, 'второй класс он возьмёт новый');
});

test('герой 2024 года на основе 2014: прибавки и черта от предыстории остались у него', () => {
  const C = creator(T.of({ edition: '2024' }), { quick });
  const was = up(newHero('wizard', { C, edition: '2024', bg: 'acolyte', race: 'elf' }), { id: 'school-of-evocation', cls: 'wizard' }, 4);
  const h = /** @type {any} */ (turn(was, '2014')).hero;
  assert.equal(h.edition, '2014');
  assert.equal(h.house.kept['cls:wizard'], '2024');
  assert.equal(h.house.kept['bg:acolyte'], '2024');
  assert.equal(h.house.kept['rule:origin'], '2024');
  assert.deepEqual(checkHero(h, T.of(h)), []);
  assert.deepEqual(sheet(h).scores, sheet(was).scores);
  assert.ok(sheet(h).feats.some((/** @type {any} */ f) => f.id === 'magic-initiate'));
});

test('прибавки отдали предыстории у готового героя: приложение спрашивает какие и какую черту, пересчитывает и возвращает', () => {
  const was = newHero('barbarian', { C: OLD, race: 'half-orc', bg: 'outlander' });
  const cmd = { t: 'table.set', k: 'rule:origin', v: '2024' }, r = /** @type {any} */ (apply(was, cmd, PLAIN, {}));
  assert.equal(r.no?.code, 'ask');
  assert.match(r.no.n, /Прибавки к характеристикам.*создание героя/);
  const picks = { 0: { 'bg-asi': { str: 2, con: 1 }, 'origin-feat': 'tough', 'origin-langs': ['dwarvish', 'elvish'] } };
  const h = /** @type {any} */ (apply(was, { ...cmd, picks }, PLAIN, {})).hero;
  assert.deepEqual(checkHero(h, T.of(h)), []);
  const b = was.build.base, s = sheet(h);
  assert.deepEqual([s.scores.str, s.scores.con, s.scores.dex], [b.str + 2, b.con + 1, b.dex]);
  const back = /** @type {any} */ (apply(h, { t: 'table.set', k: 'rule:origin' }, T.of(h), {})).hero;
  assert.deepEqual(sheet(back).scores, sheet(was).scores);
  assert.ok(!sheet(back).feats.some((/** @type {any} */ f) => f.id === 'tough'), 'черта предыстории ушла вместе с правилом');
});

test('каждый из классов переходит на основу 2024 и обратно на 1, 5 и 11 уровне', () => {
  const bad = [];
  for (const cls of LATE) {
    const sub = { id: [...PLAIN.subclasses.values()].find((/** @type {any} */ s) => s.cls === cls && !s.archive)?.id || '', cls };
    let h = newHero(cls, { C: OLD, sub: sub.id });
    for (const n of [1, 5, 11]) {
      h = up(h, sub, n);
      const t = T.turn(h, { k: 'base', v: '2024' }), g = { ...h, edition: t.edition, house: t.house };
      // «Мастерство оружия» ещё не выбрано: остальное обязано быть верным
      const no = checkHero(g, T.of(g)).filter((e) => !/-mastery/.test(e));
      if (no.length) bad.push(`${cls} ${n}: ${no[0]}`);
      const b = T.turn(g, { k: 'base', v: '2014' });
      if (face({ ...h, edition: b.edition, house: b.house }) !== face(h)) bad.push(`${cls} ${n}: назад другой лист`);
    }
  }
  assert.deepEqual(bad, []);
});
