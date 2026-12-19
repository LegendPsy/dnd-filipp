// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: samples/sorc5.js
export const SORC5 = {
    "fmt": 1,
    "id": "sample-sorc5",
    "edition": "2014",
    "books": "all",
    "who": {
        "name": "Тестовый чародей",
        "align": "cn"
    },
    "house": {
        "opt": {
            "tce": true,
            "feats": true
        },
        "rules": {
            "comp_no_gold": true,
            "insp_any": true,
            "feet": true
        }
    },
    "build": {
        "gen": "buy",
        "base": {
            "str": 8,
            "dex": 14,
            "con": 14,
            "int": 10,
            "wis": 10,
            "cha": 15
        },
        "race": "tiefling",
        "sub": "standard",
        "bg": "charlatan",
        "picks": {},
        "lv": [
            {
                "cls": "sorcerer",
                "hp": "max",
                "sub": "wild-magic",
                "picks": {
                    "sorcerer-skills": [
                        "arcana",
                        "insight"
                    ],
                    "sorcerer-cantrips": [
                        "fire-bolt",
                        "mage-hand",
                        "prestidigitation",
                        "minor-illusion"
                    ],
                    "sorcerer-spells": [
                        "chaos-bolt",
                        "shield"
                    ]
                }
            },
            {
                "cls": "sorcerer",
                "hp": "avg",
                "picks": {
                    "sorcerer-spells": [
                        "magic-missile"
                    ]
                }
            },
            {
                "cls": "sorcerer",
                "hp": "avg",
                "picks": {
                    "sorcerer-spells": [
                        "scorching-ray"
                    ],
                    "metamagic": [
                        "quickened",
                        "twinned"
                    ]
                }
            },
            {
                "cls": "sorcerer",
                "hp": "avg",
                "picks": {
                    "sorcerer-cantrips": [
                        "light"
                    ],
                    "sorcerer-spells": [
                        "misty-step"
                    ],
                    "asi": {
                        "ab": {
                            "cha": 1,
                            "con": 1
                        }
                    }
                }
            },
            {
                "cls": "sorcerer",
                "hp": "avg",
                "picks": {
                    "sorcerer-spells": [
                        "fireball"
                    ]
                }
            }
        ]
    },
    "state": {
        "hp": {
            "cur": 32,
            "temp": 0
        },
        "res": {},
        "insp": 0
    },
    "bag": {
        "items": [
            {
                "uid": "t1",
                "id": "light-crossbow"
            },
            {
                "uid": "t2",
                "id": "bolt",
                "n": 20
            },
            {
                "uid": "t3",
                "id": "dagger",
                "n": 2
            },
            {
                "uid": "t4",
                "id": "component-pouch",
                "eq": "belt"
            },
            {
                "uid": "t5",
                "id": "explorers-pack"
            },
            {
                "uid": "t6",
                "id": "fine-clothes",
                "eq": "worn"
            }
        ],
        "money": {
            "gp": 15
        }
    }
};
