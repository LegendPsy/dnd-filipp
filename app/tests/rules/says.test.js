// Напоминания там, где решает игрок (второй заход «Обещаний», 2027-01-01): правило работает само, расчёт о нём знает,
// а человек узнаёт в ту минуту, когда выбирает. Здесь: у каждой минуты есть окно, слова годятся строке, и сами находки.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { makeRules } from '../../engine/format/check.js';
import { checkHero } from '../../engine/format/hero.js';
import { SAYS, CONDITIONS } from '../../engine/format/dict.js';
import { apply } from '../../engine/core/apply.js';
import { derive } from '../../engine/core/derive.js';
import { says } from '../../engine/core/says.js';
import { surpOpen } from '../../engine/core/time.js';
import { standCost } from '../../engine/core/life.js';
import { condWhy } from '../../engine/core/ctx.js';
import { condCheck } from '../../engine/ui/cond-check.js';
import { longSpan } from '../../engine/ui/rest.js';
import { usesPact } from '../../engine/ui/tile.js';
import { rollMeaning } from '../../engine/ui/roll-meaning.js';
import { rules2014 } from '../../rules/2014/index.js';
import { standInBundle, walk } from './helpers.js';
import { rageHero, wildHero, sorcHero, lockHero, bardHero, handsHero, channelHero } from '../helpers/feature-heroes.js';

const data = rules2014();
const rules = makeRules(data);
const bundle = standInBundle();
const app = new URL('../../', import.meta.url).pathname;

/** @param {any} hero @param {any[]} cmds @param {number[]} [dice] числа на кубиках по порядку */
function run(hero, cmds, dice = []) {
  let h = structuredClone(hero), i = 0;
  /** @type {any} */
  let out = {};
  const events = [];
  for (const cmd of cmds) {
    const r = /** @type {any} */ (apply(h, cmd, rules, { src: /** @type {any} */ ((/** @type {number} */ n) => Math.min(n, dice[i++] ?? 10) - 1) }));
    assert.equal(r.no ?? null, null, `${cmd.t}: ${r.no?.n}`);
    h = r.hero; out = r.out; events.push(...r.events);
  }
  return { hero: h, out, events };
}
/** @param {any} hero @param {any} cmd */
const no = (hero, cmd) => /** @type {any} */ (apply(structuredClone(hero), cmd, rules, { src: () => 0 })).no ?? null;
/** @param {any} hero @param {(h: any) => void} f */
const tune = (hero, f) => { const h = structuredClone(hero); f(h); return h; };
const FIGHT = [{ t: 'fight.start' }, { t: 'turn.start' }];

/** Все файлы экранов. @param {string} d @returns {string[]} */
const files = (d) => fs.readdirSync(d, { withFileTypes: true }).flatMap((x) => (x.isDirectory() ? files(path.join(d, x.name)) : x.name.endsWith('.js') ? [path.join(d, x.name)] : []));

// ——— общая деталь ———

test('у каждой минуты напоминания есть окно, которое её показывает', () => {
  const src = files(app + 'engine/ui').map((f) => fs.readFileSync(f, 'utf8')).join('\n');
  // «Рывок», «Засада»: окно общего действия зовёт remind со своим именем
  const byName = /remind\(ctx, body, a\.id/.test(src) ? ['dash', 'hide'] : [];
  const calls = [...src.matchAll(/(?:remind|says)\(([^\n]*)/g)].map((m) => m[1]).join('\n');
  for (const k of Object.keys(SAYS)) assert.ok(byName.includes(k) || calls.includes(`'${k}'`) || src.includes(`'say.${k}'`), `минуту «${k}» (${SAYS[/** @type {keyof typeof SAYS} */ (k)]}) не показывает ни одно окно`);
});

test('строку напоминания рисует одна деталь', () => {
  const own = files(app + 'engine/ui').filter((f) => /['"][^'"]*say-line/.test(fs.readFileSync(f, 'utf8'))).map((f) => path.basename(f)).sort();
  assert.deepEqual(own, ['parts-list.js', 'remind.js']);
});

test('слова напоминаний годятся строке: без точки, вопроса, латиницы и внутренних слов', () => {
  let n = 0;
  const seen = new WeakSet();
  /** @param {any} x @param {string} at */
  const go = (x, at) => {
    if (!x || typeof x !== 'object' || seen.has(x)) return;
    seen.add(x);
    const id = x.id || at;
    if (typeof x.k === 'string' && x.k.startsWith('say.') && !['say.spell', 'say.dmg'].includes(x.k)) { // эти две строки — после заклинания и после урона, своим путём ядра
      n++;
      assert.ok(x.k.slice(4) in SAYS, `${id}: нет минуты ${x.k}`);
      assert.match(x.v, /^[«\dа-яё−+]/, `${id}: слова идут после «имя:», с маленькой буквы — ${x.v}`);
      assert.doesNotMatch(x.v, /[.?!]$|[a-z]{3,}/, `${id}: ${x.v}`);
    }
    for (const v of Array.isArray(x) ? x : Object.values(x)) go(v, id);
  };
  go(data, '');
  assert.ok(n > 50, `напоминаний всего ${n}`);
});

// ——— внезапность ———

test('застали врасплох: отметить можно и в свой первый ход, пока ничего не потрачено', () => {
  const h = run(sorcHero(), FIGHT).hero;
  assert.ok(surpOpen(h.state.turn));
  const s = run(h, [{ t: 'fight.start', surp: true }]).hero;
  assert.equal(s.state.turn.surp, true);
  const spent = run(h, [{ t: 'use', act: 'dodge' }]).hero;
  assert.equal(surpOpen(spent.state.turn), false);
});

test('«Дикий инстинкт»: застигнутый врасплох варвар входит в Ярость и действует как обычно', () => {
  const h = run(wildHero(7), [{ t: 'fight.start', surp: true }, { t: 'turn.start' }]).hero;
  assert.ok(no(h, { t: 'use', act: 'dodge' }), 'до Ярости действовать нельзя');
  const r = run(h, [{ t: 'use', act: 'rage' }]).hero;
  assert.ok(!r.state.turn.surp);
  assert.equal(no(r, { t: 'use', act: 'dodge' }), null);
  // до 7 уровня умения нет
  const low = run(wildHero(6), [{ t: 'fight.start', surp: true }, { t: 'turn.start' }]).hero;
  assert.ok(no(low, { t: 'use', act: 'rage' }));
});

// ——— отказ раньше вопросов ———

test('действие потрачено или ход чужой: об этом говорят до «какой вариант?» и «на кого?»', () => {
  // Духовные стражи спрашивают вид урона
  const h = tune(channelHero(), (x) => { x.state.prep.cleric = ['spirit-guardians']; x.state.slots = {}; });
  const cmd = { t: 'cast', spell: 'spirit-guardians', slot: 3 };
  assert.equal(no(run(h, FIGHT).hero, cmd).code, 'need');
  assert.equal(no(run(h, [...FIGHT, { t: 'use', act: 'dodge' }]).hero, cmd).code, 'no-action');
  assert.notEqual(no(run(h, [{ t: 'fight.start' }]).hero, cmd).code, 'need');
});

test('недееспособный: причиной названо то, что и правда отнимает действия', () => {
  assert.equal(condWhy({ cond: ['blinded', 'prone', 'stunned', 'incapacitated'] }), CONDITIONS.stunned.toLowerCase());
  assert.equal(condWhy({ cond: ['charmed', 'incapacitated'] }), CONDITIONS.incapacitated.toLowerCase());
});

// ——— «Испуганный» и источник страха ———

test('источник страха не виден: помехи нет, состояние остаётся', () => {
  const h = tune(handsHero(), (x) => { x.state.cond = [{ id: 'frightened' }]; });
  const dis = (/** @type {any} */ x) => { const e = run(x, [{ t: 'roll.check', ab: 'str' }]).events.find((/** @type {any} */ y) => y.kind === 'check'); return e?.adv; };
  assert.equal(dis(h), -1);
  const far = run(h, [{ t: 'cond.on', id: 'frightened', far: true }]).hero;
  assert.ok(!dis(far));
  assert.equal(far.state.cond.length, 1);
});

// ——— заклинания ———

test('вредное заклинание не предлагают наложить на себя; «Предвидение» живёт только на одном', () => {
  for (const id of ['divine-word', 'imprisonment']) assert.equal(rules.spells.get(id).tgt?.self, false, id);
  assert.equal(rules.spells.get('foresight').one, true);
  assert.equal(rules.spells.get('create-homunculus').summon.mortal, true);
});

test('«Усиление навыка» на себя: только свои навыки без удвоения', () => {
  const h = tune(bardHero(9, 'lore'), (x) => { x.state.prep = {}; });
  const sh = derive(h, rules);
  const n = no(tune(h, (x) => { x.state.prep = {}; }), { t: 'onme.add', kind: 'spell', id: 'skill-empowerment' });
  if (n?.code === 'need') for (const k of n.need.from) assert.equal(sh.skills[k].prof, 1, k);
  else assert.ok(n, 'без навыка не накладывается');
});

// ——— высший демон ———

test('высший демон: истинное имя даёт помеху, а пропущенный «Его ход» не отменяет спасбросок', () => {
  const h = tune(lockHero(7), (x) => {
    x.state.sum = [{ uid: 's1', id: 'barlgura', via: 'summon-greater-demon', hp: { cur: 68, temp: 0 }, slot: 4 }];
  });
  assert.deepEqual(checkHero(h, rules).filter((/** @type {string} */ e) => /sum/.test(e)), []);
  const base = [{ t: 'fight.start' }, { t: 'turn.start' }, { t: 'turn.end' }, { t: 'turn.start' }];
  const one = run(h, base, [1, 1, 1, 1]);
  const e1 = one.events.filter((/** @type {any} */ e) => e.tags?.includes('loose'));
  assert.equal(e1.length, 1, 'за прошедший раунд один спасбросок');
  assert.ok(!e1[0].adv);
  assert.match(rollMeaning(e1[0], []), /слушается вас|выходит из-под контроля/);
  const named = run(h, [{ t: 'summon.loose', uid: 's1', name: true }, ...base], [1, 1, 1, 1, 1, 1]);
  const e2 = named.events.find((/** @type {any} */ e) => e.tags?.includes('loose'));
  assert.equal(e2.adv, -1);
  assert.equal(e2.dice.length, 2);
  assert.deepEqual(checkHero(named.hero, rules).filter((/** @type {string} */ e) => /sum/.test(e)), []);
});

// ——— разное ———

test('ячейка договора, сон, подъём, состояния: числа и слова из самого листа', () => {
  const lock = derive(lockHero(5), rules);
  assert.equal(usesPact(lock, 'fireball', undefined), false);
  const s = derive(rageHero(5), rules);
  assert.equal(standCost(s), s.speed.walk / 2);
  assert.ok(longSpan(s));
  const d = { on: new Set(['charmed']), exh: 0 };
  assert.ok(condCheck(rageHero(5), rules, ['charmed'], d));
  assert.deepEqual(says(s, 'cast'), []);
});

/** Герой класса с подклассом на уровне L, как его собирает общий помощник. @param {string} cls @param {string} sub @param {number} L */
function grown(cls, sub, L) {
  /** @type {any} */
  let out = null;
  walk(sub, bundle, (/** @type {number} */ lvl, /** @type {any} */ h) => { if (lvl === L) out = structuredClone(h); }, cls);
  return out;
}

test('«Техника пьяницы»: эффект приходит вместе со Шквалом сам, и об этом сказано', () => {
  const h = grown('monk', 'way-of-the-drunken-master', 5);
  const s = run(h, [...FIGHT, { t: 'use', act: 'flurry-of-blows' }].slice(0, 2)).hero;
  s.state.turn.used = { action: 1, attack: 1, atk: 0 };
  const r = /** @type {any} */ (apply(s, { t: 'use', act: 'flurry-of-blows' }, rules, { src: () => 0 }));
  assert.equal(r.no ?? null, null, r.no?.n);
  assert.ok(r.hero.state.act.some((/** @type {any} */ a) => a.id === 'drunken-technique'));
  assert.ok(r.out.say.some((/** @type {any} */ x) => x.n === 'Техника пьяницы'));
  assert.deepEqual(checkHero(r.hero, rules).filter((/** @type {string} */ e) => /state/.test(e)), []);
  // «Исцеляющая рука» внутри Шквала своей цены не просит
  const left = (/** @type {any} */ x) => /** @type {any} */ (derive(x, rules).res.ki).left;
  assert.equal(left(r.hero), left(s) - 1);
});

test('«Мерцание»: напоминает о себе в конце хода', () => {
  assert.equal(/** @type {any} */ (rules.acts.get('blink-roll')).a.when, 'turn-end');
});
