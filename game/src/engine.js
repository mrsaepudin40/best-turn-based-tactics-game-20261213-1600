// Battle engine: initiative order, movement flood-fill, damage forecast,
// attacks, abilities, counterattacks and win/lose. No drawing happens here.

import { CLASSES, FOE_NAMES, GRID, HERO_NAMES, TERRAIN } from "./config.js";
import { MAPS } from "./maps.js";
import { makeRng, rollPercent } from "./random.js";

export const key = (x, y) => x + "," + y;
export const dist = (a, b) => Math.abs(a.x - b.x) + Math.abs(a.y - b.y);
export const inGrid = (x, y) => x >= 0 && y >= 0 && x < GRID.cols && y < GRID.rows;

export function makeUnit(kind, side, x, y, id) {
  const c = CLASSES[kind];
  return {
    id, kind, side, x, y,
    name: side === "hero" ? HERO_NAMES[kind] : FOE_NAMES[kind],
    title: c.title, hp: c.hp, maxHp: c.hp, atk: c.atk, def: c.def,
    move: c.move, range: c.range, speed: c.speed, hue: c.hue,
    ability: c.ability, abilityText: c.abilityText, cooldownMax: c.cooldown,
    cooldown: 0, acted: false, movedTiles: 0, alive: true, flash: 0,
  };
}

export function newBattle(mapIndex, carry) {
  const map = MAPS[mapIndex % MAPS.length];
  const units = [];
  let id = 1;
  for (const [kind, x, y] of map.heroes) units.push(makeUnit(kind, "hero", x, y, id++));
  for (const [kind, x, y] of map.foes) units.push(makeUnit(kind, "foe", x, y, id++));
  const g = {
    map, mapIndex, units, turn: 1, phase: "hero", over: null,
    rng: makeRng(map.seed), log: [], floaters: [], particles: [],
    cursor: { x: 2, y: 3 }, hover: null, forecast: null,
    score: carry?.score || 0, kills: carry?.kills || 0,
    banner: null, shake: 0, time: 0, abilityArmed: false,
  };
  g.order = initiativeOrder(g);
  g.activeId = g.order[0];
  logLine(g, "Battle joined: " + map.objective + ".");
  return g;
}

// Fastest unit acts first; ties go to heroes, then to deployment order.
export function initiativeOrder(g) {
  return g.units.filter((u) => u.alive)
    .sort((a, b) => b.speed - a.speed || (a.side === b.side ? a.id - b.id : a.side === "hero" ? -1 : 1))
    .map((u) => u.id);
}

export function unitAt(g, x, y) {
  return g.units.find((u) => u.alive && u.x === x && u.y === y) || null;
}
export function activeUnit(g) {
  return g.units.find((u) => u.id === g.activeId) || null;
}
export function terrainAt(g, x, y) {
  return TERRAIN[g.map.rows[y][x]];
}
export function logLine(g, text) {
  g.log.unshift(text);
  g.log = g.log.slice(0, 6);
}

// Dijkstra flood-fill: every tile the unit can reach this activation,
// with the cheapest path cost. Occupied and impassable tiles block.
export function reachableTiles(g, unit) {
  const best = new Map([[key(unit.x, unit.y), 0]]);
  const queue = [{ x: unit.x, y: unit.y, cost: 0 }];
  while (queue.length) {
    queue.sort((a, b) => a.cost - b.cost);
    const cur = queue.shift();
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const x = cur.x + dx, y = cur.y + dy;
      if (!inGrid(x, y)) continue;
      const t = terrainAt(g, x, y);
      if (!t.pass) continue;
      const occupant = unitAt(g, x, y);
      if (occupant && occupant.side !== unit.side) continue;
      const cost = cur.cost + t.cost;
      if (cost > unit.move) continue;
      if (best.has(key(x, y)) && best.get(key(x, y)) <= cost) continue;
      best.set(key(x, y), cost);
      queue.push({ x, y, cost });
    }
  }
  for (const [k] of best) {
    const [x, y] = k.split(",").map(Number);
    const occupant = unitAt(g, x, y);
    if (occupant && occupant.id !== unit.id) best.delete(k);
  }
  return best;
}

// Tiles the unit could strike from where it stands (red overlay).
export function attackTiles(g, unit) {
  const reach = unit.range[1] + (terrainAt(g, unit.x, unit.y).reach || 0);
  const tiles = [];
  for (let y = 0; y < GRID.rows; y++) for (let x = 0; x < GRID.cols; x++) {
    const d = Math.abs(x - unit.x) + Math.abs(y - unit.y);
    if (d >= unit.range[0] && d <= reach) tiles.push({ x, y });
  }
  return tiles;
}

export function canHit(g, attacker, defender) {
  const reach = attacker.range[1] + (terrainAt(g, attacker.x, attacker.y).reach || 0);
  const d = dist(attacker, defender);
  return d >= attacker.range[0] && d <= reach;
}

// The forecast panel: exact damage and hit chance before you commit.
// Cover, high ground and flanking all show up here, never hidden.
export function forecastAttack(g, attacker, defender, bonus = 0, ignoreCover = false) {
  const ground = terrainAt(g, defender.x, defender.y);
  const flank = g.units.some((u) => u.alive && u.side === attacker.side &&
    u.id !== attacker.id && dist(u, defender) === 1);
  const damage = Math.max(1, attacker.atk + bonus - defender.def - (ignoreCover ? 0 : ground.def));
  let hit = 92 - (ignoreCover ? 0 : ground.dodge) + (flank ? 10 : 0);
  if (terrainAt(g, attacker.x, attacker.y).reach) hit += 5;
  hit = Math.max(35, Math.min(100, hit));
  const counter = defender.alive && canHit(g, defender, attacker)
    ? Math.max(1, defender.atk - attacker.def) : 0;
  return { damage, hit, flank, counter, cover: ignoreCover ? 0 : ground.dodge };
}

function addFloater(g, x, y, text, color, big = false) {
  g.floaters.push({ x, y, text, color, big, born: g.time });
}
function burst(g, x, y, color, n = 16) {
  for (let i = 0; i < n; i++) {
    const a = g.rng() * Math.PI * 2, s = 30 + g.rng() * 90;
    g.particles.push({ x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s - 40,
      life: 0.55 + g.rng() * 0.4, born: g.time, color, r: 2 + g.rng() * 3 });
  }
}

export function dealDamage(g, target, amount, label) {
  target.hp -= amount;
  target.flash = 1;
  addFloater(g, target.x, target.y, "-" + amount, "#ff5d5d", amount >= 12);
  burst(g, target.x, target.y, "#ffb37f", amount >= 12 ? 26 : 14);
  if (target.hp <= 0 && target.alive) {
    target.hp = 0; target.alive = false;
    addFloater(g, target.x, target.y, "FALLEN", "#ffffff", true);
    burst(g, target.x, target.y, target.hue, 34);
    logLine(g, target.name + " (" + target.title + ") has fallen!");
    if (target.side === "foe") { g.kills++; g.score += target.kind === "lord" ? 500 : 120; }
  } else if (label) {
    logLine(g, label);
  }
  checkEnd(g);
}

export function strike(g, attacker, defender, bonus = 0, ignoreCover = false, noCounter = false) {
  const f = forecastAttack(g, attacker, defender, bonus, ignoreCover);
  const roll = rollPercent(g.rng);
  g.shake = Math.max(g.shake, 0.25);
  if (roll < f.hit) {
    dealDamage(g, defender, f.damage,
      attacker.name + " hits " + defender.name + " for " + f.damage +
      (f.flank ? " (flanked!)" : "") + ".");
  } else {
    addFloater(g, defender.x, defender.y, "MISS", "#cfe3ff", true);
    logLine(g, attacker.name + " misses " + defender.name +
      (f.cover ? " — cover saved them (" + f.hit + "% to hit)." : " (" + f.hit + "% to hit)."));
  }
  if (!noCounter && defender.alive && f.counter > 0 && !g.over) {
    dealDamage(g, attacker, f.counter,
      defender.name + " counterattacks for " + f.counter + ".");
  }
  return f;
}

export function useAbility(g, unit, target) {
  unit.cooldown = unit.cooldownMax;
  if (unit.kind === "medic") {
    const healed = Math.min(14, target.maxHp - target.hp);
    target.hp += healed;
    addFloater(g, target.x, target.y, "+" + healed, "#7fe7dc", true);
    burst(g, target.x, target.y, "#7fe7dc", 20);
    logLine(g, unit.name + " mends " + target.name + " for " + healed + ".");
    g.score += healed * 2;
    return;
  }
  if (unit.kind === "blade" || unit.kind === "brute" || unit.kind === "hound") {
    const foes = g.units.filter((u) => u.alive && u.side !== unit.side && dist(u, unit) === 1);
    logLine(g, unit.name + " unleashes " + unit.ability + "!");
    for (const foe of foes) strike(g, unit, foe, unit.kind === "blade" ? 2 : 4, false, true);
    return;
  }
  if (unit.kind === "bow" || unit.kind === "hexbow") {
    logLine(g, unit.name + " looses a " + unit.ability + "!");
    strike(g, unit, target, 4, true, true);
    return;
  }
  if (unit.kind === "rider") {
    const bonus = unit.movedTiles >= 3 ? 6 : 2;
    logLine(g, unit.name + " charges with +" + bonus + " damage!");
    strike(g, unit, target, bonus, false, true);
    return;
  }
  // Stormcaller / cultist / Emberlord: 3x3 blast centred on the target.
  logLine(g, unit.name + " calls down " + unit.ability + "!");
  g.shake = 0.6;
  const victims = g.units.filter((u) => u.alive && u.side !== unit.side &&
    Math.abs(u.x - target.x) <= 1 && Math.abs(u.y - target.y) <= 1);
  for (const v of victims) {
    dealDamage(g, v, Math.max(1, unit.atk - 2 - v.def), null);
  }
  burst(g, target.x, target.y, unit.hue, 40);
}

export function moveUnit(g, unit, x, y) {
  const cost = reachableTiles(g, unit).get(key(x, y));
  if (cost === undefined) return false;
  unit.movedTiles = cost;
  unit.x = x; unit.y = y;
  const ground = terrainAt(g, x, y);
  logLine(g, unit.name + " moves to " + ground.name.toLowerCase() + ".");
  if (ground.burn) dealDamage(g, unit, ground.burn, unit.name + " is scorched by lava crust!");
  return true;
}

export function checkEnd(g) {
  if (g.over) return;
  const heroes = g.units.some((u) => u.alive && u.side === "hero");
  const foes = g.units.some((u) => u.alive && u.side === "foe");
  if (!foes) { g.over = "victory"; g.score += 300 + Math.max(0, 12 - g.turn) * 25; }
  else if (!heroes) g.over = "defeat";
}

// Advance initiative; a fresh round resets cooldowns and the turn count.
export function endActivation(g) {
  const unit = activeUnit(g);
  if (unit) unit.acted = true;
  g.abilityArmed = false;
  g.forecast = null;
  if (g.over) return;
  const next = g.order.find((id) => {
    const u = g.units.find((v) => v.id === id);
    return u && u.alive && !u.acted;
  });
  if (next !== undefined) {
    g.activeId = next;
  } else {
    g.turn++;
    for (const u of g.units) {
      u.acted = false; u.movedTiles = 0;
      u.cooldown = Math.max(0, u.cooldown - 1);
    }
    g.order = initiativeOrder(g);
    g.activeId = g.order[0];
    logLine(g, "— Round " + g.turn + " —");
  }
  const now = activeUnit(g);
  if (now) { g.cursor = { x: now.x, y: now.y }; g.phase = now.side; }
}
