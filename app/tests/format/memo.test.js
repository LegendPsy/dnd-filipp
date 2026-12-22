// Память ядра не меняет ответов (2026-12-22, «здоровая оптимизация»: то же самое, но без повторной работы).
// Проход героя (walkHero) спрашивают при каждом счёте листа и по нескольку раз на команду, а зависит он только от сборки
// героя; ключ изменения (modRule) — только от словаря. Оба ответа запоминаются. Здесь проверяется, что запомненное
// всегда равно посчитанному заново: героя меняют на месте, ответ портят снаружи, в сборку кладут значения, которые
// легко перепутать (undefined, NaN, null).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { rules2014 } from '../../rules/2014/index.js';
import { makeRules, modRule, Report } from '../../engine/format/check.js';
import { walkHero, checkHero, heroPlan } from '../../engine/format/hero.js';
import { derive } from '../../engine/core/derive.js';
import { apply } from '../../engine/core/apply.js';
import * as D from '../../engine/format/dict.js';
import { walk } from '../rules/helpers.js';
import { WIZ20 } from '../../samples/wiz20.js';
import { ART20 } from '../../samples/art20.js';
import { SORC5 } from '../../samples/sorc5.js';

const bundle = rules2014();
/** Правила, у которых память копится весь файл. */
const rules = makeRules(bundle);
/** Свежие правила: у них памяти ещё нет, ответ считается заново. */
const fresh = () => makeRules(bundle);

/** Проход и его ошибки. @param {any} hero @param {any} r */
const walkOf = (hero, r) => {
  const rep = new Report();
  const w = walkHero(hero, r, rep);
  return { w, errs: rep.errs };
};

test('память прохода: тот же герой — тот же ответ, и у каждого своя копия', () => {
  for (const hero of [WIZ20, ART20, SORC5]) {
    const a = walkOf(hero, rules);
    const b = walkOf(hero, rules);
    assert.deepEqual(a, b);
    assert.deepEqual(a, walkOf(hero, fresh()), 'запомненный ответ равен посчитанному заново');
    assert.notEqual(a.w, b.w);
    assert.notEqual(a.w.picked, b.w.picked);
    assert.notEqual(a.w.owned[0], b.w.owned[0]);
    // испортили свой ответ — чужой и следующий не пострадали
    a.w.owned.length = 0;
    a.w.picked.clear();
    a.w.scores.str = 99;
    a.w.levels.nobody = 7;
    a.w.plan[0].push(/** @type {any} */ ({ id: 'лишнее' }));
    a.w.feats.push('лишнее');
    b.w.owned[0].kind = 'испорчено';
    for (const list of b.w.picked.values()) list.push('лишнее');
    assert.deepEqual(walkOf(hero, rules), walkOf(hero, fresh()));
  }
});

test('память прохода: героя меняют на месте (новый уровень, ответы на выборы) — ответ всегда как заново', () => {
  // walk() сам растит героя на месте: кладёт уровень без ответов, спрашивает план, дописывает ответы — и так 20 раз
  for (const [sub, cls] of [['evocation', 'wizard'], ['fiend', 'warlock']]) {
    let seen = 0;
    walk(sub, bundle, (/** @type {number} */ lvl, /** @type {any} */ hero) => {
      seen++;
      // свежие правила — на каждое состояние героя свои: иначе и у них копилась бы память
      const f = fresh();
      assert.deepEqual(walkOf(hero, rules), walkOf(hero, f), `${sub}@${lvl}: проход`);
      assert.deepEqual(checkHero(hero, rules), checkHero(hero, f), `${sub}@${lvl}: ошибки`);
      assert.deepEqual(heroPlan(hero, rules), heroPlan(hero, f), `${sub}@${lvl}: план`);
      // лист сравнивается записью: в нём есть функции, а они у каждого набора правил свои
      if (lvl % 5 === 0) assert.equal(JSON.stringify(derive(hero, rules)), JSON.stringify(derive(hero, f)), `${sub}@${lvl}: лист`);
      // убрали ответы последнего уровня и вернули: ошибка появилась и ушла, а не осталась из памяти
      const last = hero.build.lv[hero.build.lv.length - 1];
      const picks = last.picks;
      last.picks = {};
      assert.deepEqual(checkHero(hero, rules), checkHero(hero, fresh()), `${sub}@${lvl}: без ответов`);
      last.picks = picks;
      assert.deepEqual(checkHero(hero, rules), checkHero(hero, fresh()), `${sub}@${lvl}: ответы вернули`);
    }, cls);
    assert.equal(seen, 20);
  }
});

test('память прохода: ошибки сборки называются каждый раз, а не только в первый', () => {
  const hero = /** @type {any} */ (structuredClone(SORC5));
  hero.build.lv[0].hp = 3;
  const first = checkHero(hero, rules);
  assert.ok(first.some((e) => e.includes("на 1 уровне хиты всегда максимум")), first.join('\n'));
  assert.deepEqual(checkHero(hero, rules), first);
  assert.deepEqual(checkHero(hero, rules), first);
  assert.deepEqual(checkHero(hero, fresh()), first);
});

test('память прохода: книга заклинаний, правила мастера и книги входят в ответ', () => {
  const hero = /** @type {any} */ (structuredClone(WIZ20));
  assert.deepEqual(checkHero(hero, rules), checkHero(hero, fresh()));
  // вписанное в книгу в игре
  hero.state.book = { wizard: [] };
  assert.deepEqual(checkHero(hero, rules), checkHero(hero, fresh()), 'книга пуста');
  delete hero.state.book;
  assert.deepEqual(checkHero(hero, rules), checkHero(hero, fresh()), 'книги нет');
  // «Мастерство заклинателя» берёт заклинание из книги: вписали его в книгу в игре — годится, убрали — снова нет
  const lv18 = hero.build.lv.find((/** @type {any} */ e) => e.picks?.['spell-mastery-1']);
  assert.ok(lv18, 'у волшебника 20 уровня есть «Мастерство заклинателя»');
  const was = lv18.picks['spell-mastery-1'];
  const inBook = new Set(hero.build.lv.flatMap((/** @type {any} */ e) => Object.values(e.picks || {}).flat()));
  const other = [...rules.spells.values()].find((sp) => sp.lvl === 1 && sp.lists.includes('wizard') && !inBook.has(sp.id) && (!sp.book || sp.book === 'phb'));
  assert.ok(other);
  lv18.picks['spell-mastery-1'] = other.id;
  const notInBook = (/** @type {string[]} */ errs) => errs.some((e) => e.includes(`«${other.id}» — нет в книге заклинаний`));
  assert.ok(notInBook(checkHero(hero, rules)), 'заклинания нет в книге');
  hero.state.book = { wizard: [other.id] };
  assert.ok(!notInBook(checkHero(hero, rules)), 'вписали в книгу — годится');
  assert.deepEqual(checkHero(hero, rules), checkHero(hero, fresh()));
  delete hero.state.book;
  assert.ok(notInBook(checkHero(hero, rules)), 'убрали из книги — снова нет');
  lv18.picks['spell-mastery-1'] = was;
  assert.deepEqual(checkHero(hero, rules), checkHero(hero, fresh()));
  // необязательные правила мастера: черта вместо увеличения характеристик разрешена, только пока правило включено
  const asi = hero.build.lv.find((/** @type {any} */ e) => Object.values(e.picks || {}).some((/** @type {any} */ v) => v?.feat));
  if (asi) {
    const off = (/** @type {string[]} */ errs) => errs.some((e) => e.includes('черты вместо увеличения характеристик выключены'));
    const house = hero.house;
    assert.ok(!off(checkHero(hero, rules)));
    hero.house = { opt: { ...(house?.opt || {}), feats: false } };
    assert.ok(off(checkHero(hero, rules)), 'правило выключили — черта стала ошибкой');
    hero.house = house;
    assert.ok(!off(checkHero(hero, rules)), 'включили обратно — ошибки нет');
  }
  hero.house = { opt: {} };
  assert.deepEqual(checkHero(hero, rules), checkHero(hero, fresh()), 'без необязательных правил');
  hero.house = { opt: { feats: true, multi: true, tce: true, origin: true } };
  assert.deepEqual(checkHero(hero, rules), checkHero(hero, fresh()), 'с необязательными правилами');
  // книги
  hero.books = ['phb'];
  assert.deepEqual(checkHero(hero, rules), checkHero(hero, fresh()), 'только основная книга');
  hero.books = 'all';
  assert.deepEqual(checkHero(hero, rules), checkHero(hero, fresh()), 'все книги');
});

test('память прохода: значения, которые легко перепутать, не путаются', () => {
  const hero = /** @type {any} */ (structuredClone(SORC5));
  const lv = hero.build.lv;
  // лишнее поле со значением undefined — ошибка; поля нет — ошибки нет
  lv[1].extra = undefined;
  assert.ok(checkHero(hero, rules).some((e) => e.includes('лишнее поле «extra»')));
  delete lv[1].extra;
  assert.ok(!checkHero(hero, rules).some((e) => e.includes('лишнее поле «extra»')));
  // NaN и null в ответе печатаются по-разному
  const at = lv.findIndex((/** @type {any} */ e) => Object.values(e.picks || {}).some((v) => v && typeof v === 'object' && !Array.isArray(v) && /** @type {any} */ (v).ab));
  assert.ok(at >= 0, 'у героя есть увеличение характеристик');
  const key = /** @type {string} */ (Object.keys(lv[at].picks).find((k) => lv[at].picks[k]?.ab));
  lv[at].picks[key] = { ab: { cha: NaN } };
  assert.ok(checkHero(hero, rules).some((e) => e.includes('«cha: NaN»')));
  lv[at].picks[key] = { ab: { cha: null } };
  const errs = checkHero(hero, rules);
  assert.ok(errs.some((e) => e.includes('«cha: null»')) && !errs.some((e) => e.includes('NaN')), errs.join('\n'));
  // строка и число
  lv[at].picks[key] = { ab: { cha: '2' } };
  assert.ok(checkHero(hero, rules).some((e) => e.includes('«cha: 2»')));
  lv[at].picks[key] = { ab: { cha: 2 } };
  assert.ok(!checkHero(hero, rules).some((e) => e.includes('«cha: 2»')));
});

test('память прохода: ответ на выбор не строкой (сломанная запись) — как раньше, без памяти', () => {
  const hero = /** @type {any} */ (structuredClone(SORC5));
  const lv = hero.build.lv;
  const at = lv.findIndex((/** @type {any} */ e) => Object.values(e.picks || {}).some((v) => Array.isArray(v) && v.length));
  assert.ok(at >= 0);
  const key = /** @type {string} */ (Object.keys(lv[at].picks).find((k) => Array.isArray(lv[at].picks[k]) && lv[at].picks[k].length));
  const odd = { id: 'не строка' };
  lv[at].picks[key] = [odd, ...lv[at].picks[key].slice(1)];
  const a = walkOf(hero, rules);
  assert.deepEqual(a, walkOf(hero, fresh()));
  // в ответе лежит сам кусок записи героя, как и раньше
  assert.ok([...a.w.picked.values()].some((l) => l.includes(/** @type {any} */ (odd))));
  odd.id = 'поменяли на месте';
  assert.deepEqual(walkOf(hero, rules), walkOf(hero, fresh()));
});

test('ключ изменения: ответ по словарю, общий и только для чтения', () => {
  assert.equal(modRule('ac')?.op, 'add');
  assert.deepEqual(modRule('ab.str.min')?.slots, { ab: 'str' });
  assert.equal(modRule('ab.str.min')?.op, 'max');
  assert.equal(modRule('нет.такого.ключа'), null);
  assert.equal(modRule('ab.zzz'), null, 'слово не из своего списка');
  assert.equal(modRule('ac'), modRule('ac'), 'один ответ на ключ');
  assert.ok(Object.isFrozen(modRule('ab.str')) && Object.isFrozen(modRule('ab.str')?.slots));
  // прямой разбор словаря, как он был написан до памяти: ответы должны совпасть на ключах всех образцов и на чужих словах
  const plain = (/** @type {string} */ k) => {
    for (const [pat, op, n] of D.MODS) {
      const parts = pat.split('.');
      const ks = k.split('.');
      if (parts.length !== ks.length) continue;
      /** @type {Record<string,string>} */
      const slots = {};
      let ok = true;
      for (let i = 0; i < parts.length && ok; i++) {
        const m = /^<([a-z]+)>$/.exec(parts[i]);
        if (!m) ok = parts[i] === ks[i];
        else {
          const dom = D.MOD_SLOTS[m[1]];
          if (dom === undefined) ok = false;
          else if (dom === null) ok = /^[a-z0-9_]+(?:-[a-z0-9_]+)*$/.test(ks[i]);
          else ok = dom.includes(ks[i]);
          slots[m[1]] = ks[i];
        }
      }
      if (ok) return { op, n, slots };
    }
    return null;
  };
  let n = 0;
  for (const [pat] of D.MODS) {
    for (const pickAt of [0, 1, -1]) {
      for (const free of ['x1', 'two-words', 'Плохо', '']) {
        const k = pat.split('.').map((/** @type {string} */ p) => {
          const m = /^<([a-z]+)>$/.exec(p);
          if (!m) return p;
          const dom = D.MOD_SLOTS[m[1]];
          return dom ? dom.at(pickAt) ?? dom[0] : free;
        }).join('.');
        for (const key of [k, k + '.лишнее', k.split('.').slice(0, -1).join('.'), k.replace('.', '..')]) {
          assert.deepEqual(modRule(key), plain(key), `ключ «${key}»`);
          n++;
        }
      }
    }
  }
  assert.ok(n > 1000);
});

test('команда: прежняя ошибка записи героя игре не мешает, новая — отказ', () => {
  // герой «до» проверяется, только если после команды есть ошибки: итог тот же, что при проверке обоих каждый раз
  const hero = /** @type {any} */ (structuredClone(SORC5));
  hero.who.align = 'нет-такого';
  const old = checkHero(hero, rules);
  assert.equal(old.length, 1, old.join('\n'));
  const ok = apply(hero, { t: 'hp.temp', n: 3 }, rules, {});
  assert.equal(ok.no, undefined);
  assert.equal(ok.hero.state.hp.temp, 3);
  assert.deepEqual(checkHero(ok.hero, rules), old, 'прежняя ошибка осталась одна');
  const bad = apply(hero, { t: 'level.up', entry: { cls: 'sorcerer', hp: 'avg' } }, rules, {});
  assert.equal(bad.no?.code, 'invalid');
  assert.ok(!bad.no?.n.includes('мировоззрение'), 'называется новая ошибка, а не прежняя');
  assert.equal(bad.hero, hero, 'при отказе герой прежний');
});
