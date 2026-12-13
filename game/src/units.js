import { CONFIG } from './config.js';

export const UNIT_TYPES = {
  knight: { name: 'Knight', hp: 20, move: 4, range: 1, hit: 85, dmg: 7, def: 2, speed: 5, badge: 'K' },
  archer: { name: 'Archer', hp: 12, move: 5, range: 3, hit: 80, dmg: 6, def: 0, speed: 7, badge: 'A' },
  mage: { name: 'Tide Mage', hp: 10, move: 4, range: 2, hit: 75, dmg: 8, def: 0, speed: 4, badge: 'M' },
  cleric: { name: 'Cleric', hp: 14, move: 4, range: 2, hit: 70, dmg: 4, def: 1, speed: 6, badge: 'C' },
  husk: { name: 'Husk', hp: 15, move: 4, range: 1, hit: 75, dmg: 5, def: 1, speed: 5, badge: 'H' },
  spitter: { name: 'Spitter', hp: 12, move: 4, range: 3, hit: 70, dmg: 5, def: 0, speed: 6, badge: 'S' },
  brute: { name: 'Brute', hp: 30, move: 3, range: 1, hit: 80, dmg: 10, def: 3, speed: 3, badge: 'B' },
  stormcaller: { name: 'Stormcaller', hp: 14, move: 4, range: 3, hit: 70, dmg: 7, def: 0, speed: 5, badge: 'X' }
};

export class Unit {
  constructor(id, type, team, x, y) {
    this.id = id;
    this.type = type;
    this.team = team;
    this.x = x; this.y = y;
    Object.assign(this, UNIT_TYPES[type]);
    this.maxHp = this.hp;
    this.acted = false;
  }

  draw(ctx) {
    const s = CONFIG.TILE_SIZE;
    ctx.save();
    if (this.acted) ctx.globalAlpha = 0.5;

    // Shadow
    ctx.fillStyle = 'rgba(0,0,0,0.4)';
    ctx.beginPath(); ctx.ellipse(0, s/3, s/3, s/6, 0, 0, Math.PI*2); ctx.fill();

    const isWardens = this.team === 0;
    const baseColor = isWardens ? '#2dd4bf' : '#f43f5e';
    const darkColor = isWardens ? '#0f766e' : '#991b1b';

    // Hooded figure silhouette
    ctx.fillStyle = darkColor;
    ctx.beginPath();
    ctx.moveTo(0, s/3);
    ctx.lineTo(-s/3, s/3);
    ctx.lineTo(-s/4, -s/6);
    ctx.lineTo(0, -s/3 - 4);
    ctx.lineTo(s/4, -s/6);
    ctx.lineTo(s/3, s/3);
    ctx.closePath();
    ctx.fill();

    // Inner cloak robe
    ctx.fillStyle = baseColor;
    ctx.beginPath();
    ctx.moveTo(0, s/3 - 2);
    ctx.lineTo(-s/4 + 2, s/3 - 2);
    ctx.lineTo(-s/6, -s/6 + 4);
    ctx.lineTo(s/6, -s/6 + 4);
    ctx.lineTo(s/4 - 2, s/3 - 2);
    ctx.closePath();
    ctx.fill();

    // Head circle / hood
    ctx.fillStyle = baseColor;
    ctx.beginPath();
    ctx.arc(0, -s/6, 7, 0, Math.PI * 2);
    ctx.fill();

    // Face shadow
    ctx.fillStyle = '#0f172a';
    ctx.beginPath();
    ctx.arc(0, -s/6, 4, 0, Math.PI * 2);
    ctx.fill();

    // Class weapon & gear
    ctx.strokeStyle = '#fff';
    ctx.lineWidth = 2;
    if (this.type === 'knight') {
      // Sword
      ctx.beginPath(); ctx.moveTo(s/4, -s/3); ctx.lineTo(s/4, s/4); ctx.stroke();
      // Shield
      ctx.fillStyle = '#e2e8f0'; ctx.fillRect(-s/3, -s/6, 6, 12);
    } else if (this.type === 'archer' || this.type === 'spitter') {
      // Bow arc
      ctx.beginPath(); ctx.arc(-s/4, 0, 10, -Math.PI/2, Math.PI/2); ctx.stroke();
    } else if (this.type === 'mage' || this.type === 'stormcaller') {
      // Staff with glowing orb
      ctx.beginPath(); ctx.moveTo(s/3, -s/2); ctx.lineTo(s/3, s/3); ctx.stroke();
      ctx.fillStyle = '#38bdf8'; ctx.beginPath(); ctx.arc(s/3, -s/2, 4, 0, Math.PI*2); ctx.fill();
    } else if (this.type === 'cleric') {
      // Lantern box with glow
      ctx.fillStyle = '#facc15'; ctx.fillRect(s/4 - 4, -s/6, 8, 10);
    } else if (this.type === 'brute') {
      // Horns
      ctx.fillStyle = '#f87171';
      ctx.beginPath();
      ctx.moveTo(-s/4, -s/3); ctx.lineTo(-s/3 - 4, -s/2 - 4); ctx.lineTo(-s/6, -s/3);
      ctx.moveTo(s/4, -s/3); ctx.lineTo(s/3 + 4, -s/2 - 4); ctx.lineTo(s/6, -s/3);
      ctx.fill();
    }

    // Badge letter
    ctx.fillStyle = '#fff';
    ctx.font = 'bold 11px system-ui';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(this.badge, 0, s/6);

    // HP Bar above unit
    ctx.globalAlpha = 1;
    const bw = s * 0.8;
    const bh = 5;
    ctx.fillStyle = 'rgba(15, 23, 42, 0.8)';
    ctx.fillRect(-bw/2, -s/2 - 12, bw, bh);
    ctx.fillStyle = isWardens ? '#2dd4bf' : '#f43f5e';
    ctx.fillRect(-bw/2, -s/2 - 12, bw * (this.hp / this.maxHp), bh);
    ctx.strokeStyle = '#0f172a'; ctx.lineWidth = 1;
    ctx.strokeRect(-bw/2, -s/2 - 12, bw, bh);

    ctx.fillStyle = '#fff';
    ctx.font = 'bold 10px system-ui';
    ctx.textAlign = 'center';
    ctx.fillText(Math.ceil(this.hp), 0, -s/2 - 16);

    ctx.restore();
  }
}
