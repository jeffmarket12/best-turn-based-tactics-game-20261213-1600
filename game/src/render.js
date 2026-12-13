import { CONFIG } from './config.js';

export function drawMap(ctx, mapData) {
  const s = CONFIG.TILE_SIZE;
  for (let y = 0; y < mapData.length; y++) {
    for (let x = 0; x < mapData[y].length; x++) {
      const type = mapData[y][x];
      const px = x * s, py = y * s;

      // Base
      ctx.fillStyle = [CONFIG.PALETTE.sea, CONFIG.PALETTE.seaShallow, CONFIG.PALETTE.slate, 
                       CONFIG.PALETTE.forest, CONFIG.PALETTE.hill, CONFIG.PALETTE.shrine, CONFIG.PALETTE.rock][type];
      ctx.fillRect(px, py, s, s);
      
      // Details
      ctx.strokeStyle = CONFIG.PALETTE.grid;
      ctx.lineWidth = 1;
      ctx.strokeRect(px, py, s, s);

      if (type === 3) { // Forest
        ctx.fillStyle = CONFIG.PALETTE.forestDetail;
        ctx.beginPath(); ctx.moveTo(px+s/2, py+10); ctx.lineTo(px+10, py+s-10); ctx.lineTo(px+s-10, py+s-10); ctx.fill();
        ctx.beginPath(); ctx.moveTo(px+s/2, py+25); ctx.lineTo(px+15, py+s-5); ctx.lineTo(px+s-15, py+s-5); ctx.fill();
      } else if (type === 4) { // Hill
        ctx.strokeStyle = CONFIG.PALETTE.hillDetail;
        ctx.lineWidth = 2;
        ctx.beginPath(); ctx.moveTo(px+5, py+s-5); ctx.bezierTo(px+s/2, py-10, px+s/2, py-10, px+s-5, py+s-5); ctx.stroke();
      } else if (type === 5) { // Shrine
        ctx.shadowBlur = 15; ctx.shadowColor = CONFIG.PALETTE.shrineDetail;
        ctx.fillStyle = CONFIG.PALETTE.shrineDetail;
        ctx.fillRect(px+20, py+20, s-40, s-40);
        ctx.shadowBlur = 0;
      } else if (type === 6) { // Rock
        ctx.fillStyle = CONFIG.PALETTE.rockDetail;
        ctx.beginPath(); ctx.moveTo(px+10, py+s-10); ctx.lineTo(px+20, py+10); ctx.lineTo(px+s-15, py+15); ctx.lineTo(px+s-10, py+s-10); ctx.fill();
      }
    }
  }
}

export function drawOverlays(ctx, state) {
  const s = CONFIG.TILE_SIZE;
  if (state.moveRange) {
    for (const [key, val] of state.moveRange) {
      const [x, y] = key.split(',').map(Number);
      ctx.fillStyle = CONFIG.PALETTE.moveOverlay;
      ctx.fillRect(x * s, y * s, s, s);
      ctx.fillStyle = 'white'; ctx.font = 'bold 16px system-ui';
      ctx.textAlign = 'center'; ctx.fillText(val.cost, x * s + s / 2, y * s + s / 2 + 6);
    }
  }
  if (state.atkRange) {
    ctx.fillStyle = CONFIG.PALETTE.attackOverlay;
    for (const key of state.atkRange) {
      const [x, y] = key.split(',').map(Number);
      ctx.fillRect(x * s, y * s, s, s);
    }
  }
  if (state.hoverPath && state.selectedUnit) {
    ctx.setLineDash([8, 4]); ctx.strokeStyle = CONFIG.PALETTE.path; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(state.selectedUnit.x * s + s/2, state.selectedUnit.y * s + s/2);
    for (const p of state.hoverPath) ctx.lineTo(p.x * s + s/2, p.y * s + s/2);
    ctx.stroke(); ctx.setLineDash([]);
  }
  // Cursor
  ctx.strokeStyle = '#fff'; ctx.lineWidth = 3;
  ctx.strokeRect(state.cursor.x * s, state.cursor.y * s, s, s);
}
