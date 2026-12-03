// Colonists: needs, autonomous task choice, walking, visible work and carrying harvests home.
import { COLONIST_DEFS, TILE, totalBeds, traitSkillMult } from './config.js';
import { findPath, nearestWalkable, pathToAdjacent, tileIndex } from './pathfind.js';
import { canCraft, finishCraft, productionWants, startCraft, RECIPES } from './production.js';
import { addLog, buildingAt, checkLose, findBuilding, hourOfDay, isWinter, spawnFloater, spawnParticle, storagePoint } from './world.js';
export function createColonists(state) {
  const spots = [[13, 10], [16, 10], [12, 9], [18, 9], [14, 11], [17, 11]];
  COLONIST_DEFS.forEach((def, i) => {
    const [tx, ty] = spots[i];
    state.colonists.push({
      id: state.nextColonistId++, name: def.name, color: def.color, skills: def.skills, trait: def.trait,
      tx, ty, px: tx * TILE + 15, py: ty * TILE + 15, path: [], task: null, workTimer: 0,
      hunger: 82 - i * 3, rest: 84, mood: 72, health: 100, alive: true, sick: false,
      focus: 'any', carrying: null, thought: 'Ready', bob: i * 1.3, lowMoodTimer: 0, craft: null,
    });
  });
}
export function addWanderer(state) {
  const names = ['Juniper', 'Tomas', 'Alba', 'Rook'];
  const name = names[state.colonists.length % names.length];
  const c = { id: state.nextColonistId++, name, color: '#d6a8ff', trait: 'hardy', skills: { build: 5, grow: 5, cook: 5, craft: 5, research: 5, heal: 5 }, tx: 15, ty: 13, px: 465, py: 405, path: [], task: null, workTimer: 0, hunger: 55, rest: 70, mood: 68, health: 92, alive: true, sick: false, focus: 'any', carrying: null, thought: 'New here', bob: 0, lowMoodTimer: 0, craft: null };
  state.colonists.push(c);
  addLog(state, `${name} the wanderer joins the hollow!`);
  return c;
}
export function skillSpeed(c, skill, state) {
  let speed = (0.65 + (c.skills[skill] || 4) * 0.09) * traitSkillMult(c, skill);
  if (state && state.decrees.nightshift) speed *= 1.25;
  return speed;
}
export function walkSpeed(state, c) {
  const tile = state.tiles[tileIndex(c.tx, c.ty)];
  const onPath = tile && tile.path ? 1.2 : 1;
  const swift = c.trait === 'swift' ? 1.25 : 1;
  return 92 * (c.sick ? 0.6 : 1) * onPath * swift;
}
export function setPathTo(state, c, tx, ty, adjacent) {
  const p = adjacent ? pathToAdjacent(state, c.tx, c.ty, tx, ty) : findPath(state, c.tx, c.ty, tx, ty);
  if (p) { c.path = p; return true; }
  const near = nearestWalkable(state, tx, ty);
  const p2 = findPath(state, c.tx, c.ty, near.x, near.y);
  if (p2) { c.path = p2; return true; }
  return false;
}
export function nearestTileKind(state, c, kinds, reserved) {
  let best = null, bestD = 1e9;
  for (const t of state.tiles) {
    if (!kinds.includes(t.kind) || t.amount <= 0) continue;
    if (reserved && reserved.has(tileIndex(t.x, t.y))) continue;
    const d = Math.abs(t.x - c.tx) + Math.abs(t.y - c.ty);
    if (d < bestD) { bestD = d; best = t; }
  }
  return best;
}
export function chooseTask(state, c, reserved) {
  const hour = hourOfDay(state);
  if (c.sick && state.resources.medicine > 0) return { kind: 'healSelf', label: 'Taking medicine' };
  if (c.hunger < 32) return { kind: 'eat', label: state.resources.meals > 0 ? 'Eating a meal' : 'Eating berries' };
  if (c.rest < 26 || (hour >= 22 || hour < 5) && c.rest < 62) return { kind: 'sleep', label: 'Sleeping' };
  const blueprint = state.buildings.find((b) => !b.built);
  const damaged = state.buildings.find((b) => b.built && b.damaged);
  if (damaged && (c.focus === 'any' || c.focus === 'build')) return { kind: 'repair', building: damaged, label: `Repairing ${damaged.type}` };
  if (blueprint && (c.focus === 'any' || c.focus === 'build' || c.skills.build >= 6)) return { kind: 'build', building: blueprint, label: `Building ${blueprint.type}` };
  const wants = productionWants(state);
  for (const w of wants) {
    const skill = RECIPES[w].skill;
    if (c.focus === 'any' || c.focus === skill || (skill === 'craft' && c.focus === 'craft')) return { kind: 'craft', recipeKey: w, label: RECIPES[w].label };
  }
  const busyFarms = new Set(state.colonists.filter((x) => x !== c && x.task && x.task.building).map((x) => x.task.building.id));
  const readyFarm = state.buildings.find((b) => b.type === 'farm' && b.built && !busyFarms.has(b.id) && state.tiles[tileIndex(b.x, b.y)].cropReady);
  if (readyFarm && (c.focus === 'any' || c.focus === 'grow')) return { kind: 'harvestFarm', building: readyFarm, label: 'Harvesting wheat' };
  const farmNeedingSow = state.buildings.find((b) => b.type === 'farm' && b.built && !state.tiles[tileIndex(b.x, b.y)].cropReady && state.tiles[tileIndex(b.x, b.y)].crop < 0.05);
  if (farmNeedingSow && (c.focus === 'any' || c.focus === 'grow')) return { kind: 'sow', building: farmNeedingSow, label: 'Sowing wheat' };
  if (state.resources.wood < 26) { const t = nearestTileKind(state, c, ['tree'], reserved); if (t) return { kind: 'harvest', tile: t, resource: 'wood', amount: 3, label: 'Chopping wood' }; }
  if (state.resources.stone < 14) { const t = nearestTileKind(state, c, ['stone'], reserved); if (t) return { kind: 'harvest', tile: t, resource: 'stone', amount: 2, label: 'Mining stone' }; }
  if (state.resources.berries < 10) { const t = nearestTileKind(state, c, ['berry'], reserved); if (t) return { kind: 'harvest', tile: t, resource: 'berries', amount: 2, label: 'Gathering berries' }; }
  if (state.resources.herbs < 6) { const t = nearestTileKind(state, c, ['herb'], reserved); if (t) return { kind: 'harvest', tile: t, resource: 'herbs', amount: 2, label: 'Gathering herbs' }; }
  if (blueprint) return { kind: 'build', building: blueprint, label: `Building ${blueprint.type}` };
  if (state.resources.wood < 42) { const t = nearestTileKind(state, c, ['tree'], reserved); if (t) return { kind: 'harvest', tile: t, resource: 'wood', amount: 3, label: 'Chopping wood' }; }
  if (state.resources.berries < 14) { const t = nearestTileKind(state, c, ['berry'], reserved); if (t) return { kind: 'harvest', tile: t, resource: 'berries', amount: 2, label: 'Gathering berries' }; }
  return { kind: 'idle', label: 'Tending the hollow' };
}
export function startTask(state, c, reserved) {
  c.task = chooseTask(state, c, reserved);
  c.workTimer = 0; c.craft = null;
  c.thought = c.task.label;
  const t = c.task;
  if (t.kind === 'harvest' && t.tile) { reserved.add(tileIndex(t.tile.x, t.tile.y)); setPathTo(state, c, t.tile.x, t.tile.y, true); }
  else if (t.kind === 'build' || t.kind === 'repair') setPathTo(state, c, t.building.x, t.building.y, true);
  else if (t.kind === 'harvestFarm' || t.kind === 'sow') setPathTo(state, c, t.building.x, t.building.y, false);
  else if (t.kind === 'craft') { const b = findBuilding(state, RECIPES[t.recipeKey].building); if (b) setPathTo(state, c, b.x, b.y, true); }
  else if (t.kind === 'eat' || t.kind === 'healSelf') { const s = storagePoint(state); setPathTo(state, c, s.x, s.y, false); }
  else if (t.kind === 'sleep') { const cabin = state.buildings.find((b) => b.type === 'cabin' && b.built) || findBuilding(state, 'hearth'); if (cabin) setPathTo(state, c, cabin.x, cabin.y + cabin.h, false); }
  else if (t.kind === 'idle') { const gx = 10 + Math.floor(state.random() * 12), gy = 8 + Math.floor(state.random() * 6); setPathTo(state, c, gx, gy, false); }
}
export function updateColonist(state, c, dt, reserved, warm) {
  if (!c.alive) return;
  c.bob += dt * 6;
  const hungerRate = 0.55 * (c.trait === 'hearty' ? 0.75 : 1) * (state.decrees.rations ? 1.15 : 1);
  c.hunger = Math.max(0, c.hunger - dt * hungerRate);
  c.rest = Math.max(0, c.rest - dt * 0.38 * (state.decrees.nightshift ? 1.3 : 1));
  const beds = totalBeds(state);
  const comfort = (beds >= state.colonists.filter((x) => x.alive).length ? 6 : -8) + (findBuilding(state, 'well') ? 4 : 0) + (findBuilding(state, 'watchtower') ? 4 : 0) + (findBuilding(state, 'bathhouse') ? 8 : 0) + (state.decrees.festival ? 14 : 0) + (c.trait === 'hardy' ? 6 : 0) + (isWinter(state) ? (warm ? 2 : -18) : 0);
  c.mood = Math.max(0, Math.min(100, c.hunger * 0.35 + c.rest * 0.3 + c.health * 0.2 + comfort + 12));
  if (c.hunger <= 0) c.health = Math.max(0, c.health - dt * 1.6);
  if (isWinter(state) && !warm) c.health = Math.max(0, c.health - dt * 0.7);
  if (c.sick) c.health = Math.max(0, c.health - dt * 0.9);
  if (c.health <= 0) { c.alive = false; c.thought = 'Lost'; addLog(state, `${c.name} has died. The hollow mourns.`); spawnFloater(state, c.px, c.py, `${c.name} lost`, '#ff9a8a'); checkLose(state); return; }
  if (c.mood < 12) { c.lowMoodTimer += dt; if (c.lowMoodTimer > 45) { c.alive = false; addLog(state, `${c.name} leaves the hollow, broken by hardship.`); checkLose(state); return; } } else c.lowMoodTimer = 0;
  if (!c.task) startTask(state, c, reserved);
  if (c.path && c.path.length) {
    const next = c.path[0];
    const txp = next.x * TILE + 15, typ = next.y * TILE + 15;
    const dx = txp - c.px, dy = typ - c.py, dist = Math.hypot(dx, dy);
    const speed = walkSpeed(state, c);
    if (dist < 3) { c.tx = next.x; c.ty = next.y; c.path.shift(); }
    else { c.px += (dx / dist) * speed * dt; c.py += (dy / dist) * speed * dt; }
    return;
  }
  doWork(state, c, dt);
}
export function doWork(state, c, dt) {
  const t = c.task;
  if (!t) return;
  const done = () => { c.task = null; };
  if (t.kind === 'idle') { c.workTimer += dt; if (c.workTimer > 2.5) done(); return; }
  if (t.kind === 'eat') {
    c.workTimer += dt;
    if (c.workTimer >= 1.6) {
      const mealPower = state.decrees.rations ? 85 : 58;
      if (state.resources.meals > 0) { state.resources.meals -= 1; c.hunger = Math.min(100, c.hunger + mealPower); spawnFloater(state, c.px, c.py - 16, `Meal +${mealPower}`, '#ffd98a'); }
      else if (state.resources.berries > 0) { state.resources.berries -= 1; c.hunger = Math.min(100, c.hunger + 24); spawnFloater(state, c.px, c.py - 16, 'Berries +24', '#f0a8c8'); }
      else { c.thought = 'No food!'; spawnFloater(state, c.px, c.py - 16, 'No food!', '#ff9a8a'); }
      done();
    }
    return;
  }
  if (t.kind === 'sleep') { c.rest = Math.min(100, c.rest + dt * 7 * (findBuilding(state, 'bathhouse') ? 1.3 : 1)); c.thought = 'Sleeping'; if (c.rest >= 96) done(); return; }
  if (t.kind === 'healSelf') {
    c.workTimer += dt;
    if (c.workTimer >= 1.4) { if (state.resources.medicine > 0) { state.resources.medicine -= 1; c.sick = false; c.health = Math.min(100, c.health + (c.trait === 'gentle' ? 50 : 35)); addLog(state, `${c.name} takes medicine and recovers.`); } done(); }
    return;
  }
  if (t.kind === 'build' || t.kind === 'repair') {
    const b = t.building;
    if (!b || (t.kind === 'build' && b.built) || (t.kind === 'repair' && !b.damaged)) { done(); return; }
    c.workTimer += dt * skillSpeed(c, 'build', state);
    if (state.random() < dt * 4) spawnParticle(state, c.px, c.py - 8, '#d9c8a0');
    if (t.kind === 'build') {
      b.progress = Math.min(1, b.progress + dt * 0.14 * skillSpeed(c, 'build', state));
      if (b.progress >= 1) { b.built = true; state.stats.buildingsBuilt += 1; addLog(state, `${c.name} finishes the ${b.type}.`); spawnFloater(state, b.x * TILE + 30, b.y * TILE, 'Built!', '#9fd49a'); if (b.type === 'beacon') { state.beaconLitDay = state.day; addLog(state, 'The Beacon is lit! Survive to dawn.'); } done(); }
    } else if (c.workTimer >= 4) { b.damaged = false; addLog(state, `${c.name} repairs the ${b.type}.`); done(); }
    return;
  }
  if (t.kind === 'harvest') {
    c.workTimer += dt * skillSpeed(c, t.resource === 'wood' || t.resource === 'stone' ? 'craft' : 'grow', state);
    if (state.random() < dt * 5) spawnParticle(state, c.px, c.py - 8, t.resource === 'berries' ? '#f0a8c8' : '#c8e0a8');
    if (c.workTimer >= 2.2) {
      if (t.tile.amount > 0) { t.tile.amount -= 1; if (t.tile.amount <= 0) t.tile.kind = 'grass'; }
      c.carrying = { resource: t.resource, amount: t.amount };
      state.stats.harvests += 1;
      c.task = { kind: 'haul', label: `Hauling ${t.resource}` }; c.thought = c.task.label; c.workTimer = 0;
      const s = storagePoint(state); setPathTo(state, c, s.x, s.y, false);
    }
    return;
  }
  if (t.kind === 'haul') {
    if (c.carrying) { state.resources[c.carrying.resource] += c.carrying.amount; spawnFloater(state, c.px, c.py - 16, `+${c.carrying.amount} ${c.carrying.resource}`, '#ffe9b0'); c.carrying = null; }
    done(); return;
  }
  if (t.kind === 'sow') { c.workTimer += dt; if (c.workTimer >= 1.4) { const tile = state.tiles[tileIndex(t.building.x, t.building.y)]; tile.crop = Math.max(tile.crop, 0.06); done(); } return; }
  if (t.kind === 'harvestFarm') {
    c.workTimer += dt * skillSpeed(c, 'grow', state);
    if (c.workTimer >= 2) { const tile = state.tiles[tileIndex(t.building.x, t.building.y)]; tile.crop = 0; tile.cropReady = false; c.carrying = { resource: 'wheat', amount: 2 }; c.task = { kind: 'haul', label: 'Hauling wheat' }; const s = storagePoint(state); setPathTo(state, c, s.x, s.y, false); c.workTimer = 0; }
    return;
  }
  if (t.kind === 'craft') {
    if (!c.craft) {
      if (!canCraft(state, t.recipeKey)) { done(); return; }
      c.craft = startCraft(state, t.recipeKey);
    }
    c.craft.remaining -= dt * skillSpeed(c, RECIPES[t.recipeKey].skill, state);
    if (state.random() < dt * 3) spawnParticle(state, c.px, c.py - 10, '#ffe9b0');
    if (c.craft.remaining <= 0) { finishCraft(state, c.craft, c); c.craft = null; done(); }
    return;
  }
  done();
}
export function updateColonists(state, dt, warm) {
  const reserved = new Set();
  for (const c of state.colonists) if (c.task && c.task.tile) reserved.add(tileIndex(c.task.tile.x, c.task.tile.y));
  for (const c of state.colonists) updateColonist(state, c, dt, reserved, warm);
}
export function colonistAt(state, px, py) {
  let best = null, bestD = 26;
  for (const c of state.colonists) { if (!c.alive) continue; const d = Math.hypot(c.px - px, c.py - py); if (d < bestD) { bestD = d; best = c; } }
  return best;
}
export function workProgress(c) {
  if (!c.task) return 0;
  if (c.task.kind === 'build' && c.task.building) return c.task.building.progress;
  if (c.task.kind === 'craft' && c.craft) return 1 - Math.max(0, c.craft.remaining) / RECIPES[c.task.recipeKey].time;
  if (c.task.kind === 'harvest') return Math.min(1, c.workTimer / 2.2);
  if (c.task.kind === 'harvestFarm') return Math.min(1, c.workTimer / 2);
  return 0;
}
