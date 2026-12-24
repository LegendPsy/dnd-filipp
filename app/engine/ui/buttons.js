// @ts-check
// КНОПКИ СО СЛОВАМИ И ЗНАКИ, одни на всё приложение: лист, окно броска, создание героя, главная.
// Каталог одобрен Алексеем 2026-12-24 («кнопка одна, но цвет и размер подстраивается, а форму сделать единую»).
// Вид — kit.css, раздел «КНОПКИ СО СЛОВАМИ». Экран говорит слова и что сделать, вида не касается.
// Файл ничего не подключает: его берёт и главная, а она не должна тянуть за собой весь лист.
//
//   главная   deedBtn  зелёная: делает дело, одна на окно
//             goldBtn  золотая: ведёт к следующему шагу (главная страница, создание героя)
//             .is-wait тусклая: на ней написано, чего не хватает («Выберите заклинание»)
//   тихая     softBtn  второе дело, выход; .is-on — включена
//             foldBtn  раскрывает часть под собой (уголок вниз)
//             riskBtn  опасное: тихая с красным словом
//             addBtn   добавить: тихая с золотым плюсом
//   переход   footBtn  значок, слово, «›»: открывает другое место листа
//   знаки     closeBtn крестик, moreBtn «Читать целиком», editBtn «изменить ›», linkBtn слово-ссылка, infoEl «i»

/** Слова кнопки: одна строка или две — [что сделать, пояснение]. @typedef {string | [string, string]} Words */

/** Сменить слова на готовой кнопке. @param {HTMLElement} b @param {Words} label */
export function setWords(b, label) {
  const two = Array.isArray(label);
  b.classList.toggle('go-two', two);
  if (!two) { b.textContent = label; return; }
  const [n, sub] = [document.createElement('b'), document.createElement('small')];
  n.textContent = label[0];
  sub.textContent = label[1];
  b.replaceChildren(n, sub);
}

/** @param {string} cls @param {Words} label @param {(e: MouseEvent) => void} onTap */
function word(cls, label, onTap) {
  const b = document.createElement('button');
  b.type = 'button';
  b.className = cls;
  setWords(b, label);
  b.addEventListener('click', onTap);
  return b;
}
/** @param {string} [cls] */
const and = (cls) => (cls ? ' ' + cls : '');

/** Главное дело окна или раздела. Одно на окно. @param {Words} label @param {(e: MouseEvent) => void} onTap @param {string} [cls] */
export const deedBtn = (label, onTap, cls) => word('go' + and(cls), label, onTap);

/** Главная кнопка, которая ведёт к следующему шагу. @param {Words} label @param {(e: MouseEvent) => void} onTap @param {string} [cls] */
export const goldBtn = (label, onTap, cls) => word('go go-gold' + and(cls), label, onTap);

/** Та же золотая, но ссылкой: ведёт на другую страницу. @param {string} label @param {string} href @param {string} [cls] */
export function goldLink(label, href, cls) {
  const a = document.createElement('a');
  a.className = 'go go-gold' + and(cls);
  a.textContent = label;
  a.href = href;
  return a;
}

/** Тихая кнопка: переход или второе дело. @param {Words} label @param {(e: MouseEvent) => void} onTap @param {string} [cls] */
export const softBtn = (label, onTap, cls) => word('go go-soft' + and(cls), label, onTap);

/** Тихая, которая раскрывает часть под собой: открыта — .is-on. @param {Words} label @param {(e: MouseEvent) => void} onTap @param {string} [cls] */
export const foldBtn = (label, onTap, cls) => word('go go-soft go-fold' + and(cls), label, onTap);

/** Опасная кнопка (выйти, удалить). @param {Words} label @param {(e: MouseEvent) => void} onTap @param {string} [cls] */
export const riskBtn = (label, onTap, cls) => word('go go-soft bg-drop' + and(cls), label, onTap);

/** Добавить: на плюсе и слове ничего лишнего («Находка», «Запись»). @param {Words} label @param {(e: MouseEvent) => void} onTap @param {string} [cls] */
export const addBtn = (label, onTap, cls) => word('go go-soft go-add' + and(cls), label, onTap);

/** Крестик окна: круг 32, нажимается 44. @param {(e: MouseEvent) => void} onTap @param {string} [cls] @param {string} [say] */
export function closeBtn(onTap, cls, say = 'Закрыть') {
  const b = word('x-b' + and(cls), '', onTap);
  b.setAttribute('aria-label', say);
  return b;
}

/**
 * «Читать целиком». Уголок говорит, где откроется: вниз — здесь же, вправо (away) — в другом окне.
 * @param {(e: MouseEvent) => void} onTap @param {{away?: boolean, cls?: string}} [o]
 */
export const moreBtn = (onTap, o = {}) => word('more-b' + (o.away ? ' is-away' : '') + and(o.cls), 'Читать целиком', onTap);

/** «изменить ›» справа от названия раздела. @param {(e: MouseEvent) => void} onTap @param {string} [cls] */
export const editBtn = (onTap, cls) => word('edit-b' + and(cls), 'изменить', onTap);

/** Слово-ссылка, которое само что-то делает («Впишите число»): точки под словом, как у ссылок в тексте. @param {string} label @param {(e: MouseEvent) => void} onTap @param {string} [cls] */
export const linkBtn = (label, onTap, cls) => word('lnk' + and(cls), label, onTap);

/** Знак «i»: правило или описание. must — перед выбором это надо учесть, знак закрашен. in — стоит внутри своей кнопки, сам не нажимается. @param {{must?: boolean, cls?: string, in?: boolean}} [o] */
export function infoEl(o = {}) {
  const i = document.createElement('span');
  i.className = 'i-b' + (o.must ? ' is-must' : '') + and(o.cls);
  i.textContent = 'i';
  if (!o.in) i.setAttribute('role', 'button');
  return i;
}

/**
 * Кнопка-переход: значок, слово, «›»; под словом — что сейчас включено. Стоит внизу листа, наверху «Боя» и внизу
 * левой шторки.
 * @param {string} cls имя перехода (по нему его находят проверки и подсветка отказа)
 * @param {Element} icon @param {string} name @param {(e: MouseEvent) => void} tap @param {string} [on] включено сейчас
 */
export function footBtn(cls, icon, name, tap, on = '') {
  const b = word(`foot-b ${cls}`, '', tap);
  const span = (/** @type {string} */ c, /** @type {string} */ s) => {
    const e = document.createElement('span');
    e.className = c;
    e.textContent = s;
    return e;
  };
  icon.classList.add('foot-ic');
  const t = span('foot-t', '');
  t.append(span('foot-n', name));
  if (on) { b.classList.add('has-on'); t.append(span('foot-on', on)); }
  b.append(icon, t, span('foot-more', '›'));
  return b;
}

/**
 * Своя кнопка героя в нижнем ряду «Персонажа» (третье место): имя, под ним знаки того, что внутри.
 * @param {string} cls имя кнопки @param {string} name @param {Node[]} signs @param {() => void} tap @param {string} say вся кнопка словами
 */
export function ownFootBtn(cls, name, signs, tap, say) {
  const b = word(`foot-b foot-own ${cls}`, '', tap);
  const n = document.createElement('span'), s = document.createElement('span');
  n.className = 'foot-own-n';
  n.textContent = name;
  s.className = 'foot-own-s';
  s.append(...signs);
  b.append(n, s);
  b.setAttribute('aria-label', say);
  return b;
}
