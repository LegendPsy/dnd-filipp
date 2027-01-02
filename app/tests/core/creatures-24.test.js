// СУЩЕСТВА 2024 ГОДА В ИГРЕ. У волка, скелета или беса две версии; какая придёт, решает тот, кто зовёт: заклинание 2024 года зовёт
// вторую, 2014 — первую, и за одним столом они живут рядом. Числа переписаны руками из «Бестиария» и Книги игрока 2024 года.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { makeRules } from '../../engine/format/check.js';
import { apply } from '../../engine/core/apply.js';
import { derive } from '../../engine/core/derive.js';
import { beings, kinId } from '../../engine/format/kin.js';
import { tableRules } from '../../rules/table.js';
import { creatures } from '../../rules/2024/creatures.js';
import { caster, play, no, cast, FIGHT, R14, R24 } from '../helpers/kit-24.js';
import { hero } from '../rules/final-kit.js';

const gm = (/** @type {any} */ o) => ({ comp: 'gm', ...o });
/** Кто пришёл от заклинания за столом 2024. @param {string} cls @param {number} lvl @param {string} sp @param {any} opts @param {number} slot @param {any} [o] */
const call = (cls, lvl, sp, opts, slot, o = {}) => play(caster(cls, lvl, [sp], o), [...(o.calm ? [] : FIGHT), cast(sp, gm(opts), slot)]);
const atk = (/** @type {any} */ s, /** @type {string} */ end) => s.attacks.find((/** @type {any} */ a) => (a.with || a.id).endsWith(end));
const blow = (/** @type {any} */ a) => [a.hit, ...a.dmg.map((/** @type {any} */ d) => `${d.d} ${d.t}`)];

test('Восставший труп: в 2024 скелет с КД 14 и атакой +5, зомби с 15 хитами; в 2014 прежние', () => {
  const s = call('wizard', 9, 'animate-dead', { creature: 'skeleton' }, 3, { calm: true }).sheet.sum[0];
  assert.deepEqual([s.id, s.ac, s.hp.max, ...blow(atk(s, 'shortsword-v2'))], ['skeleton-v2', 14, 13, 5, '1d6 + 3 pierce']);
  const z = call('wizard', 9, 'animate-dead', { creature: 'zombie' }, 3, { calm: true }).sheet.sum[0];
  assert.deepEqual([z.id, z.hp.max], ['zombie-v2', 15]);
  const old = call('wizard', 9, 'animate-dead', { creature: 'skeleton' }, 3, { calm: true, edition: '2014' }).sheet.sum[0];
  assert.deepEqual([old.id, old.ac, old.hp.max], ['skeleton', 13, 13]);
});

test('Сотворение нежити: ячейкой 8 круга два умертвия по 82 хита, 9 круга две мумии', () => {
  const w = call('wizard', 17, 'create-undead', { creature: 'wight' }, 8, { calm: true }).sheet.sum;
  assert.deepEqual(w.map((/** @type {any} */ x) => [x.id, x.ac, x.hp.max]), [['wight-v2', 14, 82], ['wight-v2', 14, 82]]);
  assert.equal(call('wizard', 17, 'create-undead', { creature: 'mummy-v2' }, 9, { calm: true }).sheet.sum.length, 2);
});

test('Один стол, две версии: Дикий облик берёт волка 2014 года, «Превращение» 2024 — второго', () => {
  const h = caster('druid', 9, ['polymorph'], { edition: '2014', mix: { 'spell:polymorph': '2024' } });
  const wild = play(h, [{ t: 'use', act: 'wild-shape', opts: { creature: 'wolf' } }]).hero.state.form;
  assert.equal(wild.id, 'wolf');
  const poly = play(h, [cast('polymorph', { self: true, creature: 'wolf' })]);
  assert.equal(poly.hero.state.form.id, 'wolf-v2');
  assert.deepEqual([poly.sheet.ac, poly.hero.state.hp.temp], [12, 11]); // КД 12, 2к8 + 2
  // в списке каждый зверь один раз
  const from = no(h, cast('polymorph', { self: true })).need.from;
  assert.equal(new Set(from.map(kinId)).size, from.length);
  assert.ok(from.includes('wolf-v2') && !from.includes('wolf') && from.includes('hippopotamus'));
  // гигантский орёл и сова в 2024 небожители, а не звери: облика не дают
  assert.ok(!from.some((/** @type {string} */ x) => ['giant-eagle', 'giant-owl', 'giant-elk'].includes(kinId(x))));
});

test('Сменили правила стола: уже пришедший остаётся собой, следующий приходит по новым', () => {
  const a = play(caster('wizard', 9, ['animate-dead'], { edition: '2014' }), [cast('animate-dead', { creature: 'skeleton' }, 3)]).hero;
  const b = play({ ...a, edition: '2024' }, [cast('animate-dead', { creature: 'skeleton', renew: false }, 4)]).sheet.sum;
  assert.deepEqual([...new Set(b.map((/** @type {any} */ x) => x.id))], ['skeleton', 'skeleton-v2']);
  // и обратно: герой с призванным 2024 года открывается за столом 2014
  const c = play(caster('wizard', 9, ['animate-dead']), [cast('animate-dead', { creature: 'zombie' }, 3)]).hero;
  assert.equal(/** @type {any} */ (derive({ ...c, edition: '2014' }, R14)).sum[0].hp.max, 15);
});

test('Поиск фамильяра: прежний выбор «сова» приводит сову 2024 года', () => {
  const s = call('wizard', 5, 'find-familiar', { creature: 'owl', as: 'fey' }, 1, { calm: true }).sheet.sum[0];
  assert.deepEqual([s.id, s.speed.fly], ['owl-v2', 60]);
});

// ——— духи призыва ———

test('Дух дракона: семейства не спрашивают, вид дыхания выбран при призыве', () => {
  assert.equal(no(play(caster('druid', 9, ['summon-draconic-spirit']), FIGHT).hero, cast('summon-draconic-spirit', gm({}), 5)).need.field, 'pick.spirit-share');
  const r = call('druid', 9, 'summon-draconic-spirit', { pick: { 'spirit-share': 'fire', 'spirit-breath-kind': 'cold' } }, 5);
  const s = r.sheet.sum[0];
  assert.deepEqual([s.ac, s.hp.max, [...s.res].sort()], [19, 50, ['acid', 'cold', 'elec', 'fire', 'poi']]);
  assert.deepEqual(s.acts.find((/** @type {any} */ a) => a.id === 'spirit-breath').dmg, [{ d: '2d6', t: 'cold' }]);
  assert.ok(JSON.stringify(r.sheet.defense).includes('"fire"'), 'герой тоже сопротивляется огню');
});

test('Духи феи, стихии, исчадия, небожителя, конструкта и нежити: чем отличается 2024', () => {
  const f = call('druid', 9, 'summon-fey', { creature: 'fey-spirit-tricksy' }, 3).sheet.sum[0];
  assert.deepEqual([f.speed.walk, f.speed.fly, ...blow(atk(f, '-sword')).slice(1)], [30, 30, '2d6 + 6 force']);
  const w = call('druid', 9, 'summon-elemental', { creature: 'elemental-spirit-water' }, 4).sheet.sum[0];
  assert.deepEqual(blow(atk(w, '-slam')).slice(1), ['1d10 + 8 cold']);
  const d = call('wizard', 11, 'summon-fiend', { creature: 'fiendish-spirit-devil' }, 6).sheet.sum[0];
  assert.deepEqual([atk(d, '-flame').feet, atk(d, '-strike').feet], [150, 5]);
  assert.equal(atk(call('cleric', 9, 'summon-celestial', { creature: 'celestial-spirit-avenger' }, 5).sheet.sum[0], '-bow').feet, 600);
  assert.ok(!call('wizard', 9, 'summon-construct', { creature: 'construct-spirit-stone' }, 4).sheet.sum[0].cimm.includes('incapacitated'));
  const g = play(play(call('wizard', 9, 'summon-undead', { creature: 'undead-spirit-ghostly' }, 3).hero, [{ t: 'turn.end' }]).hero, [{ t: 'summon.attack', uid: 's1', with: 'undead-spirit-ghostly-touch', mode: 'dmg' }], [5]);
  assert.deepEqual([g.out.strike.save, g.out.strike.cond], [undefined, ['frightened']]);
});

// ——— звери и их особые удары ———

test('Кровавая ярость гигантского кабана: своих хитов половина или меньше — преимущество само', () => {
  const h = caster('druid', 9, ['conjure-animals'], { edition: '2014' });
  h.state.sum = [{ uid: 's1', id: 'giant-boar-v2', via: 'conjure-animals', hp: { cur: 42, temp: 0 }, hpMax: 42 }];
  const swing = (/** @type {number} */ cur) => { const g = structuredClone(h); g.state.sum[0].hp.cur = cur; const q = /** @type {any} */ (apply(g, { t: 'summon.attack', uid: 's1', with: 'giant-boar-gore-v2' }, R14, { src: () => 9 })); assert.ok(!q.no, q.no?.n); return q.hero.log.at(-1).dice.length; };
  assert.deepEqual([swing(42), swing(21)], [1, 2]);
});

test('Все вторые версии живут в облике и среди призванных: лист собирается, каждый удар бросается', () => {
  const h = play(caster('druid', 20, ['shapechange'], { edition: '2014' }), FIGHT).hero;
  let n = 0;
  for (const x of R24.creatures.values()) {
    if (!x.alt) continue;
    const g = structuredClone(h);
    g.state.sum = [{ uid: 's1', id: x.id, via: 'shapechange', hp: { cur: x.hpAvg, temp: 0 }, hpMax: x.hpAvg }];
    const s = /** @type {any} */ (derive(g, R14)).sum[0];
    assert.deepEqual([s.id, s.ac], [x.id, x.ac], x.id);
    for (const a of s.attacks) {
      const id = a.with || a.id;
      const q = /** @type {any} */ (apply(g, { t: 'summon.attack', uid: 's1', with: id, mode: 'crit' }, R14, { src: () => 0 }));
      assert.ok(!q.no, `${x.id} ${id}: ${q.no?.n}`);
      n++;
    }
    const f = structuredClone(h);
    f.state.form = { id: x.id, kind: 'shape', via: 'shapechange' };
    assert.equal(/** @type {any} */ (derive(f, R14)).form.id, x.id);
  }
  assert.ok(n > 250, `ударов проверено: ${n}`);
});

test('Имена двух версий одинаковы, в выборе каждое существо один раз', () => {
  const two = beings(R24, { alt: true }), one = beings(R24);
  for (const l of [one, two]) assert.equal(new Set(l.map((x) => kinId(x.id))).size, l.length);
  for (const x of two) if (typeof x.alt === 'string') assert.ok(R24.creatures.get(x.alt), x.id);
  assert.ok(one.every((x) => !x.alt) && two.some((x) => x.id === 'archelon') && two.some((x) => x.id === 'wolf-v2'));
});

// ——— спутники подклассов: правка ждёт следопыта и изобретателя 2024 года, числа проверяем заранее ———

test('Звери следопыта и стальной защитник 2024 года: КД и урон от характеристики хозяина', () => {
  const b = tableRules({});
  b.creatures = b.creatures.map((/** @type {any} */ c) => (creatures[c.id]?.by?.startsWith('sub:') ? creatures[c.id].edit(c) : c));
  const rules = makeRules(b);
  const go = (/** @type {any} */ h, /** @type {any[]} */ cmds, /** @type {any[]} */ vals = []) => {
    let i = 0, g = h, out;
    for (const c of cmds) { const q = /** @type {any} */ (apply(g, c, rules, { src: () => (vals[i++] ?? 1) - 1 })); assert.ok(!q.no, q.no?.n); g = q.hero; out = q.out; }
    return { h: g, out };
  };
  const r = /** @type {any} */ (hero('ranger', 9, 'beast-master', { score: { wis: 16 }, picks: {} }));
  r.state.sum = [{ uid: 's1', id: 'beast-of-the-land', via: 'primal-companion-call', cls: 'ranger', pick: { 'land-blow': 'pierce' }, hp: { cur: 50, temp: 0 } }];
  const s = /** @type {any} */ (derive(r, rules)).sum[0];
  assert.deepEqual([s.ac, s.hp.max], [16, 50]); // 13 + Мудрость 3; 5 + 5 × 9
  const q = go(r, [{ t: 'summon.attack', uid: 's1', with: 'land-maul', mode: 'dmg', charge: true }], [4, 5]);
  assert.deepEqual(q.h.log.slice(-2).map((/** @type {any} */ e) => [e.total, e.tags[0]]), [[9, 'pierce'], [5, 'pierce']]); // 4 + 2 + 3 и натиск 5
  assert.deepEqual([q.out.charge.save, q.out.charge.cond], [undefined, ['prone']]);
  const a = /** @type {any} */ (hero('artificer', 9, 'battle-smith', { score: { int: 18 }, picks: {} }));
  a.state.sum = [{ uid: 's1', id: 'steel-defender', via: 'steel-defender', cls: 'artificer', hp: { cur: 50, temp: 0 } }];
  const d = /** @type {any} */ (derive(a, rules)).sum[0];
  assert.deepEqual([d.ac, d.hp.max, d.speed.walk], [16, 50, 40]); // 12 + Интеллект 4; 5 + 5 × 9
});
