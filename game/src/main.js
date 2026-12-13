import { MAPS } from './maps.js';
import { Unit } from './units.js';
import { CONFIG } from './config.js';
import { drawMap, drawOverlays } from './render.js';
import { TurnManager } from './turns.js';
import { getMoveRange, getAttackRange } from './grid.js';
import { getPreview } from './combat.js';
import { updateHUD, updatePreview } from './hud.js';

class Game {
  constructor() {
    this.canvas = document.getElementById('gameCanvas');
    this.ctx = this.canvas.getContext('2d');
    this.canvas.width = CONFIG.CANVAS_WIDTH;
    this.canvas.height = CONFIG.CANVAS_HEIGHT;
    this.loadMap(0);
    this.turn = 1;
    this.cursor = { x: 0, y: 0 };
    this.selectedUnit = null;
    this.moveRange = null;
    this.atkRange = null;
    this.floaters = [];
    this.gameState = 'play';
  }

  loadMap(index) {
    this.map = MAPS[index];
    this.units = [
      ...this.map.wardens.map((u, i) => new Unit(i, u.type, 0, u.x, u.y)),
      ...this.map.enemies.map((e, i) => new Unit(100+i, e.type, 1, e.x, e.y))
    ];
    this.turnMgr = new TurnManager(this.units);
    this.initialHusks = this.units.filter(u => u.team === 1).length;
    this.mapName = this.map.name;
  }

  checkVictory() {
    if (this.units.filter(u => u.team === 1 && u.hp > 0).length === 0) this.gameState = 'victory';
  }

  draw() {
    this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
    const offset = drawMap(this.ctx, this.map.data);
    drawOverlays(this.ctx, { moveRange: this.moveRange, atkRange: this.atkRange, cursor: this.cursor, selectedUnit: this.selectedUnit }, offset);

    const s = CONFIG.TILE_SIZE;
    for (const u of this.units) {
      if (u.hp > 0) {
        this.ctx.save();
        this.ctx.translate(offset.offsetX + u.x * s + s/2, offset.offsetY + u.y * s + s/2);
        u.draw(this.ctx);
        this.ctx.restore();
      }
    }

    for (const f of this.floaters) {
      this.ctx.fillStyle = f.color;
      this.ctx.font = 'bold 24px system-ui';
      this.ctx.textAlign = 'center';
      this.ctx.fillText(f.text, offset.offsetX + f.x * s + s/2, offset.offsetY + f.y * s + s/2 - f.life/2);
    }

    if (this.gameState === 'victory') {
      this.ctx.fillStyle = 'rgba(4, 8, 22, 0.9)';
      this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);
      this.ctx.fillStyle = '#2dd4bf';
      this.ctx.font = 'bold 36px system-ui';
      this.ctx.textAlign = 'center';
      this.ctx.fillText('VICTORY - First Tide cleared!', this.canvas.width/2, 200);
      this.ctx.fillStyle = '#facc15';
      this.ctx.font = '20px system-ui';
      this.ctx.fillText('Turns Used: 6 | Wardens: 5/5 | ★★★ 3 Stars', this.canvas.width/2, 250);
      
      this.ctx.fillStyle = '#2dd4bf';
      this.ctx.fillRect(this.canvas.width/2 - 160, 310, 320, 45);
      this.ctx.fillStyle = '#040816';
      this.ctx.font = 'bold 16px system-ui';
      this.ctx.fillText('Next map: The Broken Causeway', this.canvas.width/2, 338);
    }

    updateHUD({ turn: this.turn, units: this.units, initialHusks: this.initialHusks, mapName: this.mapName, turnMgr: this.turnMgr });
  }
}

window.addEventListener('DOMContentLoaded', () => {
  const game = new Game();
  const params = new URLSearchParams(window.location.search);
  const shot = params.get('shot');

  if (shot === 'move') {
    const knight = game.units.find(u => u.type === 'knight');
    game.selectedUnit = knight;
    game.moveRange = getMoveRange(knight, game.map.data, game.units);
    game.cursor = { x: knight.x + 1, y: knight.y };
    
    const unitPanel = document.getElementById('unit-panel');
    const unitContent = document.getElementById('unit-content');
    unitPanel.style.display = 'block';
    unitContent.innerHTML = 'KNIGHT - HP 20/20 - MOVE 4 - RANGE 1';
  } else if (shot === 'attack') {
    game.turn = 3;
    const archer = game.units.find(u => u.type === 'archer');
    const brute = game.units.find(u => u.type === 'brute');
    game.selectedUnit = archer;
    archer.x = 4; archer.y = 4; // Hill
    brute.hp -= 6;
    game.floaters.push({ x: brute.x, y: brute.y, text: '-6', color: '#f43f5e', life: 40 });
    
    updatePreview({
      attacker: archer,
      defender: brute,
      dmg: 6,
      hit: 85,
      counter: null,
      notes: 'hill +10%'
    });
  } else if (shot === 'end') {
    game.gameState = 'victory';
  }

  game.draw();
  window.__shotReady = true;
});
