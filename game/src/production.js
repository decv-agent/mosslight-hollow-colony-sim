// Production chains: harvest yields, cooking, sawing, firing, brewing and research recipes.
import { RESEARCH } from './config.js';
import { addLog, findBuilding, isWinter, spawnFloater } from './world.js';
export const RECIPES = {
  cookMeal: { building: 'kitchen', input: { wheat: 1, berries: 1 }, output: { meals: 2 }, time: 3.2, skill: 'cook', label: 'Cooking stew' },
  sawPlanks: { building: 'workshop', input: { wood: 2 }, output: { planks: 2 }, time: 3.0, skill: 'craft', label: 'Sawing planks' },
  fireBricks: { building: 'kiln', input: { stone: 2 }, output: { bricks: 2 }, time: 3.6, skill: 'craft', label: 'Firing bricks' },
  brewMedicine: { building: 'herbalist', input: { herbs: 2 }, output: { medicine: 1 }, time: 3.4, skill: 'heal', label: 'Brewing medicine' },
  research: { building: 'study', input: {}, output: { research: 4 }, time: 4.0, skill: 'research', label: 'Researching' },
};
export function canCraft(state, recipeKey) {
  const r = RECIPES[recipeKey];
  if (!findBuilding(state, r.building)) return false;
  return Object.entries(r.input).every(([k, v]) => state.resources[k] >= v);
}
export function startCraft(state, recipeKey) {
  const r = RECIPES[recipeKey];
  for (const [k, v] of Object.entries(r.input)) state.resources[k] -= v;
  return { recipeKey, remaining: r.time, building: findBuilding(state, r.building) };
}
export function finishCraft(state, craft, colonist) {
  const r = RECIPES[craft.recipeKey];
  for (const [k, v] of Object.entries(r.output)) state.resources[k] += v;
  if (craft.recipeKey === 'cookMeal') state.stats.mealsCooked += 2;
  spawnFloater(state, colonist.px, colonist.py - 18, r.label.replace('ing', 'ed'), '#ffe9b0');
  checkResearchUnlocks(state);
}
export function checkResearchUnlocks(state) {
  for (const [key, def] of Object.entries(RESEARCH)) {
    if (!state.researchDone[key] && state.resources.research >= def.cost) {
      state.researchDone[key] = true;
      state.stats.researchDone += 1;
      addLog(state, `${def.name} researched — ${def.unlocks} unlocked!`);
      spawnFloater(state, 480, 120, `${def.name} unlocked!`, '#d8c8ff');
    }
  }
}
export function nextResearch(state) {
  for (const [key, def] of Object.entries(RESEARCH)) if (!state.researchDone[key]) return { key, ...def };
  return null;
}
export function updateCrops(state, dt) {
  const winter = isWinter(state);
  const rate = state.rainToday ? 1.6 : 1;
  for (const b of state.buildings) {
    if (!b.built || b.damaged) continue;
    if (b.type === 'farm') {
      const t = state.tiles[b.y * 32 + b.x];
      if (!winter && !t.cropReady) { t.crop = Math.min(1, t.crop + dt * 0.007 * rate); if (t.crop >= 1) t.cropReady = true; }
    }
    if (b.type === 'greenhouse') {
      b.cropTimer += dt * 0.02 * rate;
      if (b.cropTimer >= 1) { b.cropTimer = 0; state.resources.wheat += 2; state.resources.berries += 1; addLog(state, 'Greenhouse harvest: +2 wheat, +1 berries.'); }
    }
  }
}
export function hearthWarmth(state, dt) {
  if (!isWinter(state)) return true;
  state.hearthFuelTimer += dt;
  if (state.hearthFuelTimer >= 12) {
    state.hearthFuelTimer = 0;
    if (state.resources.wood >= 1) { state.resources.wood -= 1; return true; }
    addLog(state, 'The hearth is cold — no wood to burn!');
    return false;
  }
  return state.resources.wood > 0;
}
export function productionWants(state) {
  const wants = [];
  if (canCraft(state, 'cookMeal') && state.resources.meals < 16) wants.push('cookMeal');
  if (canCraft(state, 'sawPlanks') && state.resources.planks < 14) wants.push('sawPlanks');
  if (canCraft(state, 'fireBricks') && state.resources.bricks < 12) wants.push('fireBricks');
  if (canCraft(state, 'brewMedicine') && state.resources.medicine < 4) wants.push('brewMedicine');
  if (canCraft(state, 'research') && nextResearch(state)) wants.push('research');
  return wants;
}
