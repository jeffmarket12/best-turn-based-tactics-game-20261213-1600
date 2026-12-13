export const MAPS = [
  {
    id: 0, name: "First Tide", width: 10, height: 8,
    data: [
      [0,0,1,2,2,2,2,1,0,0],
      [0,1,2,2,3,3,2,2,1,0],
      [1,2,6,3,3,3,3,6,2,1],
      [2,2,3,3,5,3,3,3,2,2],
      [2,2,3,3,3,3,3,3,2,2],
      [1,2,6,3,4,4,3,6,2,1],
      [0,1,2,2,4,4,2,2,1,0],
      [0,0,1,2,2,2,2,1,0,0]
    ],
    wardens: [
      { type: 'knight', x: 2, y: 3 }, { type: 'knight', x: 2, y: 4 },
      { type: 'archer', x: 1, y: 3 }, { type: 'mage', x: 1, y: 4 }, { type: 'cleric', x: 1, y: 2 }
    ],
    enemies: [
      { type: 'husk', x: 7, y: 3 }, { type: 'husk', x: 7, y: 4 },
      { type: 'spitter', x: 8, y: 3 }, { type: 'spitter', x: 8, y: 4 },
      { type: 'brute', x: 7, y: 2 }, { type: 'husk', x: 7, y: 5 }
    ]
  }
];
