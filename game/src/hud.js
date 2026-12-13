import { CONFIG } from './config.js';

export function updateHUD(state) {
  const status = document.getElementById('hud-status');
  if (status) {
    const wardens = state.units.filter(u => u.team === 0 && u.hp > 0).length;
    const husks = state.units.filter(u => u.team === 1 && u.hp > 0).length;
    status.innerText = `TURN ${state.turn} - WARDENS ${wardens}/5 - HUSKS ${husks}/${state.initialHusks} - ${state.mapName}`;
  }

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
        marker.style.fontSize = '9px';
        marker.innerText = 'NOW';
        node.appendChild(marker);
      }
      node.innerText = u.badge;
      container.appendChild(node);
    });
  }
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
    <div style="font-weight:bold; font-size:14px; margin-bottom:4px;">
      ${preview.attacker.name} &rarr; ${preview.defender.name}
    </div>
    <div style="font-size: 13px;">
      DMG: <span style="color:#facc15">${preview.dmg}</span> | 
      HIT: <span style="color:#2dd4bf">${preview.hit}%</span>
    </div>
    ${preview.counter !== null ? `<div style="font-size: 13px; color:#f87171;">Counter: ${preview.counter}</div>` : ''}
    <div style="font-size:11px; color:#a0aec0; margin-top:4px;">${preview.notes || ''}</div>
  `;
}
