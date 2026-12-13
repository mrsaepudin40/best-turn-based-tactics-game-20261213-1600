// Deterministic screenshot staging (?shot=1..4). Each scene is a real
// battle state reached through the engine's own units and forecast —
// the same code a player sees, frozen at a dramatic moment.

import { forecastAttack, initiativeOrder, logLine } from "./engine.js";

function place(g, kind, side, x, y, hp) {
  const unit = g.units.find((u) => u.kind === kind && u.side === side && u.alive &&
    !u.staged);
  unit.x = x; unit.y = y; unit.staged = true;
  if (hp !== undefined) unit.hp = hp;
  return unit;
}
function activate(g, unit) {
  g.order = initiativeOrder(g);
  g.activeId = unit.id;
  g.phase = unit.side;
  g.cursor = { x: unit.x, y: unit.y };
}
function clashOnBridge(g) {
  const blade = place(g, "blade", "hero", 5, 3, 27);
  place(g, "bow", "hero", 3, 2, 24);
  place(g, "storm", "hero", 3, 5, 18);
  place(g, "medic", "hero", 4, 4, 26);
  place(g, "rider", "hero", 4, 6, 22);
  const brute = place(g, "brute", "foe", 6, 3, 19);
  place(g, "brute", "foe", 7, 4, 31);
  place(g, "hexbow", "foe", 9, 1, 23);
  place(g, "cultist", "foe", 9, 5, 14);
  place(g, "hound", "foe", 8, 6, 20);
  place(g, "lord", "foe", 8, 3, 44);
  return { blade, brute };
}

export function stageShot(g, shot) {
  g.time = 2;
  if (shot === 1) {
    // Cover: mid-battle on the bridge, move + strike ranges lit.
    const { blade, brute } = clashOnBridge(g);
    g.turn = 3; g.score = 480; g.kills = 2;
    activate(g, blade);
    g.hover = { x: brute.x, y: brute.y };
    g.forecast = { attacker: blade, defender: brute, ...forecastAttack(g, blade, brute) };
    logLine(g, "Wren's arrow drops the Hex Archer to 14 HP!");
    logLine(g, "Ser Kael holds the bridge — strike the brute!");
  } else if (shot === 2) {
    // Enemy turn: the Emberlord's blast lands on the bridge.
    const { blade } = clashOnBridge(g);
    const lord = g.units.find((u) => u.kind === "lord");
    lord.x = 7; lord.y = 3;
    blade.hp = 11;
    g.turn = 4; g.score = 720; g.kills = 3;
    activate(g, lord);
    g.banner = "EMBERLORD: Reign of Ash!";
    g.forecast = { attacker: lord, defender: blade, ...forecastAttack(g, lord, blade) };
    g.floaters.push({ x: blade.x, y: blade.y, text: "-16", color: "#ff5d5d", big: true, born: 1.7 });
    g.floaters.push({ x: 4, y: 4, text: "-9", color: "#ff5d5d", big: false, born: 1.8 });
    for (let i = 0; i < 34; i++) {
      const a = i / 34 * Math.PI * 2;
      g.particles.push({ x: blade.x, y: blade.y, vx: Math.cos(a) * 110, vy: Math.sin(a) * 90 - 50,
        life: 0.9, born: 1.75, color: i % 3 ? "#ffb37f" : "#ff5252", r: 3 });
    }
    logLine(g, "Reign of Ash scorches Ser Kael and Mira!");
  } else if (shot === 3) {
    // Second map: Stormcaller Nova armed over a frozen ambush.
    const storm = place(g, "storm", "hero", 4, 3, 22);
    place(g, "blade", "hero", 5, 4, 30);
    place(g, "bow", "hero", 3, 1, 20);
    place(g, "medic", "hero", 3, 5, 26);
    place(g, "rider", "hero", 5, 6, 25);
    const cultist = place(g, "cultist", "foe", 7, 3, 21);
    place(g, "brute", "foe", 7, 4, 34);
    place(g, "hound", "foe", 6, 2, 13);
    place(g, "hexbow", "foe", 9, 1, 23);
    place(g, "hound", "foe", 8, 5, 20);
    place(g, "lord", "foe", 9, 4, 52);
    g.turn = 2; g.score = 1250; g.kills = 5;
    activate(g, storm);
    g.abilityArmed = true;
    g.hover = { x: cultist.x, y: cultist.y };
    g.forecast = { attacker: storm, defender: cultist, ...forecastAttack(g, storm, cultist) };
    logLine(g, "Ilya's Nova will catch three foes in the blast!");
  } else if (shot === 4) {
    // Victory: the bridge is held, stars and score on the end screen.
    clashOnBridge(g);
    for (const foe of g.units.filter((u) => u.side === "foe")) { foe.alive = false; foe.hp = 0; }
    g.turn = 6; g.score = 1980; g.kills = 6; g.over = "victory";
    logLine(g, "The Emberlord has fallen!");
  }
  return g;
}
