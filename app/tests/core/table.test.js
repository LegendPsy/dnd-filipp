// @ts-check
// «Правила стола» в игре (engine/core/table.js, rules/table.js): решение меняет правила у настоящего героя, взятое остаётся,
// «Отменить» возвращает всё, а примеры 2024 года работают так, как написано в книге (с. — Книга игрока 2024; якорь — app/srd/5.2.1).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { creator } from '../../engine/create/create.js';
import { desksOf } from '../../engine/ui/create/desks.js';
import { lateAnswer, leveler, tableAsks, tableLeveler } from '../../engine/create/levelup.js';
import { quick } from '../../rules/2014/create/quick.js';
import { rules2014 } from '../../rules/2014/index.js';
import { makeTables } from '../../rules/table.js';
import { makeRules } from '../../engine/format/check.js';
import { mayTake } from '../../engine/format/allow.js';
import { checkHero } from '../../engine/format/hero.js';
import { apply } from '../../engine/core/apply.js';
import { journal, play } from '../../engine/core/journal.js';
import { derive } from '../../engine/core/derive.js';
import { newHero, nextLevel } from '../helpers/new-hero.js';

const T = makeTables(), R = T.of({}), L = leveler(R);
const PLAIN = makeRules(rules2014());

/** Герой класса на уровне lv. @param {string} cls @param {number} lv @param {any} [o] @returns {any} */
function made(cls, lv, o = {}) {
  const s = o.sub ? R.subclasses.get(o.sub) : [...R.subclasses.values()].find((x) => x.cls === cls);
  let h = newHero(cls, { sub: s.id, ...o });
  while (h.build.lv.length < lv) h = done(h, { t: 'level.up', entry: nextLevel(L, h, s).entry });
  return h;
}
/** Команда обязана пройти. @param {any} h @param {any} cmd @param {any} [o] @returns {any} */
function done(h, cmd, o) {
  const r = apply(h, cmd, R, o);
  assert.ok(!r.no, `${JSON.stringify(cmd)}: ${r.no?.n}`);
  assert.deepEqual(checkHero(r.hero, R), []);
  return r.hero;
}
/** Черта у героя: вместо повышения характеристик на 4 уровне. @param {any} h @param {any} feat */
function withFeat(h, feat) {
  const x = structuredClone(h);
  x.build.lv.find((/** @type {any} */ e) => e.picks?.asi).picks.asi = typeof feat === 'string' ? { feat } : feat;
  x.house = { ...x.house, opt: { ...x.house?.opt, feats: true } };
  assert.deepEqual(checkHero(x, R), []);
  return x;
}
/** Строки броска. @param {any} h @param {any} cmd @param {number[]} dice */
function rolled(h, cmd, dice) {
  const r = apply(h, cmd, R, { src: seq(dice) });
  assert.ok(!r.no, r.no?.n);
  return (r.events || []).find((/** @type {any} */ e) => e.t === 'roll');
}
/** Кубики по порядку. @param {number[]} vals @returns {any} */
const seq = (vals) => { let i = 0; return () => vals[i++] - 1; };
const YEAR = '2024';

test('прежний герой: новый справочник даёт те же числа, что и набор без него', () => {
  for (const cls of ['sorcerer', 'monk', 'wizard']) {
    const h = made(cls, 6, { house: { opt: { tce: true } } });
    const same = (/** @type {any} */ x) => assert.equal(JSON.stringify(derive(x, R)), JSON.stringify(derive(x, PLAIN)));
    same(h);
    for (const opt of [{ tce: false }, {}]) { const old = made(cls, 3, { house: { opt } }); assert.deepEqual(checkHero(old, R), []); same(old); }
  }
});

test('решение пишется в героя, «Отменить» возвращает и правила, и потраченное', () => {
  const h0 = withFeat(made('fighter', 4), 'lucky');
  let j = journal(h0);
  const go = (/** @type {any} */ cmd, /** @type {any} */ o = {}) => { const r = play(j, cmd, R, o); assert.ok(!r.no, r.no?.n); j = r.journal; };
  // три очка из трёх потрачены; по правилам 2024 на 4 уровне их два (бонус мастерства)
  go({ t: 'res.set', res: 'luck-points', used: 3 });
  const spent = j.hero;
  go({ t: 'table.set', k: 'feat:lucky', v: YEAR });
  assert.deepEqual(j.hero.house.mix, { 'feat:lucky': YEAR });
  const r = derive(j.hero, R).res['luck-points'];
  assert.deepEqual([r.max, r.left], [2, 0], 'остаток не больше нового предела, потраченное осталось потраченным');
  assert.deepEqual(checkHero(j.hero, R), []);
  go({ t: 'undo' });
  assert.deepEqual(j.hero, spent);
  assert.deepEqual([derive(j.hero, R).res['luck-points'].max, derive(j.hero, R).res['luck-points'].left], [3, 0]);
});

test('отказы человеческие: нет такой вещи, так решить нельзя, уже так, справочника нет', () => {
  const h = made('fighter', 1);
  const no = (/** @type {any} */ cmd, /** @type {any} */ rules = R) => /** @type {any} */ (apply(h, cmd, rules).no);
  assert.match(no({ t: 'table.set', k: 'feat:nope', v: 'no' }).n, /в правилах нет/);
  assert.match(no({ t: 'table.set', k: 'feat:crusher', v: YEAR }).n, /так решить нельзя/);
  assert.match(no({ t: 'table.set', k: 'feat:lucky', v: '2014' }).n, /уже так/);
  assert.match(no({ t: 'table.set', k: '*' }).n, /уже так/);
  assert.match(no({ t: 'table.set', k: 'feat:lucky', v: YEAR }, PLAIN).n, /не настраивают/);
});

test('запись героя: не то слово и пустой список исключений — ошибка формата; вещь, которой здесь ещё нет, ничего не меняет', () => {
  const h = made('fighter', 1);
  const errs = (/** @type {any} */ mix) => checkHero({ ...h, house: { mix } }, R).join('\n');
  // героя сохранила более новая версия приложения: он открывается
  assert.equal(errs({ 'feat:nope': 'no' }), '');
  assert.equal(JSON.stringify(derive({ ...h, house: { mix: { 'feat:nope': 'no' } } }, R)), JSON.stringify(derive(h, R)));
  assert.match(errs({ 'feat:lucky': 'maybe' }), /mix/);
  assert.match(errs({}), /mix/);
  assert.equal(errs({ 'feat:lucky': YEAR }), '');
});

test('«Везунчик» 2024 (с. 201): очков по бонусу мастерства, до броска себе преимущество, атаке по вам помеха', () => {
  const h = done(withFeat(made('fighter', 9), 'lucky'), { t: 'table.set', k: 'feat:lucky', v: YEAR });
  const s = derive(h, R);
  assert.equal(s.res['luck-points'].max, 4, 'бонус мастерства на 9 уровне');
  assert.equal(derive(withFeat(made('fighter', 9), 'lucky'), R).res['luck-points'].max, 3, 'по книге 2014 всегда три');
  assert.ok(!s.acts.some((/** @type {any} */ a) => a.id === 'lucky-roll'), 'после броска очко уже не тратят');
  const on = done(h, { t: 'use', act: 'lucky-pre' });
  assert.equal(derive(on, R).res['luck-points'].left, 3);
  const e = rolled(on, { t: 'roll.save', ab: 'dex' }, [4, 17]);
  const face = (/** @type {any} */ x) => x.dice.filter((/** @type {any} */ d) => !d.off).map((/** @type {any} */ d) => d.v);
  assert.deepEqual(face(e), [17], 'преимущество: берётся больший из двух');
  const after = apply(on, { t: 'roll.save', ab: 'dex' }, R, { src: seq([4, 17]) }).hero;
  assert.deepEqual(face(rolled(after, { t: 'roll.save', ab: 'dex' }, [4, 17])), [4], 'на один бросок');
  const foe = done(h, { t: 'use', act: 'lucky-foe' });
  assert.equal(derive(foe, R).res['luck-points'].left, 3);
  assert.equal(derive(done(foe, { t: 'rest.long' }), R).res['luck-points'].left, 4);
});

test('«Знаток лёгких доспехов» 2024 (с. 205) даёт щит, «Знаток средних» его больше не даёт: меняются вместе', () => {
  const w = withFeat(made('wizard', 4, { race: 'halfling' }), { feat: 'lightly-armored', ab: { dex: 1 } });
  const armor = (/** @type {any} */ h) => [...derive(h, R).prof.armor].sort();
  assert.deepEqual(armor(w), ['light']);
  const g = done(w, { t: 'table.set', k: 'feat:lightly-armored', v: YEAR });
  assert.deepEqual(g.house.mix, { 'feat:lightly-armored': YEAR, 'feat:moderately-armored': YEAR });
  assert.deepEqual(armor(g), ['light', 'shield']);
  const r = withFeat(made('rogue', 4, { race: 'halfling' }), { feat: 'moderately-armored', ab: { dex: 1 } });
  assert.deepEqual(armor(r), ['light', 'medium', 'shield']);
  assert.deepEqual(armor(done(r, { t: 'table.set', k: 'feat:moderately-armored', v: YEAR })), ['light', 'medium']);
});

test('истощение 2024 (rules-glossary «Exhaustion»): −2 к каждому броску к20 и −5 футов за ступень, на шестой смерть', () => {
  const h = done(made('fighter', 5), { t: 'table.set', k: 'rule:exhaustion', v: YEAR });
  const s0 = derive(h, R), g = done(h, { t: 'exh.set', n: 3 }), s = derive(g, R);
  assert.equal(s.speed.walk, s0.speed.walk - 15);
  assert.equal(s.hp.max, s0.hp.max, 'максимум хитов не делится');
  assert.equal(s.passive.perception, s0.passive.perception, 'пассивное число не бросают: оно прежнее');
  for (const cmd of [{ t: 'roll.save', ab: 'dex' }, { t: 'roll.check', ab: 'str', skill: 'athletics' }, { t: 'roll.init' }, { t: 'attack', with: s.attacks[0].uid }]) {
    const a = rolled(h, cmd, [10, 10]), b = rolled(g, cmd, [10, 10]);
    assert.equal(b.total, a.total - 6, JSON.stringify(cmd));
    assert.deepEqual(b.parts.filter((/** @type {any} */ p) => /Истощение/.test(p.n)).map((/** @type {any} */ p) => p.v), [-6], 'одна строка, а не три');
  }
  assert.equal(derive(done(g, { t: 'rest.long' }), R).exh ?? done(g, { t: 'rest.long' }).state.exh, 2);
  assert.ok(done(g, { t: 'exh.set', n: 6 }).state.death.dead, 'шестая ступень');
});

test('вдохновение 2024: после броска заново любой свой кубик; долгий отдых возвращает все кости хитов', () => {
  let h = done(made('fighter', 5), { t: 'table.set', list: [{ k: 'rule:insp', v: YEAR }, { k: 'rule:longRest', v: YEAR }] });
  assert.equal(derive(h, R).inspReroll, true);
  assert.equal(derive(made('fighter', 5), R).inspReroll, false);
  h = done(h, { t: 'insp.set', n: 1 });
  const r1 = apply(h, { t: 'roll.save', ab: 'dex' }, R, { src: seq([3]) });
  const r2 = apply(r1.hero, { t: 'reroll', roll: r1.hero.log.at(-1).id, via: 'insp' }, R, { src: seq([15]) });
  assert.ok(!r2.no, r2.no?.n);
  assert.deepEqual(r2.hero.log.at(-1).dice.filter((/** @type {any} */ d) => !d.off).map((/** @type {any} */ d) => d.v), [15]);
  assert.ok(!r2.hero.state.insp);
  const tired = structuredClone(h); tired.state.hd = { 10: 5 };
  const left = (/** @type {any} */ x) => Object.values(derive(x, R).hd).map((/** @type {any} */ d) => d.max - d.used);
  assert.deepEqual(left(tired), [0]);
  assert.deepEqual(left(done(tired, { t: 'rest.long' })), [5]);
  const old = structuredClone(made('fighter', 5)); old.state.hd = { 10: 5 };
  assert.deepEqual(left(done(old, { t: 'rest.long' })), [2], 'по книге 2014 — половина');
});

test('«Котёл Таши» выключают у героя, который им пользуется: взятое остаётся, выданного умения класса нет, обратно — как было', () => {
  for (const [cls, gone] of [['monk', 'focused-aim'], ['ranger', 'primal-awareness'], ['sorcerer', 'sorcerous-versatility'], ['wizard', 'cantrip-formulas'], ['bard', 'bardic-versatility']]) {
    const h = made(cls, 10, { house: { opt: { tce: true } } }), s = derive(h, R);
    const off = done(h, { t: 'table.set', k: 'book:tce', v: 'no' }), t = derive(off, R);
    assert.equal(t.spells.length >= s.spells.length - 6, true, `${cls}: взятые заклинания на месте`);
    assert.deepEqual(off.build, h.build, `${cls}: запись уровней не тронута`);
    if (s.feats.some((/** @type {any} */ f) => f.id === gone)) assert.ok(!t.feats.some((/** @type {any} */ f) => f.id === gone), `${cls}: ${gone}`);
    const back = done(off, { t: 'table.set', k: 'book:tce', v: 'yes' });
    assert.deepEqual(derive(back, R).feats, s.feats, cls);
    assert.deepEqual(derive(back, R).spells, s.spells, cls);
  }
});

test('«вернуть к основе» и «не берём» для взятого значат одно: вариант из «Котла Таши» остаётся и действует, новым не предлагается (СМ-5)', () => {
  const TCE = { opt: { tce: true } };
  for (const [cls, lv, grp] of /** @type {const} */ ([['sorcerer', 3, 'metamagic'], ['warlock', 5, 'invocation'], ['fighter', 3, 'fighting-style'], ['paladin', 2, 'fighting-style'], ['ranger', 2, 'fighting-style']])) {
    const h = structuredClone(made(cls, lv, { house: TCE }));
    const mine = [...R.options.values()].filter((o) => o.grp === grp && o.opt === 'tce');
    // вместо одного из взятых вариантов ставим вариант из Таши, который подходит
    const spot = [h.build, ...h.build.lv].flatMap((/** @type {any} */ e) => Object.entries(e.picks || {}).map(([k, v]) => [e.picks, k, v]))
      .find(([, , v]) => [].concat(v).some((x) => R.options.get(x)?.grp === grp));
    assert.ok(spot, `${cls}: ${grp}`);
    const [picks, key, was] = /** @type {any} */ (spot);
    const got = mine.find((o) => { picks[key] = Array.isArray(was) ? [o.id, ...was.slice(1)] : o.id; return !checkHero(h, R).length; });
    assert.ok(got, `${cls}: вариант из Таши подошёл`);
    for (const cmd of [{ k: '*' }, { k: 'book:tce' }, { k: 'book:tce', v: 'no' }, { k: 'book:tce/opt', v: 'no' }]) {
      const say = `${cls} ${JSON.stringify(cmd)}`, g = done(h, { t: 'table.set', ...cmd }), r = T.of(g);
      assert.ok(derive(g, R).feats.some((/** @type {any} */ f) => f.id === got?.id), `${say}: «${got?.n}» действует`);
      assert.equal(mayTake(g, r, r.options.get(got?.id)), false, `${say}: новым не предлагается`);
    }
  }
});

test('замена по «Котлу Таши», сделанная на прошлом уровне, переживает любое решение о книге', () => {
  const h = structuredClone(made('sorcerer', 4, { house: { opt: { tce: true } } }));
  const cid = 'sorcerer-cantrips', have = h.build.lv.flatMap((/** @type {any} */ e) => e.picks?.[cid] || []);
  const to = [...R.spells.values()].find((s) => s.lvl === 0 && !s.archive && s.lists?.includes('sorcerer') && !have.includes(s.id) && s.book === 'phb');
  h.build.lv[3].swap = [...(h.build.lv[3].swap || []), { c: cid, out: have[0], in: to.id }];
  assert.deepEqual(checkHero(h, R), []);
  for (const cmd of [{ k: '*' }, { k: 'book:tce', v: 'no' }]) {
    const g = done(h, { t: 'table.set', ...cmd });
    assert.ok(derive(g, R).spells.some((/** @type {any} */ s) => s.id === to.id));
    const may = (/** @type {any} */ x) => { const y = { ...x, build: { ...x.build, lv: x.build.lv.slice(0, 3) } }; return L.questions(y, L.start(y, 'sorcerer')).some((/** @type {any} */ q) => q.id === `swap:${cid}`); };
    assert.deepEqual([may(h), may(g)], [true, false], 'новой замены не предлагают');
  }
});

test('стол не заводит в тупик: обязательный вопрос остаётся с ответами, даже если книгу не берут (СМ-3)', () => {
  const C = creator(T.of({}), { quick });
  const ask = (/** @type {any} */ d, /** @type {(q: any) => boolean} */ f) => /** @type {any} */ (C.questions(d).find(f));
  // предыстория обещает черту из книги, которой стол не берёт: черта стоит единственным ответом, и о ней сказано словами
  for (const [bg, k] of [['ruined', 'book:bmt/feat'], ['rewarded', 'book:bmt/feat'], ['ruined', 'book:phb/feat'], ['rewarded', 'book:phb/feat'], ['astral-drifter', 'book:phb/feat'], ['wildspacer', 'book:phb/feat']]) {
    if (!T.can(k, 'no')) continue;
    const d = C.answer(C.start({ house: { mix: { [k]: 'no' } } }), 'bg', bg), q = ask(d, (x) => !!x.from?.feats);
    assert.ok(q.options.some((/** @type {any} */ o) => o.ok), `${bg} без ${k}`);
  }
  const d = C.answer(C.start({ house: { mix: { 'book:phb/feat': 'no' } } }), 'bg', 'wildspacer'), q = ask(d, (x) => !!x.from?.feats);
  assert.match(q.about, /не берёт/);
  assert.equal(ask(C.answer(d, q.id, q.options[0].id), (x) => x.id === q.id).done, true, 'такой ответ не снимается');
  // подклассы книги не берут: у изобретателя других нет, у жреца есть из чего выбрать и без неё
  const no = { 'book:tce/sub': 'no' };
  const up = (/** @type {string} */ cls) => { const h = { ...made(cls, 2), house: { mix: no } }; return /** @type {any} */ (L.questions(h, L.start(h, cls)).find((x) => x.id === 'sub')); };
  const art = up('artificer'), fig = up('fighter');
  assert.ok(art.options.length >= 3 && /не берёт/.test(art.about));
  assert.ok(fig.options.length && !fig.about && !fig.options.some((/** @type {any} */ o) => R.subclasses.get(o.id)?.book === 'tce'));
  const cleric = C.answer(C.start({ house: { mix: no } }), 'class', 'cleric');
  assert.ok(!ask(cleric, (x) => x.id === 'sub').options.some((/** @type {any} */ o) => R.subclasses.get(o.id)?.book === 'tce'));
});

test('новое умение с вопросом: отказ говорит, что выбрать и на каком уровне; ответ едет вместе с решением', () => {
  const h = made('barbarian', 5), q = tableLeveler(R).late({ ...h, house: { opt: { swaps: true }, mix: { 'book:tce': 'yes' } } });
  const r = /** @type {any} */ (apply(h, { t: 'table.set', k: 'book:tce', v: 'yes' }, R));
  assert.equal(r.no?.code, 'ask');
  assert.match(r.no.n, /«Первобытное знание» \(3 уровень\)/);
  assert.deepEqual(q.map((/** @type {any} */ x) => [x.lvl, x.qs.map((/** @type {any} */ y) => y.id)]), [[3, ['primal-knowledge-skill']]]);
  const g = done(h, { t: 'table.set', k: 'book:tce', v: 'yes', picks: { 3: { 'primal-knowledge-skill': q[0].qs[0].options.find((/** @type {any} */ o) => o.ok)?.id } } });
  assert.ok(derive(g, R).feats.some((/** @type {any} */ f) => f.id === 'primal-knowledge'));
});

test('«Навык взамен повторного» спит вместе с умением, которое дало повтор: правило выключают и возвращают без вопросов', () => {
  const h = made('barbarian', 5), on = { t: 'table.set', k: 'book:tce', v: 'yes' };
  const own = derive(h, R), has = Object.keys(own.skills).find((id) => own.skills[id].prof && R.backgrounds.get(h.build.bg)?.skills?.includes(id));
  const free = Object.keys(own.skills).filter((id) => !own.skills[id].prof);
  // варвар «узнал» то, что уже знает от предыстории, и взял взамен другой навык
  const g = done(h, { ...on, picks: { 3: { 'primal-knowledge-skill': has, 'dup-skill': free[0] } } });
  assert.ok(derive(g, R).skills[free[0]].prof);
  const off = done(g, { t: 'table.set', k: 'book:tce' });
  assert.deepEqual(off.build, g.build, 'ответы остались в записи');
  assert.ok(!derive(off, R).skills[free[0]].prof, 'замена повтора без книги не действует');
  assert.ok(derive(done(off, on), R).skills[free[0]].prof, 'вернули книгу: вопросов нет, навык снова с ним');
  // замена, которой ничто не вызвало, по-прежнему ошибка
  const bad = structuredClone(h);
  bad.build.lv[2].picks = { ...bad.build.lv[2].picks, 'dup-skill': free[0] };
  assert.ok(checkHero(bad, T.of(bad)).some((/** @type {string} */ e) => e.includes('dup-skill')));
});

/** Решение вместе с ответами: say — что выбрать на вопрос (по умолчанию первое годное). @param {any} h @param {any} cmd @param {(q: any) => string[] | undefined} [say] */
function decided(h, cmd, say = () => undefined) {
  /** @type {Record<string, any>} */
  let picks = {};
  /** @type {string[]} */
  const asked = [];
  for (let i = 0; i < 9; i++) {
    const due = tableAsks(R, h, T.turn(h, cmd), picks);
    picks = due.picks;
    if (!due.late.length) break;
    const { lvl, qs: [q] } = due.late[0], [id, v] = lateAnswer(q, say(q) || q.options.filter((/** @type {any} */ o) => o.ok).slice(0, q.n).map((/** @type {any} */ o) => o.id));
    asked.push(`${lvl} ${q.id}`);
    picks = { ...picks, [lvl]: { ...picks[lvl], [id]: v } };
  }
  return { h: done(h, { t: 'table.set', ...cmd, ...(Object.keys(picks).length ? { picks } : {}) }), asked };
}

test('черта другого года поднимает характеристику: «+1 к чему» спрашивают вместе с решением, назад прибавка спит, а не пропадает', () => {
  const h = withFeat(made('fighter', 5, { sub: 'champion' }), 'sentinel'), str = derive(h, R).scores.str;
  const r = /** @type {any} */ (apply(h, { t: 'table.set', k: 'feat:sentinel', v: YEAR }, R));
  assert.equal(r.no?.code, 'ask');
  assert.match(r.no.n, /«Страж»: какая характеристика вырастет \(4 уровень\)/);
  const on = decided(h, { k: 'feat:sentinel', v: YEAR }, () => ['str']);
  assert.deepEqual(on.asked, ['4 plus:asi']);
  assert.equal(derive(on.h, R).scores.str, str + 1);
  const back = done(on.h, { t: 'table.set', k: 'feat:sentinel' });
  assert.equal(derive(back, R).scores.str, str, 'по правилам 2014 года черта ничего не поднимает');
  assert.deepEqual(back.build.lv[3].picks.asi, { feat: 'sentinel', ab: { str: 1 } });
  assert.equal(derive(done(back, { t: 'table.set', k: 'feat:sentinel', v: YEAR }), R).scores.str, str + 1, 'второй раз не спрашивают: ответ цел');
  // выбирать не из чего: встаёт само
  const bow = decided(withFeat(made('fighter', 5, { sub: 'champion' }), 'crossbow-expert'), { k: 'feat:crossbow-expert', v: YEAR });
  assert.deepEqual([bow.asked, bow.h.build.lv[3].picks.asi.ab], [[], { dex: 1 }]);
});

test('взятая черта остаётся, даже если её требование в правилах другого года герой не выполняет; новому её не предложат', () => {
  const weak = withFeat(made('wizard', 5), 'sentinel');
  Object.assign(weak.build, { gen: 'manual', base: { ...weak.build.base, str: 8, dex: 8 } });
  const at = (/** @type {any} */ x) => Math.max(derive(x, R).scores.str, derive(x, R).scores.dex);
  assert.ok(at(weak) < 13, `Сила и Ловкость ${at(weak)}`);
  const g = decided(weak, { k: 'feat:sentinel', v: YEAR }).h;
  assert.ok(derive(g, R).feats.some((/** @type {any} */ f) => f.id === 'sentinel'));
  // новому такому же герою за этим столом «Стража» не предложат
  const young = { ...g, build: { ...g.build, lv: g.build.lv.slice(0, 3) } }, TL = tableLeveler(R);
  const asi = TL.questions(young, TL.start(young, 'wizard')).find((/** @type {any} */ q) => q.kind === 'asi');
  assert.ok(asi?.feats?.length && !asi.feats.some((/** @type {any} */ f) => f.id === 'sentinel'));
});

test('«Посвящённый в магию» по списку, которого в 2024 году нет: другой список и его вопросы по очереди, прежние ответы целы', () => {
  const old = { 'magic-initiate-class': 'magic-initiate-bard', 'magic-initiate-bard-cantrips': ['light', 'mending'], 'magic-initiate-bard-spell': 'sleep' };
  const m = made('fighter', 4, { sub: 'champion' });
  Object.assign(m.build.lv[3].picks, old);
  const h = withFeat(m, 'magic-initiate');
  const { h: g, asked } = decided(h, { k: 'feat:magic-initiate', v: YEAR }, (q) => (q.id === 'magic-initiate-class' ? ['magic-initiate-druid'] : undefined));
  assert.equal(asked[0], '4 magic-initiate-class');
  assert.ok(asked.length === 4 && asked.slice(1).every((x) => x.startsWith('4 magic-initiate-druid-')), asked.join(', '));
  assert.deepEqual(g.build.lv[3].picks['magic-initiate-bard-cantrips'], old['magic-initiate-bard-cantrips'], 'ответы прежнего списка спят');
  // «Барда» среди ответов 2024 года нет: окно говорит о нём словами, а не внутренним именем записи
  const [first] = tableAsks(R, h, T.turn(h, { k: 'feat:magic-initiate', v: YEAR })).late.flatMap((x) => x.qs);
  assert.equal(first.todo, 'Прежний ответ сюда больше не подходит: выберите другой.');
});

test('запас заклинания, которое стол больше не берёт: пока оно действует, потраченное из него законно', () => {
  const h = made('druid', 1);
  h.build.lv[0].picks['druid-cantrips'] = ['magic-stone', 'guidance'];
  const cast = done(h, { t: 'cast', spell: 'magic-stone' });
  cast.state.res = { ...cast.state.res, 'magic-stone-throw': 1 };
  assert.ok(derive(cast, R).res['magic-stone-throw']);
  const off = done(cast, { t: 'table.set', k: 'spell:magic-stone', v: 'no' });
  assert.equal(derive(off, R).res['magic-stone-throw'].left, 2, 'камни те же');
});

test('здоровый герой после смены правил остаётся здоровым, раненый ни хита не получает и не теряет', () => {
  // «Драчун» 2014 поднял Телосложение, в 2024 году черта характеристику не трогает: самый большой запас хитов другой
  const h = withFeat(made('fighter', 5, { sub: 'champion' }), { feat: 'tavern-brawler', ab: { con: 1 } });
  h.build.gen = 'manual';
  h.build.base.con = 15 - (derive(h, R).scores.con - 1 - h.build.base.con);
  const max = (/** @type {any} */ x) => derive(x, R).hp.max, on = { t: 'table.set', k: 'feat:tavern-brawler', v: YEAR }, off = { t: 'table.set', k: 'feat:tavern-brawler' };
  h.state.hp.cur = max(h);
  const g = decided(h, { k: on.k, v: on.v }).h;
  assert.ok(max(g) < max(h), `${max(g)} и ${max(h)}`);
  assert.equal(g.state.hp.cur, max(g));
  assert.equal(done(g, off).state.hp.cur, max(h), 'вернули правила — и хиты прежние');
  const hurt = structuredClone(h);
  hurt.state.hp.cur = 7;
  assert.equal(done(decided(hurt, { k: on.k, v: on.v }).h, off).state.hp.cur, 7);
});

test('подкласс взят, а стол его книгу больше не берёт: он остаётся, а его устаревший выбор спрашивают', () => {
  const h = T.of({ house: { mix: { 'spell:poison-spray': YEAR } } }).spells.get('poison-spray')?.school;
  assert.equal(h, 'necromancy', 'в 2024 году «Ядовитые брызги» — некромантия');
  const c = made('cleric', 2, { sub: 'death-domain' });
  c.house = { ...c.house, mix: { 'spell:poison-spray': YEAR } };
  c.build.lv[0].picks['reaper-cantrip'] = 'poison-spray';
  const list = [{ k: 'book:dmg/sub', v: 'no' }, { k: 'spell:poison-spray' }];
  const { h: g, asked } = decided(c, { list });
  assert.deepEqual(asked, ['1 reaper-cantrip']);
  assert.equal(g.build.lv[0].sub, 'death-domain');
  assert.equal(tableLeveler(T.of(g)).past(g, 1).start().sub, 'death-domain', 'в «Пути героя» домен тоже на месте');
});

test('черта варианта человека взята при создании: о ней спрашивают там же', () => {
  const h = newHero('fighter', { race: 'human-variant', house: { opt: { feats: true } } });
  h.build.picks['variant-human-feat'] = 'sentinel';
  assert.deepEqual(checkHero(h, R), []);
  const g = decided(h, { k: 'feat:sentinel', v: YEAR }, () => ['dex']);
  assert.deepEqual(g.asked, ['0 plus:variant-human-feat']);
  assert.equal(derive(g.h, R).scores.dex, derive(h, R).scores.dex + 1);
  assert.match(apply(h, { t: 'table.set', k: 'feat:sentinel', v: YEAR }, R).no?.n || '', /создание героя/);
});

test('замены при росте снимаются отдельно от умений «Котла Таши», хотя раньше их включали одной отметкой', () => {
  const g = done({ ...made('wizard', 1), house: { opt: { tce: true } } }, { t: 'house.set', opt: 'swaps', on: false });
  assert.equal(g.house.opt, undefined);
  assert.equal(T.now(g, 'book:tce/cf'), 'yes');
});

test('создание за своим столом: вопросы по его правилам, решение посреди создания, герой запоминает стол', () => {
  const C = creator(T.of({}), { quick });
  let d = C.answer(C.start(), 'class', 'sorcerer');
  const subs = (/** @type {any} */ x) => C.questions(x).find((q) => q.id === 'sub')?.options.map((o) => o.id) || [];
  assert.ok(subs(d).includes('aberrant-mind'));
  d = C.answer(d, 'sub', 'aberrant-mind');
  const no = C.table(d, { k: 'book:tce', v: 'no' });
  assert.ok(!subs(no).includes('aberrant-mind'));
  assert.equal(no.sub, null, 'выбранный подкласс из этой книги снят: герой ещё не начат');
  assert.deepEqual(no.house.mix, { 'book:tce': 'no' });
  assert.equal(d.sub, 'aberrant-mind', 'прежний черновик цел');
  const luck = C.table(d, { k: 'feat:lucky', v: YEAR });
  assert.equal(C.rulesOf(luck).feats.get('lucky').year, YEAR);
  assert.equal(C.rulesOf(d).feats.get('lucky').year, undefined);
  // весь путь до готового героя
  let x = C.table(C.start(), { list: [{ k: 'feat:lucky', v: YEAR }, { k: 'rule:exhaustion', v: YEAR }] });
  const all = newHero('fighter', { house: x.house, C });
  assert.deepEqual(all.house.mix, { 'feat:lucky': YEAR, 'rule:exhaustion': YEAR });
  assert.deepEqual(checkHero(all, R), []);
});

test('создание: о правилах спрашивают целым годом и только когда годов больше одного', () => {
  assert.equal(desksOf(R), undefined, 'готов один год: вопроса нет');
  const desks = desksOf({ table: { ready: ['2014', YEAR] } }), C = creator(T.of({}), { quick, desks });
  const q = C.questions(C.start())[0];
  assert.equal(q.id, 'table');
  assert.deepEqual(q.options.map((o) => o.n), ['Правила 2014 года', `Правила ${YEAR} года`]);
  assert.ok(!q.done && q.rec === null, 'ответ даёт игрок');
  const x = C.answer(C.start(), 'table', YEAR);
  assert.equal(x.edition, YEAR);
  assert.deepEqual(x.house, {});
  assert.equal(C.rulesOf(x).feats.get('lucky').year, YEAR, 'весь год разом');
  assert.equal(C.rulesOf(C.answer(x, 'table', '2014')).feats.get('lucky').year, undefined);
});
