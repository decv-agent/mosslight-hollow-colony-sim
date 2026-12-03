// Mosslight Hollow boot and main loop: simulation, rendering, interface, events and screenshot mode.
import { createAudio } from './audio.js';
import { createColonists, updateColonists } from './colonists.js';
import { applyEventChoice, rollDawnEvent } from './events.js';
import { createInput } from './input.js';
import { applyDecreeUpkeep, hearthWarmth, updateCrops } from './production.js';
import { createRandom } from './random.js';
import { createRenderer } from './render.js';
import { stageShot } from './shots.js';
import { createUI, showEndModal, showEventModal } from './ui.js';
import { advanceClock, addLog, cancelBlueprint, canPlace, createWorld, placeBlueprint, updateEffects } from './world.js';
const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
const seedParam = Number.parseInt(params.get('seed') ?? '', 10);
const seed = Number.isInteger(seedParam) ? seedParam : 20261203;
let state = createWorld(createRandom(seed));
createColonists(state);
const ui = { placement: null, placementOk: false, hoverTile: null, selectedColonistId: 0, selectedBuildingId: 0, selectedTile: null, selectedTileLabel: '' };
const canvas = document.getElementById('game');
const renderer = createRenderer(canvas);
const audio = createAudio();
const statusEl = document.getElementById('status');
let endShown = false;
const callbacks = {
  onBuildSelect(type) {
    ui.placement = type; ui.selectedBuildingId = 0;
    const check = canPlace(state, type, ui.hoverTile ? ui.hoverTile.x : 12, ui.hoverTile ? ui.hoverTile.y : 11);
    ui.placementOk = check.ok;
    uiApi.showBuildPopup(type);
    audio.click();
    announce(`Build menu: ${type} selected. Click the map to place it.`);
  },
  onPlace(type, x, y) {
    const result = placeBlueprint(state, type, x, y);
    if (result.ok) { audio.place(); ui.selectedBuildingId = result.building.id; ui.placement = null; uiApi.hideBuildPopup(); announce(`${type} blueprint placed.`); }
    else { audio.error(); announce(result.reason); }
  },
  onCancelPlacement() { ui.placement = null; uiApi.hideBuildPopup(); },
  onSelectColonist(id) { ui.selectedColonistId = id; ui.selectedBuildingId = 0; ui.selectedTile = null; audio.click(); },
  onSelectBuilding(id) { ui.selectedBuildingId = id; ui.selectedColonistId = 0; ui.selectedTile = null; audio.click(); },
  onSelectTile(tile, label) { ui.selectedTile = tile; ui.selectedTileLabel = label; ui.selectedColonistId = 0; ui.selectedBuildingId = 0; },
  onSetFocus(id, job) { const c = state.colonists.find((x) => x.id === id); if (c) { c.focus = job; c.task = null; addLog(state, `${c.name} now focuses on ${job}.`); audio.click(); } },
  onToggleDecree(key) { state.decrees[key] = !state.decrees[key]; addLog(state, `Decree ${key} ${state.decrees[key] ? 'enacted' : 'lifted'}.`); audio.click(); announce(`Decree ${key} ${state.decrees[key] ? 'on' : 'off'}.`); },
  onCancelBlueprint(id) { cancelBlueprint(state, id); ui.selectedBuildingId = 0; audio.click(); },
  onTogglePause() { state.paused = !state.paused; announce(state.paused ? 'Paused.' : 'Playing.'); },
  onSetSpeed(speed) { state.speed = speed; state.paused = false; },
  onToggleHelp() { document.getElementById('helpOverlay').classList.toggle('hidden'); },
};
const uiApi = createUI(state, callbacks);
createInput(canvas, state, ui, callbacks);
document.getElementById('btnPause').addEventListener('click', callbacks.onTogglePause);
document.getElementById('btnPlay').addEventListener('click', () => callbacks.onSetSpeed(1));
document.getElementById('btnFast').addEventListener('click', () => callbacks.onSetSpeed(3));
document.getElementById('btnVeryFast').addEventListener('click', () => callbacks.onSetSpeed(6));
document.getElementById('btnHelp').addEventListener('click', callbacks.onToggleHelp);
document.getElementById('btnCloseHelp').addEventListener('click', callbacks.onToggleHelp);
document.getElementById('btnSound').addEventListener('click', () => { const muted = audio.toggleMute(); document.getElementById('btnSound').textContent = muted ? '×' : '♪'; });
function announce(message) { statusEl.textContent = message; }
function simulationStep(dt) {
  if (state.gameOver && !state.continued) return;
  advanceClock(state, dt);
  if (state.day !== state.lastDawnDay) {
    state.lastDawnDay = state.day;
    applyDecreeUpkeep(state);
    const event = rollDawnEvent(state);
    if (event && !shot) { state.paused = true; audio.event(); showEventModal(event, (index) => { applyEventChoice(state, event, index); state.paused = false; }); }
    else if (event) applyEventChoice(state, event, 0);
  }
  updateCrops(state, dt);
  const warm = hearthWarmth(state, dt);
  updateColonists(state, dt, warm);
  updateEffects(state, dt);
  if (state.gameOver && !endShown && !shot) {
    endShown = true;
    showEndModal(state, restartGame, () => { state.continued = true; state.gameOver = false; endShown = false; });
  }
}
function restartGame() {
  state = createWorld(createRandom(seed + Math.floor(Math.random() * 100000)));
  createColonists(state);
  endShown = false;
  ui.placement = null; ui.selectedColonistId = 0; ui.selectedBuildingId = 0;
  announce('New hollow founded.');
}
function runShot(name) {
  stageShot(name, state, ui, simulationStep);
  if (ui.placement) uiApi.showBuildPopup(ui.placement);
  let painted = 0;
  function paint() {
    renderer.draw(state, ui);
    uiApi.update(ui);
    painted += 1;
    if (painted < 3) requestAnimationFrame(paint);
    else window.__shotReady = true;
  }
  requestAnimationFrame(paint);
}
function runGame() {
  let last = performance.now();
  let accumulator = 0;
  function frame(now) {
    requestAnimationFrame(frame);
    const frameDt = Math.min(0.25, (now - last) / 1000);
    last = now;
    if (!state.paused) {
      accumulator += frameDt * state.speed;
      const step = 1 / 30;
      let guard = 0;
      while (accumulator >= step && guard++ < 40) { simulationStep(step); accumulator -= step; }
    }
    renderer.draw(state, ui);
    uiApi.update(ui);
  }
  announce('Mosslight Hollow. Build farms and a kitchen, keep everyone fed and rested, raise the Beacon.');
  requestAnimationFrame(frame);
}
if (shot) runShot(shot);
else runGame();
