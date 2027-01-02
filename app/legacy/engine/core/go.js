// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: engine/core/go.js
export const GO_KNOWN = [
    'turn.start', 'turn.end', 'fight.start', 'fight.end', 'fight', 'attack',
    'rest.short', 'rest.long', 'char', 'mode.set', 'prep.set', 'grow', 'talk',
    'hp.heal', 'hp.damage', 'roll.death', 'cond', 'form.leave', 'form.take', 'conc', 'onme', 'act.end',
    'cast', 'slot', 'slot.make', 'surge',
    'bag', 'item.add', 'item.wear', 'item.off', 'money.add',
    'foe', 'foe.add', 'party', 'summon', 'summon.order', 'summon.turn', 'summon.cond', 'summon.attack', 'summon.away',
    'undo', 'again',
];
export const GO_SAME = ({
    'foe.set': 'foe', 'foe.down': 'foe', 'ally.set': 'party', 'ally.add': 'party', 'summon.ride': 'summon',
    reroll: 'fight', 'item.uncurse': 'bag', 'item.pick': 'fight', 'book.copy': 'bag', 'surge.pick': 'surge',
});
export function goFor(code, cmd, st = {}) {
    const t = String((cmd === null || cmd === void 0 ? void 0 : cmd.t) || '');
    if (code === 'dead')
        return 'undo';
    if (code === 'not-my-turn')
        return st.fight ? 'turn.start' : 'fight.start';
    if (code === 'no-action' || code === 'no-bonus' || code === 'once' || code === 'no-second')
        return st.fight ? 'turn.end' : 'again';
    if (code === 'no-reaction')
        return 'turn.start';
    if (code === 'after-roll' || code === 'after' || code === 'late')
        return 'fight';
    if (code === 'with-cast' || code === 'speech' || code === 'no-ward')
        return 'cast';
    if (code === 'no-insp' || code === 'book')
        return 'char';
    if (code === 'incapacitated' && !t.startsWith('summon.'))
        return 'cond';
    if (code === 'immune')
        return t.startsWith('summon.') ? 'summon' : 'cond';
    if (code === 'charmed')
        return 'foe';
    if (code === 'auto' || code === 'later' || code === 'used' || code === 'empty')
        return t === 'cast' ? 'cast' : 'again';
    if (t === 'use')
        return 'again';
    if (t === 'cast' || t === 'ready' || t === 'ready.go' || t === 'slot.set' || t === 'book.copy')
        return t === 'book.copy' ? 'bag' : 'cast';
    if (t === 'attack' || t === 'reroll' || t === 'zone.hit' || t === 'mark.move' || t.startsWith('roll.'))
        return t === 'roll.death' ? 'hp.heal' : 'fight';
    if (t === 'item.wear' || t === 'item.off' || t === 'item.ready' || t === 'item.attune')
        return 'item.wear';
    if (t.startsWith('item.') || t === 'money.add')
        return 'bag';
    if (t.startsWith('foe.'))
        return 'foe';
    if (t.startsWith('ally.'))
        return 'party';
    if (t.startsWith('summon.'))
        return 'summon';
    if (t.startsWith('hp.') || t === 'death.stable' || t === 'death.revive')
        return t === 'hp.damage' ? 'hp.damage' : 'hp.heal';
    if (t.startsWith('cond.') || t === 'stand' || t === 'exh.set')
        return 'cond';
    if (t === 'conc.drop' || t === 'conc.check' || t === 'act.end' || t === 'eff.add' || t === 'eff.spend')
        return 'onme';
    if (t === 'die.back')
        return 'fight';
    if (t.startsWith('form.'))
        return t === 'form.leave' ? 'again' : 'form.take';
    if (t.startsWith('rest.') || t === 'time.pass' || t === 'res.set' || t === 'hd.set' || t === 'insp.set' || t === 'house.set' || t === 'table.set' || t === 'mode.set' || t === 'pick.set' || t === 'prep.set')
        return 'char';
    if (t.startsWith('level.') || t.startsWith('gm.'))
        return 'grow';
    if (t.startsWith('note.') || t.startsWith('who.'))
        return 'talk';
    if (t.startsWith('fight.') || t.startsWith('turn.'))
        return 'fight';
    if (t.startsWith('surge'))
        return 'surge';
    return 'again';
}
