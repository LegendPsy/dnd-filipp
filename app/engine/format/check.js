// Проверка правил: каждая запись по своей форме, все ссылки ведут на существующее, все слова из словаря.
// checkRules(bundle) → список ошибок (пусто — правила годятся). Тест в tests/format/ гоняет его по всем данным.

import * as D from './dict.js';
import { altId } from './kin.js';
import { parse, varsOf, checkFormula, average, FormulaError } from './formula.js';

const ID = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const VARNAME = /^[a-z][a-z0-9_]*$/;
const MONEY = /^\d+(?:\.\d+)? (cp|sp|ep|gp|pp)$/;
const DUR = /^(?:upto )?(\d+) (round|min|h|d)$/;
const LONG_TIME = /^(\d+) (min|h)$/;
const PLACE = /\$([a-z0-9]+(?:-[a-z0-9]+)*)(?:\.([a-z_]+))?/g;

/**
 * Собранные правила: записи по id и всё, на что можно сослаться.
 * @typedef {ReturnType<typeof makeRules>} Rules
 */

/**
 * Обходит все умения в правилах: вызывает fn(feature, owner).
 * owner: {kind, id, cls?} — кому принадлежит (класс, подкласс, раса, предыстория, черта, вариант, вещь, существо, общее).
 * @param {import('./types.js').RulesBundle & {common?: any[]}} b
 * @param {(f:any, owner:{kind:string,id:string,cls?:string}) => void} fn
 */
export function eachFeature(b, fn) {
  /** @param {any} f @param {{kind:string,id:string,cls?:string}} owner */
  const deep = (f, owner) => {
    fn(f, owner);
    for (const c of f.choose || []) for (const o of c.from?.opts || []) deep(o, owner);
  };
  for (const c of b.classes || []) for (const f of c.feats || []) deep(f, { kind: 'class', id: c.id, cls: c.id });
  for (const s of b.subclasses || []) for (const f of s.feats || []) deep(f, { kind: 'subclass', id: s.id, cls: s.cls });
  for (const r of b.races || []) {
    for (const f of r.feats || []) deep(f, { kind: 'race', id: r.id });
    for (const c of r.choose || []) for (const o of c.from?.opts || []) deep(o, { kind: 'race', id: r.id });
    for (const s of r.subs || []) {
      for (const f of s.feats || []) deep(f, { kind: 'race', id: `${r.id}/${s.id}` });
      for (const c of s.choose || []) for (const o of c.from?.opts || []) deep(o, { kind: 'race', id: `${r.id}/${s.id}` });
    }
  }
  for (const g of b.backgrounds || []) {
    for (const f of g.feats || []) deep(f, { kind: 'bg', id: g.id });
    for (const c of g.choose || []) for (const o of c.from?.opts || []) deep(o, { kind: 'bg', id: g.id });
  }
  for (const f of b.feats || []) deep(f, { kind: 'feat', id: f.id });
  for (const f of b.options || []) deep(f, { kind: 'option', id: f.id });
  for (const f of b.common || []) deep(f, { kind: 'common', id: f.id });
  for (const f of b.conditions || []) deep(f, { kind: 'condition', id: f.id });
  for (const i of b.items || []) deep(i, { kind: 'item', id: i.id });
  for (const c of b.creatures || []) {
    for (const f of c.traits || []) deep(f, { kind: 'creature', id: c.id });
    for (const ch of c.choose || []) for (const o of ch.from?.opts || []) deep(o, { kind: 'creature', id: c.id });
  }
}

/**
 * Все выборы в правилах с хозяином: id → {c, owner}.
 * @param {any} b
 */
export function collectChoices(b) {
  /** @type {Map<string, {c:any, owner:any}>} */
  const out = new Map();
  /** @type {string[]} */
  const dup = [];
  /** @param {any[]} list @param {any} owner */
  const add = (list, owner) => {
    for (const c of list || []) {
      if (!c || typeof c.id !== 'string') continue;
      // та же самая запись у двух хозяев (предок драконорождённого в двух книгах) — один выбор, а не повтор
      if (out.has(c.id)) { if (out.get(c.id)?.c !== c) dup.push(c.id); }
      else out.set(c.id, { c, owner });
    }
  };
  eachFeature(b, (f, owner) => add(f.choose, owner));
  for (const r of b.races || []) {
    add(r.choose, { kind: 'race', id: r.id });
    for (const s of r.subs || []) add(s.choose, { kind: 'race', id: `${r.id}/${s.id}` });
  }
  for (const g of b.backgrounds || []) add(g.choose, { kind: 'bg', id: g.id });
  for (const c of b.creatures || []) add(c.choose, { kind: 'creature', id: c.id });
  return { map: out, dup };
}

/**
 * Собирает правила в удобный вид: записи по id, выборы, ресурсы, умения, группы вариантов.
 * @param {import('./types.js').RulesBundle & {common?: any[]}} b
 */
export function makeRules(b) {
  /** @param {any[]|undefined} list */
  const byId = (list) => new Map((list || []).map((x) => [x.id, x]));
  const choices = collectChoices(b);
  for (const c of Object.values(D.DUP_CHOICES)) choices.map.set(c.id, { c, owner: { kind: 'rule', id: c.id } });
  /** @type {Map<string, {f:any, owner:any}>} */
  const features = new Map();
  /** @type {Map<string, {r:any, owner:any}>} */
  const resources = new Map();
  /** @type {Map<string, {a:any, owner:any}>} */
  const acts = new Map();
  /** @type {Map<string, {m:any, owner:any}>} */
  const modes = new Map();
  /** @type {Set<string>} */
  const xvars = new Set();
  /** @type {Map<string, string[]>} */
  const groups = new Map();
  /** Таблицы на кости (Волна дикой магии). @type {Map<string, {t:any, owner:any}>} */
  const tables = new Map();
  const spellN = new Map((b.spells || []).map((/** @type {any} */ s) => [s.id, s.n]));
  /**
   * Имя действия для экрана: своё, иначе имя заклинания, которое оно накладывает, иначе имя умения, вещи или
   * заклинания-хозяина («Поток хаоса» — действие умения «Поток хаоса» без своего n). Экран не должен видеть id.
   * @param {any} a @param {string|undefined} ownN
   */
  const nameOf = (a, ownN) => a.n ?? (a.spell && spellN.get(a.spell)) ?? ownN;
  /** @param {any[]|undefined} list @param {any} owner @param {string} [ownN] имя хозяина */
  const scanActs = (list, owner, ownN) => {
    for (const a of list || []) {
      if (!a || typeof a.id !== 'string') continue;
      const n = nameOf(a, ownN);
      if (!acts.has(a.id)) acts.set(a.id, { a: a.n || !n ? a : { ...a, n }, owner });
      if (a.use && !resources.has(a.id)) resources.set(a.id, { r: { id: a.id, n, max: a.use.n, on: a.use.on }, owner });
      scanActs(a.eff?.acts, owner, n);
    }
  };
  /** @param {any[]|undefined} mods */
  const scanMods = (mods) => {
    for (const m of mods || []) {
      const x = typeof m?.k === 'string' && /^x\.([a-z0-9_]+)(?:\.add)?$/.exec(m.k);
      if (x) xvars.add(x[1]);
    }
  };
  eachFeature(b, (f, owner) => {
    if (typeof f.id === 'string' && owner.kind !== 'creature' && !features.has(f.id)) features.set(f.id, { f, owner });
    for (const r of f.res || []) if (r && !resources.has(r.id)) resources.set(r.id, { r, owner });
    for (const g of f.spells || []) if (g?.use && !resources.has(g.id)) resources.set(g.id, { r: { id: g.id, max: g.use.n, on: g.use.on }, owner });
    for (const m of f.modes || []) if (m && !modes.has(m.id)) modes.set(m.id, { m, owner });
    scanActs(f.acts, owner, f.n);
    scanActs(rowsOf(f.table), owner, f.n);
    if (f.table && !tables.has(f.table.id)) tables.set(f.table.id, { t: f.table, owner });
    scanMods(f.mods);
    for (const a of [...(f.acts || []), ...rowsOf(f.table)]) scanMods(a.eff?.mods);
    for (const s of f.steps || []) scanMods(s);
  });
  for (const o of b.options || []) {
    if (!o.grp) continue;
    if (!groups.has(o.grp)) groups.set(o.grp, []);
    groups.get(o.grp)?.push(o.id);
  }
  for (const s of b.spells || []) {
    scanActs(s.eff?.acts, { kind: 'spell', id: s.id }, s.n);
    scanActs(s.on?.eff?.acts, { kind: 'spell', id: s.id }, s.n);
    scanMods(s.eff?.mods);
    scanMods(s.on?.eff?.mods);
  }
  for (const c of b.creatures || []) for (const list of [c.actions, c.bonus, c.reactions, c.legendary?.acts]) scanActs(list, { kind: 'creature', id: c.id }, c.n);
  // действия вещей: заклинания из посоха, жезла, кольца (И4б)
  for (const i of b.items || []) scanActs(i.acts, { kind: 'item', id: i.id }, i.n);
  return {
    edition: b.edition,
    bundle: b,
    classes: byId(b.classes),
    subclasses: byId(b.subclasses),
    races: byId(b.races),
    backgrounds: byId(b.backgrounds),
    feats: byId(b.feats),
    options: byId(b.options),
    common: byId(b.common),
    spells: byId(b.spells),
    items: byId(b.items),
    creatures: byId(b.creatures),
    conditions: byId(b.conditions),
    campaigns: byId(b.campaigns),
    play: b.play,
    // облики: правил без этой записи нет (наборы для проверок обходятся пустой)
    forms: b.forms ?? { kinds: {}, looks: [], skins: [], needs: {}, casts: [], handed: [] },
    choices: choices.map,
    choiceDup: choices.dup,
    features,
    resources,
    acts,
    modes,
    xvars,
    groups,
    tables,
    // справочник столов (rules/table.js): у наборов, собранных без него, герой играет по этому же набору
    table: /** @type {import('./allow.js').Tables | undefined} */ (undefined),
  };
}

// ——— мелкие проверки ———

/**
 * Сборщик ошибок с адресом записи.
 */
class Report {
  constructor() {
    /** @type {string[]} */
    this.errs = [];
  }
  /** @param {string} path @param {string} msg */
  add(path, msg) {
    this.errs.push(`${path}: ${msg}`);
  }
  /** Терпимое у взятого (требование черты другого года): не ошибка. Новому его не прощают (Sink в create/). @param {string} _path @param {string} _msg */
  soft(_path, _msg) {}
}

/** @param {any} v */
const isObj = (v) => v !== null && typeof v === 'object' && !Array.isArray(v);
/** @param {any} v */
const isInt = (v) => Number.isInteger(v);

/**
 * Поля записи: лишние и недостающие.
 * @param {Report} r @param {string} path @param {any} o
 * @param {string[]} need @param {string[]} may
 */
function shape(r, path, o, need, may) {
  if (!isObj(o)) {
    r.add(path, 'ждал запись { … }');
    return false;
  }
  for (const k of need) if (o[k] === undefined) r.add(path, `нет поля «${k}»`);
  for (const k of Object.keys(o)) if (!need.includes(k) && !may.includes(k)) r.add(path, `лишнее поле «${k}»`);
  return true;
}

/**
 * Проверка формулы или числа.
 * @param {Report} r @param {string} path @param {any} v @param {Ctx} ctx
 * @param {{dice?:boolean}} [want]
 */
function num(r, path, v, ctx, want = {}) {
  if (typeof v === 'number') return;
  if (typeof v !== 'string') return r.add(path, `ждал число или формулу, а тут ${JSON.stringify(v)}`);
  for (const s of ctx.expand(r, path, v)) {
    if (typeof s === 'number') continue;
    for (const e of checkFormula(s)) r.add(path, e);
    try {
      const t = parse(s);
      for (const name of varsOf(t)) ctx.useVar(r, path, name);
      if (want.dice === false && /\dd\d|\)d\d|^d\d/.test(s)) r.add(path, `тут кубиков быть не должно: «${s}»`);
    } catch (e) {
      if (!(e instanceof FormulaError)) throw e;
    }
  }
}

/** @param {Report} r @param {string} path @param {any} v @param {Ctx} ctx */
function formula(r, path, v, ctx) {
  if (typeof v !== 'string' && typeof v !== 'number') return r.add(path, 'ждал формулу');
  num(r, path, v, ctx);
}

/** @param {Report} r @param {string} path @param {any} v @param {readonly string[]|Record<string,any>} list @param {string} what */
function oneOf(r, path, v, list, what) {
  const ok = Array.isArray(list) ? list.includes(v) : Object.prototype.hasOwnProperty.call(list, v);
  if (!ok) r.add(path, `«${v}» — нет такого слова (${what})`);
}

/** @param {Report} r @param {string} path @param {any} v */
function dur(r, path, v) {
  if (v === 'inst' || v === 'disp' || v === 'special' || v === 'next-turn-end' || v === 'turn-end') return;
  if (typeof v !== 'string' || !DUR.test(v)) r.add(path, `длительность «${v}» не по форме ('1 min', '8 h', 'inst', 'disp')`);
}

/** @param {Report} r @param {string} path @param {any} v */
function time(r, path, v) {
  if (D.TIMES.includes(v)) return;
  if (typeof v !== 'string' || !LONG_TIME.test(v)) r.add(path, `время «${v}» не по форме ('action', 'bonus', 'reaction', '1 min')`);
}

/** @param {Report} r @param {string} path @param {any} v */
function recharge(r, path, v) {
  for (const x of Array.isArray(v) ? v : [v]) {
    if (!D.RECHARGE.includes(x) && !(x in D.TRIGGERS)) r.add(path, `«${x}» — не знаю, когда это возвращается`);
  }
}

/** @param {Report} r @param {string} path @param {any} v */
function trigger(r, path, v) {
  for (const x of Array.isArray(v) ? v : [v]) if (!(x in D.TRIGGERS)) r.add(path, `«${x}» — нет такого события (dict.TRIGGERS)`);
}

/** @param {Report} r @param {string} path @param {any} v */
function range(r, path, v) {
  if (typeof v === 'number' && v >= 0) return;
  if (D.RANGES.includes(v)) return;
  if (typeof v === 'string' && /^\d+ mi$/.test(v)) return;
  r.add(path, `дальность «${v}» не по форме (футы числом, 'self', 'touch', '1 mi')`);
}

/** @param {Report} r @param {string} path @param {any} v @param {Ctx} ctx */
function area(r, path, v, ctx) {
  for (const a of ctx.expandAny(r, path, v)) {
    if (!shape(r, path, a, ['shape', 'size'], ['w', 'h'])) continue;
    oneOf(r, path + '.shape', a.shape, D.AREAS, 'форма области');
    for (const k of ['size', 'w', 'h']) if (a[k] !== undefined && !(typeof a[k] === 'number' && a[k] > 0)) r.add(`${path}.${k}`, 'ждал футы числом');
  }
}

/**
 * Разобранный словарь MODS: образец режется на части один раз, а не при каждом вопросе.
 * @type {Array<{parts: Array<string|{slot: string}>, op: string, n: string}>|null}
 */
let modPats = null;
/** Ответы modRule по ключу: ключей немного (они из правил), а спрашивают их при каждом счёте листа. @type {Map<string, {op: string, n: string, slots: Record<string,string>}|null>} */
const modRules = new Map();

/**
 * Ключ изменения по словарю MODS. Ответ один на ключ и общий для всех, кто спросил: его только читают (он заморожен).
 * @param {string} k
 * @returns {{op: string, n: string, slots: Record<string,string>}|null}
 */
export function modRule(k) {
  const hit = modRules.get(k);
  if (hit !== undefined) return hit;
  const rule = findModRule(k);
  if (modRules.size >= 20000) modRules.clear();
  modRules.set(k, rule);
  return rule;
}

/** @param {string} k */
function findModRule(k) {
  modPats ??= D.MODS.map(([pat, op, n]) => ({
    parts: pat.split('.').map((p) => {
      const m = /^<([a-z]+)>$/.exec(p);
      return m ? { slot: m[1] } : p;
    }),
    op,
    n,
  }));
  const ks = k.split('.');
  for (const { parts, op, n } of modPats) {
    if (parts.length !== ks.length) continue;
    /** @type {Record<string,string>} */
    const slots = {};
    let ok = true;
    for (let i = 0; i < parts.length && ok; i++) {
      const p = parts[i];
      if (typeof p === 'string') ok = p === ks[i];
      else {
        const dom = D.MOD_SLOTS[p.slot];
        if (dom === undefined) ok = false;
        else if (dom === null) ok = /^[a-z0-9_]+(?:-[a-z0-9_]+)*$/.test(ks[i]);
        else ok = dom.includes(ks[i]);
        slots[p.slot] = ks[i];
      }
    }
    if (ok) return Object.freeze({ op, n, slots: Object.freeze(slots) });
  }
  return null;
}

/**
 * Условие Mod.if / Act.if.
 * @param {Report} r @param {string} path @param {any} v @param {Ctx} ctx
 */
function cond(r, path, v, ctx, use = false) {
  if (typeof v !== 'string' || !v.trim()) return r.add(path, 'условие должно быть строкой');
  for (const s of ctx.expand(r, path, v)) {
    for (const raw of String(s).split(' & ')) {
      const tok = raw.trim().replace(/^!/, '');
      const [key, val] = tok.split(':');
      const rule = D.IF[key];
      if (!rule) { r.add(path, `в условии «${tok}» неизвестное слово «${key}»`); continue; }
      if (rule.values === null) {
        // spell:id — именно это заклинание («Мучительный взрыв» колдуна: spell:eldritch-blast)
        if (key === 'spell' && val) {
          for (const id of val.split('|')) ctx.needSpell(r, path, id);
          continue;
        }
        if (val !== undefined) r.add(path, `«${key}» пишется без значения`);
        continue;
      }
      if (val === undefined || val === '') { r.add(path, `«${key}» нужно значение`); continue; }
      if (rule.values === 'any') {
        if ((key === 'vs' || key === 'target') && !val.split('|').every((x) => x in D.TAGS || x in D.CREATURE_TYPES)) {
          r.add(path, `«${val}» нет в dict.TAGS`);
        }
        if (key === 'mode') {
          const [mid, opt] = val.split('=');
          const m = ctx.rules.modes.get(mid);
          if (!m) r.add(path, `режима «${mid}» нет`);
          else if (!m.m.opts?.some((/** @type {any} */ o) => o.id === opt)) r.add(path, `у режима «${mid}» нет варианта «${opt}»`);
        }
        if (key === 'cls' && !val.split('|').every((x) => x in D.CLASS_IDS)) r.add(path, `класса «${val}» нет`);
        if (key === 'sum') for (const id of val.split('|')) ctx.later(() => { if (!ctx.rules.creatures.get(id) && !ctx.rules.acts.get(id)?.a?.summon && !ctx.rules.spells.get(id)?.summon) r.add(path, `призванного «${id}» нет`); });
        if (key === 'with') for (const id of val.split('|')) ctx.needWith(r, path, id, use);
        continue;
      }
      // wield:<id вещи> — это оружие в руках
      if (key === 'wield') {
        for (const x of val.split('|')) if (!rule.values.includes(x)) ctx.needItem(r, path, x, 'weapon');
        continue;
      }
      for (const x of val.split('|')) if (!rule.values.includes(x)) r.add(path, `«${key}:${x}» — нет такого значения`);
    }
  }
}

/**
 * Изменение.
 * @param {Report} r @param {string} path @param {any} m @param {Ctx} ctx
 */
function mod(r, path, m, ctx) {
  if (!shape(r, path, m, ['k'], ['v', 'if', 'at', 'once', 't'])) return;
  // лишняя кость урона (тред Б4): величина — кости, t — вид урона (список — выбор при накладывании)
  const diceKey = typeof m.k === 'string' && m.k.startsWith('dmg.dice.');
  if (m.t !== undefined) {
    if (!diceKey) r.add(path + '.t', 'вид урона t — только у лишней кости урона dmg.dice.*');
    else for (const x of Array.isArray(m.t) ? m.t : [m.t]) oneOf(r, path + '.t', x, D.DAMAGE, 'вид урона');
  }
  for (const k of ctx.expand(r, path + '.k', m.k)) {
    const rule = modRule(String(k));
    if (!rule) { r.add(path, `ключа изменения «${k}» нет в dict.MODS`); continue; }
    const { op, slots } = rule;
    if (op === 'flag') {
      if (m.v !== undefined && typeof m.v !== 'boolean') r.add(path, `«${k}» — флаг, величина не нужна`);
    } else if (op === 'text') {
      if (typeof m.v !== 'string' || !/[а-яё]/i.test(m.v)) r.add(path, `«${k}»: ждал слова для игрока`);
    } else if (op === 'list') {
      if (typeof m.v !== 'string' || !(m.v in D.CLASS_IDS)) r.add(path, `«${k}»: ждал id класса, чей список добавить`);
    } else if (String(k).startsWith('back.')) {
      if (m.v !== 'all' && m.v !== 'half') num(r, path + '.v', m.v, ctx);
    } else if (m.v === undefined) {
      r.add(path, `«${k}»: нет величины v`);
    } else {
      num(r, path + '.v', m.v, ctx);
    }
    if (slots.weapon && !['simple', 'martial', 'firearm'].includes(slots.weapon)) ctx.needItem(r, path, slots.weapon, 'weapon');
    if (slots.tool) ctx.needItem(r, path, slots.tool, 'tool');
    if (slots.tag && !(slots.tag in D.TAGS)) r.add(path, `слова «${slots.tag}» нет в dict.TAGS`);
    if (slots.choice) ctx.later(() => { if (!ctx.rules.choices.has(slots.choice)) r.add(path, `выбора «${slots.choice}» нет`); });
    if (slots.res) ctx.later(() => { if (!ctx.rules.resources.has(slots.res)) r.add(path, `ресурса «${slots.res}» нет`); });
    if (slots.var && !VARNAME.test(slots.var)) r.add(path, `имя величины «${slots.var}»: только латиница, цифры, «_»`);
    if (slots.roll) {
      const [kind, sub] = slots.roll.split('-');
      if (!D.ROLLS.includes(kind)) r.add(path, `броска «${slots.roll}» нет (dict.ROLLS)`);
      else if (sub && !(sub in D.ABILITY_NAMES) && !(sub in D.SKILLS) && !['melee', 'ranged'].includes(sub)) r.add(path, `уточнения броска «${sub}» нет`);
    }
  }
  if (m.if !== undefined) cond(r, path + '.if', m.if, ctx, m.k === 'say.use');
  if (m.at !== undefined && !(isInt(m.at) && m.at >= 1 && m.at <= 20)) r.add(path + '.at', 'уровень 1–20');
  if (m.once !== undefined) oneOf(r, path + '.once', m.once, ['cast', 'turn', 'attack', 'round'], 'не чаще раза за');
}

/** @param {Report} r @param {string} path @param {any} list @param {Ctx} ctx */
function mods(r, path, list, ctx) {
  if (!Array.isArray(list)) return r.add(path, 'ждал список изменений');
  list.forEach((m, i) => mod(r, `${path}[${i}]`, m, ctx));
}

/** @param {Report} r @param {string} path @param {any} c @param {Ctx} ctx */
function cost(r, path, c, ctx) {
  if (!shape(r, path, c, [], ['res', 'slot', 'own', 'hp', 'hd', 'charges', 'item', 'gp', 'n', 'min', 'max', 'at', 'soft', 'step', 'also', 'keep', 'gain', 'lvl', 'as'])) return;
  const kinds = ['res', 'slot', 'hp', 'hd', 'charges', 'item', 'gp'].filter((k) => c[k] !== undefined);
  if (kinds.length !== 1) r.add(path, 'цена: ровно одно из res, slot, hp, hd, charges, item, gp');
  if (c.gp !== undefined && !(isInt(c.gp) && c.gp > 0)) r.add(path + '.gp', 'сколько золотых уходит из кошелька: целое от 1');
  // res списком — «одна кость из любого из этих запасов» (кости превосходства разных источников)
  if (c.res !== undefined) {
    const ids = Array.isArray(c.res) ? c.res : [c.res];
    if (!ids.length || ids.some((x) => typeof x !== 'string')) r.add(path + '.res', 'ресурс: id или список id');
    // у списка хватает одного запаса из набора: остальные дают черты и стили, которых в наборе может не быть
    // запас-ячейка (as) приходит с другой чертой, на этом столе её может не быть: тогда нет и способа
    ctx.later(() => {
      const miss = ids.filter((id) => !ctx.rules.resources.has(id));
      if (miss.length === ids.length && c.as === undefined) r.add(path, `ресурса «${miss.join('», «')}» нет`);
    });
  }
  if (c.slot !== undefined && c.slot !== 'any' && !(isInt(c.slot) && c.slot >= 1 && c.slot <= 9)) r.add(path, 'ячейка: круг 1–9 или any');
  if (c.item !== undefined && !(isInt(c.item) && c.item >= 1)) r.add(path + '.item', 'сколько штук расходуется: целое от 1');
  if (c.n === 'all' && typeof c.res !== 'string') r.add(path + '.n', "'all' (всё, что осталось) — только у одного ресурса");
  for (const k of ['hp', 'charges', 'n']) if (c[k] !== undefined && c[k] !== 'n' && !(k === 'n' && c.n === 'all')) num(r, `${path}.${k}`, c[k], ctx);
  if (c.hd !== undefined && c.hd !== 'n' && !(isInt(c.hd) && c.hd > 0)) r.add(path, "кости хитов числом или 'n': сколько решит игрок");
  if (c.lvl !== undefined && !(c.lvl === true && (c.hd === 'n' || c.n === 'n'))) r.add(path + '.lvl', "только true и только при 'n': столько, каков круг заклинания");
  // as — запас идёт за ячейку такого круга: заклинание накладывается на нём («Могучая метка дракона»)
  if (c.as !== undefined) { if (c.res === undefined) r.add(path + '.as', 'только у ресурса: круг, за который он идёт'); num(r, path + '.as', c.as, ctx); }
  if (c.own !== undefined && !(c.own === true && c.slot !== undefined)) r.add(path + '.own', 'только true и только у ячейки');
  if (c.soft !== undefined && !(c.soft === true && c.res !== undefined)) r.add(path + '.soft', 'только true и только у ресурса');
  if (c.keep !== undefined && !(c.keep === true && typeof c.res === 'string')) r.add(path + '.keep', 'только true и только у ресурса');
  if (c.gain !== undefined && !(c.gain === true && c.charges !== undefined)) r.add(path + '.gain', 'только true и только у зарядов');
  if (c.also !== undefined && (typeof c.res !== 'string' || typeof c.also !== 'string')) r.add(path + '.also', 'второй запас — id, только рядом с одним res');
  if (typeof c.also === 'string') ctx.later(() => { if (!ctx.rules.resources.has(c.also)) r.add(path + '.also', `ресурса «${c.also}» нет`); });
  if (c.step !== undefined && !(isInt(c.step) && c.step > 1)) r.add(path + '.step', 'по сколько тратится: целое больше 1');
  if (c.min !== undefined && !isInt(c.min)) r.add(`${path}.min`, 'ждал целое');
  // предел — целое или формула («не больше половины уровня друида»)
  if (c.max !== undefined && !isInt(c.max)) num(r, `${path}.max`, c.max, ctx);
  if (c.at !== undefined && !(isInt(c.at) && c.at >= 1 && c.at <= 20)) r.add(path + '.at', 'уровень 1–20');
}

/** Изменения заклинания (метамагия, умение). @param {Report} r @param {string} path @param {any} list @param {Ctx} ctx */
function alters(r, path, list, ctx) {
  if (!Array.isArray(list)) return r.add(path, 'ждал список изменений заклинания');
  list.forEach((a, i) => {
    const p = `${path}[${i}]`;
    if (!shape(r, p, a, ['k'], ['v', 'if'])) return;
    oneOf(r, p + '.k', a.k, D.ALTERS, 'изменение заклинания');
    if (a.if !== undefined) cond(r, p + '.if', a.if, ctx);
  });
}

/** @param {Report} r @param {string} path @param {any} list @param {Ctx} ctx */
function costs(r, path, list, ctx) {
  if (!Array.isArray(list) || !list.length) return r.add(path, 'ждал непустой список цен');
  list.forEach((c, i) => cost(r, `${path}[${i}]`, c, ctx));
}

/** @param {Report} r @param {string} path @param {any} u @param {Ctx} ctx */
function uses(r, path, u, ctx) {
  if (!shape(r, path, u, ['n', 'on'], ['cast', 'rests', 'hit', 'say', 'gain', 'name'])) return;
  // hit — раз тратится, только если на одной из костей броска этой кнопки (roll) выпало не меньше: двойник принял удар; say — слова об этом: [да, нет]
  if (u.hit !== undefined && !(isInt(u.hit) && u.hit > 1 && Array.isArray(u.say) && u.say.length === 2 && u.say.every((/** @type {any} */ x) => typeof x === 'string' && x))) r.add(path + '.hit', 'число от 2 и say: [слова, когда раз потрачен, слова, когда нет]');
  // gain — запас сначала пуст, его копят (Фонарь духов: осколок за каждого умершего врага); слова — откуда он берётся
  if (u.gain !== undefined && !(typeof u.gain === 'string' && u.gain && u.on === 'never')) r.add(path + '.gain', "слова, откуда берётся, и только при on: 'never'");
  // name — как зовут сам запас, если за него платят и другие кнопки (Осколки душ), а не имя первой из них
  if (u.name !== undefined && !(typeof u.name === 'string' && u.name)) r.add(path + '.name', 'имя запаса словами');
  // rests — вернётся не после первого продолжительного отдыха, а через столько (кость бросает само применение: Малое желание, 1к4)
  if (u.rests !== undefined && !(u.on === 'long' && /^\d*d\d+$/.test(u.rests))) r.add(path + '.rests', "кость вида '1d4' и только при on: 'long'");
  // cast — использование возвращает и такое заклинание (Безопасное перемещение: заклинание вызова 1 круга и выше)
  if (u.cast !== undefined) cond(r, path + '.cast', u.cast, ctx);
  num(r, path + '.n', u.n, ctx, { dice: false });
  recharge(r, path + '.on', u.on);
}

/** @param {Report} r @param {string} path @param {any} e @param {Ctx} ctx */
function effect(r, path, e, ctx) {
  if (!shape(r, path, e, [], ['id', 'dur', 'rolled', 'conc', 'end', 'endBy', 'mods', 'acts', 'cond', 'tags', 'temp', 'tail', 'grow', 'caster', 'rows', 'alter', 'turn', 'cap', 'foe', 'durUp', 'stay', 'once', 'spend', 'pick', 'pickAt', 'ask', 'them', 'foeAdv', 'hit', 'att', 'weapon', 'types', 'with', 'exh', 'from', 'condEnd', 'guests', 'over', 'quit', 'd20', 'many', 'keep', 'gives', 'on', 'suit', 'onZero', 'healFull', 'off', 'grip', 'tally', 'alone'])) return;
  // alone — семья: ждёт только один такой эффект, и вместе с метамагией его нельзя (кристаллы разума)
  if (e.alone !== undefined && !(typeof e.alone === 'string' && e.alone)) r.add(path + '.alone', 'имя семьи');
  // tally — сколько ваших ходов закончилось, пока эффект держится (n в формулах его действий)
  if (e.tally !== undefined && e.tally !== true) r.add(path + '.tally', 'только true');
  // эффект на одном оружии: not 'magic' — только обычное, 'bonus' — без своей прибавки к атаке и урону, only — какое, other — можно и чужое
  if (e.weapon !== undefined && shape(r, path + '.weapon', e.weapon, [], ['not', 'only', 'other', 'prop', 'as', 'mine', 'make'])) {
    // make — оружие создаётся в руке и исчезает с эффектом: range — какое, also — что ещё даёт воззвание
    if (e.weapon.make !== undefined && shape(r, path + '.weapon.make', e.weapon.make, ['range'], ['also'])) for (const id of e.weapon.make.also?.ids || []) ctx.needItem(r, path + '.weapon.make.also', id);
    // prop — только оружие с этим свойством (вливания); as — каким словом item: отмечено это оружие (pact — оружие договора)
    if (e.weapon.prop !== undefined) oneOf(r, path + '.weapon.prop', e.weapon.prop, D.WEAPON_PROPS, 'свойство оружия');
    if (e.weapon.as !== undefined) oneOf(r, path + '.weapon.as', e.weapon.as, /** @type {string[]} */ (D.IF.item.values), 'слово item:');
    if (e.weapon.not !== undefined && !['magic', 'bonus', 'two-handed'].includes(e.weapon.not)) r.add(path + '.weapon.not', "только 'magic', 'bonus' или 'two-handed'");
    if (e.weapon.mine !== undefined && e.weapon.mine !== 'monk.weapon') r.add(path + '.weapon.mine', "только 'monk.weapon' (оружие кэнсэя)");
    if (e.weapon.other !== undefined && e.weapon.other !== true) r.add(path + '.weapon.other', 'только true');
    for (const id of e.weapon.only || []) ctx.later(() => { if (!ctx.rules.items.get(id)?.weapon) r.add(path + '.weapon.only', `оружия «${id}» нет`); });
  }
  // вид урона, который выбирают при накладывании на всё заклинание
  if (e.types !== undefined) for (const t of e.types) oneOf(r, path + '.types', t, D.DAMAGE, 'вид урона');
  // keep — выпавшее у самого умения или заклинания (roll) остаётся числом эффекта (n в формулах): кость превосходства к КД
  if (e.off !== undefined) oneOf(r, path + '.off', e.off, ['stay', 'idle'], 'что со снятой вещью');
  if (e.grip !== undefined && e.grip !== true) r.add(path + '.grip', 'только true');
  if (e.keep !== undefined && e.keep !== true) r.add(path + '.keep', 'только true');
  // gives — пока эффект держится, у героя есть эта вещь (вливание «Копия волшебной вещи»)
  // temp — временные хиты этого умения живут, только пока держится эффект (Полное безрассудство)
  // или, без end 'temp-out', пропадают вместе с ним, а сам он продолжается и без них (Героизм)
  if (e.temp !== undefined && e.temp !== true) r.add(path + '.temp', 'только true');
  // tail — что остаётся, когда эффект кончился (вялость после Ускорения)
  if (e.tail !== undefined) oneOf(r, path + '.tail', e.tail, D.GIFTS, 'дар из format/gifts.js');
  // caster — эффект всегда на том, кто наложил, хотя цель другая (расплата за Воскрешение, неудача Телепортации)
  if (e.caster !== undefined && e.caster !== true) r.add(path + '.caster', 'только true');
  // grow — вместе с максимумом хитов растут и текущие (Подмога, Пир героев)
  // true — вместе с максимумом растут и текущие хиты на ту же прибавку; 'mul' — и текущие во столько же раз (Зелье великана)
  const growBy = e.grow === 'mul' ? 'hp.max.mul' : e.grow === true ? 'hp.max' : '';
  if (e.grow !== undefined && !(growBy && [...(e.mods || []), ...(e.pick || []).flatMap((/** @type {any} */ w) => w.mods || [])].some((/** @type {any} */ m) => m.k === growBy))) r.add(path + '.grow', "только true вместе с hp.max или 'mul' вместе с hp.max.mul");
  // rows — кнопки eff.acts это строки таблицы умения: 'one' — выпала одна (Всплеск дикости), 'stock' — копятся и тратятся (эликсиры)
  if (e.rows !== undefined && !['one', 'stock'].includes(e.rows)) r.add(path + '.rows', "'one' или 'stock'");
  // on — вливание ложится в вещь: n — какая нужна, cat, ids, prop — что из сумки подходит, part — какая это часть мистического
  // доспеха, loose — вещь может быть и не записана в «Предметы», free — вещь появляется сама, а часть доспеха на выбор
  if (e.on !== undefined && shape(r, path + '.on', e.on, ['n'], ['cat', 'ids', 'prop', 'part', 'loose', 'free'])) {
    for (const k of e.on.cat || []) oneOf(r, path + '.on.cat', k, D.ITEM_CATS, 'вид вещи');
    for (const id of e.on.ids || []) ctx.needItem(r, path + '.on.ids', id);
    if (e.on.prop !== undefined) oneOf(r, path + '.on.prop', e.on.prop, D.WEAPON_PROPS, 'свойство оружия');
    if (e.on.part !== undefined) oneOf(r, path + '.on.part', e.on.part, D.ARMOR_PARTS, 'часть доспеха');
    if (e.on.free !== undefined && !(e.on.free === true && e.gives)) r.add(path + '.on.free', 'только true и вместе с gives');
  }
  // suit — эффект на надетом доспехе: снят — молчит, надели другой — кончился (Мистический доспех)
  // healFull — любое лечение целей этого заклинания идёт по максимуму (Маяк надежды): герою это даёт heal.mine.max, о других спросят
  if (e.healFull !== undefined && !(e.healFull === true && (e.mods || []).some((/** @type {any} */ m) => m.k === 'heal.mine.max'))) r.add(path + '.healFull', 'только true и вместе с heal.mine.max');
  if (e.suit !== undefined && e.suit !== true) r.add(path + '.suit', 'только true');
  if (e.gives !== undefined) ctx.needItem(r, path + '.gives', e.gives);
  if (e.from !== undefined && e.from !== 'next-turn') r.add(path + '.from', "только 'next-turn'");
  // many 'foe' — на каждой цели свой (Отвлекающее: попали по двоим, преимущество по каждому)
  if (e.many === 'foe') { if (!e.foe) r.add(path + '.many', "'foe' — только у эффекта на цели (foe)"); } else if (e.many !== undefined && !((e.many === true || (isInt(e.many) && e.many > 1)) && e.pick)) r.add(path + '.many', 'true или сколько вариантов держится разом, только вместе с pick');
  if (e.d20 !== undefined && !(isInt(e.d20) && e.d20 >= 1 && e.d20 <= 20 && (e.mods || []).some((/** @type {any} */ m) => String(m.k).startsWith('fate.')))) r.add(path + '.d20', 'число 1–20 вместо к20, вместе с изменением fate.<бросок>');
  if (e.condEnd !== undefined) trigger(r, path + '.condEnd', e.condEnd);
  // атаки героя по целям эффекта (opts.foe, opts.foes) — с преимуществом (Огонь фей); hit — эффект ложится на цель только при попадании (Направляющий снаряд)
  if (e.foeAdv !== undefined && e.foeAdv !== true) r.add(path + '.foeAdv', 'только true');
  if (e.hit !== undefined && e.hit !== true) r.add(path + '.hit', 'только true');
  // один раз: эффект гаснет после первого броска, к которому подошли его изменения (Указание — одна проверка)
  if (e.once !== undefined && e.once !== true) r.add(path + '.once', 'только true');
  // кончается вместе с другим эффектом (Форма зверя — с Яростью); exh — столько ступеней истощения, когда кончился (Бешенство)
  if (e.with !== undefined) ctx.later(() => { if (!ctx.rules.acts.get(e.with)?.a?.eff && !ctx.rules.spells.get(e.with)) r.add(path + '.with', `эффекта «${e.with}» нет`); });
  if (e.exh !== undefined && !(isInt(e.exh) && e.exh > 0 && e.exh < 6)) r.add(path + '.exh', 'целое 1–5');
  // тратит сам игрок (Вдохновение барда, Указание): к броску, который выберет, до или после к20 — не включается сам (core/spend.js)
  if (e.onZero !== undefined && e.onZero !== true) r.add(path + '.onZero', "только true, у умения с less: эффект ложится, когда урон стал 0");
  if (e.spend !== undefined && e.spend !== true) r.add(path + '.spend', 'только true');
  // эффект живёт на цели (Порча, Расщепление разума): наложивший его не держит, если наложил не на себя
  if (e.them !== undefined && e.them !== true) r.add(path + '.them', 'только true');
  // вариант на выбор при наложении (Улучшение характеристики: какая характеристика): opts.way
  if (e.pick !== undefined) {
    if (!Array.isArray(e.pick) || e.pick.length < 2) r.add(path + '.pick', 'ждал список из двух и больше вариантов');
    else {
      const seen = new Set();
      e.pick.forEach((/** @type {any} */ w, /** @type {number} */ i) => {
        const p = `${path}.pick[${i}]`;
        if (!shape(r, p, w, ['id', 'n'], ['mods', 'cond', 'note', 'turn', 'thp', 'off', 'to', 'dur', 'upto'])) return;
        // вариант меняет само заклинание: чего у него нет, какое состояние у цели, свой срок ('inst' — ничего не остаётся)
        for (const k of w.off || []) oneOf(r, p + '.off', k, ['atk', 'dmg', 'save', 'cond'], 'поле заклинания');
        for (const k of w.to || []) oneOf(r, p + '.to', k, D.CONDITIONS, 'состояние');
        if (w.dur !== undefined) dur(r, p + '.dur', w.dur);
        // «хитов не больше стольких»: у кого хиты известны, вариант выбирает ядро
        if (w.upto !== undefined && !(isInt(w.upto) && w.upto > 0)) r.add(p + '.upto', 'сколько хитов самое большее');
        if (w.thp !== undefined) num(r, p + '.thp', w.thp, ctx);
        if (w.turn !== undefined && shape(r, p + '.turn', w.turn, ['thp'], [])) num(r, p + '.turn.thp', w.turn.thp, ctx);
        for (const c of w.cond || []) oneOf(r, p + '.cond', c, D.CONDITIONS, 'состояние');
        if (!ID.test(w.id)) r.add(p + '.id', `id «${w.id}» не по форме`);
        if (seen.has(w.id)) r.add(p + '.id', `вариант «${w.id}» повторяется`);
        seen.add(w.id);
        if (w.mods !== undefined) mods(r, p + '.mods', w.mods, ctx);
      });
    }
  }
  if (e.pickAt !== undefined && !(isInt(e.pickAt) && e.pickAt <= 9 && e.pick)) r.add(path + '.pickAt', 'с какого круга ячейки спрашивают вариант, вместе с pick');
  if (e.id !== undefined && !ID.test(e.id)) r.add(path + '.id', `id «${e.id}» не по форме`);
  if (e.dur !== undefined) dur(r, path + '.dur', e.dur);
  // длительность бросается («1d4 h»): вместо dur
  if (e.rolled !== undefined) {
    if (!(typeof e.rolled === 'string' && /^\d+d\d+ (round|min|h|d)$/.test(e.rolled))) r.add(path + '.rolled', "бросок длительности: '1d4 h'");
    if (e.dur !== undefined) r.add(path, 'rolled и dur вместе нельзя');
  }
  if (e.conc !== undefined && typeof e.conc !== 'boolean') r.add(path + '.conc', 'да/нет');
  if (e.end !== undefined) trigger(r, path + '.end', e.end);
  if (e.endBy !== undefined) trigger(r, path + '.endBy', e.endBy);
  if (e.mods !== undefined) mods(r, path + '.mods', e.mods, ctx);
  if (e.acts !== undefined) actList(r, path + '.acts', e.acts, ctx);
  for (const c of e.cond || []) oneOf(r, path + '.cond', c, D.CONDITIONS, 'состояние');
  tags(r, path, e.tags);
  // одновременно не больше n эффектов со словом tag (вливания изобретателя): лишний снимает самый старый
  if (e.cap !== undefined && shape(r, path + '.cap', e.cap, ['tag', 'n'], ['part'])) {
    if (e.cap.part !== undefined) num(r, path + '.cap.part', e.cap.part, ctx, { dice: false });
    if (!(e.cap.tag in D.TAGS)) r.add(path + '.cap.tag', `слова «${e.cap.tag}» нет в dict.TAGS`);
    if (!(e.tags || []).includes(e.cap.tag)) r.add(path + '.cap.tag', 'слово предела должно быть и в tags самого эффекта');
    num(r, path + '.cap.n', e.cap.n, ctx, { dice: false });
  }
  // кого берут с собой туда, куда ведёт умение (Сосуд гения): сколько и с каким умением
  if (e.guests !== undefined && shape(r, path + '.guests', e.guests, ['n', 'feat'], []) && !(isInt(e.guests.n) && ID.test(e.guests.feat))) r.add(path + '.guests', 'ждал {n, feat}');
  // целое вместо частей (Пробуждение астрального тела) и цена досрочного конца (Призрачная походка)
  if (e.over !== undefined) {
    if (!Array.isArray(e.over) || !e.over.length) r.add(path + '.over', 'список умений');
    else ctx.later(() => { for (const id of e.over) if (!ctx.rules.acts.get(id)?.a?.eff && !D.BASIC_ACTS.some((/** @type {any} */ x) => x.id === id && x.eff)) r.add(path + '.over', `умения с эффектом «${id}» нет`); });
  }
  if (e.quit !== undefined && !['bonus', 'action'].includes(e.quit)) r.add(path + '.quit', "ждал 'bonus' или 'action'");
  // эффект на цели боя (тред Б3): перенос метки ценой хода, конец при 0 хитов цели
  if (e.foe !== undefined && shape(r, path + '.foe', e.foe, [], ['move', 'at', 'end', 'vul'])) {
    if (e.foe.move !== undefined) oneOf(r, path + '.foe.move', e.foe.move, D.TIMES, 'цена хода');
    // at — перенос появляется с этого уровня класса (Мастер проклятий: 14)
    if (e.foe.at !== undefined && !(isInt(e.foe.at) && e.foe.move !== undefined)) r.add(path + '.foe.at', 'уровень, вместе с move');
    if (e.foe.vul !== undefined && e.foe.vul !== true) r.add(path + '.foe.vul', 'только true');
    if (e.foe.end !== undefined && e.foe.end !== 'down') r.add(path + '.foe.end', "только 'down'");
  }
  // длительность от круга ячейки
  if (e.stay !== undefined && e.stay !== true) r.add(path + '.stay', 'только true');
  if (e.stay && !(e.acts || []).some((/** @type {any} */ a) => a.next)) r.add(path + '.stay', 'stay — только у эффекта с действием next');
  if (e.durUp !== undefined) {
    if (typeof e.durUp !== 'object' || e.durUp === null) r.add(path + '.durUp', 'ждал {круг: длительность}');
    else for (const [k, v] of Object.entries(e.durUp)) {
      if (!(isInt(Number(k)) && Number(k) >= 2 && Number(k) <= 9)) r.add(path + '.durUp', 'круг 2–9');
      dur(r, `${path}.durUp.${k}`, v);
    }
  }
  // как меняются заклинания героя, пока эффект идёт (с end 'cast-dmg' / 'cast-save' — только следующее подходящее)
  if (e.alter !== undefined) alters(r, path + '.alter', e.alter, ctx);
  // что случается в начале каждого вашего хода, пока эффект идёт
  if (e.turn !== undefined && shape(r, path + '.turn', e.turn, [], ['heal', 'thp', 'hook'])) {
    if (e.turn.heal !== undefined) num(r, path + '.turn.heal', e.turn.heal, ctx);
    if (e.turn.thp !== undefined) num(r, path + '.turn.thp', e.turn.thp, ctx);
    if (e.turn.hook !== undefined) oneOf(r, path + '.turn.hook', e.turn.hook, D.HOOKS, 'особая механика (dict.HOOKS)');
  }
}

/** Все строки таблицы на кости, вместе со строками второго броска (row.sub). @param {any} t @returns {any[]} */
export const rowsOf = (t) => (t?.rows || []).flatMap((/** @type {any} */ x) => (x?.sub ? [x, ...rowsOf(x.sub)] : [x]));

/**
 * Таблица на кости (Волна дикой магии): строки — умения «само» с диапазоном lo–hi, без дыр и наложений от 1 до die.
 * @param {Report} r @param {string} path @param {any} t @param {Ctx} ctx
 */
function table(r, path, t, ctx) {
  if (!shape(r, path, t, ['id', 'n', 'die', 'rows'], ['at', 'slot', 'auto'])) return;
  if (!ID.test(t.id)) r.add(path + '.id', `id «${t.id}» не по форме`);
  if (t.at !== undefined && !(isInt(t.at) && t.at >= 1 && t.at <= 20)) r.add(path + '.at', 'на каком числе к20 волна: от 1 до 20');
  if (t.slot !== undefined && t.slot !== true) r.add(path + '.slot', 'только true: волна — от заклинания с потраченной ячейкой');
  if (t.auto !== undefined) ctx.later(() => { if (!ctx.rules.resources.has(t.auto)) r.add(path + '.auto', `ресурса «${t.auto}» нет`); });
  rows(r, path, t, ctx);
  const all = rowsOf(t);
  for (const [i, x] of all.entries()) {
    if (x?.every === undefined) continue;
    const from = all.find((y) => y.id === x.every)?.sub?.rows;
    if (!from) r.add(`${path}: ${x.id || i}.every`, 'чьи исходы случаются разом: строка этой же таблицы со вторым броском');
    else if (!from.every((/** @type {any} */ y) => y.eff && !y.spell && !y.dmg && !y.heal && !y.roll && !y.save && !y.hook)) r.add(`${path}: ${x.id || i}.every`, 'разом случаются только исходы из одного эффекта (eff)');
  }
}

/** Строки таблицы или второго броска. @param {Report} r @param {string} path @param {any} t @param {Ctx} ctx */
function rows(r, path, t, ctx) {
  if (!(isInt(t.die) && t.die > 1)) r.add(path + '.die', 'грани кости: целое больше 1');
  if (!Array.isArray(t.rows) || !t.rows.length) return r.add(path + '.rows', 'ждал непустой список строк');
  let next = 1;
  t.rows.forEach((/** @type {any} */ row, /** @type {number} */ i) => {
    const p = `${path}.rows[${i}]`;
    if (!isObj(row)) return r.add(p, 'ждал запись');
    const { lo, hi, sub, every, text, ...a } = row;
    if (!(isInt(lo) && isInt(hi) && lo <= hi)) r.add(p, 'строке нужен диапазон lo ≤ hi');
    else {
      if (lo !== next) r.add(p, `строка начинается с ${lo}, а ждал ${next} (дыра или наложение)`);
      next = hi + 1;
    }
    if (a.cost !== 'auto') r.add(p + '.cost', "строка таблицы случается сама: cost 'auto'");
    // свои слова строки: f — фраза таблицы, r — итог по выпавшим числам (вид — texts/ru/features/surge-results.js)
    if (text !== undefined && shape(r, p + '.text', text, ['f'], ['r'])) {
      if (typeof text.f !== 'string' || !text.f.trim()) r.add(p + '.text.f', 'слова строкой');
      if (text.r !== undefined && typeof text.r !== 'function') r.add(p + '.text.r', 'итог — функция от выпавших чисел');
    }
    // второй бросок: «бросьте к8, чтобы узнать, какая причуда»
    if (sub !== undefined && shape(r, p + '.sub', sub, ['die', 'rows'], [])) {
      if (['roll', 'dmg', 'heal', 'save', 'spell', 'eff', 'hook'].some((k) => a[k] !== undefined) || every !== undefined) r.add(p + '.sub', 'строка со вторым броском сама ничего не делает: всё у её исходов');
      rows(r, p + '.sub', sub, ctx);
    }
    act(r, p, a, ctx);
  });
  if (isInt(t.die) && next !== t.die + 1) r.add(path + '.rows', `строки кончаются на ${next - 1}, а кость до ${t.die}`);
}

/** @param {Report} r @param {string} path @param {any} t */
function tags(r, path, t) {
  if (t === undefined) return;
  if (!Array.isArray(t)) return r.add(path + '.tags', 'ждал список');
  for (const x of t) if (!(x in D.TAGS)) r.add(path + '.tags', `слова «${x}» нет в dict.TAGS`);
}

/** Когда можно заменить выбранное: level — при любом новом уровне класса; learn — когда на уровне выбирают новое;
 * asi — на уровне с увеличением характеристик; asi-tce — так же, но только с необязательными умениями «Котла Таши»;
 * long — после продолжительного отдыха (state.pick, команда pick.set; не в записи уровней); act — выбор делает само
 * умение (hook 'pick-spell'), уровень о нём не спрашивает; never — нельзя. */
export const SWAPS = ['level', 'learn', 'asi', 'asi-tce', 'long', 'act', 'never'];

/**
 * Умение-атака без своего hit (Психический клинок, когти Пути зверя, Звёздная стрела) — строка атаки листа: props — свойства
 * оружия, rng — дистанция [норм, макс] (метательное, дальнобойное), follows — только после атаки этим умением в тот же ход
 * (второй психический клинок), moreAtk — ещё атак этим же в том же действии «Атака» раз в ход (когти), magic — магическое.
 */
const ATK_ROW_FIELDS = ['props', 'rng', 'follows', 'moreAtk', 'magic'];

const DO_FIELDS = ['range', 'area', 'tgt', 'atk', 'hit', 'reach', 'save', 'dmg', 'heal', 'thp', 'roll', 'cond', 'eff', 'summon', 'form', 'rep', 'spell', 'slot', 'alter', 'hook', 'cure', 'healAll'];

/** Общая часть «что происходит». @param {Report} r @param {string} path @param {any} o @param {Ctx} ctx */
function doPart(r, path, o, ctx) {
  if (o.range !== undefined) range(r, path + '.range', o.range);
  if (o.area !== undefined) area(r, path + '.area', o.area, ctx);
  if (o.tgt !== undefined && shape(r, path + '.tgt', o.tgt, [], ['n', 'self', 'half', 'many', 'share', 'ask', 'kin'])) {
    if (o.tgt.kin !== undefined && (!['one', 'all'].includes(o.tgt.kin) || o.heal === undefined)) r.add(path + '.tgt.kin', 'one или all, вместе с heal');
    for (const k of ['many', 'share']) if (o.tgt[k] !== undefined && o.tgt[k] !== true) r.add(`${path}.tgt.${k}`, 'только true');
    if (o.tgt.share && ((o.heal === undefined) === (o.thp === undefined) || o.tgt.self !== true)) r.add(path + '.tgt.share', 'общий запас делят: вместе с heal или thp и self: true');
    if (o.tgt.ask !== undefined && !(typeof o.tgt.ask === 'string' && o.tgt.ask.endsWith('?'))) r.add(path + '.tgt.ask', 'вопрос «на кого» словами');
    if (o.tgt.half !== undefined && o.tgt.half !== true) r.add(path + '.tgt.half', 'только true');
    if (o.tgt.n !== undefined) num(r, path + '.tgt.n', o.tgt.n, ctx);
    if (o.tgt.self !== undefined && ![true, false, 'only', 'also'].includes(o.tgt.self)) r.add(path + '.tgt.self', 'true, false, only или also');
  }
  if (o.atk !== undefined) oneOf(r, path + '.atk', o.atk, D.ATTACKS, 'вид атаки');
  if (o.hit !== undefined) num(r, path + '.hit', o.hit, ctx, { dice: false });
  if (o.reach !== undefined && !(isInt(o.reach) && o.reach > 0)) r.add(path + '.reach', 'футы');
  if (o.save !== undefined && shape(r, path + '.save', o.save, ['ab'], ['dc', 'half', 'full', 'fail'])) {
    // список характеристик — цель выбирает свою («Вор заклинаний»: заклинательной характеристикой)
    for (const a of [].concat(o.save.ab).flatMap((/** @type {any} */ x) => ctx.expand(r, path + '.save.ab', x))) oneOf(r, path + '.save.ab', a, D.ABILITY_NAMES, 'характеристика');
    if (o.save.dc !== undefined && o.save.dc !== 'spell') num(r, path + '.save.dc', o.save.dc, ctx, { dice: false });
    if (o.save.half !== undefined && typeof o.save.half !== 'boolean') r.add(path + '.save.half', 'да/нет');
    if (o.save.full !== undefined && o.save.full !== true) r.add(path + '.save.full', 'только true');
    if (o.save.half && o.save.full) r.add(path + '.save', 'half и full вместе нельзя');
    if (o.save.fail !== undefined && !(typeof o.save.fail === 'string' && o.save.fail)) r.add(path + '.save.fail', 'что случится при провале, словами');
  }
  if (o.dmg !== undefined) {
    if (!Array.isArray(o.dmg) || !o.dmg.length) r.add(path + '.dmg', 'ждал список частей урона');
    else o.dmg.forEach((/** @type {any} */ d, /** @type {number} */ i) => {
      const p = `${path}.dmg[${i}]`;
      if (!shape(r, p, d, ['d', 't'], ['apart', 'half', 'crit', 'up', 'both', 'hurt', 'miss', 'more', 'leap'])) return;
      num(r, p + '.d', d.d, ctx);
      // выпало on — ещё одна такая же кость, всего не больше max (Чародейский всплеск)
      if (d.more !== undefined && shape(r, p + '.more', d.more, ['on', 'max'], [])) {
        if (!isInt(d.more.on) || d.more.on < 1) r.add(p + '.more.on', 'число на кости');
        num(r, p + '.more.max', d.more.max, ctx);
      }
      // на двух костях одно число — снаряд скачет на новую цель, не больше max раз (Цветной шарик)
      if (d.leap !== undefined && shape(r, p + '.leap', d.leap, ['max'], [])) num(r, p + '.leap.max', d.leap.max, ctx);
      // урон критического попадания целиком, вместо двойных костей
      if (d.up !== undefined && d.up !== true) r.add(p + '.up', 'только true: часть, которая появляется со старшей ячейки');
      if (d.crit !== undefined) num(r, p + '.crit', d.crit, ctx);
      // кость по уже раненой цели (Погребальный звон)
      if (d.hurt !== undefined) num(r, p + '.hurt', d.hurt, ctx);
      if (d.apart !== undefined && d.apart !== true && d.apart !== 'other') r.add(p + '.apart', 'true или other');
      if (d.both !== undefined && !(isInt(d.both) && d.both > 1 && d.both <= 20 && d.apart === 'other')) r.add(p + '.both', "уровень класса 2–20, только при apart 'other'");
      // часть, которая достаётся и при промахе (Ледяной кинжал: холод вокруг цели)
      if (d.miss !== undefined && !(d.miss === true && o.atk)) r.add(p + '.miss', 'только true и только вместе с atk');
      if (d.half !== undefined && d.half !== true) r.add(p + '.half', 'только true');
      if (d.t === 'roll') { if (!o.hook) r.add(p, 'вид урона «roll» решает hook, а его нет'); return; }
      if (d.t === 'none') return; // потеря хитов без вида урона: кровь, которую пьёт кровопийца, адская рана
      if (d.t === 'weapon') return; // тот же вид, что у оружия этой атаки
      for (const t of ctx.expandAny(r, p + '.t', d.t)) {
        for (const x of Array.isArray(t) ? t : [t]) oneOf(r, p + '.t', x, D.DAMAGE, 'вид урона');
      }
    });
  }
  if (o.healAll !== undefined && !(o.healAll === true && o.heal !== undefined)) r.add(path + '.healAll', 'только true, вместе с heal');
  for (const k of ['heal', 'thp', 'roll', 'rep', 'slot']) if (o[k] !== undefined) num(r, `${path}.${k}`, o[k], ctx);
  if (o.cond !== undefined) {
    if (!Array.isArray(o.cond)) r.add(path + '.cond', 'ждал список состояний');
    else o.cond.forEach((/** @type {any} */ c, /** @type {number} */ i) => {
      const p = `${path}.cond[${i}]`;
      if (!shape(r, p, c, ['id'], ['dur', 'end'])) return;
      oneOf(r, p + '.id', c.id, D.CONDITIONS, 'состояние');
      if (c.dur !== undefined) dur(r, p + '.dur', c.dur);
      if (c.end !== undefined) trigger(r, p + '.end', c.end);
    });
  }
  if (o.eff !== undefined) effect(r, path + '.eff', o.eff, ctx);
  if (o.summon !== undefined && shape(r, path + '.summon', o.summon, [], ['creature', 'from', 'table', 'n', 'mul', 'thp', 'hp', 'max', 'tags', 'turn', 'order', 'kind', 'group', 'as', 'more', 'pb', 'hpMin', 'atks', 'roll', 'die', 'loose', 'like', 'by', 'renew', 'keep', 'ctrl', 'add', 'hitAdd', 'dmgT', 'out', 'awake', 'mortal', 'hold', 'frail', 'each', 'less'])) {
    // each — каждого из призванных выбирают отдельно; less — id заклинания, чей призванный уже рядом: новых на одного меньше
    if (o.summon.each !== undefined && o.summon.each !== true) r.add(path + '.summon.each', 'только true');
    if (o.summon.less !== undefined) ctx.needSpell(r, path + '.summon.less', o.summon.less);
    const s = o.summon;
    if (s.kind !== undefined) oneOf(r, path + '.summon.kind', s.kind, D.SUMMON_KINDS, 'вид призванного');
    if (s.group !== undefined && !(typeof s.group === 'string' && s.group)) r.add(path + '.summon.group', 'слово: одновременно один из группы');
    for (const t of s.as || []) oneOf(r, path + '.summon.as', t, D.CREATURE_TYPES, 'вид существа');
    for (const [i, m] of (s.more || []).entries()) {
      if (!shape(r, `${path}.summon.more[${i}]`, m, ['has', 'creature'], [])) continue;
      for (const c of [].concat(m.creature)) ctx.needCreature(r, `${path}.summon.more[${i}]`, c);
    }
    if (s.pb !== undefined && s.pb !== true) r.add(path + '.summon.pb', 'только true');
    // существо выбирает кость самого умения (roll): число по порядку списка creature
    if (s.die !== undefined && !(s.die === true && Array.isArray(s.creature) && o.roll === `1d${s.creature.length}`)) r.add(path + '.summon.die', 'только true; creature — список, roll — одна кость с числом граней по списку');
    if (s.hpMin !== undefined) num(r, path + '.summon.hpMin', s.hpMin, ctx, { dice: false });
    if (s.atks !== undefined) num(r, path + '.summon.atks', s.atks, ctx, { dice: false });
    if (s.turn !== undefined) oneOf(r, path + '.summon.turn', s.turn, D.SUMMON_TURNS, 'как ходит призванный');
    if (s.order !== undefined) oneOf(r, path + '.summon.order', s.order, D.SUMMON_ORDERS, 'приказ');
    for (const c of Array.isArray(s.creature) ? s.creature : s.creature ? [s.creature] : []) ctx.needCreature(r, path + '.summon', c);
    if (!s.creature && !s.from && !s.by) r.add(path + '.summon', 'нужно creature, from или by');
    (s.by || []).forEach((/** @type {any} */ row, /** @type {number} */ i) => {
      if (!shape(r, `${path}.summon.by[${i}]`, row, ['creature', 'n'], ['min', 'on'])) return;
      if (row.on !== undefined) num(r, `${path}.summon.by[${i}].on`, row.on, ctx, { dice: false });
      for (const c of [].concat(row.creature)) ctx.needCreature(r, `${path}.summon.by[${i}]`, c);
      num(r, `${path}.summon.by[${i}].n`, row.n, ctx, { dice: false });
      if (row.min !== undefined && !isInt(row.min)) r.add(`${path}.summon.by[${i}].min`, 'круг ячейки');
    });
    if (s.renew !== undefined) num(r, path + '.summon.renew', s.renew, ctx, { dice: false });
    if (s.keep !== undefined && s.keep !== true) r.add(path + '.summon.keep', 'только true');
    if (s.hold !== undefined && s.hold !== true) r.add(path + '.summon.hold', 'только true');
    // frail — тает от любого урона, и заклинание кончается (Призрачный скакун)
    if (s.frail !== undefined && s.frail !== true) r.add(path + '.summon.frail', 'только true');
    if (s.awake !== undefined && s.awake !== true) r.add(path + '.summon.awake', 'только true');
    if (s.mortal !== undefined && s.mortal !== true) r.add(path + '.summon.mortal', 'только true');
    if (s.out !== undefined && !['bonus', 'action'].includes(s.out)) r.add(path + '.summon.out', "ждал 'bonus' или 'action'");
    if (s.add !== undefined) num(r, path + '.summon.add', s.add, ctx, { dice: false });
    if (s.dmgT !== undefined) oneOf(r, path + '.summon.dmgT', s.dmgT, D.DAMAGE, 'вид урона');
    if (s.hitAdd !== undefined) num(r, path + '.summon.hitAdd', s.hitAdd, ctx, { dice: false });
    if (s.ctrl !== undefined) {
      const okDur = (/** @type {any} */ d) => typeof d === 'string' && /^\d+ (round|min|h|d)$/.test(d);
      if (!(okDur(s.ctrl) || (isObj(s.ctrl) && Object.entries(s.ctrl).every(([k, d]) => isInt(Number(k)) && okDur(d))))) r.add(path + '.summon.ctrl', "срок власти: '24 h' или {круг: срок}");
    }
    if (s.from && shape(r, path + '.summon.from', s.from, ['type'], ['cr', 'size', 'sub', 'alt'])) {
      if (s.from.alt !== undefined && s.from.alt !== true) r.add(path + '.summon.from.alt', 'только true: из второй версии');
      for (const t of [].concat(s.from.type)) oneOf(r, path + '.summon.from.type', t, D.CREATURE_TYPES, 'вид существа');
      if (s.from.size !== undefined) oneOf(r, path + '.summon.from.size', s.from.size, D.SIZES, 'размер');
      if (s.from.cr !== undefined) num(r, path + '.summon.from.cr', s.from.cr, ctx);
    }
    for (const t of s.table || []) if (!(typeof t.cr === 'number' && isInt(t.n))) r.add(path + '.summon.table', 'строка таблицы: {cr, n}');
    if (s.roll !== undefined) {
      num(r, path + '.summon.roll', s.roll, ctx);
      if (!s.from || !s.table) r.add(path + '.summon.roll', 'бросок призыва — вместе с from и table');
      for (const t of s.table || []) if (!(isInt(t.lo) && isInt(t.hi) && t.lo <= t.hi)) r.add(path + '.summon.table', 'строка таблицы с броском: {lo, hi, cr, n}');
    }
    if (s.loose !== undefined && shape(r, path + '.summon.loose', s.loose, [], ['start', 'save', 'conc', 'cmd', 'stay'])) {
      const l = s.loose;
      for (const k of ['start', 'conc', 'cmd']) if (l[k] !== undefined && l[k] !== true) r.add(`${path}.summon.loose.${k}`, 'только true');
      if (l.save !== undefined) oneOf(r, path + '.summon.loose.save', l.save, D.ABILITIES, 'характеристика');
      if (l.stay !== undefined && !(l.stay === 'left' || /^\S+ (round|min|h)$/.test(l.stay))) r.add(path + '.summon.loose.stay', "срок: 'left' или «1d6 round», «3d6 min»");
    }
    // 'roll' — сколько придёт, решает бросок самого умения
    if (s.n === 'roll') { if (o.roll === undefined) r.add(path + '.summon.n', "'roll' — вместе с roll умения"); } else if (s.n !== undefined) num(r, path + '.summon.n', s.n, ctx);
    if (s.mul !== undefined) num(r, path + '.summon.mul', s.mul, ctx);
    if (s.thp !== undefined) num(r, path + '.summon.thp', s.thp, ctx);
    if (s.hp !== undefined) num(r, path + '.summon.hp', s.hp, ctx, { dice: false });
    // like — будто этим заклинанием (Верный призыв: Могучий призыватель действует и на него)
    if (s.like !== undefined) ctx.needSpell(r, path + '.summon.like', s.like);
    tags(r, path + '.summon', s.tags);
  }
  if (o.form !== undefined && shape(r, path + '.form', o.form, ['kind', 'from', 'cr'], ['fly', 'swim', 'hours', 'thp', 'body', 'leave', 'more'])) {
    // true — хиты облика сами временные: лечат своё тело, кончились — облик спал (Множественное превращение 2014);
    // own — хиты остаются свои, а хиты облика приходят обычными временными; out — то же, но без временных облик кончается (Превращение 2024)
    if (o.form.thp !== undefined && ![true, 'own', 'out'].includes(o.form.thp)) r.add(path + '.form.thp', 'true, own или out');
    // чем это тело отличается от своего вида (rules.forms.kinds), и какой ценой хода облик снимают без концентрации
    if (o.form.body !== undefined && shape(r, path + '.form.body', o.form.body, [], ['self', 'mind', 'voice', 'cast'])) {
      for (const k of ['self', 'mind']) if (o.form.body[k] !== undefined && typeof o.form.body[k] !== 'boolean') r.add(`${path}.form.body.${k}`, 'да или нет');
      if (o.form.body.voice !== undefined) oneOf(r, path + '.form.body.voice', o.form.body.voice, ['yes', 'no', 'creature'], 'речь облика');
      if (o.form.body.cast !== undefined) oneOf(r, path + '.form.body.cast', o.form.body.cast, ['yes', 'no'], 'заклинания облика');
    }
    if (o.form.leave !== undefined) oneOf(r, path + '.form.leave', o.form.leave, ['action', 'bonus'], 'цена хода');
    // more — на сколько временных хитов больше, чем хитов у самого существа (Дар текучих обликов: 20)
    if (o.form.more !== undefined && !(isInt(o.form.more) && o.form.more > 0 && typeof o.form.thp === 'string')) r.add(path + '.form.more', 'число больше 0, вместе с thp own или out');
    // wild — Дикий облик (свой ум); poly — Превращение (всё тело и ум существа, заклинаний нет); shape — Изменение формы (свой ум, заклинания можно)
    oneOf(r, path + '.form.kind', o.form.kind, ['wild', 'poly', 'shape', 'shapes', 'mask'], 'вид облика');
    if (shape(r, path + '.form.from', o.form.from, [], ['type', 'types', 'only', 'not', 'notSize', 'alt'])) {
      if (o.form.from.alt !== undefined && o.form.from.alt !== true) r.add(path + '.form.from.alt', 'только true: из второй версии');
      if (o.form.from.types !== undefined && !(Array.isArray(o.form.from.types) && o.form.from.types.length > 1)) r.add(path + '.form.from.types', 'список из двух и больше видов');
      for (const t of o.form.from.types || []) oneOf(r, path + '.form.from.types', t, D.CREATURE_TYPES, 'вид существа');
      if (o.form.from.type !== undefined) oneOf(r, path + '.form.from.type', o.form.from.type, D.CREATURE_TYPES, 'вид существа');
      for (const t of o.form.from.notSize || []) oneOf(r, path + '.form.from.notSize', t, D.SIZES, 'размер');
      for (const t of o.form.from.not || []) oneOf(r, path + '.form.from.not', t, D.CREATURE_TYPES, 'вид существа');
      for (const c of o.form.from.only || []) ctx.needCreature(r, path + '.form.from.only', c);
    }
    for (const k of ['cr', 'fly', 'swim', 'hours']) if (o.form[k] !== undefined) num(r, `${path}.form.${k}`, o.form[k], ctx);
  }
  if (o.spell !== undefined) ctx.needSpell(r, path + '.spell', o.spell);
  // снимает состояния (зелье, противоядие): что есть на герое, то снимается
  if (o.cure !== undefined) {
    if (!Array.isArray(o.cure) || !o.cure.length) r.add(path + '.cure', 'ждал список состояний');
    // 'disease' — болезни (state.ills)
    else for (const id of o.cure) if (id !== 'disease') oneOf(r, path + '.cure', id, D.CONDITIONS, 'состояние');
  }
  if (o.alter !== undefined) alters(r, path + '.alter', o.alter, ctx);
  if (o.hook !== undefined) oneOf(r, path + '.hook', o.hook, D.HOOKS, 'особая механика (dict.HOOKS)');
}

const ACT_FIELDS = ['id', 'rides', 'endSpell', 'healHalf', 'part', 'noCrit', 'kin', 'kins', 'reload', 'thpBy', 'pick', 'pickMax', 'hitOne', 'onHit', 'reform', 'okOnly', 'share', 'revive', 'held', 'n', 'bare', 'as', 'spot', 'cost', 'when', 'at', 'pay', 'payAlt', 'ifOk', 'needs', 'joins', 'joinsAt', 'ride', 'use', 'if', 'sameFoe', 'afterAny', 'afterAct', 'afterBy', 'renews', 'ends', 'combo', 'advReroll', 'recharge', 'multi', 'till', 'tags', 'fx', 'note', 'ab', 'dc', 'next', 'after', 'swap', 'scroll', 'store', 'grant', 'then', 'check', 'crit', 'healMin', 'exh', 'turnOnce', 'table', 'noConc', 'spellDur', 'formKind', 'way', 'nat', 'to', 'drainT', 'set', 'double', 'anyRoll', 'kinds', 'upTo', 'critAt', 'back', 'less', 'regain', 'swapPrep', 'slotBack', 'from', 'give', 'drain', 'first', 'redo', 'twice', 'instead', 'within', 'recolor', 'thpOwn', 'cureOne', 'hurts', 'reway', 'bearer', 'asHit', 'thpSwap', 'face', 'typeBy', 'unexh', ...DO_FIELDS, ...ATK_ROW_FIELDS, 'auto', 'restHd', 'takes', 'nock', 'rollAdv', 'usedOf', 'worn', 'sure', 'help', 'thpPlus', 'trial', 'fixed'];
/** Что разрешает grant: какие атаки идут без своей цены хода (уже оплачены умением); thrown — метательным оружием (Быстрый бросок). */
export const GRANT_ONLY = ['unarmed', 'weapon', 'melee', 'melee-weapon', 'melee-held', 'ranged-weapon', 'thrown', 'monk', 'same', 'weapon-prof'];

/** @param {Report} r @param {string} path @param {any} a @param {Ctx} ctx */
function act(r, path, a, ctx) {
  if (!shape(r, path, a, ['id', 'cost'], ACT_FIELDS)) return;
  if (a.held !== undefined && (!Array.isArray(a.held) || !a.held.length || !String(a.atk).endsWith('-weapon'))) r.add(path + '.held', 'список оружия, только у умения-атаки оружием');
  for (const id of Array.isArray(a.held) ? a.held : []) ctx.needItem(r, path + '.held', id, 'weapon');
  if ((a.hook === 'regain') !== !!a.regain) r.add(path + '.regain', "только вместе с hook 'regain': какой запас возвращается");
  if (a.regain && (typeof a.regain.res !== 'string' || Object.keys(a.regain).some((k) => !['res', 'n'].includes(k)))) r.add(path + '.regain', '{res, n}');
  if (a.noCrit !== undefined && !(a.noCrit === true && a.hook === 'relentless')) r.add(path + '.noCrit', "true, только у hook 'relentless'");
  if ((a.hook === 'kin') !== !!a.kins) r.add(path + '.kins', "только вместе с hook 'kin': какой бывает вещь");
  if (a.kins && (typeof a.kins.ask !== 'string' || typeof a.kins.n !== 'string' || !isObj(a.kins.from) || Object.keys(a.kins.from).length < 2)) r.add(path + '.kins', '{n, ask, from: {вид: имя}}, видов не меньше двух');
  if (a.kin !== undefined && typeof a.kin !== 'string') r.add(path + '.kin', 'вид вещи, строкой');
  if ((a.hook === 'give') !== !!a.give) r.add(path + '.give', "только вместе с hook 'give': что вещь делает");
  if (a.give) {
    if (!Array.isArray(a.give.from) || !a.give.from.length || Object.keys(a.give).some((k) => !['from', 'n', 'ask', 'onto', 'same', 'by'].includes(k)) || ![undefined, true].includes(a.give.same) || ![undefined, true, 'two-handed'].includes(a.give.onto)) r.add(path + '.give', "{from: [id вещей], n, ask, onto: true | 'two-handed'}");
    else if (a.give.n !== undefined && !(isInt(a.give.n) && a.give.n > 0) && !/^\d*d\d+$/.test(String(a.give.n))) r.add(path + '.give.n', "сколько штук: целое от 1 или кость вида '1d4'");
    // by — каким инструментом это делают: вещь не предлагается, пока инструмента нет в сумке и герой им не владеет (Ремесленник)
    else if (a.give.by !== undefined && !(isObj(a.give.by) && Object.values(a.give.by).every((l) => Array.isArray(l) && l.every((id) => a.give.from.includes(id))) && a.give.from.every((/** @type {string} */ id) => Object.values(a.give.by).flat().includes(id)))) r.add(path + '.give.by', '{инструмент: [вещи из from]}, каждая вещь названа');
    if (isObj(a.give.by)) for (const t of Object.keys(a.give.by)) ctx.needItem(r, path + '.give.by', t, 'tool');
    if (Array.isArray(a.give.from)) for (const id of a.give.from) ctx.later(() => { if (!ctx.rules.items.get(id)) r.add(path + '.give.from', `вещи «${id}» нет`); });
  }
  if (a.pickMax !== undefined) num(r, path + '.pickMax', a.pickMax, ctx);
  if ((a.hook === 'pick-spell') !== !!a.pick) r.add(path + '.pick', "только вместе с hook 'pick-spell': какой выбор делает умение");
  if (a.pick) ctx.later(() => { if (ctx.rules.choices.get(a.pick)?.c.swap !== 'act') r.add(path + '.pick', `выбора «${a.pick}» со swap 'act' нет`); });
  if (a.nock !== undefined && a.nock !== true) r.add(path + '.nock', 'true: боеприпас ложится на тетиву, следующая атака своего не тратит');
  if ((a.hook === 'reload') !== !!a.reload) r.add(path + '.reload', "только вместе с hook 'reload': чем заряжают");
  if (a.reload && shape(r, path + '.reload', a.reload, ['from'], ['full'])) {
    ctx.needItem(r, path + '.reload.from', a.reload.from, 'ammo');
    if (a.reload.full !== undefined && a.reload.full !== true) r.add(path + '.reload.full', 'true: одна штука наполняет весь магазин');
  }
  // кнопка эффекта появляется со следующего хода, хотя соседние видны сразу (у всего эффекта сразу — eff.from)
  if (a.from !== undefined && a.from !== 'next-turn') r.add(path + '.from', "только 'next-turn'");
  if (a.slotBack !== undefined && a.hook !== 'recover-slots') r.add(path + '.slotBack', "только вместе с hook 'recover-slots'");
  if (a.slotBack && shape(r, path + '.slotBack', a.slotBack, ['n', 'top'], [])) { if (!(isInt(a.slotBack.n) && a.slotBack.n > 0)) r.add(path + '.slotBack.n', 'сколько ячеек: целое больше 0'); num(r, path + '.slotBack.top', a.slotBack.top, ctx, { dice: false }); }
  if ((a.hook === 'swap-prep') !== !!a.swapPrep) r.add(path + '.swapPrep', "только вместе с hook 'swap-prep'");
  if (a.swapPrep && (typeof a.swapPrep.cls !== 'string' || (a.swapPrep.school !== undefined && !(a.swapPrep.school in D.SCHOOLS)))) r.add(path + '.swapPrep', '{cls, school}');
  if (a.rides !== undefined && !(typeof a.rides === 'string' && a.cost === 'auto' && a.eff)) r.add(path + '.rides', 'id умения, вместе с которым эффект ложится сам; нужны cost: auto и eff');
  if (a.drain !== undefined && a.drain !== 'last' && a.drain !== 'last-half' && a.drain !== 'last-quarter' && !(['all', 'half'].includes(a.drain) && a.dmg && !a.save)) r.add(path + '.drain', "'last', 'last-half', 'last-quarter' или 'all' и 'half' вместе с dmg и без спасброска");
  if (a.back !== undefined && !(a.hook === 'void-dmg' && ['half', 'all'].includes(a.back))) r.add(path + '.back', "только при hook 'void-dmg': 'half' или 'all'");
  // less — реакция уменьшает урон: 'roll' — на итог roll, 'all' — весь, иначе формула числа
  if (a.less !== undefined && !(typeof a.less === 'string' && a.less && (a.less !== 'roll' || a.roll !== undefined) && a.when !== undefined)) r.add(path + '.less', "'roll' (тогда нужен roll), 'all' или формула, и вместе с when");
  if (a.spot !== undefined && !Object.hasOwn(D.SPOTS, a.spot)) r.add(path + '.spot', "'bar' (на «Бое» его открывает полоса), 'door' (плитка-дверь своего окна) или 'window' (только в своём окне)");
  if (a.part !== undefined && !(a.part === 'weapon' && String(a.atk).endsWith('-weapon'))) r.add(path + '.part', "только 'weapon' у умения-атаки оружием: оружие модели доспеха");
  // fixed — к урону этого умения ничего не прибавляется: сколько написано, столько и есть (Задевающее)
  if (a.fixed !== undefined && !(a.fixed === true && a.dmg)) r.add(path + '.fixed', 'только true, у умения с уроном');
  if (a.double !== undefined && !(a.double === true && a.save && a.cost === 'auto')) r.add(path + '.double', 'только true: само после попадания, со спасброском цели');
  if (a.turnOnce !== undefined && !(typeof a.turnOnce === 'string' && a.turnOnce)) r.add(path + '.turnOnce', 'имя счёта «раз в ход»');
  // exh — столько ступеней истощения умение стоит сразу (Вероятное будущее)
  if (a.unexh !== undefined && a.unexh !== 1) r.add(path + '.unexh', 'только 1: истощение на ступень меньше');
  if (a.exh !== undefined && !(isInt(a.exh) && a.exh > 0 && a.exh < 6)) r.add(path + '.exh', 'целое 1–5');
  if (a.thpPlus !== undefined) { if (a.hook !== 'roll-temp') r.add(path + '.thpPlus', "только при hook 'roll-temp'"); num(r, path + '.thpPlus', a.thpPlus, ctx); }
  if (a.endSpell !== undefined && a.endSpell !== true) r.add(`${path}.endSpell`, 'только true');
  if (a.healHalf !== undefined && !(a.healHalf === true && a.heal !== undefined)) r.add(`${path}.healHalf`, 'только true, вместе с heal');
  if (a.healMin !== undefined && !(Number.isInteger(a.healMin) && a.heal !== undefined)) r.add(`${path}.healMin`, 'целое, только вместе с heal');
  // grant — умение даёт атаки, которые уже оплачены его ценой (Шквал ударов: два безоружных удара)
  // проверка самого героя: навыки или характеристика (str…cha); vs — проверка цели (состязание), dc — нужное число
  if (a.check !== undefined && shape(r, path + '.check', a.check, ['skill'], ['vs', 'adv', 'dc', 'act'])) {
    // act — это общее действие другой ценой: навыки берём у него, skill — на стол, где такого действия нет (rules/<год>/rule.js)
    if (a.check.act !== undefined && !/^[a-z-]+$/.test(a.check.act)) r.add(path + '.check.act', 'id общего действия');
    for (const k of ['skill', 'vs']) {
      if (a.check[k] === undefined) continue;
      const ids = [].concat(a.check[k]);
      if (!ids.length) r.add(`${path}.check.${k}`, 'хотя бы один навык');
      // 'cast' — характеристика, которой герой накладывает это заклинание (Контрзаклинание)
      for (const id of ids) oneOf(r, `${path}.check.${k}`, id, [...Object.keys(D.SKILLS), ...D.ABILITIES, ...(k === 'skill' ? ['cast'] : [])], 'навык или характеристика');
    }
    if (a.check.adv !== undefined && a.check.adv !== true) r.add(path + '.check.adv', 'только true');
    if (a.check.dc !== undefined && !(isInt(a.check.dc) && a.check.dc > 0)) r.add(path + '.check.dc', 'Сл: целое больше 0');
    if (a.check.dc !== undefined && a.check.vs !== undefined) r.add(path + '.check', 'либо Сл, либо проверка цели');
  }
  // grant.n 'n' — сколько атак, решает игрок (Залп: по атаке на каждую цель); adv — оплаченная атака с преимуществом
  // (Удар по метке); dmg — к урону оплаченной атаки, если попала (Ответный удар: кость превосходства), на крите вдвое
  if (a.grant !== undefined && shape(r, path + '.grant', a.grant, ['n', 'only'], ['adv', 'dmg', 'plus', 'part', 'noMod'])) {
    if (!((isInt(a.grant.n) && a.grant.n > 0) || a.grant.n === 'n')) r.add(path + '.grant.n', 'сколько атак: целое больше 0 или n (решает игрок)');
    if (a.grant.noMod !== undefined && a.grant.noMod !== true) r.add(path + '.grant.noMod', 'только true: к урону этой атаки модификатор характеристики не прибавляют');
    if (String(a.grant.only).startsWith('with:')) for (const id of a.grant.only.slice(5).split('|')) ctx.needItem(r, path + '.grant.only', id, 'weapon');
    else oneOf(r, path + '.grant.only', a.grant.only, GRANT_ONLY, 'какими атаками');
    if (a.grant.plus !== undefined && (a.grant.plus !== true || !isInt(a.grant.n))) r.add(path + '.grant.plus', 'только true и с числом атак');
    if (a.grant.part !== undefined && a.grant.part !== true) r.add(path + '.grant.part', 'только true: этот удар — часть действия «Атака»');
    if (a.grant.adv !== undefined && a.grant.adv !== true) r.add(path + '.grant.adv', 'только true');
    if (a.grant.dmg !== undefined) doPart(r, path + '.grant', { dmg: a.grant.dmg }, ctx);
  }
  // first — кнопка из eff.acts: 'free' — первый раз без действия, дальше по своей цене; 'only' — только раз за эффект;
  // 'cast' — даром только в ход накладывания (Поспешное отступление: Рывок входит в само заклинание)
  if (a.first !== undefined && !['free', 'only', 'cast'].includes(a.first)) r.add(path + '.first', "'free', 'only' или 'cast'");
  // takes — герой принимает на себя чужой урон, сколько — спрашивает: flat — его нельзя уменьшить, ask — спросить вид (свои
  // сопротивления в силе), t — вид урона становится этим, half — с этого уровня (формула больше 0) у принявшего сопротивление
  if (a.takes !== undefined && shape(r, path + '.takes', a.takes, [], ['flat', 'ask', 't', 'half'])) {
    for (const k of ['flat', 'ask']) if (a.takes[k] !== undefined && a.takes[k] !== true) r.add(`${path}.takes.${k}`, 'только true');
    if (a.takes.t !== undefined) oneOf(r, path + '.takes.t', a.takes.t, D.DAMAGE, 'вид урона');
    if (a.takes.half !== undefined) num(r, path + '.takes.half', a.takes.half, ctx);
  }
  // hurts — урон самому герою; reway — кнопка эффекта, которая меняет его вариант
  if (a.hurts !== undefined && shape(r, path + '.hurts', a.hurts, ['d', 't'], ['half', 'flat'])) {
    if (a.hurts.flat !== undefined && a.hurts.flat !== true) r.add(path + '.hurts.flat', 'только true: сопротивление и иммунитет не помогают');
    if (a.hurts.half !== undefined && a.hurts.half !== true) r.add(path + '.hurts.half', 'только true: спасбросок удался, урона вдвое меньше');
    num(r, path + '.hurts.d', a.hurts.d, ctx);
    oneOf(r, path + '.hurts.t', a.hurts.t, D.DAMAGE, 'вид урона');
  }
  if (a.reway !== undefined && a.reway !== true) r.add(path + '.reway', 'только true');
  // reform — кнопка эффекта облика: сменить облик, не накладывая заново (Изменение формы, Животные облики)
  if (a.reform !== undefined && a.reform !== true) r.add(path + '.reform', 'только true');
  if (a.revive !== undefined && !(typeof a.revive === 'string' && a.eff?.dur)) r.add(path + '.revive', 'id умения, чьего погибшего призванного возвращают: вместе с eff.dur, через сколько он встаёт');
  if (a.revive !== undefined) ctx.later(() => { if (!ctx.rules.acts.get(a.revive)?.a?.summon) r.add(path + '.revive', `умения призыва «${a.revive}» нет`); });
  if (a.share !== undefined && !(typeof a.share === 'string' && a.roll && a.eff?.mods)) r.add(path + '.share', 'id заклинания, чьему призванному отдают хиты: вместе с roll и eff.mods');
  // okOnly — «успех — урона нет», а провал — весь урон (Круг силы), в отличие от Увёртливости
  if (a.okOnly !== undefined && !(a.okOnly === true && a.when === 'half-save' && a.cost === 'auto')) r.add(path + '.okOnly', "только true, при when 'half-save' и cost 'auto'");
  // bearer — кнопка того, на ком эффект: true — только его (Ускорение), 'also' — и его, и заклинателя (Дыхание дракона). Без неё кнопка у заклинателя
  if (a.bearer !== undefined && a.bearer !== true && a.bearer !== 'also') r.add(path + '.bearer', "true или 'also'");
  // redo — то же умение другой ценой: снова бросок его таблицы, а с pick строку называет игрок
  if (a.redo !== undefined && shape(r, path + '.redo', a.redo, ['act'], ['pick'])) {
    ctx.later(() => { if (!ctx.rules.acts.get(a.redo.act)?.a?.eff) r.add(path + '.redo', `умения с эффектом «${a.redo.act}» нет`); });
    if (a.redo.pick !== undefined && a.redo.pick !== true) r.add(path + '.redo.pick', 'только true');
  }
  // twice — с этим умением таблицу бросают дважды и выбирают (Контролируемый всплеск)
  if (a.twice !== undefined) {
    if (!a.eff?.rows) r.add(path + '.twice', 'только у умения с таблицей (eff.rows)');
    ctx.later(() => { if (!ctx.rules.features.get(a.twice)) r.add(path + '.twice', `умения «${a.twice}» нет`); });
  }
  // instead — вместо одной атаки действия «Атака»; within — внутри ударов, оплаченных другим умением
  if (a.instead !== undefined && !(a.instead === 'attack' && ['action', 'bonus'].includes(a.cost))) r.add(path + '.instead', "только 'attack' при cost 'action' или 'bonus'");
  // asHit — урон, как от попадания: перед dmg встаёт урон оружия из условия with: (стрелы без броска атаки)
  if (a.asHit !== undefined && !(a.asHit === true && a.dmg && /\bwith:/.test(String(a.if)))) r.add(path + '.asHit', 'только true, вместе с dmg и условием with:');
  // auto — в конце отдыха герой получает это сам, без нажатия (Небесная стойкость); restHd — лечит того, кто за отдых потратил кость хитов
  for (const k of ['auto', 'restHd']) if (a[k] !== undefined && !(a[k] === true && (a.heal !== undefined || a.thp !== undefined) && [].concat(a.when ?? []).some((w) => String(w).startsWith('rest-')))) r.add(`${path}.${k}`, 'только true, у хитов и вместе с when: rest-short или rest-long');
  // thpSwap — временные хиты заменяют прежние, даже если тех больше
  if (a.thpSwap !== undefined && !(a.thpSwap === true && a.thp !== undefined)) r.add(path + '.thpSwap', 'только true и вместе с thp');
  // kinds — к какому броску: вид (attack, check, skill, init) или сам навык
  if (a.kinds !== undefined && !(Array.isArray(a.kinds) && a.kinds.length && a.kinds.every((/** @type {string} */ k) => ['attack', 'check', 'skill', 'save', 'init'].includes(k) || k in D.SKILLS))) r.add(path + '.kinds', 'attack, check, skill, save, init или навыки');
  if (a.within !== undefined && shape(r, path + '.within', a.within, ['by'], ['at', 'take'])) {
    if (a.within.at !== undefined && !(isInt(a.within.at) && a.within.at >= 1 && a.within.at <= 20)) r.add(path + '.within.at', 'уровень 1–20');
    if (a.within.take !== undefined) num(r, path + '.within.take', a.within.take, ctx);
    ctx.later(() => { if (!ctx.rules.acts.get(a.within.by)?.a?.grant) r.add(path + '.within.by', `умения с оплаченными ударами (grant) «${a.within.by}» нет`); });
  }
  if (a.cureOne !== undefined && !([true, 'all'].includes(a.cureOne) && a.cure)) r.add(path + '.cureOne', "true или 'all' (истощение целиком) и вместе с cure");
  if (a.sameFoe !== undefined && !(['use', 'save', 'ever'].includes(a.sameFoe) && a.save)) r.add(path + '.sameFoe', "'use', 'save' или 'ever' вместе с save");
  if (a.renews !== undefined && a.renews !== true) r.add(path + '.renews', 'только true, у действия эффекта');
  if (a.ends !== undefined) ctx.later(() => { for (const id of [].concat(a.ends)) if (!ctx.rules.acts.get(id)?.a?.eff && !ctx.rules.spells.get(id)?.eff) r.add(path + '.ends', `умения с эффектом «${id}» нет`); });
  // face — только когда на к20 своей атаки выпало столько или больше (Меч остроты: 20, как бы широк ни был крит)
  if (a.face !== undefined && !(isInt(a.face) && a.face >= 2 && a.face <= 20 && ['crit', 'my-hit'].includes(a.when))) r.add(path + '.face', "что выпало на к20 атаки: 2–20, вместе с when 'crit' или 'my-hit'");
  // typeBy — вид урона уже выбран другой кнопкой вещи (Оружие драконьего гнева: чей выдох в оружии)
  if (a.typeBy !== undefined) ctx.later(() => { if (!ctx.rules.acts.get(a.typeBy)?.a?.eff || !(a.dmg || []).some((/** @type {any} */ d) => Array.isArray(d.t))) r.add(path + '.typeBy', 'кнопка с эффектом, где выбран вид урона, а у самого умения виды списком'); });
  if (a.afterAct !== undefined && a.afterAct !== 'meta' && !(['attack', 'spell', 'cantrip', 'dash', 'ki'].includes(a.afterAct) && a.cost === 'bonus') && !(['attack', 'attack-unarmed'].includes(a.afterAct) && a.cost === 'free' && (a.grant || a.eff)) && !(a.afterAct === 'attack-magic' && ['free', 'bonus'].includes(a.cost)) && !(a.afterAct === 'help' && a.cost === 'free')) r.add(path + '.afterAct', "'attack', 'spell', 'cantrip', 'dash' или 'ki' у бонусного действия, 'attack' или 'attack-unarmed' у бесплатного с grant (ещё один удар в действии «Атака») или с eff, 'attack-magic' у бесплатного или бонусного, 'help' у бесплатного, 'meta' у любого");
  if (a.afterBy !== undefined && shape(r, path + '.afterBy', a.afterBy, ['if', 'n'], ['all'])) {
    if (a.afterAct !== 'attack') r.add(path + '.afterBy', "только вместе с afterAct 'attack'");
    for (const w of [].concat(a.afterBy.if)) cond(r, path + '.afterBy.if', w, ctx);
    if (a.afterBy.all !== undefined && a.afterBy.all !== true) r.add(path + '.afterBy.all', 'только true');
  }
  if (a.afterAny !== undefined && !(isInt(a.afterAny) && a.afterAny >= 1 && a.afterAny <= 20 && a.afterAct === 'cantrip')) r.add(path + '.afterAny', "уровень 1–20 вместе с afterAct 'cantrip'");
  if (a.thpBy !== undefined) { if (typeof a.thpBy !== 'string') r.add(path + '.thpBy', 'умение, которое добавляет временные хиты'); if (a.thp === undefined) r.add(path + '.thpBy', 'только вместе с thp'); }
  if (a.thpOwn !== undefined && !(a.thpOwn === true && a.thp !== undefined)) r.add(path + '.thpOwn', 'только true и вместе с thp');
  if (a.recolor !== undefined) {
    oneOf(r, path + '.recolor', a.recolor, D.DAMAGE, 'вид урона');
    if (a.when !== 'my-hit') r.add(path + '.recolor', "только при when 'my-hit'");
  }
  // then — в ту же цену одна атака умением-атакой (вход в Звёздный облик Лучника и первый выстрел — одно бонусное действие)
  if (a.then !== undefined) {
    if (!(typeof a.then === 'string' && ID.test(a.then))) r.add(path + '.then', 'id умения-атаки');
    else ctx.later(() => { const t = ctx.rules.acts.get(a.then)?.a; if (!t?.atk) r.add(path + '.then', `умения-атаки «${a.then}» нет`); });
  }
  if (ATK_ROW_FIELDS.some((k) => a[k] !== undefined)) {
    if (!a.atk) r.add(path, 'props, rng, follows, moreAtk, magic — только у умения-атаки (atk)');
    for (const p of a.props || []) oneOf(r, path + '.props', p, D.WEAPON_PROPS, 'свойство оружия');
    if (a.props !== undefined && !Array.isArray(a.props)) r.add(path + '.props', 'список свойств');
    if (a.rng !== undefined && !(Array.isArray(a.rng) && a.rng.length === 2 && isInt(a.rng[0]) && isInt(a.rng[1]) && a.rng[0] > 0 && a.rng[0] <= a.rng[1])) r.add(path + '.rng', '[нормальная, максимальная]');
    if (a.follows !== undefined && !(typeof a.follows === 'string' && ID.test(a.follows))) r.add(path + '.follows', 'id умения-атаки');
    if (a.moreAtk !== undefined && !(isInt(a.moreAtk) && a.moreAtk > 0)) r.add(path + '.moreAtk', 'целое больше 0');
    if (a.magic !== undefined && a.magic !== true) r.add(path + '.magic', 'только true');
  }
  // характеристика заклинания, наложенного умением без своего заклинательства (монах: ци, Мудрость)
  if (a.ab !== undefined && !a.spell && !a.store) r.add(path + '.ab', 'ab у действия — только вместе со spell или store');
  for (const x of a.ab === undefined ? [] : [a.ab].flat().flatMap((/** @type {any} */ v) => ctx.expand(r, path + '.ab', v))) oneOf(r, path + '.ab', x, D.ABILITIES, 'характеристика');
  // своя Сл заклинания, наложенного из вещи («Огненный шар (Сл 15)» жезла); атака — hit
  // заклинание из вещи без концентрации и со своей длительностью (DMG: «заклинание длится минуту и не требует концентрации»)
  // help — это действие «Помощь», только дешевле или дальше (Мастер тактики): умения «помогая» открываются и после него
  if (a.help !== undefined && a.help !== true) r.add(path + '.help', 'только true');
  if (a.to !== undefined && !(isInt(a.to) && a.to >= 1 && a.to <= 20 && ['roll-twenty', 'low-roll', 'reroll-fail'].includes(a.hook))) r.add(path + '.to', 'чем станет выпавшее на к20 вместе с roll-twenty или на костях урона вместе с low-roll');
  if (a.hook === 'low-roll' && a.to === undefined) r.add(path + '.to', 'с low-roll — число, ниже которого кость не бывает');
  if (a.drainT !== undefined) oneOf(r, path + '.drainT', a.drainT, D.DAMAGE, 'вид урона');
  if (a.nat !== undefined && !(isInt(a.nat) && a.nat >= 1 && a.nat <= 20)) r.add(path + '.nat', 'что выпало на к20');
  if (a.way !== undefined && !ID.test(a.way)) r.add(path + '.way', 'id варианта (eff.pick), с которым есть эта кнопка');
  if (a.formKind !== undefined && (!a.spell || !['wild', 'poly', 'shapes', 'shape', 'mask'].includes(a.formKind))) r.add(path + '.formKind', 'вид облика вместе со spell');
  if (a.noConc !== undefined && (a.noConc !== true || !a.spell)) r.add(path + '.noConc', 'true, только вместе со spell');
  // перенос без ошибки (Раковина телепортации): своя кость заклинания и её неудача не нужны
  if (a.sure !== undefined && (a.sure !== true || !a.spell)) r.add(path + '.sure', 'true, только вместе со spell');
  // выбор заклинания, который сделала вещь: какое существо (жаровня огненных элементалей) или какой вариант (лютня: только от огня)
  if (a.set !== undefined && shape(r, path + '.set', a.set, [], ['creature', 'way'])) {
    if (!a.spell) r.add(path + '.set', 'только вместе со spell');
    if (a.set.creature !== undefined) ctx.needCreature(r, path + '.set', a.set.creature);
    if (a.set.way !== undefined && !ID.test(a.set.way)) r.add(path + '.set.way', 'id варианта заклинания');
  }
  if (a.spellDur !== undefined && (!a.spell || typeof a.spellDur !== 'string' || !a.spellDur)) r.add(path + '.spellDur', 'длительность строкой, только вместе со spell');
  if (a.dc !== undefined && (!(a.spell || a.store) || !(isInt(a.dc) && a.dc >= 1))) r.add(path + '.dc', 'Сл числом — только вместе со spell или store');
  if (!ID.test(a.id)) r.add(path + '.id', `id «${a.id}» не по форме`);
  time(r, path + '.cost', a.cost);
  if (a.cost === 'reaction' && a.when === undefined) r.add(path, 'у реакции должно быть when: на что она');
  if (a.when !== undefined) trigger(r, path + '.when', a.when);
  if (a.till !== undefined && !(isInt(a.till) && a.till >= 1 && a.till < 20 && a.till >= (a.at ?? 1))) r.add(path + '.till', 'последний уровень умения: 1–19, не раньше at');
  if (a.at !== undefined && !(isInt(a.at) && a.at >= 1 && a.at <= 20)) r.add(path + '.at', 'уровень 1–20');
  if (a.as !== undefined && (!ID.test(String(a.as)) || a.as === a.id)) r.add(path + '.as', 'id умения, которое делает то же самое за другую цену хода');
  if (a.pay !== undefined) costs(r, path + '.pay', a.pay, ctx);
  if (a.payAlt !== undefined) costs(r, path + '.payAlt', a.payAlt, ctx);
  if (a.use !== undefined) uses(r, path + '.use', a.use, ctx);
  if (a.use?.hit !== undefined && a.roll === undefined) r.add(path + '.use.hit', 'нужен бросок roll');
  // ifOk — кость к броску тратится, только если бросок после неё удался
  // или преимущество, взятое до броска (eff «до следующего броска»): не вышло — использование возвращается
  const ahead = a.use && a.eff?.dur === 'inst' && !a.hook;
  if (a.ifOk !== undefined && !(a.ifOk === true && ((a.hook === 'add-to-roll' && a.pay) || (a.hook === 'reroll-fail' && a.use) || ahead))) r.add(path + '.ifOk', "только true, при hook 'add-to-roll' с pay, 'reroll-fail' с use или у эффекта «до следующего броска» с use");
  // trial — спасбросок делает сам герой: провал — умение делает всё, что в нём записано, успех — ничего (или кончается эффект, давший кнопку: end)
  if (a.trial !== undefined && shape(r, path + '.trial', a.trial, ['ab', 'dc'], ['end'])) {
    if (!D.ABILITIES.includes(a.trial.ab)) r.add(path + '.trial.ab', 'характеристика спасброска');
    num(r, path + '.trial.dc', a.trial.dc, ctx);
    if (a.trial.end !== undefined && a.trial.end !== true) r.add(path + '.trial.end', 'только true: успех заканчивает эффект, который дал эту кнопку');
    if (a.save) r.add(path + '.trial', 'спасбросок либо свой (trial), либо чужой (save)');
  }
  // needs — срабатывает только вместе с этим умением к тому же попаданию; joins — тем же бонусным действием, что и эти
  // ride — кость заявлена до броска: ложится к урону этой атаки, если она попала; не попала — пропала
  if (a.ride !== undefined && !(a.ride === true && a.dmg && a.eff)) r.add(path + '.ride', 'только true, вместе с dmg и eff');
  if (a.needs !== undefined) {
    if (a.when !== 'my-hit') r.add(path + '.needs', "только при when 'my-hit'");
    ctx.later(() => { if (!ctx.rules.acts.get(a.needs)) r.add(path + '.needs', `умения «${a.needs}» нет`); });
  }
  if (a.joinsAt !== undefined && !(a.joins && Number.isInteger(a.joinsAt))) r.add(path + '.joinsAt', 'уровень класса, только вместе с joins');
  if (a.joins !== undefined) {
    if (!Array.isArray(a.joins) || !a.joins.length || !['action', 'bonus'].includes(a.cost)) r.add(path + '.joins', "список умений, только при cost 'action' или 'bonus'");
    else ctx.later(() => { for (const id of a.joins) if (!ctx.rules.acts.get(id)) r.add(path + '.joins', `умения «${id}» нет`); });
  }
  if (a.if !== undefined) cond(r, path + '.if', a.if, ctx);
  if (a.combo !== undefined && typeof a.combo !== 'boolean') r.add(path + '.combo', 'да/нет');
  if (a.recharge !== undefined && !(isInt(a.recharge) && a.recharge >= 2 && a.recharge <= 6)) r.add(path + '.recharge', 'перезарядка: 2–6');
  // rollAdv — свой бросок с преимуществом; usedOf — used в формуле броска: сколько раз уже нажато это умение; worn — заклинание кончится, когда вещь сняли ('spent' — и вещь потеряет магию)
  if (a.rollAdv !== undefined && !(a.rollAdv === true && /^1d20\b/.test(String(a.roll)))) r.add(path + '.rollAdv', 'только true и только у броска к20');
  if (a.usedOf !== undefined && !(typeof a.usedOf === 'string' && /\bused\b/.test(String(a.roll)))) r.add(path + '.usedOf', 'id умения с use; в roll есть used');
  if (a.worn !== undefined && !([true, 'spent'].includes(a.worn) && a.spell)) r.add(path + '.worn', "true или 'spent', только у заклинания вещи");
  // таблица по броску (Палочка чудес к100, Додекаэдр к12): строки [от, до, что], подряд от 1 до наибольшего на кости
  if (a.table !== undefined) {
    // кость запаса (Истории с того света: своя кость вдохновения) — таблица на наибольшую из них, к12
    const top = a.roll === '1d(die)' && a.pay ? ['', '12'] : /^1d(\d+)$/.exec(String(a.roll ?? ''));
    if (!top) r.add(path + '.table', 'таблица — только вместе с roll одной костью (1d100, 1d12…)');
    else if (!Array.isArray(a.table) || !a.table.length) r.add(path + '.table', 'ждал строки [от, до, что]');
    else {
      let next = 1;
      for (const [i, row] of a.table.entries()) {
        // четвёртое — кнопка действия, которое открывает эта строка (Палочка чудес: выпал «Огненный шар»)
        if (!Array.isArray(row) || row.length < 3 || row.length > 4 || !isInt(row[0]) || !isInt(row[1]) || typeof row[2] !== 'string' || !row[2] || (row.length === 4 && typeof row[3] !== 'string')) { r.add(`${path}.table[${i}]`, 'строка [от, до, что] или [от, до, что, действие]'); return; }
        if (row[3]) ctx.later(() => { if (!ctx.rules.acts.get(row[3])) r.add(`${path}.table[${i}]`, `действия «${row[3]}» нет`); });
        if (row[0] !== next || row[1] < row[0]) r.add(`${path}.table[${i}]`, `ждал строку от ${next}`);
        next = row[1] + 1;
      }
      if (next !== Number(top[1]) + 1) r.add(path + '.table', `таблица должна кончаться на ${top[1]}`);
    }
  }
  if (a.eff?.rows && !(a.table || []).every((/** @type {any} */ x) => (a.eff.acts || []).some((/** @type {any} */ y) => y.id === x[3]))) r.add(path + '.eff.rows', 'у каждой строки table — действие из eff.acts');
  if (a.multi !== undefined) {
    for (const m of a.multi) if (shape(r, path + '.multi', m, ['a', 'n'], [])) num(r, path + '.multi.n', m.n, ctx);
  }
  if (a.critAt !== undefined && !(isInt(a.critAt) && a.critAt > 1 && a.critAt < 20 && a.atk)) r.add(path + '.critAt', 'крит с этого числа на к20: у атаки');
  // заряд на ближайшее попадание (кары, тред «Кары»): само, после попадания или промаха
  for (const k of ['next', 'after', 'swap', 'crit']) if (a[k] !== undefined && a[k] !== true) r.add(`${path}.${k}`, 'только true');
  if (a.next && (!['auto', 'free'].includes(a.cost) || !['my-hit', 'miss'].includes(a.when))) r.add(path + '.next', "заряд next — cost 'auto' (сам) или 'free' (решает игрок) и when 'my-hit' или 'miss'");
  if (a.next && a.after) r.add(path, 'next и after вместе нельзя');
  // свиток заклинания: круг 0–9, платит штукой вещи
  if (a.store !== undefined) {
    const st = a.store;
    const lv = (/** @type {any} */ v) => v === undefined || (isInt(v) && v >= 0 && v <= 9);
    if (!st || typeof st !== 'object' || !lv(st.max) || !lv(st.min) || !lv(st.lvl)) r.add(path + '.store', 'заклинание в вещи: {max?, min?, lvl?} — круги 0–9');
    for (const k of ['check', 'keep', 'time', 'again', 'bySlot', 'long', 'act']) if (st?.[k] !== undefined && st[k] !== true) r.add(`${path}.store.${k}`, 'только true');
    if (st?.cls !== undefined && !(Array.isArray(st.cls) && st.cls.length && st.cls.every((/** @type {any} */ x) => typeof x === 'string'))) r.add(path + '.store.cls', 'классы, из чьих списков заклинание');
    if (st?.bySlot && !(a.pay || []).some((/** @type {any} */ p) => p.slot !== undefined)) r.add(path + '.store.bySlot', 'накладывают ячейкой: нужен pay со slot');
    for (const k of Object.keys(st || {})) if (!['max', 'min', 'lvl', 'check', 'keep', 'time', 'cls', 'again', 'bySlot', 'long', 'act'].includes(k)) r.add(path + '.store', `лишнее поле ${k}`);
  }
  if (a.scroll !== undefined) {
    if (!(isInt(a.scroll) && a.scroll >= 0 && a.scroll <= 9)) r.add(path + '.scroll', 'круг свитка 0–9');
    if (!(a.pay || []).some((/** @type {any} */ p) => p.item !== undefined)) r.add(path + '.scroll', 'свиток платит штукой вещи: pay [{item: 1}]');
  }
  if (a.swap && !a.next) r.add(path + '.swap', 'swap — только у заряда next');
  // upTo — прибавку к броску называет игрок, от 1 до n (roll: 'n'); ask — вопрос словами
  // of — из каких чисел выбирать, когда годятся не все подряд (размер чужой кости хитов: 6, 8, 10, 12)
  if (a.upTo !== undefined && shape(r, path + '.upTo', a.upTo, ['n', 'ask'], ['of'])) {
    if (a.upTo.of !== undefined && !(Array.isArray(a.upTo.of) && a.upTo.of.length > 1 && a.upTo.of.every((/** @type {any} */ x) => isInt(x) && x > 0) && Math.max(...a.upTo.of) === a.upTo.n)) r.add(path + '.upTo.of', 'числа списком, наибольшее равно n');
    num(r, path + '.upTo.n', a.upTo.n, ctx);
    if (a.upTo.n === 0 || typeof a.upTo.ask !== 'string' || (a.roll !== 'n' && !/\bn\b/.test(String(a.thp ?? a.heal ?? a.dmg?.[0]?.d ?? a.hurts?.d ?? '')))) r.add(path + '.upTo', "n — сколько можно назвать, ask — вопрос, и roll: 'n' или thp, heal, dmg, hurts от n");
  }
  tags(r, path, a.tags);
  doPart(r, path, a, ctx);
}

/** @param {Report} r @param {string} path @param {any} list @param {Ctx} ctx */
function actList(r, path, list, ctx) {
  if (!Array.isArray(list)) return r.add(path, 'ждал список');
  list.forEach((a, i) => act(r, `${path}[${i}]`, a, ctx));
}

/** @param {Report} r @param {string} path @param {any} g @param {Ctx} ctx */
function grant(r, path, g, ctx) {
  if (!shape(r, path, g, ['id', 'how'], ['at', 'cls', 'ab', 'slot', 'use', 'payAlt', 'swap', 'if', 'alter', 'pact', 'ritual', 'slots', 'self', 'time', 'range', 'cr', 'ends', 'way', 'say', 'have'])) return;
  // way — дар даёт только этот вариант заклинания (дуэргар только увеличивается)
  if (g.way !== undefined) ctx.later(() => { if (!ctx.rules.spells.get(g.id)?.eff?.pick?.some((/** @type {any} */ x) => x.id === g.way)) r.add(path + '.way', `варианта «${g.way}» у заклинания нет`); });
  if (g.say !== undefined && (typeof g.say !== 'string' || !/[а-яё]/i.test(g.say) || g.say.endsWith('.'))) r.add(path + '.say', 'слова по-русски, без точки в конце');
  // облик без ячейки — только в существо не опаснее (Перевёртыш); заклинание обрывает действующее умение (Чтение мыслей)
  if (g.cr !== undefined && !(typeof g.cr === 'number' && g.cr >= 0)) r.add(path + '.cr', 'показатель опасности числом');
  if (g.ends !== undefined) ctx.later(() => { if (!ctx.rules.acts.get(g.ends)?.a?.eff) r.add(path + '.ends', `умения с эффектом «${g.ends}» нет`); });
  ctx.needSpell(r, path + '.id', g.id);
  // у этого героя заклинание накладывается за другое время и дальше (Круг смертности)
  if (g.time !== undefined) oneOf(r, path + '.time', g.time, D.TIMES, 'время');
  if (g.range !== undefined && !(isInt(g.range) && g.range > 0)) r.add(path + '.range', 'футы числом');
  // book — записано в книгу заклинаний класса (волшебник): накладывается, только когда подготовлено (или ритуалом)
  oneOf(r, path + '.how', g.how, ['known', 'prepared', 'innate', 'list', 'book'], 'как получено');
  if (g.at !== undefined && !(isInt(g.at) && g.at >= 1 && g.at <= 20)) r.add(path + '.at', 'уровень 1–20');
  // 'own' — класс, которым герой сейчас колдует сильнее всего: заклинание черты подготовлено у него и не в лимите
  if (g.cls === 'own') { if (g.how !== 'prepared' || (g.if !== undefined && !/^own:[a-z0-9|-]+$/.test(g.if))) r.add(path + '.cls', "'own' — только у how 'prepared', а условие только own:…"); }
  else if (g.cls !== undefined) oneOf(r, path + '.cls', g.cls, D.CLASS_IDS, 'класс');
  // have — заклинание есть, только когда у героя есть ячейки его круга (адепты школ)
  if (g.have !== undefined && !(g.have === 'slot' && g.cls === 'own')) r.add(path + '.have', "только 'slot' и вместе с cls 'own'");
  if (g.ab !== undefined) for (const a of ctx.expand(r, path + '.ab', g.ab)) oneOf(r, path + '.ab', a, D.ABILITY_NAMES, 'характеристика');
  if (g.how === 'innate' && g.ab === undefined && g.cls === undefined) r.add(path, 'врождённому заклинанию нужна характеристика ab');
  if (g.slot !== undefined && !(isInt(g.slot) && g.slot >= 1 && g.slot <= 9)) r.add(path + '.slot', 'круг 1–9');
  if (g.use !== undefined) uses(r, path + '.use', g.use, ctx);
  if (g.payAlt !== undefined) costs(r, path + '.payAlt', g.payAlt, ctx);
  // pact — «один раз ячейкой колдуна» (воззвания): use считает разы, а накладывается ячейкой договора на её круге
  // ritual — это заклинание можно ещё и ритуалом, даже если класс ритуалов не накладывает (Договор цепи: Поиск фамильяра)
  // 'only' — только ритуалом, ни ячейкой, ни без неё (тотемный воин)
  if (g.ritual !== undefined && g.ritual !== true && g.ritual !== 'only') r.add(path + '.ritual', "true или 'only'");
  if (g.pact !== undefined && (g.pact !== true || g.use === undefined)) r.add(path + '.pact', 'только true и вместе с use');
  // slots — по книге можно и ячейками героя («Затронутый феями»): кроме бесплатного раза use
  if (g.slots !== undefined && (g.slots !== true || g.use === undefined)) r.add(path + '.slots', 'только true и вместе с use');
  if (g.if !== undefined) cond(r, path + '.if', g.if, ctx);
  if (g.alter !== undefined) alters(r, path + '.alter', g.alter, ctx);
  if (g.swap !== undefined && g.how !== 'known' && g.how !== 'prepared') r.add(path + '.swap', 'заменять можно только известное или подготовленное заклинание');
  if (g.swap !== undefined && shape(r, path + '.swap', g.swap, [], ['schools', 'lists', 'with'])) {
    // with — это не отдельная замена, а та же, что у выбора класса («Божественная душа»): за уровень что-то одно
    if (g.swap.with !== undefined) ctx.later(() => { if (!ctx.rules.choices.has(g.swap.with)) r.add(path + '.swap.with', `выбора «${g.swap.with}» нет`); });
    for (const s of g.swap.schools || []) oneOf(r, path + '.swap.schools', s, D.SCHOOLS, 'школа');
    for (const s of g.swap.lists || []) oneOf(r, path + '.swap.lists', s, D.CLASS_IDS, 'список класса');
  }
}

/** @param {Report} r @param {string} path @param {any} c @param {Ctx} ctx */
function choice(r, path, c, ctx) {
  // multi — сколько выбирают, если класс взят вторым (PHB гл. 6, таблица владений мультикласса): число, можно 0
  if (c?.multi !== undefined && !(isInt(c.multi) && c.multi >= 0 && isInt(c.count) && c.multi < c.count)) r.add(path + '.multi', 'целое от 0, меньше count');
  if (!shape(r, path, c, ['id', 'from'], ['n', 'multi', 'count', 'total', 'each', 'swap', 'swapWith', 'swapFrom', 'opt', 'ab', 'abOr', 'use', 'how', 'slots', 'ritual', 'late', 'time', 'have', 'up', 'payAlt', 'alter'])) return;
  // time — выбранное заклинание накладывается за другое время («Туз в рукаве»: бонусным действием)
  if (c.time !== undefined) { oneOf(r, path + '.time', c.time, D.TIMES, 'время'); if (c.from?.spells === undefined) r.add(path, 'time — только у выбора заклинаний'); }
  if (c.late !== undefined && c.late !== true) r.add(path + '.late', 'только true');
  // have — выбор есть, только если это у героя уже было («уже владеете — выберите другое»)
  if (c.have !== undefined && !/^(skill|save|tool|lang|spell)\.[a-z-]+$/.test(c.have)) r.add(path + '.have', "ждал 'skill.…', 'save.…', 'tool.…', 'lang.…' или 'spell.…'");
  if (c.n !== undefined && typeof c.n !== 'string') r.add(path + '.n', 'имя строкой');
  if (!ID.test(c.id)) r.add(path + '.id', `id «${c.id}» не по форме`);
  if (c.count !== undefined) {
    if (isObj(c.count)) {
      for (const [lv, n] of Object.entries(c.count)) {
        if (!(isInt(Number(lv)) && Number(lv) >= 1 && Number(lv) <= 20) || !(isInt(n) && n > 0)) r.add(path + '.count', `«${lv}: ${n}» — уровень 1–20 и число больше 0`);
      }
    } else if (!(isInt(c.count) && c.count > 0)) r.add(path + '.count', 'число больше 0 или {уровень: число}');
  }
  if (c.total !== undefined) formula(r, path + '.total', c.total, ctx);
  if ([c.count, c.total, c.each].filter((x) => x !== undefined).length > 1) r.add(path, 'count, total и each вместе нельзя');
  if (c.each !== undefined && c.each !== true) r.add(path + '.each', 'только true');
  if (c.swap !== undefined) for (const w of Array.isArray(c.swap) ? c.swap : [c.swap]) oneOf(r, path + '.swap', w, SWAPS, 'когда можно заменить');
  // swapWith — замена общая с другим выбором (за уровень меняют одно на двоих); swapFrom — на что меняют, если не из того же списка
  if (c.swapWith !== undefined) { if (c.swap === undefined) r.add(path + '.swapWith', 'только вместе со swap'); ctx.later(() => { if (!ctx.rules.choices.has(c.swapWith)) r.add(path + '.swapWith', `выбора «${c.swapWith}» нет`); }); }
  if (c.swapFrom !== undefined && !(c.swap !== undefined && isObj(c.swapFrom.spells) && c.from?.spells)) r.add(path + '.swapFrom', '{spells: …}, только вместе со swap у выбора заклинаний');
  if (c.opt !== undefined) oneOf(r, path + '.opt', c.opt, D.OPTIONAL, 'необязательное правило');
  // ab — базовая характеристика выбранных заклинаний (черты, раса); use — выбранное заклинание накладывается без ячейки столько раз
  // abOr есть — выбора из ab у этого стола может и не быть
  if (c.ab !== undefined && !(c.abOr !== undefined && !ctx.rules.choices.has(String(c.ab).slice(1).split('.')[0]))) for (const a of ctx.expand(r, path + '.ab', c.ab)) oneOf(r, path + '.ab', a, D.ABILITY_NAMES, 'характеристика');
  // abOr — характеристика, если выбора, на который смотрит ab, у героя нет (Ценитель магии при «Посвящённом в магию» 2014 года)
  if (c.abOr !== undefined) { oneOf(r, path + '.abOr', c.abOr, D.ABILITY_NAMES, 'характеристика'); if (!String(c.ab).startsWith('$')) r.add(path + '.abOr', 'только вместе с ab-подстановкой'); }
  // ab у выбора из группы — характеристика заклинаний варианта, когда его класса у героя нет («Адепт таинств»)
  if ((c.ab !== undefined && c.from?.grp === undefined || c.use !== undefined) && c.from?.spells === undefined) r.add(path, 'ab и use — только у выбора заклинаний');
  if (c.use !== undefined) uses(r, path + '.use', c.use, ctx);
  // payAlt — выбранное заклинание накладывается и другой ценой, как у Grant.payAlt
  if (c.payAlt !== undefined) { costs(r, path + '.payAlt', c.payAlt, ctx); if (c.from?.spells === undefined) r.add(path, 'payAlt — только у выбора заклинаний'); }
  // alter — как меняется выбранное заклинание, наложенное этим умением (Дар Сиберис: без компонентов)
  if (c.alter !== undefined) { alters(r, path + '.alter', c.alter, ctx); if (c.from?.spells === undefined) r.add(path, 'alter — только у выбора заклинаний'); }
  // ritual 'only' — выбранные заклинания накладываются только ритуалом (черта «Ритуальный заклинатель»)
  // true — подготовленное выбором накладывается и ритуалом (та же черта 2024 года)
  if (c.ritual !== undefined && !((c.ritual === 'only' || (c.ritual === true && c.how === 'prepared')) && c.from?.spells?.ritual)) r.add(path + '.ritual', "'only' или true (вместе с how 'prepared') и только у выбора ритуалов");
  // how — что станет с выбранными заклинаниями: book — в книгу заклинаний класса (волшебник); prepared — всегда подготовлены
  // и не в лимите (с use — ещё и накладываются без ячейки: «Фирменные заклинания»); innate — накладываются без ячейки
  // на своём круге сколько угодно («Мастерство заклинаний»)
  if (c.how !== undefined) {
    oneOf(r, path + '.how', c.how, ['book', 'prepared', 'innate'], 'что станет с выбранными заклинаниями');
    if (c.from?.spells === undefined) r.add(path, 'how — только у выбора заклинаний');
    if (c.how === 'book' && c.use !== undefined) r.add(path, 'в книгу записывают без use');
  }
  const f = c.from;
  if (!shape(r, path + '.from', f, [], ['opts', 'grp', 'only', 'onlyNot', 'skills', 'langs', 'tools', 'spells', 'asi', 'feats', 'dmg', 'creatures', 'set'])) return;
  const kinds = ['opts', 'grp', 'skills', 'langs', 'tools', 'spells', 'asi', 'feats', 'dmg', 'creatures'].filter((k) => f[k] !== undefined);
  if (kinds.length !== 1) r.add(path + '.from', 'откуда выбирать: ровно одно поле');
  const p = path + '.from';
  // set — у единственной названной черты её выбор уже сделан: {id выбора: id варианта}
  if (f.set !== undefined) {
    if (f.feats?.length !== 1 || !isObj(f.set)) r.add(p + '.set', 'только у выбора из одной черты: {id выбора: id варианта}');
    else ctx.later(() => {
      for (const [id, o] of Object.entries(f.set)) {
        const c1 = (ctx.rules.feats.get(f.feats[0])?.choose || []).find((/** @type {any} */ x) => x.id === id);
        if (!c1?.from.opts?.some((/** @type {any} */ x) => x.id === o)) r.add(p + '.set', `у черты «${f.feats[0]}» нет выбора «${id}» с вариантом «${o}»`);
      }
    });
  }
  if (f.opts !== undefined) {
    if (!Array.isArray(f.opts) || f.opts.length < 2) r.add(p + '.opts', 'вариантов должно быть хотя бы два');
    else {
      const ids = new Set();
      f.opts.forEach((/** @type {any} */ o, /** @type {number} */ i) => {
        if (ids.has(o.id)) r.add(`${p}.opts[${i}]`, `вариант «${o.id}» повторяется`);
        ids.add(o.id);
        feature(r, `${p}.opts[${i}]`, o, ctx, { option: true });
      });
    }
  }
  if (f.grp !== undefined) ctx.later(() => {
    const g = ctx.rules.groups.get(f.grp);
    if (!g?.length) r.add(p + '.grp', `группы вариантов «${f.grp}» нет в rules.options`);
    if (f.onlyNot !== undefined && !(f.only && f.onlyNot in D.CLASS_IDS)) r.add(p + '.onlyNot', 'класс, которому список only не мешает');
    for (const o of f.only || []) if (!g?.includes(o)) r.add(p + '.only', `варианта «${o}» нет в группе «${f.grp}»`);
  });
  if (f.skills !== undefined && f.skills !== 'any') for (const s of f.skills) oneOf(r, p + '.skills', s, D.SKILLS, 'навык');
  if (f.langs !== undefined && f.langs !== 'any') for (const s of f.langs) oneOf(r, p + '.langs', s, D.LANGS, 'язык');
  if (f.tools !== undefined && !['any', 'artisan', 'gaming', 'music'].includes(f.tools)) for (const t of f.tools) ctx.needItem(r, p + '.tools', t, 'tool');
  if (f.spells !== undefined && shape(r, p + '.spells', f.spells, [], ['lists', 'own', 'ids', 'also', 'lvl', 'school', 'ritual', 'atk', 'book', 'time'])) {
    // own — только те из этих списков, которыми герой колдует сам («из списка вашего класса»)
    if (f.spells.own !== undefined && !(f.spells.own === true && f.spells.lists)) r.add(p + '.spells.own', 'только true, вместе с lists');
    // book — только из книги заклинаний класса (что записано выбором how: 'book', подарком how: 'book' и state.book)
    if (f.spells.book !== undefined && f.spells.book !== true) r.add(p + '.spells.book', 'только true');
    // lists — списки классов; ids — названные заклинания (черта даёт выбор из четырёх); ritual — только ритуалы
    if (f.spells.lists === undefined && f.spells.ids === undefined) r.add(p + '.spells', 'откуда заклинания: lists или ids');
    for (const l of f.spells.lists || []) oneOf(r, p + '.spells.lists', l, D.CLASS_IDS, 'список класса');
    for (const id of f.spells.ids || []) ctx.needSpell(r, p + '.spells.ids', id);
    // also — и эти заклинания сверх списков и кругов
    for (const id of f.spells.also || []) ctx.needSpell(r, p + '.spells.also', id);
    if (f.spells.ritual !== undefined && f.spells.ritual !== true) r.add(p + '.spells.ritual', 'только true');
    if (f.spells.time !== undefined) oneOf(r, p + '.spells.time', f.spells.time, D.TIMES, 'время накладывания');
    if (f.spells.atk !== undefined && f.spells.atk !== true) r.add(p + '.spells.atk', 'только true');
    const lv = f.spells.lvl;
    if (lv !== undefined && lv !== 'slot' && lv !== 'slot+0' && !(Array.isArray(lv) && lv.every((x) => isInt(x) && x >= 0 && x <= 9))) r.add(p + '.spells.lvl', "круги списком [0], 'slot' или 'slot+0'");
    for (const s of f.spells.school || []) oneOf(r, p + '.spells.school', s, D.SCHOOLS, 'школа');
  }
  if (f.asi !== undefined && f.asi !== true) r.add(p + '.asi', 'только true');
  if (f.feats !== undefined) {
    // черта на выбор: 'any' — любая, требованиям которой герой отвечает; или список id
    if (f.feats !== 'any' && !(Array.isArray(f.feats) && f.feats.length)) r.add(p + '.feats', "'any' или список черт");
    else if (Array.isArray(f.feats)) ctx.later(() => {
      for (const id of f.feats) if (!ctx.rules.feats.has(id)) r.add(p + '.feats', `черты «${id}» нет`);
    });
    if ((c.count ?? 1) !== 1 || c.total !== undefined || c.each !== undefined) r.add(path, 'черту выбирают по одной: count 1');
  }
  if (f.dmg !== undefined) for (const l of ctx.expandAny(r, p + '.dmg', f.dmg)) for (const d of Array.isArray(l) ? l : [l]) oneOf(r, p + '.dmg', d, D.DAMAGE, 'вид урона');
  if (f.creatures !== undefined && shape(r, p + '.creatures', f.creatures, ['type'], ['cr', 'alt'])) {
    oneOf(r, p + '.creatures.type', f.creatures.type, D.CREATURE_TYPES, 'вид существа');
    if (f.creatures.cr !== undefined) num(r, p + '.creatures.cr', f.creatures.cr, ctx);
  }
}

/**
 * Требование черты или мультикласса. or — хотя бы одно из вариантов (каждый вариант — такое же требование).
 * @param {Report} r @param {string} path @param {any} p @param {Ctx} [ctx]
 */
function prereq(r, path, p, ctx) {
  if (!shape(r, path, p, [], ['score', 'any', 'cast', 'race', 'sub', 'size', 'prof', 'lvl', 'has', 'bg', 'cls', 'spell', 'or', 'not'])) return;
  if (p.not !== undefined) prereq(r, path + '.not', p.not, ctx);
  /** @param {any} s @param {string} at */
  const scores = (s, at) => {
    if (!isObj(s)) return r.add(at, 'ждал {характеристика: значение}');
    for (const [k, v] of Object.entries(s)) {
      oneOf(r, at, k, D.ABILITY_NAMES, 'характеристика');
      if (!(isInt(v) && v >= 1 && v <= 30)) r.add(at, 'значение 1–30');
    }
  };
  if (p.score !== undefined) scores(p.score, path + '.score');
  for (const s of p.any || []) scores(s, path + '.any');
  // true — умеет накладывать хоть одно заклинание; 'class' — у него есть «Использование заклинаний» или «Магия договора» класса
  if (p.cast !== undefined && p.cast !== true && p.cast !== 'class') r.add(path + '.cast', "true или 'class'");
  if (p.lvl !== undefined && !(isInt(p.lvl) && p.lvl >= 1 && p.lvl <= 20)) r.add(path + '.lvl', 'уровень персонажа 1–20');
  for (const s of p.size || []) oneOf(r, path + '.size', s, D.SIZES, 'размер');
  for (const c of p.cls || []) oneOf(r, path + '.cls', c, D.CLASS_IDS, 'класс');
  for (const k of ['race', 'sub', 'has', 'bg', 'spell']) {
    if (p[k] !== undefined && !(Array.isArray(p[k]) && p[k].length && p[k].every((/** @type {any} */ x) => typeof x === 'string' && ID.test(x)))) r.add(`${path}.${k}`, 'ждал список id');
  }
  if (ctx) ctx.later(() => {
    for (const id of p.race || []) if (!ctx.rules.races.has(id)) r.add(path + '.race', `расы «${id}» нет`);
    for (const id of p.bg || []) if (!ctx.rules.backgrounds.has(id)) r.add(path + '.bg', `предыстории «${id}» нет`);
    for (const id of p.has || []) if (!ctx.rules.feats.has(id) && !ctx.rules.features.has(id)) r.add(path + '.has', `умения или черты «${id}» нет`);
    // spell — герой знает это заклинание (воззвания колдуна: «Мистический заряд», «Сглаз»)
    for (const id of p.spell || []) if (!ctx.rules.spells.has(id)) r.add(path + '.spell', `заклинания «${id}» нет`);
    for (const id of p.sub || []) {
      if (![...ctx.rules.races.values()].some((x) => (x.subs || []).some((/** @type {any} */ s) => s.id === id))) r.add(path + '.sub', `разновидности расы «${id}» нет`);
    }
  });
  if (p.or !== undefined) {
    if (!Array.isArray(p.or) || p.or.length < 2) r.add(path + '.or', 'хотя бы два варианта');
    else p.or.forEach((/** @type {any} */ x, /** @type {number} */ i) => prereq(r, `${path}.or[${i}]`, x, ctx));
  }
}

const BASE = ['id', 'n', 'en', 'book', 'page', 'srd', 'opt', 'tags', 'fx', 'note', 'archive', 'year', 'off', 'text'];

/** Год издания правил. Какие бывают, знает сборщик набора (rules/table.js). */
export const YEAR = /^\d{4}$/;
/**
 * Свои слова записи: s — одна строка на карточке, f — описание целиком, g — два слова на плитку. У заклинания ещё up — кругом выше,
 * hit, fail, ok — что сказать после броска (texts/ru/spells/after.js). У записей 2014 года они лежат в texts/ru по id.
 * @param {Report} r @param {string} path @param {any} t
 */
function words(r, path, t) {
  if (t === undefined || typeof t === 'function') return; // правка прежних слов: (t) => t, её итог читает экран (ui/texts.js)
  if (shape(r, path + '.text', t, ['s'], ['f', 'about', 'g', 'up', 'hit', 'fail', 'ok'])) for (const [k, v] of Object.entries(t)) if (typeof v !== 'string' || !v.trim()) r.add(`${path}.text.${k}`, 'слова строкой');
}

/**
 * Общие поля.
 * @param {Report} r @param {string} path @param {any} o @param {{book?: boolean}} [want]
 */
function base(r, path, o, want = {}) {
  if (typeof o.id !== 'string' || !ID.test(o.id)) r.add(path, `id «${o.id}» не по форме (латиница через дефис)`);
  if (typeof o.n !== 'string' || !o.n.trim()) r.add(path, 'нет имени n');
  if (o.en !== undefined && (typeof o.en !== 'string' || !o.en)) r.add(path + '.en', 'имя по-английски строкой');
  if (want.book && o.book === undefined) r.add(path, 'нет книги book');
  if (o.book !== undefined) oneOf(r, path + '.book', o.book, D.BOOKS, 'книга');
  if (o.page !== undefined && !(isInt(o.page) && o.page > 0)) r.add(path + '.page', 'страница числом');
  if (o.srd !== undefined && typeof o.srd !== 'boolean') r.add(path + '.srd', 'да/нет');
  if (o.archive !== undefined && (typeof o.archive !== 'string' || !o.archive.trim())) r.add(path + '.archive', 'причина, почему в архиве, словами');
  if (o.opt !== undefined) oneOf(r, path + '.opt', o.opt, D.OPTIONAL, 'необязательное правило');
  if (o.year !== undefined && !YEAR.test(o.year)) r.add(path + '.year', 'год издания четырьмя цифрами');
  if (o.off !== undefined) oneOf(r, path + '.off', o.off, { new: 1, all: 1 }, 'решение стола');
  words(r, path, o.text);
  tags(r, path, o.tags);
  if (o.fx !== undefined && !ID.test(o.fx)) r.add(path + '.fx', 'id эффекта');
}

const FEATURE_FIELDS = [...BASE, 'lvl', 'grp', 'wide', 'pre', 'mods', 'res', 'acts', 'spells', 'choose', 'modes', 'asi', 'steps', 'say', 'implies', 'hook', 'again', 'table', 'where', 'sole', 'rest', 'copies', 'lifts', 'cat', 'solo', 'brings'];

/**
 * Умение, черта, вариант, состояние.
 * @param {Report} r @param {string} path @param {any} f @param {Ctx} ctx @param {{option?:boolean, book?:boolean}} [want]
 */
function feature(r, path, f, ctx, want = {}) {
  if (!shape(r, path, f, ['id', 'n'], want.option ? [...FEATURE_FIELDS, 'data'] : FEATURE_FIELDS)) return;
  base(r, path, f, { book: want.book });
  if (f.lvl !== undefined && !(isInt(f.lvl) && f.lvl >= 1 && f.lvl <= 20)) r.add(path + '.lvl', 'уровень 1–20');
  if (f.grp !== undefined && !ID.test(f.grp)) r.add(path + '.grp', 'группа латиницей');
  // wide — вариант годится всем, кому положена группа, хотя список only о нём не знает (боевой стиль из книги новее класса)
  if (f.wide !== undefined && !(f.wide === true && f.grp)) r.add(path + '.wide', 'только true, у варианта группы');
  // sole — умение с этим именем второй раз не получают от другого класса (PHB гл. 6: «Защита без доспехов»)
  if (f.sole !== undefined && !ID.test(f.sole)) r.add(path + '.sole', 'общее имя умения латиницей');
  if (f.pre !== undefined) prereq(r, path + '.pre', f.pre, ctx);
  if (f.mods !== undefined) mods(r, path + '.mods', f.mods, ctx);
  if (f.res !== undefined) {
    f.res.forEach((/** @type {any} */ x, /** @type {number} */ i) => {
      const p = `${path}.res[${i}]`;
      if (!shape(r, p, x, ['id', 'n', 'max', 'on'], ['die', 'share', 'roll', 'gain'])) return;
      if (x.gain !== undefined && x.gain !== true) r.add(p + '.gain', 'только true');
      if (x.share !== undefined && x.share !== true) r.add(p + '.share', 'только true');
      if (!ID.test(x.id)) r.add(p + '.id', 'id не по форме');
      num(r, p + '.max', x.max, ctx, { dice: false });
      recharge(r, p + '.on', x.on);
      if (x.die !== undefined) num(r, p + '.die', x.die, ctx, { dice: false });
      if (x.roll !== undefined) num(r, p + '.roll', x.roll, ctx, { dice: true });
    });
  }
  if (f.acts !== undefined) actList(r, path + '.acts', f.acts, ctx);
  if (f.table !== undefined) table(r, path + '.table', f.table, ctx);
  if (f.spells !== undefined) f.spells.forEach((/** @type {any} */ g, /** @type {number} */ i) => grant(r, `${path}.spells[${i}]`, g, ctx));
  if (f.choose !== undefined) f.choose.forEach((/** @type {any} */ c, /** @type {number} */ i) => choice(r, `${path}.choose[${i}]`, c, ctx));
  if (f.modes !== undefined) {
    f.modes.forEach((/** @type {any} */ m, /** @type {number} */ i) => {
      const p = `${path}.modes[${i}]`;
      if (!shape(r, p, m, ['id', 'n', 'opts', 'set'], ['change'])) return;
      if (!Array.isArray(m.opts) || m.opts.length < 2) r.add(p + '.opts', 'хотя бы два варианта');
      recharge(r, p + '.set', m.set);
      if (m.change !== undefined) act(r, p + '.change', m.change, ctx);
    });
  }
  // solo — из черт с этим именем у героя может быть только одна (метки дракона)
  if (f.solo !== undefined && !ID.test(f.solo)) r.add(path + '.solo', 'общее имя черт латиницей');
  // cat — откуда черту берут (происхождение, общая, эпический дар): dict.FEAT_CATS
  if (f.cat !== undefined) oneOf(r, path + '.cat', f.cat, D.FEAT_CATS, 'вид черты');
  // max — до скольких растёт характеристика: 30 у эпических даров, у остальных 20
  if (f.asi !== undefined && shape(r, path + '.asi', f.asi, ['from', 'n'], ['flex', 'max', 'like'])) {
    if (f.asi.max !== undefined && f.asi.max !== 30) r.add(path + '.asi.max', 'только 30: эпический дар');
    for (const a of f.asi.from) oneOf(r, path + '.asi.from', a, D.ABILITY_NAMES, 'характеристика');
    // like — поднимается та характеристика, которую уже назвала другая черта героя: {черта: 'con' | '$выбор.ab'}
    if (f.asi.like !== undefined) {
      if (!isObj(f.asi.like) || !Object.keys(f.asi.like).length) r.add(path + '.asi.like', "ждал {id черты: 'con' или '$выбор.ab'}");
      else ctx.later(() => { for (const [id, v] of Object.entries(f.asi.like)) {
        if (!ctx.rules.feats.has(id)) r.add(path + '.asi.like', `черты «${id}» нет`);
        for (const a of ctx.expand(r, path + '.asi.like', v)) if (!f.asi.from.includes(a)) r.add(path + '.asi.like', `«${a}» нет в from`);
      } });
    }
  }
  if (f.steps !== undefined) f.steps.forEach((/** @type {any} */ s, /** @type {number} */ i) => mods(r, `${path}.steps[${i}]`, s, ctx));
  // say — ступени состояния словами, когда они не складываются из прежних: steps[n−1] — всё, что на ступени n; rest — чем снимается
  if (f.say !== undefined && shape(r, path + '.say', f.say, ['steps', 'rest'], [])) {
    if (!Array.isArray(f.say.steps) || f.say.steps.length !== f.steps?.length || [...f.say.steps, f.say.rest].some((x) => typeof x !== 'string' || !x.trim())) r.add(path + '.say', 'слова на каждую ступень steps и строка rest');
  }
  for (const c of f.implies || []) oneOf(r, path + '.implies', c, D.CONDITIONS, 'состояние');
  if (f.hook !== undefined) oneOf(r, path + '.hook', f.hook, D.HOOKS, 'особая механика (dict.HOOKS)');
  if (f.again !== undefined && f.again !== true) r.add(path + '.again', 'только true');
  // brings — вместе с этим у героя есть и такие варианты групп, одни на всех (освоенное оружие приносит своё свойство мастерства)
  if (f.brings !== undefined) {
    if (!Array.isArray(f.brings) || !f.brings.length) r.add(path + '.brings', 'ждал непустой список вариантов');
    else ctx.later(() => { for (const id of f.brings) if (!ctx.rules.options.has(id)) r.add(path + '.brings', `варианта «${id}» нет`); });
  }
  // rest — после продолжительного отдыха можно сменить одно из выбранного этим выбором (Формулы заговоров); all — любое число
  if (f.rest?.all !== undefined && f.rest.all !== true) r.add(path + '.rest.all', 'только true: сменить можно всё выбранное');
  if (f.rest !== undefined && shape(r, path + '.rest', f.rest, ['swap'], ['all'])) ctx.later(() => { if (!ctx.rules.choices.has(f.rest.swap)) r.add(path + '.rest.swap', `выбора «${f.rest.swap}» нет`); });
  // lifts — какие умения или действия это умение улучшает: их карточки скажут об улучшении сами (engine/ui/lifts.js)
  if (f.lifts !== undefined) {
    if (!Array.isArray(f.lifts) || !f.lifts.length) r.add(path + '.lifts', 'ждал непустой список id');
    else ctx.later(() => { for (const id of f.lifts) if (!ctx.rules.features.has(id) && !ctx.rules.acts.has(id)) r.add(path + '.lifts', `умения «${id}» нет`); });
  }
  // copies — книга ритуалов: в неё переписывают найденное (core/book.js)
  if (f.copies !== undefined && shape(r, path + '.copies', f.copies, ['key', 'lists', 'by'], ['ab'])) {
    oneOf(r, path + '.copies.by', f.copies.by, ['cls', 'lvl'], 'чей уровень');
    if (f.copies.lists !== 'any' && !(Array.isArray(f.copies.lists) && f.copies.lists.length)) r.add(path + '.copies.lists', "'any' или список классов");
    if (f.copies.ab !== undefined) oneOf(r, path + '.copies.ab', f.copies.ab, D.ABILITY_NAMES, 'характеристика');
  }
  for (const w of f.where || []) oneOf(r, path + '.where', w, ['fight', 'talk', 'road'], 'где показывать');
  if (want.option && f.data !== undefined && !isObj(f.data)) r.add(path + '.data', 'ждал запись');
}

/**
 * Контекст проверки: где мы (класс с колонками), что подставить вместо $выбор.поле, отложенные проверки ссылок.
 */
class Ctx {
  /** @param {Rules} rules */
  constructor(rules) {
    this.rules = rules;
    /** @type {any} */
    this.cls = null;
    /** @type {Array<() => void>} */
    this.jobs = [];
  }
  /** @param {() => void} fn */
  later(fn) {
    this.jobs.push(fn);
  }
  /**
   * Варианты строки после подстановки $выбор.поле (по одному на вариант выбора).
   * @param {Report} r @param {string} path @param {any} v
   * @returns {any[]}
   */
  expand(r, path, v) {
    if (typeof v !== 'string' || !v.includes('$')) return [v];
    /** @type {any[]} */
    let out = [v];
    for (const m of v.matchAll(PLACE)) {
      const [whole, cid, field] = m;
      const ch = this.rules.choices.get(cid);
      // $черта — характеристика, которую подняла полуторная черта (Устойчивый: спасбросок той же характеристики)
      const feat = ch ? null : this.rules.feats.get(cid);
      if (!ch && !(feat?.asi && !field)) { r.add(path, `в «${v}» выбора «${cid}» нет`); return []; }
      const from = ch ? ch.c.from || {} : {};
      /** @type {any[]} */
      const vals = [];
      if (feat) {
        if (feat.asi.n !== 1) { r.add(path, `«${cid}» поднимает ${feat.asi.n} характеристики — подставить одну нельзя`); return []; }
        vals.push(...feat.asi.from);
      } else if (from.opts) {
        /** @type {string[]} */
        const miss = [];
        for (const o of from.opts) {
          const val = field ? o.data?.[field] : o.id;
          if (val === undefined) miss.push(o.id);
          else vals.push(val);
        }
        if (miss.length) r.add(path, `у вариантов ${miss.join(', ')} выбора «${cid}» нет поля data.${field}`);
      } else if (Array.isArray(from.skills) && !field) {
        vals.push(...from.skills); // выбранный навык (Неустанная скрупулёзность ведалкена: к4 к нему)
      } else if (from.dmg !== undefined && !field) {
        // выбор вида урона: подставляется каждый вид, который можно выбрать
        const lists = typeof from.dmg === 'string' ? this.expand(r, path, from.dmg) : [from.dmg];
        for (const l of lists) for (const d of Array.isArray(l) ? l : [l]) if (!vals.includes(d)) vals.push(d);
      } else if (from.spells && !field) {
        // выбранное заклинание (всплеск Искажённой метки: только к заклинанию самой метки): любое из круга выбора
        const one = [...this.rules.spells.values()].find((/** @type {any} */ x) => (from.spells.lvl || [x.lvl]).includes(x.lvl));
        if (one) vals.push(one.id); else return [];
      } else { r.add(path, `«${cid}» — подставлять можно только выбор с вариантами opts, навык, заклинание или вид урона`); return []; }
      /** @type {any[]} */
      const next = [];
      for (const s of out) for (const val of vals) {
        if (s === whole) next.push(val);
        else if (typeof val === 'string' || typeof val === 'number') next.push(String(s).replace(whole, String(val)));
        else r.add(path, `«${whole}» внутри строки, а в данных не строка`);
      }
      out = next;
    }
    return out;
  }
  /** Как expand, но значение может целиком быть подстановкой не-строки (список, область). @param {Report} r @param {string} path @param {any} v */
  expandAny(r, path, v) {
    return typeof v === 'string' && v.startsWith('$') ? this.expand(r, path, v) : [v];
  }
  /** @param {Report} r @param {string} path @param {string} name */
  useVar(r, path, name) {
    const col = /^col\.([a-z0-9_]+)$/.exec(name);
    if (col) {
      if (!this.cls) r.add(path, `«${name}» — колонка таблицы класса, а формула не в классе`);
      else if (!this.cls.cols?.[col[1]]) r.add(path, `у класса «${this.cls.id}» нет колонки «${col[1]}»`);
    }
    if (name === 'clvl' && !this.cls) r.add(path, '«clvl» — уровень класса, а формула не в классе');
    const lc = /^lvl\.([a-z0-9_]+)$/.exec(name);
    if (lc && !(lc[1] in D.CLASS_IDS)) r.add(path, `класса «${lc[1]}» нет`);
    const x = /^x\.([a-z0-9_]+)$/.exec(name);
    if (x) this.later(() => { if (!this.rules.xvars.has(x[1])) r.add(path, `величину «x.${x[1]}» никто не задаёт (нужно изменение x.${x[1]})`); });
  }
  /** @param {Report} r @param {string} path @param {string} id */
  needSpell(r, path, id) {
    this.later(() => { if (!this.rules.spells.has(id)) r.add(path, `заклинания «${id}» нет`); });
  }
  /** @param {Report} r @param {string} path @param {string} id */
  needCreature(r, path, id) {
    this.later(() => { if (!this.rules.creatures.has(id)) r.add(path, `существа «${id}» нет`); });
  }
  /** @param {Report} r @param {string} path @param {string} id @param {string} [cat] */
  needItem(r, path, id, cat) {
    this.later(() => {
      const it = this.rules.items.get(id);
      if (!it) r.add(path, `вещи «${id}» нет`);
      else if (cat && it.cat !== cat && it.was !== cat) r.add(path, `«${id}» — не ${cat}, а ${it.cat}`);
    });
  }
  /** Чем бьют (with:): вещь, умение-атака (укус Пути зверя) или заклинание с броском атаки. @param {Report} r @param {string} path @param {string} id @param {boolean} [use] напоминание у самого умения (say.use): бить им не обязательно */
  needWith(r, path, id, use = false) {
    this.later(() => {
      if (this.rules.items.get(id) || this.rules.spells.get(id)?.atk) return;
      const a = this.rules.acts.get(id)?.a;
      if (!a) r.add(path, `вещи «${id}» нет`);
      else if (!use && !a.atk && !a.dmg) r.add(path, `«${id}» — умение без атаки и без урона, им не бьют`);
    });
  }
  /** @param {Report} r @param {string} path @param {string} id */
  needClass(r, path, id) {
    this.later(() => { if (!this.rules.classes.has(id)) r.add(path, `класса «${id}» нет`); });
  }
}

/** @param {Report} r @param {string} path @param {any} list @param {Ctx} ctx */
function equipList(r, path, list, ctx) {
  if (!Array.isArray(list)) return r.add(path, 'ждал список');
  /** @param {any} e @param {string} p */
  const one = (e, p) => {
    if (Array.isArray(e)) return e.forEach((x, i) => one(x, `${p}[${i}]`));
    if (!isObj(e)) return r.add(p, 'ждал {id}, {name}, {or}, {any}, {same} или {gp}');
    if (e.or !== undefined) {
      if (!shape(r, p, e, ['or'], [])) return;
      e.or.forEach((/** @type {any} */ x, /** @type {number} */ i) => one(x, `${p}.or[${i}]`));
    } else if (e.name !== undefined) {
      if (shape(r, p, e, ['name'], ['n']) && (typeof e.name !== 'string' || !e.name)) r.add(p, 'вещь без записи в правилах: имя строкой');
    } else if (e.gp !== undefined) {
      // деньги варианта: «набор и 8 золотых» или «50 золотых»
      if (shape(r, p, e, ['gp'], []) && !(isInt(e.gp) && e.gp > 0)) r.add(p + '.gp', 'сколько золотых');
    } else if (e.same !== undefined) {
      // тот инструмент, которым герой владеет по этому выбору: игровой набор солдата
      if (shape(r, p, e, ['same'], []) && typeof e.same !== 'string') r.add(p + '.same', 'id выбора владения');
      ctx.later(() => { if (!ctx.rules.choices.get(e.same)?.c.from?.tools) r.add(p + '.same', `выбора инструмента «${e.same}» нет`); });
    } else if (e.any !== undefined) {
      if (!shape(r, p, e, ['any'], ['n'])) return;
      oneOf(r, p + '.any', e.any, ['simple', 'martial', 'simple-melee', 'martial-melee', 'arcane-focus', 'druid-focus', 'holy-symbol', 'gaming', 'artisan', 'music', 'con-tool'], 'любое из');
    } else if (shape(r, p, e, ['id'], ['n'])) {
      ctx.needItem(r, p, e.id);
      if (e.n !== undefined && !(isInt(e.n) && e.n > 0)) r.add(p + '.n', 'сколько штук');
    }
  };
  list.forEach((e, i) => one(e, `${path}[${i}]`));
}

// ——— записи по видам ———

/**
 * Советы создания у самой записи класса (вид — rules/2014/create/quick.js): характеристики по важности, предыстория, заклинания, навыки.
 * @param {Report} r @param {string} path @param {any} q @param {Ctx} ctx
 */
function quickRec(r, path, q, ctx) {
  if (!shape(r, path, q, ['ab'], ['bg', 'spells', 'more', 'skills', 'prep'])) return;
  if (!Array.isArray(q.ab) || new Set(q.ab).size !== 6 || q.ab.some((/** @type {string} */ a) => !(a in D.ABILITY_NAMES))) r.add(path + '.ab', 'все шесть характеристик по важности');
  for (const s of q.skills || []) oneOf(r, path + '.skills', s, D.SKILLS, 'навык');
  ctx.later(() => {
    if (q.bg !== undefined && !ctx.rules.backgrounds.has(q.bg)) r.add(path + '.bg', `предыстории «${q.bg}» нет`);
    for (const k of ['spells', 'more', 'prep']) for (const s of q[k] || []) if (!ctx.rules.spells.has(s)) r.add(`${path}.${k}`, `заклинания «${s}» нет`);
  });
}

/** @param {Report} r @param {any} c @param {Ctx} ctx */
function classRec(r, c, ctx) {
  const path = `class ${c.id}`;
  if (!shape(r, path, c, ['id', 'n', 'book', 'hd', 'saves', 'prof', 'skills', 'levels', 'feats', 'sub'],
    [...BASE, 'multi', 'equip', 'gold', 'cast', 'cols', 'quick'])) return;
  base(r, path, c, { book: true });
  if (!(c.id in D.CLASS_IDS)) r.add(path, `класса «${c.id}» нет в dict.CLASS_IDS`);
  if (![6, 8, 10, 12].includes(c.hd)) r.add(path + '.hd', 'кость хитов 6, 8, 10 или 12');
  if (!Array.isArray(c.saves) || c.saves.length !== 2) r.add(path + '.saves', 'два спасброска');
  else for (const s of c.saves) oneOf(r, path + '.saves', s, D.ABILITY_NAMES, 'характеристика');
  if (shape(r, path + '.prof', c.prof, ['armor', 'weapons', 'tools'], [])) {
    for (const a of c.prof.armor) oneOf(r, path + '.prof.armor', a, ['light', 'medium', 'heavy', 'shield'], 'доспехи');
    for (const w of c.prof.weapons) if (!['simple', 'martial'].includes(w)) ctx.needItem(r, path + '.prof.weapons', w, 'weapon');
    for (const t of c.prof.tools) ctx.needItem(r, path + '.prof.tools', t, 'tool');
  }
  if (shape(r, path + '.skills', c.skills, ['n', 'from'], [])) {
    if (c.skills.from !== 'any') for (const s of c.skills.from) oneOf(r, path + '.skills', s, D.SKILLS, 'навык');
  }
  if (c.multi !== undefined && shape(r, path + '.multi', c.multi, ['need'], ['prof', 'skills'])) prereq(r, path + '.multi.need', c.multi.need);
  if (c.equip !== undefined) equipList(r, path + '.equip', c.equip, ctx);
  if (c.gold !== undefined) formula(r, path + '.gold', c.gold, ctx);
  if (c.quick !== undefined) quickRec(r, path + '.quick', c.quick, ctx);
  if (c.cast !== undefined) castRec(r, path + '.cast', c.cast);
  if (c.cols !== undefined) {
    for (const [k, v] of Object.entries(c.cols)) {
      if (!VARNAME.test(k)) r.add(path + '.cols', `имя колонки «${k}»: латиница, «_»`);
      if (!Array.isArray(v) || v.length !== 20 || !v.every((x) => typeof x === 'number')) r.add(`${path}.cols.${k}`, '20 чисел, по уровням 1–20');
    }
  }
  if (shape(r, path + '.sub', c.sub, ['n', 'at'], []) && !(isInt(c.sub.at) && c.sub.at >= 1 && c.sub.at <= 3)) r.add(path + '.sub.at', 'подкласс берут на 1–3 уровне');
  ctx.cls = c;
  const own = new Set();
  (c.feats || []).forEach((/** @type {any} */ f, /** @type {number} */ i) => {
    if (own.has(f.id)) r.add(`${path}.feats[${i}]`, `умение «${f.id}» повторяется`);
    own.add(f.id);
    feature(r, `${path}.feats[${i}] ${f.id}`, f, ctx);
  });
  levels(r, path, c.levels, own, ctx);
  const used = new Set(Object.values(c.levels || {}).flat());
  for (const f of c.feats || []) if (!used.has(f.id)) r.add(path, `умение «${f.id}» не стоит ни на одном уровне`);
  ctx.cls = null;
}

/** @param {Report} r @param {string} path @param {any} c */
function castRec(r, path, c) {
  if (!shape(r, path, c, ['ab', 'kind', 'slots', 'list'], ['from', 'focus', 'ritual', 'prep'])) return;
  oneOf(r, path + '.ab', c.ab, D.ABILITY_NAMES, 'характеристика');
  oneOf(r, path + '.kind', c.kind, D.CAST_KINDS, 'вид заклинательства');
  oneOf(r, path + '.slots', c.slots, D.CASTER, 'заклинатель');
  oneOf(r, path + '.list', c.list, D.CLASS_IDS, 'список');
  if (c.from !== undefined && !(isInt(c.from) && c.from >= 1 && c.from <= 20)) r.add(path + '.from', 'уровень 1–20');
  if (c.focus !== undefined) oneOf(r, path + '.focus', c.focus, ['arcane', 'druid', 'holy', 'music', 'tools'], 'фокусировка');
  if (c.ritual !== undefined) oneOf(r, path + '.ritual', c.ritual, ['prepared', 'book', 'known', false], 'ритуалы');
  if ((c.kind === 'prepared' || c.kind === 'book') && c.prep === undefined) r.add(path, 'готовящему классу нужна формула prep');
  if (c.prep !== undefined && typeof c.prep !== 'string' && typeof c.prep !== 'number') r.add(path + '.prep', 'формула');
}

/** @param {Report} r @param {string} path @param {any} lv @param {Set<string>} own @param {Ctx} ctx */
function levels(r, path, lv, own, ctx) {
  if (!isObj(lv)) return r.add(path + '.levels', 'ждал {уровень: [умения]}');
  for (const [k, list] of Object.entries(lv)) {
    if (!(isInt(Number(k)) && Number(k) >= 1 && Number(k) <= 20)) r.add(path + '.levels', `уровень «${k}» не 1–20`);
    if (!Array.isArray(list)) { r.add(`${path}.levels.${k}`, 'ждал список id умений'); continue; }
    for (const id of list) if (!own.has(id) && !ctx.rules.common.has(id)) r.add(`${path}.levels.${k}`, `умения «${id}» нет ни в классе, ни в общих`);
  }
}

/** @param {Report} r @param {any} s @param {Ctx} ctx */
function subclassRec(r, s, ctx) {
  const path = `subclass ${s.id}`;
  if (!shape(r, path, s, ['id', 'n', 'book', 'cls', 'levels', 'feats'], [...BASE, 'cast'])) return;
  base(r, path, s, { book: true });
  const cls = ctx.rules.classes.get(s.cls);
  if (!cls) return r.add(path, `класса «${s.cls}» нет`);
  if (s.cast !== undefined) {
    castRec(r, path + '.cast', s.cast);
    if (cls.cast) r.add(path + '.cast', 'класс уже заклинатель: заклинательство подкласса только у незаклинающих классов');
  }
  ctx.cls = cls;
  const own = new Set();
  (s.feats || []).forEach((/** @type {any} */ f, /** @type {number} */ i) => {
    if (own.has(f.id)) r.add(`${path}.feats[${i}]`, `умение «${f.id}» повторяется`);
    own.add(f.id);
    feature(r, `${path}.feats[${i}] ${f.id}`, f, ctx);
  });
  levels(r, path, s.levels, own, ctx);
  const first = Math.min(...Object.keys(s.levels || {}).map(Number));
  if (first !== cls.sub.at) r.add(path, `первое умение подкласса на ${first} уровне, а подкласс берут на ${cls.sub.at}`);
  ctx.cls = null;
}

/** @param {Report} r @param {any} x @param {Ctx} ctx */
function raceRec(r, x, ctx) {
  const path = `race ${x.id}`;
  if (!shape(r, path, x, ['id', 'n', 'book', 'size', 'speed'], [...BASE, 'type', 'asi', 'langs', 'feats', 'choose', 'subs', 'kin'])) return;
  base(r, path, x, { book: true });
  for (const k of x.kin || []) if (k === x.id || !ctx.rules.races.has(k)) r.add(path + '.kin', `расы «${k}» нет`);
  /** @param {any} o @param {string} p */
  const body = (o, p) => {
    if (o.size !== undefined) oneOf(r, p + '.size', o.size, D.SIZES, 'размер');
    if (o.type !== undefined) oneOf(r, p + '.type', o.type, D.CREATURE_TYPES, 'вид существа');
    if (o.speed !== undefined) for (const [k, v] of Object.entries(o.speed)) {
      oneOf(r, p + '.speed', k, D.MOD_SLOTS.move || [], 'вид скорости');
      if (!(isInt(v) && v >= 0)) r.add(p + '.speed', 'футы');
    }
    if (o.asi !== undefined) for (const [k, v] of Object.entries(o.asi)) {
      oneOf(r, p + '.asi', k, D.ABILITY_NAMES, 'характеристика');
      // уменьшение тоже бывает: у кобольда из «Руководства Воло» Сила −2
      if (!(isInt(v) && v !== 0 && v >= -2 && v <= 2)) r.add(p + '.asi', 'прибавка 1 или 2 (уменьшение −1 или −2)');
    }
    for (const l of o.langs || []) oneOf(r, p + '.langs', l, D.LANGS, 'язык');
    (o.feats || []).forEach((/** @type {any} */ f, /** @type {number} */ i) => feature(r, `${p}.feats[${i}] ${f.id}`, f, ctx));
    (o.choose || []).forEach((/** @type {any} */ c, /** @type {number} */ i) => choice(r, `${p}.choose[${i}]`, c, ctx));
  };
  body(x, path);
  (x.subs || []).forEach((/** @type {any} */ s, /** @type {number} */ i) => {
    const p = `${path}.subs[${i}] ${s.id}`;
    if (!shape(r, p, s, ['id', 'n'], [...BASE, 'asi', 'speed', 'langs', 'langsNot', 'feats', 'choose'])) return;
    for (const l of s.langsNot || []) if (!(x.langs || []).includes(l)) r.add(p + '.langsNot', `языка «${l}» у расы и так нет`);
    base(r, p, s);
    body(s, p);
  });
}

/** @param {Report} r @param {any} x @param {Ctx} ctx */
function backgroundRec(r, x, ctx) {
  const path = `background ${x.id}`;
  if (!shape(r, path, x, ['id', 'n', 'book', 'skills', 'feats'], [...BASE, 'tools', 'langs', 'choose', 'equip', 'gold', 'alt', 'kit', 'asi'])) return;
  base(r, path, x, { book: true });
  for (const s of x.skills) oneOf(r, path + '.skills', s, D.SKILLS, 'навык');
  for (const t of x.tools || []) ctx.needItem(r, path + '.tools', t, 'tool');
  for (const l of x.langs || []) oneOf(r, path + '.langs', l, D.LANGS, 'язык');
  (x.choose || []).forEach((/** @type {any} */ c, /** @type {number} */ i) => choice(r, `${path}.choose[${i}]`, c, ctx));
  // три характеристики, которые поднимает предыстория (когда прибавки даёт она: play.origin)
  if (x.asi !== undefined && (!Array.isArray(x.asi) || x.asi.length !== 3 || new Set(x.asi).size !== 3 || x.asi.some((/** @type {string} */ a) => !(a in D.ABILITY_NAMES)))) r.add(path + '.asi', 'три разные характеристики');
  if (x.kit !== undefined && (x.kit !== 'any' || x.equip || x.gold)) r.add(path + '.kit', "только 'any' и без своих вещей и денег");
  if (x.equip !== undefined) equipList(r, path + '.equip', x.equip, ctx);
  if (x.gold !== undefined && !MONEY.test(x.gold)) r.add(path + '.gold', "деньги строкой: '15 gp'");
  (x.feats || []).forEach((/** @type {any} */ f, /** @type {number} */ i) => feature(r, `${path}.feats[${i}] ${f.id}`, f, ctx));
  (x.alt || []).forEach((/** @type {any} */ f, /** @type {number} */ i) => feature(r, `${path}.alt[${i}] ${f.id}`, f, ctx));
}

const SPELL_FIELDS = [...BASE, 'lvl', 'school', 'ritual', 'time', 'when', 'if', 'comp', 'mat', 'royal', 'dur', 'conc', 'lists', 'listsOpt', 'listsWas', 'where', 'zone', 'zoneAt', 'on', 'grant', 'twin', 'saveLater', 'later', 'less', 'durUp', 'freeAt', 'critAt', 'rangeUp', 'hurts', 'drain', 'one', 'cureOne', 'advReroll', 'to', ...DO_FIELDS];

/** Что заклинание делает с тем, на кого его наложили (rules/…/spells/on-me.js). */
const ON_GO = ['heal', 'cure', 'revive'];

/** @param {Report} r @param {string} path @param {any} o @param {Ctx} ctx */
function onMeRec(r, path, o, ctx) {
  if (o?.skip === true) { shape(r, path, o, ['skip'], []); return; }
  if (!shape(r, path, o, ['note'], ['eff', 'cond', 'mods', 'wake', 'go', 'keep', 'whom', 'mine', 'unconc'])) return;
  // unconc — героя сбило: концентрация на своём заклинании обрывается сразу (Сбивающая мелодия)
  if (o.unconc !== undefined && !(o.unconc === true && o.eff)) r.add(path + '.unconc', 'только true и вместе с eff');
  // wake — урон будит: снимает состояния или эффект; mods — слова и изменения, пока держится состояние из cond
  if (o.wake !== undefined && !(o.wake === true && (o.cond || o.eff))) r.add(path + '.wake', 'только true и вместе с cond или eff');
  if (o.mods !== undefined && !o.cond) r.add(path + '.mods', 'только рядом с cond: у эффекта свои eff.mods');
  if (o.mods !== undefined) mods(r, path + '.mods', o.mods, ctx);
  // mine — вариант из eff.pick называет наложивший в миг накладывания, хотя у заклинания есть и свой эффект (Сглаз)
  if (o.mine !== undefined && !(o.mine === true && o.eff?.pick)) r.add(path + '.mine', 'только true и вместе с eff.pick');
  if (!(typeof o.note === 'string' && o.note.length > 5)) r.add(path + '.note', 'что это делает с вами, словами');
  if ([o.eff, o.cond, o.go, o.keep].filter((x) => x !== undefined).length > 1) r.add(path, 'eff, cond, go и keep вместе нельзя');
  if (o.go !== undefined && !ON_GO.includes(o.go)) r.add(path + '.go', `go: ${ON_GO.join(', ')}`);
  if (o.keep !== undefined && o.keep !== true) r.add(path + '.keep', 'только true');
  if (o.eff !== undefined) effect(r, path + '.eff', o.eff, ctx);
  if (o.cond !== undefined) {
    if (!Array.isArray(o.cond) || !o.cond.length) r.add(path + '.cond', 'ждал список состояний');
    else o.cond.forEach((/** @type {any} */ c, /** @type {number} */ i) => {
      if (!shape(r, `${path}.cond[${i}]`, c, ['id'], ['dur'])) return;
      oneOf(r, `${path}.cond[${i}].id`, c.id, D.CONDITIONS, 'состояние');
      if (c.dur !== undefined) dur(r, `${path}.cond[${i}].dur`, c.dur);
    });
  }
}

/** @param {Report} r @param {any} s @param {Ctx} ctx */
function spellRec(r, s, ctx) {
  const path = `spell ${s.id}`;
  if (!shape(r, path, s, ['id', 'n', 'book', 'lvl', 'school', 'time', 'comp', 'dur', 'lists'], SPELL_FIELDS)) return;
  base(r, path, s, { book: true });
  if (!(isInt(s.lvl) && s.lvl >= 0 && s.lvl <= 9)) r.add(path + '.lvl', 'круг 0–9');
  oneOf(r, path + '.school', s.school, D.SCHOOLS, 'школа');
  if (s.ritual !== undefined && s.ritual !== true) r.add(path + '.ritual', 'только true');
  // спасбросок не при накладывании, а позже, пока заклинание действует (для «заклинание вынуждает спасбросок»)
  if (s.saveLater !== undefined && (s.saveLater !== true || s.save)) r.add(path + '.saveLater', 'только true и без save');
  // что заклинание делает позже или вторым шагом и что ядро само не бросает: для сверки с книгой и для «вынуждает спасбросок»
  if (s.later !== undefined && shape(r, path + '.later', s.later, [], ['save', 'dmg', 'atk', 'heal'])) {
    const L = s.later;
    if (L.save !== undefined && !(L.save && [].concat(L.save.ab).every((/** @type {any} */ a) => D.ABILITIES.includes(a)))) r.add(path + '.later.save', 'save: { ab } — характеристика или список');
    if (L.dmg !== undefined && !(Array.isArray(L.dmg) && L.dmg.every((/** @type {any} */ d) => d && typeof d.d === 'string' && [].concat(d.t).every((/** @type {any} */ t) => t in D.DAMAGE)))) r.add(path + '.later.dmg', 'dmg: [{ d, t }]');
    if (L.heal !== undefined && typeof L.heal !== 'string') r.add(path + '.later.heal', 'формула лечения');
    if (L.atk !== undefined && !['melee-spell', 'ranged-spell'].includes(L.atk)) r.add(path + '.later.atk', "'melee-spell' или 'ranged-spell'");
  }
  // less — заклинание-реакция уменьшает урон по вам на итог своего roll; отмечают его в «Меня ранили» (Ответный удар)
  if (s.less !== undefined && !(s.less === 'roll' && s.roll !== undefined && s.time === 'reaction' && [].concat(s.when ?? []).includes(/** @type {never} */ ('damage')))) r.add(path + '.less', "только 'roll', вместе с roll, time: 'reaction' и when: 'damage'");
  // область с уроном каждый ход: true — урон при входе и в начале хода (при накладывании не бросается); 'cast' — ещё и при накладывании
  if (s.zone !== undefined && s.zone !== true && s.zone !== 'cast') r.add(path + '.zone', "true или 'cast'");
  if (s.zone !== undefined && (!s.dmg || s.dur === 'inst')) r.add(path + '.zone', 'область с уроном — у заклинания с уроном и длительностью');
  if (s.zoneAt !== undefined && !(s.zoneAt === 'end' && s.zone)) r.add(path + '.zoneAt', "только 'end' и вместе с zone");
  time(r, path + '.time', s.time);
  if (s.time === 'reaction' && !s.when) r.add(path, 'реакции нужно when');
  if (s.when !== undefined) trigger(r, path + '.when', s.when);
  // к какому попаданию: только у заклинания, которое накладывают сразу после него (кары 2024 года)
  if (s.if !== undefined) { if (![].concat(s.when ?? []).includes(/** @type {never} */ ('my-hit'))) r.add(path + '.if', "только вместе с when: 'my-hit'"); cond(r, path + '.if', s.if, ctx); }
  if (typeof s.comp !== 'string' || !/^V?S?M?$/.test(s.comp) || !s.comp) r.add(path + '.comp', "компоненты: 'V', 'VS', 'VSM', 'SM' …");
  if (s.royal !== undefined) num(r, path + '.royal', s.royal, ctx);
  if (s.mat !== undefined) {
    if (!String(s.comp).includes('M')) r.add(path + '.mat', 'материал без компонента M');
    if (shape(r, path + '.mat', s.mat, [], ['gp', 'eat', 'what', 'by'])) {
      if (s.mat.gp !== undefined && !(typeof s.mat.gp === 'number' && s.mat.gp > 0)) r.add(path + '.mat.gp', 'цена в зм');
      if (s.mat.eat !== undefined && s.mat.eat !== true) r.add(path + '.mat.eat', 'только true');
      if (s.mat.by !== undefined && !(s.mat.gp && typeof s.mat.by === 'string' && s.mat.by)) r.add(path + '.mat.by', "какая вещь правил подходит: 'focus:holy', 'weapon' (любое оружие) или id вещи; вместе с gp");
      if (s.mat.eat && !s.mat.gp) r.add(path + '.mat', 'расходуется только платный компонент');
      if (s.mat.what !== undefined && !(typeof s.mat.what === 'string' && s.mat.what)) r.add(path + '.mat.what', 'что это за компонент, словами');
    }
  }
  dur(r, path + '.dur', s.dur);
  // дольше старшей ячейкой; с какого круга ячейки концентрация не нужна
  if (s.durUp !== undefined) for (const [k, v] of Object.entries(s.durUp)) {
    if (!(isInt(Number(k)) && Number(k) > s.lvl && Number(k) <= 9)) r.add(path + '.durUp', 'круг ячейки выше круга заклинания');
    dur(r, `${path}.durUp.${k}`, v);
  }
  if (s.rangeUp !== undefined && !(s.lvl === 0 && typeof s.range === 'number' && Array.isArray(s.rangeUp) && s.rangeUp.length === 3 && s.rangeUp.every(isInt))) r.add(path + '.rangeUp', 'дальность заговора с 5, 11 и 17 уровня героя: три числа, а range тоже числом');
  if (s.freeAt !== undefined && !(s.conc && isInt(s.freeAt) && s.freeAt > s.lvl && s.freeAt <= 9)) r.add(path + '.freeAt', 'круг ячейки, у заклинания с концентрацией');
  // заклинание меняет уже сделанный бросок: переброс с преимуществом; чем станет выпавшее на к20
  if (s.advReroll !== undefined && !(s.advReroll === true && s.hook === 'reroll-fail')) r.add(path + '.advReroll', "только true, при hook 'reroll-fail'");
  if (s.to !== undefined && !(isInt(s.to) && s.to >= 1 && s.to <= 20 && s.hook === 'roll-twenty')) r.add(path + '.to', "чем станет выпавшее на к20, при hook 'roll-twenty'");
  if (s.one !== undefined && s.one !== true) r.add(path + '.one', 'только true: новое накладывание кончает прежнее');
  if (s.drain !== undefined && !(['all', 'half'].includes(s.drain) && s.dmg && s.atk)) r.add(path + '.drain', "'all' или 'half', у заклинания с атакой и уроном");
  // урон самому заклинателю; give — во сколько раз больше хитов получит цель
  if (s.hurts !== undefined && shape(r, path + '.hurts', s.hurts, ['d', 't'], ['give'])) {
    num(r, path + '.hurts.d', s.hurts.d, ctx);
    oneOf(r, path + '.hurts.t', s.hurts.t, D.DAMAGE, 'вид урона');
  }
  if (s.conc !== undefined && s.conc !== true) r.add(path + '.conc', 'только true');
  if (s.conc && (s.dur === 'inst' || /^upto /.test(s.dur))) r.add(path, 'концентрация с мгновенной длительностью');
  if (!Array.isArray(s.lists)) r.add(path + '.lists', 'ждал список классов');
  else for (const l of s.lists) oneOf(r, path + '.lists', l, D.CLASS_IDS, 'класс');
  for (const l of s.listsOpt || []) oneOf(r, path + '.listsOpt', l, D.CLASS_IDS, 'класс');
  for (const l of s.listsWas || []) oneOf(r, path + '.listsWas', l, D.CLASS_IDS, 'класс');
  for (const w of s.where || []) oneOf(r, path + '.where', w, ['fight', 'talk', 'road'], 'где показывать');
  doPart(r, path, s, ctx);
  if (s.on !== undefined) onMeRec(r, path + '.on', s.on, ctx);
  if (s.cureOne !== undefined && (s.cureOne !== true || !s.cure)) r.add(path + '.cureOne', 'только true и вместе с cure');
  if (s.twin !== undefined && typeof s.twin !== 'boolean') r.add(path + '.twin', 'только true или false');
  // заклинание-удар (Громовой клинок): накладывание само оплачивает атаку оружием, она идёт без своей цены хода
  if (s.grant !== undefined && shape(r, path + '.grant', s.grant, ['n', 'only'], [])) {
    if (!(isInt(s.grant.n) && s.grant.n > 0)) r.add(path + '.grant.n', 'сколько атак: целое больше 0');
    oneOf(r, path + '.grant.only', s.grant.only, GRANT_ONLY, 'какими атаками');
  }
  // рост с ячейкой: формула на круге заклинания должна давать книжное значение — проверяется в тестах данных
}

const ITEM_FIELDS = [...BASE, 'cat', 'cost', 'lb', 'qty', 'weapon', 'armor', 'kind', 'focus', 'contains', 'magic', 'charges', 'when', 'near', 'mods', 'acts', 'spells', 'base', 'sell', 'curse', 'sp', 'holds', 'box', 'inForm', 'ab', 'was'];

/** @param {Report} r @param {any} x @param {Ctx} ctx */
function itemRec(r, x, ctx) {
  const path = `item ${x.id}`;
  if (!shape(r, path, x, ['id', 'n', 'book', 'cat'], ITEM_FIELDS)) return;
  base(r, path, x, { book: true });
  oneOf(r, path + '.cat', x.cat, D.ITEM_CATS, 'категория вещи');
  if (x.cost !== undefined && !MONEY.test(x.cost)) r.add(path + '.cost', "цена строкой: '2 gp', '5 sp'");
  if (x.lb !== undefined && !(typeof x.lb === 'number' && x.lb >= 0)) r.add(path + '.lb', 'вес в фунтах');
  if (x.qty !== undefined && !(isInt(x.qty) && x.qty > 1)) r.add(path + '.qty', 'сколько штук в связке');
  if (x.cat === 'weapon' && !x.weapon && !x.base) r.add(path, 'у оружия нет weapon');
  if (x.box !== undefined && shape(r, path + '.box', x.box, [], ['lb', 'n', 'cat', 'vol', 'fixed'])) {
    const b = x.box;
    if (b.lb !== undefined && !(typeof b.lb === 'number' && b.lb > 0)) r.add(path + '.box.lb', 'сколько фунтов влезает');
    if (b.n !== undefined && !(isInt(b.n) && b.n > 0)) r.add(path + '.box.n', 'сколько штук влезает');
    for (const c of b.cat || []) oneOf(r, path + '.box.cat', c, D.ITEM_CATS, 'категория вещи');
    if (b.lb === undefined && b.n === undefined && !b.vol) r.add(path + '.box', 'вместимость: lb, n или vol');
  }
  if (x.weapon !== undefined && shape(r, path + '.weapon', x.weapon, ['cat', 'range', 'd', 't', 'props'], ['rng', 'vers', 'ammo', 'mastery', 'like', 'mount'])) {
    const w = x.weapon;
    // mount — двуручное, но верхом хватает одной руки (длинное копьё)
    if (w.mount !== undefined && !(w.mount === true && w.props?.includes('two-handed'))) r.add(path + '.weapon.mount', 'только true, у двуручного оружия');
    // mastery — свойство мастерства этого вида; like — какого вида волшебное оружие без основы (рубиновый жезл бьёт как моргенштерн)
    if (w.mastery !== undefined) oneOf(r, path + '.weapon.mastery', w.mastery, D.MASTERY, 'свойство мастерства');
    if (w.like !== undefined) ctx.needItem(r, path + '.weapon.like', w.like, 'weapon');
    oneOf(r, path + '.weapon.cat', w.cat, ['simple', 'martial'], 'простое или воинское');
    oneOf(r, path + '.weapon.range', w.range, ['melee', 'ranged'], 'рукопашное или дальнобойное');
    num(r, path + '.weapon.d', w.d, ctx);
    oneOf(r, path + '.weapon.t', w.t, D.DAMAGE, 'вид урона');
    for (const p of w.props) oneOf(r, path + '.weapon.props', p, D.WEAPON_PROPS, 'свойство оружия');
    const needRng = w.props.includes('thrown') || w.props.includes('ammunition');
    if (needRng !== (w.rng !== undefined)) r.add(path + '.weapon.rng', needRng ? 'метательному и стрелковому нужна дистанция [норм, макс]' : 'дистанция без «метательное»/«боеприпас»');
    if (w.rng !== undefined && !(Array.isArray(w.rng) && w.rng.length === 2 && w.rng[0] <= w.rng[1])) r.add(path + '.weapon.rng', '[нормальная, максимальная]');
    if (w.props.includes('versatile') !== (w.vers !== undefined)) r.add(path + '.weapon.vers', 'универсальному нужна кость vers, остальным не нужна');
    if (w.vers !== undefined) num(r, path + '.weapon.vers', w.vers, ctx);
    if (w.ammo !== undefined) ctx.needItem(r, path + '.weapon.ammo', w.ammo, 'ammo');
  }
  if ((x.cat === 'armor' || x.cat === 'shield') && !x.armor && !x.base) r.add(path, 'у доспеха нет armor');
  if (x.armor !== undefined && shape(r, path + '.armor', x.armor, ['cat', 'ac'], ['dex', 'str', 'stealth', 'metal'])) {
    const a = x.armor;
    oneOf(r, path + '.armor.cat', a.cat, ['light', 'medium', 'heavy', 'shield'], 'вид доспеха');
    if (!(isInt(a.ac) && a.ac > 0)) r.add(path + '.armor.ac', 'КД числом');
    if (a.dex !== undefined && a.dex !== true && !(isInt(a.dex) && a.dex > 0)) r.add(path + '.armor.dex', 'true или предел');
    if (a.cat === 'light' && a.dex !== true) r.add(path + '.armor.dex', 'лёгкий доспех: вся Ловкость (true)');
    if (a.cat === 'medium' && a.dex !== 2) r.add(path + '.armor.dex', 'средний доспех: Ловкость не больше 2');
    if ((a.cat === 'heavy' || a.cat === 'shield') && a.dex !== undefined) r.add(path + '.armor.dex', 'тяжёлому и щиту Ловкость не прибавляется');
    if (a.str !== undefined && !(isInt(a.str) && a.str > 0)) r.add(path + '.armor.str', 'требование Силы');
    if (a.stealth !== undefined && a.stealth !== 'dis') r.add(path + '.armor.stealth', "только 'dis'");
    if (a.metal !== undefined && typeof a.metal !== 'boolean') r.add(path + '.armor.metal', 'да/нет');
  }
  if (x.kind !== undefined) oneOf(r, path + '.kind', x.kind, ['artisan', 'gaming', 'music', 'kit', 'vehicle', 'thieves', 'con'], 'вид инструмента');
  // ab — какой характеристикой бросают проверку этим инструментом; was — в другой версии правил это вещь такого вида (сеть была оружием): владения ею остаются верны
  if (x.ab !== undefined) { if (x.cat !== 'tool') r.add(path + '.ab', 'характеристика проверки — только у инструмента'); oneOf(r, path + '.ab', x.ab, D.ABILITIES, 'характеристика'); }
  if (x.was !== undefined) oneOf(r, path + '.was', x.was, D.ITEM_CATS, 'категория вещи');
  if (x.focus !== undefined) oneOf(r, path + '.focus', x.focus, ['arcane', 'druid', 'holy', 'music', 'pouch'], 'фокусировка');
  for (const c of x.contains || []) if (shape(r, path + '.contains', c, ['id'], ['n'])) ctx.needItem(r, path + '.contains', c.id);
  // свиток с уже записанным заклинанием (находка книги приключения) и книга заклинаний со списком внутри
  if (x.sp !== undefined) { if (x.cat !== 'scroll') r.add(path + '.sp', 'записанное заклинание бывает только у свитка'); ctx.needSpell(r, path + '.sp', x.sp); }
  if (x.inForm !== undefined && x.inForm !== true) r.add(path + '.inForm', 'true: вещь действует и в чужом облике');
  if (x.holds !== undefined) {
    if (!Array.isArray(x.holds) || !x.holds.length) r.add(path + '.holds', 'список заклинаний в книге');
    else for (const id of x.holds) ctx.needSpell(r, path + '.holds', id);
  }
  if (x.magic !== undefined && shape(r, path + '.magic', x.magic, ['rarity'], ['attune', 'charges', 'by', 'free', 'risk'])) {
    if (x.magic.risk !== undefined && !(x.magic.attune && typeof x.magic.risk === 'string' && x.magic.risk)) r.add(path + '.magic.risk', 'чем опасна настройка — словами, у вещи с настройкой');
    oneOf(r, path + '.magic.rarity', x.magic.rarity, D.RARITY, 'редкость');
    // кто может настроиться: классы и/или любой заклинатель (ядро проверяет при item.attune)
    // и раса, вид существа, предыстория, навык, язык, Интеллект (кто — любой из них), мировоззрение и размер (вместе с этим)
    const BY = ['cls', 'caster', 'race', 'type', 'bg', 'skill', 'lang', 'int', 'align', 'size'];
    if (x.magic.by !== undefined && shape(r, path + '.magic.by', x.magic.by, [], BY)) {
      const by = x.magic.by;
      if (!x.magic.attune) r.add(path + '.magic.by', 'by только у вещи с настройкой');
      for (const c of by.cls || []) ctx.needClass(r, path + '.magic.by.cls', c);
      if (by.caster !== undefined && by.caster !== true) r.add(path + '.magic.by.caster', 'true: любой заклинатель');
      const ids = (/** @type {string} */ k, /** @type {string[]} */ ok, /** @type {string} */ n) => {
        if (by[k] === undefined) return;
        if (!Array.isArray(by[k]) || !by[k].length) { r.add(`${path}.magic.by.${k}`, 'список'); return; }
        for (const v of by[k]) oneOf(r, `${path}.magic.by.${k}`, v, ok, n);
      };
      ctx.later(() => {
        const races = [...ctx.rules.races.values()].flatMap((/** @type {any} */ x) => [x.id, ...(x.subs || []).map((/** @type {any} */ s) => `${x.id}-${s.id}`)]);
        ids('race', races, 'раса или раса-разновидность');
        ids('bg', [...ctx.rules.backgrounds.keys()], 'предыстория');
      });
      ids('type', Object.keys(D.CREATURE_TYPES), 'вид существа');
      ids('skill', Object.keys(D.SKILLS), 'навык');
      ids('lang', Object.keys(D.LANGS), 'язык');
      ids('align', Object.keys(D.ALIGNMENTS).filter((a) => a !== 'none' && a !== 'any'), 'мировоззрение');
      ids('size', ['tiny', 'small', 'medium', 'large'], 'размер');
      if (by.int !== undefined && !(isInt(by.int) && by.int >= 1)) r.add(path + '.magic.by.int', 'Интеллект не ниже: целое');
      if (!['cls', 'caster', 'race', 'type', 'bg', 'skill', 'lang', 'int', 'align', 'size'].some((k) => by[k] !== undefined)) r.add(path + '.magic.by', 'нужно хотя бы одно условие');
    }
    // какие изменения работают и без настройки
    if (x.magic.free !== undefined && !(x.magic.attune && Array.isArray(x.magic.free) && x.magic.free.length && x.magic.free.every((/** @type {any} */ k) => [...(x.mods || []).map((/** @type {any} */ m) => m.k), ...(x.acts || []).map((/** @type {any} */ a) => a.id)].includes(k)))) r.add(path + '.magic.free', 'ключи изменений и id кнопок этой вещи, у вещи с настройкой');
    if (x.magic.charges !== undefined && shape(r, path + '.magic.charges', x.magic.charges, ['max'], ['back', 'on', 'last', 'start', 'ever', 'full'])) {
      if (x.magic.charges.ever !== undefined && !(isInt(x.magic.charges.ever) && x.magic.charges.ever > 0)) r.add(path + '.magic.charges.ever', 'сколько вещь примет за всё время: целое больше 0');
      if (x.magic.charges.full !== undefined && typeof x.magic.charges.full !== 'string') r.add(path + '.magic.charges.full', 'что бывает, когда заряды в полную вещь не входят, словами');
      num(r, path + '.magic.charges.max', x.magic.charges.max, ctx);
      if (x.magic.charges.start !== undefined && !(isInt(x.magic.charges.start) && x.magic.charges.start >= 0)) r.add(path + '.magic.charges.start', 'сколько зарядов у новой вещи: целое от 0');
      if (x.magic.charges.back !== undefined) num(r, path + '.magic.charges.back', x.magic.charges.back, ctx);
      if (x.magic.charges.on !== undefined) recharge(r, path + '.magic.charges.on', x.magic.charges.on);
      // последний заряд потрачен: бросок к20 (on — какие числа), вещь исчезает, становится другой или заряды возвращаются
      const last = x.magic.charges.last;
      if (last !== undefined && !Array.isArray(last)) r.add(path + '.magic.charges.last', 'ждал список исходов броска');
      for (const [i, o] of (Array.isArray(last) ? last : []).entries()) {
        const p = `${path}.magic.charges.last[${i}]`;
        if (!shape(r, p, o, ['on'], ['gone', 'into', 'base', 'gain'])) continue;
        if (!(Array.isArray(o.on) && o.on.length === 2 && o.on.every((/** @type {any} */ v) => isInt(v) && v >= 1 && v <= 20) && o.on[0] <= o.on[1])) r.add(p + '.on', '[от, до] на к20');
        const kinds = ['gone', 'into', 'gain'].filter((k) => o[k] !== undefined);
        if (kinds.length !== 1) r.add(p, 'ровно одно из gone, into, gain');
        if (o.gone !== undefined && o.gone !== true) r.add(p + '.gone', 'только true');
        if (o.into !== undefined) ctx.needItem(r, p + '.into', o.into);
        if (o.base !== undefined) { if (o.into === undefined) r.add(p + '.base', 'base — только вместе с into'); else ctx.needItem(r, p + '.base', o.base); }
        if (o.gain !== undefined) num(r, p + '.gain', o.gain, ctx);
      }
    }
  }
  // обычная вещь на батарее или обойме: только сколько зарядов, возвращает их кнопка вещи (gain)
  if (x.charges !== undefined && shape(r, path + '.charges', x.charges, ['max'], [])) {
    if (x.magic !== undefined) r.add(path + '.charges', 'у волшебной вещи заряды пишутся в magic.charges');
    num(r, path + '.charges.max', x.charges.max, ctx);
  }
  if (x.when !== undefined) oneOf(r, path + '.when', x.when, ['worn', 'held', 'attuned', 'carried'], 'когда работает');
  // что вещь «в руках» даёт и на поясе: ключи её изменений и id её кнопок
  if (x.near !== undefined && !(x.when === 'held' && Array.isArray(x.near) && x.near.length && x.near.every((/** @type {any} */ k) => [...(x.mods || []).map((/** @type {any} */ m) => m.k), ...(x.acts || []).map((/** @type {any} */ a) => a.id)].includes(k)))) r.add(path + '.near', "ключи изменений или id кнопок этой вещи, при when: 'held'");
  if (x.mods !== undefined) {
    mods(r, path + '.mods', x.mods, ctx);
    if (x.when === undefined) r.add(path, 'у вещи с изменениями нужно when: когда работает');
  }
  if (x.acts !== undefined) actList(r, path + '.acts', x.acts, ctx);
  (x.spells || []).forEach((/** @type {any} */ g, /** @type {number} */ i) => grant(r, `${path}.spells[${i}]`, g, ctx));
  // основа волшебной вещи: какой обычный предмет под ней (of — список, без of — любой такой категории)
  if (x.base !== undefined && shape(r, path + '.base', x.base, ['cat'], ['of', 'prof'])) {
    for (const id of x.base.prof || []) ctx.needItem(r, path + '.base.prof', id);
    oneOf(r, path + '.base.cat', x.base.cat, ['weapon', 'armor', 'shield', 'ammo', 'focus'], 'основа');
    if (x.base.of !== undefined && !(Array.isArray(x.base.of) && x.base.of.length)) r.add(path + '.base.of', 'список основ');
    for (const id of x.base.of || []) ctx.needItem(r, path + '.base.of', id);
  }
  if (x.sell !== undefined && x.sell !== 'full') r.add(path + '.sell', "только 'full': продаётся за полную цену");
  if (x.sell !== undefined && !D.SELL_FULL.includes(x.cat)) r.add(path + '.sell', 'за полную цену продаются только камни, искусство и товары');
  if (x.curse !== undefined && x.curse !== true && shape(r, path + '.curse', x.curse, ['note'], ['on', 'lock', 'end', 'seen', 'mods', 'worn', 'note'])) {
    const cu = x.curse;
    if (cu.on !== undefined) oneOf(r, path + '.curse.on', cu.on, D.CURSE_ON, 'когда срабатывает');
    for (const l of cu.lock || []) oneOf(r, path + '.curse.lock', l, D.CURSE_LOCK, 'что запрещает');
    if (cu.end !== undefined) oneOf(r, path + '.curse.end', cu.end, D.CURSE_END, 'чем снимается');
    if (cu.seen !== undefined && cu.seen !== 'identify') r.add(path + '.curse.seen', "только 'identify'");
    if (cu.worn !== undefined && cu.worn !== true) r.add(path + '.curse.worn', 'true: только пока надета');
    if (cu.mods !== undefined) mods(r, path + '.curse.mods', cu.mods, ctx);
    if (typeof cu.note !== 'string' || !cu.note) r.add(path + '.curse.note', 'что делает проклятие, словами');
    if (cu.on === 'carry' && cu.lock?.includes('wear')) r.add(path + '.curse.lock', 'вещь «при себе» не надевают');
  }
}

const CREATURE_FIELDS = [...BASE, 'size', 'type', 'sub', 'align', 'ac', 'acNote', 'hp', 'hpAvg', 'hd', 'speed', 'ab', 'saves', 'skills', 'res', 'imm', 'vuln', 'cimm', 'senses', 'langs', 'cr', 'xp', 'pb', 'traits', 'actions', 'bonus', 'reactions', 'legendary', 'pool', 'choose', 'noHarm', 'made', 'share', 'mount', 'noCheck', 'alt'];

/**
 * Общее свойство существа (traits[].prop, dict.CREATURE_PROPS): одно на умение.
 * @param {Report} r @param {string} path @param {any} p @param {any} x существо @param {Ctx} ctx
 */
function creatureProp(r, path, p, x, ctx) {
  if (!isObj(p) || Object.keys(p).length !== 1) { r.add(path, 'одно свойство: {nm} | {magicRes} | {magicAtk} | {fort} | {charge} | {burst} | {frenzy} | {heat} | {absorb} | {noHeal} | {hardy} | {every}'); return; }
  const [k, v] = Object.entries(p)[0];
  if (!(k in D.CREATURE_PROPS)) { r.add(path, `свойства «${k}» нет`); return; }
  const dmgs = (/** @type {string} */ q, /** @type {any} */ list) => {
    if (!Array.isArray(list) || !list.length) { r.add(q, 'список частей урона {d, t}'); return; }
    list.forEach((/** @type {any} */ d, /** @type {number} */ i) => { if (shape(r, `${q}[${i}]`, d, ['d', 't'], [])) { num(r, `${q}[${i}].d`, d.d, ctx); for (const t of ctx.expand(r, `${q}[${i}].t`, d.t)) oneOf(r, `${q}[${i}].t`, t, D.DAMAGE, 'вид урона'); } });
  };
  const save = (/** @type {string} */ q, /** @type {any} */ sv) => {
    if (!shape(r, q, sv, ['ab', 'dc'], ['half'])) return;
    oneOf(r, q + '.ab', sv.ab, D.ABILITIES, 'характеристика');
    if (!(isInt(sv.dc) || sv.dc === 'spell')) r.add(q + '.dc', "Сл числом или 'spell'");
    if (sv.half !== undefined && sv.half !== true) r.add(q + '.half', 'только true');
  };
  const acts = new Set(['actions', 'bonus', 'reactions'].flatMap((/** @type {string} */ g) => (x[g] || []).map((/** @type {any} */ a) => a.id)));
  if (['magicRes', 'magicAtk', 'fort', 'frenzy', 'noHeal'].includes(k)) { if (v !== true) r.add(path + '.' + k, 'только true'); return; }
  if (k === 'absorb') {
    if (!shape(r, path + '.absorb', v, ['t'], ['half'])) return;
    oneOf(r, path + '.absorb.t', v.t, D.DAMAGE, 'вид урона');
    if (v.half !== undefined && v.half !== true) r.add(path + '.absorb.half', 'только true');
    return;
  }
  if (k === 'every') { num(r, path + '.every', v, ctx, { dice: false }); return; }
  if (k === 'hardy') { if (!(isInt(v) && v > 0)) r.add(path + '.hardy', 'предел урона числом'); return; }
  if (k === 'nm') {
    if (!shape(r, path + '.nm', v, [], ['imm', 't', 'but'])) return;
    if (v.imm !== undefined && v.imm !== true) r.add(path + '.nm.imm', 'только true (иначе сопротивление)');
    for (const t of v.t || []) oneOf(r, path + '.nm.t', t, D.DAMAGE, 'вид урона');
    if (v.but !== undefined) oneOf(r, path + '.nm.but', v.but, { silver: 1, adamantine: 1 }, 'чем всё же пробивается');
    return;
  }
  if (k === 'charge') {
    if (!shape(r, path + '.charge', v, [], ['feet', 'a', 'dmg', 'save', 'cond', 'bonus'])) return;
    if (v.feet !== undefined && !(isInt(v.feet) && v.feet > 0)) r.add(path + '.charge.feet', 'футы');
    for (const a of v.a || []) if (!acts.has(a)) r.add(path + '.charge.a', `атаки «${a}» у существа нет`);
    if (v.bonus !== undefined && !acts.has(v.bonus)) r.add(path + '.charge.bonus', `атаки «${v.bonus}» у существа нет`);
    if (v.dmg !== undefined) dmgs(path + '.charge.dmg', v.dmg);
    if (v.save !== undefined) save(path + '.charge.save', v.save);
    for (const c of v.cond || []) oneOf(r, path + '.charge.cond', c, D.CONDITIONS, 'состояние');
    return;
  }
  if (k === 'burst') {
    if (!shape(r, path + '.burst', v, [], ['save', 'dmg', 'cond', 'near'])) return;
    if (v.save !== undefined) save(path + '.burst.save', v.save);
    if (v.dmg !== undefined) dmgs(path + '.burst.dmg', v.dmg);
    for (const c of v.cond || []) oneOf(r, path + '.burst.cond', c, D.CONDITIONS, 'состояние');
    if (v.near !== undefined && !(isInt(v.near) && v.near > 0)) r.add(path + '.burst.near', 'футы');
    return;
  }
  if (k === 'heat') {
    if (shape(r, path + '.heat', v, ['d', 't'], [])) { num(r, path + '.heat.d', v.d, ctx); oneOf(r, path + '.heat.t', v.t, D.DAMAGE, 'вид урона'); }
  }
}

/** @param {Report} r @param {any} x @param {Ctx} ctx */
function creatureRec(r, x, ctx) {
  const path = `creature ${x.id}`;
  if (!shape(r, path, x, ['id', 'n', 'book', 'size', 'type', 'align', 'ac', 'hp', 'speed', 'ab', 'senses', 'cr'], CREATURE_FIELDS)) return;
  base(r, path, x, { book: true });
  oneOf(r, path + '.size', x.size, D.SIZES, 'размер');
  oneOf(r, path + '.type', x.type, D.CREATURE_TYPES, 'вид существа');
  oneOf(r, path + '.align', x.align, D.ALIGNMENTS, 'мировоззрение');
  num(r, path + '.ac', x.ac, ctx, { dice: false });
  num(r, path + '.hp', x.hp, ctx);
  if (x.hd !== undefined) num(r, path + '.hd', x.hd, ctx);
  if (x.hpAvg !== undefined) {
    try {
      if (average(x.hp, {}) !== x.hpAvg) r.add(path + '.hp', `среднее «${x.hp}» = ${average(x.hp, {})}, а в книге ${x.hpAvg}`);
    } catch {
      r.add(path + '.hpAvg', 'среднее нельзя посчитать без призывателя: hpAvg не нужно');
    }
  }
  for (const [k, v] of Object.entries(x.speed || {})) {
    if (k === 'hover') { if (v !== true) r.add(path + '.speed.hover', 'только true'); continue; }
    oneOf(r, path + '.speed', k, D.MOD_SLOTS.move || [], 'вид скорости');
    // у призванного скорость бывает от ячейки: 'step(slot, 2:0, 4:60)'
    if (x.cr === null && typeof v === 'string') num(r, path + '.speed', v, ctx, { dice: false });
    else if (!(isInt(v) && v >= 0)) r.add(path + '.speed', 'футы');
  }
  if (!isObj(x.ab) || D.ABILITIES.some((a) => !(isInt(x.ab[a]) && x.ab[a] >= 1 && x.ab[a] <= 30))) r.add(path + '.ab', 'шесть значений 1–30');
  // у призванного без показателя опасности (cr: null) бонусы — формулы от призвавшего: '2 + pb'
  const bonus = (/** @type {string} */ p, /** @type {any} */ v) => {
    if (x.cr === null && typeof v === 'string') num(r, p, v, ctx, { dice: false });
    else if (!isInt(v)) r.add(p, 'бонус числом');
  };
  for (const [k, v] of Object.entries(x.saves || {})) { oneOf(r, path + '.saves', k, D.ABILITY_NAMES, 'характеристика'); bonus(path + '.saves', v); }
  for (const [k, v] of Object.entries(x.skills || {})) { oneOf(r, path + '.skills', k, D.SKILLS, 'навык'); bonus(path + '.skills', v); }
  for (const k of ['res', 'imm', 'vuln']) {
    if (x[k] === undefined) continue;
    for (const v of ctx.expandAny(r, `${path}.${k}`, x[k])) for (const d of v) oneOf(r, `${path}.${k}`, d, D.DAMAGE, 'вид урона');
  }
  for (const c of x.cimm || []) oneOf(r, path + '.cimm', c, D.CONDITIONS, 'состояние');
  if (isObj(x.senses)) {
    for (const [k, v] of Object.entries(x.senses)) {
      if (k !== 'pp') oneOf(r, path + '.senses', k, D.MOD_SLOTS.sense || [], 'чувство');
      if (k === 'pp' && x.cr === null && typeof v === 'string') num(r, path + '.senses.pp', v, ctx, { dice: false });
      else if (!(isInt(v) && v >= 0)) r.add(path + '.senses', 'число');
    }
    if (x.senses.pp === undefined) r.add(path + '.senses', 'нет пассивного Восприятия pp');
    else if (isObj(x.ab) && typeof x.senses.pp === 'number' && typeof (x.skills?.perception ?? 0) === 'number') {
      const want = 10 + (x.skills?.perception ?? Math.floor((x.ab.wis - 10) / 2));
      if (x.senses.pp !== want) r.add(path + '.senses.pp', `пассивное Восприятие ${x.senses.pp}, а по навыку выходит ${want}`);
    }
  }
  for (const l of x.langs || []) oneOf(r, path + '.langs', l, D.LANGS, 'язык');
  if (x.cr === null) { if (x.xp !== undefined) r.add(path + '.xp', 'у призванного духа без показателя опасности опыта нет'); }
  else if (!(String(x.cr) in D.CR_XP)) r.add(path + '.cr', `показателя опасности ${x.cr} нет`);
  else if (x.xp !== undefined && D.CR_XP[String(x.cr)] !== x.xp && !(x.cr === 0 && x.xp === 0)) r.add(path + '.xp', `опыт за ПО ${x.cr} — ${D.CR_XP[String(x.cr)]}, а не ${x.xp}`);
  if (x.pb !== undefined) num(r, path + '.pb', x.pb, ctx, { dice: false });
  // вторая версия существа (format/kin.js): чья она, или true — есть только во второй
  if (x.alt !== undefined && x.alt !== true) { ctx.needCreature(r, path + '.alt', x.alt); if (x.id !== altId(x.alt)) r.add(path + '.alt', `вторую версию зовут «${altId(x.alt)}»`); }
  if (x.noHarm !== undefined && x.noHarm !== true) r.add(path + '.noHarm', 'только true');
  if (x.made !== undefined && x.made !== true) r.add(path + '.made', 'только true');
  if (x.mount !== undefined && x.mount !== true) r.add(path + '.mount', 'только true: возит хозяина верхом');
  if (x.noCheck !== undefined && x.noCheck !== true) r.add(path + '.noCheck', 'только true: проверок не делает');
  if (x.share !== undefined && shape(r, path + '.share', x.share, ['res'], [])) {
    for (const v of ctx.expandAny(r, `${path}.share.res`, x.share.res)) for (const d of Array.isArray(v) ? v : [v]) oneOf(r, `${path}.share.res`, d, D.DAMAGE, 'вид урона');
  }
  for (const k of ['actions', 'bonus', 'reactions']) {
    for (const a of x[k] || []) if (a.bare !== undefined && a.bare !== true) r.add(`${path}.${k}.${a.id}.bare`, 'только true: урон без прибавок призванного');
  }
  (x.traits || []).forEach((/** @type {any} */ f, /** @type {number} */ i) => {
    const { prop, ...rest } = f;
    feature(r, `${path}.traits[${i}]`, rest, ctx);
    if (prop !== undefined) creatureProp(r, `${path}.traits[${i}].prop`, prop, x, ctx);
  });
  /** @type {Set<string>} */
  const actIds = new Set();
  for (const k of ['actions', 'bonus', 'reactions']) {
    if (x[k] === undefined) continue;
    actList(r, `${path}.${k}`, x[k], ctx);
    for (const a of x[k]) actIds.add(a.id);
  }
  for (const a of x.actions || []) for (const m of a.multi || []) if (!actIds.has(m.a)) r.add(`${path}.actions.${a.id}`, `мультиатака: действия «${m.a}» нет`);
  // onHit — каким бывает попадание: двумя руками (урон вместо своего), по испуганной цели (add: сверх своего); adv — был
  // бросок с преимуществом, half — у самого существа хитов половина или меньше (рой): это ядро знает само
  for (const a of ['actions', 'bonus', 'reactions'].flatMap((/** @type {string} */ k) => x[k] || [])) {
    if (a.onHit === undefined) continue;
    const p = `${path}.${a.id}.onHit`;
    if (!a.atk || !Array.isArray(a.onHit) || !a.onHit.length) { r.add(p, 'список [{id, n, dmg}] у атаки'); continue; }
    for (const h of a.onHit) {
      if (!shape(r, p, h, ['id', 'n', 'dmg'], ['add', 'adv', 'half'])) continue;
      for (const k of ['add', 'adv', 'half']) if (h[k] !== undefined && h[k] !== true) r.add(`${p}.${k}`, 'только true');
      if (!Array.isArray(h.dmg) || !h.dmg.length) { r.add(p + '.dmg', 'список частей урона {d, t}'); continue; }
      for (const d of h.dmg) if (shape(r, p + '.dmg', d, ['d', 't'], [])) { num(r, p + '.dmg.d', d.d, ctx); oneOf(r, p + '.dmg.t', d.t, D.DAMAGE, 'вид урона'); }
    }
  }
  /** Общий счёт: сколько всего и цена каждого действия. @param {string} p @param {any} v @param {any[]} acts */
  const poolRec = (p, v, acts) => {
    if (!(isInt(v.n) && v.n > 0)) r.add(p + '.n', 'сколько всего: целое от 1');
    for (const [id, k] of Object.entries(v.pay || {})) {
      if (!acts.some((/** @type {any} */ a) => a.id === id)) r.add(p + '.pay', `действия «${id}» здесь нет`);
      if (!(isInt(k) && k > 0 && k <= v.n)) r.add(p + '.pay', 'цена целым от 1 и не больше n');
    }
  };
  if (x.legendary !== undefined && shape(r, path + '.legendary', x.legendary, ['n', 'acts'], ['pay'])) {
    actList(r, path + '.legendary.acts', x.legendary.acts, ctx);
    poolRec(path + '.legendary', x.legendary, x.legendary.acts || []);
  }
  if (x.pool !== undefined && shape(r, path + '.pool', x.pool, ['n', 'pay'], [])) poolRec(path + '.pool', x.pool, x.actions || []);
  (x.choose || []).forEach((/** @type {any} */ c, /** @type {number} */ i) => choice(r, `${path}.choose[${i}]`, c, ctx));
}

/**
 * Общие правила игры (rules/<год>/play.js): поле — допустимые значения. Число — любое целое от 0, список — набор
 * навыков. Значение, которого ядро не понимает, сюда не вносится, пока ядро ему не научится.
 * @type {Record<string, any>}
 */
export const PLAY_SHAPE = {
  exhaustion: { max: 'int', death: 'int', longRest: 'int' },
  longRest: { hd: ['half', 'all'], hdMin: 'int' },
  surprise: ['skip-turn', 'init-dis'],
  grapple: { how: ['contest', 'save'], escape: ['contest', 'dc'], skills: 'skills', opp: 'bool' },
  offhand: { melee: 'bool', light: 'bool', mainLight: 'bool', dmgMod: 'bool', swap: 'bool' },
  insp: ['adv', 'reroll'],
  spellsPerTurn: ['bonus-cantrip', 'one-slot'],
  ritual: ['class', 'prepared'],
  concMax: 'int',
  heavy: ['small-dis', 'score-13'],
  shieldNoProf: ['as-armor', 'no-ac'],
  toolSkill: ['none', 'adv'],
  profTwice: ['other', 'none'],
  origin: ['race', 'bg'],
  feats: ['ask', 'always'],
  riches: 'steps',
};

/** Проверка play по PLAY_SHAPE. @param {Report} r @param {any} p */
function playRec(r, p) {
  /** @param {string} path @param {any} v @param {any} want */
  const val = (path, v, want) => {
    if (Array.isArray(want)) {
      if (!want.includes(v)) r.add(path, `ждал одно из: ${want.join(', ')}`);
    } else if (want === 'int') {
      if (!isInt(v) || v < 0) r.add(path, 'ждал целое число от 0');
    } else if (want === 'bool') {
      if (typeof v !== 'boolean') r.add(path, 'ждал true или false');
    } else if (want === 'steps') {
      if (v !== null && (!Array.isArray(v) || !v.length || v.some((x, i) => !isInt(x?.[0]) || typeof x[1] !== 'string' || (i && x[0] <= v[i - 1][0])))) r.add(path, 'ждал null или список [уровень, слова] по возрастанию');
    } else if (want === 'skills') {
      if (!Array.isArray(v) || !v.length || v.some((s) => !(s in D.SKILLS))) r.add(path, 'ждал список навыков');
    } else if (shape(r, path, v, Object.keys(want), [])) {
      for (const k of Object.keys(want)) val(`${path}.${k}`, v[k], want[k]);
    }
  };
  val('play', p, PLAY_SHAPE);
}

/** Что вписывается в запись облика (rules/<год>/forms.js): ядро (core/forms.js) знает только эти слова. */
export const FORM_SHAPE = {
  self: 'bool', mind: 'bool', gear: ['ask', 'melt'], gearOn: 'bool', hold: 'bool', hands: ['no', 'creature'],
  voice: ['yes', 'no', 'creature'], cast: ['yes', 'no', 'flag'],
};
const FORM_NEEDS = ['voice', 'gear', 'hands', 'body'];
/** Чего может не хватать умению без кнопки: то же и ещё заклинаний или самого превращения. */
const FORM_PASSIVE = [...FORM_NEEDS, 'cast', 'self'];

/**
 * Проверка записи обликов: слова и главное — каждый облик, которым принимают чужое тело (form у умения или
 * заклинания), имеет свой вид. Новый облик без вида правил не пройдёт. Названное в списках (looks, needs…) ищет в полном
 * наборе tests/rules/forms.test.js: в наборе для проверки одного класса чужих умений нет.
 * @param {Report} r @param {any} f @param {any} rules
 */
function formsRec(r, f, rules) {
  if (!shape(r, 'forms', f, ['kinds', 'looks', 'skins', 'needs', 'casts', 'handed'], ['passive', 'one'])) return;
  for (const [id, k] of Object.entries(f.kinds)) {
    if (!shape(r, `forms.kinds.${id}`, k, Object.keys(FORM_SHAPE), ['list'])) continue;
    for (const [w, want] of Object.entries(FORM_SHAPE)) {
      const v = /** @type {any} */ (k)[w];
      if (want === 'bool' ? typeof v !== 'boolean' : !want.includes(v)) r.add(`forms.kinds.${id}.${w}`, `«${v}» ядро не понимает`);
    }
  }
  for (const w of ['looks', 'skins', 'casts', 'handed']) if (!Array.isArray(f[w]) || new Set(f[w]).size !== f[w].length) r.add(`forms.${w}`, 'ждал список id без повторов');
  for (const g of f.one || []) for (const id of g) if (!f.looks.includes(id)) r.add('forms.one', `«${id}» нет среди looks`);
  for (const w of Object.keys(f.needs)) if (!FORM_NEEDS.includes(w)) r.add(`forms.needs.${w}`, 'ядро такого не понимает');
  for (const w of Object.keys(f.passive || {})) if (!FORM_PASSIVE.includes(w)) r.add(`forms.passive.${w}`, 'ядро такого не понимает');
  const own = (/** @type {string} */ at, /** @type {any} */ form) => {
    if (form && !f.kinds[form.kind]) r.add(at, `облик вида «${form.kind}» не описан в forms.kinds`);
  };
  for (const s of rules.spells.values()) own(`spell ${s.id}.form`, s.form);
  for (const [id, x] of rules.acts) own(`act ${id}.form`, x.a.form);
}

/**
 * Проверяет все правила. Пустой список — всё хорошо.
 * @param {import('./types.js').RulesBundle & {common?: any[]}} bundle
 * @returns {string[]}
 */
export function checkRules(bundle) {
  const r = new Report();
  const rules = makeRules(bundle);
  const ctx = new Ctx(rules);
  if (!YEAR.test(bundle.edition)) r.add('rules', 'edition — год основы');
  playRec(r, bundle.play);
  formsRec(r, bundle.forms, rules);
  for (const id of rules.choiceDup) r.add('rules', `выбор «${id}» объявлен дважды (id выбора уникален во всех правилах)`);
  // id внутри каждого вида уникальны
  for (const kind of ['classes', 'subclasses', 'races', 'backgrounds', 'feats', 'options', 'common', 'spells', 'items', 'creatures', 'conditions']) {
    const seen = new Set();
    for (const x of /** @type {any} */ (bundle)[kind] || []) {
      if (seen.has(x.id)) r.add(kind, `«${x.id}» повторяется`);
      seen.add(x.id);
    }
  }
  // ресурсы: id уникальны по всем правилам
  /** @type {Map<string,{at:string, share:boolean}>} */
  const resSeen = new Map();
  eachFeature(bundle, (f, owner) => {
    for (const x of f.res || []) {
      // общий запас двух классов (Божественный канал жреца и паладина): у обоих share: true
      const prev = resSeen.get(x.id);
      if (prev && !(x.share && prev.share)) r.add(`${owner.kind} ${owner.id}`, `ресурс «${x.id}» уже есть у ${prev.at}`);
      resSeen.set(x.id, { at: `${owner.kind} ${owner.id}`, share: !!x.share });
    }
  });
  for (const c of bundle.classes || []) classRec(r, c, ctx);
  for (const s of bundle.subclasses || []) subclassRec(r, s, ctx);
  for (const x of bundle.races || []) raceRec(r, x, ctx);
  for (const x of bundle.backgrounds || []) backgroundRec(r, x, ctx);
  for (const f of bundle.feats || []) feature(r, `feat ${f.id}`, f, ctx, { book: true });
  for (const f of bundle.options || []) {
    feature(r, `option ${f.id}`, f, ctx, { book: true });
    if (!f.grp) r.add(`option ${f.id}`, 'у варианта нет группы grp');
  }
  for (const f of bundle.common || []) feature(r, `common ${f.id}`, f, ctx, { book: true });
  for (const f of bundle.conditions || []) {
    feature(r, `condition ${f.id}`, f, ctx, { book: true });
    if (!(f.id in D.CONDITIONS)) r.add(`condition ${f.id}`, 'нет в dict.CONDITIONS');
  }
  // общие действия боя этого стола: те же поля, что у умений, и своё — какой проверкой делается (rolls), что ещё им же делают (twins)
  for (const { rolls, twins, mine, text, ...a } of /** @type {any} */ (bundle).basic || []) {
    const p = `basic ${a.id}`;
    act(r, p, a, ctx);
    if (rolls && shape(r, p + '.rolls', rolls, ['skills'], ['dc', 'eff', 'vs'])) {
      for (const s of rolls.skills) if (!(s in D.SKILLS)) r.add(p + '.rolls', `навыка «${s}» нет`);
      if (rolls.eff && !(a.eff && isInt(rolls.dc))) r.add(p + '.rolls', 'eff: true — нужен сам эффект eff и сложность dc');
    }
    for (const x of rolls?.vs || []) oneOf(r, p + '.rolls.vs', x, Object.keys(D.TAGS), 'против чего бросок');
    for (const id of twins || []) if (!rules.acts.has(id)) r.add(p + '.twins', `умения «${id}» нет`);
    if (mine !== undefined && mine !== 'prof') r.add(p + '.mine', "только 'prof'");
  }
  for (const s of bundle.spells || []) spellRec(r, s, ctx);
  for (const x of bundle.items || []) itemRec(r, x, ctx);
  for (const x of bundle.creatures || []) creatureRec(r, x, ctx);
  for (const job of ctx.jobs) job();
  return r.errs;
}

/**
 * Проверка списка изменений вне правил (hero.over — правки мастера).
 * @param {Rules} rules @param {string} path @param {any} list
 */
export function checkModList(rules, path, list) {
  const r = new Report();
  const ctx = new Ctx(rules);
  mods(r, path, list, ctx);
  for (const job of ctx.jobs) job();
  return r.errs;
}

export { Report, isObj, isInt, shape };
