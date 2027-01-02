#!/usr/bin/env node
// @ts-check
// СУЩЕСТВА 2024: сверить числа с английской книгой (папка github.com/5etools-mirror-3/5etools-src, чужой текст в репозиторий не кладём).
//   node tools/creatures-2024.js check --src <папка 5etools> [id …]   расхождения: КД, хиты, скорости, характеристики, навыки, чувства,
//       стойкости, показатель опасности; кости, Сл, бонусы атаки, перезарядка и «раз в день» в обе стороны: чего нет у нас и чего нет в книге
//   node tools/creatures-2024.js left  --src <папка 5etools>          звери книги, которых у нас нет
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { secondBeings } from '../rules/2024/beings/index.js';
import { rules2014 } from '../rules/2014/index.js';

const args = process.argv.slice(2), at = args.indexOf('--src'), src = at < 0 ? '' : args[at + 1];
const ids = args.filter((a, i) => i > 0 && !a.startsWith('--') && args[i - 1] !== '--src');
const DMG = { bludgeoning: 'blunt', piercing: 'pierce', slashing: 'slash', acid: 'acid', cold: 'cold', fire: 'fire', force: 'force', lightning: 'elec', necrotic: 'necro', poison: 'poi', psychic: 'psy', radiant: 'rad', thunder: 'snd' };
/** У них другое имя. @type {Record<string, string>} */
const ALIAS = { 'poisonous snake': 'venomous snake', 'giant poisonous snake': 'giant venomous snake', 'sea horse': 'seahorse', 'giant sea horse': 'giant seahorse', quipper: 'piranha', 'swarm of quippers': 'swarm of piranhas', 'swarm of poisonous snakes': 'swarm of venomous snakes' };

/** @param {string} dir */
function load(dir) {
  const d = join(dir, 'data', 'bestiary');
  if (!existsSync(d)) throw new Error(`нет папки ${d}: укажите --src <папка 5etools>`);
  const files = readdirSync(d).filter((f) => /^bestiary-(xmm)\.json$/.test(f));
  return new Map(files.flatMap((f) => JSON.parse(readFileSync(join(d, f), 'utf8')).monster).map((/** @type {any} */ m) => [m.name.toLowerCase(), m]));
}

const sorted = (/** @type {any} */ o) => JSON.stringify(Object.entries(o || {}).sort(([a], [b]) => a.localeCompare(b)));
const list = (/** @type {any} */ l) => JSON.stringify([...(l || [])].sort());
const typeOf = (/** @type {any} */ m) => (typeof m.type === 'string' ? m.type : typeof m.type.type === 'string' ? m.type.type : m.type.type.choose?.[0]);
const CR = (/** @type {any} */ m) => { const s = typeof m.cr === 'string' ? m.cr : m.cr.cr; const [a, b] = s.split('/'); return b ? a / b : Number(a); };

/** @param {any} m */
function speed(m) {
  /** @type {Record<string, any>} */
  const o = {};
  for (const [k, v] of Object.entries(m.speed)) { if (k === 'canHover' || k === 'choose') continue; o[k] = typeof v === 'number' ? v : v === true ? m.speed.walk : /** @type {any} */ (v).number; if (/hover/.test(/** @type {any} */ (v).condition || '')) o.hover = true; }
  return o;
}

const dice = (/** @type {string} */ s) => [...s.matchAll(/(?<![\dк])(\d+)d(\d+)(?:\s*([+-])\s*(\d+))?/g)].map((x) => `${x[1]}d${x[2]}${x[3] ? x[3] + x[4] : ''}`);
/** Расхождение верно: число берётся из самого заклинания или общего правила, а не из описания существа. @type {Record<string, string>} */
const KNOWN = {
  'fire-elemental-v2:1d4': 'горит: общая опасность, 1к4', 'magmin-v2:1d4': 'горит: общая опасность, 1к4', 'ice-devil-v2:14d6': '«Ледяная стена» 8 круга', 'pit-fiend-v2:10d6': '«Огненный шар» 5 круга',
  'unicorn-v2:2d8+3': '«Лечение ран»', 'deva-v2:2d8+5': '«Лечение ран»', 'planetar-v2:2d8+7': '«Лечение ран»', 'solar-v2:4d8+10': '«Лечение ран» 2 круга', 'priest-v2:2d4+3': '«Лечащее слово»',
  'adult-gold-dragon-v2:5d6': '«Направляющий снаряд» 2 круга', 'ancient-blue-dragon-v2:4d8': '«Дребезги» 3 круга', 'ancient-red-dragon-v2:2d6': '«Палящий луч»',
  'dust-mephit-v2:1': 'раз в день стоит у плитки заклинания', 'ice-mephit-v2:1': 'раз в день стоит у плитки заклинания',
  'deva-v2:17': 'среди её заклинаний спасбросков нет', 'green-slaad-v2:6': 'среди его заклинаний нет атак',
};

/** Что сказано в книге числами. @param {any} m */
function said(m) {
  const t = JSON.stringify([m.trait, m.action, m.bonus, m.reaction, m.legendary, m.spellcasting?.map((/** @type {any} */ s) => [s.name, s.headerEntries])]).replace(/\|\|?\d+d\d+/g, '');
  return {
    dice: new Set(dice(t)), dc: new Set([...t.matchAll(/\{@dc (\d+)\}/g)].map((x) => x[1])), hit: new Set([...t.matchAll(/\{@hit (\d+)\}|\+(\d+) to hit/g)].map((x) => x[1] || x[2])),
    rec: new Set([...t.matchAll(/\{@recharge ?(\d*)\}/g)].map((x) => x[1] || '6')), day: new Set([...t.matchAll(/\((\d)\/Day/g)].map((x) => x[1])), reach: new Set([...t.matchAll(/reach (\d+) f/g)].map((x) => x[1])),
  };
}
/** То же у нас. @param {any} x */
function ours(x) {
  const acts = [...x.traits || [], ...x.actions || [], ...x.bonus || [], ...x.reactions || [], ...x.legendary?.acts || []];
  // заклинания берутся из своих записей и сверяются там же
  const own = acts.filter((a) => !/сколько угодно раз|раз в день|дважды в день|трижды в день/.test(a.note || '') || a.id.includes('legend-res'));
  const t = JSON.stringify(own).replace(/(\d+)к(\d+)/g, '$1d$2').replace(/(?<!\d)к(\d+)/g, '1d$1');
  return {
    dice: new Set(dice(t)), dc: new Set([...t.matchAll(/"dc":(\d+)|Сл (\d+)/g)].map((y) => y[1] || y[2])), hit: new Set(acts.map((a) => a.hit).filter(Boolean).map(String)),
    rec: new Set(own.map((a) => a.recharge).filter(Boolean).map(String)), day: new Set([...own.map((a) => a.use?.n).filter(Boolean).map(String), ...(t.match(/(\d) раза в день/)?.slice(1) || [])]), reach: new Set(own.filter((a) => a.reach).map((a) => String(a.reach))),
  };
}

if (args[0] === 'check' || args[0] === 'left') {
  const book = load(src), first = rules2014().creatures, all = secondBeings(first);
  const nameOf = (/** @type {any} */ x) => ALIAS[x.en.toLowerCase()] || x.en.toLowerCase();
  if (args[0] === 'left') {
    const have = new Set(all.map(nameOf));
    console.log([...book.values()].filter((m) => typeOf(m) === 'beast' && !have.has(m.name.toLowerCase())).map((m) => `${m.name} (ПО ${CR(m)})`).join('\n') || 'все звери внесены');
  } else {
    let bad = 0;
    for (const x of all) {
      if (ids.length && !ids.includes(x.id) && !ids.includes(x.alt)) continue;
      const m = book.get(nameOf(x));
      /** @type {string[]} */
      const no = [];
      const same = (/** @type {string} */ k, /** @type {any} */ a, /** @type {any} */ b) => { if (String(a) !== String(b)) no.push(`${k}: у нас ${a}, в книге ${b}`); };
      if (!m) no.push('в книге не нашлось');
      else {
        same('страница', x.page, m.page); same('вид', x.type, typeOf(m)); same('КД', x.ac, m.ac[0].ac ?? m.ac[0]); same('хиты', `${x.hp}=${x.hpAvg}`, `${m.hp.formula}=${m.hp.average}`);
        same('скорости', sorted(x.speed), sorted(speed(m))); same('характеристики', Object.values(x.ab), [m.str, m.dex, m.con, m.int, m.wis, m.cha]); same('показатель опасности', x.cr, CR(m));
        same('спасброски', sorted(x.saves), sorted(Object.fromEntries(Object.entries(m.save || {}).map(([k, v]) => [k, Number(v)]))));
        same('навыки', sorted(x.skills), sorted(Object.fromEntries(Object.entries(m.skill || {}).filter(([k]) => k !== 'other').map(([k, v]) => [k.replace(/ /g, '-'), Number(v)]))));
        same('чувства', sorted(x.senses), sorted({ ...Object.fromEntries((m.senses || []).map((/** @type {string} */ s) => s.toLowerCase().split(' ')).map((/** @type {string[]} */ [k, v]) => [k, Number(v)])), pp: m.passive }));
        for (const [k, f] of [['res', 'resist'], ['imm', 'immune'], ['vuln', 'vulnerable']]) same(k, list(x[k]), list((m[f] || []).map((/** @type {string} */ d) => /** @type {any} */ (DMG)[d])));
        same('состояния', list(x.cimm), list(m.conditionImmune));
        const b = said(m), o = ours(x), W = { dice: 'кости', dc: 'Сл', hit: 'бонус атаки', rec: 'перезарядка', day: 'раз в день', reach: 'досягаемость' };
        for (const k of /** @type {(keyof typeof W)[]} */ (Object.keys(W))) {
          const miss = [...b[k]].filter((v) => !o[k].has(v) && !KNOWN[`${x.id}:${v}`]), more = [...o[k]].filter((v) => !b[k].has(v) && !KNOWN[`${x.id}:${v}`]);
          if (miss.length) no.push(`${W[k]}: нет у нас ${miss.join(', ')}`);
          if (more.length) no.push(`${W[k]}: нет в книге ${more.join(', ')}`);
        }
      }
      if (no.length) { bad++; console.log(`${x.id}\n   ${no.join('\n   ')}`); }
    }
    console.log(`существ ${ids.length || all.length}, с расхождениями ${bad}`);
  }
} else console.log(readFileSync(new URL(import.meta.url), 'utf8').split('\n').filter((l) => l.startsWith('//')).slice(1).map((l) => l.slice(3)).join('\n'));
