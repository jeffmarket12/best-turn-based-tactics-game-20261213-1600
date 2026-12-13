export const CONFIG = {
  TILE_SIZE: 72,
  CANVAS_WIDTH: 1280,
  CANVAS_HEIGHT: 720,
  PALETTE: {
    sea: '#040816', seaShallow: '#1a3366', slate: '#2d3748',
    forest: '#143d2c', forestDetail: '#22543d',
    hill: '#744210', hillDetail: '#975a16',
    shrine: '#44337a', shrineDetail: '#b794f4',
    rock: '#4a5568', rockDetail: '#718096',
    warden: '#4fd1c5', wardenAccent: '#ecc94b',
    husk: '#d53f8c', huskAccent: '#805ad5',
    grid: 'rgba(255, 255, 255, 0.15)',
    moveOverlay: 'rgba(0, 100, 255, 0.45)',
    attackOverlay: 'rgba(255, 69, 0, 0.45)',
    path: '#ecc94b'
  },
  TERRAIN: {
    0: { name: 'Sea', moveCost: 99 }, 1: { name: 'Shallows', moveCost: 2 },
    2: { name: 'Slate', moveCost: 1 }, 3: { name: 'Forest', moveCost: 1, def: 2, hit: -15 },
    4: { name: 'Hill', moveCost: 2, range: 1, hit: 10 }, 5: { name: 'Shrine', heal: 4 }
  }
};
