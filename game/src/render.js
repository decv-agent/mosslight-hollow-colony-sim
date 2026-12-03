// Rendering: top-down tiles, readable buildings, named colonists at work, weather and day/night light.
import { BUILDINGS, COLS, MAP_H, MAP_W, RESOURCE_COLORS, ROWS, TILE } from './config.js';
import { workProgress } from './colonists.js';
import { buildingAt, hourOfDay, isWinter, season } from './world.js';
export function createRenderer(canvas) {
  const ctx = canvas.getContext('2d');
  function draw(state, ui) { drawMap(ctx, state, ui); }
  return { draw, ctx };
}
export function drawMap(ctx, state, ui) {
  ctx.clearRect(0, 0, MAP_W, MAP_H);
  drawTiles(ctx, state);
  drawPlacementGhost(ctx, state, ui);
  const sorted = [...state.buildings].sort((a, b) => a.y - b.y);
  for (const b of sorted) drawBuilding(ctx, state, b, ui);
  drawNodes(ctx, state);
  const colonists = [...state.colonists].filter((c) => c.alive).sort((a, b) => a.py - b.py);
  for (const c of colonists) drawColonist(ctx, state, c, ui);
  drawEffects(ctx, state);
  drawWeather(ctx, state);
  drawDayTint(ctx, state);
  drawSelection(ctx, state, ui);
}
export function drawTiles(ctx, state) {
  const winter = isWinter(state);
  for (const t of state.tiles) {
    const x = t.x * TILE, y = t.y * TILE;
    let fill = winter ? ['#dfeaf2', '#d3e2ee', '#e8f1f7', '#ccdbe8'][t.variant] : ['#6fae56', '#67a34f', '#77b85e', '#5f9a49'][t.variant];
    if (t.kind === 'soil') fill = winter ? '#b9c4c9' : '#8a6238';
    if (t.kind === 'water') fill = '#4a90b8';
    ctx.fillStyle = fill; ctx.fillRect(x, y, TILE, TILE);
    if (!winter && t.kind === 'grass' && !t.buildingId && !t.path) drawGrassDetail(ctx, t, x, y);
    if (t.path && !t.buildingId) drawPathTile(ctx, state, t, x, y, winter);
    if (t.kind === 'soil' && !t.buildingId) { ctx.strokeStyle = 'rgba(60,40,20,0.35)'; ctx.beginPath(); ctx.moveTo(x + 4, y + 10); ctx.lineTo(x + 26, y + 10); ctx.moveTo(x + 4, y + 20); ctx.lineTo(x + 26, y + 20); ctx.stroke(); }
    if (t.kind === 'water') { ctx.fillStyle = 'rgba(255,255,255,0.35)'; ctx.fillRect(x + 5 + (t.variant * 3), y + 12, 12, 3); }
    ctx.strokeStyle = 'rgba(20,40,25,0.12)'; ctx.strokeRect(x + 0.5, y + 0.5, TILE - 1, TILE - 1);
  }
}
export function drawGrassDetail(ctx, t, x, y) {
  // Deterministic tufts and wildflowers so open ground reads as meadow, not empty checkerboard.
  const seed = (t.x * 31 + t.y * 57 + t.variant * 13) % 11;
  ctx.strokeStyle = 'rgba(40,90,40,0.5)'; ctx.lineWidth = 1.4;
  if (seed < 6) { const gx = x + 6 + (seed * 3) % 16, gy = y + 20; ctx.beginPath(); ctx.moveTo(gx, gy); ctx.lineTo(gx - 2, gy - 6); ctx.moveTo(gx + 3, gy); ctx.lineTo(gx + 4, gy - 7); ctx.stroke(); }
  if (seed === 7 || seed === 9) { ctx.fillStyle = seed === 7 ? '#f2d06b' : '#e8a8c8'; const fx = x + 8 + (seed * 2) % 14, fy = y + 10 + seed % 8; ctx.beginPath(); ctx.arc(fx, fy, 2.2, 0, Math.PI * 2); ctx.arc(fx + 6, fy + 4, 1.8, 0, Math.PI * 2); ctx.fill(); }
  ctx.lineWidth = 1;
}
export function drawPathTile(ctx, state, t, x, y, winter) {
  ctx.fillStyle = winter ? '#cbb99e' : '#c8ab7c';
  ctx.fillRect(x + 2, y + 2, TILE - 4, TILE - 4);
  ctx.fillStyle = winter ? '#bda888' : '#b99c6e';
  ctx.fillRect(x + 2, y + 13, TILE - 4, 3);
  ctx.fillStyle = 'rgba(120,95,60,0.6)';
  ctx.fillRect(x + 5, y + 6, 4, 3); ctx.fillRect(x + 19, y + 20, 5, 3);
}
export function drawNodes(ctx, state) {
  for (const t of state.tiles) {
    if (t.buildingId) continue;
    const x = t.x * TILE + 15, y = t.y * TILE + 15;
    if (t.kind === 'tree' && t.amount > 0) drawTree(ctx, x, y, t.variant);
    else if (t.kind === 'stone' && t.amount > 0) drawStone(ctx, x, y);
    else if (t.kind === 'berry' && t.amount > 0) drawBerryBush(ctx, x, y, t.amount);
    else if (t.kind === 'herb' && t.amount > 0) drawHerb(ctx, x, y);
  }
}
export function drawTree(ctx, x, y, variant) {
  ctx.fillStyle = 'rgba(0,0,0,0.18)'; ctx.beginPath(); ctx.ellipse(x + 3, y + 9, 11, 5, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#6e4525'; ctx.fillRect(x - 2, y + 2, 4, 9);
  ctx.fillStyle = ['#2f7d3a', '#358a42', '#2a7034', '#3d9950'][variant];
  ctx.beginPath(); ctx.arc(x, y - 4, 12, 0, Math.PI * 2); ctx.arc(x - 8, y + 2, 8, 0, Math.PI * 2); ctx.arc(x + 8, y + 2, 8, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = 'rgba(255,255,180,0.35)'; ctx.beginPath(); ctx.arc(x - 4, y - 8, 4, 0, Math.PI * 2); ctx.fill();
}
export function drawStone(ctx, x, y) {
  ctx.fillStyle = '#8b959c'; ctx.beginPath(); ctx.moveTo(x - 10, y + 7); ctx.lineTo(x - 4, y - 8); ctx.lineTo(x + 6, y - 6); ctx.lineTo(x + 11, y + 7); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#aeb8bf'; ctx.beginPath(); ctx.moveTo(x - 4, y - 8); ctx.lineTo(x + 6, y - 6); ctx.lineTo(x + 2, y + 2); ctx.closePath(); ctx.fill();
}
export function drawBerryBush(ctx, x, y, amount) {
  ctx.fillStyle = '#3d7d35'; ctx.beginPath(); ctx.arc(x, y, 10, 0, Math.PI * 2); ctx.arc(x - 7, y + 3, 7, 0, Math.PI * 2); ctx.arc(x + 7, y + 3, 7, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#e05a8a';
  for (let i = 0; i < amount * 3; i++) { ctx.beginPath(); ctx.arc(x - 6 + (i * 4) % 13, y - 4 + (i * 3) % 9, 2, 0, Math.PI * 2); ctx.fill(); }
}
export function drawHerb(ctx, x, y) {
  ctx.strokeStyle = '#4fae5a'; ctx.lineWidth = 2;
  for (let i = -1; i <= 1; i++) { ctx.beginPath(); ctx.moveTo(x + i * 5, y + 7); ctx.lineTo(x + i * 7, y - 6); ctx.stroke(); }
  ctx.fillStyle = '#c8f0a8'; ctx.beginPath(); ctx.arc(x, y - 7, 3, 0, Math.PI * 2); ctx.fill(); ctx.lineWidth = 1;
}
export function drawBuilding(ctx, state, b, ui) {
  const def = BUILDINGS[b.type];
  const x = b.x * TILE, y = b.y * TILE, w = b.w * TILE, h = b.h * TILE;
  ctx.fillStyle = 'rgba(0,0,0,0.22)'; ctx.fillRect(x + 3, y + h - 6, w, 7);
  if (!b.built) {
    ctx.fillStyle = 'rgba(255,243,207,0.75)'; ctx.fillRect(x + 2, y + 2, w - 4, h - 4);
    ctx.strokeStyle = '#c98f3d'; ctx.setLineDash([5, 4]); ctx.lineWidth = 2; ctx.strokeRect(x + 2, y + 2, w - 4, h - 4); ctx.setLineDash([]); ctx.lineWidth = 1;
    ctx.fillStyle = '#8a5a12'; ctx.font = 'bold 11px system-ui'; ctx.textAlign = 'center'; ctx.fillText(def.name, x + w / 2, y + 16);
    drawProgressBar(ctx, x + 5, y + h - 13, w - 10, b.progress, '#e8a33d');
    return;
  }
  if (b.type === 'farm') { drawFarmPlot(ctx, state, b, x, y, w, h); if (ui && ui.selectedBuildingId === b.id) { ctx.strokeStyle = '#ffd98a'; ctx.lineWidth = 3; ctx.strokeRect(x + 1, y + 1, w - 2, h - 2); ctx.lineWidth = 1; } return; }
  ctx.fillStyle = def.color; ctx.fillRect(x + 2, y + 8, w - 4, h - 10);
  ctx.fillStyle = def.roof;
  ctx.beginPath(); ctx.moveTo(x, y + 12); ctx.lineTo(x + w / 2, y - 2); ctx.lineTo(x + w, y + 12); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = 'rgba(0,0,0,0.3)'; ctx.strokeRect(x + 2.5, y + 8.5, w - 5, h - 11);
  drawBuildingIcon(ctx, state, b, x, y, w, h);
  drawChimneySmoke(ctx, state, b, x, y, w);
  ctx.font = 'bold 11px system-ui'; ctx.textAlign = 'center';
  const labelText = def.name.replace(' Plot', '');
  const labelW = ctx.measureText(labelText).width + 8;
  ctx.fillStyle = 'rgba(20,32,28,0.88)';
  ctx.fillRect(x + w / 2 - labelW / 2, y + h - 14, labelW, 13);
  ctx.fillStyle = '#ffe9b0';
  ctx.fillText(labelText, x + w / 2, y + h - 4);
  if (b.damaged) { ctx.fillStyle = '#e0654f'; ctx.font = 'bold 16px system-ui'; ctx.fillText('!', x + w - 8, y + 14); ctx.fillStyle = 'rgba(224,101,79,0.25)'; ctx.fillRect(x, y, w, h); }
  if (ui && ui.selectedBuildingId === b.id) { ctx.strokeStyle = '#ffd98a'; ctx.lineWidth = 3; ctx.strokeRect(x + 1, y + 1, w - 2, h - 2); ctx.lineWidth = 1; }
}
export function drawFarmPlot(ctx, state, b, x, y, w, h) {
  const t = state.tiles[b.y * COLS + b.x];
  ctx.fillStyle = isWinter(state) ? '#aebfc6' : '#8a6238'; ctx.fillRect(x + 1, y + 1, w - 2, h - 2);
  ctx.strokeStyle = 'rgba(60,40,20,0.5)';
  for (const ry of [8, 16, 24]) { ctx.beginPath(); ctx.moveTo(x + 3, y + ry); ctx.lineTo(x + w - 3, y + ry); ctx.stroke(); }
  const growth = t.cropReady ? 1 : t.crop;
  ctx.strokeStyle = t.cropReady ? '#d9a53d' : '#4f9a3d'; ctx.lineWidth = 2;
  for (let i = 0; i < 4; i++) {
    const sx = x + 6 + i * 6, top = y + 24 - Math.max(3, growth * 15);
    ctx.beginPath(); ctx.moveTo(sx, y + 25); ctx.lineTo(sx, top); ctx.stroke();
    if (growth > 0.55) { ctx.fillStyle = t.cropReady ? '#ffd98a' : '#9fd49a'; ctx.beginPath(); ctx.arc(sx, top - 2, 2.4, 0, Math.PI * 2); ctx.fill(); }
  }
  ctx.lineWidth = 1;
  // Fence rails on edges facing non-farm tiles, so plots read as one fenced field.
  ctx.fillStyle = '#6e4525';
  const neighbourFarm = (dx, dy) => { const n = state.tiles[(b.y + dy) * COLS + (b.x + dx)]; return n && n.buildingId && state.buildings.some((o) => o.id === n.buildingId && o.type === 'farm'); };
  if (!neighbourFarm(0, -1)) { ctx.fillRect(x, y, w, 3); ctx.fillRect(x + 2, y - 1, 3, 5); ctx.fillRect(x + w - 5, y - 1, 3, 5); }
  if (!neighbourFarm(0, 1)) ctx.fillRect(x, y + h - 3, w, 3);
  if (!neighbourFarm(-1, 0)) ctx.fillRect(x, y, 3, h);
  if (!neighbourFarm(1, 0)) ctx.fillRect(x + w - 3, y, 3, h);
  if (t.cropReady) { ctx.fillStyle = '#ffd98a'; ctx.font = 'bold 10px system-ui'; ctx.textAlign = 'center'; ctx.fillText('READY', x + w / 2, y - 3); }
}
export function drawChimneySmoke(ctx, state, b, x, y, w) {
  if (!['hearth', 'kitchen', 'kiln', 'smokehouse'].includes(b.type)) return;
  const cx = x + w - 14, cy = y - 2;
  ctx.fillStyle = 'rgba(90,90,90,0.85)'; ctx.fillRect(cx - 3, cy - 4, 6, 8);
  for (let i = 0; i < 3; i++) {
    const phase = (state.elapsed * 0.35 + i * 0.33 + b.id * 0.17) % 1;
    ctx.fillStyle = `rgba(230,230,230,${0.5 * (1 - phase)})`;
    ctx.beginPath(); ctx.arc(cx + phase * 7, cy - 8 - phase * 16, 3 + phase * 5, 0, Math.PI * 2); ctx.fill();
  }
}
export function drawBuildingIcon(ctx, state, b, x, y, w, h) {
  const cx = x + w / 2, cy = y + h / 2 + 2;
  ctx.fillStyle = '#fff8e0'; ctx.strokeStyle = '#fff8e0'; ctx.lineWidth = 2;
  if (b.type === 'hearth') { ctx.fillStyle = '#ffcf5c'; ctx.beginPath(); ctx.moveTo(cx, cy - 10); ctx.lineTo(cx + 7, cy + 6); ctx.lineTo(cx - 7, cy + 6); ctx.closePath(); ctx.fill(); ctx.fillStyle = '#e0654f'; ctx.beginPath(); ctx.arc(cx, cy + 3, 4, 0, Math.PI * 2); ctx.fill(); }
  else if (b.type === 'cabin') { ctx.fillRect(cx - 10, cy - 2, 20, 7); ctx.fillRect(cx - 10, cy - 7, 6, 5); }
  else if (b.type === 'farm') {
    const t = state.tiles[b.y * COLS + b.x];
    ctx.strokeStyle = '#3f7d2e';
    for (let i = -1; i <= 1; i++) { ctx.beginPath(); ctx.moveTo(cx + i * 8, cy + 8); ctx.lineTo(cx + i * 8, cy - 4 - t.crop * 8); ctx.stroke(); }
    if (t.cropReady) { ctx.fillStyle = '#ffd98a'; ctx.beginPath(); ctx.arc(cx, cy - 10, 4, 0, Math.PI * 2); ctx.fill(); }
  }
  else if (b.type === 'kitchen') { ctx.beginPath(); ctx.arc(cx, cy + 2, 8, 0, Math.PI); ctx.fill(); ctx.fillRect(cx - 9, cy - 6, 18, 3); }
  else if (b.type === 'smokehouse') { ctx.strokeRect(cx - 10, cy - 6, 20, 13); ctx.beginPath(); ctx.moveTo(cx - 6, cy - 6); ctx.lineTo(cx - 6, cy + 5); ctx.moveTo(cx, cy - 6); ctx.lineTo(cx, cy + 5); ctx.moveTo(cx + 6, cy - 6); ctx.lineTo(cx + 6, cy + 5); ctx.stroke(); ctx.fillStyle = '#e8a8a8'; ctx.fillRect(cx - 8, cy - 3, 4, 7); ctx.fillRect(cx - 2, cy - 3, 4, 7); ctx.fillRect(cx + 4, cy - 3, 4, 7); }
  else if (b.type === 'bathhouse') { ctx.beginPath(); ctx.arc(cx, cy + 3, 10, 0, Math.PI); ctx.fill(); ctx.fillStyle = '#bfe8ff'; ctx.fillRect(cx - 9, cy - 2, 18, 3); ctx.strokeStyle = 'rgba(255,255,255,0.8)'; ctx.beginPath(); ctx.moveTo(cx - 5, cy - 6); ctx.lineTo(cx - 3, cy - 11); ctx.moveTo(cx + 4, cy - 6); ctx.lineTo(cx + 6, cy - 11); ctx.stroke(); }
  else if (b.type === 'workshop') { ctx.fillRect(cx - 9, cy + 2, 18, 5); ctx.fillRect(cx - 2, cy - 8, 4, 10); }
  else if (b.type === 'storage') { ctx.strokeRect(cx - 9, cy - 7, 18, 14); ctx.beginPath(); ctx.moveTo(cx - 9, cy); ctx.lineTo(cx + 9, cy); ctx.stroke(); }
  else if (b.type === 'well') { ctx.beginPath(); ctx.arc(cx, cy + 2, 7, 0, Math.PI * 2); ctx.stroke(); ctx.fillStyle = '#bfe8ff'; ctx.beginPath(); ctx.arc(cx, cy + 2, 4, 0, Math.PI * 2); ctx.fill(); }
  else if (b.type === 'study') { ctx.fillRect(cx - 9, cy - 6, 8, 12); ctx.fillRect(cx + 1, cy - 6, 8, 12); }
  else if (b.type === 'herbalist') { ctx.beginPath(); ctx.arc(cx, cy, 7, 0, Math.PI * 2); ctx.stroke(); ctx.fillRect(cx - 1, cy - 6, 2, 12); ctx.fillRect(cx - 6, cy - 1, 12, 2); }
  else if (b.type === 'kiln') { ctx.fillStyle = '#ff9a5c'; ctx.beginPath(); ctx.arc(cx, cy + 3, 6, 0, Math.PI * 2); ctx.fill(); }
  else if (b.type === 'greenhouse') { ctx.strokeRect(cx - 10, cy - 8, 20, 16); ctx.beginPath(); ctx.moveTo(cx, cy + 8); ctx.lineTo(cx, cy - 2); ctx.stroke(); }
  else if (b.type === 'watchtower') { ctx.fillRect(cx - 3, cy - 10, 6, 18); ctx.beginPath(); ctx.moveTo(cx - 8, cy - 10); ctx.lineTo(cx + 8, cy - 10); ctx.lineTo(cx, cy - 16); ctx.fill(); }
  else if (b.type === 'beacon') { ctx.fillStyle = '#fff3a0'; ctx.beginPath(); ctx.arc(cx, cy - 6, 7, 0, Math.PI * 2); ctx.fill(); ctx.fillRect(cx - 3, cy, 6, 12); }
  ctx.lineWidth = 1;
}
export function drawColonist(ctx, state, c, ui) {
  const bobY = Math.sin(c.bob) * 1.6;
  ctx.fillStyle = 'rgba(0,0,0,0.25)'; ctx.beginPath(); ctx.ellipse(c.px, c.py + 10, 9, 4, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = c.color; ctx.beginPath(); ctx.arc(c.px, c.py + bobY, 10.5, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#f3d8b8'; ctx.beginPath(); ctx.arc(c.px, c.py - 8 + bobY, 6.5, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#24352c'; ctx.beginPath(); ctx.arc(c.px - 2, c.py - 7 + bobY, 1, 0, Math.PI * 2); ctx.arc(c.px + 2, c.py - 7 + bobY, 1, 0, Math.PI * 2); ctx.fill();
  if (c.carrying) {
    ctx.fillStyle = RESOURCE_COLORS[c.carrying.resource] || '#fff'; ctx.fillRect(c.px + 6, c.py - 6 + bobY, 11, 11);
    ctx.strokeStyle = '#24352c'; ctx.strokeRect(c.px + 6.5, c.py - 5.5 + bobY, 10, 10);
    ctx.fillStyle = '#24352c'; ctx.font = 'bold 9px system-ui'; ctx.textAlign = 'center';
    ctx.fillText(c.carrying.resource.slice(0, 1).toUpperCase(), c.px + 11.5, c.py + 3 + bobY);
  }
  if (c.sick) { ctx.fillStyle = '#7ad1c3'; ctx.font = 'bold 11px system-ui'; ctx.textAlign = 'center'; ctx.fillText('+', c.px + 10, c.py - 10); }
  ctx.font = 'bold 13px system-ui'; ctx.textAlign = 'center';
  const label = c.name;
  const tw = ctx.measureText(label).width + 10;
  ctx.fillStyle = 'rgba(20,32,28,0.9)'; ctx.fillRect(c.px - tw / 2, c.py - 30 + bobY, tw, 16);
  ctx.fillStyle = '#ffe9b0'; ctx.fillText(label, c.px, c.py - 18 + bobY);
  const p = workProgress(c);
  if (p > 0) drawProgressBar(ctx, c.px - 13, c.py + 13, 26, p, '#9fd49a');
  if (ui && ui.selectedColonistId === c.id) { ctx.strokeStyle = '#ffd98a'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(c.px, c.py, 15, 0, Math.PI * 2); ctx.stroke(); ctx.lineWidth = 1; }
  if (c.thought && (c.hunger < 35 || c.sick)) { ctx.fillStyle = '#fff3cf'; ctx.font = 'bold 10px system-ui'; ctx.fillText(c.sick ? 'Sick' : 'Hungry', c.px, c.py - 32 + bobY); }
}
export function drawProgressBar(ctx, x, y, w, frac, color) {
  ctx.fillStyle = 'rgba(0,0,0,0.45)'; ctx.fillRect(x, y, w, 5);
  ctx.fillStyle = color; ctx.fillRect(x, y, w * Math.max(0, Math.min(1, frac)), 5);
}
export function drawPlacementGhost(ctx, state, ui) {
  if (!ui || !ui.placement || !ui.hoverTile) return;
  const def = BUILDINGS[ui.placement];
  const x = ui.hoverTile.x * TILE, y = ui.hoverTile.y * TILE;
  ctx.fillStyle = ui.placementOk ? 'rgba(159,212,154,0.45)' : 'rgba(224,101,79,0.45)';
  ctx.fillRect(x, y, def.w * TILE, def.h * TILE);
  ctx.strokeStyle = ui.placementOk ? '#9fd49a' : '#e0654f'; ctx.lineWidth = 2; ctx.strokeRect(x, y, def.w * TILE, def.h * TILE); ctx.lineWidth = 1;
}
export function drawEffects(ctx, state) {
  for (const p of state.particles) { ctx.globalAlpha = Math.max(0, p.life); ctx.fillStyle = p.color; ctx.beginPath(); ctx.arc(p.x, p.y, 3, 0, Math.PI * 2); ctx.fill(); }
  ctx.globalAlpha = 1;
  ctx.font = 'bold 13px system-ui'; ctx.textAlign = 'center';
  for (const f of state.floaters) { ctx.globalAlpha = Math.min(1, f.life); ctx.fillStyle = f.color; ctx.fillText(f.text, f.x, f.y); }
  ctx.globalAlpha = 1;
}
export function drawWeather(ctx, state) {
  if (state.rainToday) { ctx.strokeStyle = 'rgba(160,210,255,0.55)'; ctx.beginPath(); for (let i = 0; i < 70; i++) { const x = (i * 47 + Math.floor(state.elapsed * 90)) % MAP_W; const y = (i * 31 + Math.floor(state.elapsed * 160)) % MAP_H; ctx.moveTo(x, y); ctx.lineTo(x - 4, y + 10); } ctx.stroke(); }
  if (isWinter(state)) { ctx.fillStyle = 'rgba(255,255,255,0.8)'; for (let i = 0; i < 40; i++) { const x = (i * 53 + Math.floor(state.elapsed * 20)) % MAP_W; const y = (i * 37 + Math.floor(state.elapsed * 35)) % MAP_H; ctx.fillRect(x, y, 2, 2); } }
  ctx.fillStyle = season(state).tint; ctx.fillRect(0, 0, MAP_W, MAP_H);
}
export function drawDayTint(ctx, state) {
  const h = hourOfDay(state);
  let alpha = 0;
  if (h < 6 || h >= 20) alpha = 0.34;
  else if (h < 8 || h >= 18) alpha = 0.16;
  if (alpha) { ctx.fillStyle = `rgba(18,24,60,${alpha})`; ctx.fillRect(0, 0, MAP_W, MAP_H); drawWindowGlow(ctx, state); }
  const beacon = state.buildings.find((b) => b.type === 'beacon' && b.built);
  if (beacon && alpha) { const g = ctx.createRadialGradient(beacon.x * TILE + 30, beacon.y * TILE + 20, 4, beacon.x * TILE + 30, beacon.y * TILE + 20, 120); g.addColorStop(0, 'rgba(255,230,140,0.55)'); g.addColorStop(1, 'rgba(255,230,140,0)'); ctx.fillStyle = g; ctx.fillRect(0, 0, MAP_W, MAP_H); }
}
export function drawWindowGlow(ctx, state) {
  // Warm windows at dusk: inhabited buildings glow, so evening shots read as a lived-in settlement.
  for (const b of state.buildings) {
    if (!b.built || b.type === 'farm' || b.type === 'well' || b.type === 'storage') continue;
    const cx = b.x * TILE + (b.w * TILE) / 2, cy = b.y * TILE + (b.h * TILE) / 2 + 4;
    const g = ctx.createRadialGradient(cx, cy, 2, cx, cy, 26);
    g.addColorStop(0, 'rgba(255,214,120,0.5)'); g.addColorStop(1, 'rgba(255,214,120,0)');
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(cx, cy, 26, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#ffe9a8'; ctx.fillRect(cx - 7, cy - 3, 5, 6); ctx.fillRect(cx + 3, cy - 3, 5, 6);
  }
}
export function drawSelection(ctx, state, ui) {
  if (!ui || !ui.hoverTile || ui.placement) return;
  ctx.strokeStyle = 'rgba(255,217,138,0.8)'; ctx.strokeRect(ui.hoverTile.x * TILE + 1, ui.hoverTile.y * TILE + 1, TILE - 2, TILE - 2);
}
export function tileFromPixel(px, py) { return { x: Math.floor(px / TILE), y: Math.floor(py / TILE) }; }
export function describeTile(state, x, y) {
  const b = buildingAt(state, x, y);
  if (b) return `${BUILDINGS[b.type].name}${b.built ? '' : ' (building)'}`;
  const t = state.tiles[y * COLS + x];
  return t ? t.kind : 'outside';
}
