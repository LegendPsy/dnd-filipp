// ПРОБА (тред «Новое наполнение Персонажа и Общения», 2026-12-12), только стенд, в main не идёт.
// ?v=a — одна вкладка «Герой» вместо «Персонажа» и «Общения»; ?v=b — две вкладки с новым наполнением;
// ?v=c — «Персонаж» как сейчас, «Общение» без навыков (как в b).
// Броски теперь в левой шторке, поэтому навыков и характеристик на этих экранах нет (кроме «Персонажа» в c).
import { TABS } from '../../engine/ui/sheet.js';
import { mountCharacter, resList, resSheet, pipsOf } from '../../engine/ui/tabs/character.js';
import { backgroundTexts } from '../../texts/ru/backgrounds/index.js';
import { raceTexts } from '../../texts/ru/races/index.js';
import { featText, featCard, talkFeats, talkSpells, slotsRow, spellSheet, aboutSheet } from '../../engine/ui/tabs/talk.js';
import { LANGS, ABOUT, ALIGNMENTS, DAMAGE } from '../../engine/format/dict.js';
import { el, btn, say, sayMarked, heroPic, fitLabels } from '../../engine/ui/tabs/parts.js';
import { plural, roman } from '../../engine/ui/words.js';
import { talkHints } from '../../texts/ru/features/index.js';

const FROM = { bg: 'умение предыстории', race: 'особенность расы', class: 'умение класса', subclass: 'умение подкласса', common: 'умение класса', feat: 'черта', option: 'приём' };
// умения «выбора при росте» (они уже сработали при создании героя) на листе не нужны; в настоящем коде это будет пометка в данных
const BUILD_ONLY = /^(spellcasting|asi$|metamagic$)|origin|extra-spells|versatility|^fighting-style$/;

/** Все умения героя, которые что-то делают в игре: раса, предыстория, класс, подкласс, черты, приёмы. */
function heroFeats(ctx) {
  const order = ['race', 'bg', 'class', 'subclass', 'common', 'feat', 'option'];
  const seen = new Map();
  for (const f of ctx.sheet.feats || []) {
    if (seen.has(f.id) || BUILD_ONLY.test(f.id) || !featText(f)?.s) continue;
    seen.set(f.id, f);
  }
  return [...seen.values()].sort((a, b) => order.indexOf(a.kind) - order.indexOf(b.kind));
}

/** Заклинания вне боя: без урона и не реакция (свет, фокусы, туманный шаг…). */
function calmSpells(ctx) {
  const seen = new Map();
  for (const sp of ctx.sheet.spells) {
    const rec = ctx.rules.spells.get(sp.id);
    if (!rec || seen.has(sp.id) || rec.dmg || rec.time === 'reaction' || rec.eff) continue;
    seen.set(sp.id, { sp, rec });
  }
  return [...seen.values()].sort((a, b) => a.rec.lvl - b.rec.lvl || a.rec.n.localeCompare(b.rec.n, 'ru'));
}

/** «Без броска»: пассивные числа, чувства и защита — то, что мастер спрашивает, не прося бросать. */
function quietCard(ctx) {
  const s = ctx.sheet;
  const box = el('section', 'pb-card pb-quiet');
  box.append(el('h2', 'pb-h', 'Без броска'));
  const grid = el('div', 'pb-qgrid');
  const add = (n, v, title, text) => {
    const b = btn('pb-q', () => ctx.drawer.show({ title, sub: v, body: (x) => say(x, text) }));
    b.append(el('span', 'pb-q-n', n), el('i', 'ab-dot'), el('b', 'pb-q-v', v));
    grid.append(b);
  };
  add('Восприятие', `${s.passive.perception}`, 'Пассивное восприятие', 'Замечаете без броска: спрятавшегося врага, ловушку, тихие шаги. Мастер сравнивает с этим числом Скрытность противника.');
  add('Чутьё на ложь', `${s.passive.insight}`, 'Пассивная проницательность', 'Когда вы не ищете ложь нарочно, мастер сравнивает с этим числом Обман собеседника.');
  add('Анализ', `${s.passive.investigation}`, 'Пассивный анализ', 'Замечаете без броска: тайник, подделку, след механизма.');
  for (const [k, v] of Object.entries(s.senses || {})) {
    if (k === 'pp' || !v) continue;
    const n = { darkvision: 'Тёмное зрение', blindsight: 'Слепое зрение', tremorsense: 'Чувство вибрации', truesight: 'Истинное зрение' }[k] || k;
    add(n, `${v} фт`, n, k === 'darkvision' ? `На ${v} футов тусклый свет для вас как яркий, а тьма как тусклый свет. Цвета в темноте не различаете, только оттенки серого.` : `${n} на ${v} футов.`);
  }
  for (const d of s.defense?.res || []) add('Сопротивление', DAMAGE[d] || d, `Сопротивление: ${DAMAGE[d] || d}`, `Урон этого вида по вам уменьшается вдвое. Откуда: ${(s.defense.from?.['res.' + d] || []).join(', ')}.`);
  box.append(grid);
  return box;
}

/** Плитки умений сеткой в 2 столбца; не влезающие уходят в «ещё N». */
function featGrid(ctx, title, feats, cls = '') {
  const box = el('section', 'pb-card pb-feats ' + cls);
  const head = el('div', 'pb-hrow');
  head.append(el('h2', 'pb-h', title), el('span', 'pb-hn', `${feats.length}`));
  box.append(head);
  const grid = el('div', 'pb-fgrid');
  const card = (f) => {
    const t = featText(f);
    const b = btn('pb-f', () => ctx.drawer.show({
      title: f.n, sub: FROM[f.kind] || '',
      body: (x) => { sayMarked(x, t?.f || t?.s || ''); if (t?.up) sayMarked(x, t.up); },
    }));
    b.dataset.feat = f.id;
    b.append(el('span', 'pb-f-n pb-tight-n', f.n), el('span', 'pb-f-h', talkHints[f.id] || t?.s || ''));
    return b;
  };
  for (const f of feats) grid.append(card(f));
  box.append(grid);
  box._fit = { grid, all: feats, card, title };
  return box;
}

/** Кнопка «ещё N»: открывает все умения шторкой. */
function moreFeats(ctx, fit, shown) {
  const rest = fit.all.length - shown;
  const b = btn('pb-f pb-more', () => ctx.drawer.show({
    title: fit.title, sub: `${fit.all.length} ${plural(fit.all.length, 'умение', 'умения', 'умений')}`,
    body: (x) => { const l = el('div', 'pb-fgrid pb-fall'); for (const f of fit.all) l.append(fit.card(f)); x.append(l); },
  }));
  b.append(el('span', 'pb-f-n', `ещё ${rest}`), el('span', 'pb-f-h', 'все умения'));
  return b;
}

/** Магия вне боя: ячейки одной строкой и заклинания плашками в 2 столбца. */
function spellsCard(ctx, title, spells) {
  const s = ctx.sheet;
  const box = el('section', 'pb-card pb-magic');
  const head = el('div', 'pb-hrow');
  head.append(el('h2', 'pb-h', title));
  const dc = s.spellcasting?.[0]?.dc;
  if (dc) head.append(el('span', 'pb-hn', `сложность ${dc}`));
  box.append(head);
  const slots = (s.slots || []).filter((x) => x.max > 0);
  if (slots.length && spells.some((x) => x.rec.lvl > 0)) box.append(slotsRow(ctx, slots));
  const grid = el('div', 'pb-sgrid');
  const card = (x) => {
    const b = btn('pb-s', () => spellSheet(ctx, x));
    b.dataset.spell = x.rec.id;
    if (x.rec.lvl) b.append(el('i', 'pb-lvl', roman(x.rec.lvl)));
    b.append(el('span', 'pb-s-n pb-tight-n', x.rec.n));
    if (x.rec.ritual) b.append(el('small', 'pb-tag', 'ритуал'));
    return b;
  };
  for (const x of spells) grid.append(card(x));
  box.append(grid);
  box._fit = { grid, all: spells, card, title, spells: true };
  return box;
}

/** Языки и владения: что вы умеете без броска (язык, инструмент, оружие). */
function profsCard(ctx, wide) {
  const s = ctx.sheet;
  const CAT = { light: 'Лёгкие доспехи', medium: 'Средние доспехи', heavy: 'Тяжёлые доспехи', shield: 'Щиты', simple: 'Простое оружие', martial: 'Воинское оружие' };
  const it = (id) => CAT[id] || ctx.rules.items?.get?.(id)?.n || id;
  const langs = (s.langs || []).map((id) => LANGS[id] || id);
  const tools = (s.prof?.tools || []).map(it);
  const weap = (s.prof?.weapons || []).map(it);
  const armor = (s.prof?.armor || []).map(it);
  const open = () => ctx.drawer.show({
    title: 'Языки и владения',
    body: (x) => {
      for (const [n, v, t] of [['Языки', langs, 'Говорите, читаете и пишете.'], ['Инструменты', tools, 'Прибавляете бонус мастерства к проверке с этим инструментом.'], ['Оружие', weap, 'Прибавляете бонус мастерства к атаке этим оружием.'], ['Доспехи', armor, 'Носите без помех.']]) {
        x.append(el('h3', 'rest-h', n));
        say(x, v.length ? v.join(', ') : 'нет');
        x.append(el('p', 'drawer-foot', t));
      }
    },
  });
  if (!wide) {
    const b = btn('pb-card pb-btn pb-profs', open);
    b.append(el('span', 'pb-btn-n', 'Языки и владения'), el('span', 'pb-btn-v', [`${langs.length} ${plural(langs.length, 'язык', 'языка', 'языков')}`, tools.length ? `${tools.length} ${plural(tools.length, 'инструмент', 'инструмента', 'инструментов')}` : ''].filter(Boolean).join(', ')));
    return b;
  }
  const b = btn('pb-card pb-profs-w', open);
  b.append(el('h2', 'pb-h', 'Языки и владения'));
  for (const [n, v] of [['Языки', langs], ['Инструменты', tools], ['Оружие', weap], ['Доспехи', armor.length ? armor : ['нет']]]) {
    const r = el('div', 'pb-pr');
    r.append(el('span', 'pb-pr-n', n), el('span', 'pb-pr-v', v.join(', ')));
    b.append(r);
  }
  return b;
}

/** Характер: кнопка (а) или карточка с четырьмя полями на виду (б, в). */
function aboutCard(ctx, wide, noAlign) {
  const who = ctx.hero.who || {};
  if (!wide) {
    const filled = Object.keys(ABOUT).filter((k) => who.about?.[k]).length;
    const b = btn('pb-card pb-btn pb-about', () => aboutSheet(ctx));
    b.append(el('span', 'pb-btn-n', 'Характер'), el('span', 'pb-btn-v', filled ? `записано ${filled} из 4` : ALIGNMENTS[who.align] || 'впишите черты'));
    return b;
  }
  const b = btn('pb-card pb-about-w', () => aboutSheet(ctx));
  const head = el('div', 'pb-hrow');
  head.append(el('h2', 'pb-h', 'Характер'), el('span', 'pb-hn', noAlign ? 'нажмите, чтобы вписать' : ALIGNMENTS[who.align] || ''));
  b.append(head);
  for (const [k, n] of Object.entries(ABOUT)) {
    const r = el('div', 'pb-pr');
    r.append(el('span', 'pb-pr-n', n), el('span', 'pb-pr-v' + (who.about?.[k] ? '' : ' is-empty'), who.about?.[k] || 'впишите'));
    b.append(r);
  }
  return b;
}

/** Заметки игрока (в пробе без сохранения): имена, места, обещания, долги. */
function notesCard(ctx) {
  const b = btn('pb-card pb-notes', () => ctx.drawer.show({
    title: 'Заметки', sub: 'для себя, по ходу игры',
    body: (x) => {
      say(x, 'Имена, места, обещания, долги, подсказки мастера. В пробе запись не сохраняется.');
      const ta = el('textarea', 'tk-ta'); ta.rows = 8; x.append(ta);
    },
  }));
  const head = el('div', 'pb-hrow');
  head.append(el('h2', 'pb-h', 'Заметки'), el('span', 'pb-hn', '+ записать'));
  b.append(head, el('span', 'pb-btn-v is-empty', 'Имена, места, обещания, долги'));
  return b;
}

/** Длинное имя плитки чуть уменьшается, пока не встанет в одну строку; не встало и мелким — переносится. */
function fitEach(pane) {
  for (const t of /** @type {NodeListOf<HTMLElement>} */ (pane.querySelectorAll('.pb-tight-n'))) {
    t.style.fontSize = '';
    t.classList.remove('is-wrap');
    let px = parseFloat(getComputedStyle(t).fontSize);
    while (t.scrollWidth > t.clientWidth + 1 && px > 10.5) { px -= 0.5; t.style.fontSize = px + 'px'; }
    if (t.scrollWidth > t.clientWidth + 1) { t.style.fontSize = ''; t.classList.add('is-wrap'); }
  }
}

/** Убрать лишнее из сеток строками по 2 плитки, пока окно не встанет без прокрутки; последняя плитка — «ещё N». */
function fitPane(ctx, pane, boxes) {
  const over = () => pane.scrollHeight > pane.clientHeight + 1;
  const draw = (box) => {
    const { grid, all, card } = box._fit;
    if (box._shown >= all.length) grid.replaceChildren(...all.map(card));
    else grid.replaceChildren(...all.slice(0, box._shown - 1).map(card), box._fit.spells ? moreSpells(ctx, box._fit, box._shown - 1) : moreFeats(ctx, box._fit, box._shown - 1));
    fitEach(grid);
  };
  for (const box of boxes) { box._shown = box._fit.all.length; draw(box); }
  let guard = 60;
  while (over() && guard--) {
    // режем строку у блока, где строк больше
    const box = boxes.filter((b) => b._shown > 2).sort((a, b) => Math.ceil(b._shown / 2) - Math.ceil(a._shown / 2))[0];
    if (!box) break;
    box._shown = box._shown % 2 ? box._shown - 1 : box._shown - 2;
    if (box._shown < 2) box._shown = 2;
    draw(box);
  }
}

function moreSpells(ctx, fit, shown) {
  const b = btn('pb-s pb-more', () => ctx.drawer.show({
    title: fit.title, sub: `${fit.all.length} ${plural(fit.all.length, 'заклинание', 'заклинания', 'заклинаний')}`,
    body: (x) => { const l = el('div', 'pb-sgrid pb-fall'); for (const s of fit.all) l.append(fit.card(s)); x.append(l); },
  }));
  b.append(el('span', 'pb-s-n', `ещё ${fit.all.length - shown} ›`));
  return b;
}

/** Персонаж без строк характеристик. */
function baseChar(pane, ctx) {
  mountCharacter(pane, ctx);
  const grid = /** @type {HTMLElement} */ (pane.querySelector('.char'));
  grid.querySelector('.abs')?.remove();
  grid.classList.add('pb-char');
  return grid;
}

/** А: одна вкладка «Герой». */
function mountHero(pane, ctx) {
  const grid = baseChar(pane, ctx);
  const pins = grid.querySelector('.ch-pins');
  const feats = featGrid(ctx, 'Умения', heroFeats(ctx), 'is-tight');
  const magic = spellsCard(ctx, 'Магия вне боя', calmSpells(ctx));
  magic.querySelector('.pb-hn')?.remove(); // сложность уже есть в строке ресурсов
  grid.classList.add('pb-one');
  const foot = el('div', 'pb-two');
  foot.append(profsCard(ctx, false), aboutCard(ctx, false));
  const res = grid.querySelector('.res');
  pins.after(quietCard(ctx));
  res.before(feats, magic);
  grid.querySelector('.rest').before(foot);
  requestAnimationFrame(() => fitPane(ctx, pane, [feats, magic]));
}

/** Б: «Персонаж» = тело и умения. */
function mountBodyChar(pane, ctx) {
  const grid = baseChar(pane, ctx);
  const feats = featGrid(ctx, 'Умения', heroFeats(ctx), 'is-big');
  grid.querySelector('.ch-pins').after(quietCard(ctx));
  grid.querySelector('.res').before(feats);
  requestAnimationFrame(() => fitPane(ctx, pane, [feats]));
}

/** Б и В: «Общение» = роль героя: умения и магия для разговора, языки и владения, характер, заметки. */
function mountRole(pane, ctx) {
  const box = el('div', 'talk pb-role');
  pane.append(box);
  const top = el('div', 'tk-top');
  const right = el('div', 'tk-top-r');
  right.append(el('div', 'ch-name', ctx.hero.who?.name || 'Герой'), el('div', 'who-sub', 'Разговор, роль, заметки'));
  top.append(heroPic(ctx), right);
  box.append(top);
  const boxes = [];
  const tf = talkFeats(ctx);
  if (tf.length) { const f = featGrid(ctx, 'Умения для разговора', tf); box.append(f); boxes.push(f); }
  const ts = talkSpells(ctx);
  if (ts.length) { const m = spellsCard(ctx, 'Магия в разговоре', ts); box.append(m); boxes.push(m); }
  box.append(profsCard(ctx, true), aboutCard(ctx, true), notesCard(ctx));
  if (boxes.length) requestAnimationFrame(() => fitPane(ctx, pane, boxes));
}

// ───────── Г: два листа в одной вкладке (верхний и нижний, как в левой шторке) и вкладка «Отыгрыш» ─────────

/** Два листа: верхний во весь экран минус выглядывающая шапка нижнего; движение вниз докручивает до нижнего. */
let ONE = false; // вариант Д: умения и магия уехали в правую шторку, нижнего листа нет
function pages(pane, peekTitle, peekSub) {
  if (ONE) { const p1 = el('div', 'pb-page pb-one-page'); pane.append(p1); return { wrap: p1, p1, p2: el('div') }; }
  const wrap = el('div', 'pb-pages');
  const p1 = el('div', 'pb-page pb-p1');
  const p2 = el('div', 'pb-page pb-p2');
  const peek = btn('pb-peek', () => wrap.scrollTo({ top: p2.offsetTop, behavior: 'smooth' }));
  peek.append(el('span', 'pb-peek-n', peekTitle), el('span', 'pb-peek-s', peekSub), el('span', 'pb-peek-go', 'Открыть ↓'));
  const back = btn('pb-back', () => wrap.scrollTo({ top: 0, behavior: 'smooth' }));
  back.append(el('span', '', '↑ Наверх'));
  p2.append(back);
  wrap.append(p1, peek, p2);
  pane.append(wrap);
  // подпись-счётчик не влезает рядом с названием — убираем её целиком, а не обрезаем
  requestAnimationFrame(() => { const t = peek.querySelector('.pb-peek-s'); if (t && t.scrollWidth > t.clientWidth + 1) t.remove(); });
  return { wrap, p1, p2 };
}

/** Кости хитов плашкой в строке ресурсов (раньше жили у Телосложения). */
function hdChips(ctx, res) {
  for (const r of resList(ctx.sheet, ctx.hero).filter((x) => x.id.startsWith('hd'))) {
    const b = btn('res-b', () => resSheet(ctx, r.id));
    b.dataset.res = r.id;
    const t = el('div', 'res-t');
    t.append(el('div', 'res-n', `Кости хитов к${r.id.slice(2)}`), pipsOf(r));
    b.append(t);
    res.append(b);
  }
}

/** Г. «Персонаж»: верхний лист — тело героя, нижний — все умения и магия вне боя. */
function mountCharPages(pane, ctx) {
  const all = heroFeats(ctx);
  const spells = calmSpells(ctx);
  const { p1, p2 } = pages(pane, 'Умения и магия', `${all.length} ${plural(all.length, 'умение', 'умения', 'умений')}${spells.length ? ` · ${spells.length} ${plural(spells.length, 'заклинание', 'заклинания', 'заклинаний')}` : ''}`);
  mountCharacter(p1, ctx);
  const grid = /** @type {HTMLElement} */ (p1.querySelector('.char'));
  grid.querySelector('.abs')?.remove();
  grid.classList.add('pb-char', 'pb-top');
  grid.querySelector('.ch-pins').after(quietCard(ctx));
  const res = /** @type {HTMLElement} */ (grid.querySelector('.res'));
  const mag = res.querySelector('.mag');
  const res2 = el('div', 'row res pb-res2');
  if (mag) res2.append(mag);
  hdChips(ctx, res2);
  res.after(res2);
  grid.querySelector('.rest').before(profsCard(ctx, true));
  const f = featGrid(ctx, 'Умения', all, 'is-big');
  p2.append(f);
  const boxes = [f];
  if (spells.length) { const m = spellsCard(ctx, 'Магия вне боя', spells); p2.append(m); boxes.push(m); }
  requestAnimationFrame(() => {
    fitPage(ctx, p2, boxes);
    // свободное место на верхнем листе (большие телефоны) отдаём первым умениям; не влезает и строка — не показываем
    if (ONE) return;
    const top = featGrid(ctx, 'Умения', all, 'is-tight');
    grid.querySelector('.rest').before(top);
    fitPage(ctx, p1, [top]);
    if (p1.scrollHeight > p1.clientHeight + 1) top.remove();
  });
}

/** То же, что fitPane, но меряем лист. */
function fitPage(ctx, page, boxes) {
  const over = () => page.scrollHeight > page.clientHeight + 1;
  const draw = (box) => {
    const { grid, all, card } = box._fit;
    if (box._shown >= all.length) grid.replaceChildren(...all.map(card));
    else grid.replaceChildren(...all.slice(0, box._shown - 1).map(card), box._fit.spells ? moreSpells(ctx, box._fit, box._shown - 1) : moreFeats(ctx, box._fit, box._shown - 1));
    fitEach(grid);
  };
  for (const box of boxes) { box._shown = box._fit.all.length; draw(box); }
  let guard = 60;
  while (over() && guard--) {
    const box = boxes.filter((b) => b._shown > 2).sort((a, b) => Math.ceil(b._shown / 2) - Math.ceil(a._shown / 2))[0];
    if (!box) break;
    box._shown = box._shown % 2 ? box._shown - 1 : box._shown - 2;
    if (box._shown < 2) box._shown = 2;
    draw(box);
  }
}

/** Мировоззрение простыми словами: как герой обычно поступает. */
const ALIGN_WHY = {
  lg: 'Держит слово, чтит закон и помогает тем, кто в беде.', ng: 'Делает добро, как умеет, без оглядки на правила.',
  cg: 'Делает добро по совести, а приказы и законы ему не указ.', ln: 'Порядок, традиция и данное слово важнее чувств.',
  n: 'Сторонится крайностей и поступает по обстоятельствам.', cn: 'Своя свобода дороже всего; поступает, как подскажет настроение.',
  le: 'Берёт своё, но по правилам и через иерархию.', ne: 'Делает что угодно ради выгоды, без жалости и без правил.',
  ce: 'Действует по прихоти, жестоко и не думая о других.',
};

/** Г. «Отыгрыш»: верхний лист — кто я и как себя вести, нижний — умения и магия для разговора. */
function mountRoleplay(pane, ctx) {
  const s = ctx.sheet;
  const hero = ctx.hero;
  if (new URLSearchParams(location.search).has('demo') && !hero.who?.about?.traits) {
    const demo = { traits: 'Улыбаюсь, когда вру. Шучу в самый неподходящий момент.', ideals: 'Свобода: никто не вправе держать меня на цепи.', bonds: 'Должен старому фальшивомонетчику, который меня вытащил из тюрьмы.', flaws: 'Не могу пройти мимо лёгкой наживы.' };
    for (const [k, v] of Object.entries(demo)) ctx.play({ t: 'who.about', k, v });
  }
  const tf = talkFeats(ctx);
  const ts = talkSpells(ctx);
  const n2 = tf.length + ts.length;
  const { p1, p2 } = pages(pane, 'Для разговора', n2 ? `${tf.length ? `${tf.length} ${plural(tf.length, 'умение', 'умения', 'умений')}` : ''}${tf.length && ts.length ? ' · ' : ''}${ts.length ? `${ts.length} ${plural(ts.length, 'заклинание', 'заклинания', 'заклинаний')}` : ''}` : 'пока нет');
  const box = el('div', 'talk pb-role pb-top');
  p1.append(box);

  // 1. Шапка: портрет, имя, раса · предыстория
  const race = ctx.rules.races?.get?.(hero.build?.race);
  const bg = ctx.rules.backgrounds?.get?.(hero.build?.bg);
  const top = el('div', 'tk-top');
  const right = el('div', 'tk-top-r');
  right.append(el('div', 'ch-name', hero.who?.name || 'Герой'), el('div', 'who-sub', [race?.n, bg?.n].filter(Boolean).join(' · ')));
  top.append(heroPic(ctx), right);
  box.append(top);

  // 2. Откуда я: раса и предыстория одной строкой каждая; полный текст по нажатию
  const origin = el('section', 'pb-card pb-origin');
  origin.append(el('h2', 'pb-h', 'Откуда я'));
  for (const [n, t] of [[race?.n, raceTexts[hero.build?.race]], [bg?.n, backgroundTexts[hero.build?.bg]]]) {
    if (!n || !t) continue;
    const b = btn('pb-pr pb-or', () => ctx.drawer.show({ title: n, body: (x) => sayMarked(x, t.f || t.s) }));
    b.append(el('span', 'pb-pr-n', n), el('span', 'pb-pr-v', t.s));
    origin.append(b);
  }
  box.append(origin);

  // 3. Как я поступаю: мировоззрение простыми словами
  const al = hero.who?.align;
  if (al && ALIGN_WHY[al]) {
    const b = btn('pb-card pb-align', () => ctx.drawer.show({ title: ALIGNMENTS[al], body: (x) => say(x, ALIGN_WHY[al] + '\nМировоззрение подсказывает, как герой обычно поступает. Это не запрет: можно отыграть и иначе, если есть причина.') }));
    b.append(el('span', 'pb-btn-n', ALIGNMENTS[al]), el('span', 'pb-btn-v', ALIGN_WHY[al]));
    box.append(b);
  }

  // 4. Характер: четыре поля на виду
  box.append(aboutCard(ctx, true, true));

  // 5. Разговор без броска: чутьё на ложь и языки
  const talk = el('div', 'pb-two');
  const lie = btn('pb-card pb-btn', () => ctx.drawer.show({ title: 'Чутьё на ложь', sub: `${s.passive.insight}`, body: (x) => say(x, 'Пассивная проницательность. Когда вы не ищете ложь нарочно, мастер сравнивает с этим числом Обман собеседника: если его Обман ниже, вы замечаете неладное.') }));
  lie.append(el('span', 'pb-btn-n', `Чутьё на ложь ${s.passive.insight}`), el('span', 'pb-btn-v', 'замечаете без броска'));
  const langs = (s.langs || []).map((id) => LANGS[id] || id);
  const lg = btn('pb-card pb-btn', () => ctx.drawer.show({ title: 'Языки', sub: langs.join(', '), body: (x) => say(x, 'На этих языках вы говорите, читаете и пишете. Без общего языка поймёт только магия.') }));
  lg.append(el('span', 'pb-btn-n', 'Языки'), el('span', 'pb-btn-v', langs.join(', ')));
  talk.append(lie, lg);
  box.append(talk);

  // 6. Заметки: остаток листа
  box.append(notesCard(ctx));

  // нижний лист
  const boxes = [];
  if (tf.length) { const f = featGrid(ctx, 'Умения для разговора', tf, 'is-big'); p2.append(f); boxes.push(f); }
  if (ts.length) { const m = spellsCard(ctx, 'Магия в разговоре', ts); p2.append(m); boxes.push(m); }
  if (!boxes.length) p2.append(el('p', 'pb-empty', 'Умений и заклинаний для разговора пока нет. Они появятся сами, когда герой их получит.'));
  if (boxes.length) requestAnimationFrame(() => fitPage(ctx, p2, boxes));
}

/** Подменить вкладки стенда под вариант. @param {string} v */
export async function applyProbe(v) {
  const tab = (id) => /** @type {any} */ (TABS.find((t) => t.id === id));
  tab('summon').archived = true; // проба: героя без призванных вкладка «Призванные» не показывается
  if (v === 'a') {
    Object.assign(tab('char'), { n: 'Герой', mount: mountHero });
    tab('talk').archived = true;
  } else if (v === 'b') {
    tab('char').mount = mountBodyChar;
    tab('talk').mount = mountRole;
  } else if (v === 'd') {
    tab('char').mount = mountCharPages;
    Object.assign(tab('talk'), { n: 'Отыгрыш', mount: mountRoleplay });
  } else if (v === 'e') {
    ONE = true;
    tab('char').mount = mountCharPages;
    Object.assign(tab('talk'), { n: 'Отыгрыш', mount: mountRoleplay });
  } else if (v === 'c') {
    tab('talk').mount = mountRole;
  }
  const link = document.createElement('link');
  link.rel = 'stylesheet';
  link.href = new URL('./probe.css', import.meta.url).href;
  document.head.append(link);
  await new Promise((ok) => { link.onload = ok; link.onerror = ok; });
}
