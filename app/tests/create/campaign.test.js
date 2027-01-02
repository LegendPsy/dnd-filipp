// Мир или приключение героя (hero.camp): список миров, что каждый прячет в выборах, запись у героя,
// новый уровень и подготовка заклинаний в том же мире.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as D from '../../engine/format/dict.js';
import { creator } from '../../engine/create/create.js';
import { leveler } from '../../engine/create/levelup.js';
import { prepPlan } from '../../engine/create/prep.js';
import { campaignList } from '../../engine/create/campaign.js';
import { campaignOf, campAllows } from '../../engine/format/allow.js';
import { checkHero } from '../../engine/format/hero.js';
import { quick } from '../../rules/2014/create/quick.js';
import { rules2014 } from '../../rules/2014/index.js';
import { campaigns } from '../../rules/2014/campaigns.js';

const C = creator(rules2014(), { quick });
const R = C.rules;

/** @param {any} d @param {string} id */
const q = (d, id) => C.questions(d).find((x) => x.id === id);
/** id вариантов вопроса. @param {any} d @param {string} id */
const ids = (d, id) => (q(d, id)?.options || []).map((/** @type {any} */ o) => o.id);
/** Черновик в мире. @param {string} camp */
const inCamp = (camp) => C.answer(C.start(), 'camp', camp);

test('данные миров: книги из dict.BOOKS, расы есть в правилах, миры приключений есть, id уникальны', () => {
  const seen = new Set();
  for (const c of campaigns) {
    assert.ok(!seen.has(c.id), `«${c.id}» повторяется`);
    seen.add(c.id);
    assert.ok(c.n && c.about, `${c.id}: имя и пояснение`);
    assert.ok(['any', 'world', 'adv'].includes(c.kind), c.id);
    if (Array.isArray(c.books)) for (const b of c.books) assert.ok(b in D.BOOKS, `${c.id}: книги «${b}» нет в dict.BOOKS`);
    for (const r of c.races || []) assert.ok(R.races.has(r), `${c.id}: расы «${r}» нет в правилах`);
    if (c.world) assert.equal(R.campaigns.get(c.world)?.kind, 'world', `${c.id}: мир «${c.world}»`);
    if (c.kind === 'adv') assert.ok(c.world || c.books, `${c.id}: у приключения мир или книги`);
    // книга приключения мастера открыта только в своём приключении
    if (c.id !== 'adv-cos') assert.ok(!(Array.isArray(c.books) && c.books.includes('adv-g')), `${c.id}: книга приключения мастера`);
  }
});

test('список для экрана: «Не знаю / Общая» первой, потом миры, потом приключения; вопрос мира первым, совет — «Общая»', () => {
  const list = campaignList(R);
  assert.equal(list[0].id, 'any');
  assert.equal(list[0].n, 'Не знаю / Общая');
  const kinds = list.map((c) => c.kind);
  assert.ok(kinds.lastIndexOf('world') < kinds.indexOf('adv'));
  const first = C.questions(C.start())[0];
  assert.equal(first.id, 'camp');
  assert.equal(first.step, 'world');
  assert.equal(first.rec, 'any');
  assert.equal(C.status(C.start()).next?.id, 'camp');
});

test('«Не знаю / Общая» показывает всё, как без мира', () => {
  const all = C.start();
  const any = inCamp('any');
  for (const id of ['class', 'race', 'bg']) assert.deepEqual(ids(any, id), ids(all, id));
  assert.equal(campaignOf(R, 'any'), null);
});

test('Эберрон: кованые, перевёртыши, метки драконов и изобретатель есть; табакси, ведалкены и предыстории Побережья Мечей скрыты', () => {
  let d = inCamp('eberron');
  const races = ids(d, 'race');
  for (const r of ['warforged', 'changeling', 'kalashtar', 'shifter', 'orc', 'goblin', 'dwarf', 'human-mark-sentinel', 'custom-lineage']) assert.ok(races.includes(r), r);
  for (const r of ['tabaxi', 'vedalken', 'leonin', 'kender', 'tortle', 'aasimar']) assert.ok(!races.includes(r), r);
  assert.ok(ids(d, 'class').includes('artificer'));
  const bgs = ids(d, 'bg');
  assert.ok(bgs.includes('house-agent') && bgs.includes('sage'));
  assert.ok(!bgs.includes('city-watch') && !bgs.includes('azorius-functionary'));
  d = C.answer(d, 'race', 'elf');
  const subs = ids(d, 'race-sub');
  assert.ok(subs.includes('mark-of-shadow') && subs.includes('high'));
  assert.ok(!subs.includes('pallid'), 'разновидности других миров скрыты');
});

test('Забытые королевства: варианты Побережья Мечей открыты, Эберрон и Равника скрыты', () => {
  let d = inCamp('fr');
  const races = ids(d, 'race');
  assert.ok(races.includes('tabaxi') && races.includes('tortle') && races.includes('deep-gnome'));
  assert.ok(!races.includes('warforged') && !races.includes('vedalken') && !races.includes('human-mark-finding'));
  const bgs = ids(d, 'bg');
  assert.ok(bgs.includes('city-watch') && bgs.includes('baldurs-gate-urchin'));
  assert.ok(!bgs.includes('house-agent') && !bgs.includes('lorehold-student'));
  d = C.answer(d, 'race', 'elf');
  assert.ok(!ids(d, 'race-sub').includes('mark-of-shadow'));
});

test('Равника, Терос, Кринн: народы только своего мира', () => {
  assert.deepEqual(new Set(ids(inCamp('ravnica'), 'race')), new Set(['human', 'human-variant', 'elf', 'centaur', 'goblin', 'loxodon', 'minotaur', 'simic-hybrid', 'vedalken', 'custom-lineage',
    // издания 2022 года тех же народов; астрального эльфа нет: его книга о другом мире
    'centaur-2022', 'goblin-2022', 'minotaur-2022', 'eladrin-2022', 'sea-elf-2022', 'shadar-kai-2022']));
  assert.ok(!ids(inCamp('theros'), 'race').includes('dwarf'));
  assert.ok(ids(inCamp('theros'), 'race').includes('satyr'));
  const krynn = ids(inCamp('krynn'), 'race');
  assert.ok(krynn.includes('kender') && krynn.includes('minotaur'));
  assert.ok(!krynn.includes('halfling') && !krynn.includes('tiefling'));
  assert.ok(ids(inCamp('ravnica'), 'bg').includes('izzet-engineer'));
});

test('Спеллджаммер: народы всех миров, но предыстории чужих миров скрыты', () => {
  const d = inCamp('spelljammer');
  const races = ids(d, 'race');
  for (const r of ['warforged', 'vedalken', 'tabaxi', 'kender', 'owlin']) assert.ok(races.includes(r), r);
  const bgs = ids(d, 'bg');
  assert.ok(bgs.includes('wildspacer'));
  assert.ok(!bgs.includes('izzet-engineer'));
});

test('приключение берёт правила своего мира', () => {
  assert.deepEqual(ids(inCamp('adv-idrotf'), 'race'), ids(inCamp('fr'), 'race'));
  assert.deepEqual(ids(inCamp('adv-crcotn'), 'bg'), ids(inCamp('exandria'), 'bg'));
  const toa = campaignOf(R, 'adv-toa');
  assert.ok(Array.isArray(toa?.books) && toa.books.includes('scag'));
  assert.equal(campAllows(toa, R.races.get('warforged'), { race: 'warforged' }), false);
});

test('смена мира снимает то, чего в новом мире нет; подходящее остаётся', () => {
  let d = inCamp('eberron');
  d = C.answer(d, 'class', 'artificer');
  d = C.answer(d, 'race', 'warforged');
  d = C.answer(d, 'bg', 'house-agent');
  d = C.answer(d, 'camp', 'fr');
  assert.equal(d.race, null);
  assert.equal(d.bg, null);
  assert.equal(d.cls, 'artificer', 'изобретатель из «Котла» есть в любом мире');
  d = C.answer(d, 'race', 'tiefling');
  d = C.answer(d, 'race-sub', 'winged');
  assert.equal(d.rsub, 'winged');
  d = C.answer(d, 'camp', 'exandria');
  assert.equal(d.race, 'tiefling');
  assert.equal(d.rsub, null, 'крылатого тифлинга в Эксандрии нет');
});

test('мир запоминается у героя: запись проходит проверку, новый уровень и подготовка прячут чужое', () => {
  /** @param {string} camp @param {string} cls */
  const make = (camp, cls) => {
    let d = C.start({ camp });
    for (let i = 0; i < 80; i++) {
      const x = C.questions(d).find((y) => y.need && !y.done);
      if (!x) break;
      const ok = x.options.filter((o) => o.ok);
      /** @type {any} */
      let v;
      if (x.id === 'class') v = cls;
      else if (x.id === 'name') v = 'Проба';
      else if (x.kind === 'yesno') v = 'yes';
      else if (x.rec !== null && x.rec !== undefined) v = x.rec;
      else if (x.kind === 'plus') v = Object.fromEntries(ok.slice(0, x.n).map((o) => [o.id, 1]));
      else v = x.n > 1 ? ok.slice(0, x.n).map((o) => o.id) : ok[0]?.id;
      d = C.answer(d, x.id, v);
    }
    const { hero, problems } = C.finish(d);
    assert.deepEqual(problems, []);
    return hero;
  };
  const fr = make('fr', 'fighter');
  assert.equal(fr.camp, 'fr');
  assert.deepEqual(checkHero(fr, R), []);
  assert.deepEqual(checkHero({ ...fr, camp: 'нет-такого' }, R).length, 1);
  const eb = make('eberron', 'fighter');
  const L = leveler(R);
  /** @param {any} h */
  const subsAt3 = (h) => {
    const h3 = { ...h, build: { ...h.build, lv: [...h.build.lv, { cls: 'fighter', hp: 'avg' }] } };
    return (L.questions(h3, L.start(h3, 'fighter')).find((x) => x.kind === 'sub')?.options || []).map((o) => o.id);
  };
  assert.ok(subsAt3(fr).includes('purple-dragon-knight'), 'рыцарь Пурпурного дракона — Побережье Мечей');
  assert.ok(!subsAt3(eb).includes('purple-dragon-knight'));
  assert.ok(!subsAt3(fr).includes('echo-knight'), 'рыцарь эха — Эксандрия');
  // подготовка: жрец в Забытых королевствах не видит заклинаний Стриксхейвена
  const cl = make('eberron', 'cleric');
  const plan = prepPlan(cl, R)[0];
  const books = new Set(plan.options.map((o) => R.spells.get(o.id)?.book));
  assert.ok(!books.has('scc') && !books.has('ai'));
  const all = prepPlan({ ...cl, camp: undefined }, R)[0];
  assert.ok(all.options.length >= plan.options.length);
});

test('приключение мастера в списке под своим названием: общие книги и свои вещи, народы любые', () => {
  const c = campaignList(R).find((x) => x.id === 'adv-cos');
  assert.ok(c);
  assert.equal(c.kind, 'adv');
  assert.equal(c.n, D.BOOKS['adv-g'].n);
  const camp = campaignOf(R, 'adv-cos');
  assert.ok(Array.isArray(camp?.books) && camp.books.includes('adv-g') && camp.books.includes('phb') && camp.books.includes('vrgr'));
  const d = inCamp('adv-cos');
  assert.ok(ids(d, 'bg').includes('haunted-one'));
  assert.ok(ids(d, 'race').includes('elf'));
  assert.ok(!ids(d, 'race').includes('warforged'), 'народы книг одного мира скрыты');
});

// «Не из этого мира» (Алексей 2027-01-02): мир прячет, но не запрещает
test('чего мир не предлагает, видно отдельно; взятое с согласия мастера остаётся, пока мир не сменили', () => {
  let d = inCamp('greyhawk');
  assert.ok(!ids(d, 'race').includes('grung'));
  const out = C.outside(d, 'race').map((o) => o.id);
  assert.ok(out.includes('grung') && out.includes('shifter') && !out.includes('elf'));
  assert.ok(!out.some((id) => R.races.get(id)?.archive), 'архив не предлагается и здесь');
  assert.deepEqual(C.outside(inCamp('any'), 'race'), [], 'во «Всём» чужого нет');
  d = C.answer(d, 'race', 'grung');
  d = C.answer(d, 'class', 'fighter');
  d = C.answer(d, 'camp', 'greyhawk');
  assert.equal(d.race, 'grung', 'тот же мир ещё раз ничего не снимает');
  // раса, у которой и разновидности все чужие: вопрос не тупик
  let s = C.answer(d, 'race', 'shifter');
  assert.deepEqual(ids(s, 'race-sub'), []);
  const sub = C.outside(s, 'race-sub')[0];
  s = C.answer(s, 'race-sub', sub.id);
  assert.equal(s.rsub, sub.id);
  assert.equal(q(s, 'race-sub')?.done, true);
  assert.equal(C.answer(d, 'camp', 'theros').race, null, 'другой мир: чужое снимается');
});

test('чужая черта, предыстория и заклинание дня держатся до готового героя', () => {
  let d = inCamp('greyhawk');
  for (const [k, v] of [['class', 'cleric'], ['race', 'human-variant']]) d = C.answer(d, k, v);
  const feat = C.questions(d).find((x) => x.from?.feats);
  assert.ok(feat);
  const f = C.outside(d, feat.id).find((o) => o.ok);
  assert.ok(f);
  d = C.answer(d, feat.id, f.id);
  const bg = C.outside(d, 'bg')[0];
  d = C.answer(d, 'bg', bg.id);
  assert.equal(q(d, feat.id)?.value, f.id);
  assert.equal(d.bg, bg.id);
  for (let i = 0; i < 80; i++) {
    const x = C.questions(d).find((y) => y.need && !y.done);
    if (!x) break;
    const ok = x.options.filter((o) => o.ok);
    /** @type {any} */
    let v;
    if (x.id === 'name') v = 'Проба';
    else if (x.kind === 'sub') v = 'life-domain';
    else if (x.rec !== null && x.rec !== undefined) v = x.rec;
    else if (x.kind === 'plus') v = Object.fromEntries(ok.slice(0, x.n).map((o) => [o.id, 1]));
    else v = x.n > 1 ? ok.slice(0, x.n).map((o) => o.id) : ok[0]?.id;
    d = C.answer(d, x.id, v);
  }
  const sp = C.outside(d, 'prep:cleric')[0];
  if (sp) {
    const mine = q(d, 'prep:cleric')?.value;
    d = C.answer(d, 'prep:cleric', [sp.id, ...mine.slice(1)]);
    assert.ok(q(d, 'prep:cleric')?.value.includes(sp.id));
  }
  const { hero, problems } = C.finish(d);
  assert.deepEqual(problems, []);
  assert.deepEqual(checkHero(hero, R), []);
  if (sp) assert.ok(prepPlan(hero, R)[0].have.includes(sp.id), 'утром чужое заклинание отмечено');
});

test('новый уровень: подкласс не из этого мира берут так же', () => {
  const L = leveler(R);
  let d = inCamp('greyhawk');
  for (const [k, v] of [['class', 'fighter'], ['race', 'half-orc'], ['bg', 'soldier']]) d = C.answer(d, k, v);
  for (let i = 0; i < 60; i++) {
    const x = C.questions(d).find((y) => y.need && !y.done);
    if (!x) break;
    const ok = x.options.filter((o) => o.ok);
    d = C.answer(d, x.id, x.id === 'name' ? 'Проба' : x.rec ?? (x.n > 1 ? ok.slice(0, x.n).map((o) => o.id) : ok[0].id));
  }
  const { hero } = C.finish(d);
  const h = { ...hero, build: { ...hero.build, lv: [...hero.build.lv, { cls: 'fighter', hp: 'avg' }] } };
  const dr = L.start(h, 'fighter');
  const out = L.outside(h, dr, 'sub').map((/** @type {any} */ o) => o.id);
  assert.ok(out.includes('echo-knight') && !out.includes('champion'));
  const t = L.answer(h, dr, 'sub', 'echo-knight');
  assert.equal(t.sub, 'echo-knight');
  assert.equal(L.start(h, 'fighter', t).sub, 'echo-knight', 'закрыли окно и вернулись: выбор на месте');
});
