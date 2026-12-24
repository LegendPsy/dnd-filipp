// Умения ПОСЛЕ броска урона или лечения (проверка механик, пункт 4): offers(hero, {t: 'my-dmg' | 'my-heal', rolls, spell, slot})
// и команда use, которую нажимает игрок под итогом броска. Главное: ресурс тратится один раз и когда нужно, бросок меняется
// по правилам, а урон, уже отнятый у целей, и лечение, уже прибавленное, поправляются на разницу сами.
// Правила PHB 2014: «Разрушительный гнев» (жрец Бури), «Разрушительные заклинания» (чародей дикой магии 18);
// XGE: «Усиленное лечение» (Божественная душа), «Всплеск мощи» (Военная магия); PHB «Мрачная жатва» (Некромантия);
// TCE: «Чаша звёзд», «Усиленная связь» (Круг Дикого Огня); VRGR «Спиритическая фокусировка».
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { makeRules } from '../../engine/format/check.js';
import { checkHero } from '../../engine/format/hero.js';
import { apply } from '../../engine/core/apply.js';
import { offers } from '../../engine/core/offers.js';
import { standInBundle, walk } from '../rules/helpers.js';

const bundle = standInBundle();
const rules = makeRules(bundle);

/** @param {string} sub @param {string} cls @param {number} L */
function at(sub, cls, L) {
  /** @type {any} */
  let h = null;
  walk(sub, bundle, (l, x) => { if (l === L) h = structuredClone(x); }, cls);
  return h;
}

/** Команда; отказ — ошибка теста. k — что выпадает на каждой кости (k + 1). @param {any} h @param {any} cmd @param {number} [k] */
function run(h, cmd, k = 0) {
  const r = apply(h, cmd, rules, { src: () => k });
  assert.equal(r.no ?? null, null, `${cmd.t} ${cmd.act || cmd.spell || ''}: ${r.no?.n}`);
  return r;
}
/** Несколько команд подряд. @param {any} h @param {any[]} cmds */
const all = (h, cmds) => cmds.reduce((x, c) => run(x, c).hero, h);
/** @param {any} res @param {string} id */
const find = (res, id) => res.list.find((/** @type {any} */ o) => o.id === id);
const hp = (/** @type {any} */ h) => h.state.foes.map((/** @type {any} */ f) => f.hp.cur);
const ok = (/** @type {any} */ h) => assert.deepEqual(checkHero(h, rules).filter((/** @type {string} */ x) => !x.startsWith('state.prep') && !x.startsWith('state.book')), []);

test('Разрушительный гнев: Волна грома по максимуму за Божественный канал; хиты целей поправлены, спасшейся — половина', () => {
  const base = all(at('tempest-domain', 'cleric', 3), [{ t: 'fight.start' }, { t: 'foe.add', count: 2, hp: 40, ac: 12 }, { t: 'turn.start' }]);
  // 2к8 звука, на костях по 3: 6; f1 провалила (−6), f2 спаслась (−3)
  const cast = run(base, { t: 'cast', spell: 'thunderwave', slot: 1, opts: { foes: ['f1', 'f2'], saves: { f1: 'fail', f2: 'ok' } } }, 2);
  assert.deepEqual(hp(cast.hero), [34, 37]);
  const ev = { t: 'my-dmg', rolls: cast.out.cast.rolls, spell: 'thunderwave', slot: 1 };
  const o = find(offers(cast.hero, ev, rules), 'destructive-wrath');
  assert.equal(o.can, true);
  const r = run(cast.hero, o.cmd);
  // по максимуму: 16; f1 — 16, f2 — 8
  assert.deepEqual([r.out.after.was, r.out.after.total], [6, 16]);
  assert.deepEqual(hp(r.hero), [24, 32]);
  assert.equal(r.hero.state.res['channel-divinity'], 1, 'Божественный канал потрачен один раз');
  ok(r.hero);
  // второй раз к тому же броску менять нечего; к новому броску канала уже нет — подсказка, когда он вернётся
  assert.equal(find(offers(r.hero, ev, rules), 'destructive-wrath').no.code, 'max');
  const cast2 = run(all(r.hero, [{ t: 'turn.end' }, { t: 'turn.start' }]), { t: 'cast', spell: 'thunderwave', slot: 1, opts: { foes: ['f1'], saves: { f1: 'fail' } } }, 2);
  const no = find(offers(cast2.hero, { ...ev, rolls: cast2.out.cast.rolls }, rules), 'destructive-wrath');
  assert.equal(no.can, false);
  assert.match(no.no.n, /отдых/);
});

test('Разрушительный гнев не к месту: дробящий удар булавой — не предлагается', () => {
  const h = all(at('tempest-domain', 'cleric', 3), [{ t: 'fight.start' }, { t: 'turn.start' }]);
  h.bag.items = [...h.bag.items.filter((/** @type {any} */ x) => x.eq !== 'main' && x.eq !== 'both'), { uid: 'w-mace', id: 'mace', eq: 'main' }];
  const hit = run(h, { t: 'attack', with: 'w-mace', mode: 'dmg' }, 2);
  const ev = { t: 'my-dmg', rolls: hit.out.dmg, with: 'w-mace' };
  assert.equal(find(offers(hit.hero, ev, rules), 'destructive-wrath'), undefined);
});

test('Усиленное лечение: 1 единица чародейства, переброс костей ниже среднего, хиты героя поправлены; раз в ход', () => {
  const h = at('divine-soul', 'sorcerer', 6);
  h.state.hp.cur = 5;
  const base = all(h, [{ t: 'fight.start' }, { t: 'turn.start' }]);
  // 1к8 + 3, на кости 1: 4 хита
  const cast = run(base, { t: 'cast', spell: 'cure-wounds', slot: 1, opts: { self: true } }, 0);
  assert.equal(cast.hero.state.hp.cur, 9);
  const ev = { t: 'my-heal', rolls: cast.out.cast.rolls, spell: 'cure-wounds', slot: 1 };
  const o = find(offers(cast.hero, ev, rules), 'empowered-healing');
  assert.deepEqual(o.cmd.opts.dice, [0]);
  const r = run(cast.hero, o.cmd, 7);
  // переброс: 8 + 3 = 11, герою ещё 7
  assert.deepEqual([r.out.after.was, r.out.after.total, r.out.after.self], [4, 11, 7]);
  assert.equal(r.hero.state.hp.cur, 16);
  assert.equal(r.hero.state.res['sorcery-points'], 1);
  ok(r.hero);
  const again = find(offers(r.hero, ev, rules), 'empowered-healing');
  assert.equal(again.can, false);
});

test('Усиленное лечение упёрлось в максимум хитов: переброс вверх не лечит сверх максимума, вниз — снимает лишнее', () => {
  const h = at('divine-soul', 'sorcerer', 6);
  const max = h.state.hp.cur;
  h.state.hp.cur = max - 2;
  // 1к8 + 3, на кости 4: 7, но прибавилось только 2
  const cast = run(h, { t: 'cast', spell: 'cure-wounds', slot: 1, opts: { self: true } }, 3);
  assert.equal(cast.hero.state.hp.cur, max);
  const up = run(cast.hero, { t: 'use', act: 'empowered-healing', opts: { roll: cast.out.cast.rolls[0], dice: [0] } }, 7);
  assert.equal(up.hero.state.hp.cur, max);
  // герой был на 1 хите, вылечился на 4 + 3 = 7; переброс выпал 1: итог 4 — снимаются 3
  const low = structuredClone(h);
  low.state.hp.cur = 1;
  const c2 = run(low, { t: 'cast', spell: 'cure-wounds', slot: 1, opts: { self: true } }, 3);
  const down = run(c2.hero, { t: 'use', act: 'empowered-healing', opts: { roll: c2.out.cast.rolls[0], dice: [0] } }, 0);
  assert.equal(down.hero.state.hp.cur, 5);
});

test('Разрушительные заклинания: на кости максимум — ещё такая же кость; нет максимума — подсказка; раз в ход', () => {
  // «Адское возмездие» к10 огня, на всех костях по 10
  const cast = run(at('wild-magic', 'sorcerer', 18), { t: 'cast', spell: 'hellish-rebuke', slot: 1 }, 9);
  const ev = { t: 'my-dmg', rolls: cast.out.cast.rolls, spell: 'hellish-rebuke', slot: 1 };
  const o = find(offers(cast.hero, ev, rules), 'spell-bombardment');
  assert.equal(o.can, true);
  const r = run(cast.hero, o.cmd, 9);
  assert.equal(r.out.after.was % 10, 0);
  assert.equal(r.out.after.total, r.out.after.was + 10, 'ещё одна к10, выпало 10');
  assert.equal(find(offers(r.hero, ev, rules), 'spell-bombardment').can, false, 'раз в ход');
  // на костях по 3 — максимума нет
  const low = run(at('wild-magic', 'sorcerer', 18), { t: 'cast', spell: 'hellish-rebuke', slot: 1 }, 2);
  const no = find(offers(low.hero, { ...ev, rolls: low.out.cast.rolls }, rules), 'spell-bombardment');
  assert.equal(no.no.code, 'no-max');
  assert.match(no.no.n, /наибольшее число/);
});

test('Всплеск мощи: всплеск тратится, половина уровня волшебника силовым полем той же цели; раз в ход', () => {
  const h = at('war-magic', 'wizard', 6);
  h.state.book = { wizard: ['fireball'] };
  h.state.prep = { wizard: ['fireball'] };
  // всплески копят: в записи накопленное лежит с минусом
  h.state.res = { ...(h.state.res || {}), 'power-surge': -2 };
  const base = all(h, [{ t: 'fight.start' }, { t: 'foe.add', count: 1, hp: 60, ac: 12 }, { t: 'turn.start' }]);
  // 8к6 по 3 = 24
  const cast = run(base, { t: 'cast', spell: 'fireball', slot: 3, opts: { foes: ['f1'], saves: { f1: 'fail' } } }, 2);
  assert.deepEqual(hp(cast.hero), [36]);
  const ev = { t: 'my-dmg', rolls: cast.out.cast.rolls, spell: 'fireball', slot: 3 };
  const r = run(cast.hero, find(offers(cast.hero, ev, rules), 'power-surge').cmd);
  // волшебник 6: +3 силового поля
  assert.equal(r.out.after.extra, 3);
  assert.deepEqual(hp(r.hero), [33]);
  assert.equal(r.hero.state.res['power-surge'], -1);
  const again = find(offers(r.hero, ev, rules), 'power-surge');
  assert.equal(again.no.code, 'once');
  ok(r.hero);
});

test('Мрачная жатва: заклинание 2 круга убило существо — 4 хита; спросить, что убило; заговор — не к месту', () => {
  const h = at('school-of-necromancy', 'wizard', 3);
  h.state.book = { wizard: ['burning-hands'] };
  h.state.prep = { wizard: ['burning-hands'] };
  h.state.hp.cur = 3;
  const cast = run(h, { t: 'cast', spell: 'burning-hands', slot: 2 }, 2);
  const o = find(offers(cast.hero, { t: 'my-dmg', rolls: cast.out.cast.rolls, spell: 'burning-hands', slot: 2 }, rules), 'grim-harvest');
  assert.match(o.ask.join(' '), /убито/);
  const r = run(cast.hero, o.cmd);
  assert.equal(r.out.after.heal, 4);
  assert.equal(r.hero.state.hp.cur, 7);
});

test('Чаша звёзд: только в облике Чаши, после лечения ячейкой — ещё 1к8 + Мудрость себе; облик тратит Дикий облик', () => {
  const h = at('circle-of-stars', 'druid', 2);
  h.state.prep = { druid: ['cure-wounds'] };
  h.state.hp.cur = 2;
  const cast = run(h, { t: 'cast', spell: 'cure-wounds', slot: 1, opts: { self: true } }, 0);
  const ev = { t: 'my-heal', rolls: cast.out.cast.rolls, spell: 'cure-wounds', slot: 1 };
  assert.equal(find(offers(cast.hero, ev, rules), 'starry-chalice-heal'), undefined, 'вне облика Чаши не предлагается');
  const inForm = run(h, { t: 'use', act: 'starry-form-chalice' });
  const cast2 = run(inForm.hero, { t: 'cast', spell: 'cure-wounds', slot: 1, opts: { self: true } }, 0);
  const o = find(offers(cast2.hero, { ...ev, rolls: cast2.out.cast.rolls }, rules), 'starry-chalice-heal');
  assert.equal(o.can, true);
  const before = cast2.hero.state.hp.cur;
  const r = run(cast2.hero, { ...o.cmd, opts: { ...o.cmd.opts, self: true } }, 3);
  // 1к8 (4) + Мудрость
  assert.ok(r.hero.state.hp.cur > before + 3);
});

test('Усиленная связь: пока дух Дикого огня призван — +1к8 к лечению, к одному броску один раз', () => {
  const h = at('circle-of-wildfire', 'druid', 6);
  h.state.prep = { druid: ['cure-wounds'] };
  h.state.hp.cur = 2;
  const cast0 = run(h, { t: 'cast', spell: 'cure-wounds', slot: 1, opts: { self: true } }, 0);
  assert.equal(find(offers(cast0.hero, { t: 'my-heal', rolls: cast0.out.cast.rolls, spell: 'cure-wounds', slot: 1 }, rules), 'enhanced-bond-heal'), undefined);
  const spirit = run(h, { t: 'use', act: 'summon-wildfire-spirit' }, 0);
  const cast = run(spirit.hero, { t: 'cast', spell: 'cure-wounds', slot: 1, opts: { self: true } }, 0);
  const ev = { t: 'my-heal', rolls: cast.out.cast.rolls, spell: 'cure-wounds', slot: 1 };
  const was = cast.hero.state.hp.cur;
  const r = run(cast.hero, find(offers(cast.hero, ev, rules), 'enhanced-bond-heal').cmd, 4);
  assert.equal(r.out.after.add, 5);
  assert.equal(r.hero.state.hp.cur, was + 5);
  assert.equal(find(offers(r.hero, ev, rules), 'enhanced-bond-heal').no.code, 'once');
});
