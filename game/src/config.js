// Emberfall Tactics — board geometry, terrain rules and unit classes.
// Every number the battle engine uses lives here so balance is one edit.

export const VIEW = { w: 1280, h: 720 };
export const GRID = { cols: 12, rows: 8, tile: 62, x: 26, y: 158 };
export const PANEL = { x: 792, w: 462 };

// Terrain: move cost to enter, defence bonus, hit-chance change for a
// defender standing on it, and whether ranged attacks gain reach.
export const TERRAIN = {
  ".": { name: "Ashen plain", cost: 1, def: 0, dodge: 0, pass: true },
  "f": { name: "Emberwood", cost: 2, def: 1, dodge: 20, pass: true },
  "h": { name: "High ground", cost: 2, def: 1, dodge: 10, pass: true, reach: 1 },
  "r": { name: "Ruined wall", cost: 2, def: 2, dodge: 25, pass: true },
  "~": { name: "Cinder river", cost: 99, def: 0, dodge: 0, pass: false },
  "b": { name: "Stone bridge", cost: 1, def: 0, dodge: 0, pass: true },
  "s": { name: "Snowdrift", cost: 2, def: 0, dodge: 15, pass: true },
  "l": { name: "Lava crust", cost: 1, def: 0, dodge: 0, pass: true, burn: 3 },
};

// Five hero classes, five enemy classes. Silhouette, reach and ability
// all differ so a screenshot reads each role at a glance.
export const CLASSES = {
  blade:   { title: "Bladewarden", hp: 34, atk: 11, def: 4, move: 4, range: [1, 1], speed: 7,
             ability: "Cleave", abilityText: "Hit every adjacent foe", cooldown: 3, hue: "#ffd166" },
  bow:     { title: "Longbow", hp: 24, atk: 10, def: 2, move: 4, range: [2, 4], speed: 8,
             ability: "Volley", abilityText: "+4 damage, ignores cover", cooldown: 3, hue: "#8be9a8" },
  storm:   { title: "Stormcaller", hp: 22, atk: 12, def: 1, move: 3, range: [1, 3], speed: 6,
             ability: "Nova", abilityText: "Blast a 3x3 area", cooldown: 4, hue: "#b39dff" },
  medic:   { title: "Field Medic", hp: 26, atk: 6, def: 2, move: 4, range: [1, 2], speed: 9,
             ability: "Mend", abilityText: "Heal an ally for 14", cooldown: 2, hue: "#7fe7dc" },
  rider:   { title: "Skyrider", hp: 28, atk: 10, def: 3, move: 6, range: [1, 1], speed: 10,
             ability: "Charge", abilityText: "+6 damage after moving 3+", cooldown: 3, hue: "#ffb37f" },
  brute:   { title: "Ash Brute", hp: 38, atk: 12, def: 3, move: 3, range: [1, 1], speed: 4,
             ability: "Slam", abilityText: "Heavy adjacent blow", cooldown: 3, hue: "#ff7b72" },
  hexbow:  { title: "Hex Archer", hp: 23, atk: 10, def: 1, move: 4, range: [2, 4], speed: 7,
             ability: "Hex Shot", abilityText: "Cursed arrow", cooldown: 3, hue: "#ff9de2" },
  cultist: { title: "Cinder Cultist", hp: 21, atk: 11, def: 1, move: 3, range: [1, 3], speed: 5,
             ability: "Ember Nova", abilityText: "Blast a 3x3 area", cooldown: 4, hue: "#ffa94d" },
  hound:   { title: "Gloom Hound", hp: 20, atk: 9, def: 1, move: 6, range: [1, 1], speed: 11,
             ability: "Lunge", abilityText: "Fast flanking bite", cooldown: 2, hue: "#c0c8d8" },
  lord:    { title: "Emberlord", hp: 52, atk: 14, def: 5, move: 4, range: [1, 2], speed: 6,
             ability: "Reign of Ash", abilityText: "Blast a 3x3 area", cooldown: 3, hue: "#ff5252" },
};

export const HERO_NAMES = {
  blade: "Ser Kael", bow: "Wren", storm: "Ilya", medic: "Mira", rider: "Tomas",
};
export const FOE_NAMES = {
  brute: "Ghor", hexbow: "Vex", cultist: "Sister Pyre", hound: "Maw", lord: "EMBERLORD",
};
