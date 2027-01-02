// Замены на новом уровне: всё, что книга разрешает поменять (просьба владельца 2026-12-30, «сменить метамагию на 4 уровне»).
//  1. Правило необязательное, а мастер его разрешает не сразу: окно само говорит, что можно было бы сменить.
//  2. «Одно из следующего»: метамагия ИЛИ заговор; общая замена на двоих у заклинаний рыцаря, ловкача и «Тайн магии».
//  3. Сменил дар договора — воззвания не по нему меняют тут же, сколько бы их ни было.
//  4. Уровень уже взят — замену делают на нём, не отменяя уровень; следующие уровни при этом не ломаются.
//  5. «Картомант» предлагает списки только своих классов.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { leveler } from '../../engine/create/levelup.js';
import { apply } from '../../engine/core/apply.js';
import { journal, play } from '../../engine/core/journal.js';
import { derive } from '../../engine/core/derive.js';
import { checkHero } from '../../engine/format/hero.js';
import { DUP_CHOICES } from '../../engine/format/dict.js';
import { C, grownHero, mixHero } from '../helpers/new-hero.js';

const R = C.rules;
const L = leveler(R);
/** @type {Map<string, any>} */
const full = new Map();
/** Герой подкласса на уровне n. @param {string} sub @param {number} n @param {any} [opt] правила мастера */
function at(sub, n, opt) {
  if (!full.has(`${sub}${n}`)) full.set(`${sub}${n}`, grownHero(L, R.subclasses.get(sub), n));
  const h = structuredClone(full.get(`${sub}${n}`));
  h.house = opt ? { ...h.house, opt } : undefined;
  if (!h.house) delete h.house;
  return h;
}
/** @param {any} h @param {any} dr */
const swaps = (h, dr) => L.questions(h, dr).filter((q) => q.kind === 'swap').map((q) => q.id.slice(5));
/** @param {any} h @param {any} dr @param {string} id */
const ask = (h, dr, id) => /** @type {any} */ (L.questions(h, dr).find((q) => q.id === id));
/** Ответить на всё обязательное первым, что годится. @param {any} h @param {any} dr */
function fill(h, dr) {
  for (let i = 0; i < 40; i++) {
    const q = L.questions(h, dr).find((x) => x.need && !x.done && x.kind !== 'swap');
    if (!q) return dr;
    const ok = q.options.filter((o) => o.ok);
    dr = L.answer(h, dr, q.id, q.kind === 'hp' ? 'avg' : q.kind === 'asi' ? { ab: Object.fromEntries(ok.slice(0, 2).map((o) => [o.id, 1])) } : q.n > 1 ? ok.slice(0, q.n).map((o) => o.id) : ok[0].id);
  }
  return dr;
}

test('каждый класс на уровне роста характеристик: что предлагают с разрешением мастера и что обещают без него', () => {
  const want = {
    sorcerer: ['wild-magic', ['sorcerer-cantrips', 'metamagic']], warlock: ['fiend', ['warlock-cantrips', 'pact-boon', 'arcanum-6']],
    bard: ['lore', ['bard-cantrips', 'bard-expertise-pick']], fighter: ['battle-master', ['fighter-style', 'maneuvers']],
    paladin: ['devotion', ['paladin-style']], ranger: ['hunter', ['ranger-style']], cleric: ['life-domain', ['cleric-cantrips']],
    druid: ['circle-of-the-land', ['druid-cantrips']],
  };
  for (const [cls, [name, ids]] of Object.entries(want)) {
    const sub = [...R.subclasses.values()].find((s) => s.cls === cls && s.id === name) || [...R.subclasses.values()].find((s) => s.cls === cls);
    const no = at(sub.id, 11), yes = at(sub.id, 11, { swaps: true });
    const d0 = L.start(no, cls), d1 = L.start(yes, cls);
    for (const id of ids) {
      assert.ok(!swaps(no, d0).includes(id), `${cls}: без разрешения «${id}» не меняют`);
      assert.ok(L.offer(no, d0).some((q) => q.id === `swap:${id}`), `${cls}: окно говорит про «${id}»`);
      assert.ok(swaps(yes, d1).includes(id), `${cls}: «${id}» можно сменить`);
      assert.ok(ask(yes, d1, `swap:${id}`).options.some((/** @type {any} */ o) => o.ok), `${cls}: «${id}» есть на что менять`);
    }
    assert.deepEqual(L.offer(yes, d1), []);
    // «Дополнительные умения классов» включают и замены
    assert.ok(/** @type {string[]} */ (ids).every((id) => swaps(at(sub.id, 11, { tce: true }), d1).includes(id)), cls);
  }
});

test('чародей меняет метамагию ИЛИ заговор, и уровень с заменой принимает ядро', () => {
  const h = at('wild-magic', 3, { swaps: true });
  const [out] = derive(h, R) && h.build.lv[2].picks.metamagic;
  let dr = fill(h, L.start(h, 'sorcerer'));
  const into = ask(h, dr, 'swap:metamagic').options.find((/** @type {any} */ o) => o.ok).id;
  dr = L.answer(h, dr, 'swap:metamagic', { out, in: into });
  assert.equal(ask(h, dr, 'swap:sorcerer-cantrips').instead, 'Варианты метамагии');
  assert.equal(ask(h, dr, 'swap:sorcerer-spells').instead, undefined, 'заклинание меняют отдельно: это правило самой книги');
  const up = apply(h, { t: 'level.up', entry: L.finish(h, dr).entry }, R, {});
  assert.equal(up.no, undefined, up.no?.n);
  const has = derive(up.hero, R).feats.map((/** @type {any} */ f) => f.id);
  assert.ok(has.includes(into) && !has.includes(out));
  const c = ask(h, dr, 'swap:sorcerer-cantrips');
  dr = L.answer(h, dr, c.id, { out: c.from[0].id, in: c.options.find((/** @type {any} */ o) => o.ok).id });
  assert.deepEqual(Object.keys(dr.swap), ['sorcerer-cantrips'], 'одно из двух');
});

test('общая замена: рыцарь меняет одно заклинание из двух списков, бард «Тайны магии» — на заклинание барда', () => {
  const k = at('eldritch-knight', 8);
  let dr = fill(k, L.start(k, 'fighter'));
  for (const id of ['ek-spells', 'ek-spells-any']) {
    const q = ask(k, dr, `swap:${id}`);
    dr = L.answer(k, dr, q.id, { out: q.from[0].id, in: q.options.find((/** @type {any} */ o) => o.ok).id });
  }
  assert.deepEqual(Object.keys(dr.swap), ['ek-spells-any']);

  const b = at('lore', 10);
  let db = fill(b, L.start(b, 'bard'));
  const q = ask(b, db, 'swap:magical-secrets');
  assert.ok(q.options.length && q.options.every((/** @type {any} */ o) => R.spells.get(o.id).lvl > 0 && [...R.spells.get(o.id).lists, ...(R.spells.get(o.id).listsOpt || []), 'bard'].includes('bard')));
  db = L.answer(b, db, q.id, { out: q.from[0].id, in: q.options.find((/** @type {any} */ o) => o.ok && !o.why).id });
  const up = apply(b, { t: 'level.up', entry: L.finish(b, db).entry }, R, {});
  assert.equal(up.no, undefined, up.no?.n);
  // заклинание не из списка барда на место тайны не встаёт
  const e = structuredClone(L.finish(b, db).entry);
  e.swap[0].in = [...R.spells.values()].find((s) => s.lvl === 1 && !s.lists.includes('bard') && !(s.listsOpt || []).includes('bard') && s.lists.length).id;
  assert.ok(apply(b, { t: 'level.up', entry: e }, R, {}).no);
});

/** Колдун с договором клинка и двумя воззваниями только для него. */
function blade() {
  const h = at('fiend', 11, { swaps: true });
  const inner = new Set(R.options.get(h.build.lv[2].picks['pact-boon']).choose?.map((/** @type {any} */ c) => c.id));
  for (const e of h.build.lv) for (const k of Object.keys(e.picks || {})) if (inner.has(k) || k in DUP_CHOICES) delete e.picks[k];
  h.build.lv[2].picks['pact-boon'] = 'pact-of-the-blade';
  h.build.lv[4].picks.invocations = 'thirsting-blade';
  h.build.lv[6].picks.invocations = 'improved-pact-weapon';
  assert.deepEqual(checkHero(h, R), []);
  return h;
}

test('сменил дар договора: воззвания не по нему обязательно меняют тут же', () => {
  const h = blade();
  let dr = fill(h, L.start(h, 'warlock'));
  dr = L.answer(h, dr, 'swap:pact-boon', { out: 'pact-of-the-blade', in: 'pact-of-the-chain' });
  const must = L.questions(h, dr).filter((q) => q.kind === 'swap' && q.need);
  assert.deepEqual(must.map((q) => q.id).sort(), ['swap:invocations@improved-pact-weapon', 'swap:invocations@thirsting-blade']);
  assert.ok(L.finish(h, dr).problems.length, 'без замены уровень не взять');
  for (const m of must) {
    const q = ask(h, dr, m.id);
    dr = L.answer(h, dr, q.id, { out: q.from[0].id, in: q.options.find((/** @type {any} */ o) => o.ok).id });
  }
  // новое воззвание даёт навыки, которые у героя уже есть: вместо повтора берут другие
  dr = fill(h, dr);
  const { entry, problems } = L.finish(h, dr);
  assert.deepEqual(problems, []);
  const up = apply(h, { t: 'level.up', entry }, R, {});
  assert.equal(up.no, undefined, up.no?.n);
  // запись читается обратно теми же ответами
  assert.deepEqual(L.finish(h, L.start(h, 'warlock', entry)).entry, entry);
  // дар вернули — лишних вопросов нет
  const back = L.answer(h, dr, 'swap:pact-boon', null);
  assert.deepEqual(back.swap, {});
  // без причины второе воззвание за уровень не меняют
  const bad = { ...entry, swap: entry.swap.filter((/** @type {any} */ s) => s.c !== 'pact-boon') };
  assert.ok(apply(h, { t: 'level.up', entry: bad }, R, {}).no);
});

test('уровень уже взят: метамагию меняют на нём, остальное стоит, шаг отменяется', () => {
  const h = at('wild-magic', 4, { swaps: true });
  const [out] = h.build.lv[2].picks.metamagic;
  const p = L.past(h, 4);
  let dr = p.start();
  assert.ok(p.questions(dr).every((q) => q.kind === 'swap'), 'спрашивают только о заменах');
  const q = /** @type {any} */ (p.questions(dr).find((x) => x.id === 'swap:metamagic'));
  dr = L.answer(p.hero, dr, q.id, { out, in: q.options.find((/** @type {any} */ o) => o.ok).id });
  const { entry, problems } = p.finish(dr);
  assert.deepEqual(problems, []);
  const r = play(journal(h), { t: 'level.swap', at: 4, entry }, R);
  assert.equal(r.no, undefined, r.no?.n);
  const now = r.journal.hero;
  assert.deepEqual({ ...now.build.lv[3], swap: 0 }, { ...h.build.lv[3], swap: 0 });
  assert.equal(now.state.hp.cur, h.state.hp.cur);
  assert.deepEqual(checkHero(now, R), []);
  assert.deepEqual(play(r.journal, { t: 'undo' }, R).journal.hero.build, h.build);
  // под видом замены остальное не поправить
  for (const e of [{ ...entry, hp: 6 }, { ...entry, picks: { ...entry.picks, asi: { ab: { con: 2 } } } }]) assert.ok(apply(h, { t: 'level.swap', at: 4, entry: e }, R, {}).no);
  assert.equal(apply(h, { t: 'level.swap', at: 4, entry: h.build.lv[3] }, R, {}).no?.code, 'same');
  assert.ok(apply(h, { t: 'level.swap', at: 9, entry }, R, {}).no);
});

test('замена на давнем уровне не берёт того, что выбрано позже', () => {
  const h = at('wild-magic', 17, { swaps: true });
  const p = L.past(h, 4);
  const have = h.build.lv.flatMap((/** @type {any} */ e) => e.picks?.metamagic || []);
  const q = /** @type {any} */ (p.questions(p.start()).find((x) => x.id === 'swap:metamagic'));
  for (const o of q.options) {
    assert.ok(!have.includes(o.id), o.id);
    const { entry, problems } = p.finish(L.answer(p.hero, p.start(), q.id, { out: q.from[0].id, in: o.id }));
    assert.deepEqual(problems, []);
    assert.equal(apply(h, { t: 'level.swap', at: 4, entry }, R, {}).no, undefined, o.id);
  }
});

test('«Картомант»: только списки своих классов, у мистического рыцаря — волшебника', () => {
  const lists = (/** @type {string} */ sub, /** @type {number} */ n, /** @type {string} */ cls) => {
    const h = at(sub, n, { feats: true });
    const dr = L.answer(h, L.start(h, cls), 'asi', { feat: 'cartomancer' });
    return ask(h, dr, 'cartomancer-ace').options.map((/** @type {any} */ o) => o.id);
  };
  assert.deepEqual(lists('wild-magic', 3, 'sorcerer'), ['cartomancer-sorcerer']);
  assert.deepEqual(lists('eldritch-knight', 5, 'fighter'), ['cartomancer-wizard']);
  // воину без магии черта не положена вовсе, а с заговором от расы или черты своего списка у него всё равно нет
  const h = at('wild-magic', 3, { feats: true });
  const e = { ...L.finish(h, fill(h, L.start(h, 'sorcerer'))).entry };
  e.picks = { ...e.picks, asi: { feat: 'cartomancer' }, 'cartomancer-ace': 'cartomancer-wizard', 'cartomancer-wizard-spell': 'magic-missile' };
  assert.ok(apply(h, { t: 'level.up', entry: e }, R, {}).no, 'чужой список не принимает и ядро');
});

test('замена на взятом уровне дала навык, который уже есть: взамен берут другой, и такой, какого нет и на следующих уровнях', () => {
  // колдун 4 уровня (Обман от класса), потом жрец Домена знаний: там вместо повторной Магии уже взята Атлетика
  const h = mixHero(L, [['undying', 4], ['knowledge-domain', 2]], { opt: { swaps: true } });
  h.build.lv[0].picks['warlock-skills'] = ['deception', 'arcana'];
  assert.deepEqual(checkHero(h, R), []);
  assert.equal(h.build.lv[4].picks['dup-skill'], 'athletics');
  const p = L.past(h, 3), q = 'swap:invocations';
  let dr = L.answer(p.hero, p.start(), q, { out: 'armor-of-shadows', in: 'beguiling-influence' });
  const dup = /** @type {any} */ (p.questions(dr).find((x) => x.id === 'dup-skill'));
  assert.match(dup.about, /Обман.* у вас уже есть/);
  assert.match(p.finish(dr).problems.join(), /Навык взамен повторного/);
  const o = (/** @type {string} */ id) => dup.options.find((/** @type {any} */ x) => x.id === id);
  assert.deepEqual([o('athletics').ok, o('athletics').why, o('stealth').ok], [false, 'уже владеете', true]);
  dr = L.answer(p.hero, dr, 'dup-skill', 'stealth');
  const { entry, problems } = p.finish(dr);
  assert.deepEqual(problems, []);
  const r = play(journal(h), { t: 'level.swap', at: 3, entry }, R);
  assert.equal(r.no, undefined, r.no?.n);
  assert.deepEqual(checkHero(r.journal.hero, R), []);
  const sk = derive(r.journal.hero, R).skills;
  for (const id of ['deception', 'persuasion', 'stealth', 'athletics']) assert.equal(sk[id].prof, 1, id);
  // вернул прежнее воззвание: навык взамен ушёл вместе с ним
  const back = L.past(r.journal.hero, 3), was = back.finish(L.answer(back.hero, back.start(), q, null));
  assert.deepEqual(was.problems, []);
  const r2 = play(r.journal, { t: 'level.swap', at: 3, entry: was.entry }, R);
  assert.equal(r2.no, undefined, r2.no?.n);
  assert.deepEqual(r2.journal.hero.build, h.build);
  // ответа взамен больше, чем нужно, ядро не примет
  assert.ok(apply(h, { t: 'level.swap', at: 3, entry: { ...h.build.lv[2], picks: { ...h.build.lv[2].picks, 'dup-skill': 'stealth' } } }, R, {}).no);
});

test('вариант со своим вопросом, записанный в самом выборе: «Камень преобразователя» меняют на сопротивление и называют урон', () => {
  const h = at('school-of-transmutation', 7, { swaps: true });
  h.build.lv[5].picks['transmuters-stone'] = 'stone-darkvision';
  delete h.build.lv[5].picks['stone-resistance-type'];
  const p = L.past(h, 7), q = p.questions(p.start()).find((x) => x.id === 'swap:transmuters-stone');
  if (!q) return assert.fail('камень меняют на каждом уровне');
  let dr = L.answer(p.hero, p.start(), q.id, { out: 'stone-darkvision', in: 'stone-resistance' });
  const more = /** @type {any} */ (p.questions(dr).find((x) => x.need && !x.done));
  dr = L.answer(p.hero, dr, more.id, 'cold');
  const { entry, problems } = p.finish(dr);
  assert.deepEqual(problems, []);
  const r = apply(h, { t: 'level.swap', at: 7, entry }, R, {});
  assert.equal(r.no, undefined, r.no?.n);
  assert.ok(derive(r.hero, R).defense.res.includes('cold'));
});
