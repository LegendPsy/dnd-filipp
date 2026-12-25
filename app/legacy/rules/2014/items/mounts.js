// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: rules/2014/items/mounts.js
const mount = (id, n, en, creature, cost, lb, more = {}) => {
    const { note, max, ...rest } = more;
    return {
        id, n, en, book: 'phb', page: 157, cat: 'mount', cost, ...rest, box: { lb, fixed: true }, when: 'carried',
        ...(creature ? { acts: [{ id: `${id}-out`, n: 'Вывести', cost: 'free', summon: { creature, kind: 'mount', turn: 'own-init', ...(max ? { max } : {}) }, ...(note ? { note } : {}) }] } : {}),
    };
};
const cart = (id, n, en, cost, lb, more = {}) => ({ id, n, en, book: 'phb', page: 157, cat: 'mount', cost, lb, ...more, box: { vol: 'сколько тянет упряжка', fixed: true } });
export const mounts = [
    mount('camel-mount', 'Верблюд', 'Camel', 'camel', '50 gp', 480),
    mount('donkey-mount', 'Осёл', 'Donkey', 'mule', '8 gp', 420),
    mount('mule-mount', 'Мул', 'Mule', 'mule', '8 gp', 420),
    mount('elephant-mount', 'Слон', 'Elephant', 'elephant', '200 gp', 1320),
    mount('draft-horse-mount', 'Упряжная лошадь', 'Draft Horse', 'draft-horse', '50 gp', 540),
    mount('riding-horse-mount', 'Ездовая лошадь', 'Riding Horse', 'riding-horse', '75 gp', 480),
    mount('mastiff-mount', 'Мастиф', 'Mastiff', 'mastiff', '25 gp', 195),
    mount('pony-mount', 'Пони', 'Pony', 'pony', '30 gp', 225),
    mount('warhorse-mount', 'Боевой конь', 'Warhorse', 'warhorse', '400 gp', 540),
    mount('axe-beak-mount', 'Топороклюв', 'Axe Beak', 'axe-beak', '50 gp', 420, { book: 'idrotf', page: 20 }),
    mount('sled-dog-mount', 'Ездовая собака', 'Sled Dog', 'sled-dog', '50 gp', 360, { book: 'idrotf', page: 20, max: 8, note: 'после часа в упряжке нужен короткий отдых, иначе ступень истощения; верхом на собаке не ездят' }),
    mount('moorbounder-mount', 'Болотный прыгун', 'Moorbounder', 'moorbounder', '400 gp', 540, { book: 'egw', page: 132 }),
    cart('carriage', 'Карета', 'Carriage', '100 gp', 600),
    cart('cart', 'Двуколка', 'Cart', '15 gp', 200),
    cart('chariot', 'Колесница', 'Chariot', '250 gp', 100),
    cart('sled', 'Сани', 'Sled', '20 gp', 300),
    cart('wagon', 'Телега', 'Wagon', '35 gp', 400),
    cart('dogsled', 'Собачья упряжка', 'Dogsled', '20 gp', 300, { book: 'idrotf', page: 20 }),
];
