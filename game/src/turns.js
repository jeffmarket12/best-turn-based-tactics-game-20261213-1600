export class TurnManager {
  constructor(units) {
    this.units = units;
    this.order = [];
    this.currentIndex = 0;
    this.refreshOrder();
  }

  refreshOrder() {
    // Sort by speed, tie-break by ID
    this.order = [...this.units]
      .filter(u => u.hp > 0)
      .sort((a, b) => b.speed - a.speed || a.id - b.id);
    this.currentIndex = 0;
  }

  next() {
    this.currentIndex++;
    if (this.currentIndex >= this.order.length) {
      this.refreshOrder();
      return { newRound: true, unit: this.order[0] };
    }
    return { newRound: false, unit: this.order[this.currentIndex] };
  }

  getActiveUnit() {
    return this.order[this.currentIndex];
  }
}
