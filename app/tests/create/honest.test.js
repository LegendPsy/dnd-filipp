// Создание не обманывает (находки тестировщиков ПГ-1…6, 9, 12, 15, 2026-12-27): ничего не пропадает молча, смена ответа
// задним числом не оставляет чужого, кнопка «Создать героя» не молчит, пройденный шаг не открывается заново.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { creator } from '../../engine/create/create.js';
import { quick } from '../../rules/2014/create/quick.js';
import { rules2014 } from '../../rules/2014/index.js';
import { derive } from '../../engine/core/derive.js';
import { checkHero } from '../../engine/format/hero.js';

const C = creator(rules2014(), { quick });
const R = C.rules;
/** @param {any} d @param {string} id @returns {any} */
const q = (d, id) => C.questions(d).find((x) => x.id === id);
/** @param {any} d @param {string} id @param {string} opt @returns {any} */
const o = (d, id, opt) => q(d, id)?.options.find((/** @type {any} */ x) => x.id === opt);

/**
 * Пройти создание, как на экране: «Дальше» за «Дальше», совет ставится сам, свои ответы — own, иначе первое годное.
 * @param {Record<string, any>} own @param {any} [d] @param {string} [stop]
 */
function walk(own, d = C.start(), stop) {
  for (let i = 0; i < 80; i++) {
    const n = C.questions(d).find((x) => x.need && !x.done);
    if (!n || n.id === stop) return d;
    if (n.id in own) d = C.answer(d, n.id, own[n.id]);
    else if (n.id === 'name') d = C.answer(d, 'name', 'Проба');
    else if (n.rec !== null && n.rec !== undefined) d = C.advise(d, n.id);
    else {
      const ok = n.options.filter((x) => x.ok).map((x) => x.id);
      assert.ok(ok.length >= n.n, `тупик: «${n.title}»`);
      d = C.answer(d, n.id, n.kind === 'plus' ? Object.fromEntries(ok.slice(0, n.n).map((x) => [x, 1])) : n.n > 1 ? ok.slice(0, n.n) : ok[0]);
    }
  }
  throw new Error('создание не сходится');
}
/** @param {any} d */
const sheet = (d) => {
  const { hero, problems } = C.finish(d);
  assert.deepEqual(problems, []);
  assert.deepEqual(C.stops(d), []);
  return { hero, sh: derive(hero, R) };
};

test('ПГ-1: мастер назвал Силу 20, раса прибавляет ещё: упирается в 20, герой создаётся', () => {
  const base = { str: 20, dex: 12, con: 14, int: 10, wis: 10, cha: 8 };
  assert.equal(sheet(walk({ class: 'fighter', race: 'human', gen: 'manual', scores: base })).sh.scores.str, 20);
  // прибавка на выбор (гибкая) — так же
  const orc = walk({ class: 'fighter', race: 'orc-2022', gen: 'manual', scores: base, 'plus:orc-22-asi': { str: 2, con: 1 } });
  assert.equal(sheet(orc).sh.scores.str, 20);
});

test('ПГ-1: новая предыстория сама даёт навык, взятый взамен повтора: замену спрашивают снова, герой создаётся', () => {
  let d = walk({ class: 'fighter', race: 'human', bg: 'noble', 'fighter-skills': ['history', 'perception'], 'dup-skill': ['arcana'] });
  assert.deepEqual(d.picks0['dup-skill'], ['arcana']);
  d = C.answer(d, 'bg', 'sage');
  assert.equal(d.picks0['dup-skill'], undefined);
  sheet(walk({}, d));
});

test('ПГ-1: чего не ждали, то названо: ответы, которые проверка не приняла, стоят списком, а не молчат', () => {
  const d = walk({ class: 'fighter', race: 'human' });
  const broken = structuredClone(d);
  broken.picks0['human-language'] = 'нет-такого';
  assert.ok(C.finish(broken).problems.length);
  assert.deepEqual(C.stops(broken).map((x) => x.id), ['human-language']);
});

test('ПГ-2: компетентность плута — после навыков и только из своих; сняли навык, ушла и компетентность', () => {
  let d = walk({ class: 'rogue', race: 'human', bg: 'criminal' }, undefined, 'rogue-expertise-pick');
  const ids = C.questions(d).map((x) => x.id);
  assert.ok(ids.indexOf('rogue-expertise-pick') > ids.indexOf('rogue-skills'));
  assert.equal(o(d, 'rogue-expertise-pick', 'rogue-expertise-arcana').ok, false);
  assert.match(o(d, 'rogue-expertise-pick', 'rogue-expertise-arcana').why, /владение/);
  assert.ok(o(d, 'rogue-expertise-pick', 'rogue-expertise-stealth').ok);
  assert.ok(o(d, 'rogue-expertise-pick', 'rogue-expertise-thieves-tools').ok);
  d = C.answer(d, 'rogue-expertise-pick', ['rogue-expertise-stealth', 'rogue-expertise-perception']);
  const { sh } = sheet(walk({}, d));
  assert.equal(sh.skills.stealth.prof, 2);
  assert.equal(sh.skills.perception.prof, 2);
  // Скрытность дал преступник; сменили на мудреца, а в навыках плута её нет
  d = C.answer(C.answer(d, 'rogue-skills', ['perception', 'acrobatics', 'sleight', 'athletics']), 'bg', 'sage');
  assert.deepEqual(d.picks1['rogue-expertise-pick'], ['rogue-expertise-perception']);
});

test('ПГ-2: Домен знаний сам даёт владение вместе с компетентностью: выбор открыт', () => {
  const d = walk({ class: 'cleric', sub: 'knowledge-domain' }, undefined, 'knowledge-skills');
  assert.ok(o(d, 'knowledge-skills', 'knowledge-arcana').ok);
});

test('ПГ-3: сменили класс — то, что поставил совет, пересчитано; поставленное игроком не тронуто', () => {
  let d = walk({ class: 'wizard', race: 'human' });
  assert.equal(d.base?.int, 15);
  assert.equal(d.bg, 'sage');
  d = C.answer(d, 'class', 'barbarian');
  assert.deepEqual([d.base?.str, d.base?.con, d.base?.int, d.bg], [15, 14, 8, 'outlander']);
  const { sh } = sheet(walk({}, d));
  assert.equal(sh.scores.str, 16);

  const mine = { str: 8, dex: 14, con: 13, int: 15, wis: 12, cha: 10 };
  let e = walk({ class: 'wizard', race: 'human', scores: mine, bg: 'hermit' });
  e = C.answer(e, 'class', 'barbarian');
  assert.deepEqual(e.base, mine);
  assert.equal(e.bg, 'hermit');
});

test('совет ставится один раз: игрок убрал его сам — второй раз не ставим; вопрос сменился — ставим снова', () => {
  let d = walk({ class: 'fighter', race: 'human' });
  assert.ok(d.gear.pick['gear:cls:0'] !== undefined);
  d = C.answer(d, 'fighter-skills', null);
  assert.equal(C.advise(d, 'fighter-skills'), d);
  d = C.answer(d, 'class', 'barbarian');
  assert.equal(d.gear.pick['gear:cls:0'], undefined);
  assert.notEqual(C.advise(d, 'gear:cls:0').gear.pick['gear:cls:0'], undefined);
});

test('ПГ-5: доспех и оружие домена надеты сразу; без владения кольчуги и боевого молота не взять', () => {
  const life = walk({ class: 'cleric', sub: 'life-domain', race: 'human', 'gear:cls:1': '2' });
  const { hero, sh } = sheet(life);
  assert.equal(hero.bag.items.find((/** @type {any} */ x) => x.id === 'chain-mail')?.eq, 'armor');
  assert.equal(sh.ac, 18);
  const light = C.answer(life, 'sub', 'light-domain');
  assert.equal(light.gear.pick['gear:cls:1'], undefined);
  assert.equal(o(light, 'gear:cls:1', '2').ok, false);
  assert.equal(o(light, 'gear:cls:0', '1').ok, false);
  // Домен войны и дварф владеют боевым молотом
  assert.ok(o(C.answer(light, 'sub', 'war-domain'), 'gear:cls:0', '1').ok);
  assert.ok(o(C.answer(light, 'race', 'dwarf'), 'gear:cls:0', '1').ok);
});

test('ПГ-6: «Своя предыстория» с умением, которое даёт черту: черта в списке, герой создаётся', () => {
  const opts = q(C.answer(C.answer(C.start(), 'class', 'monk'), 'bg', 'custom-background'), 'custom-background-feature').options;
  const gifts = opts.filter((/** @type {any} */ x) => R.choices.get('custom-background-feature')?.c.from.opts.find((/** @type {any} */ y) => y.id === x.id)?.choose?.some((/** @type {any} */ c) => c.from.feats));
  assert.ok(gifts.length > 5);
  for (const f of gifts) sheet(walk({ class: 'monk', race: 'human', bg: 'custom-background', 'custom-background-feature': f.id }));
});

test('ПГ-9: один инструмент из двух мест меняют на любой другой, выбранный второй раз не взять', () => {
  let d = walk({ class: 'rogue', race: 'human', bg: 'criminal' }, undefined, 'dup-tool');
  const dup = q(d, 'dup-tool');
  assert.equal(dup.n, 1);
  assert.equal(o(d, 'dup-tool', 'thieves-tools').ok, false);
  d = C.answer(d, 'dup-tool', ['lute']);
  const { hero, sh } = sheet(walk({}, d));
  assert.ok(sh.prof.tools.includes('lute') && sh.prof.tools.includes('thieves-tools'));
  // предыстория другая — повтора нет, и замена ушла
  assert.equal(C.answer(d, 'bg', 'sage').picks0['dup-tool'], undefined);
  assert.equal(q(C.answer(d, 'bg', 'sage'), 'dup-tool'), undefined);
  // формат: замена без повтора и замена на то же самое — ошибка
  const bad = structuredClone(hero);
  bad.build.picks['dup-tool'] = ['thieves-tools'];
  assert.match(checkHero(bad, R).join(), /уже есть/);
  bad.build.picks['dup-tool'] = ['lute', 'drum'];
  assert.match(checkHero(bad, R).join(), /инструментами 1, а замен 2/);
  // бард: инструмент артиста второй раз не предлагают
  const bard = walk({ class: 'bard', race: 'human', bg: 'entertainer', 'entertainer-music': 'lute' }, undefined, 'bard-instruments-pick');
  assert.equal(o(bard, 'bard-instruments-pick', 'lute').ok, false);
});

test('ПГ-9: заговор, который уже есть с той же характеристикой, закрыт; с другой — можно, но сказано', () => {
  const light = walk({ class: 'cleric', sub: 'light-domain', race: 'human' }, undefined, 'cleric-cantrips');
  assert.deepEqual([o(light, 'cleric-cantrips', 'light').ok, o(light, 'cleric-cantrips', 'light').why], [false, 'у вас уже есть']);
  assert.ok(!q(light, 'cleric-cantrips').rec.includes('light'));
  // выбрал «Свет», а потом стал жрецом Света: заговор снят, место снова свободно
  let life = walk({ class: 'cleric', sub: 'life-domain', race: 'human', 'cleric-cantrips': ['light', 'guidance', 'mending'] });
  life = C.answer(life, 'sub', 'light-domain');
  assert.deepEqual(life.picks1['cleric-cantrips'], ['guidance', 'mending']);
  // высший эльф-жрец: заговор эльфа от Интеллекта, жреца от Мудрости — взять можно
  const elf = walk({ class: 'cleric', sub: 'life-domain', race: 'elf', 'race-sub': 'high', 'high-elf-cantrip': 'light' }, undefined, 'cleric-cantrips');
  assert.deepEqual([o(elf, 'cleric-cantrips', 'light').ok, o(elf, 'cleric-cantrips', 'light').why], [true, 'у вас уже есть']);
});

test('ПГ-12: вопрос внутри черты идёт сразу за ней, на её шаге', () => {
  const d = walk({ class: 'wizard', race: 'human-variant', 'variant-human-feat': 'rune-shaper' }, undefined, 'gen');
  const ids = C.questions(d).map((x) => x.id);
  const at = ids.indexOf('variant-human-feat');
  const kid = C.questions(d)[at + 1];
  assert.equal(kid.step, 'race');
  assert.match(kid.title, /Характеристика заклинаний/);
});

test('черта не разрешает сама себя: её собственные заклинания требования «умеет колдовать» не выполняют', () => {
  const feats = (/** @type {string} */ cls) => q(C.answer(C.answer(C.start(), 'class', cls), 'race', 'human-variant'), 'variant-human-feat').options.filter((/** @type {any} */ o) => o.ok !== false).map((/** @type {any} */ o) => o.id);
  const fighter = feats('fighter'), wizard = feats('wizard');
  for (const id of ['spell-sniper', 'war-caster', 'rune-shaper', 'eldritch-adept']) assert.deepEqual([fighter.includes(id), wizard.includes(id)], [false, true], id);
});

test('ПГ-15: имя пишут, а не выбирают', () => {
  assert.equal(q(C.start(), 'name').todo, 'Напишите имя.');
  assert.equal(q(C.answer(C.answer(C.start(), 'name', 'И'), 'name', ''), 'name').todo, 'Напишите имя.');
});

// Случайные герои: ответы как попало, по дороге меняют класс, расу, предысторию. Числа одни и те же при каждом запуске.
test('случайные герои: тупиков нет, пройденный шаг не открывается, всё готовое создаётся', () => {
  let seed = 20261227;
  const rnd = () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  /** @param {any[]} a */
  const some = (a) => a.map((x) => [rnd(), x]).sort((x, y) => x[0] - y[0]).map((x) => x[1]);
  /** @param {any} d @param {any} n */
  const any = (d, n) => {
    if (n.kind === 'gold') return C.roll(d, 'gold');
    if (n.kind === 'scores') {
      if (d.gen === 'roll' && !d.rolls) return C.roll(d, 'scores');
      return C.answer(d, 'scores', d.gen === 'manual' ? Object.fromEntries(['str', 'dex', 'con', 'int', 'wis', 'cha'].map((a) => [a, 3 + Math.floor(rnd() * 18)])) : n.rec);
    }
    if (n.id === 'name') return C.answer(d, 'name', 'И');
    const ok = n.options.filter((/** @type {any} */ x) => x.ok).map((/** @type {any} */ x) => x.id);
    assert.ok(ok.length >= n.n, `тупик «${n.title}»: ${d.cls} ${d.sub} ${d.race} ${d.bg} ${d.camp}`);
    const v = some(ok).slice(0, n.n);
    return C.answer(d, n.id, n.kind === 'plus' ? Object.fromEntries(v.map((x) => [x, 1])) : n.n > 1 ? v : v[0]);
  };
  for (let i = 0; i < 60; i++) {
    let d = C.start();
    let changed = false;
    let seen = -1;
    for (let k = 0; k < 120; k++) {
      const qs = C.questions(d).filter((x) => x.need);
      const at = qs.findIndex((x) => !x.done);
      if (at < 0) break;
      const back = qs.findIndex((x) => x.id === qs[at].id);
      assert.ok(changed || back >= seen, `пройденный шаг открылся: «${qs[at].title}» ${d.cls} ${d.race} ${d.bg}`);
      seen = at;
      const adv = rnd() < 0.5 ? C.advise(d, qs[at].id) : d;
      d = adv === d ? any(d, qs[at]) : adv;
      if (i % 2 && k > 6 && rnd() < 0.06) {
        const who = some(C.questions(d).filter((x) => ['class', 'sub', 'race', 'race-sub', 'bg', 'camp'].includes(x.id) && x.done))[0];
        d = any(d, who);
        changed = true;
      }
    }
    const name = [d.cls, d.sub, d.race, d.rsub, d.bg, d.camp].join(' ');
    assert.deepEqual(C.stops(d).map((x) => x.id), [], name);
    assert.deepEqual(C.finish(d).problems, [], name);
  }
});

test('предыстория обещает черту, которая уже есть от расы: спрашивать нечего, герой собирается; сменил черту расы — вопрос вернулся (СМ-11)', () => {
  const race = 'custom-lineage';
  const only = [...R.backgrounds.values()].flatMap((bg) => (bg.feats || []).flatMap((/** @type {any} */ f) => f.choose || [])
    .filter((/** @type {any} */ c) => Array.isArray(c.from?.feats) && c.from.feats.length === 1).map((/** @type {any} */ c) => ({ bg: bg.id, id: c.id, feat: c.from.feats[0] })));
  assert.ok(only.length >= 10, 'предыстории с обещанной чертой');
  let n = 0;
  for (const x of only) {
    let d = C.answer(C.answer(C.start(), 'class', 'fighter'), 'race', race);
    const free = q(d, `${race}-feat`)?.options.filter((/** @type {any} */ o) => o.ok) || [];
    if (!free.some((/** @type {any} */ o) => o.id === x.feat)) continue;
    n++;
    d = C.answer(C.answer(d, `${race}-feat`, x.feat), 'bg', x.bg);
    const got = q(d, x.id);
    assert.deepEqual([got?.n, got?.need, got?.done, got?.options.map((/** @type {any} */ o) => o.ok)], [0, true, true, [false]], x.bg);
    assert.match(String(got?.about), /уже есть/);
    const made = C.finish(walk({}, d));
    assert.deepEqual(made.problems, [], x.bg);
    assert.equal(made.hero.build.picks[x.id], undefined);
    d = C.answer(d, `${race}-feat`, free.find((/** @type {any} */ o) => o.id !== x.feat)?.id);
    assert.deepEqual([q(d, x.id)?.n, q(d, x.id)?.done], [1, false], `${x.bg}: черта снова нужна`);
  }
  assert.ok(n >= 5, `проверено предысторий: ${n}`);
});
