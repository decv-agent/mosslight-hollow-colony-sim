// Screenshot scenes: real simulation states staged for ?shot=cover|build|winter|beacon, then simulated forward.
import { TILE } from './config.js';
import { setPathTo } from './colonists.js';
import { addBuilding, addLog } from './world.js';
export function stageShot(name, state, ui, stepFn) {
  if (name === 'build') stageBuild(state, ui);
  else if (name === 'winter') stageWinter(state, ui);
  else if (name === 'beacon') stageBeacon(state, ui);
  else stageCover(state, ui);
  for (let i = 0; i < 260; i++) stepFn(1 / 30);
  arrangeColonistsForShot(state, name);
  for (let i = 0; i < 12; i++) stepFn(1 / 30);
  state.floaters = [];
  state.particles = state.particles.slice(0, 8);
  return name;
}
export function matureSettlement(state) {
  addBuilding(state, 'cabin', 11, 11, true);
  addBuilding(state, 'cabin', 20, 12, true);
  addBuilding(state, 'kitchen', 18, 10, true);
  addBuilding(state, 'workshop', 20, 6, true);
  addBuilding(state, 'study', 9, 6, true);
  addBuilding(state, 'well', 16, 9, true);
  addBuilding(state, 'farm', 9, 12, true);
  addBuilding(state, 'farm', 10, 12, true);
  addBuilding(state, 'farm', 6, 13, true);
  addBuilding(state, 'farm', 7, 13, true);
  state.researchDone.masonry = true;
  addBuilding(state, 'kiln', 22, 10, true);
  for (const b of state.buildings) if (b.type === 'farm') { const t = state.tiles[b.y * 32 + b.x]; t.kind = 'soil'; t.crop = 0.75; }
}
export function stageCover(state, ui) {
  matureSettlement(state);
  state.day = 6; state.timeOfDay = 10 / 24; state.lastDawnDay = 6;
  state.resources = { wood: 48, planks: 16, stone: 22, bricks: 8, berries: 18, wheat: 14, meals: 19, herbs: 7, medicine: 3, research: 34 };
  state.stats.buildingsBuilt = 9; state.stats.mealsCooked = 22;
  addLog(state, 'Masonry researched — Kiln unlocked!');
  addLog(state, 'Sella cooks stew at the kitchen.');
  ui.placement = 'greenhouse'; ui.hoverTile = { x: 24, y: 5 }; ui.placementOk = false;
  state.researchDone.glasswork = true;
  ui.placementOk = true;
  ui.selectedColonistId = state.colonists[2] ? state.colonists[2].id : 1;
}
export function stageBuild(state, ui) {
  state.day = 3; state.timeOfDay = 9 / 24; state.lastDawnDay = 3;
  state.resources = { wood: 26, planks: 2, stone: 12, bricks: 0, berries: 11, wheat: 8, meals: 7, herbs: 3, medicine: 1, research: 6 };
  const bp = addBuilding(state, 'kitchen', 18, 10, false);
  bp.progress = 0.45;
  addBuilding(state, 'farm', 9, 12, true);
  addLog(state, 'Kitchen blueprint placed — Wren is building.');
  ui.placement = 'cabin'; ui.hoverTile = { x: 12, y: 11 }; ui.placementOk = true;
  ui.selectedBuildingId = bp.id;
}
export function stageWinter(state, ui) {
  matureSettlement(state);
  state.researchDone.glasswork = true;
  addBuilding(state, 'greenhouse', 24, 5, true);
  addBuilding(state, 'watchtower', 13, 4, true);
  state.researchDone.vigil = true;
  state.day = 14; state.timeOfDay = 17 / 24; state.lastDawnDay = 14; state.survivedWinter = true;
  state.resources = { wood: 31, planks: 12, stone: 9, bricks: 10, berries: 6, wheat: 9, meals: 13, herbs: 4, medicine: 2, research: 96 };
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
  state.stats.buildingsBuilt = 14; state.stats.mealsCooked = 48;
  addLog(state, 'The Beacon is lit! Survive to dawn.');
  ui.selectedBuildingId = state.buildings.find((b) => b.type === 'beacon').id;
}
export function arrangeColonistsForShot(state, name) {
  const spots = name === 'winter'
    ? [[13, 10], [19, 9], [18, 13], [12, 14], [10, 8], [25, 8]]
    : name === 'beacon'
      ? [[14, 10], [19, 9], [18, 13], [12, 14], [10, 8], [23, 9]]
      : [[13, 10], [19, 9], [18, 13], [7, 11], [10, 9], [23, 9]];
  state.colonists.forEach((c, i) => {
    if (!c.alive) return;
    const [tx, ty] = spots[i % spots.length];
    c.tx = tx; c.ty = ty; c.px = tx * TILE + 15; c.py = ty * TILE + 15; c.path = [];
    c.hunger = Math.max(c.hunger, 62); c.rest = Math.max(c.rest, 60);
  });
  const labels = ['Building kitchen', 'Cooking stew', 'Harvesting wheat', 'Chopping wood', 'Researching', 'Hauling berries'];
  state.colonists.forEach((c, i) => { c.thought = labels[i % labels.length]; });
  if (state.colonists[5]) state.colonists[5].carrying = { resource: 'berries', amount: 2 };
  if (state.colonists[3]) state.colonists[3].carrying = { resource: 'wood', amount: 3 };
  const wren = state.colonists[0];
  if (wren) setPathTo(state, wren, 18, 9, false);
}
