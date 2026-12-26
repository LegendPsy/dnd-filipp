// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: engine/ui/tabs/top.js
import { signed } from '../words.js';
import { el, btn, say, heroPic, fitLabels } from './parts.js';
import { undoBtn, hpSheet } from './fight.js';
import { formNow, formMark, formInfo, leftText } from '../form.js';
import { acSheet } from './ac.js';
import { gearIcon } from '../magic.js';
import { whoEditSheet } from '../who-edit.js';
import { rollWay, setRollWay } from '../roll-way.js';
import { diceWay, setDiceWay } from '../dice-way.js';
import { sideWay, setSideWay } from '../side-way.js';
import { currentSkin, setSkin } from '../skin.js';
import { warmPics } from '../../body/gl/pics.js';
import { beingGlyph } from '../being-signs.js';
import { levelPlus } from '../level-sign.js';
import { softBtn } from '../kit.js';
import { modeSwitch } from '../modes.js';
import { partHead } from '../heads.js';
import { facePic, pickRow } from '../rows.js';
import { wide, byScreen } from '../wide-mode.js';
import { wardHeart } from './ward.js';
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
    const gear = btn('ft-ic ft-gear', () => settingsSheet(ctx));
    gear.setAttribute('aria-label', 'Настройки');
    gear.append(gearIcon());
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
    fitLabels(right, '.ch-name', '--who-fit', () => right.clientWidth - heart() - 6);
    fitLabels(right, '.ch-sub', '--sub-fit', () => right.clientWidth - heart() * .55);
    return top;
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
        const pic = el('div', 'ch-pic sm2-pic');
        const face = el('i', 'sm2-face');
        face.innerHTML = beingGlyph(form.id, type);
        pic.append(face);
        const hint = el('span', 'hp-hint is-me');
        const me = heroPic(ctx);
        me.classList.add('ft-me');
        me.setAttribute('aria-hidden', 'true');
        hint.append(me, `свои ${s.hp.cur} / ${s.hp.max}`);
        return sheetTop(ctx, {
            cls: 'is-form', pic, n: form.n, say: `${form.n}: ваш облик, открыть «Кто я сейчас»`, onName: () => formInfo(ctx),
            sub: [name, leftText(ctx)].filter(Boolean).join(' · '),
            ac: form.ac, onAc, mark, help,
            hp: { cur: form.hp.cur, max: form.hp.max, temp: form.hp.temp, seal: type || 'beast', hint, zero: form.hp.cur <= 0,
                say: `Хиты облика ${form.hp.cur} из ${form.hp.max}, свои ${s.hp.cur} из ${s.hp.max}: ранили или вылечили`, onTap: () => hpSheet(ctx, 'hurt') },
        });
    }
    let hint = null;
    if (s.hp.cur <= 0) {
        hint = el('span', 'hp-hint');
        hint.append(deathPips(s.death), ' спасбросок от смерти');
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
    line.append(bar, hpSeal(hp, hp.seal));
    b.append(line);
    if (hp.hint)
        b.append(hp.hint);
    return b;
}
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
export const codeGroups = (id) => (id.match(/.{1,4}/g) || []).join(' ');
export function saveWords(st, phone = true) {
    if (!phone)
        return 'На этом устройстве кончилось место, последние шаги держатся, только пока открыт лист. Не закрывайте его и удалите ненужных героев на главной с другой вкладки.';
    if (st === 'same')
        return 'Сохранено на сервере. Герой не потеряется, даже если с телефоном или компьютером что-то случится.';
    if (st === 'waiting')
        return 'Сохранено на этом устройстве. На сервер уйдёт само, как только появится интернет.';
    if (st === 'refused')
        return 'Сохранено на этом устройстве, но сервер последнюю запись не принял. Герой цел: не удаляйте приложение, закройте его и откройте снова, чтобы взять свежую версию.';
    return 'Этот герой хранится только на этом устройстве, на сервер он не уходит.';
}
export function settingsSheet(ctx) {
    ctx.drawer.show({
        title: 'Настройки',
        body: (box) => {
            const who = ctx.hero.who || {};
            const hero = pickRow(who.name || 'Герой', 'имя и портрет', () => whoEditSheet(ctx), { go: true, pic: facePic(who.portrait, who.name || ''), cls: 'set-who' });
            box.append(hero);
            box.append(skinBlock(), rollBlock(), diceBlock(), sideBlock());
            if (ctx.setCoins && !wide())
                box.append(tabsBlock(ctx));
            const save = ctx.save;
            if (save)
                box.append(saveBlock(save));
            box.append(softBtn('Выйти в начальное меню', () => ctx.home(), 'set-home'));
        },
    });
}
function setBlock(cls, title, opts, now, set) {
    const wrap = el('div', cls);
    const hint = el('p', 'set-say');
    const paint = () => { hint.textContent = (opts.find((o) => o[0] === now()) || opts[0])[2]; };
    const sw = modeSwitch(opts.map(([v, n]) => ({ v, n })), now(), (v) => { set(v); paint(); }, { label: title, hide: true, key: cls });
    paint();
    wrap.append(partHead(title, { s: true }), sw, hint);
    return wrap;
}
const rollBlock = () => setBlock('set-roll', 'Бросок кубика', ([
    ['auto', 'Сразу результат', 'Нажали «Бросить»: кубик вылетает и падает сам.'],
    ['self', 'Бросаю сам', 'Нажали «Бросить»: кубик ложится в руку, смахните его сами.'],
]), rollWay, setRollWay);
const diceBlock = () => setBlock('set-dice', 'Кубики после броска', ([
    ['fade', 'Растворяются', 'Закрыли окно броска: оно быстро тает вместе с кубиками.'],
    ['run', 'Разбегаются', 'Закрыли окно броска: кубики раскатываются в разные стороны.'],
]), diceWay, setDiceWay);
const skinBlock = () => setBlock('set-skin', 'Вид приложения', ([
    ['cut', 'Огранка', 'Тёмное стекло, а щит, сердце, монеты и кнопки как камни в золотой оправе.'],
    ['glass', 'Стекло', 'Прежний вид: тёмное стекло и тонкие линии.'],
]), currentSkin, (v) => { setSkin(v); warmPics(); });
const sideBlock = () => setBlock('set-side', byScreen('Порядок бросков в левой шторке', 'Порядок бросков'), ([
    ['kinds', 'По видам', 'Сначала характеристики, потом спасброски, потом навыки.'],
    ['blocks', 'Блоками', 'У каждой характеристики свой блок с её навыками.'],
]), sideWay, setSideWay);
const tabsBlock = (ctx) => setBlock('set-tabs', 'Вкладки внизу', ([
    [true, 'Монетками', 'Второе нажатие переворачивает «Персонаж» на «Отыгрыш», «Предметы» на «Экипировку».'],
    [false, 'Все сразу', 'Каждый раздел своей вкладкой.'],
]), () => !!ctx.coins, (v) => ctx.setCoins(v));
function saveBlock(save) {
    const wrap = el('div', 'set-save');
    const line = el('p', 'set-status');
    const paint = () => {
        const { server: st, phone } = save.status();
        line.dataset.st = phone ? st : 'waiting';
        line.replaceChildren(el('i', 'set-dot'), el('span', '', saveWords(st, phone)));
    };
    paint();
    wrap.append(partHead('Сохранение', { s: true }), line);
    const st = save.status().server;
    if (st === 'waiting' || st === 'refused')
        save.flush().catch(() => { }).finally(() => { if (line.isConnected)
            paint(); });
    if (st === 'none')
        return wrap;
    const fold = document.createElement('details');
    fold.className = 'set-fold';
    fold.append(el('summary', 'set-fold-t', 'Перенос на другой телефон'));
    const body = el('div', 'set-fold-body');
    fold.append(body);
    wrap.append(fold);
    say(body, 'Откройте эту ссылку на другом телефоне, и герой появится там со всем, что с ним было. Нужен интернет.');
    const link = save.link();
    const share = softBtn('Отправить ссылку на героя', async () => {
        var _a;
        const nav = (globalThis.navigator);
        if (nav === null || nav === void 0 ? void 0 : nav.share) {
            try {
                await nav.share({ title: 'Герой', url: link });
                return;
            }
            catch (e) {
                if (((_a = (e)) === null || _a === void 0 ? void 0 : _a.name) === 'AbortError')
                    return;
            }
        }
        done(share, await copy(link), 'Ссылка скопирована', 'Скопируйте ссылку ниже');
    }, 'set-share');
    const url = el('div', 'set-link', link);
    body.append(share, url);
    say(body, 'Или наберите код героя на главной другого телефона: «Открыть героя по ссылке или коду».');
    const code = el('div', 'set-code', codeGroups(save.id));
    code.setAttribute('aria-label', 'Код героя');
    const cp = softBtn('Скопировать код', async () => done(cp, await copy(save.id), 'Код скопирован', 'Перепишите код выше'), 'set-copy');
    body.append(code, cp);
    say(body, 'Играйте за раз с одного телефона. Если меняли героя на двух сразу, останется тот, где играли, а другой вариант сохранится на сервере, и его можно вернуть.');
    return wrap;
}
async function copy(t) {
    try {
        await globalThis.navigator.clipboard.writeText(t);
        return true;
    }
    catch (_a) {
        return false;
    }
}
function done(b, ok, yes, no) {
    b.textContent = ok ? yes : no;
}
function topHelp(ctx) {
    ctx.drawer.show({
        title: 'Шапка героя', sub: 'справка',
        body: (box) => {
            say(box, 'Шапка одинаковая на каждой вкладке.');
            say(box, 'Сердце с полосой — ваши хиты. Нажмите на сердце или на полосу, чтобы записать урон, лечение или временные хиты. Лист сам проверит концентрацию и спасброски от смерти.');
            say(box, `Щит на углу портрета — класс доспеха ${ctx.sheet.ac}. Нажмите, чтобы узнать, из чего он сложен и что у вас может его поднять: заклинания, укрытие, щит, умения.`);
            say(box, 'Шестерёнка на левом верхнем углу открывает настройки: там видно, сохранён ли герой на сервере, ссылка и код, чтобы открыть его на другом телефоне, смена имени и портрета и выход в начальное меню.');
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
