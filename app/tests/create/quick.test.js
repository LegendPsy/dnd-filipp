// Советы «Быстрого создания» у всех 13 классов: сверены с английским оригиналом («Книга игрока» 2014, «Котёл Таши»)
// и доходят до конца — герой по одним советам собирается без ошибок и без известных ловушек.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { creator } from '../../engine/create/create.js';
import { quick } from '../../rules/2014/create/quick.js';
import { rules2014 } from '../../rules/2014/index.js';
import { derive } from '../../engine/core/derive.js';

const C = creator(rules2014(), { quick });

/** Класс → [главные характеристики книги, предыстория книги]. Где книга даёт выбор, стоит выбранное нами. @type {Record<string, [string[], string]>} */
const BOOK = {
  barbarian: [['str', 'con'], 'outlander'], // Strength, followed by Constitution; outlander
  bard: [['cha', 'dex'], 'entertainer'], // Charisma, followed by Dexterity; entertainer
  cleric: [['wis', 'con'], 'acolyte'], // Wisdom, followed by Strength or Constitution; acolyte
  druid: [['wis', 'con'], 'hermit'], // Wisdom, followed by Constitution; hermit
  fighter: [['str', 'con'], 'soldier'], // Strength or Dexterity, next Constitution (Intelligence for Eldritch Knight); soldier
  monk: [['dex', 'wis'], 'hermit'], // Dexterity, followed by Wisdom; hermit
  paladin: [['str', 'cha'], 'noble'], // Strength, followed by Charisma; noble
  ranger: [['dex', 'wis'], 'outlander'], // Dexterity, followed by Wisdom; outlander
  rogue: [['dex', 'cha'], 'charlatan'], // Dexterity, next Intelligence or Charisma; charlatan
  sorcerer: [['cha', 'con'], 'hermit'], // Charisma, followed by Constitution; hermit
  warlock: [['cha', 'con'], 'charlatan'], // Charisma, followed by Constitution; charlatan
  wizard: [['int', 'con'], 'sage'], // Intelligence, followed by Constitution or Dexterity; sage
  artificer: [['int', 'con'], 'guild-artisan'], // Intelligence, followed by Constitution or Dexterity; guild artisan
};
/** Заклинания, которые книга называет. @type {Record<string, string[]>} */
const SPELLS = {
  bard: ['dancing-lights', 'vicious-mockery', 'charm-person', 'detect-magic', 'healing-word', 'thunderwave'],
  warlock: ['eldritch-blast', 'chill-touch', 'charm-person', 'witch-bolt'],
  wizard: ['mage-hand', 'light', 'ray-of-frost', 'burning-hands', 'charm-person', 'feather-fall', 'mage-armor', 'magic-missile', 'sleep'],
  sorcerer: ['light', 'prestidigitation', 'ray-of-frost', 'shocking-grasp', 'shield', 'magic-missile'],
};

test('советы совпадают с книгой, и всё названное есть в правилах', () => {
  assert.deepEqual(Object.keys(BOOK).sort(), [...C.rules.classes.keys()].sort());
  for (const [cls, [ab, bg]] of Object.entries(BOOK)) {
    const q = quick[cls];
    assert.deepEqual(q.ab?.slice(0, 2), ab, cls);
    assert.equal(new Set(q.ab).size, 6, `${cls}: все шесть характеристик`);
    assert.equal(q.bg, bg, cls);
    assert.ok(C.rules.backgrounds.has(bg), bg);
    assert.deepEqual(q.spells, SPELLS[cls], cls);
    for (const id of [...(q.spells || []), ...(q.more || [])]) assert.ok(C.rules.spells.get(id)?.lists?.includes(cls), `${cls}: ${id}`);
  }
});

test('герой каждого класса по одним советам: главная характеристика 16, доспех не тормозит, заговоры и заклинания с советом', () => {
  for (const [cls, [ab]] of Object.entries(BOOK)) {
    let d = C.answer(C.start(), 'class', cls);
    d = C.answer(d, 'race', 'human');
    for (let i = 0; i < 60; i++) {
      const q = C.status(d).next;
      if (!q) break;
      if (q.rec !== null && q.rec !== undefined) d = C.advise(d, q.id);
      else {
        assert.ok(q.step !== 'magic' && !['bg', 'scores'].includes(q.id), `${cls}: у вопроса «${q.title}» нет совета`);
        d = C.answer(d, q.id, q.id === 'name' ? 'Проба' : q.n > 1 ? q.options.filter((o) => o.ok).slice(0, q.n).map((o) => o.id) : q.options.find((o) => o.ok)?.id);
      }
    }
    const { hero, problems } = C.finish(d);
    assert.deepEqual(problems, [], cls);
    const sh = derive(hero, C.rules);
    assert.equal(sh.scores[ab[0]], 16, `${cls}: ${ab[0]}`);
    assert.equal(sh.speed.walk, 30, `${cls}: скорость`);
  }
});
