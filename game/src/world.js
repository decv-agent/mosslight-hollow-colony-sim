// World state: terrain generation, buildings, resources, clock, seasons and win/lose checks.
import { BUILDINGS, COLS, ROWS, SEASON_DAYS, SEASONS, WIN_DAY, canAfford, countBuildings, payCost, refundCost } from './config.js';
import { tileIndex } from './pathfind.js';
export function createWorld(random) {
  const state = {
    random, tiles: [], buildings: [], colonists: [], particles: [], floaters: [],
    resources: { wood: 34, planks: 4, stone: 10, bricks: 0, berries: 8, wheat: 6, meals: 6, herbs: 2, medicine: 1, research: 0 },
    researchDone: { masonry: false, glasswork: false, vigil: false, beaconLore: false },
    day: 1, timeOfDay: 7 / 24, speed: 1, paused: false, elapsed: 0,
    log: [], nextBuildingId: 1, nextColonistId: 1, survivedWinter: false, beaconLitDay: 0,
    gameOver: false, won: false, continued: false, hearthFuelTimer: 0, rainToday: false, stormToday: false,
    stats: { mealsCooked: 0, buildingsBuilt: 0, harvests: 0, researchDone: 0 },
    decrees: { festival: false, rations: false, nightshift: false }, eraIndex: 0,
    selected: null, placement: null, hoverTile: null, pendingEvent: null, lastDawnDay: 1,
  };
  generateTerrain(state);
  seedSettlement(state);
  return state;
}
export function seasonIndex(state) { return Math.floor((state.day - 1) / SEASON_DAYS) % 4; }
export function season(state) { return SEASONS[seasonIndex(state)]; }
export function isWinter(state) { return seasonIndex(state) === 3; }
export function hourOfDay(state) { return Math.floor(state.timeOfDay * 24); }
export function clockText(state) { const h = hourOfDay(state); const m = Math.floor((state.timeOfDay * 24 - h) * 60); return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`; }
export function addLog(state, text) { state.log.unshift(`Day ${state.day}: ${text}`); state.log = state.log.slice(0, 14); }
export function generateTerrain(state) {
  const r = state.random;
  for (let y = 0; y < ROWS; y++) for (let x = 0; x < COLS; x++) {
    state.tiles.push({ x, y, kind: 'grass', variant: Math.floor(r() * 4), amount: 0, buildingId: 0, crop: 0, cropReady: false, path: false });
  }
  const set = (x, y, kind, amount) => { if (x >= 0 && y >= 0 && x < COLS && y < ROWS) { const t = state.tiles[tileIndex(x, y)]; t.kind = kind; t.amount = amount || 0; } };
  for (let i = 0; i < 90; i++) set(Math.floor(r() * COLS), Math.floor(r() * ROWS), 'tree', 3);
  for (let i = 0; i < 26; i++) set(Math.floor(r() * COLS), Math.floor(r() * ROWS), 'stone', 3);
  for (let i = 0; i < 16; i++) set(Math.floor(r() * COLS), Math.floor(r() * ROWS), 'berry', 2);
  for (let i = 0; i < 12; i++) set(Math.floor(r() * COLS), Math.floor(r() * ROWS), 'herb', 2);
  for (let i = 0; i < 40; i++) set(4 + Math.floor(r() * 10), 11 + Math.floor(r() * 5), 'soil', 0);
  for (let y = 13; y < 17; y++) for (let x = 25; x < 31; x++) if (r() < 0.82) set(x, y, 'water', 0);
  for (let y = 0; y < ROWS; y++) for (let x = 0; x < COLS; x++) {
    const cx = Math.abs(x - 15), cy = Math.abs(y - 8);
    if (cx <= 6 && cy <= 4) { const t = state.tiles[tileIndex(x, y)]; t.kind = (x >= 5 && x <= 12 && y >= 11) ? t.kind : 'grass'; if (t.kind === 'water') t.kind = 'grass'; }
  }
  for (let x = 9; x <= 21; x++) state.tiles[tileIndex(x, 9)].path = true;
  for (let y = 5; y <= 12; y++) state.tiles[tileIndex(15, y)].path = true;
}
export function addBuilding(state, type, x, y, built) {
  const def = BUILDINGS[type];
  const b = { id: state.nextBuildingId++, type, x, y, w: def.w, h: def.h, built: !!built, progress: built ? 1 : 0, damaged: false, cropTimer: 0 };
  state.buildings.push(b);
  for (let dy = 0; dy < def.h; dy++) for (let dx = 0; dx < def.w; dx++) state.tiles[tileIndex(x + dx, y + dy)].buildingId = b.id;
  layPathToHearth(state, b);
  return b;
}
export function layPathToHearth(state, b) {
  // Dirt paths grow from each new building toward the hearth crossroads; settlers walk faster on paths.
  const doorX = b.x + Math.floor(b.w / 2), doorY = Math.min(ROWS - 1, b.y + b.h);
  const targetX = 15, targetY = 9;
  const mark = (x, y) => {
    if (x < 0 || y < 0 || x >= COLS || y >= ROWS) return;
    const t = state.tiles[tileIndex(x, y)];
    if (!t.buildingId && t.kind !== 'water') t.path = true;
  };
  let x = doorX, y = doorY;
  while (y !== targetY) { mark(x, y); y += Math.sign(targetY - y); }
  while (x !== targetX) { mark(x, y); x += Math.sign(targetX - x); }
  mark(x, y);
}
export function seedSettlement(state) {
  addBuilding(state, 'hearth', 14, 7, true);
  addBuilding(state, 'cabin', 11, 6, true);
  addBuilding(state, 'storage', 17, 7, true);
  addBuilding(state, 'farm', 6, 12, true);
  addBuilding(state, 'farm', 7, 12, true);
  addBuilding(state, 'farm', 8, 12, true);
  for (const b of state.buildings) if (b.type === 'farm') { const t = state.tiles[tileIndex(b.x, b.y)]; t.kind = 'soil'; t.crop = 0.45; }
  addLog(state, 'Six settlers reach Mosslight Hollow.');
  addLog(state, 'Build farms and a kitchen before hunger bites.');
}
export function canPlace(state, type, x, y) {
  const def = BUILDINGS[type];
  if (def.research && !state.researchDone[def.research]) return { ok: false, reason: `Research ${def.research} first` };
  if (!canAfford(state, def.cost)) return { ok: false, reason: 'Not enough resources' };
  for (let dy = 0; dy < def.h; dy++) for (let dx = 0; dx < def.w; dx++) {
    const tx = x + dx, ty = y + dy;
    if (tx < 0 || ty < 0 || tx >= COLS || ty >= ROWS) return { ok: false, reason: 'Outside the hollow' };
    const t = state.tiles[tileIndex(tx, ty)];
    if (t.buildingId) return { ok: false, reason: 'Tile occupied' };
    if (t.kind === 'water' || t.kind === 'tree' || t.kind === 'stone') return { ok: false, reason: 'Clear that tile first' };
    if (def.soil && t.kind !== 'soil' && t.kind !== 'grass') return { ok: false, reason: 'Needs open ground' };
  }
  return { ok: true, reason: '' };
}
export function placeBlueprint(state, type, x, y) {
  const check = canPlace(state, type, x, y);
  if (!check.ok) return check;
  payCost(state, BUILDINGS[type].cost);
  const b = addBuilding(state, type, x, y, false);
  if (type === 'farm') state.tiles[tileIndex(x, y)].kind = 'soil';
  addLog(state, `${BUILDINGS[type].name} blueprint placed.`);
  return { ok: true, building: b };
}
export function cancelBlueprint(state, buildingId) {
  const i = state.buildings.findIndex((b) => b.id === buildingId);
  if (i < 0) return;
  const b = state.buildings[i];
  if (!b.built) refundCost(state, BUILDINGS[b.type].cost);
  for (let dy = 0; dy < b.h; dy++) for (let dx = 0; dx < b.w; dx++) state.tiles[tileIndex(b.x + dx, b.y + dy)].buildingId = 0;
  state.buildings.splice(i, 1);
  addLog(state, `${BUILDINGS[b.type].name} cancelled and refunded.`);
}
export function buildingAt(state, x, y) { const t = state.tiles[tileIndex(x, y)]; return t && t.buildingId ? state.buildings.find((b) => b.id === t.buildingId) : null; }
export function findBuilding(state, type) { return state.buildings.find((b) => b.type === type && b.built && !b.damaged) || null; }
export function storagePoint(state) { const s = findBuilding(state, 'storage') || findBuilding(state, 'hearth'); return s ? { x: s.x, y: s.y + s.h } : { x: 15, y: 9 }; }
export function advanceClock(state, dt) {
  const prevDay = state.day;
  state.elapsed += dt;
  state.timeOfDay += dt / 150;
  if (state.timeOfDay >= 1) { state.timeOfDay -= 1; state.day += 1; }
  if (isWinter(state) && state.day !== prevDay) state.survivedWinter = true;
  if (state.beaconLitDay && state.day > state.beaconLitDay && !state.won) { state.won = true; state.gameOver = true; addLog(state, 'Beacon light greets the dawn. The hollow endures!'); }
  if (state.day > WIN_DAY && !state.beaconLitDay && !state.continued) addLog(state, 'Day 20 passed without a beacon — keep going, the hollow still needs you.');
}
export function checkLose(state) {
  if (state.colonists.length && state.colonists.every((c) => !c.alive)) { state.gameOver = true; state.won = false; addLog(state, 'The hollow falls silent.'); }
}
export function spawnParticle(state, x, y, color, text) { state.particles.push({ x, y, vx: (state.random() - 0.5) * 18, vy: -22 - state.random() * 20, life: 1, color, text: text || '' }); }
export function spawnFloater(state, x, y, text, color) { state.floaters.push({ x, y, text, color: color || '#ffe9b0', life: 1.6 }); }
export function updateEffects(state, dt) {
  for (const p of state.particles) { p.x += p.vx * dt; p.y += p.vy * dt; p.life -= dt * 0.8; }
  state.particles = state.particles.filter((p) => p.life > 0);
  for (const f of state.floaters) { f.y -= 14 * dt; f.life -= dt; }
  state.floaters = state.floaters.filter((f) => f.life > 0);
  const hearth = findBuilding(state, 'hearth');
  if (hearth && state.random() < dt * 3) spawnParticle(state, hearth.x * 30 + 30, hearth.y * 30 + 8, 'rgba(200,200,200,0.7)');
  const kitchen = findBuilding(state, 'kitchen');
  if (kitchen && state.random() < dt * 2) spawnParticle(state, kitchen.x * 30 + 44, kitchen.y * 30 + 6, 'rgba(255,220,170,0.8)');
}
export function goalProgress(state) {
  let p = Math.min(1, state.day / WIN_DAY) * 0.35;
  if (countBuildings(state, 'beacon')) p += 0.65;
  else if (state.researchDone.beaconLore) p += 0.35;
  else if (state.researchDone.masonry) p += 0.15;
  return Math.min(1, p);
}
