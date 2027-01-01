// ПОСЛЕ БРОСКА ЛИСТ ГОВОРИТ ВСЁ, ЧТО ОБЕЩАЕТ ЗАКЛИНАНИЕ (ОЩ-15). Половина заклинаний при провале не только ранит: толкает,
// ослепляет, лишает реакций. Слова лежат в texts/ru/spells/after.js, показывает их tabs/fight.js (spellSave, spellLines).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { rules2014 } from '../../rules/2014/index.js';
import { afterTexts } from '../../texts/ru/spells/after.js';

const { spells } = rules2014();

/** Провал здесь значит только урон: сверено с книгой 2026-12-27. */
const ONLY_DMG = new Set(`acid-splash create-bonfire poison-spray sacred-flame sword-burst thunderclap toll-the-dead word-of-radiance
burning-hands catapult ice-knife hellish-rebuke frost-fingers aganazzars-scorcher shatter snillocs-snowball-swarm wither-and-bloom
erupting-earth fireball lightning-bolt thunder-step spirit-guardians call-lightning wind-wall conjure-barrage blight ice-storm storm-sphere
wall-of-fire cloudkill cone-of-cold insect-plague flame-strike dawn negative-energy-flood conjure-volley chain-lightning circle-of-death
wall-of-ice blade-barrier wall-of-thorns gravity-fissure draconic-transformation finger-of-death fire-storm abi-dalzims-horrid-wilting
incendiary-cloud maddening-darkness tsunami dark-star meteor-swarm`.split(/\s+/));

test('слова после броска: у каждого заклинания со спасброском лист знает, что при провале', () => {
  const mute = spells.filter((/** @type {any} */ s) => s.save && !afterTexts[s.id] && !s.cond && !s.eff?.pick && !ONLY_DMG.has(s.id));
  assert.deepEqual(mute.map((/** @type {any} */ s) => `${s.n} (${s.id})`), [], 'впиши слова в texts/ru/spells/after.js или, если провал значит только урон, в ONLY_DMG');
  assert.deepEqual([...ONLY_DMG].filter((id) => !spells.some((/** @type {any} */ s) => s.id === id && s.save && s.dmg)), []);
});

test('слова после броска: стоят у того заклинания, у которого есть такой бросок', () => {
  for (const [id, t] of Object.entries(afterTexts)) {
    const s = /** @type {any} */ (spells.find((/** @type {any} */ x) => x.id === id));
    assert.ok(s, `нет заклинания ${id}`);
    if (t.fail || t.ok) assert.ok(s.save, `${id}: провал без спасброска`);
    if (t.hit) assert.ok(s.atk, `${id}: попадание без броска атаки`);
    for (const w of [t.fail, t.ok]) if (w) assert.doesNotMatch(w, /[.!]$/, `${id}: продолжение фразы, точку ставит лист`);
    if (t.hit) assert.match(t.hit, /\.$/, `${id}: полное предложение`);
  }
});
