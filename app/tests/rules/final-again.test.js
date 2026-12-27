// Последняя сверка правил 2014, шаг 9, второй заход: в трёх разделах приёмка нашла по две ошибки, и по плану они
// прочитаны заново целиком (подклассы, вещи из дополнительных книг, заклинания). Здесь проверка на каждую находку.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { rules, D, hero, run, act, refuse, use, row, FIGHT } from './final-kit.js';

/** @typedef {any} Any */

const on = (/** @type {Any} */ h, /** @type {string} */ id) => (h.state.act || []).find((/** @type {Any} */ a) => a.id === id);
/** Свой ход, потом конец хода: дальше чужие ходы. */
const OTHERS = [...FIGHT, { t: 'turn.end' }];

test('«раз в ход» — в любой ход: после своего хода удар реакцией снова может ранить, поразить, покарать', () => {
  /** @type {[Any, string][]} */
  const list = [
    [hero('monk', 6, 'way-of-mercy'), 'hand-of-harm'],
    [hero('warlock', 5, 'fiend', { picks: { 'pact-boon': ['pact-of-the-blade'], invocations: ['eldritch-smite'] } }), 'eldritch-smite'],
  ];
  for (const [h, id] of list) {
    const a = /** @type {Any} */ (rules.acts.get(id))?.a;
    assert.deepEqual(a.use, { n: 1, on: 'each-turn' }, id);
    assert.ok(h);
  }
  const mercy = run(list[0][0], [...FIGHT, { t: 'attack', with: 'unarmed' }, use('hand-of-harm')], [15]);
  refuse(mercy, use('hand-of-harm'));
  assert.ok(run(mercy, [{ t: 'turn.end' }, { t: 'attack', with: 'unarmed' }, use('hand-of-harm')], [15]), 'в чужой ход снова можно');
  for (const id of ['heretic', 'sword-of-wounding']) {
    const it = rules.items.get(id);
    assert.ok((it.acts || []).some((/** @type {Any} */ a) => a.use?.on === 'each-turn'), id);
  }
});

test('Всплеск мощи: один на ход, сколько бы всплесков ни накопилось; кончились — отказ не обещает «вернётся»', () => {
  let h = run(hero('wizard', 6, 'war-magic', { score: { int: 18 } }), [{ t: 'rest.long' }, ...FIGHT]);
  h.state.res = { ...h.state.res, 'power-surge': -2 };
  assert.equal(D(h).res['power-surge'].left, 2);
  h = run(h, [use('power-surge')]);
  assert.match(refuse(h, use('power-surge')).n, /ход/);
  h = run(h, [{ t: 'turn.end' }]);
  assert.ok(run(h, [use('power-surge')]));
  h.state.res['power-surge'] = 0;
  assert.doesNotMatch(refuse(h, use('power-surge')).n, /Вернётся/);
});

test('Чтение мыслей: Внушение после него — один раз, чтение на этом кончается', () => {
  const h = run(hero('cleric', 6, 'knowledge-domain'), [...FIGHT, use('read-thoughts', { foe: 'new', saves: { f1: 'fail' } })]);
  const s = D(h).spells.find((/** @type {Any} */ x) => x.id === 'suggestion' && x.how === 'innate');
  assert.ok(s, 'пока идёт чтение, Внушение на листе без ячейки');
  const next = run(h, [{ t: 'turn.end' }, { t: 'turn.start' }, { t: 'cast', spell: 'suggestion', via: 'free' }]);
  assert.ok(!on(next, 'read-thoughts'));
  assert.ok(!D(next).spells.some((/** @type {Any} */ x) => x.id === 'suggestion' && x.how === 'innate'));
});

test('свет Лунного усиления гасят бонусным действием', () => {
  const h = run(hero('sorcerer', 14, 'lunar-sorcery'), [{ t: 'mode.set', mode: 'lunar-phase', opt: 'full' }, ...FIGHT, use('lunar-empowerment-light')]);
  const off = run(h, [{ t: 'turn.end' }, { t: 'turn.start' }, { t: 'act.leave', id: 'lunar-empowerment-light' }]);
  assert.ok(on(h, 'lunar-empowerment-light') && !on(off, 'lunar-empowerment-light'));
  assert.ok(off.state.turn.used.bonus);
});

test('Метка засады — весь первый раунд, и в чужой ход; во втором раунде уже нет', () => {
  const h = hero('rogue', 13, 'scout');
  const go = use('ambush-master', { foe: 'new' }), blow = { t: 'attack', with: 'unarmed' };
  assert.ok(on(run(h, [{ t: 'fight.start' }, blow, go], [15]), 'ambush-master'), 'до своего первого хода, реакцией');
  assert.ok(on(run(h, [...OTHERS, blow, go], [15]), 'ambush-master'), 'после своего первого хода');
  assert.match(refuse(run(h, [...OTHERS, { t: 'turn.start' }, blow], [15]), go).n, /в первом раунде боя/);
});

test('Чарующий поворот: очарование или испуг на выбор, у цели', () => {
  const h = run(hero('ranger', 7, 'fey-wanderer'), FIGHT);
  assert.deepEqual(refuse(h, use('beguiling-twist')).need.from, ['charmed', 'frightened']);
  for (const way of ['charmed', 'frightened']) assert.ok(run(h, [use('beguiling-twist', { way })]), way);
});

test('умение с вариантом на себя или на другого: сначала спрашивает, на кого; другому вариант не нужен', () => {
  const h = run(hero('wizard', 2, 'graviturgy-magic'), FIGHT);
  const id = 'adjust-density';
  const n = refuse(h, use(id));
  assert.equal(n.need.field, 'self');
  assert.equal(refuse(h, use(id, { self: true })).need.field, 'way');
  assert.ok(!on(run(h, [use(id, { self: false })]), id)?.opts?.way);
});

/** Все строки папки с описаниями и данными: [файл, номер, строка]. @param {string[]} dirs @returns {[string, number, string][]} */
function lines(dirs) {
  /** @type {[string, number, string][]} */
  const out = [];
  const root = path.join(import.meta.dirname, '../..');
  const walk = (/** @type {string} */ d) => {
    for (const e of fs.readdirSync(path.join(root, d), { withFileTypes: true })) {
      const p = `${d}/${e.name}`;
      if (e.isDirectory()) walk(p);
      else if (p.endsWith('.js')) fs.readFileSync(path.join(root, p), 'utf8').split('\n').forEach((l, i) => { if (!/^\s*(\/\/|\/?\*)/.test(l)) out.push([p, i + 1, l]); });
    }
  };
  dirs.forEach(walk);
  return out;
}
/** @param {[string, number, string][]} all @param {RegExp} re */
const found = (all, re) => all.filter(([, , l]) => re.test(l)).map(([f, i, l]) => `${f}:${i} ${l.match(re)?.[0]}`);

test('слова, понятные игроку: «показатель опасности» вместо «ПО», «исчадие» вместо «изверг»', () => {
  const all = lines(['texts/ru', 'rules/2014']);
  assert.deepEqual(found(all, /(?<![А-Яа-яЁё])ПО(?![А-Яа-яЁё-])/), []);
  assert.deepEqual(found(all, /(?<![а-яё])[Ии]зверг(?:а|и|ов|ам|ами|ах|у|ом|е)?(?![а-яё])/), []);
});

test('полное укрытие в книге — «полное укрытие» в описании: видеть и чувствовать мешает только оно', () => {
  assert.deepEqual(found(lines(['texts/ru', 'rules/2014']), /(?:не (?:скрыт\S+ )?за|не прячется за|без) укрыти/), []);
});

test('имена заклинаний в описаниях рас — в кавычках', () => {
  const names = [...new Set([...rules.spells.values()].map((s) => s.n))].filter((n) => n !== 'Тёмное зрение')
    .map((n) => (n[0].toLowerCase() + n.slice(1)).replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).sort((a, b) => b.length - a.length);
  const re = new RegExp(`(?:заговор|заклинани[ея]|накладываете|наложить|применить) (?:${names.join('|')})(?![а-яё])`);
  assert.deepEqual(found(lines(['texts/ru/races', 'texts/ru/features']), re).filter((x) => !/накладывающее/.test(x)), []);
});

test('волшебную книгу можно принять как свою, даже если заклинания из неё нет в списке волшебника', () => {
  const books = [...rules.items.values()].filter((i) => i.holds && i.acts?.some((/** @type {Any} */ a) => a.hook === 'book-take'));
  assert.ok(books.length >= 12);
  for (const it of books) {
    const id = it.acts.find((/** @type {Any} */ a) => a.hook === 'book-take').id;
    const h = hero('wizard', 17, 'school-of-divination', { items: [[it.id, 'main']] });
    h.bag.items[0].att = true;
    const book = D(run(h, [use(id)])).book.wizard;
    assert.deepEqual(it.holds.filter((/** @type {string} */ s) => !book.includes(s)), [], it.id);
  }
  assert.ok(!rules.spells.get('find-the-path').lists.includes('wizard') && rules.items.get('astromancy-archive').holds.includes('find-the-path'));
});

test('Карта «Равновесие» возвращает столько хитов, сколько урона нанесла', () => {
  let h = hero('fighter', 10, null, { items: [['balance-card']] });
  h.state.hp.cur = 10;
  const a = rules.items.get('balance-card').acts[0].id;
  h = run(h, [...FIGHT, use(a), use('balance-card-heal')], [5, 6, 7, 8]);
  assert.equal(h.state.hp.cur, 10 + 26);
  refuse(h, use('balance-card-heal'));
});

test('Мистический гримуар: +1, +2 и +3 возвращают на Магическом восстановлении одинаково, на один круг больше', () => {
  for (const n of [1, 2, 3]) assert.deepEqual(rules.items.get(`plus-${n}-arcane-grimoire`).mods.filter((/** @type {Any} */ m) => m.k === 'x.recover_add').map((/** @type {Any} */ m) => m.v), [1], `+${n}`);
});

test('заклинание в описании вещи, расы и умения названо так же, как в приложении', () => {
  // прежние имена из черновых переводов: по такому имени заклинание в приложении не найти
  const old = ['Оживление мертвецов', 'Пламенный клинок', 'Ледяная буря', 'Стена льда', 'Стена огня', 'Дезинтеграция', 'Защита от добра и зла', 'Стена силы', 'Перемена гравитации', 'Хождение по ветру'];
  for (const n of old) assert.ok(![...rules.spells.values()].some((s) => s.n === n), `«${n}» теперь есть в приложении`);
  assert.deepEqual(found(lines(['texts/ru', 'rules/2014']), new RegExp(`(?<![а-яё])(?:${old.join('|')})(?![а-яё])`)), []);
});

test('вид урона один: «урон силовым полем»', () => {
  assert.deepEqual(found(lines(['texts/ru', 'rules/2014']), /урон[а-я]* силой|\dк\d+\}? силой/), []);
});

test('карты, меняющие хиты: «Начало» и «Великан» поднимают и текущие, «Конец» ранит и снижает максимум до продолжительного отдыха', () => {
  const fresh = (/** @type {string} */ id) => { const h = hero('fighter', 10, null, { items: [[id, 'main']] }); h.state.hp.cur = 40; return h; };
  const of = (/** @type {string} */ id, /** @type {string} */ n) => rules.items.get(id).acts.find((/** @type {Any} */ a) => a.n === n).id;
  const wonder = fresh('deck-of-wonder');
  const max = D(wonder).hp.max;
  const up = run(wonder, [use(of('deck-of-wonder', 'Карта «Начало»'))], [7, 8]);
  assert.deepEqual([D(up).hp.max, up.state.hp.cur], [max + 15, 55]);
  const down = run(wonder, [use(of('deck-of-wonder', 'Карта «Конец»'))], [7, 8]);
  assert.deepEqual([D(down).hp.max, down.state.hp.cur], [max - 15, 25]);
  assert.equal(D(run(down, [{ t: 'rest.long' }])).hp.max, max);
  const giant = run(fresh('deck-of-many-more-things'), [use(of('deck-of-many-more-things', 'Что дала карта'), { way: 'giant' })]);
  assert.deepEqual([D(giant).hp.max, giant.state.hp.cur], [max + 20, 60]);
});

test('две поправки одной кнопки вещи складываются, а не затирают друг друга', () => {
  const cost = (/** @type {string} */ id, /** @type {string} */ spell) => rules.items.get(id).acts.find((/** @type {Any} */ a) => a.spell === spell).cost;
  // «You can use an action … to cast one of the following spells»: дольше действия не длится ничего
  for (const s of ['magic-circle', 'planar-binding', 'magic-jar', 'planar-ally']) assert.equal(cost('demonomicon-of-iggwilv', s), 'action', s);
  assert.equal(cost('voyager-staff', 'misty-step'), 'action');
  assert.equal(cost('deck-of-many-more-things', 'true-resurrection'), '1 h');
  assert.equal(rules.items.get('card-sharps-deck').acts.find((/** @type {Any} */ a) => a.spell).slot, 3);
});

/** Все кнопки вещи вместе с кнопками её эффектов. @param {Any} it @returns {Any[]} */
const buttons = (it) => (it.acts || []).flatMap((/** @type {Any} */ a) => [a, ...(a.eff?.acts || [])]);
/** Герой с вещью: надета или в руке, настройка есть. @param {string} id @param {string} [eq] @param {Any[]} [who] */
const wears = (id, eq, who = ['fighter', 11]) => {
  const h = hero(who[0], who[1], who[2] || null, { ...(who[3] || {}), items: [[id, eq]] });
  h.bag.items[0].att = true;
  return h;
};

test('урон, который получает сам герой, снимает хиты сам: у вещей это `hurts`, а не урон цели с пометкой', () => {
  for (const it of rules.items.values()) for (const a of buttons(it)) {
    if (!/(?:урон|его) получаете вы(?! )|этот урон получаете вы|весь урон вам|половина урона вам/.test(a.note || '')) continue;
    assert.ok(a.hurts && !(a.dmg && a.tgt?.self === 'only'), `${a.id}: урон героя не через hurts`);
  }
  // Скорпионий доспех: 10к10 + 45, при успехе половина; у героя 11 уровня хитов больше
  const armor = wears('scorpion-armor', 'body', ['barbarian', 20]);
  // у дварфа сопротивление яду: урон вдвое меньше ещё раз
  Object.assign(armor.build, { race: 'human', sub: undefined });
  const full = armor.state.hp.cur;
  const of = (/** @type {string} */ n) => rules.items.get('scorpion-armor').acts.find((/** @type {Any} */ a) => a.n === n).id;
  assert.equal(full - run(armor, [use(of('Жало доспеха: провал'))], Array(10).fill(5)).state.hp.cur, 95);
  assert.equal(full - run(armor, [use(of('Жало доспеха: успех'))], Array(10).fill(5)).state.hp.cur, 47);
  // Тёмная речь: врагам 3к6, вам 1к12, одной кнопкой
  const book = wears('book-of-vile-darkness');
  const talk = rules.items.get('book-of-vile-darkness').acts.find((/** @type {Any} */ a) => a.n === 'Тёмная речь').id;
  assert.equal(book.state.hp.cur - run(book, [...FIGHT, use(talk)], [1, 1, 1, 9]).state.hp.cur, 9);
  // рог взорвался: урон вам, и рога больше нет
  const horn = run(wears('horn-of-blasting', 'main'), [use('horn-of-blasting-k2')], Array(10).fill(2));
  assert.deepEqual([horn.bag.items.length, D(horn).hp.max - horn.state.hp.cur], [0, 20]);
});

test('«Сокрушить» Ползучего молотильщика: 2к6 цели и 1к6 психического себе вместе с ударом', () => {
  const hammer = wears('grovelthrash-dormant', 'main');
  hammer.bag.items[0].base = 'warhammer';
  const h = run(hammer, FIGHT);
  assert.ok(row(h, 'w0'));
  const hit = run(h, [{ t: 'attack', with: 'w0' }], [15]);
  const done = run(hit, [use('grovelthrash-dormant-hit')], [3, 4, 5]);
  assert.equal(h.state.hp.cur - done.state.hp.cur, 5);
});

test('вещь и умение, снимающие состояние, снимают его сами', () => {
  const ill = (/** @type {Any} */ h, /** @type {string[]} */ ...c) => run(h, c.map((id) => ({ t: 'cond.on', id })));
  const has = (/** @type {Any} */ h) => (h.state.cond || []).map((/** @type {Any} */ x) => x.id ?? x).sort();
  const horn = ill(wears('war-horn-of-valor', 'main'), 'frightened');
  assert.deepEqual(has(run(horn, [use('war-horn-of-valor-a1')])), []);
  const stone = run(ill(wears('sensory-stone', 'main'), 'charmed'), [use('sensory-stone-b3')]);
  assert.deepEqual([has(stone), stone.bag.items.length], [[], 0]);
  const monk = ill(hero('monk', 7, 'open-hand'), 'frightened');
  assert.deepEqual(has(run(monk, [use('stillness-of-mind')])), []);
  for (const [id, a, c] of /** @type {[string, string, string[]][]} */ ([
    ['outer-essence-shard-lawful', 'outer-essence-shard-lawful-b2', ['blinded', 'charmed', 'deafened', 'frightened', 'poisoned', 'stunned']],
    ['shield-of-the-blazing-dreadnought', 'shield-of-the-blazing-dreadnought-cleanse', ['blinded', 'charmed', 'deafened', 'disease', 'poisoned']],
    ['heartstone', 'heartstone-k1', ['disease']],
  ])) assert.deepEqual([...(buttons(rules.items.get(id)).find((x) => x.id === a)?.cure || [])].sort(), c, id);
});

test('заклинание в вещи: из каких списков, какой ячейкой и какой заговор', () => {
  // учебник Стриксхейвена: 1 круг и только из двух своих списков
  const primer = wears('lorehold-primer', 'main', ['wizard', 5]);
  const p = rules.items.get('lorehold-primer').acts.find((/** @type {Any} */ a) => a.store).id;
  const from = refuse(primer, use(p)).need.from;
  assert.ok(from.includes('bless') && from.includes('shield') && !from.includes('hex') && !from.includes('goodberry'));
  assert.match(refuse(primer, use(p, { scroll: 'hex' })).n, /нет в списках/);
  // Рубин плетения: заклинание любого класса, но своей ячейкой не ниже его круга
  const gem = wears('ruby-weave-gem', 'main', ['wizard', 5, null, { score: { int: 18 } }]);
  const g = rules.items.get('ruby-weave-gem').acts.find((/** @type {Any} */ a) => a.store).id;
  const all = refuse(gem, use(g)).need.from;
  assert.ok(all.includes('conjure-animals') && !all.includes('wish'), 'только до 3 круга: ячеек выше нет');
  refuse(gem, use(g, { scroll: 'flame-strike', slot: 3 }));
  assert.deepEqual(refuse(gem, use(g, { scroll: 'guiding-bolt' })).need.from, [1, 2, 3]);
  assert.match(refuse(gem, use(g, { scroll: 'spirit-guardians', slot: 2 })).n, /ячейка не ниже/);
  const cast = run(gem, [...FIGHT, use(g, { scroll: 'spirit-guardians', slot: 3, type: 'rad' })]);
  assert.deepEqual([on(cast, 'spirit-guardians').slot, cast.state.slots.used[3]], [3, 1]);
  // Наручи иллюзиониста: бонусным действием тот же заговор, что и действием
  const band = wears('illusionists-bracers', 'worn', ['wizard', 5, null, { picks: { 'wizard-cantrips': ['fire-bolt', 'light', 'mage-hand'] } }]);
  const b = 'illusionists-bracers-b1';
  const fight = run(band, FIGHT);
  assert.match(refuse(fight, use(b)).n, /Сначала наложите/);
  const bolt = D(band).spells.find((/** @type {Any} */ s) => s.lvl === 0 && rules.spells.get(s.id).atk)?.id || 'fire-bolt';
  const once = run(fight, [{ t: 'cast', spell: bolt }], [12]);
  assert.match(refuse(once, use(b, { scroll: 'vicious-mockery' })).n, /не накладывали/);
  const twice = run(once, [use(b)], [12]);
  assert.ok(twice.state.turn.used.bonus && twice.state.turn.used.action);
});

test('где вещь работает: карта, рог и инструмент — в руке, сосуд — при себе, а не надеты', () => {
  const when = (/** @type {string} */ id) => rules.items.get(id).when;
  for (const it of rules.items.values()) {
    if (/^Карта «/.test(it.n) && it.acts) assert.ok(['held', 'carried'].includes(it.when), `${it.id}: ${it.when}`);
    if (/^(?:instrument-of-the-bards|horn-of|harp-of)/.test(it.id) && it.acts) assert.notEqual(it.when, 'worn', it.id);
  }
  for (const id of ['war-horn-of-valor', 'siren-song-lyre', 'iggwilvs-horn', 'draakhorn', 'revelers-concertina', 'warriors-passkey']) assert.equal(when(id), 'held', id);
  for (const id of ['chronolometer', 'dimensional-loop', 'far-gear', 'rotor-of-return', 'timepiece-of-travel', 'wheel-of-stars', 'spelljamming-helm']) assert.equal(when(id), 'attuned', id);
  for (const id of ['pyxis-of-pandemonium', 'whisper-jar', 'nightfall-pearl', 'harp-of-gilded-plenty', 'orc-stone']) assert.equal(when(id), 'carried', id);
});

test('Сфера Скорея: видно и в магической тьме', () => {
  const s = D(wears('orb-of-skoraeus', 'main')).senses;
  assert.equal(JSON.stringify(s).includes('120'), true);
  assert.ok(rules.items.get('orb-of-skoraeus').mods.some((/** @type {Any} */ m) => m.k === 'sense.devil' && m.v === 120));
});

test('круг заклинания в описаниях вещей назван кругом, а не уровнем', () => {
  assert.deepEqual(found(lines(['texts/ru/items', 'rules/2014/items']), /(?:заклинани[а-я]+|ячейк[а-я]+)(?: [а-яё-]+)? \d+(?:-?го)? уровн/), []);
});

test('вещь «в руках» даёт и на поясе то, что книга обещает «пока она при вас»: Клинок удачи, Меч Каса, оружие Предателей', () => {
  /** Настроенная вещь в сумке, руки пусты. @param {string} id @param {string} base */
  const belt = (id, base) => {
    const h = wears(id, 'both', ['fighter', 11]);
    Object.assign(h.bag.items[0], { base });
    const held = D(h);
    delete h.bag.items[0].eq;
    return { h, held, off: D(h) };
  };
  const luck = belt('luck-blade', 'longsword');
  assert.equal(luck.off.saves.wis.v, luck.held.saves.wis.v, 'Клинок удачи: +1 к спасброскам и в ножнах');
  assert.ok(luck.off.acts.some((/** @type {Any} */ a) => a.id === 'luck-blade-k1'), 'удача клинка — «если меч при вас»');
  assert.ok(!luck.off.acts.some((/** @type {Any} */ a) => a.id === 'luck-blade-k2'), 'а желание — только держа меч');
  const kas = belt('sword-of-kas', 'longsword');
  assert.ok(kas.off.acts.some((/** @type {Any} */ a) => a.id === 'sword-of-kas-cast-finger-of-death'));
  assert.ok(!kas.off.acts.some((/** @type {Any} */ a) => a.id === 'sword-of-kas-foe'));
  assert.ok(run(kas.h, [...FIGHT, use('sword-of-kas-cast-divine-word')]), 'заклинание меча на поясе накладывается');
  const claw = belt('will-of-the-talon-awakened', 'war-pick');
  assert.ok(claw.off.res && JSON.stringify(claw.off).includes('draconic'), 'язык даёт настройка');
  // без настройки на поясе не работает ничего
  delete luck.h.bag.items[0].att;
  assert.ok(!D(luck.h).acts.some((/** @type {Any} */ a) => a.id === 'luck-blade-k1'));
});

test('ступени истощения от вещи приложение ставит само, а не просит отметить', () => {
  for (const it of rules.items.values()) for (const a of buttons(it)) assert.doesNotMatch(a.note || '', /отметьте (их|себе|в «Состояниях»)/, a.id);
  const h = run(wears('ring-of-red-fury', 'ring'), [use('ring-of-red-fury-v1')]);
  assert.equal(h.state.exh, 1);
  const armor = run(wears('living-armor', 'armor'), [use('living-armor-k2')]);
  assert.equal(armor.state.exh, 1);
});

test('Зубы Дальвер-Нара: рог лечит яд и болезни, дыхание изнуряет само, плата за бездействие снижает максимум хитов', () => {
  let h = wears('teeth-of-dahlver-nar', undefined, ['fighter', 11]);
  h = run(h, [use('teeth-of-dahlver-nar-k2', { way: 't15' })]);
  const max = D(h).hp.max;
  h = run(h, [use('teeth-of-dahlver-nar-idle')], [4, 5]);
  assert.equal(D(h).hp.max, max - 9);
  h = run(h, [use('teeth-of-dahlver-nar-k2', { way: 't19' }), use('teeth-of-dahlver-nar-t19')]);
  assert.equal(h.state.exh, 2);
});

// ——— «Заклинания», второе чтение ———

test('«что-то одно» у Высшего и Малого восстановления: спрашивает, снимает одно, истощение — на ступень; у союзника так же', () => {
  const up = { t: 'cast', spell: 'greater-restoration', opts: { self: true } };
  const h = run(hero('cleric', 9, 'life-domain', { score: { wis: 18 } }), [{ t: 'rest.long' }, { t: 'cond.on', id: 'charmed' }, { t: 'item.add', name: 'Алмазная пыль', comp: 'greater-restoration' }]);
  h.state.exh = 3;
  h.state.prep = { ...h.state.prep, cleric: ['greater-restoration', 'lesser-restoration'] };
  const no = refuse(h, up);
  assert.deepEqual([no.need?.field, no.need?.from?.length], ['what', 2]);
  const less = run(h, [{ ...up, opts: { ...up.opts, what: 'exhaustion' } }]);
  assert.equal(less.state.exh, 2);
  assert.equal(less.state.cond.length, 1, 'очарование осталось');
  const calm = run(h, [{ ...up, opts: { ...up.opts, what: no.need.from.find((/** @type {string} */ x) => x !== 'exhaustion') } }]);
  assert.deepEqual([calm.state.exh, calm.state.cond.length], [3, 0]);

  const two = run(h, [{ t: 'ally.add', n: 'Арадия', hp: 18, max: 24 }, { t: 'ally.cond', ally: 'a1', id: 'poisoned' }, { t: 'ally.cond', ally: 'a1', id: 'blinded' }]);
  const low = { t: 'cast', spell: 'lesser-restoration', opts: { allies: ['a1'] } };
  assert.equal(refuse(two, low).need?.field, 'what');
  assert.deepEqual(run(two, [{ ...low, opts: { ...low.opts, what: 'blinded' } }]).state.allies[0].cond, ['poisoned']);
});

test('чужое заклинание на вас: Узы земли отнимают полёт, у Божественного слова у каждого исхода свой срок', () => {
  const h = run(hero('fighter', 5), [{ t: 'eff.add', spell: 'earthbind' }]);
  assert.ok(!D(h).speed.fly, 'полёта нет');
  assert.ok(rules.spells.get('earthbind').on.eff.mods.some((/** @type {Any} */ m) => m.k === 'speed.mul.fly' && m.v === 0));
  const word = (/** @type {string} */ way) => on(run(hero('fighter', 5), [{ t: 'eff.add', spell: 'divine-word', way }]), 'o-divine-word').left;
  assert.deepEqual([word('deaf'), word('blind')], ['1 min', '10 min']);
});

test('слова одни и те же: «заклинательная характеристика», «ошеломление», «урон холодом», «продолжительный отдых»', () => {
  const all = lines(['texts/ru', 'rules/2014']);
  assert.deepEqual(found(all, /[Бб]азов[а-я]+ характеристик/), []);
  assert.deepEqual(found(all, /(?:паралич|изгнание|молния), оглушение|руна оглушает|цель оглушена/), []);
  assert.deepEqual(found(all, /[Сс]илов(?:ой|ого|ому|ым) урон|[Хх]олодн(?:ый|ого|ым) урон/), []);
  assert.deepEqual(found(all, /(?<![а-яё])длинн[а-яё]* отдых/), []);
});

test('кости урона в описании — с видом урона, а не просто кости: {d:вид|…}', () => {
  assert.deepEqual(found(lines(['texts/ru/spells', 'texts/ru/items', 'texts/ru/features', 'texts/ru/races', 'texts/ru/feats']),
    /\{r\|\d+к\d+(?: \+ \d+)?\} (?:[а-яё]+ )?урона/), []);
});

test('имя заклинания в кавычках — с большой буквы, как на его карточке', () => {
  const names = new Set([...rules.spells.values()].map((s) => s.n.toLowerCase()));
  // «окаменение» в тексте про камень — состояние, а не заклинание
  const low = lines(['texts/ru', 'rules/2014']).flatMap(([f, i, l]) => [...l.matchAll(/«([а-яё][^»]{2,40})»/g)]
    .filter((m) => names.has(m[1]) && m[1] !== 'окаменение').map((m) => `${f}:${i} ${m[0]}`));
  assert.deepEqual(low, []);
});

test('Защита от яда снимает один яд: отравлены дважды — спрашивает, какой', () => {
  assert.ok(rules.spells.get('protection-from-poison').cureOne);
  const h = run(hero('druid', 5), [{ t: 'rest.long' }, { t: 'cond.on', id: 'poisoned', by: 'дротик' }, { t: 'cond.on', id: 'poisoned', by: 'змея' }]);
  h.state.prep = { ...h.state.prep, druid: ['protection-from-poison'] };
  const cast = { t: 'cast', spell: 'protection-from-poison', opts: { self: true } };
  const no = refuse(h, cast);
  assert.equal(no.need?.field, 'what');
  assert.equal(run(h, [{ ...cast, opts: { ...cast.opts, what: no.need.from[0] } }]).state.cond.length, 1);
});

test('виды урона названы одинаково: «урон огнём», «урон излучением», «некротический урон»', () => {
  const all = lines(['texts/ru', 'rules/2014']);
  assert.deepEqual(found(all, /(?:[Оо]гненн|[Лл]учист|[Кк]ислотн|[Ээ]лектрическ|[Зз]вуков|[Яя]довит)(?:ый|ого|ому|ым) урон/), []);
  assert.deepEqual(found(all, /урон[а-яё]* (?:молнией|током|некротикой|психикой|светом|силой)(?![а-яё])/), []);
  assert.deepEqual(found(all, /(?<![а-яё])(?:[Нн]екротик|[Пп]сихик)(?:а|и|у|е|ой)(?![а-яё])/), [], '«некротика» и «психика» вместо вида урона');
  assert.deepEqual(found(all, /сопротивлени[а-яё]* (?:урону )?(?:молнии|свету|току)(?![а-яё])/), []);
});

test('одно слово на одну вещь: «дварф», «круг» ячейки, языки и метки драконов как в приложении', () => {
  const all = lines(['texts/ru', 'rules/2014']);
  assert.deepEqual(found(all, /[Дд]ворф|[Дд]варфск|труднопроходн|колдовск[а-яё]+ характеристик/), []);
  assert.deepEqual(found(all, /уров[а-яё]+ ячее?к|ячейк[а-яё]* подходящего уровня/), []);
  assert.deepEqual(found(all, /(?:на|понимает|знает|и|,) (?:Бездонном|Бездонный(?! )|[Вв]еликанск(?:ий|ом)(?! [а-яё])|[Сс]ильванск[а-яё]+)|Глубинн(?:ой|ую|ая) Речь?/), []);
  assert.deepEqual(found(all, /(?:Знак[а-яё]*|Метк[а-яё]+) (?:письма|Бури|бури|охраны|поиска)(?= )/).filter((x) => !/^texts\/ru\/races/.test(x)), []);
  assert.deepEqual(found(all, /[Кк]ост[а-яё]+ Хитов/), []);
});

test('описания без оборванных слов: «Сл» стоит в скобках или после запятой, а не сразу за словом', () => {
  const all = lines(['texts/ru']);
  assert.deepEqual(found(all, /(?:Сл спасброска|спасброска) \{r\|Сл|(?:(?<= )со|[а-яё]{5}) \{r\|(?:спасбросок|проверка), Сл/), []);
  assert.deepEqual(found(all, /не хочете|Мудр(?: |\.)|Тип (?:этого )?урона/), []);
});

test('корона и забрало стража видят и в магической тьме', () => {
  const see = (/** @type {string} */ id) => rules.items.get(id).mods.find((/** @type {Any} */ m) => m.k === 'sense.devil')?.v;
  assert.equal(see('belashyrras-beholder-crown'), 120);
  for (const s of ['dormant', 'awakened', 'exalted']) assert.equal(see(`danoths-visor-${s}`), 60, s);
});

test('у вещи нет двух одинаковых изменений подряд', () => {
  const twice = [];
  for (const it of rules.items.values()) {
    const all = (it.mods || []).map((/** @type {Any} */ m) => JSON.stringify(m));
    for (const m of all.filter((/** @type {string} */ m, /** @type {number} */ i) => all.indexOf(m) !== i)) twice.push(`${it.id}: ${m}`);
  }
  assert.deepEqual(twice, []);
});
