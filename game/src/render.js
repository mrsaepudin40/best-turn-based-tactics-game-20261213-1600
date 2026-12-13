// Rendering: sky, terrain tiles with real texture, range overlays that
// never hide the board, units with HP bars, turn-order strip, forecast
// panel, battle log and end screens. One canvas, 1280x720.

import { GRID, PANEL, TERRAIN, VIEW } from "./config.js";
import { activeUnit, attackTiles, key, reachableTiles, terrainAt, unitAt } from "./engine.js";
import { drawUnitFigure } from "./unit-art.js";

export const tileCenter = (x, y) => ({
  px: GRID.x + x * GRID.tile + GRID.tile / 2,
  py: GRID.y + y * GRID.tile + GRID.tile / 2,
});

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}
function panel(ctx, x, y, w, h, fill = "rgba(24,16,32,.88)") {
  rr(ctx, x, y, w, h, 12); ctx.fillStyle = fill; ctx.fill();
  ctx.strokeStyle = "rgba(255,209,102,.45)"; ctx.lineWidth = 1.6; ctx.stroke();
}
function text(ctx, str, x, y, size, color = "#f4e8d0", align = "left", bold = false) {
  ctx.font = (bold ? "700 " : "") + size + "px Georgia, serif";
  ctx.textAlign = align; ctx.textBaseline = "middle";
  ctx.fillStyle = color; ctx.fillText(str, x, y);
}

function drawSky(ctx, g) {
  const grad = ctx.createLinearGradient(0, 0, 0, VIEW.h);
  grad.addColorStop(0, g.map.sky[0]); grad.addColorStop(0.55, g.map.sky[1]);
  grad.addColorStop(1, g.map.sky[2]);
  ctx.fillStyle = grad; ctx.fillRect(0, 0, VIEW.w, VIEW.h);
  // Ember motes drifting up — cheap atmosphere, seeded by position.
  ctx.fillStyle = "rgba(255,190,120,.55)";
  for (let i = 0; i < 46; i++) {
    const px = (i * 173 + ((g.time * 14 + i * 37) % 60)) % VIEW.w;
    const py = VIEW.h - ((i * 97 + g.time * (18 + (i % 5) * 6)) % VIEW.h);
    ctx.beginPath(); ctx.arc(px, py, 1.4 + (i % 3), 0, Math.PI * 2); ctx.fill();
  }
  // Distant ruined towers on the horizon.
  ctx.fillStyle = "rgba(20,10,24,.55)";
  for (const [x, w, h] of [[30, 54, 120], [150, 40, 84], [1010, 62, 132], [1160, 44, 96], [640, 38, 70]]) {
    ctx.fillRect(x, 158 - h, w, h);
    ctx.beginPath(); ctx.moveTo(x - 4, 158 - h); ctx.lineTo(x + w / 2, 158 - h - 26);
    ctx.lineTo(x + w + 4, 158 - h); ctx.fill();
  }
}

const TILE_FILL = {
  ".": ["#8a7a5c", "#7d6e52"], f: ["#4d6b3f", "#42603a"], h: ["#9c8a68", "#8d7c5c"],
  r: ["#7c7484", "#6e6678"], "~": ["#c4502e", "#a83e24"], b: ["#a08b6d", "#8f7a5e"],
  s: ["#dfe9f2", "#cddce9"], l: ["#4a3436", "#3d2b2e"],
};

function drawTile(ctx, g, x, y) {
  const ch = g.map.rows[y][x];
  const px = GRID.x + x * GRID.tile, py = GRID.y + y * GRID.tile, t = GRID.tile;
  ctx.fillStyle = TILE_FILL[ch][(x + y) % 2];
  ctx.fillRect(px, py, t, t);
  const cx = px + t / 2, cy = py + t / 2;
  if (ch === "f") {
    for (const [dx, dy, s] of [[-14, 8, 1], [12, 12, 0.8], [0, -6, 1.15]]) {
      ctx.fillStyle = "#5a3d24"; ctx.fillRect(cx + dx - 2, cy + dy, 4, 10);
      ctx.fillStyle = "#2f5230";
      ctx.beginPath(); ctx.moveTo(cx + dx, cy + dy - 26 * s);
      ctx.lineTo(cx + dx + 13 * s, cy + dy + 4); ctx.lineTo(cx + dx - 13 * s, cy + dy + 4);
      ctx.fill();
      ctx.fillStyle = "rgba(255,150,70,.8)";
      ctx.beginPath(); ctx.arc(cx + dx + 5, cy + dy - 8, 2.2, 0, Math.PI * 2); ctx.fill();
    }
  } else if (ch === "~") {
    ctx.strokeStyle = "rgba(255,205,120,.85)"; ctx.lineWidth = 3;
    for (let i = 0; i < 3; i++) {
      ctx.beginPath();
      ctx.moveTo(px + 6, py + 14 + i * 17);
      ctx.quadraticCurveTo(cx, py + 6 + i * 17, px + t - 6, py + 14 + i * 17);
      ctx.stroke();
    }
  } else if (ch === "b") {
    ctx.strokeStyle = "rgba(70,50,30,.55)"; ctx.lineWidth = 2;
    for (let i = 1; i < 4; i++) {
      ctx.beginPath(); ctx.moveTo(px, py + i * t / 4); ctx.lineTo(px + t, py + i * t / 4); ctx.stroke();
    }
    ctx.fillStyle = "#6e5a40"; ctx.fillRect(px, py, t, 6); ctx.fillRect(px, py + t - 6, t, 6);
  } else if (ch === "h") {
    ctx.fillStyle = "rgba(255,240,200,.5)";
    ctx.beginPath(); ctx.moveTo(cx, py + 8); ctx.lineTo(px + t - 8, py + t - 8);
    ctx.lineTo(px + 8, py + t - 8); ctx.fill();
    text(ctx, "▲", cx, py + 20, 15, "#6b5433", "center", true);
  } else if (ch === "r") {
    ctx.fillStyle = "#948ca2";
    ctx.fillRect(px + 8, py + 16, 20, 34); ctx.fillRect(px + 34, py + 26, 18, 24);
    ctx.strokeStyle = "rgba(40,34,52,.6)"; ctx.lineWidth = 1.6;
    ctx.strokeRect(px + 8, py + 16, 20, 34); ctx.strokeRect(px + 34, py + 26, 18, 24);
  } else if (ch === "l") {
    ctx.strokeStyle = "#ff7a3c"; ctx.lineWidth = 2.6;
    ctx.beginPath(); ctx.moveTo(px + 8, cy); ctx.lineTo(cx - 6, cy - 10);
    ctx.lineTo(cx + 8, cy + 6); ctx.lineTo(px + t - 8, cy - 4); ctx.stroke();
  } else if (ch === "s") {
    ctx.fillStyle = "rgba(255,255,255,.75)";
    ctx.beginPath(); ctx.ellipse(cx - 10, cy + 8, 16, 7, 0, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(cx + 13, cy - 6, 12, 6, 0, 0, Math.PI * 2); ctx.fill();
  } else {
    ctx.fillStyle = "rgba(60,45,28,.35)";
    ctx.beginPath(); ctx.arc(px + 14 + (x * 13 + y * 7) % 34, py + 16 + (x * 5 + y * 17) % 30, 3, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = "rgba(90,110,60,.65)"; ctx.lineWidth = 2;
    const gx = px + 12 + (x * 19 + y * 11) % 38, gy = py + 44 - (x * 7 + y * 13) % 18;
    for (const dx of [-4, 0, 4]) {
      ctx.beginPath(); ctx.moveTo(gx + dx, gy); ctx.lineTo(gx + dx * 1.6, gy - 9); ctx.stroke();
    }
  }
  ctx.strokeStyle = "rgba(30,18,28,.4)"; ctx.lineWidth = 1;
  ctx.strokeRect(px + 0.5, py + 0.5, t - 1, t - 1);
}

function drawOverlays(ctx, g) {
  const unit = activeUnit(g);
  if (!unit || g.over || unit.side !== "hero") return;
  const reach = reachableTiles(g, unit);
  for (const k of reach.keys()) {
    const [x, y] = k.split(",").map(Number);
    if (x === unit.x && y === unit.y) continue;
    const px = GRID.x + x * GRID.tile, py = GRID.y + y * GRID.tile;
    ctx.fillStyle = "rgba(80,170,255,.38)";
    ctx.fillRect(px + 2, py + 2, GRID.tile - 4, GRID.tile - 4);
    ctx.strokeStyle = "rgba(160,215,255,.9)"; ctx.lineWidth = 1.6;
    ctx.strokeRect(px + 2.5, py + 2.5, GRID.tile - 5, GRID.tile - 5);
  }
  for (const t of attackTiles(g, unit)) {
    const target = unitAt(g, t.x, t.y);
    const px = GRID.x + t.x * GRID.tile, py = GRID.y + t.y * GRID.tile;
    if (target && target.side === "foe") {
      ctx.fillStyle = "rgba(255,70,60,.42)";
      ctx.fillRect(px + 2, py + 2, GRID.tile - 4, GRID.tile - 4);
      ctx.strokeStyle = "#ff6b5e"; ctx.lineWidth = 3;
      const c = 13;
      for (const [sx, sy, dx, dy] of [[0, 0, 1, 1], [1, 0, -1, 1], [0, 1, 1, -1], [1, 1, -1, -1]]) {
        ctx.beginPath();
        ctx.moveTo(px + sx * GRID.tile + dx * 3, py + sy * GRID.tile + dy * (3 + c));
        ctx.lineTo(px + sx * GRID.tile + dx * 3, py + sy * GRID.tile + dy * 3);
        ctx.lineTo(px + sx * GRID.tile + dx * (3 + c), py + sy * GRID.tile + dy * 3);
        ctx.stroke();
      }
    } else if (!target && g.abilityArmed) {
      ctx.fillStyle = "rgba(255,150,60,.20)";
      ctx.fillRect(px + 2, py + 2, GRID.tile - 4, GRID.tile - 4);
    }
  }
  // Cursor + hover ring.
  for (const [pos, color, w] of [[g.cursor, "#ffd166", 3], [g.hover, "rgba(255,255,255,.8)", 2]]) {
    if (!pos) continue;
    const px = GRID.x + pos.x * GRID.tile, py = GRID.y + pos.y * GRID.tile;
    ctx.strokeStyle = color; ctx.lineWidth = w;
    ctx.strokeRect(px + 1.5, py + 1.5, GRID.tile - 3, GRID.tile - 3);
  }
}

function drawUnits(ctx, g) {
  const sorted = [...g.units].filter((u) => u.alive).sort((a, b) => a.y - b.y);
  for (const unit of sorted) {
    const { px, py } = tileCenter(unit.x, unit.y);
    const active = unit.id === g.activeId && !g.over;
    // Team ring under every unit: blue heroes, red foes, gold = acting.
    ctx.strokeStyle = active ? "#ffd166" : unit.side === "hero" ? "#5eb2ff" : "#ff6b5e";
    ctx.lineWidth = active ? 4 : 2.6;
    ctx.beginPath(); ctx.ellipse(px, py + 20, 24, 9, 0, 0, Math.PI * 2); ctx.stroke();
    if (active) {
      const bob = Math.sin(g.time * 5) * 3;
      ctx.fillStyle = "#ffd166";
      ctx.beginPath(); ctx.moveTo(px, py - 62 + bob);
      ctx.lineTo(px - 8, py - 74 + bob); ctx.lineTo(px + 8, py - 74 + bob); ctx.fill();
    }
    const scale = unit.kind === "lord" ? 1.0 : 0.88;
    drawUnitFigure(ctx, unit, px, py + 6, scale);
    if (unit.flash > 0) {
      ctx.fillStyle = "rgba(255,80,60," + (unit.flash * 0.4) + ")";
      ctx.beginPath(); ctx.arc(px, py - 8, 26, 0, Math.PI * 2); ctx.fill();
    }
    // HP bar + number, always readable.
    const bw = 46, bx = px - bw / 2, by = py + 26;
    ctx.fillStyle = "rgba(10,8,14,.8)"; ctx.fillRect(bx - 1, by - 1, bw + 2, 9);
    ctx.fillStyle = unit.hp / unit.maxHp > 0.35 ? "#69d97a" : "#ff5d5d";
    ctx.fillRect(bx, by, bw * Math.max(0, unit.hp / unit.maxHp), 7);
    text(ctx, unit.hp + "", px, by + 3.5, 10, "#ffffff", "center", true);
    if (unit.acted && !active) {
      ctx.fillStyle = "rgba(16,12,22,.45)";
      ctx.beginPath(); ctx.arc(px, py - 6, 27, 0, Math.PI * 2); ctx.fill();
    }
  }
}

function drawHeader(ctx, g) {
  panel(ctx, 18, 14, 1244, 62);
  text(ctx, "EMBERFALL TACTICS", 38, 36, 27, "#ffd166", "left", true);
  text(ctx, g.map.name + "  ·  " + g.map.objective, 38, 62, 15, "#e8d9c0");
  const heroes = g.units.filter((u) => u.alive && u.side === "hero").length;
  const foes = g.units.filter((u) => u.alive && u.side === "foe").length;
  text(ctx, "ROUND " + g.turn, 760, 36, 22, "#ffffff", "center", true);
  text(ctx, "Heroes " + heroes + "  vs  Foes " + foes, 760, 62, 15, "#bfe0ff", "center");
  text(ctx, "SCORE " + g.score, 1242, 36, 22, "#ffd166", "right", true);
  text(ctx, "Map " + (g.mapIndex + 1) + "/3 · seed " + g.map.seed, 1242, 62, 14, "#cbb8d8", "right");
}

function drawTurnOrder(ctx, g) {
  panel(ctx, 18, 84, 1244, 64, "rgba(24,16,32,.78)");
  text(ctx, "TURN ORDER", 38, 116, 14, "#ffd166", "left", true);
  let x = 150;
  const startAt = Math.max(0, g.order.indexOf(g.activeId));
  const rotated = [...g.order.slice(startAt), ...g.order.slice(0, startAt)];
  for (const id of rotated) {
    const unit = g.units.find((u) => u.id === id);
    if (!unit || !unit.alive) continue;
    const active = id === g.activeId && !g.over;
    const w = active ? 118 : 86;
    rr(ctx, x, 92, w, 48, 9);
    ctx.fillStyle = active ? "rgba(255,209,102,.28)" : unit.acted ? "rgba(90,80,100,.35)" : "rgba(50,38,66,.8)";
    ctx.fill();
    ctx.strokeStyle = unit.side === "hero" ? "#5eb2ff" : "#ff6b5e";
    ctx.lineWidth = active ? 3 : 1.8; ctx.stroke();
    drawUnitFigure(ctx, unit, x + 22, 122, 0.42);
    text(ctx, unit.name.replace("EMBERLORD", "Lord").split(" ").slice(-1)[0], x + 40, 108, active ? 15 : 13, "#ffffff", "left", true);
    text(ctx, unit.hp + " HP", x + 40, 128, 12, "#cfe3ff");
    x += w + 8;
    if (x > 1180) break;
  }
}

function drawSidePanel(ctx, g) {
  const unit = activeUnit(g);
  const hovered = g.hover ? unitAt(g, g.hover.x, g.hover.y) : null;
  const shown = hovered || unit;
  panel(ctx, PANEL.x, GRID.y, PANEL.w, GRID.rows * GRID.tile);
  if (!shown) return;
  const x = PANEL.x + 22;
  // Big portrait on a radial backdrop.
  const grad = ctx.createRadialGradient(x + 62, GRID.y + 78, 6, x + 62, GRID.y + 78, 78);
  grad.addColorStop(0, shown.side === "hero" ? "#35507a" : "#6e2a34");
  grad.addColorStop(1, "rgba(0,0,0,0)");
  ctx.fillStyle = grad;
  ctx.beginPath(); ctx.arc(x + 62, GRID.y + 78, 78, 0, Math.PI * 2); ctx.fill();
  drawUnitFigure(ctx, shown, x + 62, GRID.y + 104, 1.12);

  text(ctx, shown.name, x + 140, GRID.y + 38, 27, "#ffffff", "left", true);
  text(ctx, shown.title + (shown.side === "hero" ? " · Hero" : " · Enemy"),
    x + 140, GRID.y + 66, 16, shown.hue);
  const hpw = 270;
  ctx.fillStyle = "rgba(0,0,0,.55)"; ctx.fillRect(x + 140, GRID.y + 84, hpw, 16);
  ctx.fillStyle = shown.hp / shown.maxHp > 0.35 ? "#69d97a" : "#ff5d5d";
  ctx.fillRect(x + 140, GRID.y + 84, hpw * Math.max(0, shown.hp / shown.maxHp), 16);
  text(ctx, shown.hp + " / " + shown.maxHp + " HP", x + 140 + hpw / 2, GRID.y + 92, 13, "#fff", "center", true);

  const stats = [
    ["ATK", shown.atk], ["DEF", shown.def], ["MOVE", shown.move],
    ["RANGE", shown.range[0] + "-" + shown.range[1]], ["SPEED", shown.speed],
  ];
  stats.forEach(([label, value], i) => {
    const sx = x + i * 86;
    rr(ctx, sx, GRID.y + 152, 78, 52, 9);
    ctx.fillStyle = "rgba(60,44,80,.75)"; ctx.fill();
    ctx.strokeStyle = "rgba(255,209,102,.35)"; ctx.stroke();
    text(ctx, label, sx + 39, GRID.y + 168, 12, "#cbb8d8", "center", true);
    text(ctx, value + "", sx + 39, GRID.y + 190, 21, "#ffffff", "center", true);
  });

  // Ability card + terrain card.
  rr(ctx, x, GRID.y + 218, 418, 58, 10);
  ctx.fillStyle = g.abilityArmed ? "rgba(255,150,60,.35)" : "rgba(60,44,80,.75)"; ctx.fill();
  ctx.strokeStyle = g.abilityArmed ? "#ffb37f" : "rgba(255,209,102,.4)"; ctx.lineWidth = 2; ctx.stroke();
  text(ctx, "★ " + shown.ability, x + 16, GRID.y + 238, 18, "#ffd166", "left", true);
  text(ctx, shown.abilityText + (shown.cooldown ? "  ·  ready in " + shown.cooldown : "  ·  READY [Q]"),
    x + 16, GRID.y + 260, 14, "#e8d9c0");
  const ground = terrainAt(g, shown.x, shown.y);
  text(ctx, "Standing on: " + ground.name +
    (ground.dodge ? "  (+" + ground.dodge + "% dodge)" : "") +
    (ground.reach ? "  (+1 range)" : ""), x, GRID.y + 294, 15, "#bfe0ff");

  // Damage forecast — the decision panel.
  let fy = GRID.y + 318;
  if (g.forecast) {
    const f = g.forecast;
    rr(ctx, x, fy, 418, 74, 10);
    ctx.fillStyle = "rgba(120,34,40,.55)"; ctx.fill();
    ctx.strokeStyle = "#ff6b5e"; ctx.lineWidth = 2; ctx.stroke();
    text(ctx, "⚔ " + f.attacker.name + " → " + f.defender.name, x + 16, fy + 20, 17, "#fff", "left", true);
    text(ctx, f.damage + " dmg · " + f.hit + "% hit" + (f.flank ? " · FLANK +10%" : "") +
      (f.cover ? " · cover -" + f.cover + "%" : ""), x + 16, fy + 44, 16, "#ffd9d0");
    text(ctx, f.counter ? "Counter: " + f.counter + " dmg" : "No counterattack",
      x + 16, fy + 64, 14, "#ffb3a7");
    fy += 88;
  } else {
    text(ctx, unit && unit.side === "hero"
      ? "Blue = move · Red brackets = strike · Hover a foe for forecast"
      : "Enemy turn — watch the turn order…", x, fy + 16, 15, "#e8d9c0");
    fy += 40;
  }

  text(ctx, "BATTLE LOG", x, fy + 8, 13, "#ffd166", "left", true);
  g.log.slice(0, g.forecast ? 2 : 4).forEach((line, i) => {
    text(ctx, "· " + line, x, fy + 30 + i * 21, 14, i === 0 ? "#ffffff" : "#cbb8d8");
  });
  const ly = GRID.y + GRID.rows * GRID.tile - 26;
  text(ctx, "🌲 cover +20% dodge   ▲ high ground +1 range   🧱 ruins +25%   🌋 lava burns", x, ly, 13.5, "#9fb8d8");
}

function drawFooter(ctx, g) {
  panel(ctx, 18, 664, 1244, 44, "rgba(24,16,32,.85)");
  const unit = activeUnit(g);
  const hint = g.over ? "Press Enter for the next battle · R to replay this map"
    : unit && unit.side === "hero"
      ? "Click blue tile to move · Click red-bracketed foe to attack · Q ability · Space wait · Arrows/WASD cursor · Enter confirm · Tab next hero"
      : "Enemy is acting…";
  text(ctx, hint, 640, 686, 15.5, "#e8d9c0", "center");
  if (g.banner) {
    rr(ctx, 150, 238, 500, 64, 14);
    ctx.fillStyle = "rgba(20,12,28,.92)"; ctx.fill();
    ctx.strokeStyle = "#ffd166"; ctx.lineWidth = 2.4; ctx.stroke();
    text(ctx, g.banner, 400, 270, 26, "#ffd166", "center", true);
  }
}

function drawEndScreen(ctx, g) {
  ctx.fillStyle = "rgba(12,8,18,.62)"; ctx.fillRect(0, 0, VIEW.w, VIEW.h);
  panel(ctx, 330, 150, 620, 420, "rgba(26,17,36,.96)");
  const won = g.over === "victory";
  text(ctx, won ? "★ VICTORY ★" : "DEFEAT", 640, 225, 58, won ? "#ffd166" : "#ff6b5e", "center", true);
  text(ctx, won ? g.map.name + " is yours." : "The warband holds " + g.map.name + ".",
    640, 272, 20, "#e8d9c0", "center");
  const heroesAlive = g.units.filter((u) => u.alive && u.side === "hero").length;
  const stars = won ? (heroesAlive >= 5 ? 3 : heroesAlive >= 3 ? 2 : 1) : 0;
  text(ctx, "★★★".slice(0, stars) + "☆☆☆".slice(0, 3 - stars), 640, 322, 44, "#ffd166", "center");
  const rows = [
    ["Rounds fought", g.turn], ["Foes defeated", g.kills],
    ["Heroes standing", heroesAlive + " / 5"], ["Score", g.score],
  ];
  rows.forEach(([label, value], i) => {
    text(ctx, label, 460, 380 + i * 36, 18, "#cbb8d8");
    text(ctx, value + "", 820, 380 + i * 36, 18, "#ffffff", "right", true);
  });
  rr(ctx, 480, 512, 320, 44, 11);
  ctx.fillStyle = "#b3542e"; ctx.fill();
  ctx.strokeStyle = "#ffd166"; ctx.lineWidth = 2; ctx.stroke();
  text(ctx, won ? "March to the next map  [Enter]" : "Try again  [Enter]", 640, 534, 18, "#fff", "center", true);
}

export function drawGame(ctx, g) {
  ctx.save();
  if (g.shake > 0) {
    ctx.translate((Math.random() - 0.5) * g.shake * 14, (Math.random() - 0.5) * g.shake * 10);
  }
  drawSky(ctx, g);
  // Board frame.
  rr(ctx, GRID.x - 8, GRID.y - 8, GRID.cols * GRID.tile + 16, GRID.rows * GRID.tile + 16, 12);
  ctx.fillStyle = "rgba(20,13,26,.9)"; ctx.fill();
  ctx.strokeStyle = "rgba(255,209,102,.55)"; ctx.lineWidth = 2; ctx.stroke();
  for (let y = 0; y < GRID.rows; y++) for (let x = 0; x < GRID.cols; x++) drawTile(ctx, g, x, y);
  drawOverlays(ctx, g);
  drawUnits(ctx, g);
  // Particles + floating damage numbers.
  for (const p of g.particles) {
    const age = g.time - p.born;
    if (age > p.life) continue;
    const { px, py } = tileCenter(p.x, p.y);
    ctx.globalAlpha = 1 - age / p.life;
    ctx.fillStyle = p.color;
    ctx.beginPath();
    ctx.arc(px + p.vx * age, py - 14 + p.vy * age + 130 * age * age, p.r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
  for (const f of g.floaters) {
    const age = g.time - f.born;
    if (age > 1.5) continue;
    const { px, py } = tileCenter(f.x, f.y);
    ctx.globalAlpha = Math.max(0, 1 - age / 1.5);
    ctx.font = "800 " + (f.big ? 30 : 22) + "px Georgia, serif";
    ctx.textAlign = "center";
    ctx.lineWidth = 5; ctx.strokeStyle = "rgba(10,6,14,.9)";
    ctx.strokeText(f.text, px, py - 52 - age * 34);
    ctx.fillStyle = f.color;
    ctx.fillText(f.text, px, py - 52 - age * 34);
  }
  ctx.globalAlpha = 1;
  drawHeader(ctx, g);
  drawTurnOrder(ctx, g);
  drawSidePanel(ctx, g);
  drawFooter(ctx, g);
  if (g.over) drawEndScreen(ctx, g);
  ctx.restore();
}

export { TERRAIN, key };
