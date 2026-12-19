// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: stand/sheet/druid.js
export const DRUID = {
    "fmt": 1,
    "id": "stand-druid",
    "edition": "2014",
    "books": "all",
    "who": {
        "name": "Тестовая друидка",
        "align": "n"
    },
    "house": {
        "opt": {
            "tce": true,
            "feats": true
        }
    },
    "build": {
        "gen": "buy",
        "base": {
            "str": 8,
            "dex": 14,
            "con": 14,
            "int": 10,
            "wis": 15,
            "cha": 10
        },
        "race": "tiefling",
        "bg": "charlatan",
        "picks": {},
        "lv": [
            {
                "cls": "druid",
                "hp": "max",
                "picks": {
                    "druid-skills": [
                        "arcana",
                        "animals"
                    ],
                    "druid-cantrips": [
                        "produce-flame",
                        "thorn-whip"
                    ]
                }
            },
            {
                "cls": "druid",
                "hp": "avg",
                "picks": {},
                "sub": "circle-of-wildfire"
            },
            {
                "cls": "druid",
                "hp": "avg",
                "picks": {}
            },
            {
                "cls": "druid",
                "hp": "avg",
                "picks": {
                    "druid-cantrips": [
                        "guidance"
                    ],
                    "asi": {
                        "ab": {
                            "dex": 1,
                            "con": 1
                        }
                    }
                }
            },
            {
                "cls": "druid",
                "hp": "avg",
                "picks": {}
            }
        ]
    },
    "state": {
        "hp": {
            "cur": 38,
            "temp": 0
        },
        "res": {
            "wild-shape": 1
        },
        "prep": {
            "druid": [
                "summon-beast",
                "conjure-animals",
                "healing-word",
                "cure-wounds",
                "moonbeam",
                "thunderwave",
                "flaming-sphere",
                "entangle"
            ]
        },
        "slots": {
            "used": {
                "2": 1
            }
        },
        "conc": {
            "id": "summon-beast",
            "slot": 2
        },
        "act": [
            {
                "id": "summon-beast",
                "src": "spell",
                "slot": 2,
                "left": "1 h",
                "conc": true,
                "opts": {
                    "cls": "druid"
                }
            },
            {
                "id": "summon-wildfire-spirit",
                "src": "act",
                "left": "1 h"
            }
        ],
        "sum": [
            {
                "uid": "s1",
                "id": "bestial-spirit-land",
                "via": "summon-beast",
                "slot": 2,
                "cls": "druid",
                "hp": {
                    "cur": 30,
                    "temp": 0
                }
            },
            {
                "uid": "s2",
                "id": "wildfire-spirit",
                "via": "summon-wildfire-spirit",
                "cls": "druid",
                "order": "bonus",
                "hp": {
                    "cur": 30,
                    "temp": 0
                }
            }
        ]
    },
    "bag": {
        "items": [
            {
                "uid": "t1",
                "id": "scimitar"
            },
            {
                "uid": "t2",
                "id": "leather-armor",
                "eq": "armor"
            },
            {
                "uid": "t3",
                "id": "totem",
                "eq": "belt"
            },
            {
                "uid": "t4",
                "id": "explorers-pack"
            },
            {
                "uid": "t5",
                "name": "Перо в позолоченном жёлуде, 200 зм"
            }
        ],
        "money": {
            "gp": 15
        }
    },
    "log": [
        {
            "kind": "dmg",
            "dice": [
                {
                    "d": 6,
                    "v": 5
                },
                {
                    "d": 6,
                    "v": 2
                }
            ],
            "mod": 0,
            "total": 7,
            "of": "summon-wildfire-spirit",
            "tags": [
                "fire"
            ],
            "id": "r1"
        }
    ]
};
