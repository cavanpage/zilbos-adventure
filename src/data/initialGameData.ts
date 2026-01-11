import type { Room, Item } from '../types/game';

export const initialRooms: { [id: string]: Room } = {
  bagEnd: {
    id: 'bagEnd',
    name: "Zilbo's Cozy Hobbit Hole",
    description: "You wake up in your comfortable hobbit hole at Bag End. The morning light filters through round windows, casting warm shadows across your oak furniture. On the wall, a strange poster catches your eye - it shows children on bicycles beneath a title that reads 'Stranger Things.' How peculiar. On the table, a steaming bowl of soup awaits you - perfect for starting the day.",
    exits: {
      'Green Door (Outside)': 'outsideBagEnd',
      'Pantry': 'pantry'
    },
    items: ['poster', 'pipe', 'ring', 'soup'],
    visited: false,
    imageUrl: 'https://images.unsplash.com/photo-1536428430327-c2e9c9e8e963?w=800&q=80',
    // 2D grid layout for the room
    gridWidth: 12,
    gridHeight: 8,
    playerSpawnPosition: { x: 6, y: 4 },
    itemPositions: {
      'poster': { x: 2, y: 2 },      // On the wall
      'pipe': { x: 8, y: 3 },         // On a side table
      'ring': { x: 9, y: 6 },         // Tucked in a corner
      'soup': { x: 5, y: 2 }          // On the main table
    },
    walls: [
      // Top wall
      { x: 0, y: 0 }, { x: 1, y: 0 }, { x: 2, y: 0 }, { x: 3, y: 0 }, { x: 4, y: 0 }, { x: 5, y: 0 },
      { x: 6, y: 0 }, { x: 7, y: 0 }, { x: 8, y: 0 }, { x: 9, y: 0 }, { x: 10, y: 0 }, { x: 11, y: 0 },
      // Bottom wall
      { x: 0, y: 7 }, { x: 1, y: 7 }, { x: 2, y: 7 }, { x: 3, y: 7 }, { x: 4, y: 7 }, { x: 5, y: 7 },
      { x: 7, y: 7 }, { x: 8, y: 7 }, { x: 9, y: 7 }, { x: 10, y: 7 }, { x: 11, y: 7 },
      // Left wall
      { x: 0, y: 1 }, { x: 0, y: 2 }, { x: 0, y: 3 }, { x: 0, y: 4 }, { x: 0, y: 5 }, { x: 0, y: 6 },
      // Right wall
      { x: 11, y: 1 }, { x: 11, y: 2 }, { x: 11, y: 3 }, { x: 11, y: 5 }, { x: 11, y: 6 },
      // Furniture (table and chairs in center)
      { x: 4, y: 2 }, { x: 6, y: 2 },
      // Fireplace
      { x: 1, y: 1 }, { x: 2, y: 1 }
    ],
    exitPositions: {
      'Green Door (Outside)': { x: 6, y: 7 },  // Bottom center
      'Pantry': { x: 11, y: 4 }                // Right side
    }
  },
  pantry: {
    id: 'pantry',
    name: "Well-Stocked Pantry",
    description: "Your pantry is filled with wheels of cheese, smoked meats, and jars of preserves. A faint humming sound emanates from behind the shelves. Behind a jar, you spot a small pouch of gold coins!",
    exits: {
      'Back to Bag End': 'bagEnd'
    },
    items: ['bread', 'lantern', 'goldCoins10'],
    visited: false,
    imageUrl: 'https://images.unsplash.com/photo-1534422298391-e4f8c172dddb?w=800&q=80',
    // 2D grid layout - small pantry room
    gridWidth: 8,
    gridHeight: 8,
    playerSpawnPosition: { x: 4, y: 4 },
    itemPositions: {
      'bread': { x: 2, y: 2 },
      'lantern': { x: 5, y: 3 },
      'goldCoins10': { x: 6, y: 1 }
    },
    walls: [
      // Top wall
      { x: 0, y: 0 }, { x: 1, y: 0 }, { x: 2, y: 0 }, { x: 3, y: 0 }, { x: 4, y: 0 }, { x: 5, y: 0 }, { x: 6, y: 0 }, { x: 7, y: 0 },
      // Bottom wall
      { x: 0, y: 7 }, { x: 1, y: 7 }, { x: 2, y: 7 }, { x: 3, y: 7 }, { x: 5, y: 7 }, { x: 6, y: 7 }, { x: 7, y: 7 },
      // Left wall
      { x: 0, y: 1 }, { x: 0, y: 2 }, { x: 0, y: 3 }, { x: 0, y: 4 }, { x: 0, y: 5 }, { x: 0, y: 6 },
      // Right wall
      { x: 7, y: 1 }, { x: 7, y: 2 }, { x: 7, y: 3 }, { x: 7, y: 4 }, { x: 7, y: 5 }, { x: 7, y: 6 },
      // Shelves
      { x: 1, y: 1 }, { x: 2, y: 1 }, { x: 1, y: 3 }, { x: 2, y: 3 }, { x: 5, y: 1 }, { x: 6, y: 2 }
    ],
    exitPositions: {
      'Back to Bag End': { x: 4, y: 7 }
    }
  },
  outsideBagEnd: {
    id: 'outsideBagEnd',
    name: "Outside Bag End",
    description: "You stand on the gentle hill outside your home. The Shire stretches peacefully before you, but something feels... off. The sky flickers occasionally, like a faulty light bulb.",
    exits: {
      'Front Door (Bag End)': 'bagEnd',
      'Path to the Woods': 'shireWoods',
      'Tool Shed': 'toolShed'
    },
    items: [],
    visited: false,
    imageUrl: 'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=800&q=80',
    // 2D grid layout - outdoor area
    gridWidth: 14,
    gridHeight: 10,
    playerSpawnPosition: { x: 7, y: 8 },
    itemPositions: {},
    walls: [
      // Bag End hobbit hole (upper left)
      { x: 1, y: 1 }, { x: 2, y: 1 }, { x: 3, y: 1 }, { x: 4, y: 1 },
      { x: 1, y: 2 }, { x: 4, y: 2 },
      { x: 1, y: 3 }, { x: 4, y: 3 },
      // Tool shed (upper right)
      { x: 10, y: 1 }, { x: 11, y: 1 }, { x: 12, y: 1 },
      { x: 10, y: 2 }, { x: 12, y: 2 },
      // Trees and rocks scattered around
      { x: 0, y: 5 }, { x: 13, y: 4 }, { x: 5, y: 3 }, { x: 8, y: 2 }
    ],
    exitPositions: {
      'Front Door (Bag End)': { x: 2, y: 3 },
      'Path to the Woods': { x: 7, y: 0 },
      'Tool Shed': { x: 11, y: 2 }
    }
  },
  shireWoods: {
    id: 'shireWoods',
    name: "Edge of the Shire Woods",
    description: "The familiar woods of the Shire seem darker than usual. Between the trees, you swear you can see strange, pulsing lights - red and blue, like some kind of otherworldly energy.",
    exits: {
      'Path Back (Outside Bag End)': 'outsideBagEnd',
      'Deeper into the Dark Woods': 'darkWoods'
    },
    items: ['stick'],
    visited: false,
    imageUrl: 'https://images.unsplash.com/photo-1511497584788-876760111969?w=800&q=80',
    // 2D grid layout - forest path
    gridWidth: 12,
    gridHeight: 10,
    playerSpawnPosition: { x: 6, y: 6 },
    itemPositions: {
      'stick': { x: 3, y: 4 }
    },
    walls: [
      // Trees scattered throughout
      { x: 1, y: 1 }, { x: 2, y: 2 }, { x: 4, y: 1 }, { x: 3, y: 3 },
      { x: 7, y: 2 }, { x: 9, y: 1 }, { x: 10, y: 3 },
      { x: 1, y: 5 }, { x: 2, y: 6 }, { x: 4, y: 7 }, { x: 5, y: 5 },
      { x: 8, y: 6 }, { x: 9, y: 8 }, { x: 10, y: 5 }, { x: 11, y: 7 },
      { x: 0, y: 2 }, { x: 0, y: 7 }, { x: 11, y: 2 }, { x: 11, y: 9 }
    ],
    exitPositions: {
      'Path Back (Outside Bag End)': { x: 6, y: 9 },
      'Deeper into the Dark Woods': { x: 6, y: 0 }
    }
  },
  darkWoods: {
    id: 'darkWoods',
    name: "The Dark Woods",
    description: "The trees here are twisted and ancient. You hear a low growling sound that definitely doesn't belong in the Shire. You see what appears to be a rift in reality itself - a tear in the fabric of the world, crackling with strange energy. Half-buried in the dirt, you notice a large pouch of gold. A mysterious merchant named Barliman has set up a small camp here, seemingly unfazed by the rift's eerie presence.",
    exits: {
      'Path Back (Shire Woods)': 'shireWoods',
      'The Rift (Enter the Upside Down)': 'upsideDown'
    },
    items: ['goldCoins50'],
    visited: false,
    imageUrl: 'https://images.unsplash.com/photo-1516339901601-2e1b62dc0c45?w=800&q=80',
    merchant: {
      name: 'Barliman the Trader',
      greeting: 'Ah, a brave soul venturing near the rift! I deal in rare goods for those daring enough to venture into the unknown. Take a look at what I have - you\'ll need proper equipment if you\'re going in there!',
      shopItems: [
        { itemId: 'elvenCloak', price: 150, stock: 1 },
        { itemId: 'masterSword', price: 200, stock: 1 },
        { itemId: 'potion', price: 25 },
        { itemId: 'manaPotion', price: 25 },
        { itemId: 'bread', price: 15 }
      ]
    },
    // 2D grid layout - ominous clearing with merchant camp
    gridWidth: 14,
    gridHeight: 10,
    playerSpawnPosition: { x: 7, y: 6 },
    itemPositions: {
      'goldCoins50': { x: 10, y: 3 }
    },
    walls: [
      // Dense twisted trees around the perimeter
      { x: 0, y: 1 }, { x: 1, y: 0 }, { x: 2, y: 1 }, { x: 3, y: 0 },
      { x: 11, y: 0 }, { x: 12, y: 1 }, { x: 13, y: 2 },
      { x: 0, y: 7 }, { x: 1, y: 9 }, { x: 2, y: 8 },
      { x: 11, y: 9 }, { x: 12, y: 8 }, { x: 13, y: 7 },
      // Merchant's tent/camp (left side)
      { x: 2, y: 3 }, { x: 3, y: 3 }, { x: 4, y: 3 },
      { x: 2, y: 4 }, { x: 4, y: 4 },
      // More scattered trees
      { x: 8, y: 1 }, { x: 5, y: 6 }, { x: 9, y: 7 }
    ],
    exitPositions: {
      'Path Back (Shire Woods)': { x: 7, y: 9 },
      'The Rift (Enter the Upside Down)': { x: 7, y: 0 }
    },
    merchantPosition: { x: 3, y: 4 }  // Barliman standing by his tent
  },
  upsideDown: {
    id: 'upsideDown',
    name: "The Upside Down",
    description: "You've crossed through the rift into a nightmarish mirror of the Shire. Everything is covered in dark vines and floating particles. In the distance, you can see what looks like Rivendell, but corrupted and twisted. A path winds deeper into the darkness.",
    exits: {
      'Back Through the Rift': 'darkWoods',
      'Dark Path (Deeper into the Upside Down)': 'corruptedRivendell'
    },
    items: ['strangeArtifact'],
    visited: false,
    imageUrl: 'https://images.unsplash.com/photo-1518709766631-a6a7f45921c3?w=800&q=80',
    // 2D grid layout - corrupted nightmare realm
    gridWidth: 12,
    gridHeight: 10,
    playerSpawnPosition: { x: 6, y: 6 },
    itemPositions: {
      'strangeArtifact': { x: 6, y: 3 }
    },
    walls: [
      // Corrupted vines and obstacles scattered chaotically
      { x: 1, y: 2 }, { x: 2, y: 3 }, { x: 3, y: 2 },
      { x: 8, y: 2 }, { x: 9, y: 3 }, { x: 10, y: 2 },
      { x: 0, y: 5 }, { x: 1, y: 6 }, { x: 2, y: 7 },
      { x: 9, y: 6 }, { x: 10, y: 7 }, { x: 11, y: 5 },
      { x: 4, y: 5 }, { x: 7, y: 6 },
      // Pulsing corruption nodes
      { x: 3, y: 8 }, { x: 8, y: 8 }
    ],
    exitPositions: {
      'Back Through the Rift': { x: 6, y: 9 },
      'Dark Path (Deeper into the Upside Down)': { x: 6, y: 0 }
    }
  },
  corruptedRivendell: {
    id: 'corruptedRivendell',
    name: "Corrupted Rivendell",
    description: "The once-magnificent halls of Rivendell are now draped in shadow and decay. Beautiful arches are wrapped in pulsing vines, and the gentle waterfalls have turned to streams of dark ichor. Strange whispers echo through the corrupted halls. Despite the corruption, you can still sense ancient elven magic lingering here - perhaps there is hope yet.",
    exits: {
      'Path Back (The Upside Down)': 'upsideDown'
    },
    items: [],
    visited: false,
    imageUrl: 'https://images.unsplash.com/photo-1584132967334-10e028bd69f7?w=800&q=80',
    // 2D grid layout - corrupted elven halls
    gridWidth: 16,
    gridHeight: 12,
    playerSpawnPosition: { x: 8, y: 8 },
    itemPositions: {},
    walls: [
      // Outer hall walls
      { x: 0, y: 0 }, { x: 1, y: 0 }, { x: 2, y: 0 }, { x: 3, y: 0 }, { x: 4, y: 0 }, { x: 5, y: 0 }, { x: 6, y: 0 }, { x: 7, y: 0 },
      { x: 8, y: 0 }, { x: 9, y: 0 }, { x: 10, y: 0 }, { x: 11, y: 0 }, { x: 12, y: 0 }, { x: 13, y: 0 }, { x: 14, y: 0 }, { x: 15, y: 0 },
      { x: 0, y: 1 }, { x: 15, y: 1 },
      { x: 0, y: 2 }, { x: 15, y: 2 },
      { x: 0, y: 3 }, { x: 15, y: 3 },
      { x: 0, y: 4 }, { x: 15, y: 4 },
      { x: 0, y: 5 }, { x: 15, y: 5 },
      { x: 0, y: 6 }, { x: 15, y: 6 },
      { x: 0, y: 7 }, { x: 15, y: 7 },
      { x: 0, y: 8 }, { x: 15, y: 8 },
      { x: 0, y: 9 }, { x: 15, y: 9 },
      { x: 0, y: 10 }, { x: 15, y: 10 },
      { x: 0, y: 11 }, { x: 1, y: 11 }, { x: 2, y: 11 }, { x: 3, y: 11 }, { x: 4, y: 11 }, { x: 5, y: 11 }, { x: 6, y: 11 }, { x: 7, y: 11 },
      { x: 9, y: 11 }, { x: 10, y: 11 }, { x: 11, y: 11 }, { x: 12, y: 11 }, { x: 13, y: 11 }, { x: 14, y: 11 }, { x: 15, y: 11 },
      // Corrupted pillars
      { x: 3, y: 3 }, { x: 3, y: 4 }, { x: 12, y: 3 }, { x: 12, y: 4 },
      { x: 3, y: 7 }, { x: 3, y: 8 }, { x: 12, y: 7 }, { x: 12, y: 8 },
      // Vine-covered arches
      { x: 7, y: 2 }, { x: 8, y: 2 }, { x: 7, y: 5 }, { x: 8, y: 5 }
    ],
    exitPositions: {
      'Path Back (The Upside Down)': { x: 8, y: 11 }
    }
  },
  toolShed: {
    id: 'toolShed',
    name: "Zilbo's Tool Shed",
    description: "Your trusty tool shed, filled with gardening tools and supplies. It's a bit cluttered, but you can usually find what you need here. There's also a medium-sized pouch of gold tucked behind some old rakes.",
    exits: {
      'Back Outside': 'outsideBagEnd'
    },
    items: ['sword', 'shield', 'helmet', 'armor', 'boots', 'gloves', 'potion', 'manaPotion', 'goldCoins25'],
    visited: false,
    imageUrl: 'https://images.unsplash.com/photo-1565183997392-2f8861d9b12a?w=800&q=80',
    // 2D grid layout - cluttered tool shed with equipment
    gridWidth: 10,
    gridHeight: 8,
    playerSpawnPosition: { x: 5, y: 4 },
    itemPositions: {
      'sword': { x: 2, y: 2 },
      'shield': { x: 3, y: 2 },
      'helmet': { x: 7, y: 1 },
      'armor': { x: 7, y: 2 },
      'boots': { x: 6, y: 4 },
      'gloves': { x: 7, y: 4 },
      'potion': { x: 2, y: 5 },
      'manaPotion': { x: 3, y: 5 },
      'goldCoins25': { x: 8, y: 6 }
    },
    walls: [
      // Shed walls
      { x: 0, y: 0 }, { x: 1, y: 0 }, { x: 2, y: 0 }, { x: 3, y: 0 }, { x: 4, y: 0 }, { x: 5, y: 0 }, { x: 6, y: 0 }, { x: 7, y: 0 }, { x: 8, y: 0 }, { x: 9, y: 0 },
      { x: 0, y: 1 }, { x: 9, y: 1 },
      { x: 0, y: 2 }, { x: 9, y: 2 },
      { x: 0, y: 3 }, { x: 9, y: 3 },
      { x: 0, y: 4 }, { x: 9, y: 4 },
      { x: 0, y: 5 }, { x: 9, y: 5 },
      { x: 0, y: 6 }, { x: 9, y: 6 },
      { x: 0, y: 7 }, { x: 1, y: 7 }, { x: 2, y: 7 }, { x: 3, y: 7 }, { x: 6, y: 7 }, { x: 7, y: 7 }, { x: 8, y: 7 }, { x: 9, y: 7 },
      // Storage boxes and workbench
      { x: 1, y: 1 }, { x: 4, y: 3 }, { x: 5, y: 3 }
    ],
    exitPositions: {
      'Back Outside': { x: 5, y: 7 }
    }
  }
};

export const initialItems: { [id: string]: Item } = {
  poster: {
    id: 'poster',
    name: 'Stranger Things Poster',
    description: 'A mysterious poster showing children in the 1980s. How did this get here?',
    takeable: false,
    itemType: 'misc'
  },
  pipe: {
    id: 'pipe',
    name: 'Old Smoking Pipe',
    description: "Your grandfather's old pipe. It might come in handy.",
    takeable: true,
    itemType: 'misc'
  },
  ring: {
    id: 'ring',
    name: 'The One Ring',
    description: 'A small, glowing ring. It seems to pulse with a strange energy.',
    takeable: true,
    itemType: 'misc'
  },
  bread: {
    id: 'bread',
    name: 'Lembas Bread',
    description: 'Elven waybread. One bite is enough to fill the stomach of a grown man. Restores 20 health.',
    takeable: true,
    consumable: true,
    healthRestore: 20,
    itemType: 'consumable'
  },
  lantern: {
    id: 'lantern',
    name: 'Old Lantern',
    description: 'A sturdy lantern that still has oil in it. Perfect for dark places.',
    takeable: true,
    itemType: 'misc'
  },
  stick: {
    id: 'stick',
    name: 'Sturdy Stick',
    description: 'A thick wooden stick. Could be used as a weapon in a pinch. (Damage: 2)',
    takeable: true,
    damage: 2,
    itemType: 'weapon'
  },
  strangeArtifact: {
    id: 'strangeArtifact',
    name: 'Glowing Artifact',
    description: 'A small, glowing object pulsing with otherworldly energy. It feels both ancient and futuristic.',
    takeable: true,
    itemType: 'misc'
  },
  sword: {
    id: 'sword',
    name: 'Iron Sword',
    description: 'A sharp iron sword, useful for defending yourself. (Damage: 5)',
    takeable: true,
    damage: 5,
    itemType: 'weapon'
  },
  shield: {
    id: 'shield',
    name: 'Wooden Shield',
    description: 'A sturdy wooden shield to block attacks. (Defense: 5)',
    takeable: true,
    defense: 5,
    itemType: 'shield'
  },
  helmet: {
    id: 'helmet',
    name: 'Leather Helmet',
    description: 'A protective leather helmet. (Defense: 2)',
    takeable: true,
    defense: 2,
    itemType: 'helmet'
  },
  armor: {
    id: 'armor',
    name: 'Chainmail Armor',
    description: 'A suit of chainmail armor for protection in battle. (Defense: 8, Warmth: 3)',
    takeable: true,
    defense: 8,
    warmth: 3,
    itemType: 'armor'
  },
  boots: {
    id: 'boots',
    name: 'Travelers Boots',
    description: 'Sturdy boots for long journeys. (Defense: 1, Warmth: 2)',
    takeable: true,
    defense: 1,
    warmth: 2,
    itemType: 'boots'
  },
  gloves: {
    id: 'gloves',
    name: 'Leather Gloves',
    description: 'Durable leather gloves to protect your hands. (Defense: 1, Warmth: 1)',
    takeable: true,
    defense: 1,
    warmth: 1,
    itemType: 'gloves'
  },
  potion: {
    id: 'potion',
    name: 'Health Potion',
    description: 'A red potion that restores health when consumed.',
    takeable: true,
    consumable: true,
    healthRestore: 30,
    itemType: 'consumable'
  },
  manaPotion: {
    id: 'manaPotion',
    name: 'Mana Potion',
    description: 'A blue potion that restores mana when consumed.',
    takeable: true,
    consumable: true,
    manaRestore: 30,
    itemType: 'consumable'
  },
  soup: {
    id: 'soup',
    name: 'Bowl of Hot Soup',
    description: 'A delicious bowl of hot soup. The aroma alone makes you feel better. This will restore you to full health and mana.',
    takeable: true,
    consumable: true,
    healthRestore: 100,
    manaRestore: 100,
    itemType: 'consumable'
  },
  goldCoins10: {
    id: 'goldCoins10',
    name: 'Small Pouch of Gold',
    description: 'A small leather pouch containing 10 gold coins.',
    takeable: true,
    itemType: 'currency',
    goldValue: 10
  },
  goldCoins25: {
    id: 'goldCoins25',
    name: 'Medium Pouch of Gold',
    description: 'A leather pouch containing 25 gold coins.',
    takeable: true,
    itemType: 'currency',
    goldValue: 25
  },
  goldCoins50: {
    id: 'goldCoins50',
    name: 'Large Pouch of Gold',
    description: 'A heavy leather pouch containing 50 gold coins.',
    takeable: true,
    itemType: 'currency',
    goldValue: 50
  },
  elvenCloak: {
    id: 'elvenCloak',
    name: 'Elven Cloak',
    description: 'A beautifully crafted elven cloak that shimmers with magical protection. (Defense: 10, Warmth: 5)',
    takeable: true,
    defense: 10,
    warmth: 5,
    itemType: 'armor'
  },
  masterSword: {
    id: 'masterSword',
    name: 'Master Sword',
    description: 'A legendary sword forged by master smiths. Its blade gleams with power. (Damage: 15)',
    takeable: true,
    damage: 15,
    itemType: 'weapon'
  }
};
