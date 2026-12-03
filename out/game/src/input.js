// Input: mouse selection, building placement with live validity, and keyboard time controls.
import { TILE } from './config.js';
import { colonistAt } from './colonists.js';
import { describeTile, tileFromPixel } from './render.js';
import { buildingAt, canPlace } from './world.js';
export function createInput(canvas, state, ui, callbacks) {
  function toMap(event) {
    const rect = canvas.getBoundingClientRect();
    const scale = Math.min(rect.width / canvas.width, rect.height / canvas.height);
    const offsetX = (rect.width - canvas.width * scale) / 2;
    const offsetY = (rect.height - canvas.height * scale) / 2;
    const px = (event.clientX - rect.left - offsetX) / scale;
    const py = (event.clientY - rect.top - offsetY) / scale;
    return { px, py, tile: tileFromPixel(px, py) };
  }
  canvas.addEventListener('pointermove', (event) => {
    const { tile } = toMap(event);
    ui.hoverTile = tile;
    ui.placementOk = ui.placement ? canPlace(state, ui.placement, tile.x, tile.y).ok : false;
  });
  canvas.addEventListener('pointerdown', (event) => {
    const { px, py, tile } = toMap(event);
    if (event.button === 2) { callbacks.onCancelPlacement(); return; }
    if (ui.placement) { callbacks.onPlace(ui.placement, tile.x, tile.y); return; }
    const c = colonistAt(state, px, py);
    if (c) { callbacks.onSelectColonist(c.id); return; }
    const b = buildingAt(state, tile.x, tile.y);
    if (b) { callbacks.onSelectBuilding(b.id); return; }
    callbacks.onSelectTile(tile, describeTile(state, tile.x, tile.y));
  });
  canvas.addEventListener('contextmenu', (event) => event.preventDefault());
  window.addEventListener('keydown', (event) => {
    if (event.code === 'Space') { callbacks.onTogglePause(); event.preventDefault(); }
    else if (event.code === 'Digit1') callbacks.onSetSpeed(1);
    else if (event.code === 'Digit2') callbacks.onSetSpeed(3);
    else if (event.code === 'Digit3') callbacks.onSetSpeed(6);
    else if (event.code === 'Escape') callbacks.onCancelPlacement();
    else if (event.code === 'KeyH') callbacks.onToggleHelp();
    else if (event.code === 'KeyB') callbacks.onBuildSelect('cabin');
  });
  return { toMap };
}
export function clampTile(tile) { return { x: Math.max(0, Math.min(31, tile.x)), y: Math.max(0, Math.min(17, tile.y)) }; }
