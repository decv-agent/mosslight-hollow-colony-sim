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
  hearth: { name: 'Hearth Hall', w: 2, h: 2, cost: {}, color: '#e08a3c', roof: '#8a4a2b', desc: 'Warm heart of the hollow. Burns wood in winter.', beds: 0, fixed: true },
  cabin: { name: 'Cabin', w: 2, h: 2, cost: { wood: 12 }, color: '#a9743f', roof: '#6e4525', desc: 'Two warm beds. Rest restores mood.', beds: 2 },
  farm: { name: 'Farm Plot', w: 1, h: 1, cost: { wood: 2 }, color: '#7fae4c', roof: '#5d8a35', desc: 'Grows wheat. Dormant in winter.', beds: 0, soil: true },
  kitchen: { name: 'Kitchen', w: 2, h: 2, cost: { wood: 10, stone: 4 }, color: '#d98a4a', roof: '#9c4a2e', desc: 'Cooks wheat + berries into meals.', beds: 0 },
  workshop: { name: 'Workshop', w: 2, h: 2, cost: { wood: 14, stone: 6 }, color: '#8f9aa3', roof: '#54616c', desc: 'Saws wood into planks.', beds: 0 },
  storage: { name: 'Storage Shed', w: 2, h: 1, cost: { wood: 6 }, color: '#c2a15c', roof: '#8a6d35', desc: 'Haulers deposit harvests here.', beds: 0 },
  well: { name: 'Well', w: 1, h: 1, cost: { stone: 4 }, color: '#6fb7d6', roof: '#3f7d99', desc: 'Drinking lifts mood nearby.', beds: 0 },
  study: { name: 'Study Nook', w: 2, h: 2, cost: { wood: 10, planks: 2 }, color: '#9a86c8', roof: '#5f4f8a', desc: 'Research unlocks new buildings.', beds: 0 },
  herbalist: { name: 'Herbalist Hut', w: 2, h: 2, cost: { wood: 8, herbs: 3 }, color: '#6fbf73', roof: '#3f7d4a', desc: 'Brews herbs into medicine.', beds: 0 },
  kiln: { name: 'Kiln', w: 2, h: 2, cost: { stone: 8, wood: 4 }, color: '#c46a4a', roof: '#7d3b28', desc: 'Fires stone into bricks.', beds: 0, research: 'masonry' },
  greenhouse: { name: 'Greenhouse', w: 2, h: 2, cost: { planks: 6, bricks: 4 }, color: '#a8e0b8', roof: '#5da87a', desc: 'Farms through winter.', beds: 0, research: 'glasswork' },
  watchtower: { name: 'Watchtower', w: 1, h: 2, cost: { planks: 8, stone: 4 }, color: '#b0a08a', roof: '#6b5a3f', desc: 'Repels wolves, lifts mood.', beds: 0, research: 'vigil' },
  beacon: { name: 'Beacon', w: 2, h: 2, cost: { bricks: 10, planks: 8 }, color: '#ffd98a', roof: '#c98f3d', desc: 'Light it and survive to dawn to win.', beds: 0, research: 'beaconLore' },
};
export const BUILD_ORDER = ['cabin', 'farm', 'kitchen', 'workshop', 'storage', 'well', 'study', 'herbalist', 'kiln', 'greenhouse', 'watchtower', 'beacon'];
export const RESEARCH = {
  masonry: { name: 'Masonry', cost: 30, unlocks: 'Kiln' },
  glasswork: { name: 'Glasswork', cost: 50, unlocks: 'Greenhouse' },
  vigil: { name: 'Vigil', cost: 40, unlocks: 'Watchtower' },
  beaconLore: { name: 'Beacon Lore', cost: 80, unlocks: 'Beacon' },
};
export const COLONIST_DEFS = [
  { name: 'Wren', color: '#e8b04a', skills: { build: 7, grow: 4, cook: 3, craft: 5, research: 4, heal: 3 } },
  { name: 'Bram', color: '#7ab5d6', skills: { build: 5, grow: 6, cook: 4, craft: 6, research: 3, heal: 4 } },
  { name: 'Sella', color: '#e07a9a', skills: { build: 4, grow: 7, cook: 8, craft: 3, research: 5, heal: 6 } },
  { name: 'Odo', color: '#9ad17a', skills: { build: 8, grow: 3, cook: 3, craft: 7, research: 3, heal: 3 } },
  { name: 'Mira', color: '#b49ae0', skills: { build: 3, grow: 5, cook: 5, craft: 4, research: 9, heal: 5 } },
  { name: 'Fen', color: '#f0e0a0', skills: { build: 4, grow: 8, cook: 4, craft: 3, research: 4, heal: 8 } },
];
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
