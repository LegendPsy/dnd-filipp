// ОДИН УРОН НА ВСЕХ ПЛИТКАХ (ВП-38, 2027-01-02): «Бой» и правая шторка обещали за одно заклинание разное («3 × 1к4 + 1»
// и «1к4»), потому что подпись считали в двух местах. Теперь её считает spellGist (ui/tile.js) по строке атаки ядра.
// Здесь сверка с самой строкой ядра у всех героев ручного счёта и у заклинателей всех классов.
import test from 'node:test';
import assert from 'node:assert/strict';
import { rules, D, hero } from './final-kit.js';
import { HEROES } from './heroes-26.js';
import { spellGist, tileOf } from '../../engine/ui/tile.js';
import { outCold } from '../../engine/core/ready.js';
import { coinsFor } from '../../engine/ui/words.js';
import { itemNames } from '../../engine/ui/place.js';

const ctxOf = (/** @type {any} */ h) => /** @type {any} */ ({ hero: h, sheet: D(h), rules });
/** Числа строки ядра по порядку: лучи, кости, прибавка. @param {any} a */
const nums = (a) => [...(a.rep > 1 ? [String(a.rep)] : []), ...`${a.dmg} ${(a.extra || []).map((/** @type {any} */ x) => x.d).join(' ')}`.replace(/(?<![\d])d/g, '1d').match(/\d+/g) || []];

const ALL = [...Object.entries(HEROES).map(([id, h]) => /** @type {[string, any]} */ ([id, h.make()])),
  ...[['wizard', 'school-of-evocation'], ['sorcerer', 'draconic-bloodline'], ['warlock', 'fiend'], ['cleric', 'light-domain'], ['druid', 'circle-of-the-land'], ['artificer', 'artillerist'], ['bard', 'college-of-lore']]
    .flatMap(([c, s]) => [1, 5, 11, 17].map((lv) => /** @type {[string, any]} */ ([`${c}@${lv}`, hero(c, lv, lv < 3 && !['sorcerer', 'warlock', 'cleric'].includes(c) ? undefined : s)])))];

test('подпись заклинания говорит столько же, сколько бросает ядро, на любой плитке', () => {
  let seen = 0;
  for (const [id, h] of ALL) {
    const ctx = ctxOf(h);
    for (const a of ctx.sheet.attacks.filter((/** @type {any} */ x) => x.kind === 'spell' && x.dmg)) {
      const rec = rules.spells.get(a.with), g = spellGist(ctx, rec, undefined, a);
      assert.deepEqual(g.match(/\d+/g), nums(a), `${id} ${a.with}: «${g}», а в ядре ${a.rep || 1} × ${a.dmg}`);
      assert.doesNotMatch(g, /^1 ×/, `${id} ${a.with}: один луч числом не называем (ВП-46)`);
      const sp = ctx.sheet.spells.find((/** @type {any} */ x) => x.id === a.with && x.cls === a.cls);
      if (sp) assert.equal(tileOf(ctx, { kind: 'spell', rec, sp }).gist.split(' · ')[0], g, `${id} ${a.with}: плитка шторки`);
      // своим кругом, названным вслух: второй путь (кости круга и прибавки героя) обязан сойтись с ядром
      if (!ctx.sheet.pact && !sp?.slot) assert.equal(spellGist(ctx, rec, rec.lvl, a), g, `${id} ${a.with}: круг назван`);
      seen++;
    }
  }
  assert.ok(seen > 60, `сверено мало: ${seen}`);
});

test('Волшебная стрела: лучи и прибавка видны, растут с кругом и есть у того, кто её только записал', () => {
  const w = ctxOf(hero('wizard', 5, 'school-of-evocation')), rec = rules.spells.get('magic-missile');
  const none = { ...w, sheet: { ...w.sheet, attacks: [] } };
  assert.equal(spellGist(none, rec), '3 × 1к4 + 1 силовое поле');
  assert.equal(spellGist(none, rec, 3), '5 × 1к4 + 1 силовое поле');
});

test('без сознания действовать нельзя, в облике и с «Яростью превыше смерти» можно (ВП-41)', () => {
  assert.equal(outCold({ hp: { cur: 0 } }, {})?.code, 'zero');
  assert.equal(outCold({ hp: { cur: 0 }, death: { dead: true } }, {})?.code, 'dead');
  assert.equal(outCold({ hp: { cur: 0 }, form: { hp: { cur: 5, max: 5 } } }, {}), null);
  assert.equal(outCold({ hp: { cur: 0 }, form: {} }, {})?.code, 'zero', 'облик 2024 без своих хитов');
  assert.equal(outCold({ hp: { cur: 0 } }, { zeroAwake: true }), null);
  assert.equal(outCold({ hp: { cur: 5 } }, {}), null);
});

test('деньги после «за» и имя вещи без висящей запятой (ВП-44, ВП-45)', () => {
  assert.equal(coinsFor('21 золотая 1 серебряная'), '21 золотую 1 серебряную');
  assert.equal(coinsFor('2 золотые 5 медных'), '2 золотые 5 медных');
  for (const x of itemNames('Письмо от погибшего коллеги с вопросом, на который вы пока не можете ответить')) assert.doesNotMatch(x, /[,:(]$/);
});
