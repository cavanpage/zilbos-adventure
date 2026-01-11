export interface Room {
  id: string;
  name: string;
  description: string;
  exits: { [exitName: string]: string }; // exitName is the display name, value is the roomId
  items: string[];
  visited: boolean;
  imageUrl?: string; // Optional AI-generated image for the room
  merchant?: Merchant; // Optional merchant in this room
  // 2D grid-based room visualization
  gridWidth?: number;      // Number of tiles wide (default: 10)
  gridHeight?: number;     // Number of tiles tall (default: 8)
  itemPositions?: { [itemId: string]: { x: number; y: number } };  // Item coordinates
  playerSpawnPosition?: { x: number; y: number };  // Where player appears when entering
  walls?: { x: number; y: number }[];  // Impassable tiles (furniture, etc.)
  exitPositions?: { [exitName: string]: { x: number; y: number } };  // Visual markers for exits
  merchantPosition?: { x: number; y: number };  // Where merchant stands (if present)
}

export interface Merchant {
  name: string;
  greeting: string;
  shopItems: ShopItem[];
}

export interface ShopItem {
  itemId: string;
  price: number;
  stock?: number; // Optional limited stock, undefined = unlimited
}

export interface Item {
  id: string;
  name: string;
  description: string;
  takeable: boolean;
  consumable?: boolean;
  healthRestore?: number;
  manaRestore?: number;
  // Equipment stats
  damage?: number;      // Weapon damage
  defense?: number;     // Armor/shield defense
  warmth?: number;      // Clothing warmth
  itemType?: 'weapon' | 'shield' | 'helmet' | 'armor' | 'boots' | 'gloves' | 'consumable' | 'misc' | 'currency';
  goldValue?: number;   // Amount of gold this item is worth (for currency items)
}

export interface Quest {
  id: string;
  name: string;
  description: string;
  status: 'locked' | 'available' | 'active' | 'completed';
  objectives: QuestObjective[];
  rewards?: {
    health?: number;
    mana?: number;
    experience?: number;
    gold?: number;
  };
  completionMessage?: string;
  nextQuestId?: string; // Quest that appears after this one is completed
}

export interface QuestObjective {
  id: string;
  description: string;
  type: 'visit' | 'collect' | 'talk';
  target: string; // Room ID or Item ID
  completed: boolean;
}

export interface EquipmentSlots {
  weapon?: string;    // Item ID
  shield?: string;    // Item ID
  helmet?: string;    // Item ID
  armor?: string;     // Item ID
  boots?: string;     // Item ID
  gloves?: string;    // Item ID
}

export interface GameStateSnapshot {
  currentRoomId: string;
  inventory: string[];
  rooms: { [id: string]: Room };
  health: number;
  mana: number;
  outputHistory: string[];
  quests: { [id: string]: Quest };
  level: number;
  xp: number;
  maxHealth: number;
  maxMana: number;
  statPoints: number;
  gold: number;
  equipment: EquipmentSlots;
  playerPosition: { x: number; y: number };  // Player position in 2D grid
}

export interface GameState {
  currentRoomId: string;
  inventory: string[];
  rooms: { [id: string]: Room };
  items: { [id: string]: Item };
  quests: { [id: string]: Quest };
  gameStarted: boolean;
  commandHistory: string[];
  outputHistory: string[];
  health: number;
  maxHealth: number;
  mana: number;
  maxMana: number;
  level: number;
  xp: number;
  xpToNextLevel: number;
  statPoints: number;
  gold: number;
  equipment: EquipmentSlots;
  playerPosition: { x: number; y: number };  // Current tile position in room
  previousStates: GameStateSnapshot[];
}
