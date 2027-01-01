// Последняя сверка подклассов (шаг 3в): жрец, волшебник, колдун, чародей, бард, друид. То, что нашлось и исправлено.
// Числа из книг, страницы — английских изданий 2014.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { D, FIGHT, act, hero, refuse, row, rules, run, use } from './final-kit.js';

const eff = (/** @type {any} */ h, /** @type {string} */ id) => (h.state.act || []).find((/** @type {any} */ a) => a.id === id);
const last = (/** @type {any} */ h) => h.log.at(-1);
const NEXT = [{ t: 'turn.end' }, { t: 'turn.start' }];
/** Лист с этими заговорами или книгой: выборы первых уровней. @param {any} h @param {Record<number, Record<string, string[]>>} by */
const learn = (h, by) => { for (const [lv, p] of Object.entries(by)) Object.assign(h.build.lv[+lv - 1].picks, p); return h; };
const ac = (/** @type {any} */ h) => D(h).ac.v ?? D(h).ac;

test('жрец. Путь в могилу (XGE 20): следующий попавший удар по цели идёт с уязвимостью ко всему урону, один раз', () => {
  const base = run(hero('cleric', 17, 'grave-domain', { items: [['mace', 'main']] }), [...FIGHT, { t: 'foe.add', n: 'Орк', hp: 90 }]);
  const hit = { t: 'attack', with: 'mace', mode: 'dmg', foe: 'f1' };
  const one = run(base, [use('path-to-the-grave', { foe: 'f1' })]);
  assert.equal(one.state.foes[0].cond?.length ?? 0, 0);
  const hp = (/** @type {any} */ h) => 90 - (h.state.foes[0].hp.cur ?? h.state.foes[0].hp);
  const plain = hp(run(base, [hit], [4]));
  const cursed = run(one, [hit], [4]);
  assert.equal(hp(cursed), plain * 2);
  assert.equal(hp(run(cursed, [...NEXT, hit], [4])) - plain * 2, plain, 'второй удар обычный');
});

test('жрец. Хранитель душ (XGE 20): хиты по числу Костей хитов врага, раз до начала вашего следующего хода', () => {
  const h = hero('cleric', 17, 'grave-domain');
  h.state.hp.cur = 10;
  assert.ok(!D(h).problems.some((/** @type {string} */ x) => x.includes('keeper-of-souls')), 'до ответа, сколько костей, ошибки счёта нет');
  const r = run(h, [...FIGHT, use('keeper-of-souls', { n: 12, self: true })]);
  assert.equal(r.state.hp.cur, 22);
  refuse(r, use('keeper-of-souls', { n: 3, self: true }));
  assert.equal(run(r, [...NEXT, use('keeper-of-souls', { n: 3, self: true })]).state.hp.cur, 25);
});

test('жрец. Боевой священник (PHB 63): бонусная атака только после действия «Атака»', () => {
  const h = run(hero('cleric', 6, 'war-domain', { items: [['mace', 'main']] }), FIGHT);
  refuse(h, use('war-priest'));
  assert.ok(run(h, [{ t: 'attack', with: 'mace', mode: 'hit' }, use('war-priest')], [10]));
});

test('жрец. Благословение кузни (XGE 18): +1 к оружию или к доспеху сами входят в числа, до конца продолжительного отдыха', () => {
  const h = hero('cleric', 2, 'forge-domain', { items: [['mace', 'main'], ['chain-mail', 'armor']] });
  const w = run(h, [use('blessing-of-the-forge', { uid: 'w0', self: true })]);
  assert.equal(row(w, 'w0').hit, row(h, 'w0').hit + 1);
  refuse(w, use('blessing-of-the-forge-armor', { self: true }));
  const a = run(h, [use('blessing-of-the-forge-armor', { self: true })]);
  assert.equal(ac(a), ac(h) + 1);
  assert.equal(ac(run(a, [{ t: 'rest.long' }])), ac(h));
});

test('жрец. Знание веков (PHB 59): владение выбранным навыком на 10 минут, своё владение не предлагается', () => {
  const h = hero('cleric', 2, 'knowledge-domain', { picks: { 'cleric-skills': ['history', 'religion'] } });
  assert.equal(D(h).skills.stealth.prof, 0);
  const no = refuse(h, use('knowledge-of-the-ages'));
  for (const s of Object.keys(D(h).skills)) assert.equal(no.need.from.includes(s), !D(h).skills[s].prof, s);
  const r = run(h, [use('knowledge-of-the-ages', { way: 'stealth' })]);
  assert.equal(D(r).skills.stealth.v, D(h).skills.stealth.v + D(h).pb);
});

test('жрец. Чтение мыслей (PHB 59): «Внушение» без ячейки только пока читаете; устояла — на неё до продолжительного отдыха нельзя', () => {
  const h = hero('cleric', 6, 'knowledge-domain');
  const free = (/** @type {any} */ x) => D(x).spells.some((/** @type {any} */ s) => s.id === 'suggestion' && s.how === 'innate');
  assert.ok(!free(h));
  const got = run(h, [use('read-thoughts', { foe: 'new', saves: { f1: 'fail' } })]);
  assert.ok(free(got));
  const ok = run(h, [use('read-thoughts', { foe: 'new', saves: { f1: 'ok' } })]);
  assert.ok(!eff(ok, 'read-thoughts'));
  ok.state.res = {};
  refuse(ok, use('read-thoughts', { foe: 'f1' }));
});

test('жрец. Неотвратимое разрушение (DMG 97): сопротивление цели не мешает только магии жреца и Касанию смерти', () => {
  const h = hero('cleric', 6, 'death-domain', { items: [['mace', 'main']] });
  const base = run(h, [...FIGHT, { t: 'foe.add', n: 'Тень', hp: 90 }, { t: 'foe.set', foe: 'f1', res: ['necro', 'blunt'] }]);
  const lost = (/** @type {any} */ x) => 90 - (x.state.foes[0].hp.cur ?? x.state.foes[0].hp);
  // булава 4 + 2 = 6, пополам 3; Касание смерти 5 + 2 × 6 = 17 целиком
  assert.equal(lost(run(base, [{ t: 'attack', with: 'mace', mode: 'dmg', foe: 'f1', add: [{ act: 'touch-of-death' }] }], [4])), 3 + 17);
});

test('волшебник. Гипнотический взгляд (PHB 117): держится действием каждый ход, потом на эту цель нельзя до отдыха', () => {
  const h = run(hero('wizard', 14, 'school-of-enchantment'), [...FIGHT, use('hypnotic-gaze', { foe: 'new', saves: { f1: 'fail' } })]);
  assert.ok(eff(h, 'hypnotic-gaze'));
  const kept = run(h, [...NEXT, use('hypnotic-gaze-hold')]);
  assert.ok(eff(run(kept, NEXT), 'hypnotic-gaze'), 'продлён до конца следующего хода');
  const gone = run(h, [...NEXT, ...NEXT]);
  assert.ok(!eff(gone, 'hypnotic-gaze'), 'без действия кончился');
  refuse(gone, use('hypnotic-gaze', { foe: 'f1', saves: { f1: 'fail' } }));
});

test('волшебник. Перевёртыш (PHB 119): «Превращение» без ячейки только в зверя с опасностью не выше 1', () => {
  const h = hero('wizard', 14, 'school-of-transmutation');
  const need = refuse(h, { t: 'cast', spell: 'polymorph', via: 'res', opts: { self: true } }).need;
  assert.ok(need.from.includes('brown-bear'));
  for (const id of need.from) assert.ok(rules.creatures.get(id).cr <= 1, `${id}: опасность ${rules.creatures.get(id).cr}`);
});

test('волшебник. Камень преобразования (PHB 119): свойство меняется с заклинанием, а «Гений преобразования» камень разрушает', () => {
  const h = hero('wizard', 14, 'school-of-transmutation', { picks: { 'transmuters-stone': ['stone-darkvision'] } });
  const fast = run(h, [use('transmuters-stone', { way: 'speed' })]);
  assert.equal(D(fast).speed.walk, D(h).speed.walk + 10);
  fast.state.hp.cur = 5;
  const heal = run(fast, [use('master-transmuter-panacea', { self: true })]);
  assert.equal(heal.state.hp.cur, D(h).hp.max, 'Панацея: все хиты');
  assert.equal(D(heal).speed.walk, D(h).speed.walk, 'камня больше нет');
  refuse(heal, use('master-transmuter-youth', { self: true }));
});

test('волшебник. Песнь клинка (TCE 76): Интеллект к КД и к концентрации; заговор вместо одной из двух атак', () => {
  const h = learn(hero('wizard', 6, 'bladesinging', { items: [['rapier', 'main']], score: { int: 18 } }), { 1: { 'wizard-cantrips': ['fire-bolt'] } });
  const int = D(h).mod.int;
  const s = run(h, [...FIGHT, use('bladesong')]);
  assert.equal(ac(s), ac(h) + int);
  const hit = { t: 'attack', with: 'rapier', mode: 'hit' };
  const mix = run(s, [{ t: 'cast', spell: 'fire-bolt' }, hit], [10, 10]);
  assert.equal(refuse(mix, hit).code !== undefined, true, 'третьего удара нет');
  refuse(run(s, [hit, { t: 'cast', spell: 'fire-bolt' }], [10, 10]), { t: 'cast', spell: 'fire-bolt' });
});

test('волшебник. Магическое отражение (XGE 59): до конца следующего хода только заговоры', () => {
  const h = learn(hero('wizard', 14, 'war-magic'), { 1: { 'wizard-cantrips': ['fire-bolt'], 'wizard-spellbook': ['shield'] } });
  h.state.prep = { wizard: ['shield'] };
  const r = run(h, [{ t: 'fight.start' }, use('arcane-deflection'), { t: 'turn.start' }]);
  refuse(r, { t: 'cast', spell: 'shield', slot: 1 });
  assert.ok(run(r, [{ t: 'cast', spell: 'fire-bolt' }], [10]));
  assert.ok(!eff(run(r, NEXT), 'arcane-deflection'));
});

test('волшебник. Единение с не-жизнью (PHB 119): истощение не режет максимум хитов', () => {
  const h = hero('wizard', 10, 'school-of-necromancy');
  const max = D(h).hp.max;
  h.state.exh = 4;
  assert.equal(D(h).hp.max, max);
  const other = hero('wizard', 10, 'school-of-evocation');
  other.state.exh = 4;
  assert.ok(D(other).hp.max < max);
});

test('волшебник. Пробуждённая книга (TCE 77): вид урона только из заклинаний книги круга ячейки', () => {
  const h = learn(hero('wizard', 5, 'order-of-scribes'), { 3: { 'wizard-spellbook': ['scorching-ray', 'misty-step'] }, 4: { 'wizard-spellbook': ['shatter', 'melfs-acid-arrow'] }, 5: { 'wizard-spellbook': ['fireball', 'lightning-bolt'] } });
  h.state.prep = { wizard: ['fireball', 'scorching-ray'] };
  const cast = (/** @type {string} */ spell, /** @type {number} */ slot, /** @type {any} */ o = {}) => ({ t: 'cast', spell, slot, opts: { with: ['awakened-type'], ...o } });
  assert.deepEqual(refuse(h, cast('fireball', 3)).need.from, ['elec'], '3 круг книги: молния');
  assert.ok(last(run(h, [cast('fireball', 3, { to: 'elec' })])).tags.includes('elec'));
  const ray = run(h, [cast('scorching-ray', 2, { to: 'snd' }), { t: 'attack', with: 'scorching-ray', mode: 'dmg', slot: 2 }]);
  assert.ok(last(ray).tags.includes('snd'), 'у лучей вид урона ждёт броска урона');
});

test('волшебник. Единство со словом (TCE 78): только пока разум книги вызван, урона нет вовсе', () => {
  const h = hero('wizard', 14, 'order-of-scribes');
  const hit = { t: 'hp.damage', n: 30, dodge: true, by: 'one-with-the-word' };
  refuse(h, hit);
  assert.equal(run(h, [use('manifest-mind'), hit], [2, 3, 4]).state.hp.cur, h.state.hp.cur);
});

test('колдун. Малое желание и Некротическая оболочка (TCE 74, VRGR 30): вернутся через выпавшие 1к4 продолжительных отдыха', () => {
  let h = run(hero('warlock', 14, 'genie'), [use('limited-wish')], [3]);
  assert.match(refuse(h, use('limited-wish')).n, /3 продолжительных отдыха/);
  h = run(h, [{ t: 'rest.long' }, { t: 'rest.long' }]);
  refuse(h, use('limited-wish'));
  assert.ok(run(h, [{ t: 'rest.long' }, use('limited-wish')], [1]));
  assert.equal(rules.acts.get('necrotic-husk')?.a.use.rests, '1d4');
});

test('колдун. Воин проклятий (XGE 55): Харизма у выбранного оружия, двуручное выбрать нельзя', () => {
  const h = hero('warlock', 3, 'hexblade', { score: { cha: 18, str: 10, dex: 10 }, items: [['handaxe', 'main'], ['greatsword']] });
  const r = run(h, [use('hex-warrior', { uid: 'w0' })]);
  assert.equal(row(r, 'w0').hit, D(h).mod.cha + D(h).pb);
  refuse(h, use('hex-warrior', { uid: 'w1' }));
});

test('колдун. Тронутый могилой (VRGR 30): весь урон удара некротический, в Облике ужаса ещё одна такая же кость', () => {
  const h = run(hero('warlock', 6, 'undead', { items: [['mace', 'main']] }), [...FIGHT, { t: 'foe.add', n: 'Орк', hp: 50 }, { t: 'foe.set', foe: 'f1', res: ['blunt'] }]);
  const lost = (/** @type {any} */ x) => 50 - (x.state.foes[0].hp.cur ?? x.state.foes[0].hp);
  const hit = (/** @type {string[]} */ ...add) => ({ t: 'attack', with: 'mace', mode: 'dmg', foe: 'f1', add: add.map((a) => ({ act: a })) });
  assert.equal(lost(run(h, [hit()], [4])), 3, 'дробящий пополам');
  assert.equal(lost(run(h, [hit('grave-touched')], [4])), 6, 'некротический целиком');
  assert.equal(lost(run(h, [use('form-of-dread'), hit('grave-touched-dread')], [1, 4, 5])), 11);
});

test('колдун. Энтропийная защита и Фейское присутствие (PHB 109–110): преимущество следующей атаки; одно состояние на всех', () => {
  const h = hero('warlock', 6, 'great-old-one', { items: [['mace', 'main']] });
  const r = run(h, [...FIGHT, use('entropic-ward'), use('entropic-ward-strike', { foe: 'new' }), { t: 'attack', with: 'mace', mode: 'hit', foe: 'f1' }], [3, 15]);
  assert.equal(last(r).total, 15 + row(h, 'w0').hit, 'из 3 и 15 взято 15');
  assert.deepEqual(refuse(hero('warlock', 1, 'archfey'), use('fey-presence')).need.from, ['charmed', 'frightened']);
});

test('колдун. Среди мёртвых (SCAG 139): устоявшая нежить сутки невосприимчива', () => {
  const h = run(hero('warlock', 1, 'undying'), [use('among-the-dead', { foe: 'new', saves: { f1: 'ok' } })]);
  refuse(h, use('among-the-dead', { foe: 'f1' }));
});

test('бард. Истории с того света (TCE 29): выпавший рассказ становится кнопкой действием, расскажете — уходит', () => {
  const h = hero('bard', 6, 'spirits', { items: [['mace', 'main']] });
  const got = run(h, [...FIGHT, use('tales-from-beyond')], [6]);
  assert.equal(act(got, 'tale-6').cost, 'action');
  assert.ok(!act(got, 'tale-5'), 'невыпавшего нет');
  const told = run(got, [use('tale-6', { self: true })], [5]);
  assert.equal(told.state.hp.temp, 5 + 6, 'кость + уровень барда');
  assert.equal(ac(told), ac(h) + 1);
  assert.equal(D(told).speed.walk, D(h).speed.walk + 10);
  assert.ok(!act(told, 'tale-6'));
});

test('бард. Мистическая связь (TCE 29): с 14 уровня две кости рассказа, строка на выбор', () => {
  const h = run(hero('bard', 14, 'spirits'), [use('tales-from-beyond')], [8, 3]);
  assert.deepEqual(eff(h, 'tales-from-beyond').opts.rows, ['tale-8', 'tale-3']);
});

test('бард. Боевая магия (PHB 55): удар бонусным действием только после заклинания барда действием', () => {
  const h = learn(hero('bard', 14, 'valor', { items: [['mace', 'main']] }), { 1: { 'bard-cantrips': ['vicious-mockery'] } });
  refuse(run(h, FIGHT), use('battle-magic'));
  assert.ok(run(h, [...FIGHT, { t: 'cast', spell: 'vicious-mockery' }, use('battle-magic'), { t: 'attack', with: 'mace', mode: 'hit' }], [10]));
});

test('бард. Мантия величия (XGE 14): первый «Приказ» в том же бонусном действии, потом каждый ход бонусным', () => {
  const h = run(hero('bard', 6, 'glamour'), [...FIGHT, use('mantle-of-majesty')]);
  assert.equal(act(h, 'mantle-of-majesty-command').cost, 'free');
  const r = run(h, [use('mantle-of-majesty-command')]);
  assert.equal(act(r, 'mantle-of-majesty-command').cost, 'bonus');
  refuse(r, use('mantle-of-majesty-command'));
  assert.ok(run(r, [...NEXT, use('mantle-of-majesty-command')]));
});

test('чародей. Неземное восстановление (XGE 51): только когда хитов меньше половины, ровно половина не подходит', () => {
  const h = hero('sorcerer', 18, 'divine-soul');
  const max = D(h).hp.max;
  h.state.hp.cur = Math.ceil(max / 2);
  refuse(h, use('unearthly-recovery'));
  h.state.hp.cur = 10;
  assert.equal(run(h, [use('unearthly-recovery')]).state.hp.cur, 10 + Math.floor(max / 2));
});

test('друид. Верный призыв (XGE 23): хиты упали до 0 — четыре зверя опасностью до 2, без концентрации и действия', () => {
  const h = hero('druid', 14, 'circle-of-the-shepherd');
  const down = run(h, [{ t: 'hp.damage', n: h.state.hp.cur }]);
  const need = refuse(down, use('faithful-summons')).need;
  for (const id of need.from) assert.ok(rules.creatures.get(id).cr <= 2, id);
  const r = run(down, [use('faithful-summons', { creature: 'wolf' })]);
  assert.equal(r.state.sum.reduce((/** @type {number} */ s, /** @type {any} */ x) => s + (x.n ?? 1), 0), 4);
  assert.ok(!r.state.conc);
  refuse(r, use('faithful-summons', { creature: 'wolf' }));
});

test('друид. Дух-тотем (XGE 23): преимущество от медведя на Силу, дух-хранитель лечит на половину уровня друида', () => {
  const h = run(hero('druid', 10, 'circle-of-the-shepherd'), [use('spirit-totem-bear', { self: true })]);
  assert.equal(h.state.hp.temp, 5 + 10);
  assert.equal(String(act(h, 'guardian-spirit').heal?.d ?? act(h, 'guardian-spirit').heal), '5');
});
