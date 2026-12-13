// Вкладка «Персонаж» (этап C1–C2, новое наполнение 2026-12-12, вариант Д): тело героя на одном экране без прокрутки.
// Броски (характеристики, спасброски, навыки) живут в левой шторке, умения и заклинания — в правой, поэтому здесь их нет:
// шапка, Любимое, «Без броска» (пассивные числа, чувства, сопротивления), ресурсы и кости хитов, языки и владения,
// полоса «Партии», отдых и состояния. Нажатие сначала показывает, что это и откуда цифра; действие кнопкой из шторки.

import { ABILITY_NAMES, CONDITIONS, LANGS, DAMAGE } from '../../format/dict.js';
import { conditionTexts } from '../../../texts/ru/features/conditions.js';
import { icon } from '../icons.js';
import { signed, plural } from '../words.js';
import { el, btn, say, sayMarked, vals, rollSheet, fitLabels, heroPic } from './parts.js';
import { restLongFlow } from '../prep.js';
import { inspSheet } from '../insp.js';
import { surgeSheet, hasSurge } from '../surge.js';
import { resFix, timeBlock } from '../fix.js';
import { pinsRow } from '../pins.js';
import { tipRow } from '../tips.js';
import { dmgMark, condMark } from '../marks.js';
import { walkHero } from '../../format/hero.js';
import { Report } from '../../format/check.js';

/**
 * @param {HTMLElement} pane
 * @param {import('../sheet.js').SheetCtx} ctx
 */
export function mountCharacter(pane, ctx) {
  const s = ctx.sheet;
  const grid = el('div', 'char');
  pane.append(grid);

  // 1. Шапка страницы (облик «Дневник странника»): портрет со щитом класса доспеха, имя, хиты сургучным сердцем,
  //    три плитки (инициатива, скорость, бонус мастерства). Каждая деталь отдельным слоем, числа живым текстом.
  const top = el('div', 'row ch-top');
  const pic = heroPic(ctx);
  const ac = btn('tile vit-ac', () => ctx.drawer.show({
    title: 'Класс доспеха', sub: `${s.ac}`,
    body: (b) => {
      say(b, 'Чтобы попасть по вам, атакующему нужно выбросить на к20 со своими прибавками столько или больше.');
      say(b, 'Откуда: ' + acWhy(s));
      tipRow(ctx, b, ['cover', 'crit']);
    },
  }));
  ac.setAttribute('aria-label', `Класс доспеха ${s.ac}`);
  const acv = el('span', 'tile-v');
  acv.append(el('b', '', `${s.ac}`));
  ac.append(el('span', 'tile-l', 'Класс доспеха'), acv);
  pic.append(ac);

  const right = el('div', 'ch-right');
  const who = btn('ch-who who', () => ctx.grow());
  who.setAttribute('aria-label', `${ctx.hero.who?.name || 'Герой'}, ${s.lvl} уровень: открыть «Уровень»`);
  who.append(el('div', 'ch-name who-name', ctx.hero.who?.name || 'Герой'), whoLine(ctx));
  const hp = s.hp;
  const hpTile = btn('tile vit-hp', () => ctx.drawer.show({
    title: 'Хиты', sub: `${hp.cur} из ${hp.max}${hp.temp ? `, временные ${hp.temp}` : ''}`,
    body: (b) => say(b, 'Сколько урона вы выдержите. На нуле вы падаете без сознания и бросаете спасброски от смерти.\nВременные хиты тратятся первыми и не складываются: из двух источников остаётся больший.'),
  }));
  const bar = el('div', 'hp-bar');
  const fill = el('div', 'hp-fill');
  fill.style.width = `${Math.max(0, Math.min(1, hp.cur / hp.max)) * 100}%`;
  const hv = el('span', 'tile-v');
  hv.append(el('span', 'tile-l', 'Хиты'), el('b', '', `${hp.cur}`), el('small', '', `/ ${hp.max}${hp.temp ? ` +${hp.temp}` : ''}`));
  bar.append(fill, hv);
  hpTile.append(el('i', 'hp-seal'), bar);
  const vit = el('div', 'vit');
  vit.append(
    tile('vit-init', 'Инициатива', signed(s.init), '', () => rollSheet(ctx, {
      title: 'Инициатива', sub: signed(s.init),
      text: 'В начале боя каждый бросает к20 с этой прибавкой: у кого больше, тот ходит раньше. Это проверка Ловкости.',
      rows: [{ n: 'Бросить инициативу', v: s.init, cmd: { t: 'roll.init' } }],
    })),
    tile('vit-speed', 'Скорость', `${s.speed.walk}`, plural(s.speed.walk, 'фут', 'фута', 'футов'), () => ctx.drawer.show({
      title: 'Скорость', sub: `${s.speed.walk} ${plural(s.speed.walk, 'фут', 'фута', 'футов')}`,
      body: (b) => say(b, 'Столько футов вы можете пройти за свой ход. Рывок удваивает путь на этот ход.'),
    })),
    tile('vit-pb', 'Бонус мастерства', signed(s.pb), '', () => ctx.drawer.show({
      title: 'Бонус мастерства', sub: signed(s.pb),
      body: (b) => say(b, 'Прибавляется ко всему, чем вы владеете: навыкам, спасброскам, оружию и заклинаниям. Растёт с уровнем.'),
    })),
  );
  right.append(who, hpTile, vit);
  const extra = ctx.headExtra?.();
  if (extra) right.append(extra);
  top.append(pic, right);
  grid.append(top);
  // 2б. Любимое (идея 1 из сравнения с Foundry): до шести закреплённых плиток одной строкой; высоту отдают строки характеристик
  grid.append(pinsRow(ctx, 'ch-pins'));
  // имя и строка «раса · класс · уровень» целиком в одну строку: не влезают — чуть уменьшаются
  fitLabels(right, '.ch-name, .ch-sub', '--who-fit', () => right.clientWidth - 22);
  fitLabels(vit, '.tile-l', '--tl-fit', (n) => /** @type {HTMLElement} */ (n.parentElement).clientWidth - 4);

  // 3. Без броска: то, что мастер спрашивает, не прося бросать.
  grid.append(quietCard(ctx));

  // 4. Одна строка плашек: магия (сложность и атака заклинанием, только у заклинателей) и ресурсы
  //    (единицы чародейства, поток хаоса, вдохновение). Кости хитов — в строке Телосложения.
  const res = el('div', 'row res');
  const sc = s.spellcasting?.[0];
  if (sc) {
    // сложность и атака заклинанием одной плашкой в две строки: число справа, подпись целиком
    const m = btn('chip mag', () => ctx.drawer.show({
      title: 'Заклинания', sub: `сложность ${sc.dc} · атака ${signed(sc.atk)}`,
      body: (b) => {
        b.append(el('h3', 'rest-h', 'Сложность заклинаний'));
        say(b, `Столько цель должна выбросить на спасброске, чтобы устоять перед вашим заклинанием.\nОткуда: 8 + бонус мастерства ${s.pb} + ${ABILITY_NAMES[sc.ab]} ${signed(sc.mod)}.`);
        b.append(el('h3', 'rest-h', 'Атака заклинанием'));
        say(b, `Прибавка к к20, когда заклинание бьёт атакой.\nОткуда: бонус мастерства ${s.pb} + ${ABILITY_NAMES[sc.ab]} ${signed(sc.mod)}.`);
      },
    }));
    for (const [n, v] of [['Сложность заклинаний', `${sc.dc}`], ['Атака заклинанием', signed(sc.atk)]]) {
      const line = el('span', 'mag-l');
      line.append(el('span', 'chip-l', n), el('b', 'chip-v', v));
      m.append(line);
    }
    res.append(m);
  }
  // вторая строка: магия и кости хитов (раньше кости жили у Телосложения)
  const res2 = el('div', 'row res res-2');
  if (res.lastChild) res2.append(/** @type {Node} */ (res.lastChild));
  for (const r of resList(s, ctx.hero).filter((x) => x.id.startsWith('hd'))) {
    const b = btn('res-b', () => resSheet(ctx, r.id));
    b.dataset.res = r.id;
    const t = el('div', 'res-t');
    t.append(el('div', 'res-n', `Кости хитов к${r.id.slice(2)}`), pipsOf(r));
    b.append(t);
    res2.append(b);
  }
  for (const r of resList(s, ctx.hero).filter((x) => !x.id.startsWith('hd'))) {
    const b = btn('res-b', () => (r.id === 'insp' ? inspSheet(ctx) : r.id === 'tides-of-chaos' && hasSurge(ctx) ? surgeSheet(ctx) : resSheet(ctx, r.id)));
    b.dataset.res = r.id;
    b.append(icon(r.icon, 'res-ic'));
    const t = el('div', 'res-t');
    t.append(el('div', 'res-n', r.n), pipsOf(r));
    b.append(t);
    res.append(b);
  }
  // мало плашек (у друида только вдохновение) — одна строка
  if (res.childElementCount + res2.childElementCount <= 4) {
    const mag = res2.querySelector('.mag');
    if (mag) res.prepend(mag);
    res.append(...res2.childNodes);
    grid.append(res);
  }
  else grid.append(res, res2);
  // подписи ресурсов переносятся по словам; самое длинное слово («чародейства») целиком — иначе все чуть меньше
  fitLabels(res, '.res-n', '--res-fit', (n) => n.clientWidth);

  // 4б. Языки и владения («Партия» с 2026-12-13 — своя вкладка внизу).
  grid.append(profsCard(ctx));

  // 5. Отдых и состояния одной строкой.
  const rest = el('div', 'row rest');
  rest.append(restBtn(ctx), condBtn(ctx));
  grid.append(rest);
}

/** Камешки ресурса: сколько осталось. @param {{pip: string, max: number, left: number}} r */
export function pipsOf(r) {
  const pips = el('div', 'pips');
  for (let i = 0; i < r.max; i++) {
    const p = el('i', 'pip pip-' + r.pip);
    if (i >= r.left) p.classList.add('is-spent');
    pips.append(p);
  }
  return pips;
}

/** «5 уровень · Тифлинг · Чародей, Дикая магия»: уровень отдельным словом (его меняет «Уровень»). @param {any} ctx */
function whoLine(ctx) {
  const { hero, sheet, rules } = ctx;
  const parts = [];
  const race = rules.races?.get?.(hero.build?.race);
  if (race?.n) parts.push(race.n);
  for (const [cls] of Object.entries(sheet.levels || {})) {
    const c = rules.classes?.get?.(cls);
    const sub = rules.subclasses?.get?.(sheet.subs?.[cls]);
    parts.push([c?.n, sub?.n].filter(Boolean).join(', '));
  }
  const line = el('div', 'ch-sub who-sub');
  const form = hero.state?.form ? rules.creatures?.get?.(hero.state.form.id) : null;
  line.append(el('span', 'who-lvl', `${sheet.lvl} уровень`), ' · ' + parts.join(' · ') + (form ? ` · в облике: ${form.n}` : ''));
  return line;
}

/** «Без броска»: пассивные числа, чувства и сопротивления — их мастер спрашивает, не прося бросать. @param {any} ctx */
function quietCard(ctx) {
  const s = ctx.sheet;
  const box = el('section', 'ch-card ch-quiet');
  box.append(el('h2', 'ch-h', 'Без броска'));
  const list = el('div', 'ch-qgrid');
  /** @param {string} n @param {string} v @param {string} title @param {string} text @param {string} [dmg] вид урона: цвет и знак */
  const add = (n, v, title, text, dmg) => {
    const b = btn('ch-q', () => ctx.drawer.show({ title, sub: v, body: (x) => say(x, text) }));
    const val = el('b', 'ch-q-v', v);
    b.append(el('span', 'ch-q-n', n), el('i', 'ab-dot'), val);
    if (dmg) dmgMark(val, dmg);
    list.append(b);
  };
  add('Восприятие', `${s.passive.perception}`, 'Пассивное восприятие',
    `Замечаете без броска: спрятавшегося врага, ловушку, тихие шаги. Мастер сравнивает с этим числом Скрытность противника.\nОткуда: 10 + Восприятие ${signed(s.skills.perception.v)}${tail(s.passive.perception, s.skills.perception.v)}.`);
  add('Чутьё на ложь', `${s.passive.insight}`, 'Пассивная проницательность',
    `Когда вы не ищете ложь нарочно, мастер сравнивает с этим числом Обман собеседника: если его Обман ниже, вы замечаете неладное.\nОткуда: 10 + Проницательность ${signed(s.skills.insight.v)}${tail(s.passive.insight, s.skills.insight.v)}.`);
  add('Анализ', `${s.passive.investigation}`, 'Пассивный анализ',
    `Замечаете без броска: тайник, подделку, след механизма.\nОткуда: 10 + Анализ ${signed(s.skills.investigation.v)}${tail(s.passive.investigation, s.skills.investigation.v)}.`);
  for (const [k, v] of Object.entries(s.senses || {})) {
    const n = SENSES[k];
    if (!n || !v) continue;
    add(n, `${v} фт`, n, `${SENSE_TEXT[k]} Дальность ${v} ${plural(v, 'фут', 'фута', 'футов')}.`);
  }
  for (const d of s.defense?.res || []) {
    const n = DAMAGE[d] || d;
    const from = (s.defense.from?.['res.' + d] || []).join(', ');
    add('Сопротивление', n, `Сопротивление: ${n.toLowerCase()}`, `Урон этого вида по вам уменьшается вдвое.${from ? `\nОткуда: ${from}.` : ''}`, d);
  }
  for (const d of s.defense?.imm || []) {
    const n = DAMAGE[d] || d;
    add('Иммунитет', n, `Иммунитет: ${n.toLowerCase()}`, 'Урон этого вида вас не ранит.', d);
  }
  box.append(list);
  return box;
}

/** Прибавка к пассивному числу сверх 10 + навык (например, наблюдательность). @param {number} pas @param {number} v */
const tail = (pas, v) => (pas - 10 - v ? `, прочее ${signed(pas - 10 - v)}` : '');

/** Чувства героя, о которых стоит помнить без броска. */
const SENSES = /** @type {Record<string, string>} */ ({ darkvision: 'Тёмное зрение', blindsight: 'Слепое зрение', tremorsense: 'Чувство вибрации', truesight: 'Истинное зрение' });
const SENSE_TEXT = /** @type {Record<string, string>} */ ({
  darkvision: 'Тусклый свет для вас как яркий, а тьма как тусклый свет. Цвета в темноте не различаете, только оттенки серого.',
  blindsight: 'Чувствуете всё вокруг, не глядя: невидимость и темнота не мешают.',
  tremorsense: 'Чувствуете дрожь земли: замечаете всех, кто касается той же поверхности.',
  truesight: 'Видите в любой темноте, видите невидимое, замечаете иллюзии и истинный облик.',
});

/** Категории владений словами. */
const PROF_CAT = /** @type {Record<string, string>} */ ({ light: 'Лёгкие доспехи', medium: 'Средние доспехи', heavy: 'Тяжёлые доспехи', shield: 'Щиты', simple: 'Простое оружие', martial: 'Воинское оружие' });

/** Языки и владения: что вы умеете без броска. Списки целиком, по нажатию — что значит владеть. @param {any} ctx */
function profsCard(ctx) {
  const s = ctx.sheet;
  const name = (/** @type {string} */ id) => PROF_CAT[id] || ctx.rules.items?.get?.(id)?.n || id;
  const groups = /** @type {[string, string[], string][]} */ ([
    ['Языки', (s.langs || []).map((/** @type {string} */ id) => LANGS[id] || id), 'Говорите, читаете и пишете. Без общего языка поймёт только магия.'],
    ['Инструменты', (s.prof?.tools || []).map(name), 'К проверке с этим инструментом прибавляется бонус мастерства.'],
    ['Оружие', (s.prof?.weapons || []).map(name), 'К атаке этим оружием прибавляется бонус мастерства.'],
    ['Доспехи', (s.prof?.armor || []).map(name), 'В этих доспехах нет помехи на броски и можно колдовать.'],
  ]);
  const b = btn('ch-card ch-profs', () => ctx.drawer.show({
    title: 'Языки и владения',
    body: (x) => {
      for (const [n, v, t] of groups) {
        x.append(el('h3', 'rest-h', n));
        x.append(vals('drawer-vals', v));
        x.append(el('p', 'drawer-foot', t));
      }
    },
  }));
  b.append(el('h2', 'ch-h', 'Языки и владения'));
  for (const [n, v] of groups) {
    const r = el('div', 'ch-pr');
    r.dataset.prof = n;
    r.append(el('span', 'ch-pr-n', n), vals('ch-pr-v', v));
    b.append(r);
  }
  return b;
}

/** Плитка с подписью и числом. */
function tile(cls, label, value, unit, onTap) {
  const b = btn('tile ' + cls, onTap);
  b.append(el('span', 'tile-l', label));
  const v = el('span', 'tile-v');
  v.append(el('b', '', value));
  if (unit) v.append(el('small', '', unit));
  b.append(v);
  return b;
}

/** Короткая плашка «подпись число». */
function chip(label, value, onTap) {
  const b = btn('chip', onTap);
  b.append(el('b', 'chip-v', value), el('span', 'chip-l', label));
  return b;
}

/** Из чего сложен класс доспеха. */
function acWhy(s) {
  const what = { unarmored: 'без доспеха: 10 + Ловкость', armor: 'доспех', shield: 'щит' };
  return (s.acParts || []).map((p) => `${/** @type {any} */ (what)[p.what] || p.what} ${p.v}`).join(', ') || `${s.ac}`;
}

/** Шторка ресурса: что это, и правка вручную. @param {any} ctx @param {string} id */
export function resSheet(ctx, id) {
  const r = resList(ctx.sheet, ctx.hero).find((x) => x.id === id);
  if (!r) return;
  ctx.drawer.show({ title: r.n, sub: r.sub, body: (box) => { sayMarked(box, r.text); resFix(ctx, box, id, () => resSheet(ctx, id)); } });
}

/** Ресурсы на «Персонаже». */
export function resList(s, hero) {
  /** @type {{id:string,n:string,sub:string,icon:string,pip:string,max:number,left:number,text:string}[]} */
  const out = [];
  const sp = s.res?.['sorcery-points'];
  if (sp) out.push({ id: 'sorcery-points', n: 'Единицы чародейства', sub: `${sp.left} из ${sp.max}`, icon: 'points', pip: 'star', max: sp.max, left: sp.left,
    text: 'Тратятся на метамагию и на новые ячейки заклинаний; ячейку можно и разменять на единицы. Все возвращаются после долгого отдыха.' });
  const tc = s.res?.['tides-of-chaos'];
  if (tc) out.push({ id: 'tides-of-chaos', n: 'Поток хаоса', sub: tc.left ? 'готов' : 'потрачен', icon: 'chaos', pip: 'star', max: tc.max, left: tc.left,
    text: 'Один раз дать себе преимущество на бросок атаки, проверку или спасбросок. Вернётся после долгого отдыха или раньше, если мастер бросит за вас волну дикой магии.' });
  for (const [die, h] of Object.entries(s.hd || {})) {
    const left = h.max - h.used;
    out.push({ id: 'hd' + die, n: 'Кости хитов', sub: `к${die}: ${left} из ${h.max}`, icon: 'hd', pip: 'gem', max: h.max, left,
      text: `Во время короткого отдыха бросьте кость к${die} и прибавьте Телосложение: столько хитов вернётся. После долгого отдыха возвращается половина костей, не меньше одной.` });
  }
  const insp = hero.state?.insp ? 1 : 0;
  out.push({ id: 'insp', n: 'Вдохновение', sub: insp ? 'есть' : 'нет', icon: 'insp', pip: 'gem', max: 1, left: insp,
    text: hero.house?.rules?.insp_any
      ? 'Даёт мастер. По правилу вашего мастера можно перебросить один любой уже брошенный кубик.'
      : 'Даёт мастер. Можно бросить с преимуществом один бросок атаки, проверку или спасбросок.' });
  return out;
}

/** Виды отдыха: что даёт, и кнопка «отдохнуть». */
const RESTS = [
  { kind: 'short', n: 'Короткий отдых', go: 'Отдохнуть час', text: 'Не меньше часа покоя. Можно бросить кости хитов и вылечиться: кость + Телосложение за каждую.' },
  { kind: 'long', n: 'Долгий отдых', go: 'Отдохнуть ночь', text: 'Не меньше 8 часов. Хиты полностью, вернётся половина костей хитов (не меньше одной), ячейки заклинаний и умения «до долгого отдыха».' },
];

/**
 * Режимы, которые выбирают после отдыха (Фаза луны, Знамение, Сопротивление урону Исчадия, Модель доспеха, Звериная душа,
 * Выбранное оружие монаха): от выбранного варианта зависят умения, без выбора они не работают. Первый выбор — в любой момент,
 * дальше — после отдыха (ядро помнит, какие режимы открылись) или ценой, что сказана в умении.
 * @param {any} ctx @param {HTMLElement} box
 */
export function modesBlock(ctx, box) {
  const w = walkHero(ctx.hero, ctx.rules, new Report());
  const list = w.owned.flatMap((o) => o.f.modes || []);
  if (!list.length) return;
  const wrap = el('div', 'rest-kind rest-modes');
  wrap.append(el('h3', 'rest-h', 'Выбор после отдыха'));
  const out = el('p', 'drawer-foot');
  const draw = () => {
    wrap.querySelectorAll('.rest-mode').forEach((x) => x.remove());
    const st = ctx.hero.state || {};
    for (const m of list) {
      const now = st.modes?.[m.id];
      const open = now === undefined || (st.modesOpen || []).includes(m.id);
      const part = el('div', 'rest-mode');
      part.dataset.mode = m.id;
      const when = m.set === 'short' ? 'после короткого или продолжительного отдыха' : 'после продолжительного отдыха';
      part.append(el('b', '', m.n));
      say(part, now === undefined ? 'Ещё не выбрано: выберите, иначе умения, которые от этого зависят, не работают.'
        : open ? `Можно выбрать заново (меняется ${when}).` : `Меняется ${when}${m.change ? ` или умением «${m.change.n}»` : ''}.`);
      const chips = el('div', 'ft-types');
      for (const o of m.opts) {
        const b = btn('ft-chip', () => {
          const r = ctx.play({ t: 'mode.set', mode: m.id, opt: o.id });
          out.textContent = r.no ? r.no.n : `${m.n}: ${o.n}.`;
          if (!r.no) { ctx.redraw(); draw(); }
        });
        b.textContent = o.n;
        if (now === o.id) { b.classList.add('is-on'); b.setAttribute('aria-pressed', 'true'); }
        chips.append(b);
      }
      part.append(chips);
      wrap.insertBefore(part, out);
    }
  };
  wrap.append(out);
  draw();
  box.append(wrap);
}

/** Кнопка отдыха: шторка с обоими видами, сначала описание, сам отдых — кнопкой под ним. */
function restBtn(ctx) {
  const b = btn('rest-b', () => ctx.drawer.show({
    title: 'Отдых', body: (box) => {
      for (const r of RESTS) {
        const part = el('div', 'rest-kind');
        part.dataset.rest = r.kind;
        part.append(el('h3', 'rest-h', r.n));
        sayMarked(part, r.text);
        const after = (/** @type {any} */ res) => {
          ctx.drawer.hide();
          if (!res.no) ctx.redraw();
          // отдых открыл режимы (Фаза луны, Знамение…): сразу спросить, что выбрать
          if (!res.no && ctx.hero.state?.modesOpen?.length) ctx.drawer.show({ title: 'После отдыха', body: (/** @type {HTMLElement} */ box2) => modesBlock(ctx, box2) });
        };
        const go = btn('go', () => (r.kind === 'short' ? after(ctx.play({ t: 'rest.short' })) : restLongFlow(ctx, after)));
        go.textContent = r.go;
        part.append(go);
        box.append(part);
      }
      modesBlock(ctx, box);
      timeBlock(ctx, box);
      tipRow(ctx, box, ['short', 'long']);
    },
  }));
  b.append(icon('rest-long', 'rest-ic'), el('span', '', 'Отдых'));
  return b;
}

/** Кнопка состояний: включённые видны сразу, все — в шторке. */
function condBtn(ctx) {
  const s = ctx.sheet;
  const on = (ctx.hero.state?.cond || []).map((c) => c.id);
  const all = btn('cond-all', () => condSheet(ctx));
  all.append(icon('cond', 'cond-ic'), el('span', 'cond-l', 'Состояния'));
  const list = el('span', 'cond-on');
  if (on.length || s.exh) all.classList.add('has-on');
  list.textContent = on.length || s.exh ? [...on.map((id) => CONDITIONS[id]), s.exh ? `Истощение ${s.exh}` : ''].filter(Boolean).join(', ') : 'нет';
  all.append(list, el('span', 'cond-more', 'все ›'));
  return all;
}

/** Что даёт каждая ступень истощения (PHB): эффекты складываются. */
const EXH_STEPS = ['помеха на проверки характеристик', 'скорость вдвое меньше', 'помеха на атаки и спасброски', 'максимум хитов вдвое меньше', 'скорость 0', 'смерть'];

/**
 * Истощение ступенями 0–6 (exh.set): мастер говорит «ещё ступень», продолжительный отдых с едой снимает одну — лист сам.
 * @param {any} ctx @param {() => void} draw
 */
function exhRow(ctx, draw) {
  const n = ctx.hero.state?.exh || 0;
  const row = el('div', `cond-b cond-exh${n ? ' is-on' : ''}`);
  const now = n ? EXH_STEPS.slice(0, n).join(', ') : 'нет. Мастер скажет, когда получить ступень';
  row.append(condMark(el('b', '', n ? `${CONDITIONS.exhaustion}: ${n} из 6` : CONDITIONS.exhaustion)), el('span', '', n ? `Сейчас: ${now}.` : `Ступеней ${now}.`));
  const set = (/** @type {number} */ v) => { const r = ctx.play({ t: 'exh.set', n: v }); if (!r.no) { ctx.redraw(); draw(); } };
  const pm = el('div', 'cond-exh-pm');
  const minus = btn('ft-chip', () => set(n - 1));
  minus.textContent = 'Снять ступень';
  minus.disabled = n <= 0;
  const plus = btn('ft-chip ft-chip-go', () => set(n + 1));
  plus.textContent = n === 5 ? 'Шестая ступень: смерть' : 'Ещё ступень';
  plus.disabled = n >= 6;
  pm.append(minus, plus);
  row.append(pm);
  return row;
}

/** Шторка всех состояний: одно нажатие включает и выключает, порядок не меняется. */
function condSheet(ctx) {
  ctx.drawer.show({
    title: 'Состояния', sub: 'нажмите, чтобы включить или снять',
    body: (box) => {
      const list = el('div', 'cond-list');
      const draw = () => {
        list.replaceChildren();
        const on = new Set((ctx.hero.state?.cond || []).map((c) => c.id));
        for (const id of Object.keys(CONDITIONS)) {
          if (id === 'exhaustion') continue;
          const b = btn('cond-b', () => {
            const r = ctx.play({ t: on.has(id) ? 'cond.off' : 'cond.on', id });
            if (!r.no) { ctx.redraw(); draw(); }
          });
          if (on.has(id)) b.classList.add('is-on');
          b.append(condMark(el('b', '', CONDITIONS[id])), el('span', '', conditionTexts[id]?.s || ''));
          list.append(b);
        }
        list.append(exhRow(ctx, draw));
      };
      draw();
      box.append(list);
    },
  });
}
