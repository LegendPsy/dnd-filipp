// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: stand/sheet/companions.js
export const RANGER = {
    "fmt": 1,
    "id": "stand-ranger",
    "edition": "2014",
    "books": "all",
    "who": {
        "name": "Тестовый следопыт"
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
            "dex": 15,
            "con": 13,
            "int": 10,
            "wis": 15,
            "cha": 8
        },
        "race": "tiefling",
        "bg": "charlatan",
        "picks": {},
        "lv": [
            {
                "cls": "ranger",
                "hp": "max",
                "picks": {
                    "ranger-skills": [
                        "animals",
                        "athletics",
                        "insight"
                    ],
                    "ranger-favored-enemy-pick": "favored-enemy",
                    "ranger-explorer-pick": "natural-explorer",
                    "favored-enemy-type": "favored-enemy-aberration",
                    "favored-enemy-lang": [
                        "dwarvish"
                    ],
                    "favored-terrain": "favored-terrain-arctic"
                }
            },
            {
                "cls": "ranger",
                "hp": "avg",
                "picks": {
                    "ranger-style": [
                        "archery"
                    ],
                    "ranger-spells": [
                        "tst-1-1",
                        "tst-1-2"
                    ]
                }
            },
            {
                "cls": "ranger",
                "hp": "avg",
                "picks": {
                    "ranger-spells": [
                        "tst-1-3"
                    ],
                    "ranger-awareness-pick": "primeval-awareness",
                    "beast-master-companion-pick": "rangers-companion"
                },
                "sub": "beast-master"
            },
            {
                "cls": "ranger",
                "hp": "avg",
                "picks": {
                    "asi": {
                        "ab": {
                            "dex": 1,
                            "con": 1
                        }
                    }
                }
            },
            {
                "cls": "ranger",
                "hp": "avg",
                "picks": {
                    "ranger-spells": [
                        "tst-2-1"
                    ]
                }
            },
            {
                "cls": "ranger",
                "hp": "avg",
                "picks": {
                    "favored-enemy-type": "favored-enemy-beast",
                    "favored-enemy-lang": [
                        "elvish"
                    ],
                    "favored-terrain": "favored-terrain-coast"
                }
            },
            {
                "cls": "ranger",
                "hp": "avg",
                "picks": {
                    "ranger-spells": [
                        "tst-2-2"
                    ]
                }
            }
        ]
    },
    "state": {
        "hp": {
            "cur": 60,
            "temp": 0
        },
        "res": {},
        "sum": [
            {
                "uid": "s1",
                "id": "wolf",
                "via": "rangers-companion-call",
                "cls": "ranger",
                "turn": "my-turn",
                "order": "action",
                "kind": "companion",
                "group": "ranger-companion",
                "pb": true,
                "hpMin": "4 * lvl.ranger",
                "atks": "step(lvl.ranger, 1:1, 11:2)",
                "hp": {
                    "cur": 28,
                    "temp": 0
                }
            }
        ]
    },
    "bag": {
        "items": [],
        "money": {
            "gp": 0
        }
    }
};
export const PALADIN = {
    "fmt": 1,
    "id": "stand-paladin",
    "edition": "2014",
    "books": "all",
    "who": {
        "name": "Тестовый паладин"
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
            "str": 15,
            "dex": 10,
            "con": 13,
            "int": 8,
            "wis": 10,
            "cha": 15
        },
        "race": "tiefling",
        "bg": "charlatan",
        "picks": {},
        "lv": [
            {
                "cls": "paladin",
                "hp": "max",
                "picks": {
                    "paladin-skills": [
                        "athletics",
                        "insight"
                    ]
                }
            },
            {
                "cls": "paladin",
                "hp": "avg",
                "picks": {
                    "paladin-style": [
                        "defense"
                    ]
                }
            },
            {
                "cls": "paladin",
                "hp": "avg",
                "picks": {},
                "sub": "oath-of-devotion"
            },
            {
                "cls": "paladin",
                "hp": "avg",
                "picks": {
                    "asi": {
                        "ab": {
                            "dex": 1,
                            "con": 1
                        }
                    }
                }
            },
            {
                "cls": "paladin",
                "hp": "avg",
                "picks": {}
            }
        ]
    },
    "state": {
        "hp": {
            "cur": 44,
            "temp": 0
        },
        "res": {},
        "slots": {
            "used": {
                "2": 1
            }
        },
        "death": {
            "ok": 0,
            "fail": 0
        },
        "prep": {
            "paladin": [
                "find-steed",
                "cure-wounds",
                "bless",
                "shield-of-faith"
            ]
        },
        "sum": [
            {
                "uid": "s1",
                "id": "warhorse",
                "via": "find-steed",
                "slot": 2,
                "cls": "paladin",
                "turn": "own-init",
                "kind": "steed",
                "group": "steed",
                "as": "celestial",
                "hp": {
                    "cur": 19,
                    "temp": 0
                }
            }
        ]
    },
    "bag": {
        "items": [],
        "money": {
            "gp": 0
        }
    }
};
export const FAMILIAR = {
    "fmt": 1,
    "id": "stand-familiar",
    "edition": "2014",
    "books": "all",
    "who": {
        "name": "Тестовая друидка с фамильяром"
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
                        "tst-0-1",
                        "tst-0-2"
                    ]
                }
            },
            {
                "cls": "druid",
                "hp": "avg",
                "picks": {
                    "land-cantrip": [
                        "tst-0-3"
                    ]
                },
                "sub": "circle-of-the-land"
            }
        ]
    },
    "state": {
        "hp": {
            "cur": 17,
            "temp": 0
        },
        "res": {
            "wild-shape": 1
        },
        "slots": {},
        "death": {
            "ok": 0,
            "fail": 0
        },
        "prep": {
            "druid": [
                "cure-wounds",
                "healing-word",
                "entangle"
            ]
        },
        "sum": [
            {
                "uid": "s1",
                "id": "owl",
                "via": "wild-companion",
                "cls": "druid",
                "turn": "own-init",
                "kind": "familiar",
                "group": "familiar",
                "as": "fey",
                "hp": {
                    "cur": 1,
                    "temp": 0
                }
            }
        ]
    },
    "bag": {
        "items": [],
        "money": {
            "gp": 0
        }
    }
};
