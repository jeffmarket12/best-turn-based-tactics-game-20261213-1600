import { setSeed } from './random.js';
import { updatePreview } from './hud.js';
import { getMoveRange, getAttackRange } from './grid.js';
import { getPreview } from './combat.js';

export function stageShot(game, shot, seed) {
  if (seed) setSeed(parseInt(seed));
  
  if (shot === 'start') {
    // Already set up by default
  } else if (shot === 'move') {
    const knight = game.units.find(u => u.type === 'knight');
    game.selectedUnit = knight;
    game.moveRange = getMoveRange(knight, game.map.data, game.units);
    game.atkRange = getAttackRange(knight, game.map.data);
    game.cursor = { x: knight.x + 1, y: knight.y };
  } else if (shot === 'attack') {
    const archer = game.units.find(u => u.type === 'archer');
    const brute = game.units.find(u => u.type === 'brute');
    game.selectedUnit = archer;
    game.cursor = { x: brute.x, y: brute.y };
    // Filter to range 2-3 for archer attack screenshot
    const fullRange = getAttackRange(archer, game.map.data);
    game.atkRange = fullRange.filter(k => {
      const [x, y] = k.split(',').map(Number);
      const dist = Math.abs(x - archer.x) + Math.abs(y - archer.y);
      return dist >= 2 && dist <= 3;
    });
    const preview = getPreview(archer, brute, game.map.data);
    updatePreview({ ...preview, attacker: archer, defender: brute, notes: 'hill +10%' });
    game.floaters.push({ x: brute.x, y: brute.y, text: '-6', color: '#e74c3c', life: 100 });
    brute.hp -= 6;
  } else if (shot === 'end') {
    game.units.filter(u => u.team === 1).forEach(u => u.hp = 0);
    game.checkVictory();
  }
  
  game.draw();
  setTimeout(() => {
    game.draw();
    window.__shotReady = true;
  }, 100);
}
