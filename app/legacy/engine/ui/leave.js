// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: engine/ui/leave.js
export const LEAVE = true;
const STEPPER = 'счётчик правят несколькими нажатиями';
const LIST = 'отметки ставят подряд';
const ROLL = 'меняет бросок, который ещё на столе';
const FOUND = 'дальше читают, чем вещь оказалась и что с ней делать';
const LEVEL = 'новый уровень собирают в своём окне по шагам';
export const AFTER = {
    'roll.check': LEAVE, 'roll.save': LEAVE, 'roll.init': LEAVE, 'roll.death': LEAVE, 'roll.free': LEAVE, 'conc.check': LEAVE,
    reroll: ROLL, 'roll.take': ROLL, 'roll.adv': ROLL, 'eff.spend': ROLL, 'die.back': ROLL,
    cast: LEAVE, use: LEAVE, ready: LEAVE, 'ready.go': LEAVE, 'zone.hit': LEAVE, 'mark.move': LEAVE,
    attack: (_c, _r, dice) => dice || 'шаги атаки ведёт карточка',
    surge: LEAVE, 'surge.pick': LEAVE, 'row.pick': LEAVE,
    'hp.damage': (_c, r) => {
        var _a, _b, _d;
        return (((_a = r === null || r === void 0 ? void 0 : r.out) === null || _a === void 0 ? void 0 : _a.concDue) !== undefined ? 'за этот урон ещё бросают спасбросок концентрации'
            : ((_b = r === null || r === void 0 ? void 0 : r.out) === null || _b === void 0 ? void 0 : _b.crumb) || typeof ((_d = r === null || r === void 0 ? void 0 : r.out) === null || _d === void 0 ? void 0 : _d.kept) === 'string' ? 'урон приняла вещь или умение: игрок читает, почему хиты такие' : LEAVE);
    },
    'hp.heal': LEAVE, 'hp.temp': LEAVE, 'death.stable': LEAVE, 'death.revive': LEAVE,
    'conc.drop': LEAVE, 'act.end': LEAVE, 'act.leave': LEAVE, 'eff.add': LEAVE,
    'cond.on': LEAVE, 'cond.off': LEAVE, 'ill.on': LEAVE, 'ill.off': LEAVE, stand: LEAVE, 'exh.set': LEAVE,
    'insp.set': LEAVE, 'form.enter': LEAVE, 'form.leave': LEAVE, 'form.gear': LEAVE,
    'fight.start': LEAVE, 'fight.end': LEAVE, 'turn.start': LEAVE, 'turn.end': LEAVE,
    'time.pass': (_c, r) => ((r === null || r === void 0 ? void 0 : r.events) || []).some((e) => ['act.off', 'cond.off', 'conc.break', 'form.out', 'summon.out'].includes(e.t)) ? 'игрок читает, что закончилось за это время' : LEAVE,
    'rest.short': LEAVE, 'rest.long': LEAVE, 'prep.set': LEAVE, 'mode.set': LEAVE, 'pick.set': LEAVE,
    'res.set': STEPPER, 'slot.set': STEPPER, 'hd.set': STEPPER, 'item.n': STEPPER, 'item.charges': STEPPER, 'money.add': STEPPER,
    'item.add': LEAVE, 'item.write': LEAVE, 'item.sell': LEAVE, 'item.unpack': LEAVE, 'item.drop': LEAVE,
    'item.wear': LEAVE, 'item.off': LEAVE, 'item.ready': LEAVE, 'ammo.pick': 'стрелы снова в сумке, окно оружия показывает новый счёт', 'item.pick': 'подняли оружие, и его карточка снова готова к удару', 'item.attune': LEAVE, 'item.put': LEAVE,
    'item.study': FOUND, 'item.curse': FOUND, 'item.uncurse': LEAVE, 'elixir.give': LEAVE, 'store.set': LEAVE, 'rune.set': LEAVE, 'book.copy': LEAVE,
    'item.price': 'цену записывают, чтобы тут же продать',
    pin: LIST, 'onme.pin': LIST, 'fight.pick': LIST, 'loved.set': LIST,
    'summon.add': LEAVE, 'summon.end': LEAVE, 'summon.hurt': (_c, r) => ((r === null || r === void 0 ? void 0 : r.out) && ['burst', 'fort', 'hardy', 'absorb', 'frail'].some((k) => r.out[k] !== undefined) ? 'с существом случилось то, что надо прочесть: взрыв, стойкость, поглощение' : LEAVE),
    'summon.heal': LEAVE, 'summon.save': LEAVE, 'summon.check': LEAVE,
    'summon.cond': LEAVE, 'summon.use': LEAVE, 'summon.ride': LEAVE, 'summon.away': LEAVE, 'summon.loose': LEAVE,
    'summon.order': LEAVE, 'summon.turn': LEAVE, 'summon.attack': (_c, _r, dice) => dice || 'шаги атаки ведёт карточка',
    'foe.add': LEAVE, 'foe.hurt': LEAVE, 'foe.heal': LEAVE, 'foe.name': LEAVE, 'foe.off': LEAVE,
    'foe.set': (c) => (c.hp !== undefined || c.max !== undefined) || 'про врага отмечают сразу несколько свойств',
    'foe.cond': LIST,
    'foe.down': (_c, r) => { var _a, _b, _d; return !((_d = (_b = (_a = r === null || r === void 0 ? void 0 : r.out) === null || _a === void 0 ? void 0 : _a.down) === null || _b === void 0 ? void 0 : _b.move) === null || _d === void 0 ? void 0 : _d.length) || 'метку с упавшего можно сразу перенести'; },
    'ally.add': LEAVE, 'ally.set': LEAVE, 'ally.hurt': LEAVE, 'ally.heal': LEAVE, 'ally.off': LEAVE,
    'ally.cond': LIST, 'ally.eff': (c) => !c.off || LIST,
    'who.set': LEAVE, 'who.about': LEAVE, 'note.set': LEAVE, 'note.del': LEAVE, 'drake.name': LEAVE, 'shade.drop': LEAVE, 'soul.lose': LEAVE,
    'soul.name': 'поле записывается само, когда из него ушли', 'shade.note': 'поле записывается само, когда из него ушли',
    'vessel.look': 'облик сосуда виден здесь же, в его окне',
    'level.up': LEAVE, 'level.down': 'здесь же сказано, что вернётся вместе с уровнем, и отсюда его берут снова', 'level.roll': LEVEL, 'level.swap': LEAVE, 'level.redo': LEAVE,
    'house.set': 'правила стола настраивают списком',
    'table.set': 'правила стола настраивают списком',
    'gm.set': LIST, 'gm.reset': 'список решений виден здесь же, уже пустой',
    undo: 'отменяют и дальше делают заново',
};
export function leaveAfter(cmd, r, dice, spec, hold) {
    var _a;
    if (hold)
        return hold;
    const own = typeof (spec === null || spec === void 0 ? void 0 : spec.stay) === 'string' ? spec.stay : (_a = spec === null || spec === void 0 ? void 0 : spec.stay) === null || _a === void 0 ? void 0 : _a[cmd.t];
    if (own !== undefined)
        return own;
    const rule = AFTER[cmd.t];
    return typeof rule === 'function' ? rule(cmd, r, dice) : rule !== null && rule !== void 0 ? rule : 'команды нет в AFTER';
}
export function moreMark(node, why) {
    node.dataset.more = why;
    return node;
}
