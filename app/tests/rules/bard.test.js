// Бард как данные (этап F): rules/2014/classes/bard/ — класс, Бардовское вдохновение, Мастер на все руки, Магические тайны, коллегии.
// Цифры сверяются с таблицей книги, переписанной руками ниже (BARD_BOOK), а не с формулами данных.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { checkRules, makeRules } from '../../engine/format/check.js';
import { checkHero } from '../../engine/format/hero.js';
import { derive } from '../../engine/core/derive.js';
import { rollInfo } from '../../engine/core/rolls.js';
import { apply } from '../../engine/core/apply.js';
import { rules2014 } from '../../rules/2014/index.js';
import { standInBundle, walk, SLOTS_BOOK } from './helpers.js';

const bundle = standInBundle();
const rules = makeRules(bundle);

/**
 * Таблица «Бард» из книги по уровням 1–20 (PHB 2014 стр. 52; английский оригинал, зеркало 5etools, редакция classic):
 * бонус мастерства, известные заговоры, известные заклинания (вместе с Магическими тайнами), кость вдохновения, кость Песни отдыха.
 */
const BARD_BOOK = [
  // ур, бм, заговоры, известные, вдохн., песнь
  [1, 2, 2, 4, 6, 0], [2, 2, 2, 5, 6, 6], [3, 2, 2, 6, 6, 6], [4, 2, 3, 7, 6, 6], [5, 3, 3, 8, 8, 6],
  [6, 3, 3, 9, 8, 6], [7, 3, 3, 10, 8, 6], [8, 3, 3, 11, 8, 6], [9, 4, 3, 12, 8, 8], [10, 4, 4, 14, 10, 8],
  [11, 4, 4, 15, 10, 8], [12, 4, 4, 15, 10, 8], [13, 5, 4, 16, 10, 10], [14, 5, 4, 18, 10, 10], [15, 5, 4, 19, 12, 10],
  [16, 5, 4, 19, 12, 10], [17, 6, 4, 20, 12, 12], [18, 6, 4, 22, 12, 12], [19, 6, 4, 22, 12, 12], [20, 6, 4, 22, 12, 12],
];

const COLLEGES = ['lore', 'valor', 'glamour', 'swords', 'whispers', 'creation', 'eloquence', 'spirits'];

/** Лист барда коллегии sub на уровне L. @param {string} sub @param {number} L @param {Record<string, any>} [prefer] */
function at(sub, L, prefer = {}) {
  /** @type {any} */
  let out = null;
  walk(sub, bundle, (lvl, hero, sh) => { if (lvl === L) out = { hero: structuredClone(hero), sh }; }, 'bard', prefer);
  return out;
}

/** Команды подряд; отказ — ошибка теста. vals — что выпадет на костях по очереди. @param {any} hero @param {any[]} cmds @param {number[]} [vals] */
function run(hero, cmds, vals = []) {
  let i = 0;
  const src = () => (vals[i++] ?? 1) - 1;
  let h = hero;
  /** @type {any} */
  let r = null;
  for (const cmd of cmds) {
    r = apply(h, cmd, rules, { src });
    assert.equal(r.no, undefined, `${cmd.t} ${cmd.act ?? ''}: отказ «${r.no?.n}»`);
    h = r.hero;
  }
  return r;
}

/** Все ответы на выбор id по уровням. @param {any} hero @param {string} id */
const picked = (hero, id) => hero.build.lv.flatMap((/** @type {any} */ e) => [e.picks[id] ?? []].flat());

test('в rules/2014 бард и восемь коллегий; подставной набор без ошибок', () => {
  const b = rules2014();
  assert.ok(b.classes.some((/** @type {any} */ c) => c.id === 'bard'));
  assert.deepEqual(b.subclasses.filter((/** @type {any} */ s) => s.cls === 'bard').map((/** @type {any} */ s) => s.id), COLLEGES);
  assert.deepEqual(b.subclasses.filter((/** @type {any} */ s) => s.cls === 'bard').map((/** @type {any} */ s) => s.book), ['phb', 'phb', 'xge', 'xge', 'xge', 'tce', 'tce', 'vrgr']);
  assert.deepEqual(checkRules(bundle), []);
});

test('таблица и владения барда по книге', () => {
  const c = rules.classes.get('bard');
  assert.equal(c.hd, 8);
  assert.deepEqual(c.saves, ['dex', 'cha']);
  assert.deepEqual(c.prof.armor, ['light']);
  assert.deepEqual(c.prof.weapons, ['simple', 'hand-crossbow', 'longsword', 'rapier', 'shortsword']);
  assert.deepEqual(c.skills, { n: 3, from: 'any' });
  assert.deepEqual(c.multi.need, { score: { cha: 13 } });
  assert.deepEqual(c.multi.prof, { armor: ['light'] });
  assert.equal(c.multi.skills, 1);
  assert.equal(c.gold, '5d4 * 10');
  assert.deepEqual(c.cast, { ab: 'cha', kind: 'known', slots: 'full', list: 'bard', focus: 'music', ritual: 'known' });
  assert.deepEqual(c.cols.cantrips, BARD_BOOK.map((r) => r[2]));
  assert.deepEqual(c.cols.known, BARD_BOOK.map((r) => r[3]));
  assert.deepEqual(c.cols.insp, BARD_BOOK.map((r) => r[4]));
  assert.deepEqual(c.cols.song.slice(1), BARD_BOOK.slice(1).map((r) => r[5]));
  assert.equal(c.sub.at, 3);
  assert.deepEqual(Object.entries(c.levels).filter(([, f]) => /** @type {string[]} */ (f).includes('asi')).map(([l]) => Number(l)), [4, 8, 12, 16, 19]);
});

for (const sub of COLLEGES) {
  test(`${sub}: 1→20 по таблице книги, герой без ошибок`, () => {
    walk(sub, bundle, (L, hero, sh) => {
      const [, pb, cantrips, known, insp, song] = BARD_BOOK[L - 1];
      assert.equal(sh.pb, pb, `бонус мастерства на ${L}`);
      assert.deepEqual(sh.slots.map((/** @type {any} */ s) => s.max), SLOTS_BOOK[L - 1], `ячейки на ${L}`);
      const sc = sh.spellcasting.find((/** @type {any} */ x) => x.cls === 'bard');
      assert.equal(sc.dc, 8 + pb + sh.mod.cha, `Сл на ${L}`);
      // заговоры класса (у Духов «Указание» сверх них)
      assert.equal(picked(hero, 'bard-cantrips').length, cantrips, `заговоры на ${L}`);
      // известные = обычный выбор + Магические тайны (без Дополнительных тайн Знаний и сеанса Духов)
      assert.equal(picked(hero, 'bard-spells').length + picked(hero, 'magical-secrets').length, known, `известные на ${L}`);
      assert.equal(picked(hero, 'magical-secrets').length, L >= 18 ? 6 : L >= 14 ? 4 : L >= 10 ? 2 : 0, `Магические тайны на ${L}`);
      const bi = sh.res['bardic-inspiration'];
      assert.equal(bi.max, Math.max(1, sh.mod.cha), `вдохновение на ${L}`);
      assert.equal(bi.die, insp, `кость вдохновения на ${L}`);
      const acts = sh.acts.map((/** @type {any} */ a) => a.id);
      assert.ok(acts.includes('bardic-inspiration'));
      assert.equal(acts.includes('song-of-rest'), L >= 2, `Песнь отдыха на ${L}`);
      if (song) assert.equal(sh.acts.find((/** @type {any} */ a) => a.id === 'song-of-rest').heal, `1d${song}`, `кость Песни отдыха на ${L}`);
      assert.equal(acts.includes('countercharm'), L >= 6, `Контрочарование на ${L}`);
      // Мастер на все руки: Сила (Атлетика) без владения — половина бонуса мастерства вниз; инициатива тоже
      const half = L >= 2 ? Math.floor(pb / 2) : 0;
      assert.equal(sh.checks.str, sh.mod.str + half, `Мастер на все руки на ${L}`);
      assert.equal(sh.init, sh.mod.dex + half, `инициатива на ${L}`);
      assert.equal(picked(hero, 'bard-expertise-pick').length, L >= 10 ? 4 : L >= 3 ? 2 : 0, `Компетентность на ${L}`);
      assert.equal(picked(hero, 'bard-instruments-pick').length, 3);
      assert.equal(sh.attacksPerAction, (sub === 'valor' || sub === 'swords') && L >= 6 ? 2 : 1, `Дополнительная атака на ${L}`);
      assert.equal(sh.hd['8'].max, L);
      assert.deepEqual(checkHero(hero, rules), [], `ошибки героя на ${L}`);
    }, 'bard');
  });
}

test('Бардовское вдохновение: Харизма раз, после короткого отдыха — только с 5 уровня (Источник вдохновения)', () => {
  for (const [L, back] of /** @type {Array<[number, boolean]>} */ ([[4, false], [5, true]])) {
    const { hero, sh } = at('lore', L);
    let h = hero;
    for (let i = 0; i < sh.res['bardic-inspiration'].max; i++) h = run(h, [{ t: 'use', act: 'bardic-inspiration' }]).hero;
    assert.ok(apply(h, { t: 'use', act: 'bardic-inspiration' }, rules, {}).no, `на ${L}: использования кончились — отказ`);
    const after = run(h, [{ t: 'rest.short' }]).hero;
    assert.equal(after.state.res['bardic-inspiration'] ?? 0, back ? 0 : sh.res['bardic-inspiration'].max, `короткий отдых на ${L}`);
    assert.equal(run(h, [{ t: 'rest.long' }]).hero.state.res['bardic-inspiration'] ?? 0, 0);
  }
});

test('Превосходное вдохновение: на 20 инициатива без вдохновения — одно возвращается; на 19 — нет', () => {
  for (const [L, back] of [[19, 0], [20, 1]]) {
    const { hero, sh } = at('lore', L);
    const max = sh.res['bardic-inspiration'].max;
    let h = hero;
    for (let i = 0; i < max; i++) h = run(h, [{ t: 'use', act: 'bardic-inspiration' }]).hero;
    assert.equal(run(h, [{ t: 'roll.init' }]).hero.state.res['bardic-inspiration'], max - back, `на ${L}`);
  }
});

test('Компетентность: двойной бонус мастерства к навыкам, которыми владеете', () => {
  // навыки барда — первые три по порядку словаря; Компетентность — на два из них
  const { sh: base } = at('lore', 2);
  const own = Object.entries(base.skills).filter(([, s]) => /** @type {any} */ (s).prof === 1).map(([k]) => k).slice(0, 2);
  const { sh } = at('lore', 3, { 'bard-expertise-pick': own.map((k) => `bard-expertise-${k}`) });
  for (const k of own) assert.equal(sh.skills[k].v, sh.mod[sh.skills[k].ab] + 2 * sh.pb, k);
});

test('Магические тайны: любой список, круг не выше доступного или заговор', () => {
  const { hero } = at('lore', 9);
  const ok = (/** @type {any} */ pick) => {
    const h = structuredClone(hero);
    h.build.lv.push({ cls: 'bard', hp: 'avg', picks: {} });
    const auto = at('lore', 10).hero.build.lv[9].picks;
    h.build.lv[9].picks = { ...auto, 'magical-secrets': pick };
    return checkHero(h, rules).filter((/** @type {string} */ e) => e.includes('magical-secrets'));
  };
  // Огненный шар (волшебник, 3 круг) и Огненный снаряд (заговор) — можно; 6 круг на 10 уровне — нельзя
  assert.deepEqual(ok(['fireball', 'fire-bolt']), []);
  assert.ok(ok(['fireball', 'tst-6-1']).length, 'заклинание 6 круга на 10 уровне — ошибка');
  // заговор в обычный выбор известных заклинаний не годится
  assert.ok(rules.classes.get('bard').feats.find((/** @type {any} */ f) => f.id === 'spellcasting-bard').choose[1].from.spells.lvl === 'slot');
});

test('Дополнительные магические тайны (Знаний): на 6 уровне два заклинания любых классов, не в счёт известных', () => {
  const { hero, sh } = at('lore', 6, { 'additional-magical-secrets': ['counterspell', 'fire-bolt'] });
  assert.deepEqual(checkHero(hero, rules), []);
  assert.equal(picked(hero, 'bard-spells').length, BARD_BOOK[5][3]);
  assert.ok(sh.spells.some((/** @type {any} */ s) => s.id === 'counterspell'));
  // и Острое слово тратит вдохновение и бросает его кость
  const r = run(hero, [{ t: 'use', act: 'cutting-words' }], [4]);
  assert.equal(r.hero.state.res['bardic-inspiration'], 1);
});

test('Доблесть: средние доспехи, щиты, воинское оружие; Мечи: средние доспехи и скимитар, стиль из двух', () => {
  const v = at('valor', 3).sh;
  for (const p of ['medium', 'shield']) assert.ok(v.prof.armor.includes(p), p);
  assert.ok(v.prof.weapons.includes('martial'));
  const s = at('swords', 3);
  assert.ok(s.sh.prof.armor.includes('medium'));
  assert.ok(s.sh.prof.weapons.includes('scimitar'));
  assert.ok(['dueling', 'two-weapon-fighting'].includes(picked(s.hero, 'swords-style')[0]));
});

test('Очарование: Мантия вдохновения — временные хиты 5/8/11/14 по уровню барда, тратит вдохновение', () => {
  for (const [L, thp] of [[3, 5], [5, 8], [10, 11], [15, 14]]) {
    const { sh } = at('glamour', L);
    assert.equal(sh.acts.find((/** @type {any} */ a) => a.id === 'mantle-of-inspiration').thp, String(thp), `на ${L}`);
  }
});

test('Шёпоты: Психические клинки 2к6/3к6/5к6/8к6 по уровню барда', () => {
  for (const [L, n] of [[3, 2], [5, 3], [10, 5], [15, 8]]) {
    const { sh } = at('whispers', L);
    assert.equal(sh.acts.find((/** @type {any} */ a) => a.id === 'psychic-blades').dmg[0].d, `${n}d6`, `на ${L}`);
  }
});

test('Красноречие: Серебряный язык — Убеждение и Обман не ниже 10 на к20, другие навыки — нет', () => {
  const { sh } = at('eloquence', 3);
  assert.equal(rollInfo(sh, { kind: 'skill', skill: 'persuasion' }).min, 10);
  assert.equal(rollInfo(sh, { kind: 'skill', skill: 'deception' }).min, 10);
  assert.equal(rollInfo(sh, { kind: 'skill', skill: 'athletics' }).min, 0);
});

test('Духи: «Указание» сверх заговоров, таблица рассказов к12, сеанс — прорицание или некромантия', () => {
  const { hero, sh } = at('spirits', 6);
  assert.ok(sh.spells.some((/** @type {any} */ s) => s.id === 'guidance'));
  assert.equal(picked(hero, 'bard-cantrips').length, BARD_BOOK[5][2]);
  const tales = rules.subclasses.get('spirits').feats.find((/** @type {any} */ f) => f.id === 'tales-from-beyond').acts[0].table;
  assert.deepEqual(tales.map((/** @type {any} */ r) => r[0]), [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12]);
  // заклинание сеанса узнают самим сеансом, до следующего продолжительного отдыха, а не при повышении уровня
  assert.equal(picked(hero, 'spirit-session-spell').length, 0);
  const ask = apply(hero, { t: 'use', act: 'spirit-session' }, rules, { src: () => 0 }).no?.need;
  assert.ok(ask);
  assert.ok(ask.from.length > 5);
  for (const id of ask.from) assert.ok(['divination', 'necromancy'].includes(rules.spells.get(id).school), id);
});

test('Контрочарование: преимущество на спасброски от очарования и испуга до конца следующего хода', () => {
  const { hero } = at('lore', 6);
  assert.deepEqual(rollInfo(derive(hero, rules), { kind: 'save', ab: 'wis' }).hints, []);
  const sh = derive(run(hero, [{ t: 'use', act: 'countercharm' }]).hero, rules);
  // против очарования и испуга ядро само не знает — подсказка с вопросом к игроку
  const hint = rollInfo(sh, { kind: 'save', ab: 'wis' }).hints.find((/** @type {any} */ x) => x.src.id === 'countercharm');
  assert.equal(hint.k, 'adv.save');
  assert.deepEqual(hint.ask, ['vs:charmed|frightened']);
});
