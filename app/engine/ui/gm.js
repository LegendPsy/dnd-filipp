// «МАСТЕР РАЗРЕШИЛ» («Настройки»): чем этот герой по слову мастера отличается от книги (Алексей 2026-12-27: «пройтись по
// всем характеристикам и вписать любые владения… не ломая дизайн-систему»). Показ и «да»: память проекта, app-gm-allows.
//
// Раздел за дверью: девять строк, в каждой сказано, что мастер решил иначе. Внутри — всё, чем вообще владеют, плитками списка
// выбора; нажал, и плитка сменила слово: «мастер разрешил», «мастер забрал», «по правилам». Числа — счётом «− 16 +».
// Девятая строка, «Второй класс». РАЗРЕШИТЬ И ВЗЯТЬ — ОДНО ДЕЛО (Алексей 2027-01-02: «нахрена это разрешение ты берёшь,
// если ты не берёшь сам класс?»). Раньше здесь ставилась галочка «Бард» и ни слова о том, что уровня барда у героя нет.
// Теперь нажали на класс — и сразу решают, какой уровень ему отдать: новый или последний взятый (что уйдёт и что придёт,
// сказано до нажатия), и открывается окно уровня с этим классом (ui/level.js). Само разрешение пишется по пути.
// Собрано из готовых деталей каталога (дверь, строка, плитка выбора, шаг, поле), своего вида у окна нет.
//
// Что положено по книге и что меняется, решает ядро (core/gm.js): окно только спрашивает его и показывает ответ.
import * as D from '../format/dict.js';
import { gmNow, OWN_N_MAX } from '../format/gm.js';
import { mayTake } from '../format/allow.js';
import { gmView } from '../core/gm.js';
import { el } from './tabs/parts.js';
import { stepBtn, addBtn, riskBtn, linkBtn } from './kit.js';
import { doorBtn } from './door.js';
import { lineIcon } from './icons.js';
import { pickRow, rowList, workRow } from './rows.js';
import { lvlTitle, pickList, setHint, setPicked } from './picks.js';
import { tileEl, tileOf } from './tile.js';
import { partHead } from './heads.js';
import { textField } from './fields.js';
import { sureAsk } from './ask-box.js';
import { signed, plural } from './words.js';
import { PROF_CAT } from './tabs/character.js';
import { levelerOf } from './level.js';
import { stepWords } from './level-words.js';
import { stairs } from './path.js';

/** @typedef {ReturnType<typeof gmView>} View */
/** @typedef {import('../core/gm.js').GmDiff} Diff */
/** Страница раздела: герой глазами мастера, команда ядру (отвечает, о чём решили; null — отказ, он сказан словами), и что обновить после неё. @typedef {{ctx: any, view: View, room: HTMLElement, send: (cmd: {k: string, id: string, v: number}) => string | null, paints: Set<() => void>}} Page */

const TAP = 'Нажмите, чтобы разрешить или забрать.';
/** Разделы: ключ, имя, подсказка под названием. @type {[string, string, string][]} */
const PARTS = [
  ['ab', 'Характеристики', 'Сколько мастер прибавил или убавил.'],
  ['save', 'Спасброски', TAP],
  ['skill', 'Навыки', 'По кругу: владеет, компетентность, нет.'],
  ['weapon', 'Оружие', TAP],
  ['armor', 'Доспехи', TAP],
  ['tool', 'Инструменты', TAP],
  ['lang', 'Языки', TAP],
  ['spell', 'Заклинания', 'Нажмите, чтобы добавить или убрать.'],
  ['cls', 'Второй класс', 'Нажмите на класс и сразу возьмите его уровень.'],
];
/** Виды инструментов: группа, свёрнутая под своим именем. @type {Record<string, string>} */
const TOOLS = { music: 'Музыкальные', artisan: 'Ремесленные', kit: 'Наборы', thieves: 'Наборы', gaming: 'Игры', vehicle: 'Транспорт' };
/** Языки в книге игрока двумя таблицами: обычные и редкие; остальное — из других книг. */
const LANG_COMMON = 8, LANG_RARE = 16;

const byName = (/** @type {{n: string}} */ a, /** @type {{n: string}} */ b) => a.n.localeCompare(b.n, 'ru');

/** Имя того, о чём решает мастер. @param {any} ctx @param {string} k @param {string} id @returns {string} */
export function gmName(ctx, k, id) {
  if (k === 'ab' || k === 'save') return /** @type {any} */ (D.ABILITY_NAMES)[id];
  if (k === 'skill') return D.SKILLS[id].n;
  if (k === 'lang') return D.LANGS[id];
  if (k === 'num') return D.GM_NUMS[id].n;
  if (k === 'spell') return ctx.rules.spells.get(id)?.n || id;
  if (k === 'cls') return ctx.rules.classes.get(id)?.n || id;
  return PROF_CAT[id] || ctx.rules.items.get(id)?.n || id;
}

/** Отличия героя от книги; решений нет — и считать нечего. @param {any} ctx @returns {Diff[]} */
const diffs = (ctx) => (ctx.hero.build.gm?.length ? gmView(ctx.hero, ctx.rules).list : []);
const inPart = (/** @type {string} */ p) => (/** @type {Diff} */ d) => d.k === p || (p === 'ab' && d.k === 'num');

/** Классы, как если бы второй класс за столом уже брали: чего не хватает каждому. @param {any} ctx */
const classesOf = (ctx) => levelerOf(ctx.rules).classes({ ...ctx.hero, house: { ...ctx.hero.house, opt: { ...ctx.hero.house?.opt, multi: true } } });
/** Классы, которые мастер разрешил, а уровня у героя в них ещё нет. @param {any} ctx @returns {string[]} */
const untaken = (ctx) => [...gmNow(ctx.hero.build.gm).values()].filter((g) => g.k === 'cls' && g.v > 0 && !ctx.sheet.levels?.[g.id]).map((g) => g.id);

/** Что мастер решил в разделе, словами: «Разрешил: Лютня, Флейта». @param {any} ctx @param {string} p @param {Diff[]} all @returns {string[]} */
function partSay(ctx, p, all) {
  /** @type {string[]} */
  const yes = [], no = [];
  for (const d of all.filter(inPart(p))) {
    const n = gmName(ctx, d.k, d.id), up = d.now > d.was;
    const say = p === 'ab' ? `${n} ${signed(d.now - d.was)}` : d.now === 2 ? (d.was ? `компетентность (${n})` : `${n} с компетентностью`) : d.was === 2 && d.now ? `компетентность (${n})` : n;
    (up ? yes : no).push(say);
  }
  return [
    ...(yes.length ? [`${p === 'ab' ? 'Прибавил' : 'Разрешил'}: ${yes.join(', ')}`] : []),
    ...(no.length ? [`${p === 'ab' ? 'Убавил' : 'Забрал'}: ${no.join(', ')}`] : []),
  ];
}

/** Строка для окон, где владения перечислены: что из этого не по книге. Нечего сказать — null. @param {any} ctx @param {string} k */
export function gmFoot(ctx, k) {
  const say = partSay(ctx, k, ctx.sheet.gm || []);
  return say.length ? el('p', 'drawer-foot gm-diff', `Мастер решил иначе, чем в книге. ${say.join('. ')}.`) : null;
}

const doorSay = (/** @type {any} */ ctx) => { const n = diffs(ctx).length; return n ? `${n} ${plural(n, 'отличие', 'отличия', 'отличий')} от правил` : 'Сейчас всё по правилам'; };

/** Дверь в «Настройках». @param {any} ctx */
export function gmDoor(ctx) {
  const ic = el('span'), s = el('span', '', doorSay(ctx));
  ic.append(lineIcon('by-dm'));
  return doorBtn({ id: 'gm', ic, n: 'Мастер разрешил', s }, () => gmSheet(ctx, () => { s.textContent = doorSay(ctx); }));
}

/** Разделы: что в каждом решил мастер. @param {any} ctx @param {() => void} after дверь обновит свою подпись */
function gmSheet(ctx, after) {
  ctx.drawer.push({
    title: 'Мастер разрешил', sub: 'только для этого героя',
    body: (/** @type {HTMLElement} */ box) => {
      const rows = rowList(), foot = el('div', 'gm-foot');
      const draw = () => {
        const all = diffs(ctx);
        rows.replaceChildren(...PARTS.map(([p, n, hint]) => {
          const say = partSay(ctx, p, all);
          if (p === 'cls' && untaken(ctx).length) say.push('Уровень ещё не взят');
          const r = pickRow(n, say.length ? say : 'По правилам', () => partSheet(ctx, p, n, hint, draw), { go: true });
          r.dataset.gm = p;
          r.classList.toggle('is-on', say.length > 0);
          return r;
        }));
        foot.replaceChildren();
        if (all.length) {
          const b = riskBtn('Вернуть всё по правилам', () => sureAsk(b, {
            title: 'Вернуть всё по правилам?', text: 'Всё, что отмечено здесь, уйдёт. Остальной герой не изменится.', yes: 'Вернуть',
            run: () => { if (!ctx.play({ t: 'gm.reset' }).no) { ctx.redraw(); draw(); } },
          }));
          foot.append(b);
        }
        after();
      };
      box.append(el('p', 'drawer-text', 'Откройте раздел и отметьте, что мастер решил иначе, чем в книге.'), rows, foot);
      draw();
    },
  });
}

/** Слово на плитке: по книге или нет. @param {string} k @param {{now: number, was: number}} s */
function tileSay(k, { now, was }) {
  if (k === 'skill') {
    const w = ['', 'владеет', 'компетентность'][now];
    return now === was ? w : now > was ? `${w} · мастер разрешил` : now ? `${w} · решил мастер` : 'мастер забрал';
  }
  return now === was ? (now ? 'по правилам' : '') : now ? 'мастер разрешил' : 'мастер забрал';
}

/** Плитка владения: нажатие меняет ступень на месте. @param {Page} pg @param {string} k @param {string} id @param {string} [none] что стоит под именем, пока решения нет @returns {import('./picks.js').Pick} */
function flagTile(pg, k, id, none = '') {
  const n = gmName(pg.ctx, k, id), top = k === 'skill' ? 3 : 2;
  const say = () => tileSay(k, pg.view.state(k, id)) || none;
  const t = tileEl(tileOf(pg.ctx, { kind: 'opt', id, n, gist: say() }), () => pg.send({ k, id, v: (pg.view.state(k, id).now + 1) % top }));
  const paint = () => {
    const s = pg.view.state(k, id);
    setHint(t, say());
    setPicked(t, s.now > 0);
    t.classList.toggle('gm-diff', s.now !== s.was);
  };
  t.dataset.id = id;
  paint();
  pg.paints.add(paint);
  return { el: t, n };
}

/** Черты и компетентность, которые держались на том, что мастер забрал. @param {Page} pg */
function leanSay(pg) {
  const { lost, idle } = pg.view;
  return [
    ...lost.map((f) => `Черта «${f.n}» требует того, чего у героя теперь нет. По книге она не действует, пока требование снова не выполнено: спросите мастера.`),
    ...(idle.length ? [`Компетентность удваивает владение, а его нет: ${idle.map((id) => D.SKILLS[id].n).join(', ')}.`] : []),
  ];
}

/** Один раздел. @param {any} ctx @param {string} p @param {string} title @param {string} hint @param {() => void} after */
function partSheet(ctx, p, title, hint, after) {
  ctx.drawer.push({
    title, sub: hint,
    body: (/** @type {HTMLElement} */ box) => {
      const note = el('p', 'pt-note'), room = el('div'), lean = el('div', 'gm-lean');
      note.setAttribute('role', 'status');
      /** @type {Page} */
      const pg = { ctx, room, view: gmView(ctx.hero, ctx.rules), paints: new Set(), send: (cmd) => {
        const r = ctx.play({ t: 'gm.set', ...cmd });
        note.textContent = r.no ? r.no.n : '';
        note.hidden = !r.no;
        if (r.no) return null;
        ctx.redraw();
        pg.view = gmView(ctx.hero, ctx.rules);
        for (const f of pg.paints) f();
        after();
        return r.out.gm;
      } };
      const say = () => lean.replaceChildren(...leanSay(pg).map((t) => el('p', 'drawer-text', t)));
      note.hidden = true;
      box.append(note, room, lean);
      PAGE[p](pg);
      say();
      pg.paints.add(say);
    },
  });
}

/** Что внутри раздела. @type {Record<string, (pg: Page) => void>} */
const PAGE = {
  ab: abPage,
  save: (pg) => void pg.room.append(pickList('gm.save', D.ABILITIES.map((a) => flagTile(pg, 'save', a)), { find: false })),
  armor: (pg) => void pg.room.append(pickList('gm.armor', D.GM_ARMOR.map((a) => flagTile(pg, 'armor', a)), { find: false })),
  // подряд, как на листе: по характеристикам, без заголовков, всё на одном экране
  skill: (pg) => void pg.room.append(pickList('gm.skill', D.ABILITIES.flatMap((a) => Object.keys(D.SKILLS).filter((s) => D.SKILLS[s].ab === a)).map((s) => flagTile(pg, 'skill', s)), { find: false })),
  weapon: weaponPage,
  tool: (pg) => toolPage(pg),
  spell: spellPage,
  cls: (pg) => secondPage(pg),
  lang: (pg) => {
    const has = new Set([...pg.view.have('lang'), ...pg.view.list.filter((d) => d.k === 'lang').map((d) => d.id)]);
    pg.room.append(pickList('gm.lang', Object.keys(D.LANGS).map((id, i) => ({ ...flagTile(pg, 'lang', id), g: has.has(id) ? 'on' : i < LANG_COMMON ? 'a' : i < LANG_RARE ? 'b' : 'c' })), {
      find: 'Найти язык', groups: [{ key: 'on', title: 'Владеет', bare: true }, { key: 'a', title: 'Обычные', bare: true }, { key: 'b', title: 'Редкие', fold: true }, { key: 'c', title: 'Остальные', fold: true }],
    }));
  },
};

/** Второй класс: все, кого у героя ещё нет; взятые по разрешению — ниже, разрешение можно забрать. @param {Page} pg */
function secondPage(pg) {
  const { ctx } = pg, had = ctx.sheet.levels || {}, all = classesOf(ctx), wait = new Set(untaken(ctx));
  if (all.off === 'own' && all.ownWhy) pg.room.append(el('p', 'drawer-text', all.ownWhy));
  const picks = all.filter((o) => !had[o.id]).map((o) => {
    const t = tileEl(tileOf(ctx, { kind: 'opt', id: o.id, n: o.n, gist: wait.has(o.id) ? 'разрешён, не взят' : o.lack || (o.gm ? '' : 'характеристик хватает') }), () => secondTake(ctx, o));
    t.dataset.id = o.id;
    return { el: t, n: o.n, g: 'new' };
  });
  const mine = [...gmNow(ctx.hero.build.gm).values()].filter((g) => g.k === 'cls' && g.v > 0 && had[g.id]).map((g) => ({ ...flagTile(pg, 'cls', g.id), g: 'own' }));
  pg.room.append(pickList('gm.cls', [...picks, ...mine], { find: false, groups: [{ key: 'new', title: 'Взять второй класс', bare: true }, { key: 'own', title: 'Взяты по слову мастера', bare: true }] }));
}

/** Через запятую, с маленькой буквы внутри строки. @param {string[]} a */
const inLine = (a) => a.map((x, i) => (i ? x.charAt(0).toLowerCase() + x.slice(1) : x)).join(', ');

/** Какой уровень отдать второму классу. Выбирать не из чего — сразу окно уровня. @param {any} ctx @param {{id: string, n: string, gm?: string}} o */
function secondTake(ctx, o) {
  const L = levelerOf(ctx.rules), lv = ctx.hero.build.lv, lvl = lv.length, name = (/** @type {string} */ id) => gmName(ctx, 'cls', id);
  /** Освободить уровень, если его переделывают, и открыть окно с этим классом: слово мастера запишется с уровнем. @param {boolean} redo */
  const take = (redo) => {
    if (ctx.hero.house?.opt?.multi !== true && ctx.play({ t: 'house.set', opt: 'multi', on: true }).no) return;
    if (redo) { if (ctx.play({ t: 'level.down' }).no) return; ctx.levelUndone?.(); }
    ctx.redraw();
    ctx.level(null, 0, o.id);
  };
  if (lvl < 2 && o.gm !== 'gave') { take(false); return; }
  /** «Следопыт 1, бард 1». @param {any[]} list классы уровней */
  const sum = (list) => inLine(Object.entries(list.reduce((/** @type {Record<string, number>} */ m, c) => ({ ...m, [c]: (m[c] || 0) + 1 }), {})).map(([c, k]) => `${name(c)} ${k}`));
  const had = lv.map((/** @type {any} */ e) => e.cls);
  /** Что даст уровень этого класса герою h. @param {any} h */
  const gives = (h) => {
    const d = L.start(h, o.id);
    return inLine([...(L.diff(h, d)?.feats || []).map((f) => f.n), ...L.questions(h, d).filter((q) => q.kind === 'pick' && q.data?.from?.spells).map((q) => `${stepWords(q).short}: ${q.n}`)]);
  };
  ctx.drawer.push({
    title: o.n, sub: 'Какой уровень ему отдать?',
    body: (/** @type {HTMLElement} */ box) => {
      const rows = rowList();
      if (lvl > 1) {
        const last = stairs(ctx)[lvl - 1], before = { ...ctx.hero, build: { ...ctx.hero.build, lv: lv.slice(0, -1) } };
        const gone = inLine([...last.feats.map((f) => f.n), ...last.picks.flatMap((p) => p.xs.map((x) => x.n))]);
        const a = pickRow(`Переделать ${lvl} уровень`, [`Станет: ${sum([...had.slice(0, -1), o.id])}`, `Уйдёт: ${gone || 'хиты этого уровня'}`, `Придёт: ${gives(before)}`], () => take(true), { go: true });
        a.dataset.take = 'redo';
        rows.append(a);
      }
      if (lvl < 20) {
        const b = pickRow(`Взять новый, ${lvl + 1} уровень`, [`Станет: ${sum([...had, o.id])}`, `Придёт: ${gives(ctx.hero)}`], () => take(false), { go: true });
        b.dataset.take = 'new';
        rows.append(b);
      }
      box.append(rows);
      if (o.gm === 'gave') box.append(linkBtn('Забрать разрешение', () => { if (!ctx.play({ t: 'gm.set', k: 'cls', id: o.id, v: 0 }).no) { ctx.redraw(); ctx.drawer.hide(); } }, 'lv-link'));
    },
  });
}

/** Своё или спорное: им герой владеет сейчас или владел бы по книге. @param {Page} pg @param {string} k @param {string} id */
const about = (pg, k, id) => { const s = pg.view.state(k, id); return s.now > 0 || s.was > 0; };

/** Оружие: сразу целиком, а то, чем герой целиком не владеет, — по одному. @param {Page} pg */
function weaponPage(pg) {
  const draw = () => {
    pg.paints.clear();
    const cats = ['simple', 'martial'], whole = (/** @type {string} */ c) => pg.view.state('weapon', c).now > 0;
    /** @type {any[]} */
    const items = [...pg.ctx.rules.items.values()]; // закон находки: здесь названия видов оружия из книги игрока, а не вещи в сумку
    const one = items.filter((i) => i.cat === 'weapon' && i.book === 'phb' && cats.includes(i.weapon?.cat) && !whole(i.weapon.cat)).sort(byName);
    pg.room.replaceChildren(pickList('gm.weapon', [
      ...cats.map((c) => ({ ...flagTile(pg, 'weapon', c), g: 'cat' })),
      ...one.map((i) => ({ ...flagTile(pg, 'weapon', i.id), g: about(pg, 'weapon', i.id) ? 'on' : i.weapon.cat })),
    ], { find: false, groups: [{ key: 'cat', title: 'Сразу целиком', bare: true }, { key: 'on', title: 'Отдельное оружие', bare: true }, { key: 'simple', title: 'Простое по одному', fold: true }, { key: 'martial', title: 'Воинское по одному', fold: true }] }));
    // простое или воинское целиком включили или забрали: список «по одному» под ним другой
    const now = cats.map(whole).join();
    pg.paints.add(() => { if (cats.map(whole).join() !== now) draw(); });
  };
  draw();
}

/** Инструменты: свои сверху, остальные по видам, и поле для того, чего в книге нет. @param {Page} pg @param {string} [show] к чему подвинуть список */
function toolPage(pg, show) {
  pg.paints.clear();
  /** @type {any[]} */
  const items = [...pg.ctx.rules.items.values()]; // закон находки: виды владений из книги игрока, а не вещи в сумку
  const all = items.filter((i) => i.cat === 'tool' && TOOLS[i.kind] && (i.book === 'phb' || about(pg, 'tool', i.id))).sort(byName);
  // названное игроком: своего места в книге у него нет
  const own = [...new Set([...pg.view.have('tool'), ...pg.view.list.filter((d) => d.k === 'tool').map((d) => d.id)])].filter((id) => !pg.ctx.rules.items.has(id));
  const f = textField({ label: 'Название инструмента', hint: 'Например, Колёсная лира', max: OWN_N_MAX });
  const put = () => {
    const id = pg.send({ k: 'tool', id: f.value, v: 1 });
    if (id) toolPage(pg, id);
    else f.focus();
  };
  f.addEventListener('keydown', (e) => { if (e.key === 'Enter') put(); });
  const mine = el('div', 'gm-own');
  mine.append(partHead('Нет в списке'), f, addBtn('Вписать своё', put));
  pg.room.replaceChildren(pickList('gm.tool', [
    ...own.map((id) => ({ ...flagTile(pg, 'tool', id), g: 'on' })),
    ...all.map((i) => ({ ...flagTile(pg, 'tool', i.id), g: about(pg, 'tool', i.id) ? 'on' : TOOLS[i.kind] })),
  ], { find: 'Найти инструмент', groups: [{ key: 'on', title: 'Владеет', bare: true }, ...new Set(Object.values(TOOLS))].map((g) => (typeof g === 'string' ? { key: g, title: g, fold: true } : g)) }), mine);
  if (show) [...pg.room.querySelectorAll('.ft-card')].find((t) => /** @type {HTMLElement} */ (t).dataset.id === show)?.scrollIntoView({ block: 'center' });
}

/**
 * Заклинания: что у героя есть, сверху, остальные по кругам, свёрнуто. Данное мастером накладывается как своё: теми же
 * ячейками, сверх известных и подготовленных. @param {Page} pg
 */
function spellPage(pg) {
  const { ctx } = pg, { rules, hero } = ctx;
  /** @type {any[]} */
  const all = [...rules.spells.values()].filter((r) => about(pg, 'spell', r.id) || mayTake(hero, rules, r)).sort(byName);
  const lvls = [...new Set(all.map((r) => r.lvl))].sort((a, b) => a - b);
  const draw = () => {
    pg.paints.clear();
    const had = all.filter((r) => about(pg, 'spell', r.id)).map((r) => r.id).join();
    const list = pickList('gm.spell', all.map((r) => ({
      ...flagTile(pg, 'spell', r.id, tileOf(ctx, { kind: 'book', rec: r }).gist || ''), g: about(pg, 'spell', r.id) ? 'on' : String(r.lvl),
    })), { find: 'Найти заклинание', groups: [{ key: 'on', title: 'У героя', bare: true }, ...lvls.map((l) => ({ key: String(l), title: lvlTitle(l), fold: true }))] });
    // выбранное остаётся под пальцем; стёрли поиск, чтобы искать дальше, — оно уже сверху, среди своих
    list.addEventListener('input', (e) => {
      if (/** @type {HTMLInputElement} */ (e.target).value || all.filter((r) => about(pg, 'spell', r.id)).map((r) => r.id).join() === had) return;
      draw();
      pg.room.querySelector('input')?.focus();
    });
    pg.room.replaceChildren(...(ctx.sheet.slotsPay.length ? [] : [el('p', 'drawer-text', 'Ячеек заклинаний у героя пока нет. Заговоры работают и без них, остальное ждёт ячеек.')]), list);
  };
  draw();
}

/** Характеристики и другие числа: счёт в строке. @param {Page} pg */
function abPage(pg) {
  /** @param {string} k @param {string} id @param {(s: any) => number} get @param {{step?: number, min: number, max: number, say?: (n: number) => string}} o */
  const line = (k, id, get, { step = 1, min, max, say = String }) => {
    const n = gmName(pg.ctx, k, id), v = el('b', 'step-v'), by = el('span', 'gm-by');
    const st = () => {
      if (k === 'ab') return pg.view.state(k, id);
      const now = get(pg.view.sheet), more = pg.view.state(k, id).now;
      return { now, was: now - more };
    };
    // характеристику ядру называют целиком, у прочих чисел — прибавку: само число зависит от доспеха и вещей
    const go = (/** @type {number} */ d) => () => { const s = st(); pg.send({ k, id, v: (k === 'ab' ? s.now : s.now - s.was) + d }); };
    const less = stepBtn(-step, go(-step), { say: `${n}: меньше` }), more = stepBtn(step, go(step), { say: `${n}: больше` });
    const row = workRow(n, by, [less, v, more], 'is-step');
    const paint = () => {
      const { now, was } = st();
      v.textContent = say(now);
      by.textContent = now === was ? 'по правилам' : `по правилам ${say(was)}, мастер ${signed(now - was)}`;
      row.classList.toggle('gm-diff', now !== was);
      /** @type {HTMLButtonElement} */ (less).disabled = now - step < min;
      /** @type {HTMLButtonElement} */ (more).disabled = now + step > max;
    };
    row.dataset.id = id;
    paint();
    pg.paints.add(paint);
    return row;
  };
  pg.room.append(
    rowList(D.ABILITIES.map((a) => line('ab', a, (s) => s.scores[a], { min: 1, max: 30 }))),
    partHead('Другие числа'),
    rowList([
      line('num', 'hp.max', (s) => s.hp.max, { min: 1, max: 999 }),
      line('num', 'ac', (s) => s.ac, { min: 1, max: 40 }),
      line('num', 'init', (s) => s.init, { min: -20, max: 40, say: signed }),
      line('num', 'speed.walk.add', (s) => s.speed.walk ?? 0, { step: D.GM_NUMS['speed.walk.add'].step, min: 0, max: 200 }),
    ]),
  );
}
