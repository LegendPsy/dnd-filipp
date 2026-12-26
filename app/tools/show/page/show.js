// ВИТРИНА: сама страница. Берёт собранное (data.js) и ставит каждый элемент в те же рамки, что вокруг него на экране.
// @ts-nocheck
/* eslint-disable */
const D = window.SHOW, root = document.getElementById('sh'), html = document.documentElement;
html.classList.add('sh-html');
html.dataset.ready = '1';

const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text !== undefined) e.textContent = text; return e; };
let skin = 'glass', press = false, uid = 0;

/** Рисунки из общей таблицы; имена заливок внутри рисунка у каждого свои, иначе вторая плитка возьмёт заливку первой. */
const own = (s) => { const n = ++uid; return s.replace(/ id="(?!app")([^"]+)"/g, ` id="$1-${n}"`).replace(/url\(((?:&quot;)?)#([^)"&]+)/g, `url($1#$2-${n}`).replace(/href="#([^"]+)"/g, `href="#$1-${n}"`); };
const full = (h) => own(h.replace(/<s-v n="(\d+)"><\/s-v>/g, (_, n) => D.art[n]));

/** Элемент в своих рамках. */
function mount(x) {
  const stage = el('div', 'sh-stage' + (x.paper ? ' sh-paper' : ''));
  let at = stage;
  for (const [tag, a] of D.chains[x.up]) {
    const e = document.createElement(tag);
    for (const [k, v] of Object.entries(a)) e.setAttribute(k, v);
    e.classList.add('sh-up');
    at.append(e);
    at = e;
  }
  const t = document.createElement('template');
  t.innerHTML = full(x.html);
  const it = t.content.firstElementChild;
  it.classList.add('sh-it');
  if (x.d !== 'inline') { it.style.setProperty('display', x.d, 'important'); it.style.setProperty('width', x.w + 'px', 'important'); it.style.setProperty('height', x.h + 'px', 'important'); }
  for (const b of [it, ...it.querySelectorAll('button, a, input, textarea, [tabindex]')]) b.setAttribute('tabindex', '-1');
  at.append(it);
  stage.dataset.w = x.w;
  return stage;
}

const kindOf = Object.fromEntries(D.kinds.map((k) => [k.code, k]));
const shown = D.kinds.filter((k) => k.show.length);

const top = el('header', 'sh-top');
top.append(el('h1', '', 'Витрина элементов приложения'),
  el('p', '', `Здесь отдельно стоит каждый кубик, из которого собрано приложение: ${shown.length} видов, ${shown.reduce((n, k) => n + k.show.length, 0)} образцов. Это сами детали из приложения, а не картинки: сменится скин, и все они сменятся вместе с ним.`),
  el('p', '', 'Скин меняет только обложку. Размер, место, слова и нажатие у каждого элемента остаются как есть.'),
  el('p', '', 'Замечание можно назвать кодом, например «поправь ПЛ-3».'));

const bar = el('div', 'sh-bar'), row = el('div', 'sh-row'), seg = el('div', 'sh-seg');
seg.setAttribute('role', 'group'); seg.setAttribute('aria-label', 'Какой скин надет');
const HINT = { glass: '', loud: 'Все краски скина стали зелёными. Другого цвета остались только рисунки: звезда вдохновения, луна, знак нового уровня, значки запасов.', diary: 'Проба: другой облик на тех же деталях. Размеры и места прежние, сменились только краски, шрифт заголовков и готовые картинки: бумага, красная кожа, сургуч, щит, монеты.' };
const hint = el('p', 'sh-hint');
for (const [k, n] of [['glass', 'Стекло'], ['loud', 'Зелёная проверка'], ['diary', 'Дневник']]) { const b = el('button', '', n); b.type = 'button'; b.dataset.k = k; b.onclick = () => wear(k); seg.append(b); }
const pb = el('button', 'sh-press-b', 'Нажатые'); pb.type = 'button';
pb.onclick = () => { press = !press; dress(); };
row.append(seg, pb);
const jump = el('nav', 'sh-jump'); jump.setAttribute('aria-label', 'Разделы');
bar.append(row, jump, hint);
root.append(top, bar);

// заготовки: из чего рисуется обложка
const bl = el('section', 'sh-group'); bl.id = 'blanks';
bl.append(el('h2', '', 'Заготовки обложки'), el('p', '', 'Нейросеть рисует не каждый элемент, а эти заготовки. Приложение само надевает их на все элементы ниже, поэтому окна складываются из одного материала.'));
const ul = el('ul', 'sh-blanks');
for (const [id, b] of Object.entries(D.blanks)) {
  const li = el('li'), on = shown.filter((k) => k.b.includes(id));
  li.append(el('b', '', b.n), el('span', '', `${b.s[0].toUpperCase()}${b.s.slice(1)}; ${b.t}.`), el('br'));
  for (const k of on.slice(0, 6)) { const a = el('a', '', k.code); a.href = '#' + k.code; a.title = k.n; li.append(a); }
  if (on.length > 6) li.append(document.createTextNode(`и ещё ${on.length - 6}`));
  ul.append(li);
}
bl.append(ul);
root.append(bl);
const link = (id, n) => { const a = el('a', '', n); a.href = '#' + id; jump.append(a); };
link('blanks', 'Заготовки');

const lazy = new IntersectionObserver((list) => { for (const e of list) if (e.isIntersecting) { lazy.unobserve(e.target); fill(e.target); } }, { rootMargin: '1200px 0px' });
for (const [g, n, w] of D.groups) {
  const list = shown.filter((k) => k.g === g);
  if (!list.length) continue;
  const s = el('section', 'sh-group'); s.id = 'g-' + g;
  s.append(el('h2', '', n), el('p', '', w));
  link('g-' + g, n);
  for (const k of list) {
    const box = el('article', 'sh-kind'); box.id = k.code;
    const card = el('div', 'sh-card'), h = el('h3');
    h.append(el('span', 'sh-code', k.code), document.createTextNode(k.n));
    card.append(h, el('p', '', k.w));
    const dl = el('dl', 'sh-pass');
    const line = (a, b) => dl.append(el('dt', '', a), el('dd', '', b));
    line('Обложка', k.b.map((b, i) => (i ? D.blanks[b].n.toLowerCase() : D.blanks[b].n)).join(' + '));
    if (k.keep) line('Сохранить', k.keep);
    card.append(dl);
    const set = el('div', 'sh-set');
    box.append(card, set);
    s.append(box);
    lazy.observe(box);
  }
  root.append(s);
}

/** Поставить образцы вида: по мере прокрутки, чтобы страница открывалась сразу. */
function fill(box) {
  const k = kindOf[box.id], set = box.querySelector('.sh-set');
  if (set.childElementCount) return;
  for (const x of k.show) {
    const f = el('figure', 'sh-one'), st = mount(x);
    f.append(st, el('figcaption', '', [x.s, `${Math.round(x.w)} × ${Math.round(x.h)}`].filter(Boolean).join(', ')));
    set.append(f);
    for (const s of st.querySelectorAll('[data-top]')) s.scrollTop = +s.dataset.top;
  }
  dress(box);
  fit(box);
}
/** Окно шире места на экране: показать целиком, уменьшив. */
function fit(box) {
  for (const s of box.querySelectorAll('.sh-stage')) { const room = box.querySelector('.sh-set').clientWidth, w = +s.dataset.w; s.style.zoom = w > room ? String(room / w) : ''; }
}
addEventListener('resize', () => { for (const b of document.querySelectorAll('.sh-kind')) fit(b); });

/** Надеть скин и «нажатое» на то, что уже стоит. */
function dress(box = root) {
  for (const e of box.querySelectorAll(skin === 'diary' ? '.skin-glass' : '.skin-diary')) { e.classList.remove('skin-glass', 'skin-diary'); e.classList.add(skin === 'diary' ? 'skin-diary' : 'skin-glass'); }
  for (const e of box.querySelectorAll('.sh-it')) {
    e.classList.toggle('sh-press', press);
    if (e.matches('button, a')) e.classList.toggle('is-down', press); // так приложение отмечает деталь под пальцем: engine/ui/press.js
  }
  for (const b of seg.children) b.setAttribute('aria-pressed', String(b.dataset.k === skin));
  pb.setAttribute('aria-pressed', String(press));
  const say = [HINT[skin], press ? 'Все кнопки сейчас как под пальцем: приложение чуть уменьшает их, картинка скина для этого не нужна.' : ''].filter(Boolean).join(' ');
  hint.textContent = say; hint.hidden = !say;
}
function wear(k) {
  skin = k;
  document.documentElement.dataset.skin = k === 'diary' ? 'diary' : 'glass'; // как в приложении: краски нужны и вне листа
  document.getElementById('skin-loud').disabled = k !== 'loud';
  document.getElementById('skin-as-is').disabled = k === 'loud';
  dress();
}

// «Нажатые»: те же правила, что приложение показывает под пальцем (:active), включаются кнопкой
for (const sheet of document.styleSheets) {
  if (!/(app|loud)\.css/.test(sheet.href || '')) continue;
  const copy = (list, into) => {
    for (let i = list.length - 1; i >= 0; i--) {
      const r = list[i];
      if (r.cssRules && !r.selectorText) copy(r.cssRules, r);
      else if (r.selectorText?.includes(':active')) into.insertRule(r.cssText.replace(r.selectorText, r.selectorText.replaceAll(':active', '.sh-press')), i + 1);
    }
  };
  try { copy(sheet.cssRules, sheet); } catch { /* чужой файл стилей закрыт для чтения */ }
}
const all = window.SHOW_ALL = () => { for (const b of document.querySelectorAll('.sh-kind')) fill(b); }; // проверке тоже нужно всё сразу
/** Прыжок к разделу или коду: сначала поставить всё, иначе образцы встанут уже после прыжка и сдвинут страницу. */
function go() {
  const to = location.hash && document.getElementById(decodeURIComponent(location.hash.slice(1)));
  if (!to) return;
  all();
  html.style.scrollPaddingTop = bar.offsetHeight + 'px';
  to.scrollIntoView();
}
addEventListener('hashchange', go);
root.addEventListener('click', (e) => { if (e.target.closest('a[href="' + location.hash + '"]')) go(); }); // то же место второй раз
wear('glass');
go();
