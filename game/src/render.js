import { CONFIG } from './config.js';

export function drawMap(ctx, mapData) {
  const s = CONFIG.TILE_SIZE;
  const boardWidth = mapData[0].length * s;
  const boardHeight = mapData.length * s;
  
  const offsetX = (CONFIG.CANVAS_WIDTH - boardWidth) / 2;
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
      ][type];
      ctx.fillRect(px, py, s, s);
      
      ctx.strokeStyle = CONFIG.PALETTE.grid;
      ctx.lineWidth = 1;
      ctx.strokeRect(px, py, s, s);

      if (type === 1) {
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.15)';
        ctx.beginPath(); ctx.arc(px + s/2, py + s/2, s/3, 0, Math.PI); ctx.stroke();
      } else if (type === 3) {
        ctx.fillStyle = CONFIG.PALETTE.forestTree;
        ctx.beginPath();
        ctx.arc(px + s/2, py + s/2 - 4, s/3, 0, Math.PI * 2);
        ctx.arc(px + s/3, py + s/2 + 6, s/4, 0, Math.PI * 2);
        ctx.arc(px + 2*s/3, py + s/2 + 6, s/4, 0, Math.PI * 2);
        ctx.fill();
      } else if (type === 4) {
        ctx.strokeStyle = CONFIG.PALETTE.hillLine; ctx.lineWidth = 3;
        ctx.beginPath(); ctx.ellipse(px + s/2, py + s/2, s/3, s/4, 0, 0, Math.PI * 2); ctx.stroke();
      } else if (type === 5) {
        ctx.fillStyle = CONFIG.PALETTE.shrineGlow;
        ctx.beginPath(); ctx.arc(px + s/2, py + s/2, s/4, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = '#fff'; ctx.lineWidth = 2; ctx.strokeRect(px + s/2 - 6, py + s/2 - 6, 12, 12);
      } else if (type === 6) {
        ctx.fillStyle = CONFIG.PALETTE.rockDetail;
        ctx.beginPath(); ctx.moveTo(px + 10, py + s - 10); ctx.lineTo(px + s/2, py + 12); ctx.lineTo(px + s - 10, py + s - 8); ctx.closePath(); ctx.fill();
      }
    }
  }
  return { offsetX, offsetY };
}

export function drawOverlays(ctx, state, offset) {
  const s = CONFIG.TILE_SIZE;
  const { offsetX, offsetY } = offset;

  if (state.moveRange) {
    for (const [key, val] of state.moveRange) {
      const [x, y] = key.split(',').map(Number);
      const px = offsetX + x * s;
      const py = offsetY + y * s;
      
      ctx.fillStyle = CONFIG.PALETTE.moveOverlay;
      ctx.fillRect(px, py, s, s);
      ctx.strokeStyle = '#3b82f6'; ctx.lineWidth = 2; ctx.strokeRect(px, py, s, s);

      if (val.cost > 0) {
        ctx.fillStyle = '#fff'; ctx.font = 'bold 16px system-ui'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.fillText(val.cost, px + s/2, py + s/2);
      }
    }

    if (state.cursor && state.moveRange.has(`${state.cursor.x},${state.cursor.y}`)) {
      const pathData = state.moveRange.get(`${state.cursor.x},${state.cursor.y}`).path;
      if (pathData && pathData.length > 0) {
        ctx.strokeStyle = CONFIG.PALETTE.path; ctx.lineWidth = 4; ctx.setLineDash([6, 6]);
        ctx.beginPath();
        const startU = state.selectedUnit;
        if (startU) {
          ctx.moveTo(offsetX + startU.x * s + s/2, offsetY + startU.y * s + s/2);
          for (const pt of pathData) ctx.lineTo(offsetX + pt.x * s + s/2, offsetY + pt.y * s + s/2);
          ctx.stroke();
        }
        ctx.setLineDash([]);
      }
    }
  }

  if (state.atkRange) {
    ctx.fillStyle = CONFIG.PALETTE.attackOverlay;
    for (const key of state.atkRange) {
      const [x, y] = key.split(',').map(Number);
      const px = offsetX + x * s; const py = offsetY + y * s;
      ctx.fillRect(px, py, s, s);
      ctx.strokeStyle = '#ea580c'; ctx.lineWidth = 2; ctx.strokeRect(px, py, s, s);
    }
  }
}
