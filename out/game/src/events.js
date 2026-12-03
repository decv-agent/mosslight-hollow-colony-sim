// Daily events: rain, storms, wolves, sickness, wanderers and trader choices with visible stakes.
import { totalBeds } from './config.js';
import { addWanderer } from './colonists.js';
import { addLog, findBuilding, isWinter, spawnFloater } from './world.js';
export function rollDawnEvent(state) {
  state.rainToday = false; state.stormToday = false;
  if (state.day <= 1) return null;
  const r = state.random();
  const alive = state.colonists.filter((c) => c.alive);
  if (r < 0.16) { state.rainToday = true; addLog(state, 'Rain today — crops grow faster, moods dip.'); return { title: 'Rain over the hollow', text: 'Crops grow faster today. Colonists grumble but work on.', choices: [{ label: 'Work through it', apply: () => {} }] }; }
  if (r < 0.30 && state.day > 3) {
    state.stormToday = true;
    const built = state.buildings.filter((b) => b.built && b.type !== 'hearth');
    if (built.length) { const b = built[Math.floor(state.random() * built.length)]; b.damaged = true; addLog(state, `Storm damages the ${b.type}! Repair it soon.`); return { title: 'Storm damage', text: `Wind tears at the ${b.type}. It stops working until repaired.`, choices: [{ label: 'Repair at once', apply: () => {} }] }; }
  }
  if (r < 0.42 && state.day > 4) {
    if (findBuilding(state, 'watchtower')) { addLog(state, 'Wolves circle — the watchtower drives them off.'); return { title: 'Wolves repelled', text: 'The watchtower bell scatters the pack. No losses.', choices: [{ label: 'Good watch', apply: () => {} }] }; }
    const stolen = Math.min(3, state.resources.meals);
    state.resources.meals -= stolen;
    if (alive.length) alive[0].health = Math.max(10, alive[0].health - 12);
    addLog(state, `Wolves raid the stores — ${stolen} meals lost! Build a watchtower.`);
    return { title: 'Wolf raid', text: `Wolves steal ${stolen} meals and scratch ${alive[0] ? alive[0].name : 'a settler'}. A watchtower would stop this.`, choices: [{ label: 'Drive them off', apply: () => {} }] };
  }
  if (r < 0.54 && alive.length) {
    const c = alive[Math.floor(state.random() * alive.length)];
    c.sick = true; addLog(state, `${c.name} falls sick. Medicine will help.`);
    return { title: 'Sickness', text: `${c.name} is feverish. Brew medicine at a Herbalist Hut or watch health fall.`, choices: [{ label: 'Tend them', apply: () => {} }] };
  }
  if (r < 0.66 && totalBeds(state) > alive.length && state.resources.meals >= 5 && alive.length < 9) {
    return { title: 'A wanderer arrives', text: 'A tired traveller asks to join. They will eat and need a bed, but bring strong hands.', choices: [
      { label: 'Welcome them', apply: (s) => addWanderer(s) },
      { label: 'Send them on', apply: (s) => addLog(s, 'The wanderer moves on.') },
    ] };
  }
  if (r < 0.78) {
    return { title: 'Trader at the gate', text: 'A trader offers 3 medicine for 10 wood, or 6 meals for 8 berries.', choices: [
      { label: '10 wood → 3 medicine', apply: (s) => { if (s.resources.wood >= 10) { s.resources.wood -= 10; s.resources.medicine += 3; addLog(s, 'Trade done: +3 medicine.'); } } },
      { label: '8 berries → 6 meals', apply: (s) => { if (s.resources.berries >= 8) { s.resources.berries -= 8; s.resources.meals += 6; addLog(s, 'Trade done: +6 meals.'); } } },
      { label: 'No trade', apply: () => {} },
    ] };
  }
  if (isWinter(state)) { addLog(state, 'Bitter cold. Keep the hearth fed with wood.'); return { title: 'Deep winter', text: 'Farms sleep. The hearth burns wood and stored meals matter most.', choices: [{ label: 'Endure', apply: () => {} }] }; }
  addLog(state, 'A quiet dawn. Berries ripen on the bushes.');
  for (const t of state.tiles) if (t.kind === 'berry' && t.amount < 2) t.amount = 2;
  return null;
}
export function applyEventChoice(state, event, index) {
  if (!event || !event.choices[index]) return;
  event.choices[index].apply(state);
  spawnFloater(state, 480, 100, event.title, '#ffe9b0');
}
