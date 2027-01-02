// «Мастер разрешил» (core/gm.js, format/gm.js, build.gm): мастер даёт и забирает сверх книги, а герой не ломается.
// Каждая проверка здесь — ловушка, на которой такая правка ломала бы героя (разобраны 2026-12-27 на листе Робин).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { apply } from '../../engine/core/apply.js';
import { derive } from '../../engine/core/derive.js';
import { gmLens, gmView } from '../../engine/core/gm.js';
import { modParts, rollInfo } from '../../engine/core/rolls.js';
import { leveler } from '../../engine/create/levelup.js';
import { checkHero } from '../../engine/format/hero.js';
import { ABILITIES, CLASS_IDS, GM_ARMOR, LANGS, SKILLS } from '../../engine/format/dict.js';
import { C, grownHero, newHero, nextLevel } from '../helpers/new-hero.js';

const R = C.rules, L = leveler(R);
const sub = (/** @type {string} */ id) => /** @type {any} */ (R.subclasses.get(id));
const play = (/** @type {any} */ h, /** @type {any} */ cmd) => apply(h, cmd, R, {});
/** Сыграть и убедиться, что герой верен. @param {any} h @param {...any} cmds */
function go(h, ...cmds) {
  for (const cmd of cmds) {
    const r = play(h, cmd);
    assert.equal(r.no, undefined, `${JSON.stringify(cmd)}: ${r.no?.n}`);
    h = r.hero;
    assert.deepEqual(checkHero(h, R), [], JSON.stringify(cmd));
  }
  return h;
}
const gm = (/** @type {string} */ k, /** @type {string} */ id, /** @type {number} */ v) => ({ t: 'gm.set', k, id, v });
const D = (/** @type {any} */ h) => derive(h, R);
const questions = (/** @type {any} */ h, /** @type {string} */ cls) => L.questions(h, L.start(h, cls)).map((/** @type {any} */ q) => q.title);
/** Взять уровень, поправив выборы. @param {any} h @param {string} s @param {any} [picks] */
function up(h, s, picks) {
  const { entry, no } = nextLevel(L, h, sub(s));
  assert.equal(no, undefined, no);
  return go(h, { t: 'level.up', entry: picks ? { ...entry, picks: { ...entry.picks, ...picks } } : entry });
}
/** Лист без ссылок на записи правил и без функций: чтобы сравнить два листа целиком. @param {any} s */
const flat = (s) => JSON.stringify(s, (k, v) => (k === 'gm' || k === 'changes' || typeof v === 'function' ? undefined : v instanceof Map ? [...v] : v instanceof Set ? [...v] : v));

test('решений нет: лист тот же, что и без «стекла», а в записи героя ничего не появляется', () => {
  assert.equal(gmLens(undefined), null);
  assert.equal(gmLens([]), null);
  for (const cls of Object.keys(CLASS_IDS)) {
    const h = newHero(cls);
    const lens = gmLens(undefined, true);
    assert.equal(flat(derive(h, R, { gm: /** @type {any} */ (lens) })), flat(D(h)), cls);
    assert.equal('gm' in D(h), false, cls);
    // стекло знает всё, чем герой владеет, и ничего сверх листа
    const v = gmView(h, R), p = D(h).prof;
    for (const [k, list] of Object.entries({ save: p.saves, skill: p.skills, armor: p.armor, weapon: p.weapons, tool: p.tools, lang: D(h).langs })) {
      assert.deepEqual([...v.have(k)].sort(), [...list].sort(), `${cls}: ${k}`);
    }
    assert.deepEqual(v.list, [], cls);
  }
});

test('разрешить: спасбросок, навык, компетентность, доспех, оружие, инструмент, язык, числа', () => {
  const h0 = newHero('wizard', { sub: 'school-of-evocation', race: 'human' });
  const a = D(h0);
  const lang = Object.keys(LANGS).find((x) => !a.langs.includes(x)) || '';
  const h = go(h0, gm('save', 'con', 1), gm('skill', 'stealth', 1), gm('skill', 'athletics', 2), gm('armor', 'heavy', 1), gm('weapon', 'martial', 1), gm('tool', 'lute', 1), gm('lang', lang, 1), gm('num', 'hp.max', 5), gm('num', 'ac', 1), gm('num', 'init', 2), gm('num', 'speed.walk.add', 10));
  const b = D(h);
  assert.equal(b.saves.con.v, a.saves.con.v + a.pb);
  assert.equal(b.skills.stealth.v, a.skills.stealth.v + a.pb);
  assert.equal(b.skills.athletics.v, a.skills.athletics.v + 2 * a.pb);
  assert.ok(b.prof.armor.includes('heavy') && b.prof.weapons.includes('martial') && b.prof.tools.includes('lute') && b.langs.includes(lang));
  assert.deepEqual([b.hp.max, b.ac, b.init, b.speed.walk], [a.hp.max + 5, a.ac + 1, a.init + 2, a.speed.walk + 10]);
  // целый герой остаётся целым, а «Мастер разрешил» назван в разборе КД
  assert.equal(h.state.hp.cur, b.hp.max);
  assert.ok(JSON.stringify(b.acParts).includes('Мастер разрешил'));
  assert.equal(b.gm.length, 11);
  // убрали по одному: запись как была
  const back = go(h, gm('save', 'con', 0), gm('skill', 'stealth', 0), gm('skill', 'athletics', 0), gm('armor', 'heavy', 0), gm('weapon', 'martial', 0), gm('tool', 'lute', 0), gm('lang', lang, 0), gm('num', 'hp.max', 0), gm('num', 'ac', 0), gm('num', 'init', 0), gm('num', 'speed.walk.add', 0));
  assert.deepEqual(back, h0);
});

test('бросок говорит, что владение от мастера', () => {
  const h = go(newHero('wizard', { sub: 'school-of-evocation' }), gm('save', 'con', 1), gm('skill', 'stealth', 1), gm('skill', 'athletics', 2));
  const s = D(h);
  const words = (/** @type {any} */ q) => modParts(s, q, rollInfo(s, q)).map((x) => x.n).join('; ');
  assert.match(words({ kind: 'save', ab: 'con' }), /мастер разрешил этот спасбросок/);
  assert.match(words({ kind: 'skill', skill: 'stealth' }), /мастер разрешил этот навык/);
  assert.match(words({ kind: 'skill', skill: 'athletics' }), /мастер разрешил компетентность/);
  assert.doesNotMatch(words({ kind: 'save', ab: 'wis' }), /мастер разрешил/);
});

test('ловушка: забрали у источника — полученное потом законно остаётся', () => {
  let h = grownHero(L, sub('thief'), 3);
  h = { ...h, house: { opt: { feats: true } } };
  h = go(h, gm('save', 'int', 0), gm('save', 'cha', 1));
  assert.deepEqual([...D(h).prof.saves].sort(), ['cha', 'dex']);
  assert.deepEqual(h.build.gm.find((/** @type {any} */ g) => g.id === 'int').from, ['cls:rogue']);
  // черта «Устойчивый» на 4 уровне даёт тот же спасбросок снова
  h = up(h, 'thief', { asi: { feat: 'resilient', ab: { int: 1 } } });
  assert.ok(D(h).prof.saves.includes('int'));
});

test('ловушка: навык по кругу, компетентность по книге забирают и возвращают', () => {
  const h0 = newHero('rogue', { sub: 'thief' });
  const id = Object.keys(SKILLS).find((s) => D(h0).skills[s].prof === 2) || '';
  assert.ok(id);
  const at = (/** @type {any} */ h) => D(h).skills[id].prof;
  const one = go(h0, gm('skill', id, 1));
  assert.equal(at(one), 1);
  const none = go(one, gm('skill', id, 0));
  assert.ok(at(none) < 1);
  assert.equal(none.build.gm.length, 1, 'решение об одном и том же на том же уровне одно');
  assert.deepEqual(go(none, gm('skill', id, 2)), h0, 'вернули как в книге: строки нет');
});

test('ловушка: разрешили спасбросок раньше умения — уровень спросит замену; позже — старого не спросит', () => {
  const six = grownHero(L, sub('gloom-stalker'), 6);
  const early = go(six, gm('save', 'wis', 1));
  assert.ok(questions(early, 'ranger').some((/** @type {string} */ t) => /спасброс/i.test(t)), questions(early, 'ranger').join());
  assert.ok(!questions(six, 'ranger').some((/** @type {string} */ t) => /спасброс/i.test(t)));
  // «Железный разум» уже взят: решение мастера ничего не переспрашивает
  const seven = up(six, 'gloom-stalker');
  assert.ok(D(seven).prof.saves.includes('wis'));
  const taken = go(seven, gm('save', 'wis', 0));
  assert.ok(!D(taken).prof.saves.includes('wis'));
  assert.deepEqual(go(taken, gm('save', 'wis', 1)), seven);
});

test('ловушка: взял замену, потому что мастер дал раньше, — забрать можно, герой не ломается', () => {
  let h = go(grownHero(L, sub('gloom-stalker'), 6), gm('save', 'wis', 1));
  h = up(h, 'gloom-stalker');
  const had = D(h).prof.saves.length;
  // разрешение нельзя просто вычеркнуть: на 7 уровне по нему выбирали замену. Поэтому остаётся история: дал на 6, забрал на 7
  const off = go(h, gm('save', 'wis', 0));
  assert.equal(D(off).prof.saves.length, had - 1);
  assert.deepEqual(off.build.gm.map((/** @type {any} */ g) => [g.v, g.at]), [[1, 6], [0, 7]]);
  assert.ok(D(up(off, 'gloom-stalker')).prof.saves.length === had - 1, 'и растёт дальше');
});

test('ловушка: черта держалась на разрешении — его забрали, герой верен, окно скажет о черте', () => {
  let h = newHero('wizard', { sub: 'school-of-evocation', race: 'human' });
  while (h.build.lv.length < 3) h = up(h, 'school-of-evocation');
  h = { ...h, house: { opt: { feats: true } } };
  const feats = (/** @type {any} */ x) => /** @type {any} */ (L.questions(x, L.start(x, 'wizard')).find((/** @type {any} */ q) => q.kind === 'asi')).feats.filter((/** @type {any} */ f) => f.ok !== false).map((/** @type {any} */ f) => f.id);
  assert.ok(!feats(h).includes('moderately-armored'));
  h = go(h, gm('armor', 'light', 1));
  assert.ok(feats(h).includes('moderately-armored'), 'черта видит разрешение');
  h = up(h, 'school-of-evocation', { asi: { feat: 'moderately-armored', ab: { dex: 1 } } });
  assert.deepEqual(gmView(h, R).lost, []);
  const off = go(h, gm('armor', 'light', 0));
  assert.ok(!D(off).prof.armor.includes('light'));
  assert.deepEqual(gmView(off, R).lost.map((f) => f.id), ['moderately-armored']);
  // «вернуть всё по правилам» с такой чертой тоже можно
  const reset = go(h, { t: 'gm.reset' });
  assert.deepEqual(gmView(reset, R).list, []);
  assert.ok(!D(reset).prof.armor.includes('light'));
});

test('ловушка: характеристика от мастера видна новому уровню и второму классу', () => {
  const h0 = newHero('wizard', { sub: 'school-of-evocation' });
  const h1 = { ...h0, house: { opt: { multi: true } } };
  const ok = (/** @type {any} */ h) => L.classes(h).filter((/** @type {any} */ o) => o.ok).map((/** @type {any} */ o) => o.id);
  assert.ok(!ok(h1).includes('barbarian'));
  assert.ok(ok(go(h1, gm('ab', 'str', 15))).includes('barbarian'));

  // 16 + 2 от мастера: увеличение ещё на 2 даёт ровно 20, а выше 20 окно уровня не пустит
  let f = grownHero(L, sub('champion'), 3);
  f = go({ ...f, build: { ...f.build, gen: 'manual', base: { ...f.build.base, str: 10 } } }, gm('ab', 'str', 18));
  const more = { entry: { ...nextLevel(L, f, sub('champion')).entry } };
  more.entry.picks = { ...more.entry.picks, asi: { ab: { str: 2 } } };
  const g = go(f, { t: 'level.up', entry: more.entry });
  assert.equal(D(g).scores.str, 20);
  // мастер поднял выше предела: дальше увеличение не пройдёт, но и не опустит
  const top = go(f, gm('ab', 'str', 23));
  assert.ok(play(top, { t: 'level.up', entry: more.entry }).no);
  assert.equal(D(up({ ...top, house: { opt: { feats: true } } }, 'champion', { asi: { feat: 'resilient', ab: { str: 1 } } })).scores.str, 23);
});

test('ловушка: характеристику поправили через несколько уровней — прежние увеличения на месте', () => {
  let h = grownHero(L, sub('champion'), 3);
  h = go({ ...h, build: { ...h.build, gen: 'manual', base: { ...h.build.base, str: 10 } } }, gm('ab', 'str', 18));
  const book = gmView(h, R).state('ab', 'str').was;
  const { entry } = nextLevel(L, h, sub('champion'));
  h = go(h, { t: 'level.up', entry: { ...entry, picks: { ...entry.picks, asi: { ab: { str: 2 } } } } });
  assert.deepEqual(gmView(h, R).state('ab', 'str'), { now: 20, was: book + 2 });
  for (const v of [21, 24, 22, 20, 19, 12, book + 2]) {
    h = go(h, gm('ab', 'str', v));
    assert.deepEqual(gmView(h, R).state('ab', 'str'), { now: v, was: book + 2 });
  }
  assert.deepEqual(gmView(h, R).list, []);
  assert.ok(play(h, gm('ab', 'str', 31)).no && play(h, gm('ab', 'str', 0)).no);
});

test('Телосложение и хиты: максимум и нынешние хиты сдвигаются вместе, у лежащего ноль остаётся нулём', () => {
  let h = grownHero(L, sub('champion'), 5);
  h.state.hp.cur = D(h).hp.max - 7;
  const con = D(h).scores.con;
  const b = go(h, gm('ab', 'con', con + 2));
  assert.equal(D(b).hp.max, D(h).hp.max + 5);
  assert.equal(b.state.hp.cur, h.state.hp.cur + 5);
  assert.deepEqual(go(b, gm('ab', 'con', con)), h);
  const down = { ...h, state: { ...h.state, hp: { cur: 0, temp: 0 } } };
  assert.equal(go(down, gm('num', 'hp.max', 20)).state.hp.cur, 0);
  const weak = { ...h, state: { ...h.state, hp: { cur: 3, temp: 0 } } };
  assert.equal(go(weak, gm('num', 'hp.max', -20)).state.hp.cur, 1);
});

test('ловушка: своё название инструмента, книжное узнаётся, длинное и пустое — просьба поправить', () => {
  const h0 = newHero('bard', { sub: 'college-of-lore' });
  const h = go(h0, gm('tool', '  Колёсная   лира, ред. №2 ', 1));
  assert.ok(D(h).prof.tools.includes('Колёсная лира, ред. №2'));
  assert.deepEqual(go(h, gm('tool', 'колесная лира, ред. №2', 0)), h0);
  const lute = [...R.items.values()].find((it) => it.cat === 'tool' && !D(h0).prof.tools.includes(it.id));
  const known = go(h0, gm('tool', lute.n.toUpperCase(), 1));
  assert.ok(D(known).prof.tools.includes(lute.id));
  assert.match(play(h0, gm('tool', 'я'.repeat(41), 1)).no?.n || '', /до 40 знаков/);
  assert.match(play(h0, gm('tool', '   ', 1)).no?.n || '', /название/);
  assert.ok(play(h0, gm('tool', 'longsword', 1)).no, 'оружие инструментом не бывает');
});

test('чего нет, о том и решения нет', () => {
  const h = newHero('fighter');
  for (const c of [gm('skill', 'flying', 1), gm('save', 'luck', 1), gm('armor', 'plate', 1), gm('weapon', 'lute', 1), gm('lang', 'java', 1), gm('num', 'pb', 1), gm('num', 'ac', 99), gm('spell', 'no-such', 1), gm('save', 'str', 2), gm('skill', 'stealth', -1)]) {
    const r = play(h, c);
    assert.ok(r.no, JSON.stringify(c));
    assert.equal(r.hero, h);
  }
  const bad = (/** @type {any} */ rows) => checkHero({ ...h, build: { ...h.build, gm: rows } }, R);
  assert.equal(bad([{ k: 'save', id: 'wis', v: 1, at: 1 }]).length, 0);
  for (const g of [null, 5, { k: 'save', id: 'wis', v: 1 }, { k: 'save', id: 'wis', v: 3, at: 1 }, { k: 'save', id: 'wis', v: 1, at: 0 }, { k: 'save', id: 'wis', v: 0, at: 1, from: [] }, { k: 'save', id: 'wis', v: 1, at: 1, x: 1 }, { k: 'ab', id: 'str', v: 40, at: 1 }]) assert.equal(bad([g]).length, 1, JSON.stringify(g));
  assert.equal(bad({}).length, 1);
});

test('уровень отменили и взяли снова: решение остаётся в силе', () => {
  const h = go(grownHero(L, sub('champion'), 5), gm('save', 'wis', 1), gm('ab', 'cha', 15));
  const low = go(h, { t: 'level.down' });
  assert.deepEqual(low.build.gm.map((/** @type {any} */ g) => g.at), [4, 4]);
  assert.ok(D(low).prof.saves.includes('wis') && D(low).scores.cha === 15);
  const again = up(low, 'champion');
  assert.ok(D(again).prof.saves.includes('wis') && D(again).scores.cha === 15);
  // прежняя версия приложения отменяет уровень, не трогая решений: они всё равно действуют
  const old = { ...h, build: { ...h.build, lv: h.build.lv.slice(0, 3) } };
  assert.ok(D(old).prof.saves.includes('wis') && D(old).scores.cha === 15);
  assert.deepEqual(checkHero({ ...old, state: { hp: { cur: 1, temp: 0 } } }, R), []);
});

test('в чужом теле окно показывает самого героя, а «Превращение» разрешённого не добавляет', () => {
  const h = go(grownHero(L, sub('circle-of-the-moon'), 4), gm('skill', 'stealth', 1), gm('save', 'dex', 1));
  const beast = { ...h, state: { ...h.state, form: { id: 'wolf', via: 'wild-shape', hp: { cur: 11, temp: 0 } } } };
  assert.ok(D(beast).form);
  assert.deepEqual(gmView(beast, R).list, gmView(h, R).list);
  assert.deepEqual(gmView(beast, R).have('weapon'), gmView(h, R).have('weapon'));
});

test('все 13 классов: мастер разрешил всё и забрал своё, герой растёт до 20, «вернуть всё» возвращает книгу', () => {
  for (const cls of Object.keys(CLASS_IDS)) {
    const s = [...R.subclasses.values()].find((x) => x.cls === cls);
    let h = newHero(cls, { sub: s.id });
    const own = D(h).prof;
    const drop = [gm('save', own.saves[0], 0), ...(own.armor[0] ? [gm('armor', own.armor[0], 0)] : []), gm('skill', own.skills[0], 0), gm('lang', D(h).langs[0], 0)];
    const add = [...ABILITIES.filter((a) => a !== own.saves[0]).map((a) => gm('save', a, 1)), ...Object.keys(SKILLS).filter((x) => x !== own.skills[0]).map((x) => gm('skill', x, 1)), ...GM_ARMOR.filter((x) => x !== own.armor[0]).map((x) => gm('armor', x, 1)), gm('weapon', 'martial', 1), gm('tool', 'Волынка', 1), gm('ab', 'cha', D(h).scores.cha + 1), gm('num', 'hp.max', 3)];
    h = go(h, ...drop, ...add);
    const p = D(h).prof;
    assert.ok(!p.saves.includes(own.saves[0]) && p.saves.length === 5, cls);
    while (h.build.lv.length < 20) {
      const n = nextLevel(L, h, s);
      assert.equal(n.no, undefined, `${cls} ${h.build.lv.length + 1}: ${n.no}`);
      const r = play(h, { t: 'level.up', entry: n.entry });
      assert.equal(r.no, undefined, `${cls} ${h.build.lv.length + 1}: ${r.no?.n}`);
      h = r.hero;
    }
    assert.deepEqual(checkHero(h, R), [], cls);
    const book = go(h, { t: 'gm.reset' });
    assert.deepEqual(gmView(book, R).list, [], `${cls}: по правилам`);
    assert.ok(!D(book).prof.tools.includes('Волынка'), cls);
  }
});

test('заклинание от мастера: у любого класса, тем классом, в чьём списке оно есть; убрали — запись как была', () => {
  for (const cls of Object.keys(CLASS_IDS)) {
    const h0 = newHero(cls), can = ['vicious-mockery', 'fire-bolt', 'guidance'].find((id) => !D(h0).spells.some((/** @type {any} */ s) => s.id === id)) || '', own = D(h0).spellcasting[0]?.cls;
    const h = go(h0, gm('spell', can, 1), gm('spell', 'fireball', 1));
    const got = (/** @type {string} */ id) => D(h).spells.filter((/** @type {any} */ s) => s.id === id);
    const cant = got(can), ball = got('fireball');
    assert.deepEqual([cant.length, ball.length], [1, 1], cls);
    assert.deepEqual([cant[0].cls, ball[0].cls], [own, own], cls);
    assert.ok(cant[0].dc > 0 && ball[0].dc > 0, `${cls}: есть сложность`);
    assert.deepEqual(D(h).gm.map((/** @type {any} */ x) => [x.k, x.id, x.now, x.was]), [['spell', can, 1, 0], ['spell', 'fireball', 1, 0]], cls);
    // известных и подготовленных не занимает
    assert.deepEqual(D(h).spellcasting.map((/** @type {any} */ s) => [s.cantrips, s.known, s.prep]), D(h0).spellcasting.map((/** @type {any} */ s) => [s.cantrips, s.known, s.prep]), cls);
    assert.deepEqual(go(h, gm('spell', can, 0), gm('spell', 'fireball', 0)), h0, cls);
    assert.deepEqual(go(h, { t: 'gm.reset' }), h0, cls);
  }
});

test('заклинание от мастера у следопыта и барда: чужое берёт класс из списка, тратит ячейку, уровень отменяют и берут снова', () => {
  const two = go({ ...newHero('ranger'), house: { opt: { multi: true } } }, gm('cls', 'bard', 1));
  const { entry, no } = nextLevel(L, two, { id: '', cls: 'bard' });
  assert.equal(no, undefined, no);
  let h = go(two, { t: 'level.up', entry }, gm('spell', 'healing-word', 1), gm('spell', 'fireball', 1));
  const one = (/** @type {string} */ id) => D(h).spells.find((/** @type {any} */ s) => s.id === id);
  assert.equal(one('healing-word').cls, 'bard');
  assert.equal(one('fireball').cls, 'bard', 'ни у кого в списке нет: единственный, кто колдует');
  h = go(h, { t: 'cast', spell: 'healing-word', slot: 1, opts: { self: false } });
  assert.equal(h.state.slots.used[1], 1);
  h = go(h, { t: 'level.down' });
  assert.ok(one('healing-word'), 'решение мастера от уровня не зависит');
  h = go(h, { t: 'level.up', entry });
  assert.ok(one('healing-word'));
});

test('заклинание забрали и вернули: своё у класса уходит с листа, подготовка того же не дублирует', () => {
  const w = newHero('bard'), id = D(w).spells.find((/** @type {any} */ s) => s.how === 'known').id;
  const off = go(w, gm('spell', id, 0));
  assert.ok(!D(off).spells.some((/** @type {any} */ s) => s.id === id));
  assert.deepEqual(go(off, gm('spell', id, 1)), w);
  const c = newHero('cleric');
  const pre = { ...c, state: { ...c.state, prep: { cleric: ['bless'] } } };
  assert.equal(D(go({ ...c, state: { ...c.state, prep: {} } }, gm('spell', 'bless', 1))).spells.filter((/** @type {any} */ s) => s.id === 'bless').length, 1);
  assert.deepEqual(go(pre, gm('spell', 'bless', 1)), pre, 'уже подготовлено: решать нечего');
});
