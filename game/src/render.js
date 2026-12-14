import { CONFIG } from './config.js';

export function drawMap(ctx, mapData) {
  const s = CONFIG.TILE_SIZE;
  const boardWidth = mapData[0].length * s;
  const boardHeight = mapData.length * s;
  
  const availableWidth = CONFIG.CANVAS_WIDTH - 340;
  const offsetX = Math.max(10, (availableWidth - boardWidth) / 2);
  const offsetY = (CONFIG.CANVAS_HEIGHT - boardHeight) / 2;
  
  for (let y = 0; y < mapData.length; y++) {
    for (let x = 0; x < mapData[y].length; x++) {
      const type = mapData[y][x];
      const px = offsetX + x * s;
      const py = offsetY + y * s;
      
      ctx.fillStyle = [
        CONFIG.PALETTE.sea,
        CONFIG.PALETTE.seaShallow,
        CONFIG.PALETTE.slate,
        CONFIG.PALETTE.forest,
        CONFIG.PALETTE.hill,
        CONFIG.PALETTE.shrine,
        CONFIG.PALETTE.rock
      ][type] || CONFIG.PALETTE.slate;
      ctx.fillRect(px, py, s, s);
      
      ctx.strokeStyle = CONFIG.PALETTE.grid;
      ctx.lineWidth = 1;
      ctx.strokeRect(px, py, s, s);

      if (type === 0) {
        ctx.strokeStyle = 'rgba(56, 189, 248, 0.3)';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(px + 6, py + s - 12); 
        ctx.quadraticCurveTo(px + s/2, py + s - 18, px + s - 6, py + s - 12);
        ctx.stroke();
      } else if (type === 1) {
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.35)';
        ctx.lineWidth = 1.5;
        ctx.beginPath(); 
        ctx.arc(px + s/2, py + s/2, s/3, 0, Math.PI); 
        ctx.stroke();
        ctx.fillStyle = '#38bdf8';
        ctx.fillRect(px + s/2 - 2, py + s/3, 4, 4);
        ctx.fillRect(px + s/4, py + 2*s/3, 3, 3);
      } else if (type === 2) {
        ctx.fillStyle = 'rgba(110, 231, 183, 0.35)';
        ctx.fillRect(px + 10, py + 12, 3, 3);
        ctx.fillRect(px + s - 14, py + s - 14, 3, 3);
        ctx.fillRect(px + s/2 - 2, py + s/2 + 6, 3, 3);
      } else if (type === 3) {
        ctx.fillStyle = '#334155'; ctx.fillRect(px + s/3 - 2, py + s/2, 4, s/3);
        ctx.fillStyle = '#065f46';
        ctx.beginPath(); ctx.moveTo(px + s/3, py + 8); ctx.lineTo(px + 6, py + s/2 + 4); ctx.lineTo(px + 2*s/3 - 4, py + s/2 + 4); ctx.closePath(); ctx.fill();
        ctx.fillStyle = '#047857';
        ctx.beginPath(); ctx.moveTo(px + s/3, py + 14); ctx.lineTo(px + 10, py + s/2 + 8); ctx.lineTo(px + 2*s/3 - 6, py + s/2 + 8); ctx.closePath(); ctx.fill();
        ctx.fillStyle = '#334155'; ctx.fillRect(px + 2*s/3 - 2, py + s/3, 4, s/3);
        ctx.fillStyle = '#059669';
        ctx.beginPath(); ctx.moveTo(px + 2*s/3, py + 4); ctx.lineTo(px + s/3 + 4, py + s/2); ctx.lineTo(px + s - 4, py + s/2); ctx.closePath(); ctx.fill();
      } else if (type === 4) {
        ctx.strokeStyle = '#b45309'; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.ellipse(px + s/2, py + s/2 + 4, s/3 + 2, s/4, 0, 0, Math.PI * 2); ctx.stroke();
        ctx.strokeStyle = '#d97706';
        ctx.beginPath(); ctx.ellipse(px + s/2, py + s/2 - 2, s/4, s/5, 0, 0, Math.PI * 2); ctx.stroke();
        ctx.strokeStyle = '#f59e0b'; ctx.lineWidth = 1.5;
        ctx.beginPath(); ctx.moveTo(px + s/2, py + s/2 - 4); ctx.lineTo(px + s/2, py + 10); ctx.stroke();
        ctx.fillStyle = '#ef4444';
        ctx.beginPath(); ctx.moveTo(px + s/2, py + 10); ctx.lineTo(px + s/2 + 6, py + 13); ctx.lineTo(px + s/2, py + 16); ctx.closePath(); ctx.fill();
      } else if (type === 5) {
        ctx.strokeStyle = '#2dd4bf'; ctx.lineWidth = 1.5;
        ctx.beginPath(); ctx.arc(px + s/2, py + s/2, s/3, 0, Math.PI * 2); ctx.stroke();
        ctx.fillStyle = '#2dd4bf';
        ctx.beginPath(); ctx.arc(px + s/2, py + s/2, s/5, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = '#fff'; ctx.lineWidth = 2; ctx.strokeRect(px + s/2 - 6, py + s/2 - 6, 12, 12);
      } else if (type === 6) {
        ctx.fillStyle = '#475569';
        ctx.beginPath(); ctx.moveTo(px + 8, py + s - 6); ctx.lineTo(px + s/2 - 2, py + 8); ctx.lineTo(px + s - 8, py + s - 8); ctx.closePath(); ctx.fill();
        ctx.fillStyle = '#94a3b8';
        ctx.beginPath(); ctx.moveTo(px + s/2 - 2, py + 8); ctx.lineTo(px + s - 8, py + s - 8); ctx.lineTo(px + s/2 + 6, py + s - 4); ctx.closePath(); ctx.fill();
      }
    }
  }
  return { offsetX, offsetY };
}

export function drawUnits(ctx, units, offset, selectedUnit, activeUnit) {
  const s = CONFIG.TILE_SIZE;
  const { offsetX, offsetY } = offset;

  for (const u of (units || [])) {
    if (u.hp <= 0) continue;
    const px = offsetX + u.x * s;
    const py = offsetY + u.y * s;

    const isWardens = u.team === 0;
    const baseColor = isWardens ? '#2dd4bf' : '#f43f5e';

    if (u === selectedUnit) {
      ctx.strokeStyle = '#facc15';
      ctx.lineWidth = 3;
      ctx.strokeRect(px + 2, py + 2, s - 4, s - 4);
      ctx.strokeStyle = 'rgba(250, 204, 21, 0.4)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(px + s/2, py + s/2, s * 0.65, 0, Math.PI * 2);
      ctx.stroke();
    } else if (u === activeUnit) {
      ctx.strokeStyle = '#38bdf8';
      ctx.lineWidth = 2;
      ctx.setLineDash([4, 4]);
      ctx.strokeRect(px + 3, py + 3, s - 6, s - 6);
      ctx.setLineDash([]);
    }

    ctx.fillStyle = isWardens ? 'rgba(45, 212, 191, 0.2)' : 'rgba(244, 63, 94, 0.2)';
    ctx.beginPath();
    ctx.moveTo(s/2, 2);
    ctx.lineTo(s - 2, s/3);
    ctx.lineTo(s - 4, s - 2);
    ctx.lineTo(2, s - 2);
    ctx.lineTo(2, s/3);
    ctx.closePath();

    ctx.save();
    ctx.translate(px + s/2, py + s/2);
    ctx.fill();

    ctx.fillStyle = baseColor;
    ctx.beginPath();
    ctx.moveTo(0, s/3 - 2);
    ctx.lineTo(-s/4 + 2, s/3 - 2);
    ctx.lineTo(-s/6, -s/6 + 4);
    ctx.lineTo(s/6, -s/6 + 4);
    ctx.lineTo(s/4 - 2, s/3 - 2);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = baseColor;
    ctx.beginPath();
    ctx.arc(0, -s/6, 7, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#0f172a';
    ctx.beginPath();
    ctx.arc(0, -s/6, 4, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = '#fff';
    ctx.lineWidth = 2;
    if (u.type === 'knight') {
      ctx.beginPath(); ctx.moveTo(s/4, -s/3); ctx.lineTo(s/4, s/4); ctx.stroke();
      ctx.fillStyle = '#e2e8f0'; ctx.fillRect(-s/3, -s/6, 6, 12);
    } else if (u.type === 'archer' || u.type === 'spitter') {
      ctx.beginPath(); ctx.arc(-s/4, 0, 10, -Math.PI/2, Math.PI/2); ctx.stroke();
    } else if (u.type === 'mage' || u.type === 'stormcaller') {
      ctx.beginPath(); ctx.moveTo(s/3, -s/2); ctx.lineTo(s/3, s/3); ctx.stroke();
      ctx.fillStyle = '#38bdf8'; ctx.beginPath(); ctx.arc(s/3, -s/2, 4, 0, Math.PI*2); ctx.fill();
    } else if (u.type === 'cleric') {
      ctx.fillStyle = '#facc15'; ctx.fillRect(s/4 - 4, -s/6, 8, 10);
    } else if (u.type === 'brute') {
      ctx.fillStyle = '#f87171';
      ctx.beginPath();
      ctx.moveTo(-s/4, -s/3); ctx.lineTo(-s/3 - 4, -s/2 - 4); ctx.lineTo(-s/6, -s/3);
      ctx.moveTo(s/4, -s/3); ctx.lineTo(s/3 + 4, -s/2 - 4); ctx.lineTo(s/6, -s/3);
      ctx.fill();
    }

    ctx.restore();

    const maxHp = u.maxHp || (u.team === 0 ? 20 : 15);
    const hpRatio = Math.max(0, u.hp) / maxHp;
    const barW = s * 0.8;
    const barH = 5;
    const bx = px + 4;
    const by = py - 8;

    ctx.fillStyle = 'rgba(15, 23, 42, 0.8)';
    ctx.fillRect(bx, by, barW, barH);
    ctx.fillStyle = isWardens ? '#2dd4bf' : '#f43f5e';
    ctx.fillRect(bx, by, barW * hpRatio, barH);
    ctx.strokeStyle = '#0f172a'; ctx.lineWidth = 1;
    ctx.strokeRect(bx, by, barW, barH);

    ctx.fillStyle = '#fff';
    ctx.font = 'bold 10px system-ui';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'bottom';
    ctx.fillText((u.badge || u.type || 'u')[0].toUpperCase(), px + s/2, py + s - 2);

    if (u.acted) {
      ctx.fillStyle = 'rgba(0, 0, 0, 0.4)';
      ctx.fillRect(px, py, s, s);
    }
  }
}

export function drawOverlays(ctx, state, offset) {
  const s = CONFIG.TILE_SIZE;
  const { offsetX, offsetY } = offset;
  const units = (state && state.units) || [];
  const moveRange = (state && state.moveRange);
  const atkRange = (state && state.atkRange);

  if (moveRange) {
    for (const [key, val] of moveRange) {
      const [x, y] = key.split(',').map(Number);
      const px = offsetX + x * s;
      const py = offsetY + y * s;
      
      ctx.fillStyle = CONFIG.PALETTE.moveOverlay;
      ctx.fillRect(px, py, s, s);
      ctx.strokeStyle = '#3b82f6'; ctx.lineWidth = 2; ctx.strokeRect(px, py, s, s);

      if (val.cost > 0) {
        ctx.fillStyle = '#fff'; ctx.font = 'bold 13px system-ui'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.fillText(val.cost, px + s/2, py + s/2);
      }
    }
  }

  if (atkRange) {
    ctx.lineWidth = 3;
    for (const key of atkRange) {
      const [x, y] = key.split(',').map(Number);
      const px = offsetX + x * s; 
      const py = offsetY + y * s;
      
      // Distinct bright orange-red translucent diamond drawn above terrain
      ctx.fillStyle = 'rgba(239, 68, 68, 0.35)';
      ctx.beginPath();
      ctx.moveTo(px + s/2, py + 4);
      ctx.lineTo(px + s - 4, py + s/2);
      ctx.lineTo(px + s/2, py + s - 4);
      ctx.lineTo(px + 4, py + s/2);
      ctx.closePath();
      ctx.fill();
      
      ctx.strokeStyle = '#f97316';
      ctx.stroke();

      // Corner ticks for high contrast / clarity
      ctx.strokeStyle = '#fdba74'; 
      ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(px + 4, py + 4); ctx.lineTo(px + 10, py + 4); ctx.moveTo(px + 4, py + 4); ctx.lineTo(px + 4, py + 10); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(px + s - 4, py + 4); ctx.lineTo(px + s - 10, py + 4); ctx.moveTo(px + s - 4, py + 4); ctx.lineTo(px + s - 4, py + 10); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(px + 4, py + s - 4); ctx.lineTo(px + 10, py + s - 4); ctx.moveTo(px + 4, py + s - 4); ctx.lineTo(px + 4, py + s - 10); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(px + s - 4, py + s - 4); ctx.lineTo(px + s - 10, py + s - 4); ctx.moveTo(px + s - 4, py + s - 4); ctx.lineTo(px + s - 4, py + s - 10); ctx.stroke();
    }
  }

  const params = new URLSearchParams(window.location.search);
  if (params.get('shot') === 'attack') {
    const archer = units.find(u => u.type === 'archer');
    const brute = units.find(u => u.type === 'brute');
    if (archer && brute) {
      const ax = offsetX + archer.x * s + s/2;
      const ay = offsetY + archer.y * s + s/2;
      const bx = offsetX + brute.x * s + s/2;
      const by = offsetY + brute.y * s + s/2;

      ctx.strokeStyle = '#f43f5e';
      ctx.lineWidth = 4;
      ctx.setLineDash([6, 6]);
      ctx.beginPath(); ctx.moveTo(ax, ay); ctx.lineTo(bx, by); ctx.stroke();
      ctx.setLineDash([]);

      const bpx = offsetX + brute.x * s;
      const bpy = offsetY + brute.y * s;
      ctx.strokeStyle = '#f43f5e';
      ctx.lineWidth = 4;
      const cornerLen = 12;
      ctx.beginPath(); ctx.moveTo(bpx, bpy + cornerLen); ctx.lineTo(bpx, bpy); ctx.lineTo(bpx + cornerLen, bpy); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(bpx + s - cornerLen, bpy); ctx.lineTo(bpx + s, bpy); ctx.lineTo(bpx + s, bpy + cornerLen); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(bpx, bpy + s - cornerLen); ctx.lineTo(bpx, bpy + s); ctx.lineTo(bpx + cornerLen, bpy + s); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(bpx + s - cornerLen, bpy + s); ctx.lineTo(bpx + s, bpy + s); ctx.lineTo(bpx + s, bpy + s - cornerLen); ctx.stroke();
    }
  }
}
