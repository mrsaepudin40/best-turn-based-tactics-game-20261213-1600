// Enemy AI: pick the best reachable tile + target by expected damage,
// prefer finishing wounded heroes, value cover, use abilities off cooldown.

import {
  attackTiles, canHit, dist, forecastAttack, key, moveUnit,
  reachableTiles, strike, terrainAt, unitAt, useAbility,
} from "./engine.js";

function bestPlan(g, unit) {
  const heroes = g.units.filter((u) => u.alive && u.side === "hero");
  let best = null;
  for (const [k, cost] of reachableTiles(g, unit)) {
    const [x, y] = k.split(",").map(Number);
    const ghost = { ...unit, x, y };
    const cover = terrainAt(g, x, y).dodge;
    for (const hero of heroes) {
      if (!canHit(g, ghost, hero)) continue;
      const f = forecastAttack(g, ghost, hero);
      let value = f.damage * (f.hit / 100) + cover * 0.04 - cost * 0.15;
      if (f.damage >= hero.hp) value += 30;               // finish them
      if (hero.kind === "medic") value += 4;              // kill the healer
      value -= f.counter * 0.45;                          // fear the reply
      if (!best || value > best.value) best = { x, y, target: hero, value };
    }
  }
  return best;
}

function advanceToward(g, unit) {
  const heroes = g.units.filter((u) => u.alive && u.side === "hero");
  let best = null;
  for (const [k] of reachableTiles(g, unit)) {
    const [x, y] = k.split(",").map(Number);
    const nearest = Math.min(...heroes.map((h) => Math.abs(h.x - x) + Math.abs(h.y - y)));
    const value = -nearest * 10 + terrainAt(g, x, y).dodge * 0.05;
    if (!best || value > best.value) best = { x, y, value };
  }
  if (best && (best.x !== unit.x || best.y !== unit.y)) moveUnit(g, unit, best.x, best.y);
}

// One full enemy activation. Returns a short narration for the banner.
export function enemyActivation(g, unit) {
  const plan = bestPlan(g, unit);
  if (!plan) { advanceToward(g, unit); return unit.name + " advances…"; }
  if (plan.x !== unit.x || plan.y !== unit.y) moveUnit(g, unit, plan.x, plan.y);
  if (g.over || !unit.alive) return unit.name + " falls!";
  const target = unitAt(g, plan.target.x, plan.target.y) || plan.target;
  if (unit.cooldown === 0 && (unit.kind === "cultist" || unit.kind === "lord" ||
      unit.kind === "brute" || unit.kind === "hexbow")) {
    useAbility(g, unit, target);
    return unit.name + ": " + unit.ability + "!";
  }
  strike(g, unit, target);
  return unit.name + " attacks " + target.name + "!";
}

export { attackTiles, dist, key };
