// Взятое у второго класса не теряется (Алексей 2027-01-02: «она всё повыбирала, а у неё не появилось»). Все 156 пар классов:
//  1. что выбрали на уровне (заклинания, умения, варианты), то есть в посчитанном листе;
//  2. герой тот же после перезапуска, на втором устройстве и с сервера;
//  3. отменили уровень и взяли снова — тот же герой; взяли сначала свой класс, отменили, взяли второй — как будто сразу второй;
//  4. плитки «Боя» расставлены своей рукой — новое всё равно встаёт, за ними.
// Что из этого видно глазами, смотрит tests/ui/second-class-seen.test.js.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { play, journal } from '../../engine/core/journal.js';
import { derive } from '../../engine/core/derive.js';
import { fightPlaces } from '../../engine/core/places.js';
import { leveler } from '../../engine/create/levelup.js';
import { checkHero } from '../../engine/format/hero.js';
import { createHero, openHero, PUSH_MS } from '../../engine/store/session.js';
import { C, mixHero, nextLevel } from '../helpers/new-hero.js';
import { memKV, memCloud, manualTime, settle } from '../store/fakes.js';

const R = C.rules, L = leveler(R);
const SUBS = [...R.subclasses.values()].filter((/** @type {any} */ s) => !s.archive);
const CLS = [...new Set(SUBS.map((s) => s.cls))];
const one = (/** @type {string} */ c) => SUBS.find((s) => s.cls === c);
/** Каждая пара классов. @type {(f: (a: any, b: any, w: string) => any) => Promise<void>} */
const pairs = async (f) => { for (const a of CLS) for (const b of CLS) if (a !== b) await f(one(a), one(b), `${a} 1 + ${b} 1`); };
/** @param {any} h @param {any} cmd */
const run = (h, cmd) => { const r = play(journal(h), cmd, R); assert.equal(r.no, undefined, `${cmd.t}: ${r.no?.n}`); return r.journal.hero; };
const whole = (/** @type {any} */ h) => ({ build: h.build, state: h.state, bag: h.bag, prefs: h.prefs });
/** @param {any} h @param {any} sub */
const entryOf = (h, sub) => { const n = nextLevel(L, h, sub); assert.ok(n.entry, n.no); return n.entry; };

/** Чего из выбранного в записи уровня нет в листе. @param {any} entry @param {any} sheet */
function missing(entry, sheet) {
  const has = new Set([...sheet.spells.map((/** @type {any} */ s) => s.id), ...Object.values(sheet.book || {}).flat(), ...sheet.feats.map((/** @type {any} */ f) => f.id), ...(sheet.prof.skills || []), ...(sheet.prof.tools || []), ...(sheet.langs || [])]);
  return Object.entries(entry.picks || {}).flatMap(([id, v]) => {
    const from = R.choices.get(id)?.c.from;
    return from?.spells || from?.opts || from?.grp || from?.skills || from?.tools || from?.langs ? [v].flat().filter((x) => typeof x === 'string' && !has.has(x)).map((x) => `${id}: ${x}`) : [];
  });
}

test('все пары: выбранное есть в листе, отмена и повторное взятие ничего не меняют', async () => {
  let seen = 0;
  await pairs((a, b, w) => {
    const h0 = mixHero(L, [[a.id, 1]]), entry = entryOf(h0, b), h = run(h0, { t: 'level.up', entry });
    const sheet = derive(h, R);
    assert.deepEqual(sheet.levels, { [a.cls]: 1, [b.cls]: 1 }, w);
    assert.deepEqual(missing(entry, sheet), [], w);
    assert.ok(missing(entry, { ...sheet, spells: [], book: {}, feats: [], prof: {}, langs: [] }).length || !Object.keys(entry.picks || {}).length, `${w}: проверка видит пропажу`);
    seen += Object.values(entry.picks || {}).flat().length;
    assert.deepEqual(checkHero(h, R), [], w);
    assert.deepEqual(whole(run(run(h, { t: 'level.down' }), { t: 'level.up', entry })), whole(h), `${w}: отменили и взяли снова`);
    const own = run(run(h0, { t: 'level.up', entry: entryOf(h0, a) }), { t: 'level.down' });
    assert.deepEqual(whole(run(own, { t: 'level.up', entry: entryOf(own, b) })), whole(h), `${w}: сначала был второй уровень своего класса`);
  });
  assert.ok(seen > 200, `выборов проверено: ${seen}`);
});

test('все пары: уровень цел после перезапуска, на сервере и на втором устройстве', async () => {
  const cloud = memCloud(), time = manualTime();
  const device = (/** @type {any} */ kv = memKV()) => ({ kv, tab: memKV(), cloud: cloud.api, now: time.now, setTimer: time.setTimer, clearTimer: time.clearTimer });
  await pairs(async (a, b, w) => {
    const d = device(), h0 = mixHero(L, [[a.id, 1]]), s = createHero(h0, d);
    assert.ok(s);
    s.commit(play(s.journal, { t: 'level.up', entry: entryOf(h0, b) }, R).journal);
    const want = whole(s.journal.hero);
    // приложение закрыли сразу, сервер ещё ничего не получил
    s.close();
    const again = await openHero(s.id, device(d.kv));
    assert.deepEqual(whole(again?.journal.hero), want, `${w}: перезапуск`);
    await again?.ready;
    time.tick(PUSH_MS);
    await settle();
    assert.deepEqual(whole(cloud.rows.get(s.id)?.data), want, `${w}: сервер`);
    const other = await openHero(s.id, device());
    assert.deepEqual(whole(other?.journal.hero), want, `${w}: второе устройство`);
    again?.close();
    other?.close();
  });
});

test('плитки «Боя» расставлены своей рукой: новое второго класса встаёт за ними, порядок игрока цел', async () => {
  const keys = (/** @type {any} */ h, /** @type {'action' | 'bonus' | 'reaction' | 'cls'} */ k) => fightPlaces(h, derive(h, R), R)[k].items.map((x) => x.key);
  const F = /** @type {const} */ (['action', 'bonus', 'reaction', 'cls']);
  let grew = 0;
  await pairs((a, b, w) => {
    const h0 = mixHero(L, [[a.id, 1]]), entry = entryOf(h0, b), auto = run(h0, { t: 'level.up', entry });
    let h = h0;
    for (const field of F) if (keys(h0, field).length) h = run(h, { t: 'fight.pick', field, list: keys(h0, field).slice(0, 1) });
    const up = run(h, { t: 'level.up', entry });
    for (const k of F) {
      const mine = h.prefs?.fight?.[k];
      if (!mine) { assert.deepEqual(keys(up, k), keys(auto, k), `${w}: ${k} заполняется само`); continue; }
      const all = new Set(fightPlaces(h0, derive(h0, R), R)[k].all.flatMap((x) => [x.key, ...(x.also || [])]));
      const fresh = fightPlaces(auto, derive(auto, R), R)[k].items.filter((x) => x.kind !== 'basic' && ![x.key, ...(x.also || [])].some((n) => all.has(n))).map((x) => x.key);
      assert.deepEqual(keys(up, k), [...mine, ...fresh], `${w}: ${k}`);
      grew += fresh.length;
    }
    // отменил и взял снова: дважды не встаёт
    assert.deepEqual(run(run(up, { t: 'level.down' }), { t: 'level.up', entry }).prefs, up.prefs, w);
  });
  assert.ok(grew > 100, `новых плиток: ${grew}`);
  // опустошил поле сам: пустым и остаётся
  const empty = run(mixHero(L, [[one('ranger').id, 1]]), { t: 'fight.pick', field: 'action', list: [] });
  assert.deepEqual(run(empty, { t: 'level.up', entry: entryOf(empty, one('bard')) }).prefs.fight.action, []);
});
