// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: samples/druid14.js
export const DRUID14 = {
    "fmt": 1,
    "id": "sample-druid14",
    "edition": "2014",
    "books": "all",
    "who": {
        "name": "Тестовый друид",
        "align": "ng"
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
            "wis": 15,
            "cha": 10
        },
        "race": "elf",
        "sub": "wood",
        "bg": "hermit",
        "picks": {
            "hermit-lang": [
                "sylvan"
            ]
        },
        "lv": [
            {
                "cls": "druid",
                "hp": "max",
                "picks": {
                    "druid-skills": [
                        "perception",
                        "survival"
                    ],
                    "druid-cantrips": [
                        "produce-flame",
                        "guidance"
                    ]
                }
            },
            {
                "cls": "druid",
                "hp": "avg",
                "sub": "circle-of-the-moon",
                "picks": {}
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
                        "thorn-whip"
                    ],
                    "asi": {
                        "ab": {
                            "wis": 2
                        }
                    }
                }
            },
            {
                "cls": "druid",
                "hp": "avg",
                "picks": {}
            },
            {
                "cls": "druid",
                "hp": "avg",
                "picks": {}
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
                    "asi": {
                        "ab": {
                            "wis": 2
                        }
                    }
                }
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
                        "shillelagh"
                    ]
                }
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
                    "asi": {
                        "ab": {
                            "con": 2
                        }
                    }
                }
            },
            {
                "cls": "druid",
                "hp": "avg",
                "picks": {}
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
            "cur": 115,
            "temp": 0
        },
        "res": {},
        "insp": 0,
        "prep": {
            "druid": [
                "entangle",
                "faerie-fire",
                "healing-word",
                "goodberry",
                "moonbeam",
                "pass-without-trace",
                "spike-growth",
                "conjure-animals",
                "call-lightning",
                "dispel-magic",
                "polymorph",
                "conjure-woodland-beings",
                "wall-of-fire",
                "mass-cure-wounds",
                "greater-restoration",
                "conjure-elemental",
                "heal",
                "sunbeam",
                "fire-storm"
            ]
        }
    },
    "bag": {
        "items": [
            {
                "uid": "d1",
                "id": "scimitar",
                "eq": "main"
            },
            {
                "uid": "d2",
                "id": "shield",
                "eq": "shield"
            },
            {
                "uid": "d3",
                "id": "leather-armor",
                "eq": "armor"
            },
            {
                "uid": "d4",
                "id": "totem",
                "eq": "belt"
            },
            {
                "uid": "d5",
                "id": "explorers-pack"
            }
        ],
        "money": {
            "gp": 50
        }
    }
};
