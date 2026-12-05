// Стенд листа (тред C1): тестовый чародей на настоящем ядре, облик выбирается адресом ?skin=.
// Расы и предыстории в правилах приложения ещё не внесены, поэтому стенд берёт набор проверок (настоящий чародей
// + бумажные тифлинг и шарлатан). Нажатия живут только в памяти страницы: ничего не сохраняется.
import { standInBundle } from '../../tests/rules/helpers.js';
import { testSorcerer } from '../../tests/rules/test-sorcerer.js';
import { makeRules } from '../../engine/format/check.js';
import { mountSheet } from '../../engine/ui/sheet.js';

const root = /** @type {HTMLElement} */ (document.getElementById('app'));
const tab = new URLSearchParams(location.search).get('tab') || undefined;
mountSheet(root, { hero: testSorcerer(), rules: makeRules(standInBundle()), tab });
document.documentElement.dataset.ready = '1';
