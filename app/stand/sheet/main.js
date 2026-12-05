// Стенд листа (тред C1): тестовый чародей на настоящем ядре. Вкладка адресом ?tab=char|talk|….
// Правила — настоящие rules/2014 плюс то, чего в них ещё нет (fixture.js). Нажатия живут только в памяти страницы.
import { rules2014 } from '../../rules/2014/index.js';
import { makeRules } from '../../engine/format/check.js';
import { mountSheet } from '../../engine/ui/sheet.js';
import { FIXTURE } from './fixture.js';

/** Настоящие правила; недостающее берём из стенда, своё у правил главнее. */
function standRules() {
  const real = rules2014();
  /** @param {any[]} have @param {any[]} add */
  const join = (have, add) => [...have, ...add.filter((x) => !have.some((h) => h.id === x.id))];
  return makeRules({
    ...real,
    // расы героя-образца считаются по бумаге (его лист проверен руками), настоящие расы 2014 идут следом
    races: join(FIXTURE.races, real.races || []),
    backgrounds: join(real.backgrounds || [], FIXTURE.backgrounds),
    items: join(real.items || [], FIXTURE.items),
  });
}

const root = /** @type {HTMLElement} */ (document.getElementById('app'));
const tab = new URLSearchParams(location.search).get('tab') || undefined;
mountSheet(root, { hero: structuredClone(FIXTURE.hero), rules: standRules(), tab });
document.documentElement.dataset.ready = '1';
