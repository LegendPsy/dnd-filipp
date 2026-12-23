// Тупиков нет: герой каждого подкласса проходит с 1 до 20 уровня, отвечая на вопросы по одному, как в окне уровня.
// У каждого обязательного вопроса есть из чего выбрать, запись уровня принимает ядро, герой 20 уровня полный.
// Поломка здесь = у игрока уровень, который нельзя взять (так было 2026-12-23 у рыцаря рун на 3 уровне и с
// чертой при характеристике 20).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { leveler } from '../../engine/create/levelup.js';
import { apply } from '../../engine/core/apply.js';
import { checkHero } from '../../engine/format/hero.js';
import { C, newHero, nextLevel } from '../helpers/new-hero.js';

const R = C.rules;
const L = leveler(R);

/** Один подкласс с 1 до 20. @param {any} sub @param {any} house правила мастера @returns {string} что не так; пусто — всё хорошо */
function climb(sub, house) {
  let hero = newHero(sub.cls, { sub: sub.id, house });
  while (hero.build.lv.length < 20) {
    const at = `${sub.n}, ${hero.build.lv.length + 1} уровень`;
    const { entry, no } = nextLevel(L, hero, sub);
    if (no) return `${at}: ${no}`;
    const r = apply(hero, { t: 'level.up', entry }, R, {});
    if (r.no) return `${at}: ядро не взяло уровень: ${r.no.n}`;
    hero = r.hero;
  }
  return checkHero(hero, R).map((/** @type {any} */ e) => `${sub.n}, 20 уровень: ${e}`).join('; ');
}

const SUBS = [...R.subclasses.values()];
/** За столом без добавок и за столом, где мастер разрешил всё. @type {Array<[string, any]>} */
const TABLES = [['по книге', {}], ['мастер разрешил всё', { opt: { tce: true, feats: true, multi: true } }]];
for (const [table, house] of TABLES) {
  for (let part = 0; part < 4; part++) {
    test(`каждый подкласс проходит с 1 до 20 уровня: ${table} (часть ${part + 1} из 4)`, () => {
      assert.deepEqual(SUBS.filter((_s, i) => i % 4 === part).map((s) => climb(s, house)).filter(Boolean), []);
    });
  }
}
