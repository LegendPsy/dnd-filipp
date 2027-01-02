// «ДВОЙНИК» (просьба Алексея 2026-12-28): пассивное обещание не нажмёшь, поэтому его проверяют сравнением. Один и тот же герой
// дважды: с прибавкой записи и без неё. Разницы нет ни в одном положении — прибавка до героя не доходит, обещание пустое.
// Исходы: «видна» — другое число на листе или в броске; «вопрос» — лист спрашивает о ней перед делом; «слышна» — лист её держит, а читает
// особое окно или дело (какое, сказано в tests/helpers/promise-kinds.js); «пусто» — нигде; «нет героя» — положение не собралось.
// Разобранные руками случаи «пусто» лежат списком KNOWN в tests/rules/promise-twin.test.js, у каждого причина.
import { rules2014 } from '../../rules/2014/index.js';
import { makeRules } from '../../engine/format/check.js';
import { SKILLS } from '../../engine/format/dict.js';
import { apply } from '../../engine/core/apply.js';
import { derive } from '../../engine/core/derive.js';
import { rollInfo } from '../../engine/core/rolls.js';
import { appRows } from '../../tools/ledger/app.js';
import { walk } from '../rules/helpers.js';

/** @typedef {any} Any */
export const B = rules2014(), R = makeRules(B);
const J = JSON.stringify;
const dice = { src: () => 9 };
const WORN = ['armor', 'shield', 'main', 'off', 'both'];

// ——— герои ———
/** @type {Map<string, Any>} */
const grown = new Map();
/** Герой 20 уровня. @param {string} sub @param {string} cls @returns {Any} */
function at20(sub, cls) {
  if (!grown.has(sub)) walk(sub, B, (/** @type {number} */ l, /** @type {Any} */ h) => { if (l === 20) grown.set(sub, structuredClone(h)); }, cls);
  return structuredClone(grown.get(sub));
}
const fighter = () => at20('champion', 'fighter');
/** Чародей, который знает урон всех видов. */
function mage() {
  const h = at20('draconic-bloodline', 'sorcerer'), e = h.build.lv[0].picks;
  e['sorcerer-cantrips'] = ['fire-bolt', 'ray-of-frost', 'shocking-grasp', 'acid-splash', 'poison-spray', 'mind-sliver', ...(e['sorcerer-cantrips'] || [])];
  e['sorcerer-spells'] = ['magic-missile', 'chromatic-orb', 'witch-bolt', 'burning-hands', 'scorching-ray', 'fireball', 'lightning-bolt', 'cone-of-cold', 'blight', 'hold-person', 'haste', ...(e['sorcerer-spells'] || [])];
  return h;
}
/** Класс, которому вещь по руке: «Посох» изобретателя, «Барабан» барда. @param {Any} it */
function ownerOf(it) {
  const t = J(it);
  for (const c of B.classes) if (new RegExp(`cls:${c.id}|"${c.id}"|prep\\.${c.id}|recover_add`).test(t) && (c.id !== 'wizard' || /wizard|recover_add/.test(t))) return at20(B.subclasses.find((/** @type {Any} */ s) => s.cls === c.id).id, c.id);
  return null;
}
/** @param {Any} h @param {Any} c @returns {Any} */
const act = (h, c) => { try { const r = /** @type {Any} */ (apply(h, c, R, dice)); return r.no ? null : r.hero; } catch { return null; } };
/** Надеть и настроить. @param {Any} h0 @param {string} id @param {string} [first] куда сначала @returns {Any} */
function wear(h0, id, first) {
  const it = R.items.get(id);
  if (!it) throw new Error(`положение просит вещь «${id}», которой нет`);
  let h = act(h0, { t: 'item.add', id, ...(it?.bases ? { base: it.bases[0] } : it.base && !it.base.of && it.cat === 'weapon' ? { base: 'longsword' } : {}) });
  if (!h) { h = structuredClone(h0); h.bag ||= { items: [] }; h.bag.items.push({ uid: `w${h.bag.items.length}`, id }); }
  const x = h.bag.items.at(-1);
  if (it?.magic?.attune) { for (const y of h.bag.items) delete y.att; x.att = true; }
  x.rdy = true;
  if (it?.magic?.charges) x.ch = 0;
  if (it?.curse) x.cu = true;
  for (const slot of [first, 'armor', 'shield', 'main', 'both', 'head', 'neck', 'cloak', 'belt', 'hands', 'wrists', 'feet', 'ring1', 'worn']) {
    const r = slot && act(h, { t: 'item.wear', uid: x.uid, slot });
    if (r) return r;
  }
  return h;
}
/** @param {Any} h0 @returns {Any} */
function bare(h0) { const h = structuredClone(h0); for (const it of h.bag?.items || []) if (WORN.includes(it.eq)) delete it.eq; return h; }

/** Кого проверять на этой записи. @param {Any} row @returns {Any[]} */
export function heroes(row) {
  const r = row.rec, id = row.key.split(':')[1].split('/');
  if (row.sec === 'subclasses') return [at20(id[0], B.subclasses.find((/** @type {Any} */ s) => s.id === id[0]).cls)];
  if (row.sec === 'classes') return [at20(B.subclasses.find((/** @type {Any} */ x) => x.cls === id[0]).id, id[0])];
  if (row.sec === 'races') return [fighter(), mage()].map((h) => {
    h.build.race = id[0];
    const rc = B.races.find((/** @type {Any} */ x) => x.id === id[0]), s = rc.subs?.some((/** @type {Any} */ x) => x.id === id[1]) ? id[1] : rc.subs?.[0]?.id;
    if (s) h.build.sub = s; else delete h.build.sub;
    return h;
  });
  if (row.sec === 'feats') return [fighter(), mage()].map((h) => { h.build.lv[3].picks = { ...h.build.lv[3].picks, asi: { feat: r.id, ...(r.asi?.from ? { ab: { [r.asi.from[0]]: r.asi.n || 1 } } : {}) } }; return h; });
  if (row.sec === 'backgrounds') { const h = fighter(); h.build.bg = r.id; return [h]; }
  if (row.sec === 'options') return takers(r);
  if (row.kind === 'item') return [ownerOf(r), fighter(), mage()].filter(Boolean).map((h) => wear(r.weapon || r.armor || ['armor', 'shield'].includes(r.cat) ? bare(h) : h, r.id));
  if (row.kind === 'condition') return [fighter(), mage()].map((h) => { if (r.id === 'exhaustion') h.state.exh = 5; else h.state.cond = [{ id: r.id }]; return h; });
  if (row.sec === 'spells') return [fighter(), mage()];
  return [];
}
/** Вписать вариант в его выбор, последним уровнем: к нему все условия уже выполнены. @param {Any} h @param {string} id @returns {boolean} */
function choose(h, id) {
  const r = R.options.get(id);
  if (!r) return false;
  for (const c of [...B.classes, ...B.subclasses]) for (const f of c.feats || []) for (const ch of f.choose || []) {
    if (ch.from?.grp !== r.grp || (ch.from.only && !ch.from.only.includes(id))) continue;
    const e = h.build.lv.findLast((/** @type {Any} */ x) => x.picks?.[ch.id]?.length);
    if (!e) continue;
    const was = [e.picks[ch.id]].flat();
    e.picks[ch.id] = Array.isArray(e.picks[ch.id]) ? [id, ...was.slice(1).filter((/** @type {string} */ x) => x !== id)] : id;
    return true;
  }
  return false;
}
/** Всё, чего запись требует прежде себя: другой вариант («Договор клинка»), заклинание («Мистический заряд»). @param {Any} r @param {Any} h */
function before(r, h) {
  for (const id of r.pre?.has || []) choose(h, id);
  for (const id of r.pre?.spell || []) { const e = h.build.lv[0].picks; if (e['warlock-cantrips']) e['warlock-cantrips'] = [id, ...e['warlock-cantrips']]; }
}
/** Герои, которые могут взять вариант (стиль, воззвание, руну, умение предыстории). @param {Any} r @returns {Any[]} */
function takers(r) {
  const out = [];
  for (const c of [...B.classes, ...B.subclasses]) {
    if (!(c.feats || []).some((/** @type {Any} */ f) => (f.choose || []).some((/** @type {Any} */ ch) => ch.from?.grp === r.grp))) continue;
    const h = at20(c.cls ? c.id : B.subclasses.find((/** @type {Any} */ x) => x.cls === c.id).id, c.cls || c.id);
    before(r, h);
    if (choose(h, r.id)) out.push(h);
  }
  if (r.grp === 'bg-feature') { const h = fighter(); h.build.bg = 'custom-background'; h.build.picks = { ...h.build.picks, 'custom-background-feature': r.id }; out.push(h); }
  return out.slice(0, 3);
}
// ——— положения ———
/** @type {Record<string, string>} */
const GEAR = { light: 'leather-armor', medium: 'half-plate', stealth: 'scale-mail', heavy: 'plate-armor', shield: 'shield' };
/** Сам герой, он же в бою, раздетый и то, чего просит условие прибавки. @param {Any} h @param {Any} m @returns {Generator<Any>} */
function* scenes(h, m) {
  yield h;
  const f = act(act(h, { t: 'fight.start' }) || h, { t: 'turn.start' });
  if (f) yield f;
  const t = String(m.if || ''), all = t + ' ' + m.k, b = bare(h);
  const sk = /^skill\.exp\.(\w+)$/.exec(m.k);
  if (sk) { const y = structuredClone(h); y.build.bg = 'custom-background'; y.build.picks = { ...y.build.picks, 'custom-background-skills': [sk[1]] }; yield y; }
  if (/^save\.prof/.test(m.k)) { const y = structuredClone(h); y.build.lv = [{ cls: 'cleric', hp: 'max', sub: 'life-domain' }, ...y.build.lv.slice(0, -1)]; yield y; }
  if (/prof/.test(t)) { const y = structuredClone(h); y.build.bg = 'custom-background'; y.build.picks = { ...y.build.picks, 'custom-background-skills': ['arcana', 'history'] }; yield y; }
  const dup = /^(skill|tool)\.exp\.(.+)$/.exec(m.k);
  if (dup) { const y = structuredClone(h); y.build.picks = { ...y.build.picks, [dup[1] === 'skill' ? 'dup-skill' : 'dup-tool']: [dup[2]] }; yield y; }
  yield b;
  for (const x of t.matchAll(/(^|[^!])have:([\w-]+)/g)) { const y = structuredClone(h); y.state.res = { ...y.state.res, [x[2]]: -1 }; yield y; }
  for (const x of t.matchAll(/(^|[^!])own:([\w-]+)/g)) { const y = structuredClone(h); before(R.options.get(x[2]) || {}, y); const sub = B.subclasses.find((/** @type {Any} */ c) => c.feats?.some((/** @type {Any} */ f) => f.id === x[2])); if (sub) { const z = at20(sub.id, sub.cls); z.bag = y.bag; yield z; } if (choose(y, x[2])) { yield y; for (const w of ['greatsword', 'dagger']) yield wear(bare(y), w); } }
  for (const x of t.matchAll(/race:([\w-]+)/g)) { const y = structuredClone(h); y.build.race = x[1]; y.build.sub = B.races.find((/** @type {Any} */ r) => r.id === x[1])?.subs?.[0]?.id; yield y; }
  for (const x of t.matchAll(/bag:([\w-]+)/g)) yield wear(h, x[1]);
  for (const [w, id] of Object.entries(GEAR)) if (all.includes(w) || /^(ac|speed|armor)/.test(m.k)) yield wear(b, id);
  for (const x of t.matchAll(/act:([\w|-]+)/g)) for (const a of x[1].split('|')) { const y = structuredClone(h); y.state.act = [...(y.state.act || []), { id: a, src: 'act', left: '1 min', opts: { self: true } }]; yield y; }
  for (const x of t.matchAll(/cond:([\w-]+)/g)) { const y = structuredClone(h); y.state.cond = [{ id: x[1] }]; yield y; }
  const modes = [...t.matchAll(/mode:([\w-]+)=([\w-]+)/g)];
  if (modes.length) {
    const y = structuredClone(h); y.state.modes = { ...y.state.modes, ...Object.fromEntries(modes.map((x) => [x[1], x[2]])) };
    for (const x of t.matchAll(/act:([\w-]+)/g)) y.state.act = [...(y.state.act || []), { id: x[1], src: 'act', left: '1 min', opts: { self: true } }];
    yield y; yield wear(bare(y), 'plate-armor');
  }
  if (/hp/.test(t)) for (const q of [0.5, 0.2]) { const y = structuredClone(h); y.state.hp = { ...y.state.hp, cur: Math.max(1, Math.floor((y.state.hp.cur || 100) * q)) }; yield y; }
  if (/form/.test(t)) { const d = at20('circle-of-the-moon', 'druid'); d.bag = structuredClone(h.bag); const y = act(act(d, { t: 'use', act: 'wild-shape', opts: { creature: 'wolf' } }) || d, { t: 'turn.start' }); yield d; if (y) yield y; }
  if (/conc/.test(t)) { const y = structuredClone(h); y.state.conc = { id: 'haste', slot: 3 }; yield y; }
  const gear = [...t.matchAll(/(?:^|[^!\w])gear:([\w|-]+)/g)].map((x) => x[1].split('|')[0]);
  if (gear.length) { let z = h; for (const id of gear) z = wear(z, id, 'worn'); for (const q of z.bag.items) if (R.items.get(q.id)?.magic?.attune) q.att = true; yield z; }
  if (/!gear:/.test(t)) { const y = structuredClone(h); for (const q of y.bag.items) { delete q.att; delete q.cu; } yield y; }
  for (const x of t.matchAll(/sum:([\w-]+)/g)) { const y = structuredClone(h); y.state.sum = [{ uid: 's1', id: 'owl', via: x[1], n: 1, hp: 1 }]; yield y; }
  for (const x of t.matchAll(/(?:with|wield):([\w|-]+)/g)) for (const id of x[1].split('|')) if (R.items.get(id)?.weapon) yield wear(b, id);
  if (/item:pact/.test(t)) {
    const y = wear(b, 'dagger'), uid = y.bag.items.at(-1).uid;
    choose(y, 'pact-of-the-blade');
    y.build.base = { ...y.build.base, dex: 8, str: 8, cha: 18 };
    y.state.act = [...(y.state.act || []), { id: 'pact-weapon', src: 'act', opts: { uid } }, ...[...t.matchAll(/act:([\w-]+)/g)].map((x) => ({ id: x[1], src: 'act', opts: { self: true } }))];
    yield y;
    // отмечено другое оружие, а договором держат это
    const z = structuredClone(y); z.bag.items.push({ uid: 'w9', id: 'handaxe' }); for (const a of z.state.act) if (a.id !== 'pact-weapon') a.opts = { ...a.opts, uid: 'w9' };
    yield z;
  }
  const mine = h.bag?.items?.at(-1);
  if (/wield:/.test(t) && mine && R.items.get(mine.id)?.cat === 'weapon') {
    const y = act(h, { t: 'item.wear', uid: mine.uid, slot: 'both' }); if (y) yield y;
    const z = wear(h, 'dagger', 'off'); z.bag.items.find((/** @type {Any} */ q) => q.uid === mine.uid).eq = 'main'; yield z;
  }
  if (/two\b|two-handed|versatile/.test(t)) for (const id of ['greatsword', 'longsword', 'double-bladed-scimitar']) yield wear(b, id, 'both');
  if (/dual|twf|offhand/.test(all)) for (const [x, y] of [['shortsword', 'dagger'], ['longsword', 'battleaxe']]) { const one = wear(b, x, 'main'); yield wear(one, y, 'off'); }
  for (const w of ['longbow', 'greatsword', 'dagger', 'rapier', 'light-crossbow', 'pistol']) if (/atk|weapon|wield|melee|ranged|finesse|firearm/.test(all)) yield wear(b, w);
}

// ——— что видно ———
const QS = [...['str', 'dex', 'con', 'int', 'wis', 'cha'].flatMap((ab) => [{ kind: 'save', ab }, { kind: 'check', ab }]), ...Object.keys(SKILLS).map((skill) => ({ kind: 'skill', skill })),
  { kind: 'init' }, { kind: 'death' }, { kind: 'conc' }, { kind: 'attacked', range: 'melee' }, { kind: 'attacked', range: 'ranged' }];
/** Служебное в листе: списки самих прибавок и имён, не числа. */
const SKIP = new Set(['changes', 'hints', 'valueOf', 'extraDice', 'hpOk', 'problems', 'idle', 'feats', 'hooks', 'home', 'off', 'own']);
/** @param {Any} e */
const line = (e) => J([e.k, e.v, e.if, e.src?.kind, e.src?.id, e.src?.n]);
/** @param {Any} h */
function look(h) {
  const s = /** @type {Any} */ (derive(h, R)), sheet = [];
  for (const k in s) if (!SKIP.has(k) && typeof s[k] !== 'function') sheet.push(J(s[k]));
  return { s, sheet: sheet.join('\n'), held: s.changes.all.map(line).sort().join('\n'), asks: s.changes.hints.map(line).sort().join('\n') };
}
/** @param {Any} s */
function rolls(s) {
  const out = [], ask = [];
  for (const q of [...QS, ...(s.attacks || []).slice(0, 12).map((/** @type {Any} */ attack) => ({ kind: 'attack', attack }))]) {
    try { const i = /** @type {Any} */ (rollInfo(s, /** @type {Any} */ (q))); out.push(J([i.adv, i.mod, i.dice, i.min, i.low, i.luck, i.third, i.fixed, i.fail, i.nodis, i.reroll1, i.crit, i.why])); ask.push((i.hints || []).map(line).sort().join()); } catch { out.push('—'); }
  }
  return { now: out.join('\n'), ask: ask.join('\n') };
}
const RANK = { 'нет героя': 0, пусто: 1, слышна: 2, ждёт: 3, вопрос: 4, видна: 5 };
/** @typedef {keyof typeof RANK} Seen */

/** Герой с прибавкой и без неё. @param {Any} h @param {Any[]} arr @param {Any} m @returns {Seen} */
function twin(h, arr, m) {
  const a = look(h), i = arr.indexOf(m);
  arr.splice(i, 1);
  try {
    const b = look(h);
    if (a.sheet !== b.sheet) return 'видна';
    const x = rolls(a.s), y = rolls(b.s);
    if (x.now !== y.now) return 'видна';
    return x.ask !== y.ask ? 'вопрос' : a.asks !== b.asks ? 'ждёт' : a.held !== b.held ? 'слышна' : 'пусто';
  } finally { arr.splice(i, 0, m); }
}

// ——— прибавки записи ———
/** @param {Any} v */
const idOf = (v) => (v && typeof v === 'object' ? v.id : v);
/** @param {Any} ch @returns {Any[]} */
const optsOf = (ch) => {
  const f = ch.from || {};
  for (const k of ['opts', 'dmg', 'skills', 'tools', 'ab', 'abs', 'langs', 'spells', 'weapons', 'items']) if (Array.isArray(f[k])) return f[k];
  return f.grp ? B.options.filter((/** @type {Any} */ o) => o.grp === f.grp) : Array.isArray(ch.opts) ? ch.opts : [];
};
/** Запись без того, что идёт своими строками. @param {Any} row */
const own = (row) => { const c = { ...row.rec }; if (['subclass', 'class'].includes(row.kind) && !row.key.includes('/')) delete c.feats; if (row.kind === 'race') delete c.subs; return c; };

/**
 * Прибавки записи: где лежит, при каком выборе есть и от какого дела приходит. У состояний листа запись лежит в state.act.
 * @param {Any} rec @returns {{arr: Any[], m: Any, way: Record<string, Any>, on: Any}[]}
 */
function modsOf(rec) {
  /** @type {{arr: Any[], m: Any, way: Record<string, Any>, on: Any}[]} */
  const out = [];
  /** @param {Any} o @param {Record<string, Any>} way @param {Any} on */
  const go = (o, way, on) => {
    if (!o || typeof o !== 'object') return;
    if (Array.isArray(o)) { o.forEach((x) => go(x, way, on)); return; }
    for (const k in o) {
      if (k === 'levels' || k === 'on' || k === 'summon' || k === 'traits') continue;
      if (k === 'mods' && Array.isArray(o[k])) for (const m of o[k]) out.push({ arr: o[k], m, way, on });
      else if (k === 'rows') for (const a of o[k]) { if (a.eff) go({ eff: a.eff }, way, { act: a.id }); }
      else if (k === 'acts') for (const a of [].concat(o[k])) { if (/** @type {Any} */ (a).eff) go({ eff: /** @type {Any} */ (a).eff }, way, { act: /** @type {Any} */ (a).id, inner: !!on }); }
      else if (k === 'choose') for (const ch of [].concat(o[k])) { const l = optsOf(ch).filter((v) => v && typeof v === 'object'); if (!(/** @type {Any} */ (ch).from?.grp)) for (const v of l) go(v, { ...way, [/** @type {Any} */ (ch).id]: v.id }, on); }
      else if (k === 'pick' && Array.isArray(o[k])) for (const w of o[k]) go(w, way, { ...on, pick: w.id });
      else go(o[k], way, on);
    }
  };
  go(rec, {}, null);
  return out;
}
/** Ответить на выборы записи так, чтобы прибавка была у героя. @param {Any} rec @param {Any} h @param {Record<string, Any>} way @returns {Any} */
function pick(rec, h, way) {
  /** @param {Any} o */
  const go = (o) => {
    if (!o || typeof o !== 'object') return;
    if (Array.isArray(o)) { o.forEach(go); return; }
    for (const k in o) {
      if (k === 'choose') for (const ch of [].concat(o[k])) {
        const c = /** @type {Any} */ (ch), l = optsOf(c).map(idOf).filter(Boolean), first = way[c.id] ?? l[0];
        if (first === undefined) continue;
        const n = typeof c.count === 'number' ? c.count : 1, v = [first, ...l.filter((x) => x !== first)].slice(0, n);
        const e = h.build.lv.find((/** @type {Any} */ x) => x.picks && c.id in x.picks);
        if (!e) { const a = n > 1 ? v : first; h.build.picks = { ...h.build.picks, [c.id]: a }; const by = h.build.lv.findLast((/** @type {Any} */ x) => Object.keys(way).some((w) => x.picks && w in x.picks)); for (const l of typeof c.count === 'object' ? Object.keys(c.count) : by ? [h.build.lv.indexOf(by) + 1] : h.build.lv.map((/** @type {Any} */ _, /** @type {number} */ i) => i + 1).slice(3)) { const y = h.build.lv[+l - 1]; y.picks = { ...y.picks, [c.id]: a }; } } else if (way[c.id]) e.picks[c.id] = Array.isArray(e.picks[c.id]) ? v.concat(e.picks[c.id].filter((/** @type {Any} */ x) => !v.includes(x))).slice(0, Math.max(n, e.picks[c.id].length)) : first;
      }
      go(o[k]);
    }
  };
  go(rec);
  return h;
}
/** Эффект уже лежит на герое: после умения, вещи или заклинания. @param {Any} row @param {Any} h @param {Any} on @param {Any} m @returns {Any} */
function laid(row, h, on, m) {
  const spell = row.sec === 'spells';
  if (!on && !spell) return h;
  if (/(^|[^!])armor:(?!none)/.test(m.if || '')) h = wear(bare(h), 'half-plate');
  const type = 'acid', at = h.bag?.items?.find((/** @type {Any} */ x) => ['main', 'both', 'armor'].includes(x.eq));
  if (at) at.att = true;
  const opts = { self: true, type, n: 1, ...(on?.pick ? { way: on.pick } : {}), ...(at ? { uid: at.uid } : {}) };
  h.state.act = [...(h.state.act || []), on?.act ? { id: on.act, src: 'act', left: '1 min', slot: 3, go: true, opts } : { id: row.rec.id, src: 'spell', left: '1 min', slot: Math.max(1, row.rec.lvl), go: true, opts }];
  return h;
}

/**
 * Пройти все прибавки раздела.
 * @param {(row: Any) => boolean} want
 * @returns {{key: string, k: string, if?: string, on?: string, out: Seen}[]}
 */
export function passAll(want) {
  const out = [];
  for (const row of appRows(B)) {
    if (row.sec === 'creatures' || !want(row)) continue;
    const rec = own(row), list = modsOf(rec);
    if (!list.length) continue;
    const who = heroes(row);
    for (const { arr, m, way, on } of list) {
      /** @type {Seen} */
      let best = 'нет героя';
      search: for (const h0 of who) for (const sc of scenes(laid(row, pick(rec, structuredClone(h0), way), on, m), m)) {
        if (!sc) continue;
        const o = twin(sc, arr, m);
        if (RANK[o] > RANK[best]) best = o;
        if (RANK[best] > 3) break search;
      }
      out.push({ key: row.key, k: m.k, ...(m.if ? { if: m.if } : {}), ...(on?.act ? { on: on.act } : {}), out: best });
    }
  }
  return out;
}
