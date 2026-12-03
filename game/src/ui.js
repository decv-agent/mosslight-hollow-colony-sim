// DOM interface: resource bar, clock, objectives, colonist roster, inspector, build menu and popups.
import { BUILDINGS, BUILD_ORDER, DECREES, JOB_FOCUSES, OBJECTIVES, RESOURCE_KEYS, RESOURCE_LABELS, TRAITS, WIN_DAY, canAfford, colonyEra, costText, totalBeds } from './config.js';
import { nextResearch } from './production.js';
import { clockText, goalProgress, season } from './world.js';
export function createUI(state, callbacks) {
  const els = {
    resources: document.getElementById('resources'), dayLabel: document.getElementById('dayLabel'), seasonLabel: document.getElementById('seasonLabel'),
    objectives: document.getElementById('objectives'), decrees: document.getElementById('decrees'), roster: document.getElementById('roster'), inspector: document.getElementById('inspector'),
    eventLog: document.getElementById('eventLog'), buildBar: document.getElementById('buildBar'), buildPopup: document.getElementById('buildPopup'),
    hintBar: document.getElementById('hintBar'), goalText: document.getElementById('goalText'), goalProgress: document.querySelector('#goalProgress i'), popText: document.getElementById('popText'),
  };
  buildMenu(state, els, callbacks);
  return { els, update: (ui) => updateUI(state, els, ui, callbacks), showBuildPopup: (type) => showBuildPopup(state, els, type), hideBuildPopup: () => els.buildPopup.classList.add('hidden') };
}
export function buildMenu(state, els, callbacks) {
  els.buildBar.innerHTML = '';
  for (const type of BUILD_ORDER) {
    const def = BUILDINGS[type];
    const btn = document.createElement('button');
    btn.className = 'buildBtn'; btn.dataset.type = type;
    btn.innerHTML = `${def.name}<small>${costText(def.cost)}${def.research ? ' · research' : ''}</small>`;
    btn.addEventListener('click', () => callbacks.onBuildSelect(type));
    els.buildBar.appendChild(btn);
  }
}
export function refreshBuildMenu(state, els, ui) {
  for (const btn of els.buildBar.children) {
    const def = BUILDINGS[btn.dataset.type];
    const locked = def.research && !state.researchDone[def.research];
    btn.classList.toggle('locked', !!locked);
    btn.classList.toggle('active', ui.placement === btn.dataset.type);
    btn.disabled = false;
    btn.title = locked ? `Research ${def.research} first` : def.desc;
  }
}
export function showBuildPopup(state, els, type) {
  const def = BUILDINGS[type];
  const locked = def.research && !state.researchDone[def.research];
  els.buildPopup.innerHTML = `<h3>Build: ${def.name}</h3><p>${def.desc}</p><p class="chain">Chain: ${def.chain}</p><p class="cost">Cost: ${costText(def.cost)}</p><p>${locked ? `Locked — research ${def.research} at a Study Nook.` : canAfford(state, def.cost) ? 'Click a green tile on the map to place it. Esc cancels.' : 'Not enough resources yet — harvest more first.'}</p>`;
  els.buildPopup.classList.remove('hidden');
}
export function updateUI(state, els, ui, callbacks) {
  els.resources.innerHTML = RESOURCE_KEYS.map((k) => `<span class="res${isLow(state, k) ? ' low' : ''}">${RESOURCE_LABELS[k]} <b>${Math.floor(state.resources[k])}</b></span>`).join('');
  els.dayLabel.textContent = `Day ${state.day} · ${clockText(state)}`;
  const nr = nextResearch(state);
  const era = colonyEra(state);
  els.seasonLabel.textContent = `${season(state).name} · ${season(state).temp} · ${era.name} · Score ${era.score}${nr ? ` · Next: ${nr.name} ${Math.floor(state.resources.research)}/${nr.cost}` : ' · All research done'}`;
  els.objectives.innerHTML = OBJECTIVES.map((o) => `<div class="${o.check(state) ? 'done' : ''}">${o.check(state) ? '✓' : '○'} ${o.text}</div>`).join('') + `<div class="eraLine">Era: <b>${era.name}</b> · Score <b>${era.score}</b>${era.next ? ` · next ${era.next.name} at ${era.next.at}` : ' · highest era'}</div><div class="eraBar"><i style="width:${Math.round(era.progress * 100)}%"></i></div>`;
  updateDecrees(state, els, callbacks);
  els.roster.innerHTML = state.colonists.map((c) => colonistCard(c, ui)).join('');
  for (const card of els.roster.children) card.addEventListener('click', () => callbacks.onSelectColonist(Number(card.dataset.id)));
  els.eventLog.innerHTML = state.log.slice(0, 4).map((l) => `<div>${escapeHtml(l)}</div>`).join('');
  els.goalProgress.style.width = `${Math.round(goalProgress(state) * 100)}%`;
  els.goalText.textContent = state.won ? 'Goal complete: the Beacon burns!' : `Goal: Beacon + dawn · Day ${state.day}/${WIN_DAY}`;
  const alive = state.colonists.filter((c) => c.alive).length;
  els.popText.textContent = `Pop ${alive} · Beds ${totalBeds(state)} · Meals ${Math.floor(state.resources.meals)} · ${era.name} ${era.score}`;
  updateInspector(state, els, ui, callbacks);
  refreshBuildMenu(state, els, ui);
  updateSpeedButtons(state);
  updateHint(state, els, ui);
}
export function isLow(state, key) {
  if (key === 'meals') return state.resources.meals < 4;
  if (key === 'wood') return state.resources.wood < 6;
  if (key === 'medicine') return state.colonists.some((c) => c.sick) && state.resources.medicine < 1;
  return false;
}
export function updateDecrees(state, els, callbacks) {
  if (!els.decrees) return;
  els.decrees.innerHTML = Object.entries(DECREES).map(([key, d]) => `<button class="decree${state.decrees[key] ? ' on' : ''}" data-decree="${key}" title="${d.desc}"><span>${d.name}</span><small>${d.good} · ${d.cost}</small><b>${state.decrees[key] ? 'ON' : 'OFF'}</b></button>`).join('');
  for (const btn of els.decrees.querySelectorAll('[data-decree]')) btn.addEventListener('click', () => callbacks.onToggleDecree(btn.dataset.decree));
}
export function colonistCard(c, ui) {
  if (!c.alive) return `<div class="colonistCard" data-id="${c.id}"><span class="nm">${c.name}</span><br>Lost</div>`;
  const bar = (v, color) => `<div class="bar"><i style="width:${Math.round(v)}%;background:${color}"></i></div>`;
  const trait = TRAITS[c.trait] ? TRAITS[c.trait].name : '';
  return `<div class="colonistCard${ui.selectedColonistId === c.id ? ' selected' : ''}" data-id="${c.id}"><span class="nm" style="color:${c.color}">${c.name}</span> <span class="trait">${trait}</span> ${c.sick ? '· Sick' : ''}<br>${escapeHtml(c.thought || 'Working')}${bar(c.hunger, '#e8a33d')}${bar(c.rest, '#7ab5d6')}${bar(c.mood, '#9fd49a')}</div>`;
}
export function updateInspector(state, els, ui, callbacks) {
  const c = state.colonists.find((x) => x.id === ui.selectedColonistId);
  if (c) {
    const skills = Object.entries(c.skills).map(([k, v]) => `${k} ${v}`).join(' · ');
    const trait = TRAITS[c.trait];
    els.inspector.innerHTML = `<b style="color:${c.color}">${c.name}</b> — ${escapeHtml(c.thought || '')}<br>Hunger ${Math.round(c.hunger)} · Rest ${Math.round(c.rest)} · Mood ${Math.round(c.mood)} · Health ${Math.round(c.health)}${c.sick ? ' · SICK' : ''}<br><small>Trait: ${trait ? `${trait.name} — ${trait.desc}` : '—'}<br>${skills}</small><br>Job focus:<div class="jobBtns">${JOB_FOCUSES.map((j) => `<button data-job="${j}" class="${c.focus === j ? 'active' : ''}">${j}</button>`).join('')}</div>`;
    for (const btn of els.inspector.querySelectorAll('[data-job]')) btn.addEventListener('click', () => callbacks.onSetFocus(c.id, btn.dataset.job));
    return;
  }
  const b = state.buildings.find((x) => x.id === ui.selectedBuildingId);
  if (b) {
    const def = BUILDINGS[b.type];
    els.inspector.innerHTML = `<b>${def.name}</b>${b.built ? '' : ` — building ${Math.round(b.progress * 100)}%`}${b.damaged ? ' — DAMAGED' : ''}<br>${def.desc}<br>Chain: ${def.chain}<br>Cost: ${costText(def.cost)}${b.built ? '' : '<br><button id="btnCancelBlueprint">Cancel blueprint (refund)</button>'}`;
    const btn = document.getElementById('btnCancelBlueprint');
    if (btn) btn.addEventListener('click', () => callbacks.onCancelBlueprint(b.id));
    return;
  }
  if (ui.selectedTile) {
    els.inspector.innerHTML = `<b>Tile ${ui.selectedTile.x},${ui.selectedTile.y}</b><br>${escapeHtml(ui.selectedTileLabel || '')}<br><small>Pick a building below to build here, or click a colonist.</small>`;
    return;
  }
  els.inspector.textContent = 'Select a colonist, building or tile.';
}
export function updateSpeedButtons(state) {
  const map = { btnPause: state.paused || state.speed === 0, btnPlay: !state.paused && state.speed === 1, btnFast: !state.paused && state.speed === 3, btnVeryFast: !state.paused && state.speed === 6 };
  for (const [id, active] of Object.entries(map)) { const el = document.getElementById(id); if (el) el.classList.toggle('active', !!active); }
}
export function updateHint(state, els, ui) {
  let text = 'Click a colonist or tile. Pick a building below, then click the map to place it.';
  if (ui.placement) text = `Placing ${BUILDINGS[ui.placement].name}: click a green tile. Esc or right-click cancels.`;
  else if (state.resources.meals < 4) text = 'Meals are low! Build farms + a kitchen, and gather berries.';
  else if (totalBeds(state) < state.colonists.filter((c) => c.alive).length) text = 'Not enough beds — build another Cabin so everyone rests well.';
  else if (!state.researchDone.masonry) text = 'Build a Study Nook and research Masonry to unlock the Kiln.';
  els.hintBar.textContent = text;
}
export function showEventModal(event, onChoice) {
  const overlay = document.getElementById('eventOverlay');
  document.getElementById('eventTitle').textContent = event.title;
  document.getElementById('eventText').textContent = event.text;
  const box = document.getElementById('eventChoices');
  box.innerHTML = '';
  event.choices.forEach((choice, i) => {
    const btn = document.createElement('button');
    btn.textContent = choice.label;
    btn.addEventListener('click', () => { overlay.classList.add('hidden'); onChoice(i); });
    box.appendChild(btn);
  });
  overlay.classList.remove('hidden');
}
export function showEndModal(state, onRestart, onContinue) {
  const overlay = document.getElementById('endOverlay');
  document.getElementById('endTitle').textContent = state.won ? 'The Hollow Endures!' : 'The Hollow Falls';
  document.getElementById('endText').textContent = state.won
    ? `Beacon lit on Day ${state.beaconLitDay}. Survived ${state.day} days · ${state.stats.buildingsBuilt} buildings built · ${state.stats.mealsCooked} meals cooked · ${state.colonists.filter((c) => c.alive).length} settlers thriving.`
    : `The settlement lasted ${state.day} days. Buildings built: ${state.stats.buildingsBuilt}. Meals cooked: ${state.stats.mealsCooked}. Try more beds, stored meals and a watchtower next time.`;
  document.getElementById('btnRestart').onclick = () => { overlay.classList.add('hidden'); onRestart(); };
  document.getElementById('btnContinue').onclick = () => { overlay.classList.add('hidden'); onContinue(); };
  overlay.classList.remove('hidden');
}
export function escapeHtml(s) { return String(s).replace(/[&<>"']/g, (ch) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch])); }
