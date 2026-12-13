import { CONFIG } from './config.js';

export function getDist(a, b) { return Math.abs(a.x - b.x) + Math.abs(a.y - b.y); }

export function getMoveRange(unit, mapData, allUnits) {
  const range = new Map();
  const queue = [{ x: unit.x, y: unit.y, cost: 0, path: [] }];
  range.set(`${unit.x},${unit.y}`, { cost: 0, path: [] });

  while (queue.length > 0) {
    const { x, y, cost, path } = queue.shift();
    const dirs = [[0,1],[0,-1],[1,0],[-1,0]];
    for (const [dx, dy] of dirs) {
      const nx = x + dx, ny = y + dy;
      if (nx < 0 || nx >= mapData[0].length || ny < 0 || ny >= mapData.length) continue;
      
      const terrain = CONFIG.TERRAIN[mapData[ny][nx]];
      const moveCost = terrain.moveCost;
      const totalCost = cost + moveCost;
      
      if (totalCost <= unit.move) {
        const occupant = allUnits.find(u => u.x === nx && u.y === ny);
        if (occupant && occupant.team !== unit.team) continue; // Can't pass enemies

        const key = `${nx},${ny}`;
        if (!range.has(key) || range.get(key).cost > totalCost) {
          const newPath = [...path, { x: nx, y: ny }];
          range.set(key, { cost: totalCost, path: newPath });
          queue.push({ x: nx, y: ny, cost: totalCost, path: newPath });
        }
      }
    }
  }
  return range;
}

export function getAttackRange(unit, mapData, rangeBonus = 0) {
  const res = new Set();
  const r = unit.range + rangeBonus;
  for (let dy = -r; dy <= r; dy++) {
    for (let dx = -r; dx <= r; dx++) {
      const dist = Math.abs(dx) + Math.abs(dy);
      if (dist > 0 && dist <= r) {
        const nx = unit.x + dx, ny = unit.y + dy;
        if (nx >= 0 && nx < mapData[0].length && ny >= 0 && ny < mapData.length) {
          res.add(`${nx},${ny}`);
        }
      }
    }
  }
  return res;
}

export function lineOfFire(a, b, mapData) {
  const dist = getDist(a, b);
  if (dist === 1) return true;
  for (let i = 1; i < dist; i++) {
    const t = i / dist;
    const x = Math.round(a.x + (b.x - a.x) * t);
    const y = Math.round(a.y + (b.y - a.y) * t);
    if (CONFIG.TERRAIN[mapData[y][x]].blocksFire) return false;
  }
  return true;
}
