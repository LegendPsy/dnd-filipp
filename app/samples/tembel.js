// Тембель, герой подруги Алексея (2026-12-18): первый герой новичка, сильный добрый воин вблизи, ленивец-«турок», любит кальян, боится червей.
// Фирболг со своим происхождением (+2 Сил, +1 Тел), варвар 3 уровня, Путь тотемного воина, дух Медведь; Народный герой, инструменты стеклодува.
// Собран путём создания (creator + leveler), проверка checkHero: tests/ui/sample.test.js. На главной кнопка «Тембель, варвар 3 уровня».
/* eslint-disable */
export const TEMBEL = {
 "fmt": 1,
 "id": "sample-tembel",
 "edition": "2014",
 "books": "all",
 "who": {
  "name": "Тембель",
  "align": "ng"
 },
 "build": {
  "gen": "array",
  "base": {
   "str": 15,
   "dex": 14,
   "con": 13,
   "int": 8,
   "wis": 12,
   "cha": 10
  },
  "race": "firbolg",
  "bg": "folk-hero",
  "picks": {
   "folk-hero-tool": "glassblowers-tools",
   "origin": {
    "str": 2,
    "con": 1
   }
  },
  "lv": [
   {
    "cls": "barbarian",
    "hp": "max",
    "picks": {
     "barbarian-skills": [
      "athletics",
      "perception"
     ]
    }
   },
   {
    "cls": "barbarian",
    "hp": "avg"
   },
   {
    "cls": "barbarian",
    "hp": "avg",
    "sub": "totem-warrior",
    "picks": {
     "primal-knowledge-skill": "intimidation",
     "totem-spirit-pick": "totem-spirit-bear"
    }
   }
  ]
 },
 "state": {
  "hp": {
   "cur": 32,
   "temp": 0
  }
 },
 "bag": {
  "items": [
   {
    "uid": "g1",
    "id": "greataxe",
    "eq": "both"
   },
   {
    "uid": "g2",
    "id": "handaxe",
    "n": 2,
    "rdy": true
   },
   {
    "uid": "g3",
    "id": "explorers-pack"
   },
   {
    "uid": "g4",
    "id": "javelin",
    "n": 4,
    "rdy": true
   },
   {
    "uid": "g5",
    "id": "glassblowers-tools"
   },
   {
    "uid": "g6",
    "id": "shovel"
   },
   {
    "uid": "g7",
    "id": "iron-pot"
   },
   {
    "uid": "g8",
    "id": "common-clothes"
   },
   {
    "uid": "g9",
    "id": "pouch"
   },
   {
    "uid": "g10",
    "name": "Кальян",
    "note": "Любимая вещь. Стеклянная колба своей работы."
   }
  ],
  "money": {
   "gp": 10
  }
 },
 "house": {
  "opt": {
   "tce": true,
   "feats": true,
   "origin": true
  }
 },
 "camp": "any",
 "prefs": {
  "vibe": false
 }
};
