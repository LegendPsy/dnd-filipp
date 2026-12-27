// Запуск страницы входа для значка (vhod-proba/index.html). Приложение она не загружает и не обновляет.
import { doorPage } from '../ui/login-door.js';
import { enablePress } from '../ui/press.js';
import '../ui/skin.js'; // ставит имя облика на страницу: кнопкам нужны его краски

const root = /** @type {HTMLElement} */ (document.getElementById('app'));
enablePress(document);
doorPage(root, localStorage).then(() => { document.documentElement.dataset.ready = '1'; });
