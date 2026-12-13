let _seed = 12345;
export function setSeed(s) { _seed = s; }
export function random() {
  let t = _seed += 0x6D2B79F5;
  t = Math.imul(t ^ t >>> 15, t | 1);
  t ^= t + Math.imul(t ^ t >>> 7, t | 61);
  return ((t ^ t >>> 14) >>> 0) / 4294967296;
}
export function roll(chance) { return random() * 100 < chance; }
export function randInt(min, max) { return Math.floor(random() * (max - min + 1)) + min; }
