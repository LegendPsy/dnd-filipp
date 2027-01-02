// «Партия»: соратники, окно друга, «Что обо мне видит партия» и эффекты на карточках (Алексей 2026-12-26, показ одобрен).
//
// Себя в списке нет: свой лист и так перед глазами. Карточка показывает ровно то, что пришло, а пришло то, что друг открыл
// (core/see.js, store/party.js): закрытого здесь не бывает, и о том, что его закрыли, ничего не говорится.
//
// ЭФФЕКТ НА КАРТОЧКЕ. На экране лежат прежние карточки (shown), сервер принёс новые. Разница превращается в событие: ранили,
// вылечили, отравили. События играют по одному; каждое само меняет карточку на новую (turn), поэтому последний кадр равен листу.
// Карточку что-то закрыло — ждёт её событие, и только её: остальные карточки сразу новые. «Партия» не на экране — ничего не копится: открыли, и там уже новое.
// Новое событие: имя в kindOf, сцена в live/mates.js (SCENES). Без сцены карточка просто становится новой.

import { el, say } from './tabs/parts.js';
import { riskBtn, deedBtn } from './kit.js';
import { thingSheet } from './hand-over.js';
import { num } from './words.js';
import { descNames } from './desc.js';
import { tagEl, factBox } from './nums.js';
import { partHead } from './heads.js';
import { facePic, pickRow } from './rows.js';
import { optionPicker, doneBtn, setPicked } from './picks.js';
import { sureAsk } from './ask-box.js';
import { actsOf } from './drawer.js';
import { dressFacts } from './cards.js';
import { can } from './live/kit.js';
import { hidden } from './covers.js';
import { SCENES, mateRow } from './live/mates.js';
import { CONDITIONS } from '../format/dict.js';
import { seeOf, isHidden } from '../core/see.js';
import { showCode } from '../store/party.js';

/** Разделы «Что обо мне видит партия». */
const PARTS = [
  { id: 'fight', n: 'Бой', s: 'Хиты, состояния, эффекты' },
  { id: 'things', n: 'Вещи и деньги', s: 'КД, оружие, надетое, кошелёк' },
  { id: 'me', n: 'О герое', s: 'Языки' },
];
const COINS = /** @type {[string, string][]} */ ([['pp', 'Платина'], ['gp', 'Золото'], ['ep', 'Электрум'], ['sp', 'Серебро'], ['cp', 'Медь']]);
/** Столько событий подряд ещё смотрят; случилось больше сразу (огненный шар по всем) — остальные карточки просто новые. */
const IN_ROW = 3;

/** С каких пор нет связи: «21:40», вчера и раньше — день. @param {string} at */
export function since(at) {
  const d = new Date(at), today = new Date().toDateString() === d.toDateString();
  return today ? d.toLocaleTimeString('ru-RU', { hour: '2-digit', minute: '2-digit' }) : d.toLocaleDateString('ru-RU', { day: 'numeric', month: 'long' });
}

/** Лежит без сознания. @param {any} c карточка */
const isDown = (c) => !!c.hp && c.hp[1] > 0 && c.hp[0] <= 0;

/** Хиты того тела, в котором он сейчас: в облике ранят облик, а не его самого. @param {any} c @returns {number[] | undefined} */
const bodyHp = (c) => c.fhp || c.hp;

/** Что случилось с соратником между двумя карточками: имя сцены или ''. @param {any} a @param {any} b */
function kindOf(a, b) {
  // облик или новый уровень меняют хиты без всякой раны; «Бой» открыли или закрыли — это вообще не событие
  const x = bodyHp(a), y = bodyHp(b);
  if (x && y && a.form === b.form && !a.fhp === !b.fhp && x[1] === y[1]) {
    if (y[0] < x[0]) return 'hurt';
    if (y[0] > x[0]) return 'heal';
  }
  const [on] = condsOf(a, b);
  if (on) return on === CONDITIONS.poisoned ? 'sick' : 'cond';
  return condsOf(a, b)[1] ? 'uncond' : '';
}

/** Первое наложенное и первое прошедшее состояние; одно и то же истощение другой силы — одно событие. @param {any} a @param {any} b @returns {[string, string]} */
function condsOf(a, b) {
  if (!a.hp || !b.hp) return ['', '']; // «Бой» закрыт: состояний не видно, а не прошли
  const was = a.cond || [], now = b.cond || [], base = (/** @type {string} */ x) => x.replace(/ \d+$/, '');
  const power = (/** @type {string[]} */ l, /** @type {string} */ x) => Number(l.find((y) => base(y) === base(x))?.match(/\d+$/)?.[0] || 0);
  const on = now.filter((/** @type {string} */ x) => !was.includes(x) && (!was.some((/** @type {string} */ y) => base(y) === base(x)) || power(now, x) > power(was, x)));
  const off = was.filter((/** @type {string} */ x) => !now.includes(x) && (!now.some((/** @type {string} */ y) => base(y) === base(x)) || power(now, x) < power(was, x)));
  return [on.includes(CONDITIONS.poisoned) ? CONDITIONS.poisoned : on[0] || '', off[0] || ''];
}

/**
 * @typedef {import('../store/party.js').Member} Member
 * @param {Object} o
 * @param {HTMLElement} o.app @param {any} o.ctx @param {boolean} o.readonly  просто смотрят
 * @param {() => import('../store/party.js').Party | null | undefined} o.party
 * @param {() => any} o.card   своя карточка, какой её видят другие
 * @param {(m: Member) => string | undefined} o.face   маленький портрет соратника
 * @param {(seat: string) => Promise<string>} o.drop   убрать из партии; '' или почему не вышло
 * @param {() => void} o.redraw   нарисовать «Партию» заново
 */
export function mountMates(o) {
  const { app, ctx } = o;
  /** Карточки, которые сейчас на экране. @type {Map<string, any>} */
  const shown = new Map();
  let playing = false, row = 0;

  /** Прежний сервер мест не знает: тогда по порядку. @param {Member} m */
  const keyOf = (m) => m.seat ?? `i${o.party()?.members.indexOf(m)}`;
  const others = () => (o.party()?.members || []).filter((m) => !m.me);
  const mate = (/** @type {string} */ key) => others().find((m) => keyOf(m) === key);

  // ── карточка ──

  /** Хиты: полоса и числа; в облике это хиты облика, а свои строкой под ними. @param {any} c */
  function hpLine(c) {
    const [cur, max, temp] = /** @type {number[]} */ (bodyHp(c));
    const box = el('div', 'party-hp'), fill = el('i', 'party-hp-f'), v = el('div', 'party-hp-v');
    fill.style.width = `${max ? Math.max(0, Math.min(1, cur / max)) * 100 : 0}%`;
    box.append(fill);
    v.append(el('b', '', String(cur)), el('small', '', ` из ${max}${temp ? `, временные ${temp}` : ''}`));
    if (c.fhp) return [box, v, el('div', 'party-hp-v party-hp-own', `свои ${c.hp[0]} из ${c.hp[1]}`)];
    return [box, v];
  }
  /** Что с ним и что на нём; метка нажимается, если у неё есть правило. @param {any} c @param {boolean} [tap] */
  function tagsOf(c, tap = true) {
    const tags = el('div', 'party-tags');
    const add = (/** @type {string} */ x, /** @type {string | undefined} */ ref = undefined) => tags.append(tagEl(x, tap ? ref : undefined, 'party-tag'));
    const rule = (/** @type {string} */ x) => descNames().get(x.toLowerCase());
    if (c.down === 'dead') add('Герой мёртв');
    else if (isDown(c)) {
      if (!(c.cond || []).includes(CONDITIONS.unconscious)) add('Без сознания', 'cond:unconscious');
      if (c.down === 'stable') add('Состояние стабильно');
    }
    if (c.form) add(`В облике: ${c.form}`);
    if (c.conc) add(typeof c.conc === 'string' ? `Концентрация: ${c.conc}` : 'Концентрация', rule(typeof c.conc === 'string' ? c.conc : 'концентрация'));
    for (const x of c.cond || []) add(x, rule(x));
    for (const e of c.eff || []) add(e.by ? `${e.n} · ${e.by}` : e.n, rule(e.n));
    return tags.childElementCount ? tags : null;
  }
  const who = (/** @type {any} */ c) => [c.cls, c.race].filter(Boolean).join(' · ');
  const offWords = (/** @type {Member} */ m) => (m.off ? `нет связи с ${since(m.off)}` : '');

  /** Карточка соратника (ПЛ-22). @param {any} c @param {{key?: string, face?: string, off?: string, tap?: () => void}} [x] */
  function rowOf(c, x = {}) {
    const r = el('div', 'party-m' + (isDown(c) ? ' is-down' : ''));
    if (x.key !== undefined) r.dataset.seat = x.key;
    const pic = facePic(x.face, c.n || '?');
    pic.classList.add('party-pic');
    if (c.ac !== undefined) {
      const ac = el('span', 'party-ac');
      ac.setAttribute('aria-label', `Класс доспеха ${c.ac}`);
      ac.append(el('b', '', String(c.ac)));
      pic.append(ac);
    }
    const t = el('div', 'party-m-t');
    t.append(el('div', 'party-m-n', c.n || 'Герой'), el('div', 'party-m-s', who(c)));
    if (c.hp) t.append(...hpLine(c));
    const tags = tagsOf(c, !!x.tap);
    if (tags) t.append(tags);
    if (x.off) t.append(el('div', 'party-m-at', x.off));
    r.append(pic, t);
    const { tap } = x;
    if (tap) {
      r.classList.add('is-go');
      r.setAttribute('role', 'button');
      r.tabIndex = 0;
      r.addEventListener('click', (e) => { if (!(e.target instanceof Element && e.target.closest('.tag.is-tap'))) tap(); });
      r.addEventListener('keydown', (e) => { if (e.target === r && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); tap(); } });
    }
    return r;
  }
  /** @param {Member} m */
  const mateEl = (m) => rowOf(shown.get(keyOf(m)), { key: keyOf(m), face: o.face(m), off: offWords(m), tap: () => mateSheet(keyOf(m)) });

  /** Раздел «Соратники». @param {HTMLElement} body */
  function draw(body) {
    const sec = el('section', 'party-sec party-team'), list = others(), keep = new Map(shown);
    shown.clear();
    for (const m of list) {
      const a = keep.get(keyOf(m)), b = m.card || {};
      // его событие ещё не сыграно — на его карточке пока прежнее; чужое событие ему не помеха
      shown.set(keyOf(m), a && waits(a, b) ? a : b);
    }
    if (list.length || o.readonly) sec.append(partHead('Соратники'));
    for (const m of list) sec.append(mateEl(m));
    if (!list.length && o.readonly) sec.append(el('p', 'party-empty', 'Пока здесь только вы.'));
    if (!o.readonly) {
      const see = seeOf(ctx.hero), on = PARTS.filter((p) => see[/** @type {'fight'} */ (p.id)]).map((p) => (p.id === 'fight' ? 'бой' : p.n.toLowerCase()));
      sec.append(pickRow('Что обо мне видит партия', on.length ? `видно: ${on.join(', ')}` : 'только имя, раса, класс и уровень', () => seeSheet(), { go: true, cls: 'party-see' }));
    }
    body.append(sec);
  }

  // ── очередь событий ──

  /** Случилось то, что ещё сыграют. @param {any} a на карточке сейчас @param {any} b пришло */
  const waits = (a, b) => can() && !!SCENES[kindOf(a, b)];

  /** Первое, что ещё не показано: сначала на карточках, которые ничто не закрывает. @returns {(import('./live/mates-kit.js').MateEvent & {turn: () => void}) | null} */
  function next() {
    const all = others().filter((m) => { const a = shown.get(keyOf(m)); return a && waits(a, m.card || {}); });
    const m = all.find((x) => open(keyOf(x))) || all[0];
    if (!m) return null;
    const key = keyOf(m), a = shown.get(key), b = m.card || {}, kind = kindOf(a, b);
    if (kind === 'hurt' || kind === 'heal') {
      return { kind, seat: key, a: bodyHp(a), b: bodyHp(b), turn: () => put(key, { hp: b.hp, down: b.down, ...(b.fhp ? { fhp: b.fhp } : {}) }) };
    }
    // наложенное прибавляется к тому, что было: прошедшее уйдёт своей сценой
    const [on, off] = condsOf(a, b), base = (/** @type {string} */ x) => x.replace(/ \d+$/, '');
    const gone = (a.cond || []).filter((/** @type {string} */ x) => !(b.cond || []).includes(x) && base(x) !== base(on));
    return { kind, seat: key, n: on || off, turn: () => put(key, { cond: on ? [...(b.cond || []), ...gone] : b.cond }) };
  }
  /** На карточке новое. @param {string} key @param {any} part */
  function put(key, part) {
    const m = mate(key);
    shown.set(key, { ...shown.get(key), ...part });
    if (m) mateRow(app, key)?.replaceWith(mateEl(m));
  }
  /** Карточка на экране, и её ничто не закрывает. @param {string} key */
  const open = (key) => { const r = mateRow(app, key); return !!r?.getClientRects().length && !hidden(app, r); };
  /** Карточка видна, а не прокручена за край. @param {string} key */
  const inView = (key) => {
    const r = mateRow(app, key)?.getBoundingClientRect(), box = app.getBoundingClientRect();
    return !!r && r.bottom > box.top + 40 && r.top < box.bottom - 40;
  };

  /**
   * Сыграть то, что не показано. @returns {'none' | 'wait' | 'play'} none — показывать нечего; wait — сейчас нельзя (что-то
   * открыто поверх), спросить позже; play — играет, когда кончит, «Партия» нарисуется заново сама
   */
  function step() {
    if (playing) return 'play';
    const e = next();
    if (!e) { row = 0; return 'none'; }
    if (!open(e.seat) || app.querySelector('.live-fx')) return 'wait';
    if (row >= IN_ROW || !inView(e.seat)) { row = 0; shown.clear(); return 'none'; }
    row++;
    playing = true;
    let turned = false, over = false;
    const turn = () => { if (!turned) { turned = true; e.turn(); } };
    const done = () => {
      if (over) return;
      over = true;
      clearTimeout(late);
      turn();
      playing = false;
      if (!next()) row = 0; // показали всё: следующее событие начнёт новый ряд
      o.redraw();
    };
    const late = setTimeout(done, 5000);
    try { SCENES[e.kind](app, e, { turn, done }); } catch (err) { console.error(err); done(); }
    return 'play';
  }

  // ── окна ──

  /** Открытое окно друга. @type {{key: string, title: string, seen: string, paint: () => void} | null} */
  let page = null;
  /** @param {string} key */
  function mateSheet(key) {
    const paint = () => {
      const m = mate(key), c = m?.card;
      if (!m || !c) { ctx.drawer.hide(); return; }
      page = { key, title: c.n || 'Герой', seen: JSON.stringify(m), paint };
      ctx.drawer.show({
        title: c.n || 'Герой', sub: who(c), mate: key,
        body: (/** @type {HTMLElement} */ box) => {
          if (m.off) say(box, `Нет связи с ${since(m.off)}. Показано, что было тогда.`);
          const top = el('div', 'party-m-t party-top');
          if (c.hp) top.append(...hpLine(c));
          const tags = tagsOf(c);
          if (tags) top.append(tags);
          if (top.childElementCount) box.append(top);
          thingsIn(box, c);
          meIn(box, c);
          if (!c.hp && !c.money && !c.langs) say(box, 'Это всё, что герой показывает партии.');
          if (o.readonly || !m.seat) return;
          const { seat } = m, hand = ctx.partyHand?.();
          if (hand?.mates.length) actsOf(box).append(deedBtn('Передать вещь', () => thingSheet(ctx, m, hand), 'hand-pick'));
          const out = riskBtn('Убрать из партии', () => sureAsk(out, {
            title: 'Убрать из партии?', sub: c.n, yes: 'Убрать',
            text: `Для тех, кто больше не играет. Герой пропадёт из списка у всех, но сам останется цел. Вернуться он сможет по коду ${showCode(o.party()?.code || '')}. Чтобы не смог, нажмите потом «Код» и «Новый код партии».`,
            run: async () => {
              const why = await o.drop(seat);
              if (why) out.textContent = why; else ctx.drawer.hide();
            },
          }), 'party-leave');
          box.append(out);
        },
      });
    };
    paint();
  }
  /** @param {HTMLElement} box @param {any} c */
  function thingsIn(box, c) {
    if (!c.money && !c.hands && !c.worn) return;
    const coins = COINS.filter(([k]) => c.money?.[k]);
    /** @type {[string, string][]} */
    const facts = coins.map(([k, n]) => [n, num(c.money[k])]);
    if (c.ac !== undefined) facts.unshift(['КД', String(c.ac)]);
    if (!coins.length) facts.push(['Кошелёк', 'пусто']);
    box.append(partHead('Вещи и деньги'), factBox(facts));
    if (c.hands?.length) say(box, `В руках и к бою: ${c.hands.join(', ')}.`);
    if (c.worn?.length) say(box, `Надето: ${c.worn.join(', ')}.`);
  }
  /** @param {HTMLElement} box @param {any} c */
  function meIn(box, c) {
    if (!c.langs && !c.look) return;
    box.append(partHead('О герое'));
    if (c.langs) say(box, `Языки: ${c.langs.join(', ')}.`);
    if (c.look) say(box, c.look);
  }

  function seeSheet() {
    ctx.drawer.show({
      title: 'Что обо мне видит партия', stay: 'отметки ставят подряд',
      body: (/** @type {HTMLElement} */ box) => {
        const as = el('div', 'party-as');
        const paint = () => {
          const c = o.card();
          as.replaceChildren(partHead('Так вас видят другие'), rowOf(c, { face: ctx.hero.who?.portrait }));
          thingsIn(as, c);
          meIn(as, c);
          dressFacts(as); // окно уже одето, а это нарисовано после нажатия
        };
        const on = () => { const see = seeOf(ctx.hero); return PARTS.map((p) => p.id).filter((k) => see[/** @type {'fight'} */ (k)]); };
        box.append(optionPicker(ctx, 'party.see', PARTS, on(), (k) => {
          ctx.partySee({ see: { [k]: !on().includes(k) } });
          paint();
          o.redraw();
          return on();
        }));
        paint();
        box.append(as);
        say(box, 'Закрытое партии не отправляется вообще: в вашей карточке друзья этих строк не увидят.');
        actsOf(box).append(doneBtn(ctx));
      },
    });
  }

  return {
    draw, step, mateSheet, seeSheet,
    /** «Партию» открыли заново: прежнего на экране не было, играть нечего. */
    reset() { if (!playing) { shown.clear(); row = 0; } },
    /** На карточках ещё прежнее: событие ждёт своей очереди. */
    get behind() { return !playing && !!next(); },
    /** Открыто окно друга, а у него новое: показать. */
    fresh() {
      if (!page || !ctx.drawer.open || ctx.drawer.spec?.mate !== page.key) { page = null; return; }
      if (app.querySelector('.app-notice:not(.is-off)')) return; // задан вопрос
      if (JSON.stringify(mate(page.key)) !== page.seen) page.paint();
    },
  };
}

/**
 * Строка «Партии не показывать» в карточке вещи и в панели эффекта: спрятанное не уходит партии, даже когда раздел открыт.
 * @param {any} ctx @param {string} key core/see.js: itemKey, actKey @returns {HTMLElement | null} null — партии нет или просто смотрят
 */
export function hideRow(ctx, key) {
  if (!ctx.partyHides?.()) return null;
  const thing = key.startsWith('item:');
  const words = () => (thing && !seeOf(ctx.hero).things ? 'вещи и деньги сейчас и так закрыты' : thing ? 'ни саму вещь, ни то, что она даёт' : 'друзья не узнают, что это на вас');
  const b = pickRow('Партии не показывать', words(), () => {
    const on = !isHidden(ctx.hero, key);
    ctx.partySee({ hide: { [key]: on } });
    setPicked(b, on);
  }, { cls: 'party-hide' });
  setPicked(b, isHidden(ctx.hero, key));
  return b;
}
