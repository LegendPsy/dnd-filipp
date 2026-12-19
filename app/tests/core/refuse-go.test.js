// У каждого отказа есть кнопка «что сделать», и все отказы говорят на «вы» (тред «Дать подсказку каждому отказу
// приложения», 2026-12-19; Алексей: вместо «почему нельзя» писать «что сделать»).
//  — все подклассы на 1 и 11 уровне нажимают каждое умение и каждое заклинание в покое, в свой ход (и второй раз
//    подряд), в чужой ход и при 0 хитов: каждый отказ, кроме вопроса (need), приходит с go;
//  — каждый go, который пишет ядро, экран знает (core/go.js GO_KNOWN и GO_SAME, таблица GO в noLine);
//  — в словах отказов ядра нет обращения на «ты».
// Полная перепись отказов по всем уровням: `node tools/refuse-census.js`.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { rules2014 } from '../../rules/2014/index.js';
import { makeRules } from '../../engine/format/check.js';
import { derive } from '../../engine/core/derive.js';
import { apply } from '../../engine/core/apply.js';
import { GO_KNOWN, GO_SAME, goFor } from '../../engine/core/go.js';
import { walk } from '../rules/helpers.js';

const bundle = rules2014();
const rules = makeRules(bundle);
const CORE = fileURLToPath(new URL('../../engine/core/', import.meta.url));
const FIGHT = readFileSync(fileURLToPath(new URL('../../engine/ui/tabs/fight.js', import.meta.url)), 'utf8');
const known = (/** @type {string} */ go) => GO_KNOWN.includes(go) || go in GO_SAME || go.startsWith('act:');

test('каждый отказ, до которого доходят нажатия, — с кнопкой, которую знает экран', () => {
  /** @type {string[]} */
  const bad = [];
  let seen = 0;
  /** @param {any} h @param {any} cmd @param {string} tag */
  const press = (h, cmd, tag) => {
    const r = apply(h, cmd, rules, { src: () => 9 });
    if (r.no && !r.no.need) {
      seen++;
      if (!r.no.go || !known(r.no.go)) bad.push(`${tag}: «${r.no.n}» → ${r.no.go ?? 'нет кнопки'}`);
    }
    return r;
  };
  const step = (/** @type {any} */ h, /** @type {any} */ cmd) => { const r = apply(h, cmd, rules, { src: () => 9 }); return r.no ? h : r.hero; };
  /** @param {any} h @param {string} tag @param {boolean} [twice] */
  const all = (h, tag, twice) => {
    const sh = derive(h, rules);
    for (const a of sh.acts) {
      const r = press(h, { t: 'use', act: a.id }, `${tag} ${a.id}`);
      if (twice && !r.no) press(r.hero, { t: 'use', act: a.id }, `${tag} ${a.id} ещё раз`);
    }
    for (const s of sh.spells) {
      const rec = rules.spells.get(s.id);
      const slot = rec.lvl ? sh.slots.find((/** @type {any} */ x) => x.lvl >= rec.lvl && x.max > 0)?.lvl : undefined;
      const cmd = { t: 'cast', spell: s.id, ...(slot ? { slot } : {}) };
      const r = press(h, cmd, `${tag} ${s.id}`);
      if (twice && !r.no) press(r.hero, cmd, `${tag} ${s.id} ещё раз`);
    }
  };
  for (const cls of bundle.classes) {
    for (const sub of bundle.subclasses.filter((/** @type {any} */ s) => s.cls === cls.id)) {
      /** @type {Array<[number, any]>} */
      const snaps = [];
      walk(sub.id, bundle, (lvl, hero) => { if (lvl === 1 || lvl === 11) snaps.push([lvl, structuredClone(hero)]); }, cls.id);
      for (const [lvl, h0] of snaps) {
        const tag = `${sub.id}@${lvl}`;
        all(h0, `${tag} покой`);
        const mine = step(h0, { t: 'turn.start' });
        all(mine, `${tag} мой ход`, true);
        all(step(mine, { t: 'turn.end' }), `${tag} чужой ход`);
        all(step(mine, { t: 'hp.damage', n: derive(mine, rules).hp.max }), `${tag} 0 хитов`);
      }
    }
  }
  assert.ok(seen > 1000, `отказов мало (${seen}): проверка ничего не нажала`);
  assert.deepEqual(bad.slice(0, 20), [], `отказов без кнопки: ${bad.length}`);
});

test('каждый go, который пишет ядро, экран превращает в кнопку', () => {
  /** @type {string[]} */
  const gos = [];
  for (const f of readdirSync(CORE).filter((x) => x.endsWith('.js'))) {
    for (const m of readFileSync(CORE + f, 'utf8').matchAll(/go: '([a-z.:-]+)'/g)) gos.push(`${f}: ${m[1]}`);
  }
  assert.ok(gos.length > 50);
  assert.deepEqual(gos.filter((x) => !known(x.split(': ')[1])), []);
  // таблица GO в noLine знает каждое слово из GO_KNOWN
  const body = FIGHT.slice(FIGHT.indexOf('export function noLine'), FIGHT.indexOf('export function fixLine'));
  const missing = GO_KNOWN.filter((k) => !body.includes(`'${k}':`) && !body.includes(`  ${k}:`) && !body.includes(`GO['${k}']`) && !body.includes(`GO.${k} `));
  assert.deepEqual(missing, []);
  // всё, что goFor может вернуть, — из GO_KNOWN
  const codes = ['dead', 'not-my-turn', 'no-action', 'auto', 'after-roll', 'bad', 'none', 'used', 'immune', 'incapacitated', 'charmed', 'no-insp'];
  const ts = ['use', 'cast', 'attack', 'item.add', 'item.wear', 'foe.add', 'ally.add', 'summon.order', 'hp.heal', 'hp.damage', 'cond.on', 'conc.drop',
    'form.enter', 'form.leave', 'rest.long', 'level.up', 'note.set', 'turn.end', 'surge', 'roll.death', 'mark.move', 'pin', 'book.copy'];
  for (const code of codes) for (const t of ts) for (const fight of [null, { me: true }]) assert.ok(GO_KNOWN.includes(goFor(code, { t, act: 'x' }, { fight })), `${code} ${t}`);
});

test('отказы ядра говорят на «вы»', () => {
  const TY = /(?<![А-Яа-яЁё])(ты|Ты|тебя|тебе|твой|твоего|твоей|твои|Нажми|нажми|Выбери|выбери|Закончи|закончи|Возьми|возьми|Положи|положи|Сними|сними|Убери|убери|Напиши|напиши|Добавь|добавь|Назови|назови|Сократи|Наложи|наложи|Отдай|Подготовь|Найди|Впиши|впиши|Брось|брось)(?![А-Яа-яЁё])/;
  /** @type {string[]} */
  const bad = [];
  for (const f of readdirSync(CORE).filter((x) => x.endsWith('.js'))) {
    readFileSync(CORE + f, 'utf8').split('\n').forEach((l, i) => {
      if (/\.no\(/.test(l) && !/^\s*(\/\/|\*)/.test(l) && TY.test(l.replace(/\/\/.*$/, ''))) bad.push(`${f}:${i + 1}: ${l.trim().slice(0, 120)}`);
    });
  }
  assert.deepEqual(bad, []);
});
