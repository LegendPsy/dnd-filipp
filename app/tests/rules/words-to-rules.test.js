// Условие умения стоит в правиле, а не только в словах для игрока (находки ПВ-3, ПВ-6, ПВ-13, ПВ-16, ПМ-3, ПМ-6 от 2026-12-27).
// Причина тех ошибок одна: «в действии Атака», «после безоружного удара», «что-то одно за попадание» было написано в note,
// а приложение об этом не спрашивало. Первая половина файла не пускает новые такие записи, вторая играет сами находки.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { makeRules } from '../../engine/format/check.js';
import { heroPlan } from '../../engine/format/hero.js';
import { derive } from '../../engine/core/derive.js';
import { apply } from '../../engine/core/apply.js';
import { offers } from '../../engine/core/offers.js';
import { rules2014 } from '../../rules/2014/index.js';
import { blankSorcerer } from './helpers.js';

const bundle = rules2014();
const rules = makeRules(bundle);
/** Все умения набора. @type {[string, any][]} */
const ACTS = [...rules.acts].map(([id, x]) => [id, x.a]);
const whens = (/** @type {any} */ a) => /** @type {string[]} */ ([]).concat(a.when || []);

// ——— слова в note и правило рядом ———

/** Действие «Атака» или «Рывок» названо словами, а правила рядом нет: почему так верно. @type {Record<string, string>} */
const WORDS_ONLY = {
  'invincible-conqueror': 'сам эффект добавляет удар действию «Атака», спрашивать нечего',
  'awakened-astral-self': 'сам эффект добавляет удар действию «Атака», спрашивать нечего',
  'fangs-of-the-fire-snake': 'включают до ударов: ци тратится, когда действие «Атака» начато',
  'spiked-grapple': 'захват действием «Атака» отдельной строкой не записан: удался ли он, знает игрок',
  'dread-ambusher': 'включают в начале хода, до действия «Атака»; лишний удар без этого действия ещё можно сделать, это отдельная находка',
};
/** Спрашивает ли запись про действие сама. @param {any} a */
const asks = (a) => !!(a.afterAct || a.instead || a.follows || a.grant?.part || /paid:attack/.test(a.if || '') || (a.atk && a.cost === 'action'));

test('«в действии Атака», «после Рывка» в словах умения: то же стоит в правиле', () => {
  const words = ACTS.filter(([, a]) => /действи[еяюи]м? «?(Атака|Рывок)/.test(a.note || '') && !asks(a)).map(([id]) => id);
  assert.deepEqual(words.sort(), Object.keys(WORDS_ONLY).sort(),
    'условие написано только словами: поставьте afterAct, afterBy, instead или paid:attack (engine/core/README.md) либо объясните в WORDS_ONLY');
});

// ——— два умения одного источника на одно попадание ———

/** Разные свойства одной вещи складываются: каждое со своим счётом или постоянное. */
const TOGETHER = new Set(['flayer-slayer', 'gauntlets-of-rage-l1', 'ranseur-of-torture', 'rod-of-lordly-might', 'staff-of-thunder-and-lightning', 'waythe', 'giant-slayer', 'favored-foe']);
/** Общий предел двух записей: семья (hitOne), раз в ход, общий запас. @param {any} a */
const limits = (a) => [a.hitOne && `one ${a.hitOne}`, a.turnOnce && `turn ${a.turnOnce}`, ...(a.pay || []).filter((/** @type {any} */ p) => p.res && !p.soft).map((/** @type {any} */ p) => `res ${p.res}`)].filter(Boolean);

test('два умения «к попаданию» из одного источника: либо одно на удар, либо названы складывающимися', () => {
  /** @type {Set<string>} */
  const bad = new Set();
  /** @param {any} o @param {string} own */
  const walk = (o, own) => {
    if (!o || typeof o !== 'object') return;
    if (Array.isArray(o)) { for (const x of o) walk(x, own); return; }
    const id = o.id || own;
    if (Array.isArray(o.acts) && !TOGETHER.has(id)) {
      const list = o.acts.filter((/** @type {any} */ a) => a && whens(a).includes('my-hit') && a.cost !== 'auto' && !a.needs);
      list.forEach((/** @type {any} */ a, /** @type {number} */ i) => {
        for (const b of list.slice(i + 1)) if (!limits(a).some((x) => limits(b).includes(x))) bad.add(`${id}: ${a.id} + ${b.id}`);
      });
    }
    for (const k of Object.keys(o)) walk(o[k], id);
  };
  walk(bundle, '');
  assert.deepEqual([...bad], [], 'на одно попадание можно взять оба: дайте им общее hitOne либо внесите источник в TOGETHER');
});

// ——— безоружный удар ———

/**
 * Где в книге «атака оружием» (weapon attack): безоружный удар тоже подходит. «Урон оружием», «оружие, которым попали» (нужна вещь в руке)
 * сюда не входят, у них стоит !atk:unarmed.
 */
const FIST_FITS = `stunning-strike eldritch-strike unwavering-mark life-divine-strike nature-divine-strike tempest-divine-strike trickery-divine-strike
war-divine-strike death-divine-strike forge-divine-strike order-divine-strike orders-wrath twilight-divine-strike colossus-slayer planar-warrior-hit
slayers-prey-hit drake-infused-strikes wolf-takedown divine-fury defensive-flourish slashing-flourish mobile-flourish masters-defensive-flourish
masters-slashing-flourish masters-mobile-flourish psychic-blades charge charge-2022 giant-strike-cloud-use giant-strike-fire-use giant-strike-frost-use
giant-strike-hill-use giant-strike-stone-use giant-strike-storm-use precise-strike-hit demoralizing-strike man-disarming-attack man-distracting-strike
man-goading-attack man-maneuvering-attack man-menacing-attack man-pushing-attack man-sweeping-attack man-trip-attack blood-fury-tattoo-p1 rogue-card-l1
booming-blade-hit green-flame-blade-hit hunters-mark-hit searing-smite-hit wrathful-smite-hit ensnaring-strike-hit thunderous-smite-hit
branding-smite-hit blinding-smite-hit staggering-smite-hit banishing-smite-hit`.split(/\s+/);

test('умение «к попаданию оружием» и безоружный удар: каждое решено по книге', () => {
  const now = ACTS.filter(([, a]) => whens(a).some((w) => ['my-hit', 'crit', 'my-dmg'].includes(w)) && /(^| )atk:weapon( |$)/.test(a.if || '') && !/atk:unarmed|atk:ranged|with:|item:|type:/.test(a.if)).map(([id]) => id);
  assert.deepEqual(now.sort(), [...FIST_FITS].sort(), 'в книге «урон оружием» — допишите !atk:unarmed; «атака оружием» — внесите в FIST_FITS');
});

// ——— сами находки, сыгранные по шагам ———

/**
 * Герой одного класса с подклассом.
 * @param {string} cls @param {number} n @param {string | null} sub @param {{picks?: Record<string, any>, items?: any[], feat?: string}} [o]
 */
function hero(cls, n, sub, o = {}) {
  /** @type {any} */
  const h = blankSorcerer('wild-magic');
  h.build.race = 'dwarf';
  h.build.sub = 'hill';
  h.build.base = { str: 14, dex: 14, con: 14, int: 14, wis: 14, cha: 14 };
  h.build.lv = Array.from({ length: n }, () => ({ cls, hp: 'avg', picks: {} }));
  h.build.lv[0].hp = 'max';
  if (sub) h.build.lv[rules.classes.get(cls).sub.at - 1].sub = sub;
  if (o.feat) h.build.gain = [{ kind: 'feat', id: o.feat, picks: {} }];
  const ids = Object.keys(o.picks || {});
  heroPlan(h, rules).slice(1).forEach((/** @type {any[]} */ q, /** @type {number} */ i) => { for (const d of q) if (ids.includes(d.id)) h.build.lv[i].picks[d.id] = o.picks?.[d.id]; });
  h.bag.items = (o.items || []).map(([id, eq], i) => ({ uid: `w${i}`, id, n: 1, ...(eq ? { eq } : {}) }));
  h.state.hp.cur = derive(h, rules).hp.max;
  return h;
}
/** Команды подряд; отказ — ошибка. @param {any} h @param {any[]} cmds @param {number[]} [vals] что выпадет */
function run(h, cmds, vals = []) {
  let i = 0;
  let r = /** @type {any} */ ({ hero: h });
  for (const cmd of cmds) {
    r = apply(r.hero, cmd, rules, { src: () => (vals[i++] ?? 1) - 1 });
    assert.equal(r.no, undefined, `${JSON.stringify(cmd)}: ${r.no?.n}`);
  }
  return r.hero;
}
const no = (/** @type {any} */ h, /** @type {any} */ cmd) => apply(h, cmd, rules, { src: () => 0 }).no;
const use = (/** @type {string} */ act, /** @type {any} */ o = {}) => ({ t: 'use', act, ...o });
const hit = (/** @type {string} */ w, /** @type {any} */ o = {}) => ({ t: 'attack', with: w, ...o });
const can = (/** @type {any} */ h, /** @type {string} */ w, /** @type {string} */ id) => offers(h, /** @type {any} */ ({ t: 'my-hit', with: w }), rules).list.find((/** @type {any} */ x) => x.id === id)?.can ?? false;
const on = (/** @type {any} */ h, /** @type {string} */ id) => (h.state.act || []).some((/** @type {any} */ a) => a.id === id);
const FIGHT = [{ t: 'fight.start' }, { t: 'turn.start' }];
const NEXT = [{ t: 'turn.end' }, { t: 'turn.start' }];

test('ПВ-3. Божественная кара (PHB): одна за попадание, обычная или по нежити', () => {
  const h = run(hero('paladin', 5, 'oath-of-devotion', { items: [['longsword', 'main']] }), [...FIGHT, hit('w0')], [15]);
  const both = no(h, hit('w0', { mode: 'dmg', add: [{ act: 'divine-smite', opts: { slot: 1 } }, { act: 'divine-smite-undead', opts: { slot: 1 } }] }));
  assert.equal(both?.code, 'combo');
  const one = run(h, [hit('w0', { mode: 'dmg', add: [{ act: 'divine-smite', opts: { slot: 1 } }] })]);
  assert.ok(no(one, use('divine-smite-undead', { slot: 1 })), 'вторая кара к тому же удару');
  const second = run(one, [hit('w0')], [15]);
  assert.ok(can(second, 'w0', 'divine-smite-undead'), 'к следующему удару снова можно');
});

test('ПВ-6. Отражение снарядов (PHB): бросить обратно можно, только если урон сбит до 0', () => {
  const m = run(hero('monk', 5, 'way-of-the-open-hand'), [{ t: 'fight.start' }]);
  const shot = (/** @type {number} */ n) => ({ t: 'hp.damage', n, type: 'pierce', dodge: true, by: 'deflect-missiles' });
  assert.equal(no(m, hit('deflect-missiles-throw'))?.code, 'if', 'ничего не поймано');
  assert.ok(!on(run(m, [shot(30)], [5]), 'deflect-missiles'), 'урон остался: снаряд не пойман');
  const got = run(m, [shot(5)], [5]);
  assert.ok(on(got, 'deflect-missiles'));
  const ki = derive(got, rules).res.ki.left;
  const back = run(got, [hit('deflect-missiles-throw')], [15]);
  assert.equal(derive(back, rules).res.ki.left, ki - 1);
  assert.ok(no(back, hit('deflect-missiles-throw')), 'снаряд один');
  assert.ok(no(run(got, [{ t: 'turn.start' }]), hit('deflect-missiles-throw')), 'к своему ходу бросать поздно');
});

test('ПВ-13. Ловкое парирование (XGE): рукопашное оружие кэнсэя в руке и безоружный удар действием «Атака»', () => {
  const picks = { 'kensei-melee': ['kensei-m-longsword'] };
  const kensei = (/** @type {any[]} */ items) => run(hero('monk', 5, 'way-of-the-kensei', { picks, items }), FIGHT);
  const h = kensei([['longsword', 'main']]);
  assert.equal(no(h, use('agile-parry'))?.code, 'act-first', 'ещё не бил');
  assert.equal(no(run(h, [hit('w0')], [15]), use('agile-parry'))?.code, 'act-first', 'бил только мечом');
  const ac = derive(h, rules).ac;
  const up = run(h, [hit('unarmed')], [15]);
  assert.equal(derive(run(up, [use('agile-parry')]), rules).ac, ac + 2);
  assert.ok(no(run(kensei([]), [hit('unarmed')], [15]), use('agile-parry')), 'пустые руки');
  assert.ok(no(run(kensei([['mace', 'main']]), [hit('unarmed')], [15]), use('agile-parry')), 'булава не оружие кэнсэя');
});

test('ПВ-16. Псионический удар (TCE): урон нанесён оружием, кулак не подходит', () => {
  const h = run(hero('fighter', 5, 'psi-warrior', { items: [['longsword', 'main']] }), FIGHT);
  assert.ok(can(run(h, [hit('w0')], [15]), 'w0', 'psionic-strike'));
  assert.ok(!can(run(h, [hit('unarmed')], [15]), 'unarmed', 'psionic-strike'));
});

test('ПМ-3. Росчерк клинка (XGE): к удару действия «Атака», а не к удару второй рукой', () => {
  const h = run(hero('bard', 5, 'swords', { items: [['shortsword', 'main'], ['shortsword', 'off']] }), [...FIGHT, hit('w0')], [15]);
  assert.ok(can(h, 'w0', 'slashing-flourish'));
  const off = run(h, [hit('w1', { off: true })], [15]);
  assert.ok(!can(off, 'w1', 'slashing-flourish'));
});

test('ПМ-6. «Когда вы попали», «к броску атаки»: из карточки без атаки запас не тратится, отказ говорит, что сделать', () => {
  const sword = [['longsword', 'main']];
  const death = run(hero('cleric', 6, 'death-domain', { items: sword }), FIGHT);
  const war = run(hero('cleric', 6, 'war-domain', { items: sword }), FIGHT);
  const refused = no(death, use('touch-of-death'));
  assert.deepEqual([refused?.code, refused?.go], ['after-hit', 'attack']);
  assert.match(refused?.n || '', /когда вы попали\. Сначала атакуйте/);
  run(death, [hit('w0'), use('touch-of-death')], [15]);
  assert.equal(no(war, use('guided-strike'))?.code, 'after-roll');
  const swung = run(war, [hit('w0')], [5]);
  const roll = swung.log.at(-1);
  assert.equal(no(swung, use('guided-strike'))?.code, 'after-roll', 'к какому броску, скажет окно броска');
  assert.equal(run(swung, [use('guided-strike', { opts: { roll: roll.id } })]).log.find((/** @type {any} */ x) => x.id === roll.id).total, roll.total + 10);
  // удар прошлого хода не считается; в чужой ход нужна своя провоцированная атака
  assert.equal(no(run(death, [hit('w0'), { t: 'turn.end' }], [15]), use('touch-of-death'))?.code, 'after-hit');
  // вне боя лист не мешает, а само попадание (offers) умение предлагает и без броска в приложении
  run(hero('cleric', 6, 'death-domain'), [use('touch-of-death')]);
  assert.ok(can(death, 'w0', 'touch-of-death'));
});

test('Удар Боевых искусств (PHB): после безоружного удара или оружия монаха, а не после любого', () => {
  const h = run(hero('monk', 5, 'way-of-the-open-hand', { items: [['longsword', 'main'], ['shortsword', null]] }), FIGHT);
  assert.equal(no(run(h, [hit('w0')], [15]), use('martial-arts-strike'))?.code, 'act-first', 'длинный меч не оружие монаха');
  run(h, [hit('unarmed'), use('martial-arts-strike')], [15]);
});

test('Атака, наделённая ци (TCE): только если ци потрачено частью действия', () => {
  const h = run(hero('monk', 5, 'way-of-the-open-hand'), [...FIGHT, hit('unarmed')], [15]);
  assert.equal(no(h, use('ki-fueled-attack'))?.code, 'act-first');
  run(h, [use('stunning-strike'), use('ki-fueled-attack')]);
});

test('Мастер древкового оружия (PHB): удар древком, только если всё действие «Атака» было древковым', () => {
  const h = run(hero('fighter', 5, 'champion', { feat: 'polearm-master', items: [['quarterstaff', 'main']] }), FIGHT);
  assert.equal(no(run(h, [hit('w0'), hit('unarmed')], [15, 15]), hit('polearm-master-butt'))?.code, 'act-first');
  run(h, [hit('w0'), hit('w0'), hit('polearm-master-butt')], [15, 15, 15]);
});

test('Налётчик (PHB): после действия «Рывок»', () => {
  const h = run(hero('fighter', 5, 'champion', { feat: 'charger', items: [['longsword', 'main']] }), FIGHT);
  assert.equal(no(h, use('charger-rush'))?.code, 'act-first');
  run(h, [use('dash'), use('charger-rush')]);
  assert.equal(no(run(h, [use('dash'), ...NEXT]), use('charger-rush'))?.code, 'act-first', 'рывок был в прошлом ходу');
});
