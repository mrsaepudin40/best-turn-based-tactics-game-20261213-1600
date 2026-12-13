// Emberfall Tactics — game loop, mouse + keyboard input, enemy pacing.
// Click a blue tile to move, a red-bracketed foe to strike, Q for the
// class ability, Space to wait. Arrows/WASD + Enter play it all by keys.

import { GRID } from "./config.js";
import {
  activeUnit, canHit, endActivation, forecastAttack, key, moveUnit,
  newBattle, reachableTiles, strike, unitAt, useAbility,
} from "./engine.js";
import { enemyActivation } from "./ai.js";
import { drawGame } from "./render.js";
import { stageShot } from "./shots.js";
import { sfx } from "./audio.js";

const canvas = document.getElementById("board");
const ctx = canvas.getContext("2d");
const params = new URLSearchParams(location.search);
const shot = Number(params.get("shot") || 0);

let g = newBattle(shot === 3 ? 1 : 0);
if (shot >= 1 && shot <= 4) g = stageShot(g, shot);
let enemyTimer = 0;
let movedThisActivation = false;
let lastActiveId = g.activeId;

function tileFromEvent(event) {
  const rect = canvas.getBoundingClientRect();
  const px = (event.clientX - rect.left) * (1280 / rect.width);
  const py = (event.clientY - rect.top) * (720 / rect.height);
  const x = Math.floor((px - GRID.x) / GRID.tile);
  const y = Math.floor((py - GRID.y) / GRID.tile);
  return x >= 0 && y >= 0 && x < GRID.cols && y < GRID.rows ? { x, y } : null;
}

function refreshForecast(tile) {
  const unit = activeUnit(g);
  g.forecast = null;
  if (!unit || unit.side !== "hero" || !tile) return;
  const target = unitAt(g, tile.x, tile.y);
  if (target && target.side === "foe" && canHit(g, unit, target)) {
    g.forecast = { attacker: unit, defender: target, ...forecastAttack(g, unit, target) };
  }
}

function finishActivation() {
  movedThisActivation = false;
  const wasOver = g.over;
  endActivation(g);
  if (g.over && !wasOver) (g.over === "victory" ? sfx.victory : sfx.defeat)();
  enemyTimer = 0.85;
}

function heroAct(tile) {
  const unit = activeUnit(g);
  if (!unit || unit.side !== "hero" || g.over || !tile) return;
  const target = unitAt(g, tile.x, tile.y);

  if (g.abilityArmed) {
    if (unit.kind === "medic" && target && target.side === "hero" && target.hp < target.maxHp) {
      useAbility(g, unit, target); sfx.heal(); finishActivation(); return;
    }
    if (target && target.side === "foe" && canHit(g, unit, target)) {
      useAbility(g, unit, target);
      (unit.kind === "bow" ? sfx.bow : sfx.spell)();
      finishActivation(); return;
    }
    if ((unit.kind === "blade") && !target) {
      useAbility(g, unit, unit); sfx.sword(); finishActivation(); return;
    }
    g.abilityArmed = false;
    return;
  }

  if (target && target.side === "foe" && canHit(g, unit, target)) {
    strike(g, unit, target);
    (unit.range[1] > 1 ? sfx.bow : sfx.sword)();
    finishActivation();
    return;
  }
  if (!movedThisActivation && reachableTiles(g, unit).has(key(tile.x, tile.y)) &&
      !(tile.x === unit.x && tile.y === unit.y)) {
    if (moveUnit(g, unit, tile.x, tile.y)) {
      movedThisActivation = true;
      sfx.move();
      g.cursor = { x: tile.x, y: tile.y };
      // After moving, the same hero may still strike or use an ability.
      const anyTarget = g.units.some((u) => u.alive && u.side === "foe" && canHit(g, unit, u));
      if (!anyTarget && unit.cooldown > 0) finishActivation();
    }
  }
}

canvas.addEventListener("mousemove", (event) => {
  g.hover = tileFromEvent(event);
  if (g.hover) { g.cursor = g.hover; refreshForecast(g.hover); }
});
canvas.addEventListener("click", (event) => {
  if (g.over) { nextBattle(); return; }
  heroAct(tileFromEvent(event));
});

function nextBattle() {
  const carry = { score: g.score, kills: g.kills };
  const next = g.over === "victory" ? (g.mapIndex + 1) % 3 : g.mapIndex;
  g = newBattle(next, g.over === "victory" ? carry : null);
  movedThisActivation = false;
  enemyTimer = 0.85;
}

window.addEventListener("keydown", (event) => {
  const k = event.key.toLowerCase();
  if (g.over && (k === "enter" || k === " ")) { nextBattle(); return; }
  if (k === "r" && g.over) { nextBattle(); return; }
  const moves = { arrowup: [0, -1], w: [0, -1], arrowdown: [0, 1], s: [0, 1],
    arrowleft: [-1, 0], a: [-1, 0], arrowright: [1, 0], d: [1, 0] };
  if (moves[k]) {
    event.preventDefault();
    g.cursor = {
      x: Math.max(0, Math.min(GRID.cols - 1, g.cursor.x + moves[k][0])),
      y: Math.max(0, Math.min(GRID.rows - 1, g.cursor.y + moves[k][1])),
    };
    g.hover = g.cursor;
    refreshForecast(g.cursor);
  } else if (k === "enter") {
    heroAct(g.cursor);
  } else if (k === "q") {
    const unit = activeUnit(g);
    if (unit && unit.side === "hero" && unit.cooldown === 0) g.abilityArmed = !g.abilityArmed;
  } else if (k === " ") {
    event.preventDefault();
    const unit = activeUnit(g);
    if (unit && unit.side === "hero") finishActivation();
  } else if (k === "tab") {
    event.preventDefault();
    const heroes = g.units.filter((u) => u.alive && u.side === "hero" && !u.acted);
    const next = heroes.find((u) => u.id !== g.activeId);
    if (next) {
      // Waiting passes this hero's slot; initiative still rules the round.
      const unit = activeUnit(g);
      if (unit && unit.side === "hero") finishActivation();
    }
  } else if (k === "escape") {
    g.abilityArmed = false;
  }
});

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  if (!shot) g.time += dt;
  g.shake = Math.max(0, g.shake - dt * 1.6);
  for (const u of g.units) u.flash = Math.max(0, u.flash - dt * 2.4);
  g.floaters = g.floaters.filter((f) => g.time - f.born < 1.6);
  g.particles = g.particles.filter((p) => g.time - p.born < p.life);

  if (g.activeId !== lastActiveId) { lastActiveId = g.activeId; movedThisActivation = false; }

  const unit = activeUnit(g);
  if (!shot && !g.over && unit && unit.side === "foe") {
    enemyTimer -= dt;
    if (enemyTimer <= 0) {
      g.banner = enemyActivation(g, unit);
      sfx.hurt();
      setTimeout(() => { g.banner = null; }, 1100);
      finishActivation();
    }
  }
  drawGame(ctx, g);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
