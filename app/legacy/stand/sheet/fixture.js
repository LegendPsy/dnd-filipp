// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: stand/sheet/fixture.js
export const FIXTURE = {
    "races": [
        {
            "id": "tiefling",
            "n": "Тифлинг",
            "en": "Tiefling",
            "book": "phb",
            "page": 42,
            "srd": true,
            "size": "medium",
            "type": "humanoid",
            "speed": {
                "walk": 30
            },
            "asi": {
                "cha": 2,
                "int": 1
            },
            "langs": [
                "common",
                "infernal"
            ],
            "feats": [
                {
                    "id": "tiefling-darkvision",
                    "n": "Тёмное зрение",
                    "mods": [
                        {
                            "k": "sense.darkvision",
                            "v": 60
                        }
                    ]
                },
                {
                    "id": "hellish-resistance",
                    "n": "Адское сопротивление",
                    "mods": [
                        {
                            "k": "res.fire"
                        }
                    ]
                },
                {
                    "id": "infernal-legacy",
                    "n": "Дьявольское наследие",
                    "spells": [
                        {
                            "id": "thaumaturgy",
                            "how": "innate",
                            "ab": "cha"
                        },
                        {
                            "id": "hellish-rebuke",
                            "how": "innate",
                            "ab": "cha",
                            "at": 3,
                            "slot": 2,
                            "use": {
                                "n": 1,
                                "on": "long"
                            }
                        },
                        {
                            "id": "darkness",
                            "how": "innate",
                            "ab": "cha",
                            "at": 5,
                            "use": {
                                "n": 1,
                                "on": "long"
                            }
                        }
                    ]
                }
            ]
        }
    ],
    "backgrounds": [
        {
            "id": "charlatan",
            "n": "Шарлатан",
            "en": "Charlatan",
            "book": "phb",
            "page": 128,
            "skills": [
                "deception",
                "sleight"
            ],
            "tools": [
                "disguise-kit",
                "forgery-kit"
            ],
            "equip": [
                {
                    "id": "fine-clothes"
                },
                {
                    "id": "disguise-kit"
                },
                {
                    "any": "con-tool"
                },
                {
                    "id": "pouch"
                }
            ],
            "gold": "15 gp",
            "feats": [
                {
                    "id": "false-identity",
                    "n": "Ложная личность"
                }
            ]
        }
    ],
    "items": [
        {
            "id": "dagger",
            "n": "Кинжал",
            "book": "phb",
            "srd": true,
            "cat": "weapon",
            "cost": "2 gp",
            "lb": 1,
            "weapon": {
                "cat": "simple",
                "range": "melee",
                "d": "1d4",
                "t": "pierce",
                "props": [
                    "finesse",
                    "light",
                    "thrown"
                ],
                "rng": [
                    20,
                    60
                ]
            }
        },
        {
            "id": "light-crossbow",
            "n": "Арбалет, лёгкий",
            "book": "phb",
            "srd": true,
            "cat": "weapon",
            "cost": "25 gp",
            "lb": 5,
            "weapon": {
                "cat": "simple",
                "range": "ranged",
                "d": "1d8",
                "t": "pierce",
                "props": [
                    "ammunition",
                    "loading",
                    "two-handed"
                ],
                "rng": [
                    80,
                    320
                ],
                "ammo": "bolt"
            }
        },
        {
            "id": "bolt",
            "n": "Арбалетные болты",
            "book": "phb",
            "srd": true,
            "cat": "ammo",
            "cost": "1 gp",
            "lb": 1.5,
            "qty": 20
        },
        {
            "id": "component-pouch",
            "n": "Мешочек с компонентами",
            "book": "phb",
            "srd": true,
            "cat": "focus",
            "cost": "25 gp",
            "lb": 2,
            "focus": "pouch"
        },
        {
            "id": "explorers-pack",
            "n": "Набор путешественника",
            "book": "phb",
            "srd": true,
            "cat": "pack",
            "cost": "10 gp",
            "lb": 59
        },
        {
            "id": "fine-clothes",
            "n": "Отличная одежда",
            "book": "phb",
            "srd": true,
            "cat": "gear",
            "cost": "15 gp",
            "lb": 6
        }
    ],
    "hero": {
        "fmt": 1,
        "id": "test-sorcerer",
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
    }
};
