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

    const base = this.team === 0 ? CONFIG.PALETTE.warden : CONFIG.PALETTE.husk;
    const acc = this.team === 0 ? CONFIG.PALETTE.wardenAccent : CONFIG.PALETTE.huskAccent;

    // Silhouette
    ctx.fillStyle = base;
    ctx.strokeStyle = acc;
    ctx.lineWidth = 2;
    ctx.beginPath();
    if (['knight', 'brute'].includes(this.type)) {
      ctx.moveTo(-s/4, s/3); ctx.lineTo(-s/4, -s/6); ctx.lineTo(0, -s/2); ctx.lineTo(s/4, -s/6); ctx.lineTo(s/4, s/3);
    } else if (['archer', 'spitter'].includes(this.type)) {
      ctx.moveTo(-s/5, s/3); ctx.lineTo(-s/6, -s/5); ctx.lineTo(0, -s/2); ctx.lineTo(s/6, -s/5); ctx.lineTo(s/5, s/3);
    } else {
      ctx.moveTo(-s/4, s/3); ctx.lineTo(0, -s/2); ctx.lineTo(s/4, s/3);
    }
    ctx.closePath(); ctx.fill(); ctx.stroke();

    // Distinct gear
    ctx.strokeStyle = acc; ctx.lineWidth = 2;
    ctx.beginPath();
    if (this.type === 'knight') { ctx.rect(-s/3, -s/6, s/6, s/3); ctx.moveTo(s/4, 0); ctx.lineTo(s/2, -s/2); }
    else if (this.type === 'archer') { ctx.arc(-s/4, 0, s/4, -Math.PI/2, Math.PI/2); }
    else if (this.type === 'mage') { ctx.moveTo(s/4, s/3); ctx.lineTo(s/4, -s/2); ctx.moveTo(s/4, -s/2); ctx.arc(s/4, -s/2, 5, 0, Math.PI*2); }
    else if (this.type === 'cleric') { ctx.rect(s/6, -s/4, s/5, s/4); }
    ctx.stroke();

    // Badge
    ctx.fillStyle = '#fff';
    ctx.font = 'bold 14px system-ui';
    ctx.textAlign = 'center';
    ctx.fillText(this.badge, 0, s/6);

    // HP Bar
    ctx.globalAlpha = 1;
    const bw = s*0.7, bh = 6;
    ctx.fillStyle = '#000'; ctx.fillRect(-bw/2, -s/2 - 10, bw, bh);
    ctx.fillStyle = this.team === 0 ? '#4ade80' : '#f87171';
    ctx.fillRect(-bw/2, -s/2 - 10, bw * (this.hp / this.maxHp), bh);
    ctx.fillStyle = '#fff'; ctx.font = 'bold 11px system-ui';
    ctx.fillText(Math.ceil(this.hp), 0, -s/2 - 14);

    ctx.restore();
  }
}
