import { createSlice, type PayloadAction } from '@reduxjs/toolkit';
import type { GameState, GameStateSnapshot, EquipmentSlots } from '../types/game';
import { initialRooms, initialItems } from '../data/initialGameData';
import { initialQuests } from '../data/initialQuestData';

// Helper function to calculate XP needed for next level
const calculateXPForLevel = (level: number): number => {
  // XP needed = 100 * level (gets progressively harder)
  return 100 * level;
};

// Helper function to create a snapshot of the current state
const createSnapshot = (state: GameState): GameStateSnapshot => ({
  currentRoomId: state.currentRoomId,
  inventory: [...state.inventory],
  rooms: JSON.parse(JSON.stringify(state.rooms)), // Deep copy
  health: state.health,
  mana: state.mana,
  outputHistory: [...state.outputHistory],
  quests: JSON.parse(JSON.stringify(state.quests)), // Deep copy
  level: state.level,
  xp: state.xp,
  maxHealth: state.maxHealth,
  maxMana: state.maxMana,
  statPoints: state.statPoints,
  gold: state.gold,
  equipment: { ...state.equipment },
  playerPosition: { ...state.playerPosition }
});

// Helper function to save state before mutations
const saveStateBefore = (state: GameState) => {
  const snapshot = createSnapshot(state);
  state.previousStates.push(snapshot);
  // Keep only last 10 states to avoid memory issues
  if (state.previousStates.length > 10) {
    state.previousStates.shift();
  }
};

const initialState: GameState = {
  currentRoomId: 'bagEnd',
  inventory: [],
  rooms: initialRooms,
  items: initialItems,
  quests: initialQuests,
  gameStarted: false,
  commandHistory: [],
  outputHistory: [],
  health: 75,
  maxHealth: 100,
  mana: 75,
  maxMana: 100,
  level: 1,
  xp: 0,
  xpToNextLevel: 100,
  statPoints: 0,
  gold: 50,
  equipment: {},
  playerPosition: { x: 6, y: 4 },  // Default spawn in Bag End
  previousStates: []
};

const gameSlice = createSlice({
  name: 'game',
  initialState,
  reducers: {
    startGame: (state) => {
      state.gameStarted = true;
      state.outputHistory.push('='.repeat(60));
      state.outputHistory.push('ZILBO ZAGGINZ: A STRANGE ADVENTURE');
      state.outputHistory.push('='.repeat(60));
      state.outputHistory.push('');
      state.outputHistory.push('Welcome, traveler! You are Zilbo Zagginz, a humble hobbit whose life is about to become very strange indeed...');
      state.outputHistory.push('');
      const currentRoom = state.rooms[state.currentRoomId];
      currentRoom.visited = true;
      state.outputHistory.push(`**${currentRoom.name}**`);
      state.outputHistory.push(currentRoom.description);
      if (currentRoom.items.length > 0) {
        state.outputHistory.push('');
        state.outputHistory.push(`You can see: ${currentRoom.items.map(id => state.items[id].name).join(', ')}`);
      }
    },
    movePlayer: (state, action: PayloadAction<string>) => {
      const exitName = action.payload;
      const currentRoom = state.rooms[state.currentRoomId];

      // Try to find exit by exact match or partial match (case-insensitive)
      const exitKey = Object.keys(currentRoom.exits).find(key =>
        key.toLowerCase() === exitName.toLowerCase() ||
        key.toLowerCase().includes(exitName.toLowerCase())
      );

      if (exitKey && currentRoom.exits[exitKey]) {
        saveStateBefore(state);
        state.currentRoomId = currentRoom.exits[exitKey];
        const newRoom = state.rooms[state.currentRoomId];
        newRoom.visited = true;

        // Set player position to spawn point in new room
        const spawnPos = newRoom.playerSpawnPosition || { x: 6, y: 4 };
        state.playerPosition = spawnPos;

        state.outputHistory.push('');
        state.outputHistory.push(`**${newRoom.name}**`);
        state.outputHistory.push(newRoom.description);
        if (newRoom.items.length > 0) {
          state.outputHistory.push('');
          state.outputHistory.push(`You can see: ${newRoom.items.map(id => state.items[id].name).join(', ')}`);
        }
      } else {
        state.outputHistory.push("You can't go that way.");
      }
    },
    takeItem: (state, action: PayloadAction<string>) => {
      const itemName = action.payload.toLowerCase();
      const currentRoom = state.rooms[state.currentRoomId];

      const itemId = currentRoom.items.find(id =>
        state.items[id].name.toLowerCase().includes(itemName)
      );

      if (itemId && state.items[itemId].takeable) {
        saveStateBefore(state);
        currentRoom.items = currentRoom.items.filter(id => id !== itemId);

        const item = state.items[itemId];

        // Handle currency items - add gold directly instead of to inventory
        if (item.itemType === 'currency' && item.goldValue) {
          state.gold += item.goldValue;
          state.outputHistory.push(`Taken: ${item.name} (+${item.goldValue} gold)`);
          state.outputHistory.push(`You now have ${state.gold} gold.`);
        } else {
          state.inventory.push(itemId);
          state.outputHistory.push(`Taken: ${item.name}`);
        }
      } else if (itemId && !state.items[itemId].takeable) {
        state.outputHistory.push("You can't take that.");
      } else {
        state.outputHistory.push("You don't see that here.");
      }
    },
    takeAllItems: (state) => {
      const currentRoom = state.rooms[state.currentRoomId];
      const takeableItems = currentRoom.items.filter(id => state.items[id].takeable);

      if (takeableItems.length === 0) {
        state.outputHistory.push("There's nothing here you can take.");
        return;
      }

      saveStateBefore(state);
      const itemNames: string[] = [];
      let totalGold = 0;

      takeableItems.forEach(itemId => {
        const item = state.items[itemId];
        if (item.itemType === 'currency' && item.goldValue) {
          totalGold += item.goldValue;
          state.gold += item.goldValue;
        } else {
          state.inventory.push(itemId);
          itemNames.push(item.name);
        }
      });

      currentRoom.items = currentRoom.items.filter(id => !state.items[id].takeable);

      if (itemNames.length > 0) {
        state.outputHistory.push(`You take all the items: ${itemNames.join(', ')}`);
        state.outputHistory.push(`(${itemNames.length} item${itemNames.length !== 1 ? 's' : ''} added to inventory)`);
      }
      if (totalGold > 0) {
        state.outputHistory.push(`+${totalGold} gold! You now have ${state.gold} gold.`);
      }
    },
    examineItem: (state, action: PayloadAction<string>) => {
      const itemName = action.payload.toLowerCase();
      const currentRoom = state.rooms[state.currentRoomId];

      const roomItemId = currentRoom.items.find(id =>
        state.items[id].name.toLowerCase().includes(itemName)
      );
      const inventoryItemId = state.inventory.find(id =>
        state.items[id].name.toLowerCase().includes(itemName)
      );

      const itemId = roomItemId || inventoryItemId;

      if (itemId) {
        state.outputHistory.push(state.items[itemId].description);
      } else {
        state.outputHistory.push("You don't see that here.");
      }
    },
    lookAround: (state) => {
      const currentRoom = state.rooms[state.currentRoomId];
      state.outputHistory.push('');
      state.outputHistory.push(`**${currentRoom.name}**`);
      state.outputHistory.push(currentRoom.description);
      if (currentRoom.items.length > 0) {
        state.outputHistory.push('');
        state.outputHistory.push(`You can see: ${currentRoom.items.map(id => state.items[id].name).join(', ')}`);
      }
      const exits = Object.keys(currentRoom.exits);
      if (exits.length > 0) {
        state.outputHistory.push('');
        state.outputHistory.push('Exits:');
        exits.forEach(exit => {
          state.outputHistory.push(`  → ${exit}`);
        });
      }
    },
    showInventory: (state) => {
      if (state.inventory.length === 0) {
        state.outputHistory.push("You aren't carrying anything.");
      } else {
        state.outputHistory.push('You are carrying:');
        state.inventory.forEach(id => {
          state.outputHistory.push(`  - ${state.items[id].name}`);
        });
      }
    },
    consumeItem: (state, action: PayloadAction<string>) => {
      const itemName = action.payload.toLowerCase();
      const itemId = state.inventory.find(id =>
        state.items[id].name.toLowerCase().includes(itemName)
      );

      if (!itemId) {
        state.outputHistory.push("You don't have that item.");
        return;
      }

      const item = state.items[itemId];

      if (!item.consumable) {
        state.outputHistory.push("You can't consume that.");
        return;
      }

      saveStateBefore(state);
      state.inventory = state.inventory.filter(id => id !== itemId);

      let healthRestored = 0;
      let manaRestored = 0;

      if (item.healthRestore) {
        const newHealth = Math.min(state.health + item.healthRestore, state.maxHealth);
        healthRestored = newHealth - state.health;
        state.health = newHealth;
      }

      if (item.manaRestore) {
        const newMana = Math.min(state.mana + item.manaRestore, state.maxMana);
        manaRestored = newMana - state.mana;
        state.mana = newMana;
      }

      state.outputHistory.push(`You consume the ${item.name}.`);
      if (healthRestored > 0) {
        state.outputHistory.push(`Health restored: +${healthRestored} HP (${state.health}/${state.maxHealth})`);
      }
      if (manaRestored > 0) {
        state.outputHistory.push(`Mana restored: +${manaRestored} MP (${state.mana}/${state.maxMana})`);
      }
    },
    showStats: (state) => {
      state.outputHistory.push('');
      state.outputHistory.push('=== ZILBO\'S STATUS ===');
      state.outputHistory.push(`Level: ${state.level} (XP: ${state.xp}/${state.xpToNextLevel})`);
      state.outputHistory.push(`Health: ${state.health}/${state.maxHealth} HP`);
      state.outputHistory.push(`Mana: ${state.mana}/${state.maxMana} MP`);
      state.outputHistory.push(`Gold: ${state.gold}`);
      if (state.statPoints > 0) {
        state.outputHistory.push(`Stat Points: ${state.statPoints} (Type "stats spend health" or "stats spend mana")`);
      }
      state.outputHistory.push('=====================');
    },
    addCommand: (state, action: PayloadAction<string>) => {
      state.commandHistory.push(action.payload);
      state.outputHistory.push('');
      state.outputHistory.push(`> ${action.payload}`);
    },
    addOutput: (state, action: PayloadAction<string>) => {
      state.outputHistory.push(action.payload);
    },
    saveGame: (state) => {
      localStorage.setItem('zilboZagginzSave', JSON.stringify(state));
      state.outputHistory.push('Game saved successfully!');
    },
    loadGame: (_state, action: PayloadAction<GameState>) => {
      return { ...action.payload };
    },
    resetGame: () => {
      localStorage.removeItem('zilboZagginzSave');
      return initialState;
    },
    undoLastAction: (state) => {
      if (state.previousStates.length === 0) {
        state.outputHistory.push("Nothing to undo.");
        return;
      }

      const previousState = state.previousStates.pop()!;
      state.currentRoomId = previousState.currentRoomId;
      state.inventory = previousState.inventory;
      state.rooms = previousState.rooms;
      state.health = previousState.health;
      state.mana = previousState.mana;
      state.maxHealth = previousState.maxHealth;
      state.maxMana = previousState.maxMana;
      state.level = previousState.level;
      state.xp = previousState.xp;
      state.statPoints = previousState.statPoints;
      state.gold = previousState.gold;
      state.equipment = previousState.equipment;
      state.quests = previousState.quests;
      state.playerPosition = previousState.playerPosition;
      state.outputHistory = previousState.outputHistory;
      state.outputHistory.push('');
      state.outputHistory.push('Action undone.');
    },
    acceptQuest: (state, action: PayloadAction<string>) => {
      const questId = action.payload;
      const quest = state.quests[questId];

      if (!quest) {
        state.outputHistory.push("Quest not found.");
        return;
      }

      if (quest.status === 'locked') {
        state.outputHistory.push("This quest is not available yet.");
        return;
      }

      if (quest.status === 'active') {
        state.outputHistory.push("You've already accepted this quest.");
        return;
      }

      if (quest.status === 'completed') {
        state.outputHistory.push("You've already completed this quest.");
        return;
      }

      quest.status = 'active';
      state.outputHistory.push('');
      state.outputHistory.push(`Quest accepted: ${quest.name}`);
      state.outputHistory.push(quest.description);
      state.outputHistory.push('');
      state.outputHistory.push('Objectives:');
      quest.objectives.forEach(obj => {
        state.outputHistory.push(`  - ${obj.description}`);
      });
    },
    checkQuestProgress: (state) => {
      // Check all active quests for completion
      Object.values(state.quests).forEach(quest => {
        if (quest.status === 'active') {
          // Update objectives based on current state
          quest.objectives.forEach(objective => {
            if (!objective.completed) {
              if (objective.type === 'visit' && state.rooms[objective.target]?.visited) {
                objective.completed = true;
              } else if (objective.type === 'collect' && state.inventory.includes(objective.target)) {
                objective.completed = true;
              }
            }
          });

          // Check if all objectives are completed
          const allCompleted = quest.objectives.every(obj => obj.completed);
          if (allCompleted && quest.status === 'active') {
            quest.status = 'completed';
            state.outputHistory.push('');
            state.outputHistory.push('='.repeat(50));
            state.outputHistory.push(`QUEST COMPLETED: ${quest.name}`);
            state.outputHistory.push('='.repeat(50));
            if (quest.completionMessage) {
              state.outputHistory.push(quest.completionMessage);
            }

            // Apply rewards
            if (quest.rewards) {
              if (quest.rewards.health) {
                const newHealth = Math.min(state.health + quest.rewards.health, state.maxHealth);
                const restored = newHealth - state.health;
                state.health = newHealth;
                state.outputHistory.push(`Reward: +${restored} Health (${state.health}/${state.maxHealth})`);
              }
              if (quest.rewards.mana) {
                const newMana = Math.min(state.mana + quest.rewards.mana, state.maxMana);
                const restored = newMana - state.mana;
                state.mana = newMana;
                state.outputHistory.push(`Reward: +${restored} Mana (${state.mana}/${state.maxMana})`);
              }
              if (quest.rewards.gold) {
                state.gold += quest.rewards.gold;
                state.outputHistory.push(`Reward: +${quest.rewards.gold} Gold (${state.gold} total)`);
              }
              if (quest.rewards.experience) {
                state.xp += quest.rewards.experience;
                state.outputHistory.push(`Reward: +${quest.rewards.experience} XP`);

                // Check for level up
                while (state.xp >= state.xpToNextLevel && state.level < 50) {
                  state.xp -= state.xpToNextLevel;
                  state.level += 1;
                  state.statPoints += 1;
                  state.xpToNextLevel = calculateXPForLevel(state.level);

                  state.outputHistory.push('');
                  state.outputHistory.push('*** LEVEL UP! ***');
                  state.outputHistory.push(`You are now level ${state.level}!`);
                  state.outputHistory.push(`You have 1 stat point to spend. Type "stats spend" to allocate it.`);
                  state.outputHistory.push('');
                }
              }
            }
            state.outputHistory.push('='.repeat(50));

            // Unlock next quest if available
            if (quest.nextQuestId && state.quests[quest.nextQuestId]) {
              const nextQuest = state.quests[quest.nextQuestId];
              if (nextQuest.status === 'locked') {
                nextQuest.status = 'available';
                state.outputHistory.push('');
                state.outputHistory.push('*** NEW QUEST AVAILABLE ***');
                state.outputHistory.push(`${nextQuest.name}`);
                state.outputHistory.push(`Type "quest accept ${quest.nextQuestId}" or click the quest in the sidebar.`);
              }
            }
          }
        }
      });
    },
    showQuests: (state) => {
      const availableQuests = Object.values(state.quests).filter(q => q.status === 'available');
      const activeQuests = Object.values(state.quests).filter(q => q.status === 'active');
      const completedQuests = Object.values(state.quests).filter(q => q.status === 'completed');

      state.outputHistory.push('');
      state.outputHistory.push('=== QUEST LOG ===');

      if (activeQuests.length > 0) {
        state.outputHistory.push('');
        state.outputHistory.push('ACTIVE QUESTS:');
        activeQuests.forEach(quest => {
          state.outputHistory.push(`  ${quest.name}`);
          quest.objectives.forEach(obj => {
            const status = obj.completed ? '[X]' : '[ ]';
            state.outputHistory.push(`    ${status} ${obj.description}`);
          });
        });
      }

      if (availableQuests.length > 0) {
        state.outputHistory.push('');
        state.outputHistory.push('AVAILABLE QUESTS:');
        availableQuests.forEach(quest => {
          state.outputHistory.push(`  ${quest.name} - Type "quest accept ${quest.id}"`);
        });
      }

      if (completedQuests.length > 0) {
        state.outputHistory.push('');
        state.outputHistory.push('COMPLETED QUESTS:');
        completedQuests.forEach(quest => {
          state.outputHistory.push(`  ${quest.name}`);
        });
      }

      if (availableQuests.length === 0 && activeQuests.length === 0 && completedQuests.length === 0) {
        state.outputHistory.push('No quests available.');
      }
      state.outputHistory.push('================');
    },
    spendStatPoint: (state, action: PayloadAction<'health' | 'mana'>) => {
      const stat = action.payload;

      if (state.statPoints <= 0) {
        state.outputHistory.push("You don't have any stat points to spend.");
        return;
      }

      saveStateBefore(state);
      state.statPoints -= 1;

      if (stat === 'health') {
        state.maxHealth += 10;
        state.outputHistory.push(`+10 Max Health! (${state.maxHealth})`);
        state.outputHistory.push(`Current Health: ${state.health}/${state.maxHealth}`);
      } else if (stat === 'mana') {
        state.maxMana += 10;
        state.outputHistory.push(`+10 Max Mana! (${state.maxMana})`);
        state.outputHistory.push(`Current Mana: ${state.mana}/${state.maxMana}`);
      }

      if (state.statPoints > 0) {
        state.outputHistory.push(`You have ${state.statPoints} stat point(s) remaining.`);
      }
    },
    talkToMerchant: (state) => {
      const currentRoom = state.rooms[state.currentRoomId];
      if (!currentRoom.merchant) {
        state.outputHistory.push("There's no one here to talk to.");
        return;
      }

      const merchant = currentRoom.merchant;
      state.outputHistory.push('');
      state.outputHistory.push(`**${merchant.name}**`);
      state.outputHistory.push(merchant.greeting);
      state.outputHistory.push('');
      state.outputHistory.push('Items for sale:');
      merchant.shopItems.forEach(shopItem => {
        const item = state.items[shopItem.itemId];
        const stockInfo = shopItem.stock !== undefined ? ` (${shopItem.stock} in stock)` : '';
        state.outputHistory.push(`  - ${item.name}: ${shopItem.price} gold${stockInfo}`);
      });
      state.outputHistory.push('');
      state.outputHistory.push(`You have ${state.gold} gold.`);
      state.outputHistory.push(`Type "buy [item name]" to purchase an item.`);
    },
    buyItem: (state, action: PayloadAction<string>) => {
      const itemName = action.payload.toLowerCase();
      const currentRoom = state.rooms[state.currentRoomId];

      if (!currentRoom.merchant) {
        state.outputHistory.push("There's no merchant here.");
        return;
      }

      const merchant = currentRoom.merchant;

      // Find the shop item
      const shopItemIndex = merchant.shopItems.findIndex(si =>
        state.items[si.itemId].name.toLowerCase().includes(itemName)
      );

      if (shopItemIndex === -1) {
        state.outputHistory.push("The merchant doesn't sell that item.");
        return;
      }

      const shopItem = merchant.shopItems[shopItemIndex];
      const item = state.items[shopItem.itemId];

      // Check stock
      if (shopItem.stock !== undefined && shopItem.stock <= 0) {
        state.outputHistory.push("That item is out of stock.");
        return;
      }

      // Check if player has enough gold
      if (state.gold < shopItem.price) {
        state.outputHistory.push(`You don't have enough gold. ${item.name} costs ${shopItem.price} gold, but you only have ${state.gold} gold.`);
        return;
      }

      // Process purchase
      saveStateBefore(state);
      state.gold -= shopItem.price;
      state.inventory.push(shopItem.itemId);

      // Decrease stock if limited
      if (shopItem.stock !== undefined) {
        merchant.shopItems[shopItemIndex].stock! -= 1;
      }

      state.outputHistory.push(`You purchase ${item.name} for ${shopItem.price} gold.`);
      state.outputHistory.push(`You now have ${state.gold} gold remaining.`);
    },
    equipItem: (state, action: PayloadAction<{ itemId: string; slot?: keyof EquipmentSlots }>) => {
      const { itemId: itemNameOrId, slot } = action.payload;

      // Find item in inventory by name or ID
      const foundItemId = state.inventory.find(id =>
        id === itemNameOrId || state.items[id].name.toLowerCase().includes(itemNameOrId.toLowerCase())
      );

      if (!foundItemId) {
        state.outputHistory.push("You don't have that item.");
        return;
      }

      const item = state.items[foundItemId];

      // If slot not specified, auto-detect from item type
      const targetSlot = slot || (item.itemType as keyof EquipmentSlots);

      // Validate that item has an equipment type
      const validSlots: (keyof EquipmentSlots)[] = ['weapon', 'shield', 'helmet', 'armor', 'boots', 'gloves'];
      if (!validSlots.includes(targetSlot)) {
        state.outputHistory.push(`You can't equip ${item.name}.`);
        return;
      }

      // Check if item type matches slot
      if (item.itemType !== targetSlot) {
        state.outputHistory.push(`You can't equip ${item.name} in the ${targetSlot} slot.`);
        return;
      }

      saveStateBefore(state);

      // If there's already an item in that slot, move it back to inventory
      const currentEquipped = state.equipment[targetSlot];
      if (currentEquipped) {
        state.inventory.push(currentEquipped);
      }

      // Remove item from inventory and equip it
      state.inventory = state.inventory.filter(id => id !== foundItemId);
      state.equipment[targetSlot] = foundItemId;

      state.outputHistory.push(`Equipped: ${item.name}`);
    },
    unequipItem: (state, action: PayloadAction<keyof EquipmentSlots>) => {
      const slot = action.payload;

      const itemId = state.equipment[slot];
      if (!itemId) {
        state.outputHistory.push(`Nothing equipped in ${slot} slot.`);
        return;
      }

      saveStateBefore(state);

      const item = state.items[itemId];

      // Remove from equipment and add back to inventory
      state.equipment[slot] = undefined;
      state.inventory.push(itemId);

      state.outputHistory.push(`Unequipped: ${item.name}`);
    },
    setPlayerPosition: (state, action: PayloadAction<{ x: number; y: number }>) => {
      state.playerPosition = action.payload;
    },
    collectItemAt: (state, action: PayloadAction<{ x: number; y: number }>) => {
      const { x, y } = action.payload;
      const currentRoom = state.rooms[state.currentRoomId];

      // Find item at the given position
      if (!currentRoom.itemPositions) return;

      const itemId = Object.keys(currentRoom.itemPositions).find(id => {
        const pos = currentRoom.itemPositions![id];
        return pos.x === x && pos.y === y;
      });

      if (itemId && currentRoom.items.includes(itemId)) {
        const item = state.items[itemId];

        if (!item.takeable) return;

        saveStateBefore(state);

        // Remove from room
        currentRoom.items = currentRoom.items.filter(id => id !== itemId);
        delete currentRoom.itemPositions[itemId];

        // Handle currency items - add gold directly instead of to inventory
        if (item.itemType === 'currency' && item.goldValue) {
          state.gold += item.goldValue;
          state.outputHistory.push(`Collected: ${item.name} (+${item.goldValue} gold)`);
        } else {
          state.inventory.push(itemId);
          state.outputHistory.push(`Collected: ${item.name}`);
        }

        // Check quest progress after collecting item
        Object.values(state.quests).forEach(quest => {
          if (quest.status === 'active') {
            // Update objectives based on current state
            quest.objectives.forEach(objective => {
              if (!objective.completed) {
                if (objective.type === 'visit' && state.rooms[objective.target]?.visited) {
                  objective.completed = true;
                } else if (objective.type === 'collect' && state.inventory.includes(objective.target)) {
                  objective.completed = true;
                }
              }
            });

            // Check if all objectives are completed
            const allCompleted = quest.objectives.every(obj => obj.completed);
            if (allCompleted && quest.status === 'active') {
              quest.status = 'completed';
              state.outputHistory.push('');
              state.outputHistory.push('='.repeat(50));
              state.outputHistory.push(`QUEST COMPLETED: ${quest.name}`);
              state.outputHistory.push('='.repeat(50));
              if (quest.completionMessage) {
                state.outputHistory.push(quest.completionMessage);
              }

              // Apply rewards
              if (quest.rewards) {
                if (quest.rewards.health) {
                  const newHealth = Math.min(state.health + quest.rewards.health, state.maxHealth);
                  const restored = newHealth - state.health;
                  state.health = newHealth;
                  state.outputHistory.push(`Reward: +${restored} Health (${state.health}/${state.maxHealth})`);
                }
                if (quest.rewards.mana) {
                  const newMana = Math.min(state.mana + quest.rewards.mana, state.maxMana);
                  const restored = newMana - state.mana;
                  state.mana = newMana;
                  state.outputHistory.push(`Reward: +${restored} Mana (${state.mana}/${state.maxMana})`);
                }
                if (quest.rewards.gold) {
                  state.gold += quest.rewards.gold;
                  state.outputHistory.push(`Reward: +${quest.rewards.gold} Gold (${state.gold} total)`);
                }
                if (quest.rewards.experience) {
                  state.xp += quest.rewards.experience;
                  state.outputHistory.push(`Reward: +${quest.rewards.experience} XP`);

                  // Check for level up
                  while (state.xp >= state.xpToNextLevel && state.level < 50) {
                    state.xp -= state.xpToNextLevel;
                    state.level += 1;
                    state.statPoints += 1;
                    state.xpToNextLevel = calculateXPForLevel(state.level);

                    state.outputHistory.push('');
                    state.outputHistory.push('*** LEVEL UP! ***');
                    state.outputHistory.push(`You are now level ${state.level}!`);
                    state.outputHistory.push(`You have 1 stat point to spend. Type "stats spend" to allocate it.`);
                    state.outputHistory.push('');
                  }
                }
              }
              state.outputHistory.push('='.repeat(50));

              // Unlock next quest if available
              if (quest.nextQuestId && state.quests[quest.nextQuestId]) {
                const nextQuest = state.quests[quest.nextQuestId];
                if (nextQuest.status === 'locked') {
                  nextQuest.status = 'available';
                  state.outputHistory.push('');
                  state.outputHistory.push('*** NEW QUEST AVAILABLE ***');
                  state.outputHistory.push(`${nextQuest.name}`);
                  state.outputHistory.push(`Type "quest accept ${quest.nextQuestId}" or click the quest in the sidebar.`);
                }
              }
            }
          }
        });
      }
    }
  }
});

export const {
  startGame,
  movePlayer,
  takeItem,
  takeAllItems,
  examineItem,
  lookAround,
  showInventory,
  consumeItem,
  showStats,
  addCommand,
  addOutput,
  saveGame,
  loadGame,
  resetGame,
  undoLastAction,
  acceptQuest,
  checkQuestProgress,
  showQuests,
  spendStatPoint,
  talkToMerchant,
  buyItem,
  equipItem,
  unequipItem,
  setPlayerPosition,
  collectItemAt
} = gameSlice.actions;

export default gameSlice.reducer;
