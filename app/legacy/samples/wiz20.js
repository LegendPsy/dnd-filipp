// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: samples/wiz20.js
export const WIZ20 = {
    "fmt": 1,
    "id": "sample-wiz20",
    "edition": "2014",
    "books": "all",
    "who": {
        "name": "Тестовый волшебник",
        "align": "ng"
    },
    "house": {
        "opt": {
            "feats": true,
            "tce": true
        },
        "rules": {
            "comp_no_gold": true
        }
    },
    "build": {
        "gen": "array",
        "base": {
            "str": 8,
            "dex": 14,
            "con": 13,
            "int": 15,
            "wis": 12,
            "cha": 10
        },
        "race": "human-variant",
        "bg": "sage",
        "picks": {
            "variant-human-feat": "war-caster",
            "variant-human-asi": {
                "int": 1,
                "con": 1
            },
            "variant-human-skill": "perception",
            "variant-human-language": "elvish",
            "sage-langs": [
                "draconic",
                "celestial"
            ]
        },
        "lv": [
            {
                "cls": "wizard",
                "hp": "max",
                "picks": {
                    "wizard-spellbook": [
                        "magic-missile",
                        "shield",
                        "mage-armor",
                        "detect-magic",
                        "find-familiar",
                        "sleep"
                    ],
                    "wizard-skills": [
                        "arcana",
                        "investigation"
                    ],
                    "wizard-cantrips": [
                        "fire-bolt",
                        "mage-hand",
                        "prestidigitation"
                    ]
                }
            },
            {
                "cls": "wizard",
                "hp": "avg",
                "sub": "school-of-divination",
                "picks": {
                    "wizard-spellbook": [
                        "absorb-elements",
                        "silvery-barbs"
                    ]
                }
            },
            {
                "cls": "wizard",
                "hp": "avg",
                "picks": {
                    "wizard-spellbook": [
                        "misty-step",
                        "scorching-ray"
                    ]
                }
            },
            {
                "cls": "wizard",
                "hp": "avg",
                "picks": {
                    "wizard-spellbook": [
                        "web",
                        "invisibility"
                    ],
                    "wizard-cantrips": [
                        "minor-illusion"
                    ],
                    "asi": {
                        "ab": {
                            "int": 2
                        }
                    }
                }
            },
            {
                "cls": "wizard",
                "hp": "avg",
                "picks": {
                    "wizard-spellbook": [
                        "fireball",
                        "counterspell"
                    ]
                }
            },
            {
                "cls": "wizard",
                "hp": "avg",
                "picks": {
                    "wizard-spellbook": [
                        "haste",
                        "fly"
                    ]
                }
            },
            {
                "cls": "wizard",
                "hp": "avg",
                "picks": {
                    "wizard-spellbook": [
                        "polymorph",
                        "greater-invisibility"
                    ]
                }
            },
            {
                "cls": "wizard",
                "hp": "avg",
                "picks": {
                    "wizard-spellbook": [
                        "dimension-door",
                        "banishment"
                    ],
                    "asi": {
                        "ab": {
                            "int": 2
                        }
                    }
                }
            },
            {
                "cls": "wizard",
                "hp": "avg",
                "picks": {
                    "wizard-spellbook": [
                        "wall-of-force",
                        "cone-of-cold"
                    ]
                }
            },
            {
                "cls": "wizard",
                "hp": "avg",
                "picks": {
                    "wizard-spellbook": [
                        "bigbys-hand",
                        "animate-objects"
                    ],
                    "wizard-cantrips": [
                        "ray-of-frost"
                    ]
                }
            },
            {
                "cls": "wizard",
                "hp": "avg",
                "picks": {
                    "wizard-spellbook": [
                        "chain-lightning",
                        "disintegrate"
                    ]
                }
            },
            {
                "cls": "wizard",
                "hp": "avg",
                "picks": {
                    "wizard-spellbook": [
                        "globe-of-invulnerability",
                        "true-seeing"
                    ],
                    "asi": {
                        "feat": "fey-touched",
                        "ab": {
                            "wis": 1
                        }
                    },
                    "fey-touched-spell": "command"
                }
            },
            {
                "cls": "wizard",
                "hp": "avg",
                "picks": {
                    "wizard-spellbook": [
                        "teleport",
                        "forcecage"
                    ]
                }
            },
            {
                "cls": "wizard",
                "hp": "avg",
                "picks": {
                    "wizard-spellbook": [
                        "simulacrum",
                        "plane-shift"
                    ]
                }
            },
            {
                "cls": "wizard",
                "hp": "avg",
                "picks": {
                    "wizard-spellbook": [
                        "power-word-stun",
                        "maze"
                    ]
                }
            },
            {
                "cls": "wizard",
                "hp": "avg",
                "picks": {
                    "wizard-spellbook": [
                        "mind-blank",
                        "dispel-magic"
                    ],
                    "asi": {
                        "feat": "lucky"
                    }
                }
            },
            {
                "cls": "wizard",
                "hp": "avg",
                "picks": {
                    "wizard-spellbook": [
                        "wish",
                        "time-stop"
                    ]
                }
            },
            {
                "cls": "wizard",
                "hp": "avg",
                "picks": {
                    "wizard-spellbook": [
                        "meteor-swarm",
                        "foresight"
                    ],
                    "spell-mastery-1": "shield",
                    "spell-mastery-2": "misty-step"
                }
            },
            {
                "cls": "wizard",
                "hp": "avg",
                "picks": {
                    "wizard-spellbook": [
                        "hypnotic-pattern",
                        "mirror-image"
                    ],
                    "asi": {
                        "feat": "alert"
                    }
                }
            },
            {
                "cls": "wizard",
                "hp": "avg",
                "picks": {
                    "wizard-spellbook": [
                        "hold-person",
                        "feather-fall"
                    ],
                    "signature-spells": [
                        "counterspell",
                        "fireball"
                    ]
                }
            }
        ]
    },
    "state": {
        "hp": {
            "cur": 122,
            "temp": 0
        },
        "book": {
            "wizard": [
                "alarm",
                "burning-hands",
                "catapult",
                "charm-person",
                "chromatic-orb",
                "color-spray",
                "comprehend-languages",
                "disguise-self",
                "distort-value",
                "earth-tremor",
                "expeditious-retreat",
                "false-life",
                "fog-cloud",
                "grease",
                "ice-knife",
                "jump",
                "protection-from-evil-and-good",
                "ray-of-sickness",
                "silent-image",
                "tashas-caustic-brew",
                "thunderwave",
                "witch-bolt",
                "tensers-floating-disk",
                "unseen-servant",
                "longstrider",
                "identify",
                "cause-fear",
                "frost-fingers",
                "illusory-script",
                "jims-magic-missile",
                "snare",
                "tashas-hideous-laughter",
                "aganazzars-scorcher",
                "air-bubble",
                "alter-self",
                "blindness-deafness",
                "blur",
                "cloud-of-daggers",
                "crown-of-madness",
                "darkness",
                "darkvision",
                "detect-thoughts",
                "dragons-breath",
                "dust-devil",
                "earthbind",
                "enlarge-reduce",
                "flaming-sphere",
                "gust-of-wind",
                "kinetic-jaunt",
                "knock",
                "levitate",
                "magic-weapon",
                "maximilians-earthen-grasp",
                "mind-spike",
                "nathairs-mischief",
                "phantasmal-force",
                "pyrotechnics",
                "rimes-binding-ice",
                "see-invisibility",
                "shadow-blade",
                "shatter",
                "snillocs-snowball-swarm",
                "spider-climb",
                "spray-of-cards",
                "suggestion",
                "tashas-mind-whip",
                "vortex-warp",
                "warding-wind",
                "warp-sense",
                "wither-and-bloom",
                "arcane-lock",
                "locate-object",
                "magic-mouth",
                "borrowed-knowledge",
                "continual-flame",
                "flock-of-familiars",
                "gentle-repose",
                "gift-of-gab",
                "jims-glowing-coin",
                "melfs-acid-arrow",
                "nystuls-magic-aura",
                "ray-of-enfeeblement",
                "rope-trick",
                "skywrite",
                "antagonize",
                "ashardalons-stride",
                "blink",
                "catnap",
                "clairvoyance",
                "enemies-abound",
                "erupting-earth",
                "fear",
                "flame-arrows",
                "gaseous-form",
                "incite-greed",
                "intellect-fortress",
                "lightning-bolt",
                "linked-glyphs",
                "major-image",
                "melfs-minute-meteors",
                "phantom-steed",
                "protection-from-energy",
                "sending",
                "sleet-storm",
                "slow",
                "stinking-cloud",
                "thunder-step",
                "tidal-wave",
                "tongues",
                "vampiric-touch",
                "wall-of-water",
                "water-breathing",
                "nondetection",
                "animate-dead",
                "bestow-curse",
                "fast-friends",
                "feign-death",
                "galders-tower",
                "glyph-of-warding",
                "leomunds-tiny-hut",
                "life-transference",
                "magic-circle",
                "remove-curse",
                "spirit-shroud",
                "summon-fey",
                "summon-lesser-demons",
                "summon-shadowspawn",
                "summon-undead",
                "tiny-servant",
                "wall-of-sand",
                "blight",
                "charm-monster",
                "confusion",
                "evards-black-tentacles",
                "fire-shield",
                "gate-seal",
                "hallucinatory-terrain",
                "ice-storm",
                "raulothims-psychic-lance",
                "sickening-radiance",
                "spirit-of-death",
                "stoneskin",
                "storm-sphere",
                "summon-aberration",
                "summon-construct",
                "vitriolic-sphere",
                "wall-of-fire",
                "watery-sphere",
                "arcane-eye",
                "control-water",
                "stone-shape",
                "conjure-minor-elementals",
                "elemental-bane",
                "fabricate",
                "galders-speedy-courier",
                "leomunds-secret-chest",
                "locate-creature",
                "mordenkainens-faithful-hound",
                "mordenkainens-private-sanctum",
                "otilukes-resilient-sphere",
                "phantasmal-killer",
                "summon-elemental",
                "summon-greater-demon",
                "cloudkill",
                "control-winds",
                "creation",
                "dominate-person",
                "enervation",
                "far-step",
                "hold-monster",
                "immolation",
                "mislead",
                "rarys-telepathic-bond",
                "seeming",
                "skill-empowerment",
                "summon-draconic-spirit",
                "synaptic-static",
                "telekinesis",
                "teleportation-circle",
                "wall-of-light",
                "wall-of-stone",
                "conjure-elemental",
                "legend-lore",
                "passwall",
                "contact-other-plane",
                "create-spelljamming-helm",
                "danse-macabre",
                "dawn",
                "dream",
                "geas",
                "infernal-calling",
                "modify-memory",
                "negative-energy-flood",
                "planar-binding",
                "scrying",
                "steel-wind-strike",
                "transmute-rock",
                "arcane-gate",
                "circle-of-death",
                "eyebite",
                "fizbans-platinum-shield",
                "flesh-to-stone",
                "investiture-of-flame",
                "investiture-of-ice",
                "investiture-of-stone",
                "investiture-of-wind",
                "mass-suggestion",
                "mental-prison",
                "move-earth",
                "otilukes-freezing-sphere",
                "scatter",
                "sunbeam",
                "tashas-otherworldly-guise",
                "contingency",
                "create-homunculus",
                "create-undead",
                "drawmijs-instant-summons",
                "guards-and-wards",
                "magic-jar",
                "ottos-irresistible-dance",
                "programmed-illusion",
                "soul-cage",
                "summon-fiend",
                "tensers-transformation",
                "wall-of-ice",
                "crown-of-stars",
                "delayed-blast-fireball",
                "draconic-transformation",
                "dream-of-the-blue-veil",
                "etherealness",
                "finger-of-death",
                "power-word-pain",
                "prismatic-spray",
                "reverse-gravity",
                "whirlwind",
                "create-magen",
                "mirage-arcane",
                "mordenkainens-magnificent-mansion",
                "mordenkainens-sword",
                "project-image",
                "sequester",
                "symbol",
                "abi-dalzims-horrid-wilting",
                "demiplane",
                "dominate-monster",
                "incendiary-cloud",
                "sunburst",
                "antimagic-field",
                "antipathy-sympathy",
                "clone",
                "control-weather",
                "feeblemind",
                "illusory-dragon",
                "maddening-darkness",
                "mighty-fortress",
                "telepathy",
                "blade-of-disaster",
                "gate",
                "mass-polymorph",
                "power-word-kill",
                "psychic-scream",
                "astral-projection",
                "imprisonment",
                "invulnerability",
                "prismatic-wall",
                "shapechange",
                "true-polymorph",
                "weird"
            ]
        },
        "prep": {
            "wizard": [
                "shield",
                "magic-missile",
                "mage-armor",
                "detect-magic",
                "absorb-elements",
                "silvery-barbs",
                "misty-step",
                "web",
                "mirror-image",
                "fireball",
                "counterspell",
                "haste",
                "fly",
                "dispel-magic",
                "polymorph",
                "greater-invisibility",
                "dimension-door",
                "wall-of-force",
                "cone-of-cold",
                "chain-lightning",
                "disintegrate",
                "teleport",
                "forcecage",
                "power-word-stun",
                "wish",
                "time-stop"
            ]
        },
        "dice": {
            "portent": [
                17,
                4,
                12
            ]
        }
    },
    "bag": {
        "items": [
            {
                "uid": "z1",
                "id": "staff-of-power",
                "eq": "main",
                "att": true
            },
            {
                "uid": "z2",
                "id": "robe-of-the-archmagi",
                "eq": "worn",
                "att": true
            },
            {
                "uid": "z3",
                "id": "ring-of-protection",
                "eq": "ring1",
                "att": true
            },
            {
                "uid": "z4",
                "id": "ring-of-spell-storing",
                "eq": "ring2"
            },
            {
                "uid": "z5",
                "id": "cloak-of-displacement",
                "eq": "cloak"
            },
            {
                "uid": "z6",
                "id": "headband-of-intellect"
            },
            {
                "uid": "z7",
                "id": "pearl-of-power"
            },
            {
                "uid": "z8",
                "id": "wand-of-fireballs"
            },
            {
                "uid": "z9",
                "id": "wand-of-magic-missiles"
            },
            {
                "uid": "z10",
                "id": "wand-of-lightning-bolts"
            },
            {
                "uid": "z11",
                "id": "wand-of-web"
            },
            {
                "uid": "z12",
                "id": "wand-of-polymorph"
            },
            {
                "uid": "z13",
                "id": "wand-of-wonder"
            },
            {
                "uid": "z14",
                "id": "staff-of-fire"
            },
            {
                "uid": "z15",
                "id": "staff-of-the-magi"
            },
            {
                "uid": "z16",
                "id": "bag-of-holding"
            },
            {
                "uid": "z17",
                "id": "ring-of-invisibility"
            },
            {
                "uid": "z18",
                "id": "ring-of-feather-falling"
            },
            {
                "uid": "z19",
                "id": "potion-of-healing",
                "n": 5
            },
            {
                "uid": "z20",
                "id": "potion-of-greater-healing",
                "n": 3
            },
            {
                "uid": "z21",
                "id": "potion-of-invisibility",
                "n": 2
            },
            {
                "uid": "z22",
                "id": "potion-of-flying"
            },
            {
                "uid": "z23",
                "id": "potion-of-heroism"
            },
            {
                "uid": "z24",
                "id": "potion-of-fire-resistance"
            },
            {
                "uid": "z25",
                "id": "spell-scroll-3rd-level",
                "sp": "fireball"
            },
            {
                "uid": "z26",
                "id": "spell-scroll-5th-level",
                "sp": "cone-of-cold"
            },
            {
                "uid": "z27",
                "id": "spell-scroll-7th-level",
                "sp": "teleport"
            },
            {
                "uid": "z28",
                "id": "spell-scroll-9th-level",
                "sp": "wish"
            },
            {
                "uid": "z29",
                "id": "spell-scroll-1st-level",
                "sp": "shield",
                "n": 3
            },
            {
                "uid": "z30",
                "id": "light-crossbow"
            },
            {
                "uid": "z31",
                "id": "bolt",
                "n": 40
            },
            {
                "uid": "z32",
                "id": "arrow-of-slaying"
            },
            {
                "uid": "z33",
                "id": "dagger",
                "n": 2
            },
            {
                "uid": "z34",
                "id": "component-pouch"
            },
            {
                "uid": "z35",
                "id": "spellbook"
            },
            {
                "uid": "z36",
                "id": "scholars-pack"
            },
            {
                "uid": "z37",
                "id": "ink"
            }
        ],
        "money": {
            "gp": 25000,
            "pp": 120
        }
    }
};
