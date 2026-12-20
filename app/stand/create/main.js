// Стенд создания героя (тред E6): девять шагов на настоящих правилах 2014. Черновик живёт на телефоне
// (app-create-draft), перезагрузка ничего не теряет. «Создать героя» открывает лист нового героя (нажатия в памяти).
// ?new=1 — начать с чистого черновика.
import { rules2014 } from '../../rules/2014/index.js';
import { quick } from '../../rules/2014/create/quick.js';
import { makeRules } from '../../engine/format/check.js';
import { mountCreate } from '../../engine/ui/create/make.js';
import { mountSheet } from '../../engine/ui/sheet.js';

const KEY = 'app-create-draft';
const root = /** @type {HTMLElement} */ (document.getElementById('app'));
const rules = makeRules(rules2014());

/** @returns {{d: any, cur: string}|null} */
function load() {
  if (new URLSearchParams(location.search).get('new')) return null;
  try {
    return JSON.parse(localStorage.getItem(KEY) || 'null');
  } catch {
    return null;
  }
}

mountCreate(root, {
  rules: rules2014(),
  quick,
  saved: load(),
  onSave: (s) => {
    try {
      localStorage.setItem(KEY, JSON.stringify(s));
    } catch { /* место кончилось: черновик живёт только в памяти */ }
  },
  onMenu: () => { document.documentElement.dataset.menu = '1'; },
  onDone: (hero) => {
    localStorage.removeItem(KEY);
    mountSheet(root, { hero, rules, tab: 'char' });
    document.documentElement.dataset.made = '1';
  },
});
document.documentElement.dataset.ready = '1';
