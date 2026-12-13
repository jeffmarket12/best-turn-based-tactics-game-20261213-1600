import { CONFIG } from './config.js';
import { roll } from './random.js';

export function getPreview(attacker, defender, mapData) {
  const terrainDef = CONFIG.TERRAIN[mapData[defender.y][defender.x]];
  const terrainAtk = CONFIG.TERRAIN[mapData[attacker.y][attacker.x]];
  
  let hit = attacker.hit + (terrainAtk.hitMod || 0) - (terrainDef.hitMod || 0);
  let dmg = Math.max(1, attacker.dmg - defender.def - (terrainDef.def || 0));
  
  let counter = null;
  const dist = Math.abs(attacker.x - defender.x) + Math.abs(attacker.y - defender.y);
  if (defender.range >= dist) {
    counter = Math.max(1, defender.dmg - attacker.def - (terrainAtk.def || 0));
  }

  return { hit: Math.min(100, Math.max(0, hit)), dmg, counter };
}

export function resolveCombat(attacker, defender, mapData) {
  const preview = getPreview(attacker, defender, mapData);
  const result = { hit: false, dmg: 0, counterHit: false, counterDmg: 0 };
  
  if (roll(preview.hit)) {
    result.hit = true;
    result.dmg = preview.dmg;
    defender.hp = Math.max(0, defender.hp - result.dmg);
  }
  
  if (defender.hp > 0 && preview.counter !== null) {
    // Basic 70% counter chance for balance
    if (roll(70)) {
      result.counterHit = true;
      result.counterDmg = preview.counter;
      attacker.hp = Math.max(0, attacker.hp - result.counterDmg);
    }
  }
  return result;
}
