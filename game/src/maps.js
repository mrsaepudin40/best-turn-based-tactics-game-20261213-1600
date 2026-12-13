// Three hand-built seeded battlefields. Terrain letters match config.js.
// Heroes deploy on the left, the enemy force on the right; every map ends
// when one side is wiped out, then the campaign marches to the next map.

export const MAPS = [
  {
    name: "Hold the Ashen Bridge",
    objective: "Defeat the Emberlord's warband",
    seed: 1307,
    sky: ["#3a1c40", "#7a2e3f", "#e2703a"],
    rows: [
      "..ff....hh..",
      ".f...~~..h..",
      "....r~~.ff..",
      "..h..bb...r.",
      "..h..bb..f..",
      "....r~~.ff..",
      ".f...~~..h..",
      "..ff....hh..",
    ],
    heroes: [["blade", 2, 3], ["bow", 1, 1], ["storm", 1, 5], ["medic", 0, 3], ["rider", 2, 6]],
    foes: [["brute", 8, 3], ["hexbow", 10, 1], ["cultist", 10, 5], ["hound", 9, 6], ["brute", 8, 4], ["lord", 11, 3]],
  },
  {
    name: "The Frozen Ford",
    objective: "Break the ambush in the snow",
    seed: 4211,
    sky: ["#16283f", "#2e5a7a", "#9fd4e8"],
    rows: [
      "ss..f....ss.",
      ".s....~~..f.",
      "..ff.r~~....",
      "....hbb..r..",
      "....hbb..r..",
      "..ff.r~~....",
      ".s....~~..f.",
      "ss..f....ss.",
    ],
    heroes: [["blade", 2, 4], ["bow", 1, 2], ["storm", 1, 6], ["medic", 0, 4], ["rider", 3, 1]],
    foes: [["hound", 8, 2], ["hexbow", 11, 0], ["brute", 9, 4], ["cultist", 10, 6], ["hound", 8, 5], ["lord", 11, 4]],
  },
  {
    name: "Throne of Cinders",
    objective: "End the Emberlord's reign",
    seed: 9001,
    sky: ["#1c0f14", "#571f24", "#ff7a3c"],
    rows: [
      "..l..rr..l..",
      ".ff.l..l.ff.",
      "....rllr....",
      "..h..ll..h..",
      "..h..ll..h..",
      "....rllr....",
      ".ff.l..l.ff.",
      "..l..rr..l..",
    ],
    heroes: [["blade", 2, 3], ["bow", 0, 1], ["storm", 0, 6], ["medic", 1, 4], ["rider", 2, 6]],
    foes: [["cultist", 9, 1], ["brute", 8, 3], ["lord", 10, 3], ["brute", 8, 4], ["cultist", 9, 6], ["hexbow", 11, 7]],
  },
];
