// Тупиков нет: герой каждого подкласса проходит с 1 до 20 уровня, отвечая на вопросы по одному, как в окне уровня.
// У каждого обязательного вопроса есть из чего выбрать, запись уровня принимает ядро, герой 20 уровня полный.
// Поломка здесь = у игрока уровень, который нельзя взять (так было 2026-12-23 у рыцаря рун на 3 уровне и с
// чертой при характеристике 20).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { leveler } from '../../engine/create/levelup.js';
import { apply } from '../../engine/core/apply.js';
import { checkHero } from '../../engine/format/hero.js';
import { C, newHero } from '../helpers/new-hero.js';

const R = C.rules;
const L = leveler(R);

/** Ответ на вопрос: то, чего хотим, иначе первое, что годится. @param {any} q @param {string} sub @returns {any} пусто — отвечать нечем */
function reply(q, sub) {
  const ok = q.options.filter((/** @type {any} */ o) => o.ok);
  if (q.kind === 'hp') return 'avg';
  if (q.kind === 'sub') return ok.some((/** @type {any} */ o) => o.id === sub) ? sub : ok[0]?.id;
  if (q.kind === 'asi') {
    const two = ok.find((/** @type {any} */ o) => o.v + 2 <= (q.cap?.[o.id] || 20));
    return ok.length ? { ab: two ? { [two.id]: 2 } : Object.fromEntries(ok.slice(0, 2).map((/** @type {any} */ o) => [o.id, 1])) } : undefined;
  }
  if (q.kind === 'plus') return ok.length >= q.n ? Object.fromEntries(ok.slice(0, q.n).map((/** @type {any} */ o) => [o.id, 1])) : undefined;
  if (ok.length < q.n) return undefined;
  // заклинания — самого высокого круга: иначе у волшебника к 18 уровню в книге нет ни одного заклинания 2 круга, а он выбирает из книги
  if (ok[0]?.lvl !== undefined) ok.sort((/** @type {any} */ a, /** @type {any} */ b) => b.lvl - a.lvl);
  return q.n > 1 ? ok.slice(0, q.n).map((/** @type {any} */ o) => o.id) : ok[0].id;
}

/** Один подкласс с 1 до 20. @param {any} sub @param {any} house правила мастера @returns {string} что не так; пусто — всё хорошо */
function climb(sub, house) {
  let hero = newHero(sub.cls, { sub: sub.id, house });
  while (hero.build.lv.length < 20) {
    const at = `${sub.n}, ${hero.build.lv.length + 1} уровень`;
    let d = L.start(hero, sub.cls);
    for (let i = 0; ; i++) {
      const q = L.questions(hero, d).find((x) => x.need && !x.done);
      if (!q) break;
      if (i > 40) return `${at}: вопросы не кончаются, «${q.title}»`;
      const v = reply(q, sub.id);
      if (v === undefined) return `${at}: «${q.title}» — выбирать не из чего, нужно ${q.n}`;
      d = L.answer(hero, d, q.id, v);
    }
    const { entry, problems } = L.finish(hero, d);
    if (problems.length) return `${at}: ${problems.join('; ')}`;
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
