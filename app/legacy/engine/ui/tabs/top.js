// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: engine/ui/tabs/top.js
import { signed } from '../words.js';
import { el, btn, say, heroPic, picBox, fitLabels, keepFit } from './parts.js';
import { undoBtn, hpSheet } from './fight.js';
import { formNow, formMark, formInfo, leftText } from '../form.js';
import { acSheet } from './ac.js';
import { gearBtn } from '../gear.js';
import { settingsSheet } from '../settings.js';
import { warmPics } from '../../body/gl/pics.js';
import { beingGlyph } from '../being-signs.js';
import { levelPlus } from '../level-sign.js';
import { wardHeart } from './ward.js';
import { byScreen } from '../wide-mode.js';
export function acWhy(s) {
    const what = { unarmored: 'без доспеха: 10 + Ловкость', armor: 'доспех', shield: 'щит' };
    return (s.acParts || []).map((p) => `${(what)[p.what] || p.n || p.what} ${p.v}`).join(', ') || `${s.ac}`;
}
export function sheetTop(ctx, v) {
    const top = el('div', 'hero-top ch-top' + (v.cls ? ` ${v.cls}` : '') + (v.hp ? '' : ' no-hp') + (v.mark ? ' has-mark' : ''));
    const pic = v.pic;
    const help = btn('ft-ic ft-help', () => (ctx.learn ? ctx.learn.open(ctx, v.help) : v.help()));
    help.setAttribute('aria-label', ctx.learn ? 'Обучение и справка' : 'Справка');
    help.append(el('b', '', '?'));
    const gear = gearBtn(() => settingsSheet(ctx));
    if (v.ac !== null && v.ac !== undefined)
        pic.append(acTile(v.ac, v.onAc || (() => { })));
    pic.append(undoBtn(ctx), help, gear);
    const right = el('div', 'ch-right');
    const who = v.onName ? btn('ch-who who', v.onName) : el('div', 'ch-who who');
    if (v.onName)
        who.setAttribute('aria-label', v.say || v.n);
    who.append(el('div', 'ch-name who-name', v.n));
    right.append(who);
    if (v.hp)
        right.append(hpPlate(v.hp));
    else if (v.noHp)
        right.append(el('p', 'hp-none', v.noHp));
    if (v.sub) {
        const low = el('div', 'ch-low');
        const sub = v.onName ? btn('ch-subb', v.onName) : el('div', 'ch-subb');
        if (typeof v.sub === 'string')
            sub.append(el('div', 'ch-sub who-sub', v.sub));
        else
            sub.append(v.sub);
        if (v.plus)
            low.append(v.plus);
        low.append(sub);
        right.append(low);
    }
    if (v.mark) {
        v.mark.classList.add('top-mark');
        right.append(v.mark);
    }
    top.append(pic, right);
    const heart = () => { var _a; return (((_a = (right.querySelector('.hp-seal'))) === null || _a === void 0 ? void 0 : _a.offsetWidth) || 0) + (top.classList.contains('has-ward') ? 50 : 0); };
    keepFit(right, '.ch-name', () => fitName(right, right.clientWidth - heart() - 8));
    fitLabels(right, '.ch-sub', '--sub-fit', () => right.clientWidth - heart() * .55);
    return top;
}
const ONE = 16, TWO = 16, LEAST = 11;
function fitName(right, room) {
    const n = (right.querySelector('.ch-name'));
    n.classList.remove('is-two', 'is-cut');
    n.style.width = '';
    right.style.removeProperty('--who-fit');
    const full = parseFloat(getComputedStyle(n).fontSize);
    const put = (px) => right.style.setProperty('--who-fit', String(Math.floor(px / full * 1000) / 1000));
    if (n.scrollWidth <= room)
        return;
    const px = full * room / n.scrollWidth;
    if (px >= ONE) {
        put(px);
        return;
    }
    n.classList.add('is-two');
    n.style.width = `${room}px`;
    for (let p = TWO; p >= LEAST; p -= .5) {
        put(p);
        if (n.scrollWidth <= room + 1 && n.scrollHeight <= p * 2.2 + 2)
            return;
    }
    right.style.setProperty('--who-fit', String(LEAST / full));
    n.classList.add('is-cut');
}
export function heroTop(ctx, o = {}) {
    var _a, _b;
    const s = ctx.sheet;
    const form = formNow(ctx);
    const help = () => (o.help ? o.help() : topHelp(ctx));
    const mark = formMark(ctx);
    const onAc = () => acSheet(ctx);
    const name = ((_a = ctx.hero.who) === null || _a === void 0 ? void 0 : _a.name) || 'Герой';
    if (form) {
        const type = ((_b = ctx.rules.creatures.get(form.id)) === null || _b === void 0 ? void 0 : _b.type) || '';
        const face = el('i', 'sm2-face');
        face.innerHTML = beingGlyph(form.id, type);
        const pic = picBox(face, ' sm2-pic');
        const own = form.hp.own, down = own && form.hp.cur <= 0;
        const hint = own && !down ? null : el('span', own ? 'hp-hint' : 'hp-hint is-me');
        if (down)
            hint === null || hint === void 0 ? void 0 : hint.append(deathPips(s.death), ` ${ZERO_HINT[zeroState(s)]}`);
        else if (!own) {
            const me = heroPic(ctx);
            me.classList.add('ft-me');
            me.setAttribute('aria-hidden', 'true');
            hint === null || hint === void 0 ? void 0 : hint.append(me, `свои ${s.hp.cur} / ${s.hp.max}`);
        }
        return sheetTop(ctx, {
            cls: 'is-form', pic, n: form.n, say: `${form.n}: ваш облик, открыть «Кто я сейчас»`, onName: () => formInfo(ctx),
            sub: [name, leftText(ctx)].filter(Boolean).join(' · '),
            ac: form.ac, onAc, mark, help,
            hp: { cur: form.hp.cur, max: form.hp.max, temp: form.hp.temp, seal: type || 'beast', hint, zero: form.hp.cur <= 0,
                ...(own ? {} : { say: `Хиты облика ${form.hp.cur} из ${form.hp.max}, свои ${s.hp.cur} из ${s.hp.max}: ранили или вылечили` }), onTap: () => hpSheet(ctx, down ? 'death' : 'hurt') },
        });
    }
    let hint = null;
    if (s.hp.cur <= 0) {
        hint = el('span', 'hp-hint');
        const words = ZERO_HINT[zeroState(s)];
        hint.append(deathPips(s.death), ` ${byScreen(words, words, words.replace('спасбросок ', ''))}`);
    }
    return wardHeart(ctx, sheetTop(ctx, {
        pic: heroPic(ctx), n: name, say: `${name}, ${s.lvl} уровень: открыть «Путь героя»`, onName: () => ctx.grow(), sub: lvlLine(ctx),
        plus: o.plus && s.lvl < 20 ? levelPlus(ctx) : null,
        ac: s.ac, onAc, mark, help,
        hp: { cur: s.hp.cur, max: s.hp.max, temp: s.hp.temp, hint, zero: s.hp.cur <= 0, onTap: () => hpSheet(ctx, s.hp.cur > 0 ? 'hurt' : 'death') },
    }));
}
function acTile(v, onTap) {
    const ac = btn('tile vit-ac', onTap);
    ac.setAttribute('aria-label', `Класс доспеха ${v}`);
    const acv = el('span', 'tile-v');
    acv.append(el('b', '', `${v}`));
    ac.append(el('span', 'tile-l', 'Класс доспеха'), acv);
    return ac;
}
function hpPlate(hp) {
    const word = hp.word || 'Хиты';
    const b = btn('tile vit-hp', hp.onTap);
    b.setAttribute('aria-label', hp.say || `${word} ${hp.cur} из ${hp.max}: ранили или вылечили`);
    const bar = el('div', 'hp-bar');
    const fill = el('div', 'hp-fill');
    fill.style.width = `${Math.max(0, Math.min(1, hp.cur / hp.max)) * 100}%`;
    const hv = el('span', 'tile-v');
    hv.append(el('span', 'tile-l', word), el('b', '', `${hp.cur}`), el('small', '', `/ ${hp.max}${hp.temp ? ` +${hp.temp}` : ''}`));
    bar.append(fill, hv);
    if (hp.zero)
        b.classList.add('is-zero');
    const line = el('div', 'hp-line');
    line.append(bar, hpSeal(hp, hp.seal), el('i', 'hp-tap'));
    b.append(line);
    if (hp.hint)
        b.append(hp.hint);
    return b;
}
export const zeroState = (s) => { var _a, _b, _c, _d, _e; return (((_a = s.death) === null || _a === void 0 ? void 0 : _a.dead) ? 'dead' : ((_c = (_b = s.hp) === null || _b === void 0 ? void 0 : _b.cur) !== null && _c !== void 0 ? _c : 1) > 0 ? '' : ((_d = s.death) === null || _d === void 0 ? void 0 : _d.stable) ? 'stable' : ((_e = s.flags) === null || _e === void 0 ? void 0 : _e.zeroAwake) ? 'awake' : 'dying'); };
const ZERO_HINT = { dead: 'герой погиб', stable: 'вы стабильны', awake: 'спасбросок от смерти', dying: 'спасбросок от смерти' };
export function deathPips(d) {
    const p = el('span', 'ft-death');
    for (let i = 0; i < 3; i++) {
        const x = el('i', 'ft-dp ft-dp-ok');
        if (i < ((d === null || d === void 0 ? void 0 : d.ok) || 0))
            x.classList.add('is-on');
        p.append(x);
    }
    p.append(el('span', 'ft-death-gap'));
    for (let i = 0; i < 3; i++) {
        const x = el('i', 'ft-dp ft-dp-fail');
        if (i < ((d === null || d === void 0 ? void 0 : d.fail) || 0))
            x.classList.add('is-on');
        p.append(x);
    }
    return p;
}
function lvlLine(ctx) {
    const line = el('div', 'ch-sub who-sub');
    const t = el('span', 'who-lvl');
    t.append(el('b', '', `${ctx.sheet.lvl}`), ' уровень');
    line.append(t);
    return line;
}
function topHelp(ctx) {
    ctx.drawer.show({
        title: 'Шапка героя', sub: 'справка',
        body: (box) => {
            say(box, 'Шапка одинаковая на каждой вкладке.');
            say(box, 'Сердце с полосой — ваши хиты. Нажмите на сердце или на полосу, чтобы записать урон, лечение или временные хиты. Лист сам проверит концентрацию и спасброски от смерти.');
            say(box, `Щит на углу портрета — класс доспеха ${ctx.sheet.ac}. Нажмите, чтобы узнать, из чего он сложен и что у вас может его поднять: заклинания, укрытие, щит, умения.`);
            say(box, 'Шестерёнка на левом верхнем углу открывает настройки. Там ваш герой (имя, портрет, сохранение, другой телефон), оформление (как выглядит весь лист), кубики и вид листа. Внизу выход в начальное меню.');
            say(box, 'Стрелка «↶» на левом нижнем углу одним нажатием возвращает последний шаг. Выпавшее на кубиках не отменяется: кубик честный.');
            say(box, `Имя и уровень открывают «Путь героя»: раса, класс и что дал каждый уровень (сейчас ${ctx.sheet.lvl}, бонус мастерства ${signed(ctx.sheet.pb)}). Золотой плюс рядом с уровнем на «Персонаже» берёт следующий.`);
        },
    });
}
export function hpSeal(hp, kind) {
    const i = el('i', 'hp-seal');
    const f = hp.max > 0 ? Math.max(0, Math.min(1, hp.cur / hp.max)) : 1;
    i.style.setProperty('--hp-fill', `${Math.round(f * 100)}%`);
    if (hp.cur <= 0)
        i.classList.add('is-empty');
    if (kind) {
        i.classList.add('is-beast');
        i.innerHTML = beingGlyph('', kind);
    }
    return i;
}
