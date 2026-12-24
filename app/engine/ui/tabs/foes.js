// ВРАГИ И ЗЕМЛИ следопыта: плитка на полке запасов «Персонажа» и окно (показ одобрен Алексеем 2026-12-24). Отметил, кого ищешь
// и где ты, — видно, каким броскам это помогает и насколько; нажатие бросает уже с этим. Что меняется, считает ядро
// (rollInfo с ответами yes), здесь только сравнение «было и стало». Смысл и знаки — ui/foes-lands.js.
import { el, btn, sayMarked } from './parts.js';
import { rollTile } from '../kit.js';
import { moreBtn } from '../buttons.js';
import { partHead } from '../heads.js';
import { signed } from '../words.js';
import { beingGlyph } from '../being-signs.js';
import { rollInfo } from '../../core/rolls.js';
import { SKILLS } from '../../format/dict.js';
import { featureText } from '../../../texts/ru/describe.js';
import { foesOf, foesName, landGlyph, landIn, low } from '../foes-lands.js';

/** Рисунок узлом. @param {string} html */
const pic = (html) => { const s = el('span'); s.innerHTML = html; return /** @type {Element} */ (s.firstElementChild); };

/**
 * Плитка на полке запасов «Персонажа» (character2.js): имя и знаки того, что внутри; врагов и земель нет — нет и плитки.
 * @param {any} ctx @returns {import('./character2.js').Stock | null}
 */
export function foeStock(ctx) {
  const x = foesOf(ctx.sheet);
  if (!x) return null;
  const signs = [...x.e.map((y) => pic(beingGlyph('', y.k))), ...(x.e.length && x.t.length ? [el('i')] : []), ...x.t.map((y) => pic(landGlyph(y.k)))];
  return { id: 'foes', n: foesName(x), left: 1, max: 1, signs, say: `${foesName(x)}: ${[...x.e, ...x.t].map((y) => y.n).join(', ')}. Открыть`, open: (c = ctx) => foeSheet(c) };
}

const TRAVEL = ['Отряд не вязнет в трудных местах', 'Отряд не заблудится, разве что собьёт магия', 'Вы замечаете опасность, даже когда заняты другим', 'В одиночку крадётесь обычным шагом', 'Еды находите вдвое больше', 'По следам узнаёте, сколько их, какие и когда прошли'];

/** Окно: кого вы изучили и где вы как дома. @param {any} ctx */
export function foeSheet(ctx) {
  const x = foesOf(ctx.sheet, ctx.hero), lvl = ctx.sheet.levels?.ranger || 0;
  if (!x) return;
  /** @type {import('../foes-lands.js').Fav | null} */
  let en = null;
  /** @type {import('../foes-lands.js').Fav | null} */
  let ln = null;
  ctx.drawer.push({
    title: foesName(x), sub: [x.e.length ? 'кого вы изучили' : '', x.t.length ? 'где вы как дома' : ''].filter(Boolean).join(' и '),
    body: (/** @type {HTMLElement} */ box) => {
      const root = el('div', 'fo-w'), out = el('div', 'fo-out');
      root.dataset.stay = '';
      out.setAttribute('aria-live', 'polite');
      /** @type {[string, HTMLElement][]} */
      const cells = [];
      /** @param {import('../foes-lands.js').Fav[]} list @param {(k: string) => string} glyph @param {(y: import('../foes-lands.js').Fav) => void} tap */
      const grid = (list, glyph, tap) => {
        const g = el('div', 'so-grid');
        g.append(...list.map((y) => {
          const b = btn('fo-it', () => { tap(y); draw(); });
          b.append(pic(glyph(y.k)), el('b', '', y.n));
          if (y.lang) b.append(el('small', '', /^язык/i.test(y.lang) ? low(y.lang) : `язык ${low(y.lang)}`));
          cells.push([y.id, b]);
          return b;
        }));
        return g;
      };
      const draw = () => {
        for (const [id, b] of cells) { const on = id === en?.id || id === ln?.id; b.classList.toggle('is-pick', on); b.setAttribute('aria-pressed', String(on)); }
        out.replaceChildren(...result(ctx, en, ln, x));
      };
      if (x.e.length) root.append(partHead('Кого ищете', { s: true, cls: 'ps-h' }), grid(x.e, (k) => beingGlyph('', k), (y) => { en = en === y ? null : y; }));
      if (x.t.length) root.append(partHead('Где вы сейчас', { s: true, cls: 'ps-h' }), grid(x.t, landGlyph, (y) => { ln = ln === y ? null : y; }));
      root.append(out);
      if (x.e.length && (ctx.sheet.feats || []).some((/** @type {any} */ f) => f.id === 'foe-slayer')) {
        const k = el('div', 'so-keep is-on');
        k.append(el('b', '', `В бою с ними: ${signed(ctx.sheet.mod?.wis ?? 0)} раз в ход`), el('span', '', 'К попаданию или к урону, на ваш выбор. Плитка «Убийца врагов» появится сама, когда ударите.'));
        root.append(k);
      }
      const e = x.e.length, t = x.t.length;
      const next = [lvl < 6 ? `на 6 уровне ещё ${e && t ? 'один враг и местность' : e ? 'один враг' : 'одна местность'}` : '', lvl < 10 && t ? 'на 10 уровне ещё одна местность' : '', lvl < 14 && e ? 'на 14 уровне ещё один враг' : ''].filter(Boolean);
      if (next.length) root.append(el('p', 'ps-note fo-next', `Дальше: ${next.join(', ')}.`));
      const text = ['favored-enemy', 'natural-explorer'].map((id) => { const f = (ctx.sheet.feats || []).find((/** @type {any} */ y) => y.id === id); return f ? featureText(f)?.f || '' : ''; }).filter(Boolean).join('\n');
      if (text) {
        const full = el('div'), more = moreBtn(() => { more.remove(); sayMarked(full, text); });
        root.append(full, more);
      }
      box.append(root);
      draw();
    },
  });
}

/**
 * Что даёт отмеченное: броски, которым помогает, «было и стало», и поход по своей местности.
 * @param {any} ctx @param {import('../foes-lands.js').Fav | null} en @param {import('../foes-lands.js').Fav | null} ln
 * @param {NonNullable<ReturnType<typeof foesOf>>} x @returns {HTMLElement[]}
 */
function result(ctx, en, ln, x) {
  if (!en && !ln) return [el('p', 'ps-note', `Отметьте, ${[x.e.length ? 'кого ищете' : '', x.t.length ? 'где вы сейчас' : ''].filter(Boolean).join(' и ')}. Здесь появятся броски, которым это помогает.`)];
  const yes = [...(en ? ['target:favored-enemy'] : []), ...(ln ? ['terrain:favored'] : [])], adv = ctx.adv ? { adv: ctx.adv } : {};
  const rows = Object.entries(SKILLS).filter(([, s]) => s.ab === 'int' || s.ab === 'wis')
    .map(([id, s]) => ({ id, s, a: rollInfo(ctx.sheet, { kind: 'skill', skill: id }), b: rollInfo(ctx.sheet, { kind: 'skill', skill: id, yes }) }))
    .filter((r) => r.a.mod !== r.b.mod || r.a.adv !== r.b.adv);
  /** @type {HTMLElement[]} */
  const out = [];
  /** @param {string} h @param {string} note @param {typeof rows} l */
  const part = (h, note, l) => {
    if (!l.length) return;
    out.push(partHead(h, { s: true, cls: 'ps-h' }));
    if (note) out.push(el('p', 'ps-note', note));
    const g = el('div', 'k-rolls is-two');
    g.append(...l.map((r) => rollTile('skill', r.s.n, r.b.mod, () => ctx.play({ t: 'roll.check', ab: r.s.ab, skill: r.id, yes, ...adv }),
      { prof: ctx.sheet.skills[r.id].prof, note: [r.b.mod > r.a.mod ? `было ${signed(r.a.mod)}` : '', r.b.adv > r.a.adv ? 'преимущество' : ''].filter(Boolean).join(', ') })));
    out.push(g);
  };
  const track = rows.filter((r) => r.id === 'survival'), mind = rows.filter((r) => r.s.ab === 'int' && (r.id !== 'investigation' || !en)), rest = rows.filter((r) => r.s.ab === 'wis' && r.id !== 'survival');
  if (en) {
    part(`Идёте по следу: ${low(en.n)}`, '', track);
    part('Вспоминаете, что о них знаете', 'Каким навыком, скажет мастер.', mind);
  }
  if (!ln) return out;
  part(en ? `Другое дело ${landIn(ln.k)}` : `Дело связано с местностью: вы ${landIn(ln.k)}`, en ? '' : 'Мастерство двойное в навыках, которыми вы владеете.', en ? rest : [...track, ...mind, ...rest]);
  const u = el('ul', 'so-ul');
  u.append(...TRAVEL.map((t) => el('li', '', t)));
  out.push(partHead(`Идёте ${landIn(ln.k)} час и дольше`, { s: true, cls: 'ps-h' }), u);
  return out;
}
