// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: stand/create/main.js
import { rules2014 } from '../../rules/2014/index.js';
import { quick } from '../../rules/2014/create/quick.js';
import { makeRules } from '../../engine/format/check.js';
import { mountCreate } from '../../engine/ui/create/make.js';
import { mountSheet } from '../../engine/ui/sheet.js';
const KEY = 'app-create-draft';
const root = (document.getElementById('app'));
const rules = makeRules(rules2014());
function load() {
    if (new URLSearchParams(location.search).get('new'))
        return null;
    try {
        return JSON.parse(localStorage.getItem(KEY) || 'null');
    }
    catch (_a) {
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
        }
        catch (_a) { }
    },
    onMenu: () => { document.documentElement.dataset.menu = '1'; },
    onDone: (hero) => {
        localStorage.removeItem(KEY);
        mountSheet(root, { hero, rules, tab: 'char' });
        document.documentElement.dataset.made = '1';
    },
});
document.documentElement.dataset.ready = '1';
