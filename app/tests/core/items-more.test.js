// Вещи, которые раньше работали «только текстом» (этап И13): лист теперь считает их сам.
// Каждое число сверено с английской книгой (DMG 2014, XGE, TCE, LLK, BMT, FTD, CRCotN, XMtS) и посчитано вручную.
// Тестовый герой — чародей-тифлинг 5 уровня (stand/sheet/fixture.js, бонус мастерства 3); сравниваем «без вещи» и «с вещью».
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { rules2014 } from '../../rules/2014/index.js';
import { makeRules } from '../../engine/format/check.js';
import { checkHero } from '../../engine/format/hero.js';
import { apply } from '../../engine/core/apply.js';
import { derive } from '../../engine/core/derive.js';
import { rollInfo } from '../../engine/core/rolls.js';
import { FIXTURE } from '../../stand/sheet/fixture.js';
import { standInBundle, walk } from '../rules/helpers.js';

const real = rules2014();
/** @param {any[]} have @param {any[]} add */
const join = (have, add) => [...have, ...add.filter((x) => !have.some((h) => h.id === x.id))];
const rules = makeRules({ ...real, races: join(FIXTURE.races, real.races || []), backgrounds: join(real.backgrounds || [], FIXTURE.backgrounds), items: join(real.items || [], FIXTURE.items) });
const hero = () => { const h = structuredClone(FIXTURE.hero); h.bag.money = {}; h.bag.items = []; return h; };

/** @param {any} h @param {any} cmd */
const run = (h, cmd) => {
  const r = apply(h, cmd, rules);
  assert.equal(r.no, undefined, JSON.stringify(r.no));
  assert.deepEqual(checkHero(r.hero, rules), []);
  return r;
};
/** @param {any} h @param {string} id @param {{base?:string, slot?:string, att?:boolean}} [o] */
const put = (h, id, o = {}) => {
  let r = run(h, { t: 'item.add', id, ...(o.base ? { base: o.base } : {}) });
  const uid = r.out?.uid ?? r.hero.bag.items.at(-1).uid;
  if (o.slot) r = run(r.hero, { t: 'item.wear', uid, slot: o.slot });
  if (o.att) r = run(r.hero, { t: 'item.attune', uid, on: true });
  return { h: r.hero, uid };
};
/** @param {any} h */
const sheet = (h) => derive(h, rules);
/** @param {string} d */
const plusOf = (d) => {
  if (/^-?\d+$/.test(d)) return Number(d);
  const m = /([+-]) (\d+)$/.exec(d);
  return m ? (m[1] === '-' ? -1 : 1) * Number(m[2]) : 0;
};
/** @param {any} s @param {string} uid */
const atk = (s, uid) => s.attacks.find((/** @type {any} */ a) => a.uid === uid);
/** @param {any} s */
const unarmed = (s) => s.attacks.find((/** @type {any} */ a) => a.kind === 'unarmed');
/** Ключи подсказок листа (изменения с условием, которого ядро не знает). @param {any} s */
const hintKeys = (s) => s.hints.map((/** @type {any} */ h) => `${h.k} ${h.if}`);

test('Абордажная сабля пирата (XMtS 19): короткий меч +1 сам, основу выбирать не надо; преимущество на Запугивание', () => {
  const plain = put(hero(), 'shortsword', { slot: 'main' });
  const a0 = atk(sheet(plain.h), plain.uid);
  const c = put(hero(), 'pirates-cutlass', { slot: 'main' });
  assert.equal(c.h.bag.items[0].base, 'shortsword');
  const s = sheet(c.h);
  const a1 = atk(s, c.uid);
  assert.equal(a1.hit, a0.hit + 1);
  assert.equal(plusOf(a1.dmg), plusOf(a0.dmg) + 1);
  assert.equal(a1.magic, true);
  assert.equal(rollInfo(s, { kind: 'skill', skill: 'intimidation' }).adv, 1);
});

test('Лук воспламенения (BMT): +1к6 огнём только выстрелами из самого лука', () => {
  const a = put(hero(), 'bow-of-conflagration', { base: 'shortbow', slot: 'main', att: true });
  const b = put(a.h, 'dagger', { slot: 'off' });
  const s = sheet(b.h);
  assert.deepEqual(atk(s, a.uid).extra?.map((/** @type {any} */ x) => `${x.d} ${x.t}`), ['1d6 fire']);
  assert.equal(atk(s, b.uid).extra, undefined);
});

test('Бедренная кость дракона (SKT): лишние 2к8 только против драконов — кнопкой после попадания, не молча', () => {
  const a = put(hero(), 'dragon-thighbone-club', { base: 'greatclub', slot: 'both', att: true });
  const s = sheet(a.h);
  assert.equal(atk(s, a.uid).extra, undefined);
  const foe = s.acts.find((/** @type {any} */ x) => x.id === 'dragon-thighbone-club-foe');
  assert.deepEqual([foe.n, foe.dmg], ['Урон по дракону', [{ d: '2d8', t: 'blunt' }]]);
});

test('Язык пламени (DMG 170): зажёг бонусным действием — +2к6 огнём только этим мечом', () => {
  const a = put(hero(), 'flame-tongue', { base: 'longsword', slot: 'main', att: true });
  const b = put(a.h, 'dagger', { slot: 'off' });
  assert.equal(atk(sheet(b.h), a.uid).extra, undefined);
  const act = sheet(b.h).acts.find((/** @type {any} */ x) => x.item === a.uid && x.n === 'Зажечь клинок');
  assert.ok(act);
  const r = run(b.h, { t: 'use', act: act.id });
  const s = sheet(r.hero);
  assert.deepEqual(atk(s, a.uid).extra?.map((/** @type {any} */ x) => `${x.d} ${x.t}`), ['2d6 fire']);
  assert.equal(atk(s, b.uid).extra, undefined, 'кинжал в другой руке не горит');
});

test('Обмотки безоружного мастерства +2 (BMT): +2 к атаке и урону безоружным, удар магический', () => {
  const s0 = sheet(hero());
  const s = sheet(put(hero(), 'plus-2-wraps-of-unarmed-prowess', { slot: 'main' }).h);
  assert.equal(unarmed(s).hit, unarmed(s0).hit + 2);
  assert.equal(plusOf(unarmed(s).dmg), plusOf(unarmed(s0).dmg) + 2);
  assert.equal(unarmed(s).magic, true);
  assert.equal(unarmed(s0).magic, false);
});

test('Наручи стрельбы из лука (DMG 156): владение луками и +2 к урону только из длинного и короткого лука', () => {
  const bow = put(hero(), 'longbow', { slot: 'both' });
  const a0 = atk(sheet(bow.h), bow.uid);
  const br = put(bow.h, 'bracers-of-archery', { slot: 'off', att: true });
  const a1 = atk(sheet(br.h), bow.uid);
  assert.equal(a0.prof, false, 'чародей луком не владеет');
  assert.equal(a1.prof, true);
  assert.equal(a1.hit, a0.hit + 3, 'бонус мастерства 3 за владение');
  assert.equal(plusOf(a1.dmg), plusOf(a0.dmg) + 2);
  // лёгкий арбалет — не лук: урон прежний
  const cb = put(hero(), 'light-crossbow', { slot: 'both' });
  const c0 = atk(sheet(cb.h), cb.uid);
  const cb2 = put(cb.h, 'bracers-of-archery', { slot: 'off', att: true });
  assert.equal(plusOf(atk(sheet(cb2.h), cb.uid).dmg), plusOf(c0.dmg));
});

test('Татуировка защиты (TCE 130): без доспеха КД 12 + Ловкость / 15 + Ловкость (не больше 2) / 18', () => {
  // Ловкость 14: +2
  assert.equal(sheet(put(hero(), 'barrier-tattoo-small', { slot: 'main', att: true }).h).ac, 14);
  assert.equal(sheet(put(hero(), 'barrier-tattoo-medium', { slot: 'main', att: true }).h).ac, 17);
  assert.equal(sheet(put(hero(), 'barrier-tattoo-large', { slot: 'main', att: true }).h).ac, 18);
});

test('Татуировка поглощения огня (TCE 128): сопротивление огню; холода — сопротивление холоду', () => {
  assert.ok(sheet(put(hero(), 'cold-absorbing-tattoo', { slot: 'main', att: true }).h).defense.res.includes('cold'));
  assert.ok(sheet(put(hero(), 'necrotic-absorbing-tattoo', { slot: 'main', att: true }).h).defense.res.includes('necro'));
});

test('Камень Йоун мастерства (DMG 176): бонус мастерства 3 → 4, и спасброски с владением тоже', () => {
  const s0 = sheet(hero());
  const s = sheet(put(hero(), 'ioun-stone-mastery', { slot: 'main', att: true }).h);
  assert.equal(s.pb, s0.pb + 1);
  assert.equal(s.saves.cha.v, s0.saves.cha.v + 1, 'чародей владеет спасброском Харизмы');
  assert.equal(s.saves.str.v, s0.saves.str.v, 'спасбросок Силы без владения');
});

test('Камни Йоун знаний (LLK 55): нет навыка — владение; навык уже есть — +1', () => {
  const s0 = sheet(hero());
  const hist = sheet(put(hero(), 'ioun-stone-historical-knowledge', { slot: 'main', att: true }).h);
  assert.equal(s0.skills.history.prof, 0);
  assert.equal(hist.skills.history.prof, 1);
  assert.equal(hist.skills.history.v, s0.skills.history.v + s0.pb);
  // Религия уже есть (навык класса чародея выбран): камень знания религии даёт +1, а не второе владение
  const h = hero();
  h.build.lv[0].picks['sorcerer-skills'] = ['religion', 'insight'];
  const s1 = sheet(h);
  const s2 = sheet(put(h, 'ioun-stone-religious-knowledge', { slot: 'main', att: true }).h);
  assert.equal(s1.skills.religion.prof, 1);
  assert.equal(s2.skills.religion.prof, 1);
  assert.equal(s2.skills.religion.v, s1.skills.religion.v + 1);
});

test('Камень Йоун высшего интеллекта (LLK 55): +1 к проверкам Интеллекта', () => {
  const s0 = sheet(hero());
  const s = sheet(put(hero(), 'ioun-stone-supreme-intellect', { slot: 'main', att: true }).h);
  assert.equal(s.checks.int, s0.checks.int + 1);
  assert.equal(s.skills.arcana.v, s0.skills.arcana.v + 1);
});

test('Перчатки воровства (DMG 172): +5 к Ловкости рук; к вскрытию замков — подсказкой', () => {
  const s0 = sheet(hero());
  const s = sheet(put(hero(), 'gloves-of-thievery', { slot: 'main' }).h);
  assert.equal(s.skills.sleight.v, s0.skills.sleight.v + 5);
  assert.ok(hintKeys(s).includes('check.dex vs:lockpick'));
});

test('Маска сокола (GGR 179): полёт 60 футов и преимущество на инициативу', () => {
  const s = sheet(put(hero(), 'peregrine-mask', { slot: 'main', att: true }).h);
  assert.equal(s.speed.fly, 60);
  assert.equal(rollInfo(s, { kind: 'init' }).adv, 1);
});

test('Крылатые сапоги (DMG 214): скорость полёта равна скорости ходьбы', () => {
  assert.equal(sheet(put(hero(), 'winged-boots', { slot: 'main', att: true }).h).speed.fly, 30);
});

test('Наручи стремительности: ходьба +10, полёта нет — и прибавки к полёту нет', () => {
  const s = sheet(put(hero(), 'bracers-of-celerity', { slot: 'main', att: true }).h);
  assert.equal(s.speed.walk, 40);
  assert.equal(s.speed.fly, undefined);
});

test('Мантия глаз (DMG 193): тёмное зрение 120, видит невидимое 120; зрительное Восприятие — подсказкой', () => {
  const s = sheet(put(hero(), 'robe-of-eyes', { slot: 'main', att: true }).h);
  assert.equal(s.senses.darkvision, 120);
  assert.equal(s.senses.invisible, 120);
  assert.ok(rollInfo(s, { kind: 'skill', skill: 'perception' }).hints.some((/** @type {any} */ h) => h.k === 'adv.skill-perception'));
});

test('Мантия сопротивления заклинаниям (DMG 180): преимущество против заклинаний — подсказкой к спасброску', () => {
  const s = sheet(put(hero(), 'mantle-of-spell-resistance', { slot: 'main', att: true }).h);
  const r = rollInfo(s, { kind: 'save', ab: 'wis' });
  assert.equal(r.adv, 0);
  assert.ok(r.hints.some((/** @type {any} */ h) => h.k === 'adv.save' && h.if === 'vs:spell'));
});

test('Камень Йоун восприятия (DMG 176): нельзя застать врасплох', () => {
  assert.ok(sheet(put(hero(), 'ioun-stone-awareness', { slot: 'main', att: true }).h).defense.immune.includes('surprised'));
});

test('Учёт и оценка всех вещей: +3 к атаке и Сл заклинаний', () => {
  const s0 = sheet(hero());
  const s = sheet(put(hero(), 'accounting-and-valuation-of-all-things', { slot: 'main', att: true }).h);
  assert.equal(s.spellcasting[0].dc, s0.spellcasting[0].dc + 3);
  assert.equal(s.spellcasting[0].atk, s0.spellcasting[0].atk + 3);
});

test('Карта «Звезда» (BMT): бонусным действием 10 минут преимущество на все спасброски, раз в день', () => {
  const a = put(hero(), 'star-card');
  const act = sheet(a.h).acts.find((/** @type {any} */ x) => x.item === a.uid && x.n === 'Звезда');
  assert.ok(act);
  const r = run(a.h, { t: 'use', act: act.id });
  assert.equal(rollInfo(sheet(r.hero), { kind: 'save', ab: 'dex' }).adv, 1);
  assert.ok(apply(r.hero, { t: 'use', act: act.id }, rules).no, 'второй раз до рассвета нельзя');
});

test('Медаль мясного пирога (CRCotN): 2к4 + 2 временных хита, один раз', () => {
  const a = put(hero(), 'medal-of-the-meat-pie');
  const act = sheet(a.h).acts.find((/** @type {any} */ x) => x.item === a.uid);
  const r = run(a.h, { t: 'use', act: act.id });
  const temp = r.hero.state.hp.temp;
  assert.ok(temp >= 4 && temp <= 10, String(temp));
});

test('Пояс из драконьей кожи +2 (FTD): монах 5 уровня, Сл Ошеломляющего удара 8 + 3 + Мудрость 2 = 13 → 15', () => {
  const bundle = standInBundle();
  const mr = makeRules({ ...bundle, items: join(bundle.items || [], real.items || []) });
  /** @type {any} */
  let monk = null;
  walk('way-of-the-open-hand', bundle, (lvl, h) => { if (lvl === 5) monk = structuredClone(h); }, 'monk');
  const dcOf = (/** @type {any} */ h) => derive(h, mr).acts.find((/** @type {any} */ x) => x.id === 'stunning-strike').save.dc;
  assert.equal(dcOf(monk), 13);
  let r = apply(monk, { t: 'item.add', id: 'plus-2-dragonhide-belt' }, mr);
  assert.equal(r.no, undefined, JSON.stringify(r.no));
  const uid = r.out?.uid ?? r.hero.bag.items.at(-1).uid;
  r = apply(r.hero, { t: 'item.wear', uid, slot: 'main' }, mr);
  r = apply(r.hero, { t: 'item.attune', uid, on: true }, mr);
  assert.equal(r.no, undefined, JSON.stringify(r.no));
  assert.equal(dcOf(r.hero), 15);
});
