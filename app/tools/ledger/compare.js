// Ведомость последней сверки: ЧЕМ запись приложения не похожа на книгу. Машина сравнивает числа, кости, футы,
// состояния, цену действия и поля; человек потом читает каждую строку глазами. Метка — не ошибка, а повод смотреть первым.
//  s (сильные): числа или поля расходятся, либо ни в данных, ни в описании этого нет;
//  w (слабые): в описании есть, а ядро этого не считает.
import { flat } from './app.js';
import { norm } from './books.js';

/** @typedef {import('./app.js').AppRow} AppRow */
/** @typedef {import('./books.js').BookRow} BookRow */

/** @type {Record<string, string>} */
const DMG = { acid: 'acid', bludgeoning: 'blunt', cold: 'cold', fire: 'fire', force: 'force', lightning: 'elec', necrotic: 'necro', piercing: 'pierce', poison: 'poi', psychic: 'psy', radiant: 'rad', slashing: 'slash', thunder: 'snd' };
/** @type {Record<string, string>} */
const DMG1 = { B: 'blunt', P: 'pierce', S: 'slash', A: 'acid', C: 'cold', F: 'fire', O: 'force', L: 'elec', N: 'necro', I: 'poi', Y: 'psy', R: 'rad', T: 'snd' };
/** @type {Record<string, RegExp>} */
const COND = {
  blinded: /ослеп|слеп/i, charmed: /очаров/i, deafened: /оглох|глух/i, exhaustion: /истощ/i, frightened: /испуг|испуж|страх/i, grappled: /схва[чт]|захва/i,
  incapacitated: /недееспособ|выведен|(?:может|могут|способ\S*) действовать|не (?:может|можете|могут|способ\S*) (?:совершать )?действ/i, invisible: /невидим/i, paralyzed: /парализ/i, petrified: /окамен|камен/i,
  poisoned: /отравл/i, prone: /ничком|сбит|сбива|упад|пада|лежа/i, restrained: /опутан|обездвиж|скован/i, stunned: /ошелом|оглуш/i, unconscious: /сознани|усып|спит|засып|сон/i,
};
/** @type {Record<string, string>} */
const ABIL = { strength: 'str', dexterity: 'dex', constitution: 'con', intelligence: 'int', wisdom: 'wis', charisma: 'cha' };
const uniq = (/** @type {any[]} */ a) => [...new Set(a)];

/** Кости выражения при заданных числах: «(slot+5)d6» при slot 3 — 8d6. @param {string} s @param {Record<string, number>} env */
const diceOf = (s, env) => {
  /** @type {string[]} */ const out = [];
  for (const m of s.matchAll(/(\d+)?d(\d+)/g)) {
    const at = m.index ?? 0;
    if (m[1] || s[at - 1] !== ')') { out.push(`${m[1] || 1}d${m[2]}`); continue; }
    let i = at - 1, n = 0;
    for (; i >= 0; i--) { if (s[i] === ')') n++; if (s[i] === '(' && !--n) break; }
    let e = s.slice(i + 1, at - 1).replace(/[a-z][\w.]*(?!\w*\()/gi, (w) => (w in env ? String(env[w]) : w));
    if (/^[\d+\-*/ ()]+$/.test(e)) {
      try { out.push(`${Math.floor(Number(Function(`return (${e})`)()))}d${m[2]}`); } catch { /* не посчитали: хватит граней ниже */ }
    } else for (const v of e.matchAll(/:(\d+)/g)) out.push(`${v[1]}d${m[2]}`);
    out.push(`*d${m[2]}`);
  }
  return out;
};

/** Что знает о записи приложение. @param {AppRow} r */
const appFacts = (r) => {
  const json = JSON.stringify(r.rec);
  const ru = flat(r.text);
  const env = { slot: r.rec.lvl || 1, tier: 1, lvl: r.lvl || 1, clvl: 1, ...(r.kind === 'spell' ? {} : { slot: 1 }) };
  /** @type {string[]} */ const strs = [];
  /** @type {string[]} */ const conds = [];
  /** @type {any[]} */ const acts = [];
  /** @type {string[]} */ const mods = [];
  const walk = (/** @type {any} */ v, /** @type {string} */ k) => {
    if (typeof v === 'string') { if (k !== 'note' && k !== 'n' && k !== 'en' && k !== 'id') strs.push(v); return; }
    if (Array.isArray(v)) { v.forEach((x) => walk(x, k)); return; }
    if (!v || typeof v !== 'object') return;
    if (v.id && (k === 'cond' || k === 'on')) conds.push(v.id);
    if (v.cost && v.id) acts.push(v);
    if (v.k) mods.push(v.k);
    for (const [q, w] of Object.entries(v)) walk(w, q);
  };
  walk(r.rec, '');
  const notes = [...json.matchAll(/"note":"((?:[^"\\]|\\.)*)"/g)].map((m) => m[1]).join('\n');
  const say = `${ru}\n${notes}`;
  return {
    json, say, ru, acts, mods, conds: uniq(conds.concat(mods.filter((m) => m.startsWith('cond.')).map((m) => m.slice(5)))),
    dice: uniq(strs.flatMap((s) => diceOf(s, env))),
    ruDice: uniq([...say.matchAll(/(\d*)\s?к(\d+)/g)].map((m) => `${m[1] || 1}d${m[2]}`)),
    nums: new Set([...json.matchAll(/(?<![\w.])\d+(?:\.\d+)?/g)].map((m) => Number(m[0]))),
    ruNums: new Set([...say.replace(/(\d) (\d{3})/g, '$1$2').matchAll(/\d+/g)].map((m) => Number(m[0]))),
  };
};

/** Кости из книжного текста. @param {string} t */
const bookDice = (t) => uniq([...t.replace(/[−–]/g, '-').matchAll(/(?<![\w])(\d*)d(\d+)(?!\w)/g)].map((m) => `${m[1] || 1}d${m[2]}`)).filter((d) => d !== '1d20' && d !== '1d100');
const bookFeet = (/** @type {string} */ t) => uniq([...t.matchAll(/(\d[\d,]*)(?:-| )?(?:foot|feet|ft\b)/g)].map((m) => Number(m[1].replace(/,/g, ''))));

/** @param {any} a @param {any} b */
const same = (a, b) => JSON.stringify([].concat(a ?? []).map(String).sort()) === JSON.stringify([].concat(b ?? []).map(String).sort());

/**
 * Сравнить запись с книгой.
 * @param {AppRow} r @param {BookRow} b главная запись книги @param {BookRow[]} inner варианты внутри
 * @returns {{s: string[], w: string[]}}
 */
export const compare = (r, b, inner = []) => {
  /** @type {string[]} */ const s = [];
  /** @type {string[]} */ const w = [];
  const f = appFacts(r);
  if (r.kind === 'creature' && (b.kind !== 'creature' || b.raw.summonedBySpell || /PB|\blevel\b/.test(JSON.stringify([b.raw.ac, b.raw.hp])))) return { s: [], w: ['числа зависят от хозяина: сверить глазами'] };
  const text = [b.text, ...inner.map((x) => x.text)].join('\n').replace(/\bSpeed is\b/g, 'speed is');
  const conds = uniq([...b.conds, ...inner.flatMap((x) => x.conds)]);
  /** @param {string} what @param {any} app @param {any} book */
  const eq = (what, app, book) => { if (!same(app, book)) s.push(`${what}: у нас ${show(app)}, в книге ${show(book)}`); };

  // кости
  const faces = new Set(f.dice.filter((d) => d[0] === '*').map((d) => d.slice(1)));
  const covers = (/** @type {string} */ d) => f.dice.includes(d) || faces.has(d.replace(/^\d+/, ''));
  for (const d of bookDice(text)) {
    if (covers(d) || (f.ruDice.includes(d) && r.kind === 'creature')) continue;
    if (f.ruDice.includes(d)) w.push(`кости ${d} только словами`); else s.push(`костей ${d} из книги нет`);
  }
  const bd = bookDice(text + JSON.stringify(b.raw));
  if (!['creature', 'class', 'subclass'].includes(r.kind)) for (const d of f.ruDice) if (!bd.includes(d) && !['1d20', '1d100', '2d20'].includes(d) && !(d[0] === '1' && bd.some((x) => x.endsWith(d.slice(1))))) s.push(`кости ${d} есть в описании, в книге нет`);
  // футы
  for (const n of bookFeet(text)) {
    if (f.nums.has(n) || (n === 5 && /вплотную|соседн|рядом|в упор/.test(f.say))) continue;
    if (f.ruNums.has(n)) { if (r.kind !== 'creature') w.push(`${n} фт только словами`); } else s.push(`${n} фт из книги нет`);
  }
  // сложность
  for (const m of uniq([...text.matchAll(/DC (\d+)/g)].map((x) => Number(x[1])))) if (!f.nums.has(m)) (f.ruNums.has(m) ? w : s).push(`Сл ${m} ${f.ruNums.has(m) ? 'только словами' : 'из книги нет'}`);
  // состояния
  for (const c of conds) if (COND[c] && !f.conds.includes(c) && !f.json.includes(c)) (COND[c].test(f.say) ? w : s).push(`состояние ${c} ${COND[c].test(f.say) ? 'только словами' : 'из книги нет'}`);
  // цена действия
  const wants = [];
  const own = text.replace(/bonus actions?/gi, 'бонус').replace(/reactions?/gi, 'реакция').replace(/[^.\n]*\b(?:attacker|creature|target|enemy|it|they|DM)\b[^.\n]*\b(?:must|can|may|has to)(?: then)? use (?:its|their|an) action[^.\n]*/gi, '');
  if (/\b(?:as|use|take|takes|using|spend|uses) (?:an|your|1) action\b|\bas an action\b|action to/i.test(own)) wants.push('action');
  if (/bonus action/i.test(text)) wants.push('bonus');
  if (/(?:use|as|using|take|with) (?:your|a) reaction|as a reaction/i.test(text)) wants.push('reaction');
  if (!['spell', 'creature', 'class', 'subclass'].includes(r.kind)) {
    if (wants.length && !f.acts.length && !f.json.includes('"spells"') && !f.json.includes('"grant"')) s.push(`в книге ${wants.join(' и ')}, у нас без кнопки`);
    else for (const c of wants) if (!f.acts.some((a) => a.cost === c || a.cost === 'special') && !f.json.includes('"spells"')) w.push(`нет кнопки с ценой ${c}`);
    if (/until you finish a (?:short|long)|next dawn|daily at dawn|once per|times equal to|a number of times/i.test(text) && !/"(?:use|charges|res|pay)":/.test(f.json)) s.push('в книге есть предел применений, у нас его нет');
    if (/\b(?:once per turn|once on each of your turns)\b/i.test(text) && !/"turn"|"each-turn"/.test(f.json)) (/раз (?:за|в|на) (?:каждо\S+ )?(?:сво\S+ )?ход/i.test(f.say) ? w : s).push('раз за ход');
  }
  // спасброски
  const sv = uniq([...text.matchAll(/(Strength|Dexterity|Constitution|Intelligence|Wisdom|Charisma) sav(?:ing throw|e)/g)].map((m) => ABIL[m[1].toLowerCase()]));
  for (const a of sv) if (!new RegExp(`"ab":"${a}"|save\\.${a}|save-${a}|save-?any|"adv\\.save"`).test(f.json)) w.push(`спасбросок ${a} не в данных`);
  if (/\bconcentrat/i.test(text) && r.kind !== 'spell' && r.kind !== 'class' && !/"conc|conc"|"spell/.test(f.json) && !/концентрац/i.test(f.say)) s.push('в книге концентрация');
  if (/that (?:you|it|the \w+) can see|you can see within/i.test(text) && !/вид(?:ит|им|н|я)|взгляд/i.test(f.say) && !/"see|see"/.test(f.json)) w.push('цель должна быть видна: нигде не сказано');
  if (/\badvantage\b/i.test(text) && !/преимуществ|помех/i.test(f.say) && !/adv\b|dis\b/.test(f.json)) s.push('преимущество или помеха из книги нигде');
  if (/temporary hit points/i.test(text) && !/thp/.test(f.json)) (/временн/i.test(f.say) ? w : s).push('временные хиты');

  const g = /** @type {Record<string, (r: AppRow, b: BookRow, f: any, x: any) => void>} */ (FIELDS)[r.kind];
  if (g) g(r, b, f, { s, w, eq });
  return { s: uniq(s), w: uniq(w) };
};
const show = (/** @type {any} */ v) => (v === undefined || v === null || (Array.isArray(v) && !v.length) ? '—' : Array.isArray(v) ? v.join('+') : String(v));

/** @type {Record<string, string>} */
const SCHOOL = { A: 'abjuration', C: 'conjuration', D: 'divination', E: 'enchantment', V: 'evocation', I: 'illusion', N: 'necromancy', T: 'transmutation' };
/** @type {Record<string, string>} */
const UNIT = { minute: 'min', hour: 'h', day: 'd', round: 'round' };
/** @type {Record<string, string>} */
const SHAPE = { S: 'sphere', C: 'cube', N: 'cone', Y: 'cylinder', L: 'line', Q: 'square', R: 'emanation', W: 'wall', H: 'hemisphere' };
const cp = (/** @type {string|undefined} */ c) => { const m = /^([\d.]+) (\w+)/.exec(String(c || '')); return m ? Math.round(Number(m[1]) * (/** @type {any} */ ({ cp: 1, sp: 10, ep: 50, gp: 100, pp: 1000 })[m[2]])) : undefined; };
const DAMAGE = (/** @type {any} */ list) => [].concat(list || []).flatMap((/** @type {any} */ x) => (typeof x === 'string' ? [x] : x.resist || x.immune || x.vulnerable || [])).map((x) => DMG[x]).filter(Boolean);
/** @type {Record<string, string>} */
const RAR = { none: 'unknown', common: 'common', uncommon: 'uncommon', rare: 'rare', 'very rare': 'very-rare', legendary: 'legendary', artifact: 'artifact', varies: 'varies', unknown: 'unknown', 'unknown (magic)': 'unknown' };
/** @type {Record<string, string>} */
const PROP = { V: 'versatile', L: 'light', F: 'finesse', T: 'thrown', '2H': 'two-handed', A: 'ammunition', AF: 'ammunition+firearm', BF: 'burst', RLD: 'reload', LD: 'loading', H: 'heavy', R: 'reach', S: 'special' };

const FIELDS = {
  /** @param {AppRow} r @param {BookRow} b @param {any} f @param {any} x */
  spell: (r, b, f, { s, w, eq }) => {
    const a = r.rec, o = b.raw;
    eq('круг', a.lvl, o.level);
    eq('школа', a.school, SCHOOL[o.school]);
    const t = o.time[0];
    eq('время', a.time, t.unit === 'hour' || t.unit === 'minute' ? `${t.number} ${UNIT[t.unit]}` : t.unit);
    const d = o.range.distance;
    const rng = o.range.type === 'special' ? 'special' : !d ? 'self' : d.type === 'feet' && o.range.type === 'point' ? d.amount : d.type === 'miles' && o.range.type === 'point' ? `${d.amount} mi` : ['touch', 'sight', 'unlimited'].includes(d.type) ? d.type : 'self';
    if (!(a.range === 5 && rng === 'touch')) eq('дальность', a.range, rng);
    eq('компоненты', [...a.comp].sort().join(''), [o.components.v && 'V', o.components.s && 'S', o.components.m && 'M'].filter(Boolean).sort().join(''));
    const cost = typeof o.components.m === 'object' ? o.components.m.cost : undefined;
    eq('цена компонента, зм', a.mat?.gp, cost ? cost / 100 : undefined);
    if (!!o.components.m?.consume !== !!a.mat?.eat && o.components.m?.consume !== 'optional') s.push(`компонент ${o.components.m?.consume ? 'тратится в книге' : 'в книге не тратится'}`);
    const u = o.duration[0];
    const dur = u.type === 'instant' ? 'inst' : u.type === 'permanent' ? 'disp' : u.type === 'special' ? 'special' : `${u.duration.amount} ${UNIT[u.duration.type]}`;
    if (a.dur.replace('upto ', '') !== dur) eq('длительность', a.dur, dur);
    eq('концентрация', !!a.conc, o.duration.some((/** @type {any} */ q) => q.concentration));
    eq('ритуал', !!a.ritual, !!o.meta?.ritual);
    const dm = uniq((o.damageInflict || []).map((/** @type {string} */ q) => DMG[q]));
    const have = f.json;
    for (const q of dm) if (!new RegExp(`"${q}"|[."]${q}["\\s]`).test(have)) w.push(`урон ${q} не в данных`);
    const sv = (o.savingThrow || []).map((/** @type {string} */ q) => ABIL[q]);
    if (a.save && sv.length && !sv.includes(a.save.ab)) s.push(`спасбросок: у нас ${a.save.ab}, в книге ${show(sv)}`);
    if (sv.length && !a.save && !/"save"/.test(have)) w.push(`спасбросок ${show(sv)} не в данных`);
    if (a.save && !sv.length) s.push('спасброска в книге нет');
    if (/half as much damage|half the damage|half damage/i.test(b.text) !== /"half":true/.test(have) && /"save"/.test(have)) w.push('половина урона при успехе: расходится');
    const atk = (o.spellAttack || []).map((/** @type {string} */ q) => (q === 'M' ? 'melee-spell' : 'ranged-spell'));
    if (atk.length && !/"atk"/.test(have)) w.push('бросок атаки заклинанием не в данных');
    if (!atk.length && a.atk) s.push('броска атаки в книге нет');
    if (a.area && (o.areaTags || []).length && !['ST', 'MT'].includes(o.areaTags[0]) && !(o.areaTags || []).some((/** @type {string} */ q) => SHAPE[q] === a.area.shape || (a.area.shape === 'emanation' && 'SR'.includes(q)) || (a.area.shape === 'square' && 'CQS'.includes(q)))) w.push(`область: у нас ${a.area.shape}, в книге ${o.areaTags}`);
    const src = o._lists || {};
    const list = (/** @type {any[]} */ l, /** @type {(c: any) => boolean} */ ok) => uniq((l || []).filter((c) => ['PHB', 'TCE'].includes(c.source) && ok(c)).map((c) => c.name.toLowerCase()));
    const core = list(src.class, () => true);
    const opt = list(src.classVariant, () => true).filter((c) => !core.includes(c));
    const all = uniq([...core, ...opt]), got = uniq([...(a.lists || []), ...(a.listsOpt || [])]);
    eq('списки классов', got, all);
    if (o.entriesHigherLevel && !/slot|upto|"up"|durUp|"tgt"/.test(have) && !/выше|круг|каждый/i.test(f.say)) s.push('усиления старшим кругом нет');
    if (o.scalingLevelDice && !/tier|step\(/.test(have)) s.push('роста заговора с уровнем нет');
  },
  /** @param {AppRow} r @param {BookRow} b @param {any} f @param {any} x */
  item: (r, b, f, { s, w, eq }) => {
    const a = r.rec, o = b.raw, m = a.magic;
    const rar = RAR[String(o.rarity || 'none').toLowerCase()];
    if (m && b.kind !== 'itemGroup') { if (!(m.rarity === 'unknown' && rar === 'unknown')) eq('редкость', m.rarity, rar); }
    if (m) {
      const at = o.reqAttune;
      if (!at !== !m.attune) eq('настройка', !!m.attune, !!at);
      else if (typeof at === 'string' && at !== 'optional' && m.attune === true) s.push('настройка: в книге есть условие, кому');
      const ch = Number(o.charges) || undefined;
      const max = Number(m.charges?.max) || undefined;
      if (ch && !m.charges && !/"use"/.test(f.json)) s.push(`заряды: в книге ${ch}, у нас нет`);
      else if (ch && max && ch !== max) eq('заряды', max, ch);
      else if (!ch && m.charges && !/charge/i.test(b.text)) w.push('заряды у нас есть, в книге поле пусто');
      const back = String(o.rechargeAmount ?? '').replace(/\{@dice ([^}|]+)[^}]*\}/, '$1').replace(/ /g, '');
      if (back && m.charges?.back && back !== String(m.charges.back).replace(/ /g, '')) eq('возврат зарядов', m.charges.back, back);
      if (o.recharge && m.charges?.on && !String(m.charges.on).includes({ restLong: 'long', restShort: 'short' }[/** @type {string} */ (o.recharge)] || o.recharge)) w.push(`когда возвращаются заряды: у нас ${m.charges.on}, в книге ${o.recharge}`);
    }
    if (!m && o.rarity && !['none', 'unknown'].includes(o.rarity)) s.push('в книге волшебная');
    if (a.cost && o.value !== undefined && !/^(gem|art|trinket|ammo)$/.test(a.cat) && cp(a.cost) !== o.value && b.kind === 'item') s.push(`цена: у нас ${a.cost}, в книге ${o.value / 100} зм`);
    if (a.cat !== 'ammo' && a.lb !== undefined && o.weight !== undefined && Number(a.lb) !== Number(o.weight)) w.push(`вес: у нас ${a.lb}, в книге ${o.weight}`);
    if (a.weapon && o.dmg1) {
      eq('урон оружия', a.weapon.d, o.dmg1.replace(/^(\d+)$/, '$1'));
      eq('вид урона', a.weapon.t, DMG1[o.dmgType]);
      if (o.dmg2) eq('урон двумя руками', a.weapon.vers, o.dmg2);
      const pr = uniq((o.property || []).map((/** @type {any} */ p) => PROP[String(p.uid || p).split('|')[0]]).filter(Boolean).flatMap((/** @type {string} */ p) => p.split('+')));
      eq('свойства', a.weapon.props, pr);
      if (o.range && a.weapon.rng) eq('дистанция', [].concat(a.weapon.rng).join('/'), o.range);
    }
    if (a.armor && o.ac) {
      eq('КД', a.armor.ac, o.ac);
      eq('нужная Сила', a.armor.str, o.strength ? Number(o.strength) : undefined);
      eq('помеха Скрытности', a.armor.stealth === 'dis', !!o.stealth);
    }
    const mods = JSON.stringify(a);
    /** @param {string} field @param {RegExp} re @param {string} say */
    const bonus = (field, re, say) => { if (o[field] && !re.test(mods)) s.push(`${say} ${o[field]}: в данных нет`); };
    bonus('bonusWeapon', /atk\.|"base"|atk/, 'бонус атаки и урона'); bonus('bonusAc', /"ac"|ac\.calc|"ac/, 'бонус КД'); bonus('bonusSavingThrow', /save\./, 'бонус спасбросков');
    bonus('bonusSpellAttack', /spell\.atk/, 'бонус атаки заклинанием'); bonus('bonusSpellSaveDc', /spell\.dc|ki_dc/, 'бонус Сл заклинаний'); bonus('bonusAbilityCheck', /check\./, 'бонус проверок');
    bonus('bonusProficiencyBonus', /pb\.add/, 'бонус мастерства');
    for (const [k, pre] of [['resist', 'res'], ['immune', 'imm'], ['vulnerable', 'vuln']]) for (const q of DAMAGE(o[k])) if (!new RegExp(`${pre}\\.(${q}|all)|"dmg"|"${q}"`).test(mods)) s.push(`${pre}.${q} из книги нет`);
    for (const q of [].concat(o.conditionImmune || [])) if (!mods.includes(`cimm.${q}`)) s.push(`нечувствительность к ${q} из книги нет`);
    if (o.ability && !/ab\./.test(mods)) s.push('характеристику из книги не меняет');
    const sp = o.attachedSpells ? [...JSON.stringify(o.attachedSpells).matchAll(/"([a-z][^"]+)"/g)].map((q) => q[1]).filter((q) => !/^(charges|will|daily|other|rest|limited|ability|resourceName|ritual|int|wis|cha|\d+e?)$/.test(q)) : [];
    for (const q of uniq(sp)) if (!new RegExp(norm(q.split(/[#|]/)[0]).replace(/ /g, '-').replace(/-s-/, 's?-')).test(mods)) s.push(`заклинания «${q.split(/[#|]/)[0]}» нет`);
  },
  /** @param {AppRow} r @param {BookRow} b @param {any} f @param {any} x */
  creature: (r, b, f, { s, w, eq }) => {
    const a = r.rec, o = b.raw;
    const ac = o.ac?.[0];
    eq('КД', a.ac, typeof ac === 'object' ? ac.ac : ac);
    if (o.hp?.formula) eq('кости хитов', String(a.hp).replace(/ /g, ''), o.hp.formula.replace(/ /g, ''));
    if (o.hp?.average && a.hpAvg) eq('хиты', a.hpAvg, o.hp.average);
    for (const k of ['str', 'dex', 'con', 'int', 'wis', 'cha']) if (a.ab[k] !== o[k]) eq(k, a.ab[k], o[k]);
    for (const k of ['walk', 'fly', 'swim', 'climb', 'burrow']) {
      const v = o.speed?.[k]; const n = typeof v === 'object' ? v.number : v;
      if ((a.speed[k] || 0) !== (n || 0)) eq(`скорость ${k}`, a.speed[k], n);
    }
    const sk = (/** @type {any} */ q) => Object.entries(q || {}).filter(([k]) => k !== 'other').map(([k, v]) => `${k.split(' ')[0].replace('animal', 'animals')}${Number(v) >= 0 ? '+' : ''}${Number(v)}`);
    eq('навыки', sk(a.skills), sk(o.skill));
    eq('спасброски', sk(a.saves), sk(o.save));
    const cr = String(typeof o.cr === 'object' ? o.cr.cr : o.cr);
    if (o.cr !== undefined) eq('опасность', a.cr, cr.includes('/') ? 1 / Number(cr.split('/')[1]) : cr);
    eq('пассивное Восприятие', a.senses?.pp, o.passive);
    for (const k of ['darkvision', 'blindsight', 'tremorsense', 'truesight']) {
      const m = (o.senses || []).map((/** @type {string} */ q) => new RegExp(`${k} (\\d+)`).exec(q)).find(Boolean);
      if ((a.senses?.[k] || 0) !== Number(m?.[1] || 0)) eq(k, a.senses?.[k], m?.[1]);
    }
    for (const [k, p] of [['res', 'resist'], ['imm', 'immune'], ['vuln', 'vulnerable']]) for (const q of uniq(DAMAGE(o[p]))) if (!JSON.stringify(a[k] || a).includes(q) && !(/blunt|pierce|slash/.test(q) && f.json.includes('"nm":'))) s.push(`${k}.${q} из книги нет`);
    eq('нечувствительность к состояниям', a.cimm || [], (o.conditionImmune || []).flatMap((/** @type {any} */ q) => q.conditionImmune || q));
    eq('размер', a.size, /** @type {any} */ ({ T: 'tiny', S: 'small', M: 'medium', L: 'large', H: 'huge', G: 'gargantuan' })[o.size?.[0]]);
    const type = typeof o.type === 'object' ? o.type.type : o.type;
    if (typeof type === 'string') eq('тип', a.type, type);
    for (const [k, p] of [['actions', 'action'], ['bonus', 'bonus'], ['reactions', 'reaction'], ['traits', 'trait']]) {
      const n = (a[k] || []).length, m = (o[p] || []).filter((/** @type {any} */ q) => !/^Multiattack/.test(q.name)).length;
      if (n < m) w.push(`${k}: у нас ${n}, в книге ${m}`);
    }
    const hits = uniq([...b.text.matchAll(/\+(\d+) to hit|^\+?(\d+) to hit/g)].map((m) => Number(m[1] || m[2])));
    for (const h of hits) if (!new RegExp(`"hit":${h}\\b`).test(f.json)) s.push(`атаки с +${h} нет`);
  },
  /** @param {AppRow} r @param {BookRow} b @param {any} f @param {any} x */
  background: (r, b, f, { s, eq }) => {
    const a = r.rec, o = b.raw;
    const fixed = (/** @type {any[]} */ l) => (l || []).flatMap((q) => Object.keys(q).filter((k) => q[k] === true)).map((k) => k.split(' ')[0].replace('animal', 'animals'));
    const sk = uniq(fixed(o.skillProficiencies));
    if (sk.length && (o.skillProficiencies || []).length === 1) eq('навыки', a.skills, sk);
    const n = (o.languageProficiencies || [])[0];
    const want = n ? Object.entries(n).reduce((q, [k, v]) => q + (typeof v === 'number' ? v : v === true && k !== 'other' ? 1 : /** @type {any} */ (v)?.count || (k === 'choose' ? 1 : 0)), 0) : 0;
    const have = (a.langs || []).length + (a.choose || []).filter((/** @type {any} */ c) => c.from?.langs).reduce((/** @type {number} */ q, /** @type {any} */ c) => q + (Number(c.count) || 1), 0);
    if (want && !have) s.push(`языков в книге ${want}, у нас нет`);
    const gp = [...JSON.stringify(o.startingEquipment || []).matchAll(/"containsValue":(\d+)/g)].reduce((q, m) => q + Number(m[1]), 0);
    if (gp && cp(a.gold) !== gp) s.push(`деньги: у нас ${a.gold}, в книге ${gp / 100} зм`);
  },
  /** @param {AppRow} r @param {BookRow} b @param {any} f @param {any} x */
  race: (r, b, f, { s, eq }) => { raceFields(r, b, f, s, eq); },
  /** @param {AppRow} r @param {BookRow} b @param {any} f @param {any} x */
  subrace: (r, b, f, { s, eq }) => { raceFields(r, b, f, s, eq); },
  /** @param {AppRow} r @param {BookRow} b @param {any} f @param {any} x */
  feat: (r, b, f, { s }) => {
    const a = r.rec, o = b.raw;
    if (!!o.prerequisite !== !!a.pre) s.push(`требование: в книге ${o.prerequisite ? 'есть' : 'нет'}`);
    if (!!o.ability !== !!(a.asi || /"asi":|"k":"ab\./.test(f.json))) s.push(`характеристика: в книге ${o.ability ? '+' : 'не '}растёт`);
  },
  /** @param {AppRow} r @param {BookRow} b @param {any} f @param {any} x */
  option: (r, b, f, { s }) => {
    const p = (b.raw.prerequisite || [])[0];
    const lvl = typeof p?.level === 'object' ? p.level.level : p?.level;
    if (lvl && (r.rec.lvl || 0) !== lvl) s.push(`уровень: у нас ${r.rec.lvl || '—'}, в книге ${lvl}`);
    if (p?.pact && !/pact|blade|chain|tome/i.test(JSON.stringify(r.rec.pre || ''))) s.push(`требование договора ${p.pact}`);
    if (p?.spell && !r.rec.pre) s.push('требование заклинания');
  },
  /** @param {AppRow} r @param {BookRow} b @param {any} f @param {any} x */
  class: (r, b, f, { eq }) => {
    const a = r.rec, o = b.raw;
    eq('кость хитов', String(a.hd).replace(/^d/, ''), o.hd?.faces);
    eq('спасброски', a.saves, o.proficiency);
    eq('доспехи', (a.prof?.armor || []).filter((/** @type {string} */ q) => q !== 'shield').length, (o.startingProficiencies?.armor || []).filter((/** @type {any} */ q) => !/shield/.test(JSON.stringify(q))).length);
  },
  /** @param {AppRow} r @param {BookRow} b @param {any} f @param {any} x */
  subclass: (r, b, f, { s }) => {
    const lv = uniq((b.raw.subclassFeatures || []).map((/** @type {any} */ q) => String(q.subclassFeature || q).split('|')).filter((/** @type {string[]} */ q) => q[7] !== 'TCE' || r.book === 'tce').map((/** @type {string[]} */ q) => q[5]));
    const miss = lv.filter((q) => !r.rec.levels[q]);
    if (miss.length) s.push(`умений уровня ${miss.join(', ')} нет`);
    const sp = uniq([...JSON.stringify(b.raw.additionalSpells || []).matchAll(/"([a-z][a-z' \-/]+)(?:[#|][^"]*)?"/g)].map((q) => q[1]).filter((q) => !/^(prepared|expanded|known|innate|daily|will|rest|ritual|choose|all|name|ability|count|str|dex|con|int|wis|cha|inherit|resource|resourceName|_)$/.test(q)));
    const have = JSON.stringify(r.parent || r.rec) + JSON.stringify(/** @type {any} */ (r).feats || '');
    const lost = sp.filter((q) => /level|class=/.test(q) === false && !have.includes(norm(q.replace(/'/g, '')).replace(/ /g, '-')));
    if (lost.length && have.includes('"spells"')) s.push(`заклинаний подкласса нет: ${lost.join(', ')}`);
  },
};

/** @param {AppRow} r @param {BookRow} b @param {any} f @param {string[]} s @param {(w: string, a: any, b: any) => void} eq */
const raceFields = (r, b, f, s, eq) => {
  const a = r.rec, o = b.raw;
  if (o.speed !== undefined) {
    const sp = typeof o.speed === 'number' ? { walk: o.speed } : o.speed;
    for (const [k, v] of Object.entries(sp)) if (typeof v === 'number' && (a.speed?.[k] ?? 0) !== v && !new RegExp(`speed\\.${k}[^}]*${v}`).test(f.json)) eq(`скорость ${k}`, a.speed?.[k], v);
  }
  if (o.darkvision && !f.json.includes(`${o.darkvision}`)) s.push(`тёмное зрение ${o.darkvision}: нет`);
  const ab = (o.ability || [])[0];
  if (ab) for (const [k, v] of Object.entries(ab)) if (typeof v === 'number' && a.asi?.[k] !== v) s.push(`${k} +${v}: у нас ${show(a.asi?.[k])}`);
  for (const q of DAMAGE(o.resist)) if (!f.json.includes(`res.${q}`)) s.push(`сопротивления ${q} нет`);
  const sz = (o.size || []).map((/** @type {string} */ q) => /** @type {any} */ ({ S: 'small', M: 'medium' })[q]);
  if (a.size && sz.length && !sz.includes(a.size)) eq('размер', a.size, sz);
};
