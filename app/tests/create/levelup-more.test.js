// Повышение уровня: что игроку предлагают и что нет. Всё, что здесь проверено, раньше было ошибкой: колдуну не предлагали
// заклинания покровителя, следопыту — язык, с которым уровень не взять, вору — навык, которым он не владеет.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { leveler } from '../../engine/create/levelup.js';
import { apply } from '../../engine/core/apply.js';
import { journal, play } from '../../engine/core/journal.js';
import { derive } from '../../engine/core/derive.js';
import { checkHero } from '../../engine/format/hero.js';
import { asideEntry } from '../../engine/core/level-fit.js';
import { gainCells } from '../../engine/ui/level-words.js';
import { C, newHero as make, grownHero, mixHero } from '../helpers/new-hero.js';

const R = C.rules;
const L = leveler(R);

/** Черновик со всеми обязательными ответами. want — чего хотим от вопроса, остальное первое, что годится. @param {any} hero @param {string} cls @param {Record<string, any>} [want] @param {any} [start] */
function fill(hero, cls, want = {}, start = L.start(hero, cls)) {
  let dr = start;
  for (let i = 0; i < 40; i++) {
    const q = L.questions(hero, dr).find((x) => x.need && !x.done);
    if (!q) return dr;
    const ok = q.options.filter((o) => o.ok);
    /** @type {any} */
    let v;
    if (want[q.id] !== undefined) v = want[q.id];
    else if (q.kind === 'hp') v = 'avg';
    else if (q.kind === 'asi') {
      const two = ok.find((o) => /** @type {number} */ (o.v) + 2 <= (q.cap?.[o.id] || 20));
      v = { ab: two ? { [two.id]: 2 } : Object.fromEntries(ok.slice(0, 2).map((o) => [o.id, 1])) };
    } else if (q.kind === 'plus') v = Object.fromEntries(ok.slice(0, q.n).map((o) => [o.id, 1]));
    else v = q.n > 1 ? ok.slice(0, q.n).map((o) => o.id) : ok[0]?.id;
    dr = L.answer(hero, dr, q.id, v);
  }
  throw new Error('вопросы не кончились');
}
/** Взять уровень через ядро. @param {any} hero @param {any} dr */
function take(hero, dr) {
  const { entry, problems } = L.finish(hero, dr);
  assert.deepEqual(problems, [], 'запись уровня без ошибок');
  const r = apply(hero, { t: 'level.up', entry }, R, {});
  assert.equal(r.no, undefined, r.no?.n);
  return r.hero;
}
/** Дорастить до уровня n. @param {any} hero @param {string} cls @param {number} n @param {Record<string, any>} [want] */
function to(hero, cls, n, want) {
  while (hero.build.lv.length < n) hero = take(hero, fill(hero, cls, want));
  return hero;
}
/** @param {any} hero @param {any} dr @param {string} id */
const ask = (hero, dr, id) => /** @type {any} */ (L.questions(hero, dr).find((q) => q.id === id));

test('список класса с добавкой: колдуну предлагают заклинания покровителя, Божественной душе — список жреца', () => {
  const w = make('warlock', { sub: 'fiend' });
  const q = ask(w, L.start(w, 'warlock'), 'warlock-spells');
  for (const id of ['burning-hands', 'command']) assert.ok(q.options.some((/** @type {any} */ o) => o.id === id && o.ok), `${id} от Исчадия`);
  // взять можно по-настоящему: запись принимает ядро
  const dr = fill(w, 'warlock', { 'warlock-spells': 'burning-hands' });
  assert.ok(derive(take(w, dr), R).spells.some((/** @type {any} */ s) => s.id === 'burning-hands'));
  // заклинания 2 круга от покровителя — только когда есть ячейка 2 круга
  assert.ok(!q.options.some((/** @type {any} */ o) => o.id === 'scorching-ray'));

  const s = make('sorcerer', { sub: 'divine-soul' });
  const qs = ask(s, L.start(s, 'sorcerer'), 'sorcerer-spells');
  for (const id of ['healing-word', 'bless', 'guiding-bolt']) assert.ok(qs.options.some((/** @type {any} */ o) => o.id === id && o.ok), `${id} из списка жреца`);
  // «Лечение ран» уже дала склонность к добру: в списке оно есть, но второй раз его не берут
  assert.deepEqual(qs.options.filter((/** @type {any} */ o) => o.id === 'cure-wounds').map((/** @type {any} */ o) => [o.ok, o.why]), [[false, 'у вас уже есть']]);
});

test('чем герой уже владеет, стоит со словами почему и не нажимается: языки, навыки, компетентность без владения', () => {
  // следопыт 14 уровня: язык избранного врага — только новый
  let r = make('ranger');
  r = to(r, 'ranger', 13);
  let dr = L.start(r, 'ranger');
  const lang = ask(r, dr, 'favored-enemy-lang');
  const knows = derive(r, R).langs;
  for (const o of lang.options) assert.equal(o.ok, !knows.includes(o.id), `${o.n}: ${o.why || 'можно'}`);
  assert.ok(lang.options.filter((/** @type {any} */ o) => !o.ok).every((/** @type {any} */ o) => /уже/.test(o.why)));
  take(r, fill(r, 'ranger'));

  // плут 6 уровня: компетентность — в том, чем владеет
  const rogue = to(make('rogue'), 'rogue', 5);
  dr = L.start(rogue, 'rogue');
  const exp = ask(rogue, dr, 'rogue-expertise-pick');
  const sh = derive(rogue, R);
  const own = Object.entries(sh.skills).filter(([, v]) => v.prof === 1).map(([k]) => k);
  assert.ok(exp.options.some((/** @type {any} */ o) => o.why === 'сначала нужно владение' && !o.ok));
  assert.ok(exp.options.filter((/** @type {any} */ o) => o.ok).length <= own.length + 1, 'не больше навыков, чем владеет, и воровские инструменты');
});

test('вопрос, где вариант один, отвечает на себя сам: «Мощное колдовство» жреца, пока мастер не разрешил замену', () => {
  const c = to(make('cleric', { sub: 'light-domain' }), 'cleric', 7);
  const dr = L.start(c, 'cleric');
  const q = ask(c, dr, 'light-potent-pick');
  assert.equal(q.auto, true);
  assert.equal(q.done, true);
  assert.equal(dr.picks['light-potent-pick'], 'light-potent-spellcasting');
  // мастер разрешил «Котёл Таши» — вопрос настоящий
  const t = apply(c, { t: 'house.set', opt: 'tce', on: true }, R, {}).hero;
  const q2 = ask(t, L.start(t, 'cleric'), 'light-potent-pick');
  assert.equal(q2.auto, undefined);
  assert.equal(q2.done, false);
  assert.equal(q2.options.length, 2);
});

test('кость хитов на листе: бросок один на уровень, отмена шага и отмена уровня его не обнуляют', () => {
  const hero = make('fighter');
  let j = journal(hero);
  const src = () => 7; // к10 → 8
  const a = play(j, { t: 'level.roll', cls: 'fighter' }, R, { src });
  assert.equal(a.no, undefined);
  j = a.journal;
  assert.equal(L.rolled(j.hero, 'fighter'), 8);
  assert.equal(L.start(j.hero, 'fighter').hp, 8, 'закрыли окно и открыли снова — выпавшее ждёт');
  const again = play(j, { t: 'level.roll', cls: 'fighter' }, R, { src: () => 9 });
  assert.equal(again.no?.code, 'rolled');
  assert.match(again.no?.n || '', /выпало 8/);
  // «Отменить» на листе: шаг откатился, а выпавшее осталось — кубик не перебросить
  const u = play(j, { t: 'undo' }, R).journal;
  assert.equal(u.hero.prefs?.grow, undefined);
  assert.equal(L.rolled(u.hero, 'fighter'), 8);
  assert.equal(play(u, { t: 'level.roll', cls: 'fighter' }, R, { src: () => 9 }).no?.code, 'rolled');
  // взяли уровень и отменили его: выбрать можно заново, а кость та же
  const up = take(j.hero, fill(j.hero, 'fighter'));
  assert.equal(up.build.lv[1].hp, 8);
  assert.equal(up.prefs?.grow, undefined, 'взятый уровень кость забирает');
  const down = apply(up, { t: 'level.down' }, R, {}).hero;
  assert.equal(L.rolled(down, 'fighter'), 8);
  assert.deepEqual(checkHero(down, R), []);
  // мастер велел брать среднее — кость не бросают
  const avg = apply(hero, { t: 'house.set', rule: 'hp_avg', on: true }, R, {}).hero;
  assert.equal(apply(avg, { t: 'level.roll', cls: 'fighter' }, R, { src }).no?.code, 'hp-avg');
});

test('хиты «бросили за столом»: число от 1 до кости; выпавшее в приложении не теряется', () => {
  const hero = make('fighter');
  let dr = L.answer(hero, L.start(hero, 'fighter'), 'hp', 6);
  assert.equal(dr.hp, 6);
  assert.equal(dr.own, true);
  assert.equal(L.answer(hero, dr, 'hp', 11).hp, 6, 'на к10 одиннадцать не выпадает');
  assert.equal(L.answer(hero, dr, 'hp', 0).hp, 6);
  dr = L.answer(hero, dr, 'hp', 'avg');
  assert.equal(dr.hp, 'avg');
  assert.equal(dr.own, undefined);
});

test('отменённый уровень возвращает свои выборы в черновик: подкласс, умения, заклинания', () => {
  const w = make('wizard');
  const dr = fill(w, 'wizard', { sub: 'school-of-divination', hp: 'avg' });
  const up = take(w, dr);
  const entry = up.build.lv[1];
  const down = apply(up, { t: 'level.down' }, R, {}).hero;
  const back = L.start(down, 'wizard', entry);
  assert.equal(back.sub, 'school-of-divination');
  assert.equal(back.hp, 'avg');
  assert.deepEqual(back.picks['wizard-spellbook'], entry.picks['wizard-spellbook']);
  assert.deepEqual(L.finish(down, back).problems, []);
  // запись другого класса или другого уровня не подходит — черновик пустой
  assert.equal(L.start(down, 'fighter', entry).sub, null);
});

test('сменили ответ — зависевшее от него уходит, а годное остаётся', () => {
  let f = make('fighter', { house: { opt: { feats: true } } });
  f = to(f, 'fighter', 3, { sub: 'battle-master' });
  let dr = L.answer(f, L.start(f, 'fighter'), 'asi', { feat: 'magic-initiate' });
  dr = L.answer(f, dr, 'magic-initiate-class', 'magic-initiate-wizard');
  assert.ok(ask(f, dr, 'magic-initiate-wizard-cantrips'), 'черта спросила заговоры');
  const two = ask(f, dr, 'magic-initiate-wizard-cantrips').options.slice(0, 2).map((/** @type {any} */ o) => o.id);
  dr = L.answer(f, dr, 'magic-initiate-wizard-cantrips', two);
  dr = L.answer(f, dr, 'magic-initiate-class', 'magic-initiate-druid');
  assert.equal(dr.picks['magic-initiate-wizard-cantrips'], undefined, 'заговоры волшебника ушли вместе с классом');
  dr = L.answer(f, dr, 'asi', { ab: { str: 2 } });
  assert.equal(dr.picks['magic-initiate-class'], undefined, 'черты больше нет — и её вопросов тоже');
});

test('«что нового»: запасы, кости хитов, вторая атака, рост заговоров, круг заклинаний и умения расы', () => {
  // чародей 4 → 5: бонус мастерства, третий круг, заговоры растут
  let s = to(make('sorcerer', { sub: 'wild-magic' }), 'sorcerer', 4);
  let g = /** @type {any} */ (L.diff(s, L.start(s, 'sorcerer')));
  assert.deepEqual(g.pb, { from: 2, to: 3 });
  assert.deepEqual(g.slots.map((/** @type {any} */ x) => [x.lvl, x.from, x.to]), [[3, 0, 2]]);
  assert.ok(g.res.some((/** @type {any} */ r) => /sorcery/.test(r.id) && r.from === 4 && r.to === 5), 'единицы чародейства');
  assert.deepEqual(g.hd, [{ d: 6, from: 4, to: 5 }]);
  assert.deepEqual(g.cast[0].dc.to - g.cast[0].dc.from, 1);
  // воин 5: две атаки
  let f = to(make('fighter'), 'fighter', 4);
  g = L.diff(f, L.start(f, 'fighter'));
  assert.deepEqual(g.per, { from: 1, to: 2 });
  assert.ok(g.feats.some((/** @type {any} */ x) => x.n === 'Дополнительная атака'));
  // колдун 1 → 2: ячеек договора две
  const w = make('warlock', { sub: 'fiend' });
  g = L.diff(w, L.start(w, 'warlock'));
  assert.deepEqual(g.pact, { n: { from: 1, to: 2 }, lvl: { from: 1, to: 1 } });
  // тифлинг 2 → 3: «Адское возмездие» от крови, а не от класса
  let t = to(make('fighter', { race: 'tiefling' }), 'fighter', 2);
  g = L.diff(t, L.start(t, 'fighter'));
  assert.ok(g.given.some((/** @type {any} */ x) => x.id === 'hellish-rebuke'), 'заклинание расы');
});

test('следствие одного ответа: «Харизма +2» поднимает сложность и атаку заклинаний, «Телосложение +2» — хиты задним числом', () => {
  const s = to(make('sorcerer', { sub: 'wild-magic' }), 'sorcerer', 3);
  const dr = L.start(s, 'sorcerer');
  const cha = /** @type {any} */ (L.effect(s, dr, 'asi', { ab: { cha: 2 } }));
  assert.deepEqual(cha.scores.map((/** @type {any} */ x) => [x.id, x.to - x.from]), [['cha', 2]]);
  assert.equal(cha.cast[0].dc.to - cha.cast[0].dc.from, 1);
  const con = /** @type {any} */ (L.effect(s, dr, 'asi', { ab: { con: 2 } }));
  assert.equal(con.hp.to - con.hp.from, 4, 'по 1 за каждый из четырёх уровней');
});

test('слова об ошибке без путей записи и латиницы', () => {
  const s = make('sorcerer');
  const dr = L.start(s, 'sorcerer');
  for (const p of L.finish(s, dr).problems) assert.ok(!/build\.|picks|[a-z]{3,}/.test(p), p);
});

test('черта с прибавкой, а характеристика уже 20: черту берут, прибавка пропадает (раньше уровень было не взять)', () => {
  let h = make('fighter', { house: { opt: { feats: true } } });
  for (let i = 0; i < 2; i++) h = take(h, fill(h, 'fighter'));
  h = structuredClone(h);
  h.build.base.cha = 20;
  const was = derive(h, R).scores.cha;
  assert.equal(was, 20);
  let dr = L.answer(h, L.answer(h, L.start(h, 'fighter'), 'hp', 'avg'), 'asi', { feat: 'actor' });
  const plus = L.questions(h, dr).find((q) => q.kind === 'plus');
  assert.equal(plus?.done, true, 'выбирать не из чего: ответ поставлен сам');
  assert.match(plus?.options[0].why || '', /уже 20/);
  h = take(h, dr);
  assert.equal(derive(h, R).scores.cha, 20, 'выше 20 не стало');
  assert.ok(derive(h, R).feats.some((/** @type {any} */ f) => f.id === 'actor'), 'черта взята');

  // «Устойчивый»: характеристику 20 выбирают ради владения спасброском, выбор обязан быть открыт
  let g = make('wizard', { house: { opt: { feats: true } } });
  for (let i = 0; i < 2; i++) g = take(g, fill(g, 'wizard'));
  g = structuredClone(g);
  g.build.base.con = 20;
  dr = fill(g, 'wizard', { asi: { feat: 'resilient' }, 'plus:asi': { con: 1 } });
  assert.equal(L.questions(g, dr).find((q) => q.kind === 'plus')?.options.find((o) => o.id === 'con')?.ok, true);
  g = take(g, dr);
  assert.equal(derive(g, R).scores.con, 20);
  assert.equal(derive(g, R).saves.con.v, 5 + derive(g, R).pb, 'спасбросок Телосложения с бонусом мастерства');
});

test('увеличение характеристик по-прежнему не поднимает выше 20', () => {
  let h = make('fighter');
  for (let i = 0; i < 2; i++) h = take(h, fill(h, 'fighter'));
  h = structuredClone(h);
  h.build.base.cha = 19;
  const dr = L.answer(h, L.answer(h, L.start(h, 'fighter'), 'hp', 'avg'), 'asi', { ab: { cha: 2 } });
  assert.equal(L.questions(h, dr).find((q) => q.kind === 'asi')?.done, false);
  assert.ok(L.finish(h, dr).problems.length);
});

test('шаг черты: «сделан» всегда да или нет, а выбор внутри черты помнит, от какой он черты', () => {
  let h = make('fighter', { house: { opt: { feats: true } } });
  for (let i = 0; i < 2; i++) h = take(h, fill(h, 'fighter'));
  let dr = L.answer(h, L.start(h, 'fighter'), 'asi', { feat: 'resilient' });
  for (const q of L.questions(h, dr)) assert.equal(typeof q.done, 'boolean', q.id);
  assert.equal(L.questions(h, dr).find((q) => q.kind === 'plus')?.done, false, 'прибавка ещё не выбрана');
  assert.ok(L.finish(h, L.answer(h, dr, 'hp', 'avg')).problems.length, 'без прибавки уровень не взять');
  dr = L.answer(h, dr, 'asi', { feat: 'magic-initiate' });
  const cls = L.questions(h, dr).find((q) => q.id === 'magic-initiate-class');
  assert.equal(cls?.src?.n, 'Посвящённый в магию');
  dr = L.answer(h, dr, 'magic-initiate-class', cls?.options[0].id);
  const inner = L.questions(h, dr).filter((q) => q.kind === 'pick' && q.id !== 'magic-initiate-class');
  assert.ok(inner.length >= 2);
  for (const q of inner) assert.equal(q.src?.n, 'Посвящённый в магию', `${q.id}: от какой черты`);
});

test('Божественная душа: заклинание склонности меняют обычной заменой — одна на уровень, круг любой доступный', () => {
  let s = to(make('sorcerer', { sub: 'divine-soul' }), 'sorcerer', 4);
  let dr = L.start(s, 'sorcerer');
  const swaps = L.questions(s, dr).filter((q) => q.kind === 'swap');
  const aff = /** @type {any} */ (swaps.find((q) => /вместо обычной замены/.test(q.title)));
  const plain = /** @type {any} */ (swaps.find((q) => q.id === 'swap:sorcerer-spells'));
  assert.ok(aff && plain);
  dr = L.answer(s, dr, plain.id, { out: plain.from[0].id });
  dr = L.answer(s, dr, aff.id, { out: aff.from[0].id });
  assert.equal(ask(s, dr, plain.id).value, null, 'выбрали склонность — обычная замена снята');
  const opts = ask(s, dr, aff.id).options.filter((/** @type {any} */ o) => o.ok);
  assert.ok(opts.every((/** @type {any} */ o) => R.spells.get(o.id).lists.includes('cleric') || R.spells.get(o.id).listsOpt?.includes('cleric')));
  assert.ok(opts.some((/** @type {any} */ o) => o.lvl === 2 || R.spells.get(o.id).lvl === 2), 'не только тот же круг');
  dr = L.answer(s, dr, aff.id, { out: aff.from[0].id, in: 'spiritual-weapon' });
  s = take(s, fill(s, 'sorcerer', {}, dr));
  assert.ok(derive(s, R).spells.some((/** @type {any} */ x) => x.id === 'spiritual-weapon'));
});

test('отменил несколько уровней подряд: у каждого свои выборы и своя кость хитов (ПГ-7)', () => {
  const s = /** @type {any} */ (R.subclasses.get('school-of-evocation'));
  let h = grownHero(L, s, 7);
  h.build.lv[5].hp = 2; h.build.lv[6].hp = 5; // два броска подряд
  const was = h.build.lv.slice(3);
  for (let i = 0; i < 4; i++) h = apply(h, { t: 'level.down' }, R, {}).hero;
  assert.equal(h.build.lv.length, 3);
  assert.deepEqual(checkHero(h, R), []);
  for (const e of was) {
    const lvl = h.build.lv.length + 1;
    const dr = L.start(h, 'wizard', asideEntry(h, lvl));
    if (typeof e.hp === 'number') {
      assert.equal(dr.roll, e.hp, 'выпавшее помнит сам герой: кость не перебросить');
      assert.equal(dr.own, undefined);
      assert.equal(apply(h, { t: 'level.roll', cls: 'wizard' }, R, {}).no?.code, 'rolled');
    }
    const { entry, problems } = L.finish(h, dr);
    assert.deepEqual(problems, [], `${lvl} уровень: всё уже выбрано`);
    assert.deepEqual(entry, e);
    h = apply(h, { t: 'level.up', entry }, R, {}).hero;
  }
  assert.equal(asideEntry(h, 8), null);
  assert.equal(h.prefs?.back, undefined);
});

test('хиты уровня по частям: Телосложение выросло — прошлые уровни отдельно, а не «от умений» (ПГ-10)', () => {
  const s = /** @type {any} */ (R.subclasses.get('champion'));
  const h = grownHero(L, s, 7);
  const con = derive(h, R).mod.con;
  h.build.base.con += h.build.base.con % 2; // чётное: +2 точно поднимет модификатор
  let dr = L.start(h, 'fighter');
  dr = L.answer(h, dr, 'hp', 'avg');
  const asi = /** @type {any} */ (L.questions(h, dr).find((q) => q.kind === 'asi'));
  const c0 = derive(h, R).mod.con;
  const up = L.answer(h, dr, asi.id, { ab: { con: 2 } });
  assert.ok(c0 >= con);
  assert.deepEqual(L.hpParts(h, up), { got: 6, con: c0 + 1, past: 7, more: 0 });
  assert.deepEqual(L.hpParts(h, L.answer(h, dr, asi.id, { ab: { str: 2 } })), { got: 6, con: c0, past: 0, more: 0 });
  // Крепкий: +2 за каждый уровень, это уже от черты
  const f = apply(h, { t: 'house.set', opt: 'feats', on: true }, R, {}).hero;
  assert.deepEqual(L.hpParts(f, L.answer(f, dr, asi.id, { feat: 'tough' })), { got: 6, con: c0, past: 0, more: 16 });
  // части всегда складываются в то, что покажет лист
  const g = /** @type {any} */ (L.diff(h, up)), p = /** @type {any} */ (L.hpParts(h, up));
  assert.equal(p.got + p.con + p.past + p.more, g.hp.to - g.hp.from);
});

test('«Станет больше» только растёт: жрец 20 уровня не теряет «Божественное вмешательство» (ПГ-11)', () => {
  const s = /** @type {any} */ (R.subclasses.get('life-domain'));
  const h = grownHero(L, s, 19);
  const g = /** @type {any} */ (L.diff(h, L.start(h, 'cleric')));
  assert.ok(g.feats.some((/** @type {any} */ f) => f.id === 'divine-intervention-improvement'), 'улучшение названо умением');
  assert.deepEqual(gainCells(R, g).filter((c) => !c.up), []);
});

test('«Картомант» смотрит на ячейки героя, а не класса, который растёт (ПГ-13)', () => {
  /** @param {string} first @param {string} second @param {number} n */
  const two = (first, second, n) => {
    let h = make(first);
    h.house = { ...h.house, opt: { ...h.house?.opt, feats: true, multi: true } };
    Object.assign(h.build.base, { str: 15, dex: 15, con: 14, int: 14, wis: 14, cha: 15 });
    for (let i = 0; i < n; i++) h = take(h, fill(h, second));
    return h;
  };
  /** Заклинания карты по списку класса cls. @param {any} h @param {string} grow @param {string} cls */
  const card = (h, grow, cls) => {
    let dr = L.answer(h, L.start(h, grow), 'hp', 'avg');
    const asi = /** @type {any} */ (L.questions(h, dr).find((q) => q.kind === 'asi'));
    dr = L.answer(h, dr, asi.id, { feat: 'cartomancer' });
    const list = /** @type {any} */ (L.questions(h, dr).find((q) => q.id === 'cartomancer-ace'));
    assert.ok(list.options.find((/** @type {any} */ o) => o.id === `cartomancer-${cls}`)?.ok, `список есть: ${cls}`);
    dr = L.answer(h, dr, 'cartomancer-ace', `cartomancer-${cls}`);
    const q = /** @type {any} */ (L.questions(h, dr).find((x) => x.id === `cartomancer-${cls}-spell`));
    dr = L.answer(h, dr, q.id, q.options[0].id);
    const { entry, problems } = L.finish(h, dr);
    assert.deepEqual(problems, []);
    const up = apply(h, { t: 'level.up', entry }, R, {});
    assert.equal(up.no, undefined);
    assert.deepEqual(checkHero(up.hero, R).filter((e) => !e.startsWith('build.base:')), []);
    return [...new Set(q.options.map((/** @type {any} */ o) => o.lvl))];
  };
  assert.deepEqual(card(two('bard', 'rogue', 3), 'rogue', 'bard'), [1]);
  // ячейки договора тоже ячейки
  assert.deepEqual(card(two('warlock', 'fighter', 3), 'fighter', 'warlock'), [1]);
});

test('заклинание, которое у класса уже есть насовсем, второй раз не берут: новым уровнем, заменой, первым уровнем второго класса', () => {
  /** @param {any} h @param {any} d @param {string} q @param {string} id */
  const at = (h, d, q, id) => { const o = L.questions(h, d).find((x) => x.id === q)?.options.find((x) => x.id === id); return o && [o.ok, o.why]; };
  const no = [false, 'у вас уже есть'], may = [true, 'у вас уже есть'];
  const knows = (/** @type {any} */ h, /** @type {string} */ cls) => derive(h, R).spells.filter((/** @type {any} */ x) => x.cls === cls && x.how === 'known' && x.lvl === 1).map((/** @type {any} */ x) => x.id);
  // «Свет» даёт Домен Света: при создании он закрыт (honest.test.js), дальше так же
  const light = grownHero(L, { id: 'light-domain', cls: 'cleric' }, 3);
  light.house = { ...light.house, opt: { ...light.house?.opt, swaps: true } };
  const d4 = L.start(light, 'cleric');
  assert.deepEqual(at(light, d4, 'cleric-cantrips', 'light'), no);
  assert.deepEqual(at(light, d4, 'swap:cleric-cantrips', 'light'), no);
  const fighter = mixHero(L, [['champion', 1]]);
  assert.deepEqual(at(fighter, L.answer(fighter, L.start(fighter, 'cleric'), 'sub', 'light-domain'), 'cleric-cantrips', 'light'), no);
  // «Тайны магии»: своё заклинание барда второй раз ничего не даст
  const bard = grownHero(L, { id: 'valor', cls: 'bard' }, 9), had = knows(bard, 'bard');
  assert.ok(had.length);
  for (const id of had) assert.deepEqual(at(bard, L.start(bard, 'bard'), 'magical-secrets', id), no, id);
  // знает другой класс: взять можно, у каждого класса заклинание своё
  const lock = mixHero(L, [['fiend', 3]]), own = knows(lock, 'warlock');
  const sorc = L.answer(lock, L.start(lock, 'sorcerer'), 'sub', 'wild-magic'), both = own.filter((/** @type {string} */ id) => at(lock, sorc, 'sorcerer-spells', id));
  assert.ok(both.length, own.join());
  for (const id of both) assert.deepEqual(at(lock, sorc, 'sorcerer-spells', id), may, id);
  // раз до отдыха — не «уже есть»: в книгу волшебник такое вписывает
  const wiz = grownHero(L, { id: 'school-of-transmutation', cls: 'wizard' }, 10);
  assert.deepEqual(at(wiz, L.start(wiz, 'wizard'), 'wizard-spellbook', 'polymorph')?.[0], true);
});
