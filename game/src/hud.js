import { CONFIG } from './config.js';
import { UNIT_TYPES } from './units.js';

export function updateHUD(state) {
  const status = document.getElementById('hud-status');
  if (status) {
    const wardens = state.units.filter(u => u.team === 0 && u.hp > 0).length;
    const husks = state.units.filter(u => u.team === 1 && u.hp > 0).length;
    status.innerText = `TURN ${state.turn} - WARDENS ${wardens}/5 - HUSKS ${husks}/${state.initialHusks} - ${state.mapName}`;
  }

  // Turn order bar
  const container = document.getElementById('turn-order-container');
  if (container) {
    container.innerHTML = '';
    const activeUnit = state.turnMgr.getActiveUnit();
    state.turnMgr.order.forEach((u, i) => {
      const node = document.createElement('div');
      node.className = `turn-node ${u.team === 1 ? 'enemy' : ''} ${u === activeUnit ? 'active' : ''} ${u.acted ? 'acted' : ''}`;
      if (u === activeUnit) {
        const marker = document.createElement('div');
        marker.style.position = 'absolute';
        marker.style.top = '-18px';
        marker.style.fontSize = '10px';
        marker.innerText = 'NOW';
        node.appendChild(marker);
      }
      node.innerText = u.type[0].toUpperCase();
      container.appendChild(node);
    });
  }
}

export function showBanner(text, duration = 2000) {
  const banner = document.getElementById('banner');
  if (!banner) return;
  banner.innerText = text;
  banner.classList.add('show');
  setTimeout(() => banner.classList.remove('show'), duration);
}

export function updatePreview(preview) {
  const panel = document.getElementById('preview-panel');
  const content = document.getElementById('preview-content');
  if (!preview) {
    panel.style.display = 'none';
    return;
  }
  panel.style.display = 'block';
  content.innerHTML = `
    <div style="font-weight:bold; font-size:15px; margin-bottom:4px;">
      ${preview.attacker.name} &rarr; ${preview.defender.name}
    </div>
    <div style="display:flex; justify-content:space-between;">
      <span>DMG:</span> <span style="color:#f1c40f">${preview.dmg}</span>
    </div>
    <div style="display:flex; justify-content:space-between;">
      <span>HIT:</span> <span style="color:#5bc0be">${preview.hit}%</span>
    </div>
    ${preview.counter !== null ? `
      <div style="display:flex; justify-content:space-between; border-top:1px solid #3a506b; margin-top:4px; padding-top:4px;">
        <span>Counter:</span> <span style="color:#e74c3c">${preview.counter}</span>
      </div>
    ` : ''}
    <div style="font-size:11px; color:#a0aec0; margin-top:6px;">
      ${preview.notes || ''}
    </div>
  `;
}
