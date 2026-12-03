// Screenshot scenes: real simulation states staged for ?shot=cover|build|winter|beacon, then simulated forward.
import { TILE } from './config.js';
import { setPathTo } from './colonists.js';
import { addBuilding, addLog, spawnFloater } from './world.js';
export function stageShot(name, state, ui, stepFn) {
  if (name === 'build') stageBuild(state, ui);
  else if (name === 'winter') stageWinter(state, ui);
  else if (name === 'beacon') stageBeacon(state, ui);
  else stageCover(state, ui);
  for (let i = 0; i < 260; i++) stepFn(1 / 30);
  arrangeColonistsForShot(state, name);
  setShotWork(state, name);
  for (let i = 0; i < 2; i++) stepFn(1 / 30);
  state.particles = state.particles.slice(0, 8);
  return name;
}
export function setShotWork(state, name) {
  // Mid-work colonists: real tasks with progress, carried goods and floating gains, so stills show work happening.
  const [wren, bram, sella, odo, mira, fen] = state.colonists;
  const work = (c, task, thought, craft, workTimer, carrying) => {
    if (!c) return;
    c.task = task; c.thought = thought; c.craft = craft || null; c.workTimer = workTimer || 0; c.path = [];
    if (carrying) c.carrying = carrying;
  };
  if (name === 'build') {
    const bp = state.buildings.find((b) => b.type === 'kitchen');
    if (bp) { bp.built = false; bp.progress = 0.45; }
    work(wren, { kind: 'build', building: bp, label: 'Building kitchen' }, 'Building kitchen', null, 1.2);
    work(bram, { kind: 'harvest', resource: 'wood', amount: 3, label: 'Chopping wood' }, 'Chopping wood', null, 1.3);
    work(sella, { kind: 'harvestFarm', label: 'Harvesting wheat' }, 'Harvesting wheat', null, 1.1);
    work(odo, { kind: 'idle', label: 'Hauling wood' }, 'Hauling wood', null, 0.4, { resource: 'wood', amount: 3 });
    work(mira, { kind: 'sow', label: 'Sowing wheat' }, 'Sowing wheat', null, 0.7);
    work(fen, { kind: 'idle', label: 'Hauling berries' }, 'Hauling berries', null, 0.4, { resource: 'berries', amount: 2 });
  } else {
    work(wren, { kind: 'craft', recipeKey: 'sawPlanks', label: 'Sawing planks' }, 'Sawing planks', { recipeKey: 'sawPlanks', remaining: 1.5 }, 0);
    work(bram, { kind: 'craft', recipeKey: 'cookMeal', label: 'Cooking stew' }, 'Cooking stew', { recipeKey: 'cookMeal', remaining: 1.3 }, 0);
    if (name === 'winter') work(sella, { kind: 'craft', recipeKey: 'smokeMeals', label: 'Smoking meals' }, 'Smoking meals', { recipeKey: 'smokeMeals', remaining: 2.4 }, 0);
    else work(sella, { kind: 'harvestFarm', label: 'Harvesting wheat' }, 'Harvesting wheat', null, 1.2);
    work(odo, { kind: 'idle', label: 'Hauling wood' }, 'Hauling wood', null, 0.4, { resource: 'wood', amount: 3 });
    work(mira, { kind: 'craft', recipeKey: 'research', label: 'Researching' }, 'Researching', { recipeKey: 'research', remaining: 2.1 }, 0);
    work(fen, { kind: 'idle', label: 'Hauling berries' }, 'Hauling berries', null, 0.4, { resource: 'berries', amount: 2 });
  }
  if (odo) spawnFloater(state, odo.px + 20, odo.py - 62, '+3 wood', '#ffe9b0');
  if (sella) spawnFloater(state, sella.px + 22, sella.py - 46, name === 'winter' ? '+2 meals' : '+2 wheat', '#ffe9b0');
  if (name !== 'build' && bram) spawnFloater(state, bram.px + 22, bram.py - 46, '+2 meals', '#ffd98a');
  if (name !== 'build' && mira) spawnFloater(state, mira.px + 24, mira.py - 62, 'Research +4', '#d8c8ff');
}
export function matureSettlement(state) {
  addBuilding(state, 'cabin', 11, 11, true);
  addBuilding(state, 'cabin', 20, 12, true);
  addBuilding(state, 'kitchen', 18, 10, true);
  addBuilding(state, 'smokehouse', 13, 13, true);
  addBuilding(state, 'workshop', 20, 6, true);
  addBuilding(state, 'study', 9, 6, true);
  addBuilding(state, 'well', 16, 9, true);
  addBuilding(state, 'herbalist', 23, 12, true);
  addBuilding(state, 'bathhouse', 18, 13, true);
  addBuilding(state, 'farm', 9, 12, true);
  addBuilding(state, 'farm', 10, 12, true);
  addBuilding(state, 'farm', 6, 13, true);
  addBuilding(state, 'farm', 7, 13, true);
  addBuilding(state, 'farm', 8, 13, true);
  addBuilding(state, 'farm', 9, 13, true);
  addBuilding(state, 'farm', 10, 13, true);
  state.researchDone.masonry = true;
  addBuilding(state, 'kiln', 22, 10, true);
  const growth = [1, 0.65, 0.4, 0.85, 1, 0.5, 0.3, 0.75, 0.55, 0.95];
  state.buildings.filter((b) => b.type === 'farm').forEach((b, i) => {
    const t = state.tiles[b.y * 32 + b.x];
    t.kind = 'soil'; t.crop = growth[i % growth.length]; t.cropReady = t.crop >= 0.95;
  });
}
export function stageCover(state, ui) {
  matureSettlement(state);
  state.day = 6; state.timeOfDay = 10 / 24; state.lastDawnDay = 6;
  state.resources = { wood: 48, planks: 16, stone: 22, bricks: 8, berries: 18, wheat: 14, meals: 19, herbs: 7, medicine: 3, research: 34 };
  state.stats.buildingsBuilt = 14; state.stats.mealsCooked = 34;
  state.decrees.festival = true; state.decrees.rations = true;
  addLog(state, 'Masonry researched — Kiln unlocked!');
  addLog(state, 'Hearth Festival enacted: songs at dusk.');
  addLog(state, 'Sella harvests wheat for the kitchen.');
  ui.placement = 'greenhouse'; ui.hoverTile = { x: 24, y: 5 }; ui.placementOk = false;
  state.researchDone.glasswork = true;
  ui.placementOk = true;
  ui.selectedColonistId = state.colonists[2] ? state.colonists[2].id : 1;
}
export function stageBuild(state, ui) {
  state.day = 3; state.timeOfDay = 9 / 24; state.lastDawnDay = 3;
  state.resources = { wood: 26, planks: 2, stone: 12, bricks: 0, berries: 11, wheat: 8, meals: 7, herbs: 3, medicine: 1, research: 6 };
  state.stats.buildingsBuilt = 3; state.stats.mealsCooked = 6;
  state.decrees.nightshift = true;
  const bp = addBuilding(state, 'kitchen', 18, 10, false);
  bp.progress = 0.45;
  addBuilding(state, 'farm', 9, 12, true);
  for (const b of state.buildings) if (b.type === 'farm') { const t = state.tiles[b.y * 32 + b.x]; t.kind = 'soil'; t.crop = 1; t.cropReady = true; }
  addLog(state, 'Night Shifts enacted: lanterns lit.');
  addLog(state, 'Kitchen blueprint placed — Wren is building.');
  ui.placement = 'cabin'; ui.hoverTile = { x: 12, y: 11 }; ui.placementOk = true;
  ui.selectedBuildingId = bp.id;
}
export function stageWinter(state, ui) {
  matureSettlement(state);
  for (const b of state.buildings) if (b.type === 'farm') { const t = state.tiles[b.y * 32 + b.x]; t.crop = 0.12; t.cropReady = false; }
  state.researchDone.glasswork = true;
  addBuilding(state, 'greenhouse', 24, 5, true);
  addBuilding(state, 'watchtower', 13, 4, true);
  state.researchDone.vigil = true;
  state.day = 14; state.timeOfDay = 17 / 24; state.lastDawnDay = 14; state.survivedWinter = true;
  state.resources = { wood: 31, planks: 12, stone: 9, bricks: 10, berries: 6, wheat: 9, meals: 13, herbs: 4, medicine: 2, research: 96 };
  state.stats.buildingsBuilt = 19; state.stats.mealsCooked = 55;
  state.decrees.festival = true;
  addLog(state, 'The hollow grows — now a Hollow Town!');
  addLog(state, 'Winter dusk — hearth lit, greenhouse glowing.');
  addLog(state, 'Meals stored: the hollow will endure.');
  ui.selectedColonistId = state.colonists[4] ? state.colonists[4].id : 1;
}
export function stageBeacon(state, ui) {
  matureSettlement(state);
  state.researchDone.glasswork = true; state.researchDone.vigil = true; state.researchDone.beaconLore = true;
  addBuilding(state, 'greenhouse', 24, 5, true);
  addBuilding(state, 'watchtower', 13, 4, true);
  addBuilding(state, 'beacon', 15, 4, true);
  state.beaconLitDay = 18;
  state.day = 18; state.timeOfDay = 19 / 24; state.lastDawnDay = 18;
  state.resources = { wood: 38, planks: 9, stone: 14, bricks: 6, berries: 12, wheat: 11, meals: 21, herbs: 5, medicine: 3, research: 128 };
  state.stats.buildingsBuilt = 23; state.stats.mealsCooked = 70;
  state.decrees.festival = true; state.decrees.nightshift = true;
  addLog(state, 'The Beacon is lit! Survive to dawn.');
  ui.selectedBuildingId = state.buildings.find((b) => b.type === 'beacon').id;
}
export function arrangeColonistsForShot(state, name) {
  // Wren at the workshop, Bram at the kitchen, Sella in the wheat, Odo hauling on the path, Mira at the study, Fen at storage.
  const spots = name === 'build'
    ? [[17, 11], [4, 10], [7, 14], [12, 9], [10, 14], [17, 9]]
    : name === 'winter'
      ? [[18, 9], [16, 13], [11, 15], [12, 9], [8, 9], [25, 8]]
      : [[18, 9], [16, 13], [7, 14], [12, 9], [8, 9], [21, 9]];
  state.colonists.forEach((c, i) => {
    if (!c.alive) return;
    const [tx, ty] = spots[i % spots.length];
    c.tx = tx; c.ty = ty; c.px = tx * TILE + 15; c.py = ty * TILE + 15; c.path = [];
    c.hunger = Math.max(c.hunger, 62); c.rest = Math.max(c.rest, 60);
  });
}
