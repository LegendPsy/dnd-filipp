// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: engine/ui/roll-meaning.js
import { ABILITY_OF } from './words.js';
export const ROLL_NAMES = ({
    check: 'Проверка', save: 'Спасбросок', skill: 'Проверка', attack: 'Атака', dmg: 'Урон', heal: 'Лечение', init: 'Инициатива',
    conc: 'Концентрация', death: 'Спасбросок от смерти', hd: 'Кость хитов', lvhp: 'Хиты нового уровня', thp: 'Временные хиты', charges: 'Заряды',
    surge: 'К20 на волну дикой магии', 'surge-table': 'Таблица волн', recharge: 'Перезарядка',
});
export function rollMeaning(e, events) {
    return [meaning(e, events), e.one ? `Выпала 1: «${e.one}»` : '', e.edge ? `Можно «${e.edge}»` : ''].filter(Boolean).join('. ');
}
function meaning(e, events) {
    var _a, _b, _c, _d, _e, _f, _g, _h, _j, _k;
    const after = events.slice(events.indexOf(e) + 1);
    const next = (t) => after.find((x) => x.t === t);
    switch (e.kind) {
        case 'death': {
            const s = next('death.save');
            if (!s)
                return '';
            if (s.up)
                return '20: вы приходите в себя с 1 хитом';
            if (next('death.dead'))
                return 'Третий провал: герой погиб';
            if (next('death.stable'))
                return 'Третий успех: вы стабильны';
            if (s.ok)
                return `Успех, ${(_a = s.okN) !== null && _a !== void 0 ? _a : 1} из 3`;
            return s.v === 1 ? `1 на кубике: два провала, ${(_b = s.failN) !== null && _b !== void 0 ? _b : 2} из 3` : `Провал, ${(_c = s.failN) !== null && _c !== void 0 ? _c : 1} из 3`;
        }
        case 'conc': {
            const c = next('conc.check');
            const ok = c ? c.ok : e.ok;
            if (ok === undefined)
                return '';
            return ok ? `Сл ${(_d = c === null || c === void 0 ? void 0 : c.dc) !== null && _d !== void 0 ? _d : e.dc}: концентрация удержана` : `Сл ${(_e = c === null || c === void 0 ? void 0 : c.dc) !== null && _e !== void 0 ? _e : e.dc}: концентрация потеряна`;
        }
        case 'attack':
            if (e.sure)
                return 'Промах стал попаданием';
            if (e.crit)
                return 'Критическое попадание';
            if (e.fumble)
                return '1 на кубике: промах';
            return e.fate === true ? `${e.dice[0].v} из знамения. Скажите мастеру итог: попали или нет` : 'Назовите число мастеру: попали или нет';
        case 'init':
            return e.swap === undefined ? 'Назовите мастеру: это ваша инициатива' : `Поменялись: ваша инициатива ${e.swap}, у союзника ${e.total}. Скажите мастеру`;
        case 'dmg':
            return whomWords(e.whom) || 'Назовите урон мастеру';
        case 'heal':
            return 'Столько хитов лечит';
        case 'hd':
            return 'Столько хитов вернулось';
        case 'lvhp':
            return 'Телосложение прибавится само';
        case 'thp':
            return 'Столько временных хитов';
        case 'die': {
            const h = next('hp.hit');
            if ((h === null || h === void 0 ? void 0 : h.less) !== undefined)
                return `Урон меньше на ${h.less}: получено ${h.n}`;
            return e.of === 'portent-roll' || e.of === 'portent' ? 'Запомнено: подставите вместо любого к20' : '';
        }
        case 'surge':
            return e.total === ((_f = e.wave) !== null && _f !== void 0 ? _f : 1) ? `${(_g = e.wave) !== null && _g !== void 0 ? _g : 'Единица'}: волна дикой магии` : `Волны нет: она только на ${(_h = e.wave) !== null && _h !== void 0 ? _h : 'единице'}`;
    }
    if (e.fail)
        return 'Провал сам, без броска';
    if (e.of === 'rest-short' && e.dc !== undefined)
        return e.ok ? `Сл ${e.dc}: успех, отдых удался` : `Сл ${e.dc}: провал, отдых ничего не дал`;
    if (((_j = e.tags) === null || _j === void 0 ? void 0 : _j.includes('loose')) && e.dc !== undefined)
        return e.ok ? `Сл ${e.dc}: успех, он выходит из-под контроля` : `Сл ${e.dc}: провал, он слушается вас`;
    if (((_k = e.tags) === null || _k === void 0 ? void 0 : _k.includes('hide')) && e.dc !== undefined)
        return e.ok ? `Сл ${e.dc}: вы спрятались и невидимы. Найти вас: Сл ${e.total}` : `Сл ${e.dc}: спрятаться не вышло`;
    if (e.dc !== undefined && e.ok !== undefined)
        return `Сл ${e.dc}: ${e.ok ? 'успех' : 'провал'}`;
    if (e.kind === 'check' || e.kind === 'skill' || e.kind === 'save')
        return e.fate === true ? `${e.dice[0].v} из знамения. Назовите итог мастеру` : 'Назовите число мастеру';
    return '';
}
function whomWords(w) {
    if ((w === null || w === void 0 ? void 0 : w.who) === 'near')
        return `Врагам в ${w.r} футах, кто провалит спасбросок ${ABILITY_OF[(w.ab)]}, сложность ${w.dc}${w.half ? '. Остальным половина' : ''}`;
    if (!(w === null || w === void 0 ? void 0 : w.alone))
        return '';
    return w.who === 'both' ? 'Урон воплей: и раненому, и ещё одному врагу' : 'Урон воплей: другому врагу в 30 футах от раненого';
}
export const whomRow = (e) => { var _a, _b; return (((_a = e.whom) === null || _a === void 0 ? void 0 : _a.who) === 'both' ? 'Вопли: и второму столько же' : ((_b = e.whom) === null || _b === void 0 ? void 0 : _b.who) === 'other' ? 'Вопли: другому врагу' : ''); };
