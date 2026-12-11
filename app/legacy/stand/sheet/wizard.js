// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: stand/sheet/wizard.js
export const WIZARD = {
    "fmt": 1,
    "id": "stand-wizard",
    "edition": "2014",
    "books": "all",
    "who": {
        "name": "Ирвен"
    },
    "build": {
        "gen": "array",
        "base": {
            "int": 15,
            "con": 14,
            "dex": 13,
            "wis": 12,
            "str": 10,
            "cha": 8
        },
        "race": "dwarf",
        "bg": "entertainer",
        "picks": {
            "entertainer-music": "drum",
            "dwarf-tool": "masons-tools"
        },
        "lv": [
            {
                "cls": "wizard",
                "hp": "max",
                "picks": {
                    "wizard-skills": [
                        "arcana",
                        "history"
                    ],
                    "wizard-cantrips": [
                        "acid-splash",
                        "control-flames",
                        "mage-hand"
                    ],
                    "wizard-spellbook": [
                        "silent-image",
                        "witch-bolt",
                        "cause-fear",
                        "thunderwave",
                        "magic-missile",
                        "jims-magic-missile"
                    ]
                }
            },
            {
                "cls": "wizard",
                "hp": "avg",
                "sub": "school-of-evocation",
                "picks": {
                    "wizard-spellbook": [
                        "mage-armor",
                        "earth-tremor"
                    ]
                }
            },
            {
                "cls": "wizard",
                "hp": "avg",
                "picks": {
                    "wizard-spellbook": [
                        "tashas-caustic-brew",
                        "tashas-hideous-laughter"
                    ]
                }
            }
        ],
        "sub": "mountain"
    },
    "state": {
        "hp": {
            "cur": 23,
            "temp": 0
        }
    },
    "bag": {
        "items": [
            {
                "uid": "g1",
                "id": "quarterstaff"
            },
            {
                "uid": "g2",
                "id": "component-pouch"
            },
            {
                "uid": "g3",
                "id": "scholars-pack"
            },
            {
                "uid": "g4",
                "id": "spellbook"
            },
            {
                "uid": "g5",
                "id": "drum"
            },
            {
                "uid": "g6",
                "name": "Подарок от поклонницы (любовное письмо, локон волос или безделушка)"
            },
            {
                "uid": "g7",
                "id": "costume-clothes"
            },
            {
                "uid": "g8",
                "id": "pouch"
            },
            {
                "uid": "i1",
                "id": "spell-scroll-1st-level",
                "sp": "sleep"
            }
        ],
        "money": {
            "gp": 315
        }
    },
    "prefs": {
        "vibe": true
    },
    "log": []
};
