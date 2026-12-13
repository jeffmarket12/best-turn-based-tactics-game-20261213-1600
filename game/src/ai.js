import { getMoveRange, getAttackRange, getDist } from './grid.js';
import { getPreview } from './combat.js';

export function getBestAction(unit, mapData, wardens, allUnits) {
  const moves = getMoveRange(unit, mapData, allUnits);
  let bestScore = -9999;
  let bestAction = { move: { x: unit.x, y: unit.y }, target: null };

  for (const [key, moveData] of moves) {
    const [mx, my] = key.split(',').map(Number);
    const virtualUnit = { ...unit, x: mx, y: my };
    const atkRange = getAttackRange(virtualUnit, mapData);

    // Score move by proximity to closest warden if no attack
    let moveScore = 0;
    let closestWardenDist = 999;
    for (const w of wardens) {
      closestWardenDist = Math.min(closestWardenDist, getDist({x:mx,y:my}, w));
    }
    moveScore -= closestWardenDist;

    // Check attacks from this position
    let foundAttack = false;
    for (const w of wardens) {
      if (atkRange.has(`${w.x},${w.y}`)) {
        foundAttack = true;
        const preview = getPreview(unit, w, mapData);
        let atkScore = preview.dmg * (preview.hit / 100);
        if (w.hp <= preview.dmg) atkScore += 20; // Kill bonus
        atkScore -= (preview.counter || 0) * 0.5; // Counter risk
        
        if (atkScore + 50 > bestScore) {
          bestScore = atkScore + 50;
          bestAction = { move: { x: mx, y: my }, target: w };
        }
      }
    }

    if (!foundAttack && moveScore > bestScore) {
      bestScore = moveScore;
      bestAction = { move: { x: mx, y: my }, target: null };
    }
  }
  return bestAction;
}
