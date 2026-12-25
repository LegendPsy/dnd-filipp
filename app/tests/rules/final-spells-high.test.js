// Последняя сверка правил 2014, шаг 4б: заклинания с 4 по 9 круг (Книга игрока, XGE, TCE, FTD, EGW, BMT, IDRotF).
// Каждая исправленная семья: что приложение теперь делает само. Числа и описания остальных сверены в ведомости (tests/sources/ledger).
import test from 'node:test';
import assert from 'node:assert/strict';
import { rules, D, hero, run, FIGHT, use, act, refuse } from './final-kit.js';
import { apply } from '../../engine/core/apply.js';

const NEXT = [{ t: 'turn.end' }, { t: 'turn.start' }];
/** Накладывание. @param {string} spell @param {any} [opts] @param {number} [slot] */
const cast = (spell, opts = undefined, slot = undefined) => ({ t: 'cast', spell, ...(slot ? { slot } : {}), ...(opts ? { opts } : {}) });
/** Заклинатель с подготовкой: 20 уровень, все круги. @param {string} cls @param {string[]} ids */
function prayer(cls, ids) {
  const h = hero(cls, 20, null, cls === 'wizard' ? { picks: { 'wizard-book': ids.slice() } } : {});
  h.state.prep = { [cls]: ids.slice() };
  return h;
}
const wizard = (/** @type {string[]} */ ...ids) => prayer('wizard', ids);
const on = (/** @type {any} */ h, /** @type {string} */ id) => (h.state.act || []).find((/** @type {any} */ a) => a.id === id);
const last = (/** @type {any} */ h, k = 0) => h.log[h.log.length - 1 - k];
const spell = (/** @type {string} */ id) => /** @type {any} */ (rules.spells.get(id));
const lost = (/** @type {any} */ a, /** @type {any} */ b) => a.state.hp.cur - b.state.hp.cur;
const other = (/** @type {string} */ id, /** @type {any} */ more = {}) => ({ t: 'eff.add', spell: id, ...more });

// ——— счёт внутри заклинания ———

test('Корона звёзд: семь звёзд, старшей ячейкой по две больше, последняя гасит корону', () => {
  const h = wizard('crown-of-stars');
  let r = run(h, [...FIGHT, cast('crown-of-stars', undefined, 7)]);
  assert.equal(D(r).res['crown-of-stars-shot'].left, 7);
  assert.equal(D(run(h, [cast('crown-of-stars', undefined, 9)])).res['crown-of-stars-shot'].left, 11);
  for (let i = 0; i < 7; i++) {
    assert.ok(on(r, 'crown-of-stars'), `звезда ${i + 1}`);
    r = run(r, [...NEXT, use('crown-of-stars-shot')], [10, 3, 3, 3, 3]);
  }
  assert.equal(on(r, 'crown-of-stars'), undefined);
});

test('Клетка душ: шесть раз на все четыре умения, каждое по своей цене хода', () => {
  const h = wizard('soul-cage');
  h.state.hp.cur = 20;
  let r = run(h, [cast('soul-cage', { comp: 'gm' }), use('soul-cage-life')], [5, 6]);
  assert.equal(r.state.hp.cur, 31);
  assert.equal(D(r).res['soul-cage-life'].left, 5);
  assert.equal(act(r, 'soul-cage-ask').cost, 'free');
  assert.equal(act(r, 'soul-cage-eyes').cost, 'action');
  r = run(r, [use('soul-cage-skill')]);
  assert.equal(D(r).res['soul-cage-life'].left, 4);
  assert.ok(on(r, 'soul-cage-skill'), 'преимущество на следующий бросок');
  r = run(r, [{ t: 'roll.check', ab: 'int' }], [4, 17]);
  assert.equal(last(r).total - D(r).mod.int >= 17, true, 'два к20, лучший');
  assert.equal(on(r, 'soul-cage-skill'), undefined, 'только один бросок');
  r = run(r, [use('soul-cage-ask'), use('soul-cage-ask'), use('soul-cage-eyes'), use('soul-cage-ask')]);
  assert.equal(on(r, 'soul-cage'), undefined, 'шестой раз освобождает душу');
});

test('Стена света: шесть лучей по 10 футов, потом стены и концентрации нет', () => {
  const h = wizard('wall-of-light');
  let r = run(h, [cast('wall-of-light')]);
  assert.ok(r.state.conc);
  for (let i = 0; i < 6; i++) r = run(r, [use('wall-of-light-ray')], [10, 1, 1, 1, 1]);
  assert.equal(r.state.conc ?? null, null);
  assert.equal(act(r, 'wall-of-light-ray'), undefined);
});

// ——— выбор варианта и смена его потом ———

test('Власть над водами: спасбросок и урон только у водоворота, другой эффект — действием без ячейки', () => {
  const h = prayer('cleric', ['control-water']);
  const no = refuse(h, cast('control-water'));
  assert.equal(no.need.field, 'way');
  assert.deepEqual(no.need.from, ['flood', 'part', 'redirect', 'whirlpool']);
  let r = run(h, [...FIGHT, cast('control-water', { way: 'flood' })]);
  assert.equal(r.log?.some((/** @type {any} */ e) => e.kind === 'dmg') ?? false, false, 'потоп никого не ранит');
  assert.equal(act(r, 'control-water-whirl'), undefined);
  const used = r.state.slots.used[4];
  r = run(r, [...NEXT, use('control-water-again', { way: 'whirlpool' })]);
  assert.equal(r.state.slots.used[4], used);
  assert.equal(act(r, 'control-water-whirl').save.ab, 'str');
  assert.equal(last(run(r, [use('control-water-whirl')], [5, 6])).total, 11);
});

test('Власть над ветрами: спасбросок Силы есть только у нисходящего потока', () => {
  const h = prayer('druid', ['control-winds']);
  const r = run(h, [cast('control-winds', { way: 'gusts' })]);
  assert.equal(act(r, 'control-winds-down'), undefined);
  assert.equal(act(run(r, [use('control-winds-again', { way: 'downdraft' })]), 'control-winds-down').save.ab, 'str');
});

test('Сотворение: срок зависит от материала', () => {
  const h = wizard('creation');
  for (const [way, left] of [['plant', '24 h'], ['stone', '12 h'], ['metal', '1 h'], ['gem', '10 min'], ['adamant', '1 min']]) assert.equal(on(run(h, [cast('creation', { way })]), 'creation').left, left);
});

test('Превращение камня: у каждого из трёх видов свой спасбросок', () => {
  const h = prayer('druid', ['transmute-rock']);
  const acts = (/** @type {string} */ way) => D(run(h, [cast('transmute-rock', { way })])).acts.filter((/** @type {any} */ a) => a.from === 'transmute-rock').map((/** @type {any} */ a) => [a.id, a.save.ab, a.dmg?.[0].d]);
  assert.deepEqual(acts('mud'), [['transmute-rock-stuck', 'str', undefined]]);
  assert.deepEqual(acts('ceiling'), [['transmute-rock-fall', 'dex', '4d8']]);
  assert.deepEqual(acts('rock'), [['transmute-rock-set', 'dex', undefined]]);
});

test('Символ: восемь знаков, у каждого своя кнопка; Смерть бьёт 10к10', () => {
  const h = prayer('cleric', ['symbol']);
  const saves = { death: 'con', discord: 'con', fear: 'wis', hopelessness: 'cha', insanity: 'int', pain: 'con', sleep: 'wis', stunning: 'wis' };
  for (const [way, ab] of Object.entries(saves)) {
    const list = D(run(h, [cast('symbol', { way, comp: 'gm' })])).acts.filter((/** @type {any} */ a) => a.from === 'symbol');
    assert.deepEqual(list.map((/** @type {any} */ a) => [a.id, a.save.ab]), [[`symbol-${way}`, ab]]);
    if (way === 'death') assert.deepEqual([list[0].dmg[0].d, list[0].save.half], ['10d10', true]);
  }
});

test('Ледяная сфера: метнуть сейчас или держать шар до минуты и разбить потом тем же кругом', () => {
  const h = wizard('otilukes-freezing-sphere');
  const now = run(h, [cast('otilukes-freezing-sphere', { way: 'now' }, 8)], Array(12).fill(2));
  assert.equal(last(now).total, 24, 'ячейка 8 круга: 12к6');
  assert.equal(on(now, 'otilukes-freezing-sphere'), undefined);
  const hold = run(h, [cast('otilukes-freezing-sphere', { way: 'hold' }, 8)]);
  assert.equal((hold.log || []).length, 0, 'пока урона нет');
  const boom = run(hold, [use('otilukes-freezing-sphere-throw')], Array(12).fill(3));
  assert.equal(last(boom).total, 36);
  assert.equal(on(boom, 'otilukes-freezing-sphere'), undefined);
});

test('Проклятие стихий: вид урона выбирают при накладывании, дальше он тот же', () => {
  const h = wizard('elemental-bane');
  assert.equal(refuse(h, cast('elemental-bane')).need.field, 'type');
  const r = run(h, [cast('elemental-bane', { type: 'cold' }), use('elemental-bane-more')], [1, 1]);
  assert.deepEqual(last(r).tags, ['cold']);
});

// ——— то, что бросают потом ———

test('Обессиливание лечит на половину урона; цель спаслась — 2к8, и заклинание кончилось', () => {
  const h = wizard('enervation');
  h.state.hp.cur = 20;
  const r = run(h, [...FIGHT, cast('enervation')]);
  assert.equal((r.log || []).filter((/** @type {any} */ e) => e.kind === 'dmg').length, 0, 'сначала спасбросок');
  const bad = run(r, [use('enervation-more')], [5, 5, 5, 5]);
  assert.equal(bad.state.hp.cur, 30);
  assert.equal(act(bad, 'enervation-more').cost, 'action', 'дальше действием');
  const ok = run(r, [use('enervation-saved')], [4, 5]);
  assert.equal(ok.state.hp.cur, 24);
  assert.equal(on(ok, 'enervation'), undefined);
  assert.equal(ok.state.conc ?? null, null);
});

test('Замедленный огненный шар: концентрация пропала, а взрыв остался; взорвали — больше нечем', () => {
  const h = wizard('delayed-blast-fireball');
  const r = run(h, [cast('delayed-blast-fireball', undefined, 8)]);
  const gone = run(r, [{ t: 'conc.drop' }]);
  assert.equal(on(gone, 'delayed-blast-fireball'), undefined);
  assert.equal(act(gone, 'delayed-blast-fireball-blast').dmg[0].d, '13d6', 'круг ячейки помнится');
  for (const from of [r, gone]) {
    const boom = run(from, [use('delayed-blast-fireball-blast')], Array(13).fill(1));
    assert.equal(last(boom).total, 13);
    assert.equal(act(boom, 'delayed-blast-fireball-blast'), undefined);
    assert.equal((boom.state.act || []).length, 0);
  }
});

test('Радужные брызги: сначала к8 на каждую цель, потом урон выпавшего луча', () => {
  const h = wizard('prismatic-spray');
  const r = run(h, [cast('prismatic-spray')]);
  assert.equal((r.log || []).length, 0);
  assert.equal(last(run(r, [use('prismatic-spray-ray')], [6])).total, 6);
  assert.deepEqual(last(run(r, [use('prismatic-spray-burn', { type: 'acid' })], Array(10).fill(2))).tags, ['acid']);
});

test('Быстрый колчан: бонусным действием два выстрела сверх действия «Атака»', () => {
  const h = hero('ranger', 17, null, { items: [['longbow', 'both']] });
  h.build.lv[16].picks = { ...h.build.lv[16].picks, 'ranger-spells': ['swift-quiver'] };
  let r = run(h, [...FIGHT, cast('swift-quiver'), ...NEXT, use('swift-quiver-shots')]);
  assert.equal(r.state.turn.used.grant.n, 2);
  r = run(r, [{ t: 'attack', with: 'w0', mode: 'hit' }, { t: 'attack', with: 'w0', mode: 'hit' }], [9, 9]);
  assert.equal(r.state.turn.used.action ?? 0, 0, 'действие цело');
});

test('Телекинез: проверка заклинательной характеристикой, в ход накладывания без лишнего действия', () => {
  const r = run(wizard('telekinesis'), [...FIGHT, cast('telekinesis')]);
  assert.deepEqual(act(r, 'telekinesis-grip').check, { skill: 'int', vs: 'str' });
  assert.equal(act(r, 'telekinesis-grip').cost, 'free');
  assert.equal(act(run(r, NEXT), 'telekinesis-grip').cost, 'action');
});

test('Перст смерти: убитый встаёт зомби под вашим началом', () => {
  const r = run(wizard('finger-of-death'), [cast('finger-of-death'), use('finger-of-death-zombie')], Array(7).fill(4));
  assert.deepEqual(D(r).sum.map((/** @type {any} */ s) => s.id), ['zombie']);
  assert.equal(run(r, [{ t: 'act.end', id: 'finger-of-death' }, { t: 'rest.long' }]).state.sum.length, 1, 'навсегда');
});

test('Дух смерти: жнец с классом доспеха, хитами и числом ударов от круга ячейки', () => {
  const r = run(wizard('spirit-of-death'), [cast('spirit-of-death', { comp: 'gm' }, 6)]);
  const s = D(r).sum[0];
  assert.equal(s.ac, 17, '11 + круг');
  assert.equal(s.hp.max, 60);
});

// ——— цена, которую платит сам герой ———

test('Перенос не удался: урон себе у Переносящей двери (4к6) и Телепортации (3к10)', () => {
  const h = wizard('dimension-door', 'teleport');
  const a = run(h, [cast('dimension-door')]);
  assert.equal(lost(a, run(a, [use('dimension-door-shunt')], [3, 3, 3, 3])), 12);
  const b = run(h, [cast('teleport')], [12]);
  assert.equal(last(b).total, 12, 'к100 бросается сразу');
  assert.equal(lost(b, run(b, [use('teleport-mishap')], [5, 5, 5])), 15);
});

test('Связь с иным планом: провал — 6к6 и безумие до продолжительного отдыха, хотя заклинание кончилось', () => {
  const h = wizard('contact-other-plane');
  const r = run(h, [cast('contact-other-plane')]);
  const mad = run(r, [use('contact-other-plane-mad')], Array(6).fill(2));
  assert.equal(lost(r, mad), 12);
  assert.equal(on(mad, 'contact-other-plane'), undefined);
  assert.equal(D(mad).no.action, true);
  assert.equal(D(run(mad, [{ t: 'rest.long' }])).no.action ?? false, false);
});

test('Боевое преображение: 50 временных хитов уходят с заклинанием, потом спасбросок или истощение', () => {
  const r = run(wizard('tensers-transformation'), [cast('tensers-transformation')]);
  assert.equal(r.state.hp.temp, 50);
  assert.equal(act(r, 'tensers-transformation-spent'), undefined, 'пока идёт — рано');
  const end = run(r, [{ t: 'conc.drop' }]);
  assert.equal(end.state.hp.temp, 0);
  const tired = run(end, [use('tensers-transformation-spent')]);
  assert.equal(tired.state.exh, 1);
  assert.equal(act(tired, 'tensers-transformation-spent'), undefined);
});

test('Исполнение желаний: копия заклинания даром, другое желание — расплата', () => {
  const h = wizard('wish', 'fireball', 'fire-bolt');
  assert.equal((run(h, [cast('wish', { way: 'copy' })]).state.act || []).length, 0);
  const r = run(h, [cast('wish', { way: 'other' })]);
  assert.equal(D(r).scores?.str ?? D(r).ab.str, 3);
  const hurt = run(r, [cast('fireball', undefined, 3)], [...Array(8).fill(1), 4, 5, 6]);
  assert.equal(lost(r, hurt), 15, 'по 1к10 за круг');
  const rest = run(hurt, [{ t: 'rest.long' }]);
  assert.equal(lost(rest, run(rest, [cast('fireball', undefined, 3)])), 0, 'после отдыха боли нет');
  assert.equal(D(rest).scores?.str ?? D(rest).ab.str, 3, 'слабость дольше отдыха');
});

test('Воскрешение: мёртв год и дольше — заклинатель до продолжительного отдыха не колдует', () => {
  const h = prayer('cleric', ['resurrection', 'bless']);
  assert.equal((run(h, [cast('resurrection', { way: 'fresh', comp: 'gm' })]).state.act || []).length, 0);
  const r = run(h, [cast('resurrection', { way: 'old', comp: 'gm' })]);
  assert.equal(refuse(r, cast('bless', { self: true })).need, undefined);
  assert.equal(D(run(r, [{ t: 'rest.long' }])).no.cast ?? false, false);
});

test('Слабость воскрешённого: −4 ко всем к20 и на 1 меньше с каждым продолжительным отдыхом', () => {
  const h = hero('fighter', 5);
  const base = D(h).saves.wis.v ?? D(h).saves.wis;
  const save = (/** @type {any} */ x) => D(x).saves.wis.v ?? D(x).saves.wis;
  let r = run(h, [{ t: 'eff.add', gift: 'raised-weakness', num: 4 }]);
  assert.equal(save(r), base - 4);
  for (const left of [3, 2, 1, 0]) {
    r = run(r, [{ t: 'rest.long' }]);
    assert.equal(save(r), base - left);
  }
  assert.equal((r.state.act || []).length, 0);
});

test('Облачение камня: вытолкнуло из камня — ошеломлён, заклинание кончилось', () => {
  const r = run(prayer('druid', ['investiture-of-stone']), [...FIGHT, cast('investiture-of-stone'), use('investiture-of-stone-out')]);
  assert.ok(D(r).cond.includes('stunned'));
  assert.equal(r.state.conc ?? null, null);
});

// ——— хиты, чужой облик, защита ———

test('Пир героев и Подмога: вместе с максимумом растут и текущие хиты', () => {
  const h = prayer('cleric', ['heroes-feast', 'aid']);
  h.state.hp.cur = 50;
  const max = D(h).hp.max;
  const r = run(h, [cast('heroes-feast', { self: true, comp: 'gm' })], [6, 7]);
  assert.deepEqual([D(r).hp.max, r.state.hp.cur], [max + 13, 63]);
  const a = run(h, [cast('aid', { self: true }, 4)]);
  assert.deepEqual([D(a).hp.max, a.state.hp.cur], [max + 15, 65]);
  const o = run(h, [other('heroes-feast', { way: 'n9' })]);
  assert.deepEqual([D(o).hp.max, o.state.hp.cur], [max + 9, 59]);
  assert.ok(D(o).defense.cimm.includes('frightened'));
});

test('Регенерация: по хиту в начале каждого хода', () => {
  const h = prayer('cleric', ['regenerate']);
  h.state.hp.cur = 20;
  const r = run(h, [cast('regenerate', { self: true }), ...FIGHT], [1, 1, 1, 1]);
  assert.equal(run(r, NEXT).state.hp.cur, r.state.hp.cur + 1);
});

test('Изменение формы: другой облик действием, хиты не становятся больше нынешних', () => {
  const h = prayer('druid', ['shapechange']);
  let r = run(h, [...FIGHT, cast('shapechange', { creature: 'giant-ape', comp: 'gm' }).spell && cast('shapechange', { creature: 'brown-bear', comp: 'gm' })]);
  const bear = r.state.form.hp.cur;
  assert.equal(refuse(run(r, NEXT), use('shapechange-again')).need.field, 'creature');
  r = run(r, [...NEXT, use('shapechange-again', { creature: 'mammoth' })]);
  assert.equal(r.state.form.id, 'mammoth');
  assert.equal(r.state.form.hp.cur, bear);
  assert.ok(r.state.conc, 'заклинание то же');
  r = run(r, [...NEXT, use('shapechange-again', { creature: 'rat' })]);
  assert.equal(r.state.form.hp.cur, 1, 'у крысы больше и не бывает');
});

test('Животные облики: новый зверь с полными хитами', () => {
  let r = run(prayer('druid', ['animal-shapes']), [...FIGHT, cast('animal-shapes', { self: true, creature: 'rat' }), ...NEXT]);
  r = run(r, [use('animal-shapes-again', { creature: 'brown-bear' })]);
  assert.equal(r.state.form.hp.cur, D(r).form?.hp?.max ?? 34);
});

test('Множественное превращение: зверь не сильнее половины уровня, хиты зверя сверху', () => {
  const h = hero('fighter', 9);
  const no = refuse(h, other('mass-polymorph'));
  assert.ok(no.need.from.every((/** @type {string} */ id) => /** @type {any} */ (rules.creatures.get(id)).cr <= 4));
  const r = run(h, [other('mass-polymorph', { creature: 'brown-bear' }), { t: 'hp.damage', n: 40 }]);
  assert.equal(r.state.form ?? null, null);
  assert.equal(lost(h, r), 6);
});

test('Круг силы: спасся — урона нет, провалил — весь; преимущество и против магических эффектов', () => {
  const h = hero('paladin', 17);
  h.state.prep = { paladin: ['circle-of-power'] };
  const r = run(h, [cast('circle-of-power')]);
  assert.equal(lost(r, run(r, [{ t: 'hp.damage', n: 20, dex: 'ok' }])), 0);
  assert.equal(lost(r, run(r, [{ t: 'hp.damage', n: 20, dex: 'fail' }])), 20);
  assert.ok(spell('circle-of-power').eff.mods.some((/** @type {any} */ m) => m.if === 'vs:magic'));
});

test('Тень преисподней прячет: атаки по вам с помехой', () => {
  const eff = spell('shadow-of-moil').eff.mods.map((/** @type {any} */ m) => m.k);
  assert.ok(eff.includes('dis.attacked') && eff.includes('adv.attack'));
});

// ——— на меня наложили ———

test('На герое: Слабоумие, Слово силы: боль, болезни Заражения, Смятение и Обет', () => {
  const h = hero('wizard', 9);
  const dumb = D(run(h, [other('feeblemind')]));
  assert.deepEqual([(dumb.scores ?? dumb.ab).int, (dumb.scores ?? dumb.ab).cha], [1, 1]);
  assert.equal(D(run(h, [other('power-word-pain')])).speed.walk, 10);
  const ill = refuse(h, other('contagion')).need.from;
  assert.equal(ill.length, 7);
  assert.ok(D(run(h, [other('contagion', { way: 'blinding' })])).cond.includes('blinded'));
  assert.ok(D(run(h, [other('contagion', { way: 'fresh' })])).cond.includes('poisoned'));
  const mix = run(h, [other('confusion'), use('confusion-behaviour')], [8]);
  assert.equal(last(mix).total, 8);
  const vow = run(h, [other('geas')]);
  assert.ok(D(vow).cond.includes('charmed'));
  assert.equal(lost(vow, run(vow, [use('geas-mine')], [2, 2, 2, 2, 2])), 10);
});

test('Фальшивый двойник: смотрите его глазами — вокруг себя слепы и глухи; уходит вместе с заклинанием', () => {
  const r = run(wizard('mislead'), [cast('mislead'), use('mislead-senses')]);
  assert.ok(D(r).cond.includes('blinded'));
  assert.equal(D(run(r, [{ t: 'conc.drop' }])).cond.includes('blinded'), false);
  const far = run(wizard('project-image'), [cast('project-image', { comp: 'gm' }), use('project-image-senses')]);
  assert.ok(D(far).cond.includes('deafened'));
  assert.equal(D(run(far, [{ t: 'conc.drop' }])).cond.includes('deafened'), false);
});

test('Гомункул: до половины костей хитов ему, на выпавшее ваш максимум меньше до конца следующего продолжительного отдыха', () => {
  const h = wizard('create-homunculus');
  const r = run(h, [cast('create-homunculus', { comp: 'gm' })]);
  const max = D(r).hp.max;
  assert.equal(refuse(r, use('create-homunculus-share', { n: 11 })).code ?? 'bad', 'bad');
  const s = run(r, [use('create-homunculus-share', { n: 3 })], [4, 4, 4]);
  const n = 12 + 3 * D(r).mod.con;
  assert.deepEqual([D(s).hp.max, D(s).sum[0].hp.max, D(s).sum[0].hp.cur], [max - n, 5 + n, 5 + n]);
  const rest = run(s, [{ t: 'rest.long' }]);
  assert.deepEqual([rest.state.hp.cur, D(rest).sum[0].hp.max, D(rest).sum[0].hp.cur], [max, 5, 5]);
  const dead = run(s, [{ t: 'summon.end', uid: 's1' }]);
  assert.equal(D(dead).hp.max, max);
  assert.equal((dead.state.act || []).length, 0);
});

test('Маген: максимум хитов меньше на показатель опасности вида, навсегда и за каждого', () => {
  const h = wizard('create-magen');
  const max = D(h).hp.max;
  const r = run(h, [cast('create-magen', { way: 'galvan', comp: 'gm' }), { t: 'rest.long' }, cast('create-magen', { way: 'hypnos', comp: 'gm' }), { t: 'rest.long' }]);
  assert.deepEqual([D(r).hp.max, r.state.hp.cur], [max - 4, max - 4]);
});

test('Кончилась Подмога: текущие хиты не выше прежнего максимума', () => {
  const h = prayer('cleric', ['aid']);
  const r = run(h, [cast('aid', { self: true }), { t: 'act.end', id: 'aid' }]);
  assert.equal(r.state.hp.cur, D(h).hp.max);
});

// ——— записи данных ———

test('Материалы и сроки: кинжал гомункула не тратится, спасброски «потом» не просят при накладывании', () => {
  assert.equal(spell('create-homunculus').mat.eat, undefined);
  for (const id of ['magic-jar', 'hallow', 'antipathy-sympathy', 'contagion']) {
    assert.equal(spell(id).save, undefined, id);
    assert.ok(spell(id).later.save, id);
  }
  assert.equal(spell('evards-black-tentacles').zone, true, 'урон только вошедшим и начавшим ход');
  assert.equal(apply(wizard('time-stop'), cast('time-stop'), rules, { src: () => 2 }).hero.log.at(-1).total, 4, '1к4 + 1 хода');
});
