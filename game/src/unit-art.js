// Unit portraits drawn as bold vector silhouettes: sword, bow, staff,
// cross, lance-and-horse for heroes; axe, hex-bow, hood, hound and the
// horned Emberlord for foes. Readable at tile size and at panel size.

function shadow(ctx, x, y, w) {
  ctx.fillStyle = "rgba(0,0,0,.35)";
  ctx.beginPath(); ctx.ellipse(x, y, w, w * 0.32, 0, 0, Math.PI * 2); ctx.fill();
}
function robe(ctx, x, y, s, color, trim) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(x, y - 34 * s);
  ctx.quadraticCurveTo(x + 15 * s, y - 18 * s, x + 13 * s, y + 16 * s);
  ctx.lineTo(x - 13 * s, y + 16 * s);
  ctx.quadraticCurveTo(x - 15 * s, y - 18 * s, x, y - 34 * s);
  ctx.fill();
  ctx.strokeStyle = trim; ctx.lineWidth = 2.4 * s; ctx.stroke();
}
function head(ctx, x, y, s, skin = "#f2c79b") {
  ctx.fillStyle = skin;
  ctx.beginPath(); ctx.arc(x, y, 8.5 * s, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = "rgba(0,0,0,.35)"; ctx.lineWidth = 1.4 * s; ctx.stroke();
}
function bladeShape(ctx, x, y, s, angle, color = "#e8eef7") {
  ctx.save(); ctx.translate(x, y); ctx.rotate(angle);
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(0, -30 * s); ctx.lineTo(4.5 * s, -6 * s); ctx.lineTo(-4.5 * s, -6 * s);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = "#8a5a2b"; ctx.fillRect(-2 * s, -6 * s, 4 * s, 10 * s);
  ctx.fillStyle = "#ffd166"; ctx.fillRect(-8 * s, -8 * s, 16 * s, 3.4 * s);
  ctx.restore();
}

export function drawUnitFigure(ctx, unit, cx, cy, s = 1) {
  const foe = unit.side === "foe";
  const main = foe ? "#5a2430" : "#274b73";
  const trim = unit.hue;
  shadow(ctx, cx, cy + 18 * s, 17 * s);
  ctx.lineJoin = "round"; ctx.lineCap = "round";

  if (unit.kind === "hound") {
    ctx.fillStyle = "#3d4457";
    ctx.beginPath(); ctx.ellipse(cx, cy + 2 * s, 20 * s, 11 * s, 0, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = trim; ctx.lineWidth = 2 * s; ctx.stroke();
    ctx.beginPath(); ctx.arc(cx - 19 * s, cy - 6 * s, 9 * s, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#ff5252";
    ctx.beginPath(); ctx.arc(cx - 22 * s, cy - 8 * s, 2.2 * s, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#e8eef7";
    for (let i = 0; i < 3; i++) {
      ctx.beginPath();
      ctx.moveTo(cx - (26 - i * 5) * s, cy + 1 * s);
      ctx.lineTo(cx - (23.5 - i * 5) * s, cy + 7 * s);
      ctx.lineTo(cx - (21 - i * 5) * s, cy + 1 * s);
      ctx.fill();
    }
    ctx.strokeStyle = "#3d4457"; ctx.lineWidth = 5 * s;
    for (const dx of [-12, 12]) {
      ctx.beginPath(); ctx.moveTo(cx + dx * s, cy + 9 * s); ctx.lineTo(cx + dx * s, cy + 19 * s); ctx.stroke();
    }
    ctx.beginPath(); ctx.moveTo(cx + 19 * s, cy - 2 * s);
    ctx.quadraticCurveTo(cx + 30 * s, cy - 14 * s, cx + 26 * s, cy - 22 * s); ctx.stroke();
    return;
  }

  if (unit.kind === "rider") {
    ctx.fillStyle = "#7a4a2b";
    ctx.beginPath(); ctx.ellipse(cx, cy + 8 * s, 21 * s, 10 * s, 0, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = trim; ctx.lineWidth = 2 * s; ctx.stroke();
    ctx.beginPath(); ctx.ellipse(cx - 20 * s, cy - 2 * s, 9 * s, 6 * s, -0.6, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = "#7a4a2b"; ctx.lineWidth = 5 * s;
    for (const dx of [-14, -6, 10, 17]) {
      ctx.beginPath(); ctx.moveTo(cx + dx * s, cy + 14 * s); ctx.lineTo(cx + dx * s, cy + 24 * s); ctx.stroke();
    }
    robe(ctx, cx + 2 * s, cy - 12 * s, 0.82 * s, main, trim);
    head(ctx, cx + 2 * s, cy - 34 * s, 0.9 * s);
    ctx.strokeStyle = "#e8eef7"; ctx.lineWidth = 3.4 * s;
    ctx.beginPath(); ctx.moveTo(cx + 8 * s, cy - 22 * s); ctx.lineTo(cx + 34 * s, cy - 34 * s); ctx.stroke();
    ctx.fillStyle = trim;
    ctx.beginPath(); ctx.moveTo(cx + 34 * s, cy - 34 * s); ctx.lineTo(cx + 26 * s, cy - 33 * s);
    ctx.lineTo(cx + 31 * s, cy - 27 * s); ctx.fill();
    return;
  }

  robe(ctx, cx, cy, s, main, trim);
  head(ctx, cx, cy - 40 * s, s, foe ? "#d8a184" : "#f2c79b");

  if (unit.kind === "blade") {
    ctx.fillStyle = "#c8d4e4";
    ctx.beginPath(); ctx.arc(cx, cy - 42 * s, 10 * s, Math.PI, 0); ctx.fill();
    ctx.fillStyle = trim; ctx.fillRect(cx - 2 * s, cy - 58 * s, 4 * s, 9 * s);
    bladeShape(ctx, cx + 17 * s, cy - 14 * s, s, 0.5);
    ctx.fillStyle = "#3f6ea5";
    ctx.beginPath();
    ctx.moveTo(cx - 20 * s, cy - 24 * s); ctx.lineTo(cx - 8 * s, cy - 24 * s);
    ctx.lineTo(cx - 9 * s, cy + 2 * s); ctx.lineTo(cx - 14 * s, cy + 12 * s);
    ctx.lineTo(cx - 19 * s, cy + 2 * s); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = trim; ctx.lineWidth = 2 * s; ctx.stroke();
  } else if (unit.kind === "bow" || unit.kind === "hexbow") {
    ctx.fillStyle = unit.kind === "bow" ? "#2e6b46" : "#6b2e5a";
    ctx.beginPath(); ctx.arc(cx, cy - 42 * s, 10.5 * s, Math.PI * 0.95, Math.PI * 2.05); ctx.fill();
    ctx.strokeStyle = "#8a5a2b"; ctx.lineWidth = 3.6 * s;
    ctx.beginPath(); ctx.arc(cx + 15 * s, cy - 16 * s, 20 * s, -1.25, 1.25); ctx.stroke();
    ctx.strokeStyle = "rgba(255,255,255,.85)"; ctx.lineWidth = 1.4 * s;
    ctx.beginPath();
    ctx.moveTo(cx + 15 * s + 20 * s * Math.cos(-1.25), cy - 16 * s + 20 * s * Math.sin(-1.25));
    ctx.lineTo(cx + 15 * s + 20 * s * Math.cos(1.25), cy - 16 * s + 20 * s * Math.sin(1.25));
    ctx.stroke();
    ctx.strokeStyle = "#e8eef7"; ctx.lineWidth = 2.4 * s;
    ctx.beginPath(); ctx.moveTo(cx + 2 * s, cy - 16 * s); ctx.lineTo(cx + 34 * s, cy - 16 * s); ctx.stroke();
  } else if (unit.kind === "storm" || unit.kind === "cultist") {
    ctx.fillStyle = unit.kind === "storm" ? "#4b3a8f" : "#8f3a1e";
    ctx.beginPath();
    ctx.moveTo(cx, cy - 66 * s); ctx.lineTo(cx + 13 * s, cy - 38 * s); ctx.lineTo(cx - 13 * s, cy - 38 * s);
    ctx.closePath(); ctx.fill();
    ctx.strokeStyle = "#6b4a2b"; ctx.lineWidth = 3.6 * s;
    ctx.beginPath(); ctx.moveTo(cx + 16 * s, cy + 14 * s); ctx.lineTo(cx + 16 * s, cy - 40 * s); ctx.stroke();
    const glow = ctx.createRadialGradient(cx + 16 * s, cy - 46 * s, 1, cx + 16 * s, cy - 46 * s, 13 * s);
    glow.addColorStop(0, "#ffffff"); glow.addColorStop(0.35, trim); glow.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = glow;
    ctx.beginPath(); ctx.arc(cx + 16 * s, cy - 46 * s, 13 * s, 0, Math.PI * 2); ctx.fill();
  } else if (unit.kind === "medic") {
    ctx.fillStyle = "#eef6f4";
    ctx.beginPath(); ctx.arc(cx, cy - 43 * s, 10 * s, Math.PI, 0); ctx.fill();
    ctx.fillStyle = "#e5484d";
    ctx.fillRect(cx - 2.6 * s, cy - 24 * s, 5.2 * s, 16 * s);
    ctx.fillRect(cx - 8 * s, cy - 18.6 * s, 16 * s, 5.2 * s);
    ctx.strokeStyle = "#6b4a2b"; ctx.lineWidth = 3.2 * s;
    ctx.beginPath(); ctx.moveTo(cx + 16 * s, cy + 14 * s); ctx.lineTo(cx + 16 * s, cy - 34 * s); ctx.stroke();
    ctx.fillStyle = "#7fe7dc";
    ctx.beginPath(); ctx.arc(cx + 16 * s, cy - 39 * s, 5.5 * s, 0, Math.PI * 2); ctx.fill();
  } else if (unit.kind === "brute") {
    ctx.fillStyle = "#2e2a33";
    ctx.beginPath(); ctx.arc(cx, cy - 42 * s, 11 * s, Math.PI, 0); ctx.fill();
    ctx.strokeStyle = trim; ctx.lineWidth = 3 * s;
    for (const dir of [-1, 1]) {
      ctx.beginPath(); ctx.moveTo(cx + dir * 9 * s, cy - 46 * s);
      ctx.quadraticCurveTo(cx + dir * 20 * s, cy - 52 * s, cx + dir * 18 * s, cy - 62 * s); ctx.stroke();
    }
    ctx.strokeStyle = "#6b4a2b"; ctx.lineWidth = 4.4 * s;
    ctx.beginPath(); ctx.moveTo(cx + 14 * s, cy + 10 * s); ctx.lineTo(cx + 24 * s, cy - 30 * s); ctx.stroke();
    ctx.fillStyle = "#c8d4e4";
    ctx.beginPath();
    ctx.moveTo(cx + 24 * s, cy - 44 * s); ctx.quadraticCurveTo(cx + 42 * s, cy - 30 * s, cx + 30 * s, cy - 12 * s);
    ctx.quadraticCurveTo(cx + 24 * s, cy - 26 * s, cx + 24 * s, cy - 44 * s); ctx.fill();
  } else if (unit.kind === "lord") {
    ctx.fillStyle = "#1c1216";
    ctx.beginPath(); ctx.arc(cx, cy - 43 * s, 12 * s, Math.PI, 0); ctx.fill();
    ctx.strokeStyle = "#ffb37f"; ctx.lineWidth = 4 * s;
    for (const dir of [-1, 1]) {
      ctx.beginPath(); ctx.moveTo(cx + dir * 10 * s, cy - 48 * s);
      ctx.quadraticCurveTo(cx + dir * 26 * s, cy - 56 * s, cx + dir * 24 * s, cy - 72 * s); ctx.stroke();
    }
    ctx.fillStyle = "#ff5252";
    for (const dir of [-1, 1]) {
      ctx.beginPath(); ctx.arc(cx + dir * 4 * s, cy - 40 * s, 2 * s, 0, Math.PI * 2); ctx.fill();
    }
    bladeShape(ctx, cx + 19 * s, cy - 12 * s, 1.25 * s, 0.45, "#ffb37f");
    ctx.fillStyle = "rgba(255,82,82,.9)";
    ctx.beginPath(); ctx.arc(cx, cy - 18 * s, 5 * s, 0, Math.PI * 2); ctx.fill();
  }
}
