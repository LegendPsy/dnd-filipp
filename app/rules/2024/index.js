// @ts-check
// Записи 2024 года: {вид: {id: правка записи 2014}}. Правка получает запись 2014 и основу стола и отдаёт запись 2024; здесь только то,
// что правда отличается. Чего тут нет, у того одна версия: стол получает запись 2014, и переключателя года у вещи не бывает.
// Собирает набор rules/table.js. Внёс запись: node tools/ledger-2024.js done <вид:id>; слова игроку — полем text у самой записи.
import { backgrounds } from './backgrounds.js';
import { feats } from './feats/index.js';
import { options24 } from './options.js';
import { items } from './items.js';
export { creatures } from './creatures.js';
export { needs24 } from './forms.js';
import { rule } from './rule.js';
import { spells } from './spells/index.js';
import { wildMagic24 } from './wild-magic.js';

export const R24 = { bg: backgrounds, feat: feats, opt: options24, sub: { 'wild-magic': wildMagic24 }, item: items, spell: spells, rule };

export { SAME24 } from './same.js';

/** Связки: правило переехало из одной вещи в другую, поэтому год у них общий. Щит: у средних доспехов 2014, у лёгких 2024. */
export const TIED = [['feat:lightly-armored', 'feat:moderately-armored'], ['feat:weapon-master', 'rule:mastery']];
