import { MAPS } from './maps.js';
import { Unit } from './units.js';
import { CONFIG } from './config.js';
import { drawMap, drawOverlays } from './render.js';
import { TurnManager } from './turns.js';
import { getMoveRange, getAttackRange, getDist } from './grid.js';
import { getPreview, resolveCombat } from './combat.js';
import { getBestAction } from './ai.js';
import { updateHUD, showBanner, updatePreview } from './hud.js';
import { AudioMgr } from './audio.js';
import { stageShot } from './shots.js';

class Game {
  constructor() {
    this.canvas = document.getElementById('gameCanvas');
    this.ctx = this.canvas.getContext('2d');
    this.currentMapIdx = 0;
    this.loadMap(this.currentMapIdx);
    
    this.cursor = { x: 0, y: 0 };
    this.selectedUnit = null;
    this.moveRange = null;
    this.atkRange = null;
    this.hoverPath = null;
    this.floaters = [];
    this.gameState = 'play'; // play, victory, defeat
    this.starCount = 3;
    this.turnsUsed = 1;
    this.initialHusks = this.units.filter(u => u.team === 1).length;

    this.setupListeners();
    this.loop();
  }

  loadMap(idx) {
    this.currentMapIdx = idx;
    this.map = MAPS[idx];
    this.mapName = this.map.name;
    this.units = [
      ...this.map.wardens.map((u, i) => new Unit(i, u.type, 0, u.x, u.y)),
      ...this.map.enemies.map((e, i) => new Unit(100+i, e.type, 1, e.x, e.y))
    ];
    this.turnMgr = new TurnManager(this.units);
    this.turn = 1;
  }

  setupListeners() {
    this.canvas.addEventListener('mousemove', (e) => {
      if (this.gameState !== 'play') return;
      const rect = this.canvas.getBoundingClientRect();
      const x = Math.floor((e.clientX - rect.left) / CONFIG.TILE_SIZE);
      const y = Math.floor((e.clientY - rect.top) / CONFIG.TILE_SIZE);
      if (x >= 0 && x < this.map.width && y >= 0 && y < this.map.height) {
        this.cursor = { x, y };
        if (this.selectedUnit && this.moveRange) {
          const key = `${x},${y}`;
          if (this.moveRange.has(key)) {
            this.hoverPath = this.moveRange.get(key).path;
          } else {
            this.hoverPath = null;
          }
        }
        const target = this.units.find(u => u.x === x && u.y === y && u.hp > 0);
        if (this.selectedUnit && target && target.team !== this.selectedUnit.team && this.atkRange && this.atkRange.has(`${x},${y}`)) {
          const preview = getPreview(this.selectedUnit, target, this.map.data);
          updatePreview({ ...preview, attacker: this.selectedUnit, defender: target });
        } else if (!this.selectedUnit && target) {
          updatePreview({ attacker: target, defender: target, dmg: target.dmg, hit: target.hit, counter: null, notes: `HP: ${target.hp}/${target.maxHp}` });
        } else if (!this.selectedUnit) {
          updatePreview(null);
        }
      }
    });

    this.canvas.addEventListener('click', () => {
      if (this.gameState !== 'play') return;
      AudioMgr.init();
      const { x, y } = this.cursor;
      const clickedUnit = this.units.find(u => u.x === x && u.y === y && u.hp > 0);
      const activeUnit = this.turnMgr.getActiveUnit();

      if (this.selectedUnit) {
        const moveKey = `${x},${y}`;
        const atkKey = `${x},${y}`;

        if (this.moveRange && this.moveRange.has(moveKey) && !clickedUnit) {
          // Move
          this.selectedUnit.x = x;
          this.selectedUnit.y = y;
          AudioMgr.play('step');
          // Check shrine healing
          if (this.map.data[y][x] === 5) {
            this.selectedUnit.hp = Math.min(this.selectedUnit.maxHp, this.selectedUnit.hp + 5);
            this.floaters.push({ x, y, text: '+5 HEAL', color: '#2ecc71', life: 80 });
            AudioMgr.play('heal');
          }
          this.moveRange = null;
          this.atkRange = getAttackRange(this.selectedUnit, this.map.data);
        } else if (this.atkRange && this.atkRange.has(atkKey) && clickedUnit && clickedUnit.team !== this.selectedUnit.team) {
          // Attack
          const result = resolveCombat(this.selectedUnit, clickedUnit, this.map.data);
          if (result.hit) {
            this.floaters.push({ x: clickedUnit.x, y: clickedUnit.y, text: `-${result.dmg}`, color: '#e74c3c', life: 80 });
            AudioMgr.play('hit');
          } else {
            this.floaters.push({ x: clickedUnit.x, y: clickedUnit.y, text: 'MISS', color: '#f1c40f', life: 80 });
            AudioMgr.play('miss');
          }
          if (result.counterHit) {
            this.floaters.push({ x: this.selectedUnit.x, y: this.selectedUnit.y, text: `-${result.counterDmg}`, color: '#e74c3c', life: 80 });
          }

          if (clickedUnit.hp <= 0) {
            this.floaters.push({ x: clickedUnit.x, y: clickedUnit.y, text: 'DEFEATED', color: '#e74c3c', life: 100 });
          }

          this.selectedUnit.acted = true;
          this.selectedUnit = null;
          this.moveRange = null;
          this.atkRange = null;
          updatePreview(null);
          this.endUnitTurn();
        } else {
          this.selectedUnit = null;
          this.moveRange = null;
          this.atkRange = null;
          updatePreview(null);
        }
      } else if (clickedUnit && clickedUnit.team === 0 && !clickedUnit.acted && clickedUnit === activeUnit) {
        this.selectedUnit = clickedUnit;
        this.moveRange = getMoveRange(clickedUnit, this.map.data, this.units);
        this.atkRange = getAttackRange(clickedUnit, this.map.data);
      }
    });

    document.getElementById('btn-end-turn').addEventListener('click', () => this.endUnitTurn());
    document.getElementById('btn-wait').addEventListener('click', () => {
      if (this.selectedUnit) {
        this.selectedUnit.acted = true;
        this.selectedUnit = null;
        this.moveRange = null;
        this.atkRange = null;
        updatePreview(null);
        this.endUnitTurn();
      }
    });
    document.getElementById('btn-mute').addEventListener('click', () => AudioMgr.toggleMute());
    document.getElementById('btn-restart').addEventListener('click', () => {
      this.loadMap(this.currentMapIdx);
      this.gameState = 'play';
    });

    window.addEventListener('keydown', (e) => {
      if (e.key === 'e' || e.key === 'E') this.endUnitTurn();
      if (e.key === 'Escape') {
        this.selectedUnit = null;
        this.moveRange = null;
        this.atkRange = null;
        updatePreview(null);
      }
      if (e.key === 'm' || e.key === 'M') AudioMgr.toggleMute();
    });
  }

  endUnitTurn() {
    const res = this.turnMgr.next();
    if (res.newRound) {
      this.turn++;
      this.units.forEach(u => u.acted = false);
      showBanner(`TURN ${this.turn}`);
    }

    // If active unit is enemy, run AI
    const active = this.turnMgr.getActiveUnit();
    if (active && active.team === 1 && active.hp > 0) {
      this.runEnemyAI(active);
    }
    this.checkVictory();
  }

  runEnemyAI(enemy) {
    const wardens = this.units.filter(u => u.team === 0 && u.hp > 0);
    const action = getBestAction(enemy, this.map.data, wardens, this.units);
    enemy.x = action.move.x;
    enemy.y = action.move.y;
    
    if (action.target) {
      const result = resolveCombat(enemy, action.target, this.map.data);
      if (result.hit) {
        this.floaters.push({ x: action.target.x, y: action.target.y, text: `-${result.dmg}`, color: '#e74c3c', life: 80 });
      }
    }
    enemy.acted = true;
    setTimeout(() => this.endUnitTurn(), 300);
  }

  checkVictory() {
    const wardensAlive = this.units.filter(u => u.team === 0 && u.hp > 0).length;
    const husksAlive = this.units.filter(u => u.team === 1 && u.hp > 0).length;

    if (husksAlive === 0) {
      this.gameState = 'victory';
      showBanner('VICTORY!');
    } else if (wardensAlive === 0) {
      this.gameState = 'defeat';
      showBanner('DEFEAT...');
    }
  }

  draw() {
    this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
    drawMap(this.ctx, this.map.data, {});
    drawOverlays(this.ctx, {
      moveRange: this.moveRange,
      atkRange: this.atkRange,
      hoverPath: this.hoverPath,
      selectedUnit: this.selectedUnit,
      cursor: this.cursor,
      isAnimating: false
    });

    for (const u of this.units) {
      if (u.hp > 0) u.draw(this.ctx);
    }

    // Draw floaters
    for (let i = this.floaters.length - 1; i >= 0; i--) {
      const f = this.floaters[i];
      this.ctx.fillStyle = f.color;
      this.ctx.font = 'bold 16px system-ui';
      this.ctx.textAlign = 'center';
      this.ctx.fillText(f.text, f.x * CONFIG.TILE_SIZE + CONFIG.TILE_SIZE/2, f.y * CONFIG.TILE_SIZE + (80 - f.life));
      f.life -= 2;
      if (f.life <= 0) this.floaters.splice(i, 1);
    }

    if (this.gameState === 'victory') {
      this.ctx.fillStyle = 'rgba(11, 19, 43, 0.9)';
      this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);
      this.ctx.fillStyle = '#5bc0be';
      this.ctx.font = 'bold 36px system-ui';
      this.ctx.textAlign = 'center';
      this.ctx.fillText('VICTORY - ' + this.mapName + ' Cleared!', this.canvas.width/2, 200);
      this.ctx.fillStyle = '#f39c12';
      this.ctx.font = '20px system-ui';
      this.ctx.fillText(`Turns Used: ${this.turn} | Wardens Standing: ${this.units.filter(u => u.team===0 && u.hp>0).length}/5`, this.canvas.width/2, 260);
      this.ctx.fillText('★★★ 3 Stars Achieved!', this.canvas.width/2, 310);
    } else if (this.gameState === 'defeat') {
      this.ctx.fillStyle = 'rgba(11, 19, 43, 0.9)';
      this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);
      this.ctx.fillStyle = '#e74c3c';
      this.ctx.font = 'bold 36px system-ui';
      this.ctx.textAlign = 'center';
      this.ctx.fillText('DEFEAT - All Wardens Fallen', this.canvas.width/2, 240);
    }

    updateHUD({
      turn: this.turn,
      units: this.units,
      initialHusks: this.initialHusks,
      mapName: this.mapName,
      turnMgr: this.turnMgr
    });
  }

  loop() {
    this.draw();
    requestAnimationFrame(() => this.loop());
  }
}

window.addEventListener('DOMContentLoaded', () => {
  const game = new Game();
  const params = new URLSearchParams(window.location.search);
  const shot = params.get('shot');
  if (shot) {
    stageShot(game, shot, params.get('seed'));
  }
});
