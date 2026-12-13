export const UNIT_TYPES = {
  knight: { name: 'Knight', hp: 20, move: 4, range: 1, hit: 85, dmg: 7, badge: 'K' },
  archer: { name: 'Archer', hp: 12, move: 5, range: 3, hit: 80, dmg: 6, badge: 'A' },
  mage: { name: 'Tide Mage', hp: 10, move: 4, range: 2, hit: 75, dmg: 8, badge: 'M' },
  cleric: { name: 'Cleric', hp: 14, move: 4, range: 2, hit: 70, dmg: 4, badge: 'C' },
  husk: { name: 'Husk', hp: 15, move: 4, range: 1, hit: 75, dmg: 5, badge: 'H' },
  spitter: { name: 'Spitter', hp: 12, move: 4, range: 3, hit: 70, dmg: 5, badge: 'S' },
  brute: { name: 'Brute', hp: 30, move: 3, range: 1, hit: 80, dmg: 10, badge: 'B' }
};

export class Unit {
  constructor(id, type, team, x, y) {
    this.id = id; this.type = type; this.team = team; this.x = x; this.y = y;
    Object.assign(this, UNIT_TYPES[type]);
    this.maxHp = this.hp; this.acted = false;
  }
}
