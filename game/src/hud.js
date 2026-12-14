export function updateHUD(state) {
  const status = document.getElementById('hud-status');
  if (status) {
    const wardens = state.units.filter(u => u.team === 0 && u.hp > 0).length;
    const husks = state.units.filter(u => u.team === 1 && u.hp > 0).length;
    status.innerText = `TURN ${state.turn} - WARDENS ${wardens}/5 - HUSKS ${husks}/${state.initialHusks || 6} - ${state.mapName || 'The Shallows'}`;
  }

  const container = document.getElementById('turn-order-container');
  if (container) {
    container.innerHTML = '';
    const activeUnit = state.turnMgr ? state.turnMgr.getActiveUnit() : null;
    const order = state.turnMgr ? state.turnMgr.order : state.units;
    order.forEach((u, i) => {
      const node = document.createElement('div');
      const isEnemy = u.team === 1;
      const isActive = u === activeUnit;
      const isActed = u.acted;

      node.style.width = '26px';
      node.style.height = '26px';
      node.style.borderRadius = '4px';
      node.style.backgroundColor = isEnemy ? '#991b1b' : '#0f766e';
      node.style.border = isActive ? '2px solid #facc15' : (isEnemy ? '1px solid #f43f5e' : '1px solid #2dd4bf');
      node.style.color = '#fff';
      node.style.fontWeight = 'bold';
      node.style.display = 'flex';
      node.style.alignItems = 'center';
      node.style.justifyContent = 'center';
      node.style.fontSize = '12px';
      node.style.position = 'relative';
      node.style.opacity = isActed ? '0.4' : '1.0';

      if (isActive) {
        const marker = document.createElement('div');
        marker.style.position = 'absolute';
        marker.style.top = '-14px';
        marker.style.fontSize = '8px';
        marker.style.color = '#facc15';
        marker.style.fontWeight = 'bold';
        marker.innerText = 'NOW';
        node.appendChild(marker);
      }
      node.innerText = (u.badge || u.type || 'u')[0].toUpperCase();
      node.title = `${u.name || u.type} (HP: ${u.hp})`;
      container.appendChild(node);
    });
  }

  // Update active/selected unit card & terrain note in sidebar
  const unitPanel = document.getElementById('unit-panel');
  const unitContent = document.getElementById('unit-content');
  const target = state.selectedUnit || (state.turnMgr ? state.turnMgr.getActiveUnit() : null);
  
  if (unitPanel && unitContent) {
    if (target) {
      unitPanel.style.display = 'block';
      const maxHp = target.maxHp || (target.team === 0 ? 20 : 15);
      const classDisplayName = (target.name || target.type || 'Unit').toUpperCase();
      const teamName = target.team === 0 ? 'Warden' : 'Husk';
      
      // Determine terrain under unit
      let terrainName = 'Plain';
      if (state.map && state.map.data && state.map.data[target.y] && state.map.data[target.y][target.x] !== undefined) {
        const tCode = state.map.data[target.y][target.x];
        terrainName = ['Sea', 'Shallow', 'Plain', 'Forest (+cover)', 'Hill (+range)', 'Shrine (heal)', 'Rock'][tCode] || 'Plain';
      }

      unitContent.innerHTML = `
        <div style="display:flex; justify-content:space-between; margin-bottom:4px;">
          <span style="font-weight:bold; color:#2dd4bf;">${classDisplayName}</span>
          <span style="color:#94a3b8; font-size:11px;">[${teamName}]</span>
        </div>
        <div style="margin-bottom:4px;">HP: <span class="stat-val">${target.hp} / ${maxHp}</span></div>
        <div style="display:grid; grid-template-columns: 1fr 1fr; gap:4px; font-size:11px; margin-bottom:4px;">
          <div>ATK: <span class="stat-val">${target.atk || target.dmg || 5}</span></div>
          <div>DEF: <span class="stat-val">${target.def || 2}</span></div>
          <div>MOV: <span class="stat-val">${target.mov || target.move || 4}</span></div>
          <div>RNG: <span class="stat-val">${target.rng || target.range || 1}</span></div>
        </div>
        <div style="font-size:10px; color:#38bdf8;">Terrain: ${terrainName}</div>
      `;
    } else {
      unitPanel.style.display = 'none';
    }
  }

  // Compact CONTROLS box & ROSTER / objective line in sidebar empty gap
  let extraPanel = document.getElementById('controls-roster-panel');
  const sidebar = document.getElementById('sidebar');
  if (sidebar && !extraPanel) {
    extraPanel = document.createElement('div');
    extraPanel.id = 'controls-roster-panel';
    extraPanel.className = 'panel';
    const btnGroup = sidebar.querySelector('.btn-group');
    if (btnGroup) {
      sidebar.insertBefore(extraPanel, btnGroup);
    } else {
      sidebar.appendChild(extraPanel);
    }
  }
  if (extraPanel) {
    const wardens = state.units.filter(u => u.team === 0 && u.hp > 0).length;
    const husks = state.units.filter(u => u.team === 1 && u.hp > 0).length;
    extraPanel.innerHTML = `
      <h2 style="font-size:13px; margin-bottom:4px; color:#38bdf8;">🕹️ CONTROLS & ROSTER</h2>
      <div style="font-size:10px; color:#94a3b8; line-height:1.3; margin-bottom:6px;">
        <div>• Click unit: select</div>
        <div>• Blue tiles = Move</div>
        <div>• Orange tiles = Attack</div>
        <div>• Press <span class="stat-val">E</span> = End Turn</div>
      </div>
      <div style="font-size:10px; border-top:1px solid #3a506b; margin-top:4px; padding-top:4px;">
        <span style="color:#2dd4bf;">Wardens:</span> <span class="stat-val">${wardens}/5</span> | <span style="color:#f43f5e;">Husks:</span> <span class="stat-val">${husks}</span>
      </div>
    `;
  }
}

export function updatePreview(previewData) {
  const previewPanel = document.getElementById('preview-panel');
  const previewContent = document.getElementById('preview-content');
  if (!previewPanel || !previewContent) return;

  if (previewData) {
    previewPanel.style.display = 'block';
    const { attacker, defender, dmg, hit, notes } = previewData;
    const defHpAfter = Math.max(0, defender.hp - dmg);
    previewContent.innerHTML = `
      <div style="font-weight:bold; color:#f87171; margin-bottom:3px;">${attacker.type.toUpperCase()} vs ${defender.type.toUpperCase()}</div>
      <div style="display:flex; justify-content:space-between; margin-bottom:3px;">
        <span>DMG: <span class="stat-val">${dmg}</span></span>
        <span>HIT: <span class="stat-val">${hit}%</span></span>
      </div>
      <div style="margin-bottom:3px; font-size:10px; color:#94a3b8;">Terrain: ${notes || 'standard'}</div>
      <div>Target HP: <span class="stat-val">${defender.hp}</span> ➔ <span style="color:#f43f5e; font-weight:bold;">${defHpAfter}</span></div>
    `;
  } else {
    previewPanel.style.display = 'none';
  }
}
