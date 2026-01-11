import type { AppDispatch } from '../store/store';
import {
  movePlayer,
  takeItem,
  takeAllItems,
  examineItem,
  lookAround,
  showInventory,
  consumeItem,
  showStats,
  addOutput,
  saveGame,
  undoLastAction,
  acceptQuest,
  checkQuestProgress,
  showQuests,
  spendStatPoint,
  talkToMerchant,
  buyItem,
  equipItem,
  unequipItem
} from '../store/gameSlice';
import type { EquipmentSlots } from '../types/game';

export const parseCommand = (command: string, dispatch: AppDispatch): void => {
  const trimmedCommand = command.trim().toLowerCase();

  if (!trimmedCommand) {
    dispatch(addOutput('Please enter a command.'));
    return;
  }

  const words = trimmedCommand.split(' ');
  const verb = words[0];
  const noun = words.slice(1).join(' ');

  switch (verb) {
    case 'go':
    case 'move':
    case 'enter':
      if (!noun) {
        dispatch(addOutput('Go where?'));
      } else {
        dispatch(movePlayer(noun));
        dispatch(checkQuestProgress());
      }
      break;

    case 'take':
    case 'get':
    case 'grab':
    case 'pickup':
      if (!noun) {
        dispatch(addOutput('Take what?'));
      } else if (noun === 'all' || noun === 'everything') {
        dispatch(takeAllItems());
        dispatch(checkQuestProgress());
      } else {
        dispatch(takeItem(noun));
        dispatch(checkQuestProgress());
      }
      break;

    case 'examine':
    case 'look':
    case 'inspect':
    case 'read':
    case 'x':
      if (!noun || noun === 'around') {
        dispatch(lookAround());
      } else {
        dispatch(examineItem(noun));
      }
      break;

    case 'inventory':
    case 'inv':
    case 'i':
      dispatch(showInventory());
      break;

    case 'use':
    case 'consume':
    case 'eat':
    case 'drink':
      if (!noun) {
        dispatch(addOutput('Use what?'));
      } else {
        dispatch(consumeItem(noun));
      }
      break;

    case 'stats':
    case 'status':
    case 'health':
      if (!noun) {
        dispatch(showStats());
      } else {
        const statWords = noun.split(' ');
        const statVerb = statWords[0];
        const statType = statWords[1];

        if (statVerb === 'spend' && (statType === 'health' || statType === 'mana')) {
          dispatch(spendStatPoint(statType));
        } else {
          dispatch(showStats());
        }
      }
      break;

    case 'save':
      dispatch(saveGame());
      break;

    case 'undo':
    case 'u':
      dispatch(undoLastAction());
      break;

    case 'quest':
    case 'quests':
      if (!noun) {
        dispatch(showQuests());
      } else {
        const questWords = noun.split(' ');
        const questVerb = questWords[0];
        const questId = questWords.slice(1).join(' ');

        if (questVerb === 'accept' && questId) {
          dispatch(acceptQuest(questId));
        } else if (questVerb === 'log' || questVerb === 'list') {
          dispatch(showQuests());
        } else {
          dispatch(showQuests());
        }
      }
      break;

    case 'talk':
    case 'speak':
    case 'shop':
    case 'merchant':
    case 'trade':
      dispatch(talkToMerchant());
      break;

    case 'buy':
    case 'purchase':
      if (!noun) {
        dispatch(addOutput('Buy what? Type "talk" to see what\'s available.'));
      } else {
        dispatch(buyItem(noun));
      }
      break;

    case 'equip':
    case 'wear':
    case 'wield':
      if (!noun) {
        dispatch(addOutput('Equip what? Specify an item name.'));
      } else {
        // The reducer will auto-detect the slot based on item type
        dispatch(equipItem({ itemId: noun }));
      }
      break;

    case 'unequip':
    case 'remove':
      if (!noun) {
        dispatch(addOutput('Unequip what? Specify: weapon, shield, helmet, armor, boots, or gloves.'));
      } else {
        const slot = noun as keyof EquipmentSlots;
        const validSlots: (keyof EquipmentSlots)[] = ['weapon', 'shield', 'helmet', 'armor', 'boots', 'gloves'];

        if (validSlots.includes(slot)) {
          dispatch(unequipItem(slot));
        } else {
          dispatch(addOutput('Invalid equipment slot. Use: weapon, shield, helmet, armor, boots, or gloves.'));
        }
      }
      break;

    case 'help':
    case '?':
      dispatch(addOutput('Available commands:'));
      dispatch(addOutput('  LOOK / L - Look around and see exits'));
      dispatch(addOutput('  EXAMINE [item] / X [item] - Examine an item'));
      dispatch(addOutput('  GO [exit name] - Move through an exit (use buttons or type name)'));
      dispatch(addOutput('  TAKE [item] / GET [item] - Pick up an item'));
      dispatch(addOutput('  TAKE ALL / GET ALL - Pick up all items in the room'));
      dispatch(addOutput('  USE [item] / EAT [item] / DRINK [item] - Consume an item'));
      dispatch(addOutput('  EQUIP [item] / WEAR [item] - Equip an item'));
      dispatch(addOutput('  UNEQUIP [slot] / REMOVE [slot] - Unequip from a slot'));
      dispatch(addOutput('  INVENTORY / INV / I - Check your inventory'));
      dispatch(addOutput('  STATS / STATUS / HEALTH - Check your level, XP, and stats'));
      dispatch(addOutput('  STATS SPEND HEALTH / MANA - Spend a stat point'));
      dispatch(addOutput('  QUEST / QUESTS - View your quest log'));
      dispatch(addOutput('  QUEST ACCEPT [questId] - Accept a quest'));
      dispatch(addOutput('  TALK / SHOP / MERCHANT - Talk to a merchant (if present)'));
      dispatch(addOutput('  BUY [item] - Purchase an item from a merchant'));
      dispatch(addOutput('  SAVE - Save your game'));
      dispatch(addOutput('  UNDO / U - Undo the last action'));
      dispatch(addOutput('  HELP / ? - Show this help message'));
      break;

    default:
      dispatch(addOutput("I don't understand that command. Type HELP for available commands."));
      break;
  }
};
