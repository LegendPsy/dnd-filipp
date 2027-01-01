// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: engine/shell/login-door.js
import { doorPage } from '../ui/login-door.js';
import { enablePress } from '../ui/press.js';
import '../ui/skin.js';
const root = (document.getElementById('app'));
enablePress(document);
doorPage(root, localStorage).then(() => { document.documentElement.dataset.ready = '1'; });
