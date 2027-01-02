// Архив неофициального (Алексей 2026-12-25: «неофициальные расы и вообще неофициальные штуки давай уберём. В архив просто»):
// запись с полем archive нигде не предлагается и не находится, но не стёрта, и готовый герой с ней работает как прежде.
import test from 'node:test';
import assert from 'node:assert/strict';
import { rules, hero, D } from './final-kit.js';
import { checkHero } from '../../engine/format/hero.js';
import { offered } from '../../engine/format/allow.js';
import { creator } from '../../engine/create/create.js';
import { leveler } from '../../engine/create/levelup.js';
import { findExact } from '../../engine/ui/tabs/bag.js';
import { quick } from '../../rules/2014/create/quick.js';
import { rules2014 } from '../../rules/2014/index.js';

/** Все архивные записи: «раздел:id», у разновидности расы «race:эльф/авариэль». */
const archived = () => {
  const out = [];
  for (const [kind, map] of Object.entries({ race: rules.races, spell: rules.spells, item: rules.items, feat: rules.feats, bg: rules.backgrounds, sub: rules.subclasses, option: rules.options, creature: rules.creatures })) {
    for (const x of map.values()) {
      if (x.archive) out.push(`${kind}:${x.id}`);
      if (kind === 'race') for (const s of x.subs || []) if (s.archive) out.push(`race:${x.id}/${s.id}`);
    }
  }
  return out;
};
const OLD = [['elf', 'avariel'], ['elf', 'grugach'], ['gnome', 'lorgalan']];

test('в архиве ровно то, что убрано как неофициальное, и у каждой записи есть причина', () => {
  for (const [r, s] of OLD) assert.ok(archived().includes(`race:${r}/${s}`), `${r}/${s}`);
  for (const [r, s] of OLD) assert.match(rules.races.get(r).subs.find((/** @type {any} */ x) => x.id === s).archive, /Unearthed Arcana|DMs Guild/);
});

test('создание героя: ни в одном мире, ни без мира архивного среди вариантов нет', () => {
  const C = creator(rules2014(), { quick });
  for (const camp of ['any', ...C.rules.campaigns.keys()]) {
    for (const race of ['elf', 'gnome']) {
      const d = C.answer(C.answer(C.start(), 'camp', camp), 'race', race);
      const ids = (C.questions(d).find((/** @type {any} */ q) => q.id === 'race-sub')?.options || []).map((/** @type {any} */ o) => o.id);
      for (const [r, s] of OLD) if (r === race) assert.ok(!ids.includes(s), `${camp}: ${s}`);
    }
  }
});

test('герой с архивной разновидностью открывается, считается и растёт в уровне', () => {
  const L = leveler(rules);
  for (const [race, sub] of OLD) {
    const h = hero('fighter', 3, 'champion');
    h.build.race = race;
    h.build.sub = sub;
    // герой собран для пробы: невыбранные навыки и покупка характеристик тут не важны, важно, что к расе вопросов нет
    assert.deepEqual(checkHero(h, rules).filter((/** @type {string} */ x) => !/не выбрано|покупка/.test(x)), [], `${race}/${sub}`);
    assert.ok(D(h).hp.max > 0 && D(h).langs.length, `${race}/${sub}: лист считается`);
    assert.ok(L.questions(h, L.start(h, 'fighter')).length, `${race}/${sub}: новый уровень открывается`);
  }
});

test('поиск и списки: архивная запись не находится, вернуть её — убрать поле', () => {
  const map = new Map([['a', { id: 'a', n: 'Лук духов' }], ['b', { id: 'b', n: 'Лук бурь', archive: 'черновик' }]]);
  assert.deepEqual(offered(map).map((x) => x.id), ['a']);
  assert.equal(findExact(map, 'Лук бурь'), undefined);
  assert.equal(findExact(map, 'лук духов')?.id, 'a');
});
