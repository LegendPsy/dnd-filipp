// Черты по книгам (сверка 2026-12-24, часть 5 очереди): к чему черта, когда, сколько раз и чем платят.
// Ожидания выписаны руками из английских изданий (PHB 2014 с эрратой, XGE, TCE, FTD, BGG, DSotDQ, SatO) и Sage Advice,
// а не из данных приложения. Характеристики, требования и кости черт — в feats.test.js.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { makeRules } from '../../engine/format/check.js';
import { checkHero, heroPlan } from '../../engine/format/hero.js';
import { derive } from '../../engine/core/derive.js';
import { apply } from '../../engine/core/apply.js';
import { offers } from '../../engine/core/offers.js';
import { rollInfo } from '../../engine/core/rolls.js';
import { rules2014 } from '../../rules/2014/index.js';
import { blankSorcerer } from './helpers.js';

const rules = makeRules(rules2014());

/**
 * Герой с чертой, подаренной на 1 уровне. Невзятые выборы класса чертам не мешают.
 * @param {string} feat
 * @param {{cls?: string, n?: number, race?: string, sub?: string, ab?: string, picks?: Record<string, any>, lv1?: Record<string, any>, items?: any[], score?: any, more?: any[]}} [o]
 *   ab — что подняла полуторная черта; picks — ответы на выборы черты; lv1 — выборы 1 уровня класса; more — ещё черты [id, ab, picks]
 */
function hero(feat, o = {}) {
  const { cls = 'fighter', n = 5, race = 'dwarf', sub = 'hill' } = o;
  /** @type {any} */
  const h = blankSorcerer('wild-magic');
  h.build.race = race;
  if (sub) h.build.sub = sub; else delete h.build.sub;
  h.build.picks = {};
  h.build.base = { str: 16, dex: 14, con: 14, int: 14, wis: 14, cha: 14, ...(o.score || {}) };
  h.build.lv = Array.from({ length: n }, (_, i) => ({ cls, hp: i ? 'avg' : 'max', picks: i ? {} : o.lv1 || {} }));
  h.build.gain = [[feat, o.ab, o.picks], ...(o.more || [])].map(([id, ab, picks]) => ({ kind: 'feat', id, ...(ab ? { ab: { [ab]: 1 } } : {}), picks: picks || {} }));
  h.bag.items = (o.items || []).map(([id, eq, base], i) => ({ uid: `w${i}`, id, ...(eq ? { eq } : {}), ...(base ? { base } : {}) }));
  h.state.hp.cur = derive(h, rules).hp.max;
  return h;
}
/** Команды подряд; отказ — ошибка. vals — что выпадет. @param {any} h @param {any[]} cmds @param {number[]} [vals] */
function run(h, cmds, vals = []) {
  let i = 0;
  /** @type {any} */
  let r = { hero: h };
  for (const cmd of cmds) {
    r = apply(r.hero, cmd, rules, { src: () => (vals[i++] ?? 1) - 1 });
    assert.equal(r.no, undefined, `${JSON.stringify(cmd)}: ${r.no?.n}`);
  }
  return r;
}
const no = (/** @type {any} */ h, /** @type {any} */ cmd) => apply(h, cmd, rules, { src: () => 0 }).no;
const act = (/** @type {any} */ h, /** @type {string} */ id) => derive(h, rules).acts.find((/** @type {any} */ a) => a.id === id);
const row = (/** @type {any} */ h, /** @type {string} */ id) => derive(h, rules).attacks.find((/** @type {any} */ a) => a.with === id);
const offer = (/** @type {any} */ h, /** @type {any} */ ev, /** @type {string} */ id) => offers(h, ev, rules).list.find((x) => x.id === id);
const on = (/** @type {any} */ h, /** @type {string} */ id) => (h.state.act || []).some((/** @type {any} */ a) => a.id === id);
const hint = (/** @type {any} */ h, /** @type {string} */ k, /** @type {string} */ ask) => derive(h, rules).hints.find((/** @type {any} */ x) => x.k === k && x.ask.includes(ask));
const FIGHT = [{ t: 'fight.start' }, { t: 'turn.start' }];

// ——— «Книга игрока» ———

test('Артистичный, Борец, Исследователь подземелий: преимущество спрашивается у броска', () => {
  const a = hero('actor', { ab: 'cha' });
  assert.ok(hint(a, 'adv.skill-deception', 'vs:as-other') && hint(a, 'adv.skill-performance', 'vs:as-other'));
  assert.ok(hint(hero('grappler'), 'adv.attack', 'target:grappled'));
  const d = hero('dungeon-delver');
  assert.ok(hint(d, 'adv.skill-perception', 'vs:hidden-door') && hint(d, 'adv.skill-investigation', 'vs:hidden-door') && hint(d, 'adv.save', 'vs:trap'));
});

test('Эксперт в арбалетах: бонусная атака только ручным арбалетом', () => {
  const h = run(hero('crossbow-expert', { items: [['hand-crossbow', 'main'], ['longbow'], ['bolt'], ['bolt'], ['arrow']] }), [...FIGHT, { t: 'attack', with: 'hand-crossbow' }, { t: 'use', act: 'crossbow-expert-shot' }]).hero;
  const hit = (/** @type {string} */ w) => apply(h, { t: 'attack', with: w, mode: 'hit' }, rules, { src: () => 9 });
  assert.equal(hit('hand-crossbow').out.granted, 'crossbow-expert-shot');
  assert.notEqual(hit('longbow').out?.granted, 'crossbow-expert-shot');
});

test('Оборонительный дуэлянт: нужно фехтовальное оружие в руке', () => {
  assert.equal(act(hero('defensive-duelist', { items: [['rapier', 'main']] }), 'defensive-duelist-parry').ok, true);
  assert.equal(act(hero('defensive-duelist', { items: [['longsword', 'main']] }), 'defensive-duelist-parry').ok, false);
  assert.equal(act(hero('defensive-duelist', { cls: 'wizard', items: [['rapier', 'main']] }), 'defensive-duelist-parry').ok, false, 'волшебник рапирой не владеет');
});

test('Стойкий: кость хитов лечит не меньше удвоенного модификатора Телосложения', () => {
  const h = hero('durable', { ab: 'con' });
  h.state.hp.cur = 1;
  const con = derive(h, rules).mod.con;
  assert.equal(run(h, [{ t: 'rest.short', hd: 1 }], [1]).hero.state.hp.cur, 1 + 2 * con);
  const plain = hero('alert');
  plain.state.hp.cur = 1;
  assert.equal(run(plain, [{ t: 'rest.short', hd: 1 }], [1]).hero.state.hp.cur, 1 + 1 + derive(plain, rules).mod.con);
});

test('Мастер большого оружия: бонусная атака после крита рукопашным оружием в свой ход', () => {
  const h = run(hero('great-weapon-master', { items: [['greatsword', 'both']] }), FIGHT).hero;
  assert.ok(offer(h, { t: 'my-hit', with: 'greatsword', crit: true }, 'great-weapon-master-cleave')?.can);
  assert.ok(!offer(h, { t: 'my-hit', with: 'greatsword' }, 'great-weapon-master-cleave'));
  assert.ok(!offer(h, { t: 'my-hit', with: 'unarmed', crit: true }, 'great-weapon-master-cleave'));
  assert.ok(offer(h, { t: 'kill' }, 'great-weapon-master-cleave'));
});

test('Посвящённый в магию: ячейками — только если класс списка у героя есть (Sage Advice)', () => {
  const o = (/** @type {string} */ c) => ({ cls: 'wizard', picks: { 'magic-initiate-class': `magic-initiate-${c}`, [`magic-initiate-${c}-spell`]: 'sleep', [`magic-initiate-${c}-cantrips`]: ['light', 'mending'] } });
  const sp = (/** @type {any} */ h) => derive(h, rules).spells.find((/** @type {any} */ s) => s.id === 'sleep');
  assert.equal(sp(hero('magic-initiate', o('wizard'))).slots, true);
  assert.equal(sp(hero('magic-initiate', o('bard'))).slots, undefined);
});

test('Посвящённый в магию: заклинание считают по характеристике выбранного списка, на каком бы уровне черту ни взяли', () => {
  const picks = { 'magic-initiate-class': 'magic-initiate-cleric', 'magic-initiate-cleric-spell': 'cure-wounds', 'magic-initiate-cleric-cantrips': ['light', 'guidance'] };
  for (const cls of ['wizard', 'fighter']) for (const at of ['level', 'gift']) {
    const h = hero('magic-initiate', { cls, picks });
    h.build.base = { str: 16, dex: 14, con: 14, int: 16, wis: 8, cha: 10 };
    if (at === 'level') { h.build.gain = []; h.build.lv[3].picks = { asi: { feat: 'magic-initiate' }, ...picks }; }
    h.state.hp.cur = 3;
    const sh = derive(h, rules), me = sh.spells.find((/** @type {any} */ s) => s.id === 'cure-wounds');
    assert.deepEqual([me?.ab, me?.atk], ['wis', sh.pb + sh.mod.wis], `${cls}, ${at}`);
    const r = run(h, [{ t: 'cast', spell: 'cure-wounds', via: 'res', opts: { self: true } }], [5]);
    assert.equal(r.hero.state.hp.cur, 3 + 5 + sh.mod.wis, `${cls}, ${at}: лечит Мудростью, а не характеристикой класса`);
  }
});

test('одно заклинание от двух черт: у каждого свой запас, и оба можно поправить рукой', () => {
  const h = hero('fey-touched', { ab: 'wis', picks: { 'fey-touched-spell': 'sleep' } });
  h.build.gain.push({ kind: 'feat', id: 'magic-initiate', picks: { 'magic-initiate-class': 'magic-initiate-bard', 'magic-initiate-bard-cantrips': ['light', 'mending'], 'magic-initiate-bard-spell': 'sleep' } });
  const two = Object.values(derive(h, rules).res).filter((/** @type {any} */ r) => r.id.startsWith('sleep'));
  assert.equal(two.length, 2);
  for (const r of /** @type {any[]} */ (two)) assert.equal(derive(run(h, [{ t: 'res.set', res: r.id, used: 1 }]).hero, rules).res[r.id].left, 0, r.id);
});

test('Мастер древкового оружия: удар другим концом — к4 дробящего с бонусами самого оружия', () => {
  const h = hero('polearm-master', { items: [['glaive', 'both']] });
  const g = row(h, 'glaive');
  const b = row(h, 'polearm-master-butt');
  assert.deepEqual([b.hit, b.dmg, b.t, b.reach], [g.hit, '1d4 + 3', 'blunt', 10]);
  const m = row(hero('polearm-master', { items: [['plus-1-weapon', 'both', 'glaive']] }), 'polearm-master-butt');
  assert.deepEqual([m.hit, m.dmg, m.magic], [g.hit + 1, '1d4 + 4', true]);
  assert.equal(act(hero('polearm-master', { items: [['spear', 'main']] }), 'polearm-master-butt').ok, true, 'копьё добавлено эрратой');
  assert.equal(act(hero('polearm-master', { items: [['pike', 'both']] }), 'polearm-master-butt').ok, false, 'пикой другим концом не бьют');
  assert.match(no(run(hero('polearm-master', { items: [['longsword', 'main']] }), FIGHT).hero, { t: 'attack', with: 'polearm-master-butt', mode: 'hit' })?.n || '', /Глефа/);
});

test('Дикий атакующий: не к безоружному удару (Sage Advice)', () => {
  const h = hero('savage-attacker', { items: [['longsword', 'main']] });
  assert.equal(row(h, 'longsword').savage, true);
  assert.equal(row(h, 'unarmed').savage, undefined);
});

test('Страж: реакция оплачивает рукопашную атаку оружием', () => {
  const h = run(hero('sentinel', { items: [['longsword', 'main']] }), [...FIGHT, { t: 'turn.end' }, { t: 'use', act: 'sentinel-strike' }]).hero;
  assert.equal(apply(h, { t: 'attack', with: 'longsword', mode: 'hit' }, rules, { src: () => 9 }).out.granted, 'sentinel-strike');
});

test('Мастер щитов: КД щита вместе с волшебной прибавкой — к спасброску Ловкости от эффекта только на вас', () => {
  const plus = (/** @type {string} */ id) => {
    const h = hero('shield-master', { items: [[id, 'shield', ...(id === 'shield' ? [] : ['shield'])]] });
    const s = derive(h, rules);
    return rollInfo(s, { kind: 'save', ab: 'dex', yes: ['vs:only-me'] }).mod - rollInfo(s, { kind: 'save', ab: 'dex' }).mod;
  };
  assert.equal(plus('shield'), 2);
  assert.equal(plus('plus-1-shield'), 3);
  assert.ok(!hint(hero('shield-master'), 'save.dex', 'vs:only-me'), 'без щита прибавки нет');
});

test('Меткие заклинания: дальность вдвое только у заклинаний с броском атаки', () => {
  const h = hero('spell-sniper', { cls: 'sorcerer', lv1: { 'sorcerer-cantrips': ['fire-bolt'], 'sorcerer-spells': ['magic-missile'] } });
  assert.equal(row(h, 'fire-bolt').far, 240);
  assert.equal(row(h, 'magic-missile').far, undefined);
});

test('Драчун: кулак к4, захват бонусным действием после удара кулаком в свой ход', () => {
  const h = run(hero('tavern-brawler', { ab: 'str', items: [['longsword', 'main']] }), FIGHT).hero;
  assert.match(row(h, 'unarmed').dmg, /^1d4/);
  assert.ok(offer(h, { t: 'my-hit', with: 'unarmed' }, 'tavern-brawler-grab'));
  assert.ok(!offer(h, { t: 'my-hit', with: 'longsword' }, 'tavern-brawler-grab'));
});

// ——— «Руководство Занатара» ———

test('Драконий страх: тратит использование Оружия дыхания', () => {
  const h = hero('dragon-fear', { race: 'dragonborn', sub: '', ab: 'cha' });
  const r = run(h, [{ t: 'use', act: 'dragon-fear-roar' }]).hero;
  assert.equal(r.state.res['breath-weapon'], 1);
  assert.ok(no(r, { t: 'use', act: 'dragon-fear-roar' }));
});

test('Драконья шкура: когти 1к4 рубящего', () => {
  const u = row(hero('dragon-hide', { race: 'dragonborn', sub: '', ab: 'str' }), 'unarmed');
  assert.match(u.dmg, /^1d4/);
  assert.equal(u.t, 'slash');
});

test('Дварфийская стойкость: вместе с Уклонением одна кость хитов лечит', () => {
  const h = hero('dwarven-fortitude', { ab: 'con' });
  h.state.hp.cur = 5;
  const f = run(h, FIGHT).hero;
  assert.ok(no(f, { t: 'use', act: 'dwarven-fortitude' }), 'без Уклонения нельзя');
  const r = run(f, [{ t: 'use', act: 'dodge' }, { t: 'use', act: 'dwarven-fortitude' }], [7]).hero;
  assert.equal(r.state.hp.cur, 5 + 7 + derive(h, rules).mod.con);
  assert.equal(r.state.hd['10'], 1);
});

test('Эльфийская точность: третий к20 только с преимуществом и не для Силы', () => {
  const h = hero('elven-accuracy', { race: 'elf', sub: 'high', ab: 'dex', score: { str: 8, dex: 16 }, items: [['longbow', 'both'], ['greataxe'], ['arrow']] });
  const dice = (/** @type {string} */ w, /** @type {number} */ adv) => {
    const r = run(h, [{ t: 'attack', with: w, mode: 'hit', ...(adv ? { adv } : {}) }], [5, 9, 17]);
    return r.hero.log.at(-1);
  };
  assert.equal(dice('longbow', 1).dice.length, 3);
  assert.equal(dice('longbow', 1).nat, 17);
  assert.equal(dice('longbow', 0).dice.length, 1);
  assert.equal(dice('longbow', -1).dice.length, 2);
  assert.equal(dice('greataxe', 1).dice.length, 2);
});

test('Орочье буйство: ещё одна кость оружия, раз за короткий отдых, не кулаком', () => {
  const h = run(hero('orcish-fury', { race: 'half-orc', sub: '', ab: 'str', items: [['greatsword', 'both']] }), FIGHT).hero;
  assert.ok(!offer(h, { t: 'my-hit', with: 'unarmed' }, 'orcish-fury-die'));
  const r = run(h, [{ t: 'attack', with: 'greatsword', mode: 'dmg', add: [{ act: 'orcish-fury-die' }] }]);
  const e = r.hero.log.at(-1);
  assert.deepEqual([e.of, e.dice.map((/** @type {any} */ d) => d.d), e.tags], ['orcish-fury-die', [6], ['slash']]);
  assert.equal(r.hero.state.res['orcish-fury-die'], 1);
});

test('Пламя Флегетоса: огненное заклинание окутывает, попавший вблизи получает 1к4', () => {
  const h = run(hero('flames-of-phlegethos', { race: 'tiefling', sub: '', ab: 'cha', cls: 'sorcerer', lv1: { 'sorcerer-cantrips': ['fire-bolt', 'ray-of-frost'] } }), FIGHT).hero;
  assert.ok(offer(h, { t: 'cast', spell: 'fire-bolt' }, 'flames-of-phlegethos')?.can);
  assert.ok(!offer(h, { t: 'cast', spell: 'ray-of-frost' }, 'flames-of-phlegethos'));
  const lit = run(h, [{ t: 'use', act: 'flames-of-phlegethos' }]).hero;
  assert.ok(on(lit, 'flames-of-phlegethos'));
  assert.equal(offer(lit, { t: 'hit', atk: ['melee', 'weapon'] }, 'phlegethos-burn')?.dmg?.[0].d, '1d4');
});

// ——— «Котёл Таши» ———

test('Адепт метамагии: 2 единицы на метамагию есть и у волшебника', () => {
  const h = hero('metamagic-adept', { cls: 'wizard', picks: { 'metamagic-adept-options': ['quickened', 'subtle'] }, lv1: { 'wizard-cantrips': ['fire-bolt'] } });
  const r = run(h, [{ t: 'cast', spell: 'fire-bolt', meta: ['quickened'] }]).hero;
  assert.equal(r.state.res['metamagic-adept-points'], 2);
  assert.match(no(r, { t: 'cast', spell: 'fire-bolt', meta: ['subtle'] })?.n || '', /Единицы чародейства.*осталось 0/);
});

test('Адепт метамагии у чародея: единицы складываются, на ячейки не идут', () => {
  const h = hero('metamagic-adept', { cls: 'sorcerer', n: 3, picks: { 'metamagic-adept-options': ['heightened', 'subtle'] }, lv1: { 'sorcerer-cantrips': ['fire-bolt'], 'sorcerer-spells': ['burning-hands'] } });
  const r = run(h, [{ t: 'cast', spell: 'burning-hands', slot: 1, meta: ['heightened'] }]).hero;
  assert.deepEqual([r.state.res['metamagic-adept-points'], r.state.res['sorcery-points']], [2, 1]);
  assert.equal(derive(h, rules).res['sorcery-points'].max, 3, 'запас чародея черта не увеличивает: «Свободное заклинательство» её единиц не видит');
});

test('Крушитель, Пронзатель, Рубака: свой вид урона, раз в ход, отдельно при крите', () => {
  /** @type {Array<[string, string, string, string, string]>} */
  const T = [['crusher', 'mace', 'longsword', 'crusher-push', 'crusher-crit'], ['slasher', 'longsword', 'mace', 'slasher-slow', 'slasher-crit']];
  for (const [feat, fit, bad, hitId, critId] of T) {
    const h = run(hero(feat, { ab: 'str', items: [[fit, 'main'], [bad]] }), FIGHT).hero;
    assert.ok(offer(h, { t: 'my-hit', with: fit }, hitId)?.can, feat);
    assert.ok(!offer(h, { t: 'my-hit', with: bad }, hitId), feat);
    assert.ok(!offer(h, { t: 'my-hit', with: fit }, critId) && offer(h, { t: 'my-hit', with: fit, crit: true }, critId)?.can, feat);
    assert.equal(offer(run(h, [{ t: 'attack', with: fit, mode: 'dmg', add: [{ act: hitId }] }]).hero, { t: 'my-hit', with: fit }, hitId)?.can, false, `${feat}: раз в ход`);
  }
  const p = run(hero('piercer', { ab: 'dex', items: [['rapier', 'main'], ['longsword']] }), FIGHT).hero;
  assert.equal(row(p, 'rapier').critDice, 1);
  assert.equal(row(p, 'longsword').critDice, 0);
  const d = run(p, [{ t: 'attack', with: 'rapier', mode: 'dmg' }], [2]).hero;
  const e = d.log.at(-1);
  const re = run(d, [{ t: 'use', act: 'piercer-reroll', opts: { rolls: [e.id] } }], [7]).hero;
  assert.equal(re.log.find((/** @type {any} */ x) => x.id === e.id).total, e.total + 5);
  assert.equal(no(re, { t: 'use', act: 'piercer-reroll', opts: { rolls: [e.id] } })?.code, 'once');
  const d2 = run(re, [{ t: 'attack', with: 'rapier', mode: 'dmg' }], [2]).hero;
  assert.equal(no(d2, { t: 'use', act: 'piercer-reroll', opts: { rolls: [d2.log.at(-1).id] } })?.code, 'once');
});

test('Адепт таинств: характеристика на выбор; воззвание с требованием — только колдуну, который ему отвечает', () => {
  const picks = { 'eldritch-adept-invocation': 'misty-visions', 'eldritch-adept-ab': 'eldritch-adept-ab-wis' };
  const s = derive(hero('eldritch-adept', { cls: 'druid', picks, score: { wis: 18 } }), rules).spells.find((/** @type {any} */ x) => x.id === 'silent-image');
  assert.equal(s.dc, 8 + 3 + 4);
  const errs = (/** @type {string} */ cls, /** @type {string} */ inv) => checkHero(hero('eldritch-adept', { cls, n: 5, picks: { ...picks, 'eldritch-adept-invocation': inv } }), rules).filter((e) => e.includes('eldritch-adept-invocation'));
  assert.deepEqual(errs('warlock', 'one-with-shadows'), [], 'колдун 5 уровня');
  assert.equal(errs('wizard', 'one-with-shadows').length, 1);
  assert.equal(errs('warlock', 'witch-sight').length, 1, 'нужен 15 уровень колдуна');
});

// ——— остальные книги ———

test('Дары драконов (FTD): сопротивление отмечается вместе с уроном своего вида; крылья — и себе', () => {
  const h = hero('gift-of-the-chromatic-dragon', { items: [['longsword', 'main']] });
  const max = h.state.hp.cur;
  const r = run(h, [{ t: 'hp.damage', n: 10, type: 'fire', dodge: true, by: 'reactive-resistance' }]).hero;
  assert.equal(r.state.hp.cur, max - 5);
  assert.equal(r.state.res['reactive-resistance'], 1);
  assert.ok(no(h, { t: 'hp.damage', n: 10, type: 'slash', dodge: true, by: 'reactive-resistance' }));
  const inf = run(h, [{ t: 'use', act: 'chromatic-infusion', opts: { type: 'cold' } }]).hero;
  assert.ok(row(inf, 'longsword').extra?.some((/** @type {any} */ x) => x.from === 'gift-of-the-chromatic-dragon' && x.t === 'cold'));
  assert.ok(!row(inf, 'unarmed').extra?.length, 'кулак не заряжают');
  const wings = hero('gift-of-the-metallic-dragon', { picks: { 'gift-of-the-metallic-dragon-ab': 'gift-of-the-metallic-dragon-ab-wis' } });
  assert.ok(offer(wings, { t: 'hit' }, 'protective-wings') && offer(wings, { t: 'ally-hit' }, 'protective-wings'));
});

test('Искажённая метка: не для того, у кого метка дракона уже есть', () => {
  const pre = (/** @type {string} */ race, /** @type {string} */ sub) => {
    const h = hero('alert', { race, sub, n: 4 });
    h.build.gain = [];
    h.build.lv[3].picks = { asi: { feat: 'aberrant-dragonmark', ab: { con: 1 } } };
    return checkHero(h, rules).filter((e) => /aberrant-dragonmark.*требование/.test(e)).length;
  };
  assert.equal(pre('dwarf', 'hill'), 0);
  assert.equal(pre('dwarf', 'mark-of-warding'), 1);
  assert.equal(pre('human-mark-making', ''), 1);
});

test('Призрачный клинок: двухклинковый скимитар двумя руками — фехтовальный и +1 к КД', () => {
  const o = { race: 'elf', sub: 'high', ab: 'dex', score: { str: 10, dex: 18 } };
  const h = hero('revenant-blade', { ...o, items: [['double-bladed-scimitar', 'both']] });
  assert.equal(row(h, 'double-bladed-scimitar').ab, 'dex');
  assert.equal(derive(h, rules).ac - derive(hero('revenant-blade', { ...o, items: [['double-bladed-scimitar']] }), rules).ac, 1);
});

test('Талисман Стриксхейвена: фамильяр только ритуалом, обмен местами ещё и за ячейку 2 круга', () => {
  const h = hero('strixhaven-mascot', { cls: 'wizard' });
  assert.equal(derive(h, rules).spells.find((/** @type {any} */ s) => s.id === 'find-familiar').ritual, 'only');
  const r = run(h, [{ t: 'use', act: 'mascot-swap' }]).hero;
  assert.ok(no(r, { t: 'use', act: 'mascot-swap' }));
  assert.equal(run(r, [{ t: 'use', act: 'mascot-swap', opts: { alt: true, slot: 2 } }]).hero.state.slots.used[2], 1);
});

test('Удар великанов и удары рыцарей: раз в ход', () => {
  const g = run(hero('strike-of-the-giants', { picks: { 'strike-of-the-giants-kind': 'giant-strike-fire' }, items: [['longsword', 'main'], ['longbow']] }), FIGHT).hero;
  assert.ok(!offer(g, { t: 'my-hit', with: 'longbow' }, 'giant-strike-fire-use'));
  const g1 = run(g, [{ t: 'attack', with: 'longsword', mode: 'dmg', add: [{ act: 'giant-strike-fire-use' }] }]).hero;
  assert.equal(offer(g1, { t: 'my-hit', with: 'longsword' }, 'giant-strike-fire-use')?.can, false);
  for (const id of ['searing-ignition', 'demoralizing-strike', 'stasis-strike', 'grasp-of-avarice']) assert.equal(rules.acts.get(id)?.a.turnOnce, id);
});

test('Чуткость каменного великана: тёмное зрение 60, а если было, то +60', () => {
  assert.equal(derive(hero('keenness-of-the-stone-giant', { ab: 'str' }), rules).senses.darkvision, 120);
  assert.equal(derive(hero('keenness-of-the-stone-giant', { ab: 'str', race: 'dragonborn', sub: '' }), rules).senses.darkvision, 60);
});

test('Душа штормового великана: Сл от поднятой характеристики, спасбросок в начале хода существа', () => {
  const h = run(hero('soul-of-the-storm-giant', { ab: 'cha', score: { cha: 17 } }), [...FIGHT, { t: 'use', act: 'maelstrom-aura' }]).hero;
  assert.ok(on(h, 'maelstrom-aura'));
  assert.equal(offer(h, { t: 'start-turn-near' }, 'maelstrom-slow')?.save.dc, 8 + 3 + 4);
  assert.ok(derive(h, rules).defense.res.includes('elec'));
  assert.ok(!on(run(h, [{ t: 'cond.on', id: 'stunned' }]).hero, 'maelstrom-aura'));
});

test('Коварство облачного великана: сопротивление урону этой атаки', () => {
  const h = hero('guile-of-the-cloud-giant', { ab: 'str' });
  assert.equal(run(h, [{ t: 'hp.damage', n: 11, type: 'slash', dodge: true, by: 'cloudy-escape' }]).hero.state.hp.cur, h.state.hp.cur - 5);
});

test('Ваятель рун: рун — половина бонуса мастерства', () => {
  const total = (/** @type {number} */ n) => {
    const h = hero('alert', { n, race: 'human-variant', sub: '', cls: 'wizard' });
    h.build.gain = [];
    h.build.picks = { 'variant-human-feat': 'rune-shaper' };
    return heroPlan(h, rules).flat().filter((/** @type {any} */ d) => d.id === 'rune-shaper-runes').reduce((/** @type {number} */ s, /** @type {any} */ d) => s + d.n, 0);
  };
  assert.deepEqual([1, 8, 9, 16, 17].map(total), [1, 1, 2, 2, 3]);
});

test('Оруженосец Соламнии: использование тратится только при попадании', () => {
  const h = run(hero('squire-of-solamnia', { items: [['longsword', 'main']] }), [...FIGHT, { t: 'use', act: 'precise-strike-aim' }]).hero;
  assert.equal(h.state.res?.['precise-strike'] || 0, 0);
  const a = run(h, [{ t: 'attack', with: 'longsword', mode: 'hit' }]).hero;
  assert.equal(a.log.at(-1).dice.length, 2);
  const d = run(a, [{ t: 'attack', with: 'longsword', mode: 'dmg', add: [{ act: 'precise-strike-hit' }] }]).hero;
  assert.equal(d.state.res['precise-strike'], 1);
  assert.equal(no(d, { t: 'use', act: 'precise-strike-aim' })?.code, 'once');
});

test('Посол Внешних земель: заклинания черты накладываются и ячейками', () => {
  const s = derive(hero('outlands-envoy', { ab: 'int' }), rules).spells.filter((/** @type {any} */ x) => ['misty-step', 'tongues'].includes(x.id));
  assert.deepEqual(s.map((/** @type {any} */ x) => x.slots), [true, true]);
});
