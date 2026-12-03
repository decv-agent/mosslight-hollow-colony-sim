// Mosslight Hollow tuning: grid, seasons, resources, buildings, research and colonist names.
export const COLS = 32;
export const ROWS = 18;
export const TILE = 30;
export const MAP_W = COLS * TILE;
export const MAP_H = ROWS * TILE;
export const DAY_SECONDS = 150;
export const SEASON_DAYS = 4;
export const WIN_DAY = 20;
export const SEASONS = [
  { name: 'Spring', temp: 'Mild', tint: 'rgba(120,200,120,0.05)' },
  { name: 'Summer', temp: 'Warm', tint: 'rgba(255,210,90,0.07)' },
  { name: 'Autumn', temp: 'Cool', tint: 'rgba(230,140,60,0.08)' },
  { name: 'Winter', temp: 'Freezing', tint: 'rgba(170,210,255,0.16)' },
];
export const RESOURCE_KEYS = ['wood', 'planks', 'stone', 'bricks', 'berries', 'wheat', 'meals', 'herbs', 'medicine', 'research'];
export const RESOURCE_LABELS = { wood: 'Wood', planks: 'Planks', stone: 'Stone', bricks: 'Bricks', berries: 'Berries', wheat: 'Wheat', meals: 'Meals', herbs: 'Herbs', medicine: 'Medicine', research: 'Research' };
export const RESOURCE_COLORS = { wood: '#b07a3f', planks: '#d9a55c', stone: '#9aa3a8', bricks: '#c46a4a', berries: '#b04a7a', wheat: '#e3c15c', meals: '#e08a3c', herbs: '#6fbf73', medicine: '#7ad1c3', research: '#b49ae0' };
export const BUILDINGS = {
  hearth: { name: 'Hearth Hall', w: 2, h: 2, cost: {}, color: '#e08a3c', roof: '#8a4a2b', desc: 'Warm heart of the hollow. Burns wood in winter.', chain: 'Wood → winter warmth', beds: 0, fixed: true },
  cabin: { name: 'Cabin', w: 2, h: 2, cost: { wood: 12 }, color: '#a9743f', roof: '#6e4525', desc: 'Two warm beds. Rest restores mood.', chain: 'Beds → rested, cheerful settlers', beds: 2 },
  farm: { name: 'Farm Plot', w: 1, h: 1, cost: { wood: 2 }, color: '#7fae4c', roof: '#5d8a35', desc: 'Grows wheat. Dormant in winter.', chain: 'Soil + rain → Wheat', beds: 0, soil: true },
  kitchen: { name: 'Kitchen', w: 2, h: 2, cost: { wood: 10, stone: 4 }, color: '#d98a4a', roof: '#9c4a2e', desc: 'Cooks wheat + berries into meals.', chain: 'Wheat + Berries → 2 Meals', beds: 0 },
  smokehouse: { name: 'Smokehouse', w: 2, h: 2, cost: { wood: 8, stone: 4 }, color: '#9a6a4a', roof: '#5d3d28', desc: 'Smokes berries into lasting meals. Slow, but needs no wheat — winter insurance.', chain: '2 Berries → 2 Meals (slow)', beds: 0 },
  workshop: { name: 'Workshop', w: 2, h: 2, cost: { wood: 14, stone: 6 }, color: '#8f9aa3', roof: '#54616c', desc: 'Saws wood into planks.', chain: '2 Wood → 2 Planks', beds: 0 },
  storage: { name: 'Storage Shed', w: 2, h: 1, cost: { wood: 6 }, color: '#c2a15c', roof: '#8a6d35', desc: 'Haulers deposit harvests here.', chain: 'Harvests → stored goods', beds: 0 },
  well: { name: 'Well', w: 1, h: 1, cost: { stone: 4 }, color: '#6fb7d6', roof: '#3f7d99', desc: 'Drinking lifts mood nearby.', chain: 'Water → +mood', beds: 0 },
  study: { name: 'Study Nook', w: 2, h: 2, cost: { wood: 10, planks: 2 }, color: '#9a86c8', roof: '#5f4f8a', desc: 'Research unlocks new buildings.', chain: 'Study → Research → unlocks', beds: 0 },
  herbalist: { name: 'Herbalist Hut', w: 2, h: 2, cost: { wood: 8, herbs: 3 }, color: '#6fbf73', roof: '#3f7d4a', desc: 'Brews herbs into medicine.', chain: '2 Herbs → 1 Medicine', beds: 0 },
  bathhouse: { name: 'Bathhouse', w: 2, h: 2, cost: { planks: 6, stone: 4 }, color: '#7ac3d6', roof: '#3f7d8a', desc: 'Hot baths: settlers rest faster and moods lift. Costs planks you may need elsewhere.', chain: 'Baths → faster rest, +mood', beds: 0 },
  kiln: { name: 'Kiln', w: 2, h: 2, cost: { stone: 8, wood: 4 }, color: '#c46a4a', roof: '#7d3b28', desc: 'Fires stone into bricks.', chain: '2 Stone → 2 Bricks', beds: 0, research: 'masonry' },
  greenhouse: { name: 'Greenhouse', w: 2, h: 2, cost: { planks: 6, bricks: 4 }, color: '#a8e0b8', roof: '#5da87a', desc: 'Farms through winter.', chain: 'Glass → Wheat + Berries, all year', beds: 0, research: 'glasswork' },
  watchtower: { name: 'Watchtower', w: 1, h: 2, cost: { planks: 8, stone: 4 }, color: '#b0a08a', roof: '#6b5a3f', desc: 'Repels wolves, lifts mood.', chain: 'Vigil → wolves repelled', beds: 0, research: 'vigil' },
  beacon: { name: 'Beacon', w: 2, h: 2, cost: { bricks: 10, planks: 8 }, color: '#ffd98a', roof: '#c98f3d', desc: 'Light it and survive to dawn to win.', chain: 'Bricks + Planks → victory light', beds: 0, research: 'beaconLore' },
};
export const BUILD_ORDER = ['cabin', 'farm', 'kitchen', 'smokehouse', 'workshop', 'storage', 'well', 'study', 'herbalist', 'bathhouse', 'kiln', 'greenhouse', 'watchtower', 'beacon'];
export const DECREES = {
  festival: { name: 'Hearth Festival', good: '+14 mood', cost: 'burns 2 Wood/day', desc: 'Songs at the hearth every dusk. Spirits soar — if the woodpile holds.' },
  rations: { name: 'Double Rations', good: 'meals restore +85', cost: 'appetites +15%', desc: 'Generous plates. Settlers eat heartily and hunger returns sooner.' },
  nightshift: { name: 'Night Shifts', good: '+25% work speed', cost: 'rest drains +30%', desc: 'Lantern-lit labour after dark. Everything finishes sooner; everyone tires faster.' },
};
export const ERAS = [
  { name: 'Camp', at: 0 },
  { name: 'Hamlet', at: 300 },
  { name: 'Village', at: 650 },
  { name: 'Hollow Town', at: 1050 },
];
export function colonyScore(state) {
  const built = state.buildings.filter((b) => b.built).length;
  const research = Object.values(state.researchDone).filter(Boolean).length;
  const objectives = OBJECTIVES.filter((o) => o.check(state)).length;
  const alive = state.colonists.filter((c) => c.alive).length;
  return Math.round(built * 16 + state.stats.buildingsBuilt * 10 + alive * 18 + Math.floor(state.resources.meals) * 2 + research * 45 + objectives * 28 + state.day * 4 + state.stats.mealsCooked);
}
export function colonyEra(state) {
  const score = colonyScore(state);
  let era = ERAS[0];
  for (const e of ERAS) if (score >= e.at) era = e;
  const next = ERAS[ERAS.indexOf(era) + 1] || null;
  return { name: era.name, score, next, progress: next ? Math.min(1, (score - era.at) / (next.at - era.at)) : 1 };
}
export const RESEARCH = {
  masonry: { name: 'Masonry', cost: 30, unlocks: 'Kiln' },
  glasswork: { name: 'Glasswork', cost: 50, unlocks: 'Greenhouse' },
  vigil: { name: 'Vigil', cost: 40, unlocks: 'Watchtower' },
  beaconLore: { name: 'Beacon Lore', cost: 80, unlocks: 'Beacon' },
};
export const TRAITS = {
  sturdy: { name: 'Sturdy', desc: 'Builds 30% faster', skill: 'build', mult: 1.3 },
  hearty: { name: 'Hearty', desc: 'Hunger drains 25% slower', skill: null, mult: 1 },
  greenThumb: { name: 'Green Thumb', desc: 'Grows and harvests 30% faster', skill: 'grow', mult: 1.3 },
  swift: { name: 'Swift', desc: 'Walks 25% faster', skill: null, mult: 1 },
  bookish: { name: 'Bookish', desc: 'Researches 35% faster', skill: 'research', mult: 1.35 },
  gentle: { name: 'Gentle', desc: 'Medicine restores +50 health', skill: 'heal', mult: 1.3 },
  hardy: { name: 'Hardy', desc: 'Mood +6, weathers hardship', skill: null, mult: 1 },
};
export const COLONIST_DEFS = [
  { name: 'Wren', color: '#e8b04a', trait: 'sturdy', skills: { build: 7, grow: 4, cook: 3, craft: 5, research: 4, heal: 3 } },
  { name: 'Bram', color: '#7ab5d6', trait: 'hearty', skills: { build: 5, grow: 6, cook: 4, craft: 6, research: 3, heal: 4 } },
  { name: 'Sella', color: '#e07a9a', trait: 'greenThumb', skills: { build: 4, grow: 7, cook: 8, craft: 3, research: 5, heal: 6 } },
  { name: 'Odo', color: '#9ad17a', trait: 'swift', skills: { build: 8, grow: 3, cook: 3, craft: 7, research: 3, heal: 3 } },
  { name: 'Mira', color: '#b49ae0', trait: 'bookish', skills: { build: 3, grow: 5, cook: 5, craft: 4, research: 9, heal: 5 } },
  { name: 'Fen', color: '#f0e0a0', trait: 'gentle', skills: { build: 4, grow: 8, cook: 4, craft: 3, research: 4, heal: 8 } },
];
export function traitSkillMult(c, skill) {
  const t = TRAITS[c.trait];
  return t && t.skill === skill ? t.mult : 1;
}
export const JOB_FOCUSES = ['any', 'build', 'grow', 'cook', 'craft', 'research', 'heal'];
export const OBJECTIVES = [
  { id: 'farms', text: 'Build 3 Farm Plots', check: (s) => countBuildings(s, 'farm') >= 3 },
  { id: 'kitchen', text: 'Build a Kitchen', check: (s) => countBuildings(s, 'kitchen') >= 1 },
  { id: 'meals', text: 'Store 8 Meals', check: (s) => s.resources.meals >= 8 },
  { id: 'study', text: 'Build a Study Nook', check: (s) => countBuildings(s, 'study') >= 1 },
  { id: 'masonry', text: 'Research Masonry (30)', check: (s) => s.researchDone.masonry },
  { id: 'beds', text: 'Beds for everyone', check: (s) => totalBeds(s) >= aliveColonists(s).length },
  { id: 'winter', text: 'Survive a Winter day', check: (s) => s.survivedWinter },
  { id: 'beacon', text: 'Build the Beacon', check: (s) => countBuildings(s, 'beacon') >= 1 },
];
export function countBuildings(state, type) { return state.buildings.filter((b) => b.type === type && b.built).length; }
export function totalBeds(state) { return state.buildings.filter((b) => b.built).reduce((n, b) => n + (BUILDINGS[b.type].beds || 0), 0); }
export function aliveColonists(state) { return state.colonists.filter((c) => c.alive); }
export function costText(cost) { const p = Object.entries(cost).map(([k, v]) => `${v} ${RESOURCE_LABELS[k]}`); return p.length ? p.join(' + ') : 'Free'; }
export function canAfford(state, cost) { return Object.entries(cost).every(([k, v]) => state.resources[k] >= v); }
export function payCost(state, cost) { for (const [k, v] of Object.entries(cost)) state.resources[k] -= v; }
export function refundCost(state, cost) { for (const [k, v] of Object.entries(cost)) state.resources[k] += v; }
