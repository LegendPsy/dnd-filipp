// @ts-check
// Вечер телефонов-роботов: шесть телефонов в партии, хиты меняются раз в несколько секунд, связь рвётся и возвращается,
// приложение сворачивают и закрывают, монеты ходят в казну и обратно. У первого игрока два устройства (телефон и планшет),
// и он пересаживается с одного на другое. В конце у всех должно быть одно и то же.
//   node tools/robots/evening.js [--parties 1] [--phones 6] [--seconds 60] [--every 3] [--calm] [--closed 1]
//     --every   раз во сколько секунд меняется каждый герой
//     --calm    без поломок: считаем, сколько уходит звонков и запросов на одно изменение
//     --closed  у скольких телефонов партии канал звонков не открывается (они спрашивают сами)
// Нужен свой пробный Supabase (README.md рядом). На настоящий сервер роботы не ходят никогда.

import { makePhone } from './phone.js';
import { makeRules } from '../../engine/format/check.js';
import { rules2014 } from '../../rules/2014/index.js';
import { SORC5 } from '../../samples/sorc5.js';

const URL_ = process.env.ROBOT_URL || 'http://127.0.0.1:54321';
const KEY = process.env.ROBOT_KEY || 'sb_publishable_ACJWlzQHlZjBrEguHvfOxg_3BJgxAaH'; // общий ключ пробного Supabase, у всех одинаковый
if (!/^https?:\/\/(127\.0\.0\.1|localhost)(:|\/|$)/.test(URL_)) throw new Error('Роботы ходят только на свой пробный сервер (127.0.0.1)');

const arg = (/** @type {string} */ k, /** @type {number} */ d) => { const i = process.argv.indexOf('--' + k); return i < 0 ? d : Number(process.argv[i + 1]); };
const PARTIES = arg('parties', 1), PHONES = arg('phones', 6), SECONDS = arg('seconds', 60), CLOSED = arg('closed', 1), EVERY = arg('every', 3) * 1000;
const CALM = process.argv.includes('--calm');
const GOLD = 500;

const rules = makeRules(rules2014());
const nap = (/** @type {number} */ ms) => new Promise((ok) => setTimeout(ok, ms));
const rnd = (/** @type {number} */ a, /** @type {number} */ b) => a + Math.random() * (b - a);
const pick = (/** @type {any[]} */ xs) => xs[Math.floor(Math.random() * xs.length)];

/** Сколько ждали соратники: спокойно; у кого канал закрыт; после обрыва (от возвращения сети); после молчаливого обрыва. */
const waits = /** @type {Record<string, number[]>} */ ({ calm: [], closed: [], after: [], silent: [] });
/** Что пошло не так. @type {string[]} */
const bad = [];

/** @param {number} no */
async function party(no) {
  /** @type {any[]} */
  const team = [];
  for (let i = 0; i < PHONES; i++) {
    const name = `Р${no}-${i}`;
    const hero = structuredClone(SORC5);
    hero.who = { ...hero.who, name: `${name}#0`, ...(i === 1 ? { portrait: 'data:image/jpeg;base64,' + 'A'.repeat(60_000) } : {}) };
    hero.bag = { ...hero.bag, money: { gp: GOLD } };
    /** Когда робот изменился: шаг → время. */
    const steps = [0];
    const bot = /** @type {any} */ ({ name, i, steps, closed: i >= PHONES - CLOSED,
      /** Последняя беда: чем кончилась и когда. */
      trouble: { on: false, kind: '', end: 0 } });
    /** Устройство игрока: seen — какой шаг каждого соратника на нём уже видели. */
    const device = () => {
      const seen = new Map();
      const d = { seen, rev: 0, phone: makePhone({ url: URL_, key: KEY, rules, hero, home: `10.0.0.${no}`, noLive: bot.closed, saw: (p) => saw(bot, d, p) }) };
      return d;
    };
    bot.now = device();
    if (!i && !CALM) bot.near = device();
    team.push(bot);
  }

  /** На экране «Партии» новое: что из этого впервые и сколько шло. @param {any} bot @param {any} d @param {any} p */
  function saw(bot, d, p) {
    const now = Date.now();
    if (!p) return;
    if (p.rev < d.rev) bad.push(`${bot.name}: версия пошла назад, ${d.rev} → ${p.rev}`);
    d.rev = p.rev;
    for (const m of p.members) {
      if (m.me) continue;
      const [who, step] = String(m.card.n).split('#');
      const from = team.find((x) => x.name === who);
      const was = d.seen.get(who) ?? 0, to = Number(step);
      if (to < was) bad.push(`${bot.name}: у ${who} шаг пошёл назад, ${was} → ${to}`);
      d.seen.set(who, to);
      if (d !== bot.now) continue; // второе устройство: важно только, что сошлось
      for (let s = was + 1; s <= to; s++) {
        const [a, b] = [from.trouble, bot.trouble];
        const start = Math.max(from.steps[s], a.end, b.end);
        // о молчаливом обрыве телефон узнаёт сам, по молчанию на «ты здесь?», не сразу
        const dumb = [a, b].some((t) => t.kind === 'silent' && now - t.end < 15_000);
        const kind = bot.closed ? 'closed' : dumb ? 'silent' : start === from.steps[s] ? 'calm' : 'after';
        if (!a.on && !b.on) waits[kind].push(now - start);
      }
    }
  }

  await Promise.all(team.map((b) => b.now.phone.open()));
  const made = await team[0].now.phone.make('Роботы');
  const code = made.party.code;
  for (const b of team.slice(1)) await b.now.phone.join(code);
  for (const b of team) if (b.near) await b.near.phone.open(b.now.phone.id);
  const all = team.flatMap((b) => [b.now, ...(b.near ? [b.near] : [])].map((d) => d.phone));
  for (const x of all) x.look(true);
  await nap(1500);
  const zero = all.map((x) => structuredClone(x.count));

  const end = Date.now() + SECONDS * 1000;
  let changes = 0, moves = 0;
  /** Игра: ранили, вылечили, монеты. @param {any} bot */
  async function plays(bot) {
    await nap(rnd(0, EVERY));
    let move = Date.now() + SECONDS * 300;
    while (Date.now() < end) {
      if (bot.near && Date.now() > move) {
        // пересел на другое устройство: дождался, пока на нём то же самое, и играет дальше
        move = Date.now() + SECONDS * 300;
        const to = bot.near.phone, from = bot.now.phone;
        for (let k = 0; k < 150 && (from.waiting || from.status.server !== 'same' || to.hero.who.name !== from.hero.who.name); k++) await nap(100);
        if (to.hero.who.name !== from.hero.who.name) bad.push(`${bot.name}: второе устройство отстало`);
        [bot.now, bot.near] = [bot.near, bot.now];
        moves++;
      }
      const phone = bot.now.phone;
      const h = phone.hero.state.hp.cur;
      const n = bot.steps.length;
      bot.steps.push(Date.now());
      phone.hero.who.name = `${bot.name}#${n}`; // шаг виден в карточке: по нему и узнаём, что дошло
      if (!phone.do({ t: h > 12 ? 'hp.damage' : 'hp.heal', n: 1 + (n % 9) })) phone.do({ t: 'hp.damage', n: 1 });
      changes++;
      if (!CALM && Math.random() < 0.25) phone.coins(pick([5, 10, -5, -10]));
      await nap(rnd(EVERY * 0.5, EVERY * 1.5));
    }
  }
  /** Беды: обрыв, молчаливый обрыв, свернули, закрыли, потерялся ответ. @param {any} bot */
  async function breaks(bot) {
    const t = bot.trouble;
    const begin = (/** @type {string} */ kind) => { t.on = true; t.kind = kind; };
    const over = () => { t.on = false; t.end = Date.now(); };
    await nap(rnd(2000, 9000));
    while (Date.now() < end - 9000) {
      const { phone } = bot.now;
      const kind = pick(['cut', 'cut', 'silent', 'hide', 'again', 'lose', 'tab', 'roll']);
      begin(kind);
      if (kind === 'cut') { phone.lost(true); await nap(rnd(1500, 7000)); phone.back(true); over(); }
      if (kind === 'silent') { phone.lost(false); await nap(rnd(1500, 7000)); phone.back(false); over(); }
      if (kind === 'hide') { phone.hide(); await nap(rnd(1000, 6000)); over(); phone.show(); }
      if (kind === 'again') { await phone.again(); over(); }
      if (kind === 'lose') { phone.net.lose = 2; await nap(3000); phone.net.lose = 0; over(); }
      if (kind === 'tab') { phone.look(false); await nap(rnd(1000, 5000)); over(); phone.look(true); }
      if (kind === 'roll') { phone.busy(true); await nap(rnd(1000, 4000)); phone.busy(false); over(); }
      await nap(rnd(4000, 11000));
    }
  }
  await Promise.all(team.flatMap((b) => [plays(b), ...(CALM ? [] : [breaks(b)])]));

  // вечер кончился: у всех одно и то же, и как быстро
  const t0 = Date.now();
  const same = () => {
    const now = team.map((b) => b.now.phone.card().n);
    return all.every((x) => !x.waiting && x.status.server === 'same' && x.party?.members.map((/** @type {any} */ m) => m.card.n).sort().join() === [...now].sort().join())
      && new Set(all.map((x) => JSON.stringify([x.party?.money, x.party?.rev]))).size === 1
      && team.every((b) => !b.near || JSON.stringify(b.near.phone.hero) === JSON.stringify(b.now.phone.hero));
  };
  while (!same() && Date.now() - t0 < 45_000) await nap(100);
  const settled = Date.now() - t0;
  if (!same()) bad.push(`партия ${no}: не сошлось: ${all.map((x) => `${x.card().n} rev ${x.party?.rev} ждёт ${x.waiting} сервер ${x.status.server}`).join('; ')}`);
  for (const b of team) {
    const mine = b.now.phone.card(), m = team[0].now.phone.party.members.find((/** @type {any} */ x) => x.card.n === mine.n);
    if (m && JSON.stringify(m.card.hp) !== JSON.stringify(mine.hp)) bad.push(`${b.name}: у соратников хиты ${m.card.hp}, у себя ${mine.hp}`);
  }
  const gold = team.reduce((s, b) => s + (b.now.phone.hero.bag.money.gp || 0), team[0].now.phone.party.money.gp || 0);
  if (gold !== GOLD * PHONES) bad.push(`партия ${no}: золота было ${GOLD * PHONES}, стало ${gold}`);
  const spent = all.map((x, i) => diff(x.count, zero[i]));
  for (const x of all) x.quit();
  return { changes, moves, settled, spent };
}

/** @param {any} a @param {any} b @returns {any} */
const diff = (a, b) => Object.fromEntries(Object.entries(a).map(([k, v]) => [k, typeof v === 'object' ? diff(v, b[k] || {}) : v - (b[k] || 0)]));
/** @param {number[]} xs */
const line = (xs) => {
  const s = [...xs].sort((a, b) => a - b), at = (/** @type {number} */ q) => (s[Math.min(s.length - 1, Math.floor(s.length * q))] / 1000).toFixed(2);
  return s.length ? `${s.length} раз, обычно ${at(0.5)} с, 95 из 100 до ${at(0.95)} с, самое долгое ${at(1)} с` : 'не было';
};

const all = await Promise.all(Array.from({ length: PARTIES }, (_, i) => nap(i * 60).then(() => party(i + 1))));
const sum = (/** @type {(c: any) => number} */ f) => all.reduce((s, p) => s + p.spent.reduce((/** @type {number} */ q, /** @type {any} */ c) => q + f(c), 0), 0);
const changes = all.reduce((s, p) => s + p.changes, 0);
const calls = sum((c) => Object.values(c.calls).reduce((/** @type {number} */ a, /** @type {any} */ b) => a + b, 0));
console.log(`Партий ${PARTIES}, телефонов ${PARTIES * PHONES}, ${SECONDS} с, изменений ${changes}${CALM ? ', без поломок' : ''}`);
console.log(`Видно соратникам, пока всё работает:   ${line(waits.calm)}`);
console.log(`Канал звонков закрыт (спрашивает сам): ${line(waits.closed)}`);
console.log(`После обрыва, от возвращения сети:     ${line(waits.after)}`);
console.log(`Обрыв, о котором телефон не знал:      ${line(waits.silent)}`);
console.log(`В конце у всех одно и то же через ${(Math.max(...all.map((p) => p.settled)) / 1000).toFixed(1)} с; пересаживались на другое устройство ${all.reduce((s, p) => s + p.moves, 0)} раз`);
console.log(`На одно изменение: запросов ${(calls / changes).toFixed(1)}, звонков услышано ${(sum((c) => c.rings) / changes).toFixed(1)}, вниз ${(sum((c) => c.down) / changes / 1024).toFixed(1)} КБ, вверх ${(sum((c) => c.up) / changes / 1024).toFixed(1)} КБ`);
console.log(`Запросы: ${JSON.stringify(all.flatMap((p) => p.spent).reduce((/** @type {any} */ a, /** @type {any} */ c) => { for (const [k, v] of Object.entries(c.calls)) a[k] = (a[k] || 0) + v; return a; }, {}))}, «ты здесь?» ${sum((c) => c.beats)}, открывали канал ${sum((c) => c.sockets)}`);
console.log(bad.length ? `НЕ СОШЛОСЬ (${bad.length}):\n${bad.slice(0, 20).join('\n')}` : 'Всё сошлось: ничего не потерялось и не пришло дважды');
process.exit(bad.length ? 1 : 0);
