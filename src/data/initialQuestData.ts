import type { Quest } from '../types/game';

export const initialQuests: { [id: string]: Quest } = {
  strangeOccurrences: {
    id: 'strangeOccurrences',
    name: 'Strange Occurrences in the Shire',
    description: 'Something is wrong in the Shire. The air flickers with strange energy, and you sense a darkness spreading from the woods. Investigate the source of this disturbance by venturing into the Upside Down and retrieving the mysterious glowing artifact.',
    status: 'available',
    objectives: [
      {
        id: 'visitUpsideDown',
        description: 'Travel to the Upside Down',
        type: 'visit',
        target: 'upsideDown',
        completed: false
      },
      {
        id: 'collectArtifact',
        description: 'Retrieve the Glowing Artifact',
        type: 'collect',
        target: 'strangeArtifact',
        completed: false
      }
    ],
    rewards: {
      health: 25,
      mana: 25,
      experience: 150,
      gold: 75
    },
    completionMessage: 'As you grasp the artifact, a vision flashes before your eyes - Rivendell, corrupted and twisted in the Upside Down. The artifact pulses with urgency, showing you the path forward.',
    nextQuestId: 'journeyToRivendell'
  },
  journeyToRivendell: {
    id: 'journeyToRivendell',
    name: 'Journey to Corrupted Rivendell',
    description: 'The artifact has shown you a vision of Rivendell, twisted and corrupted in the Upside Down. Lord Elrond may hold answers about these dimensional rifts. You must journey deeper into the Upside Down to reach the corrupted Elven realm.',
    status: 'locked',
    objectives: [
      {
        id: 'visitCorruptedRivendell',
        description: 'Reach the Corrupted Rivendell',
        type: 'visit',
        target: 'corruptedRivendell',
        completed: false
      }
    ],
    rewards: {
      health: 50,
      mana: 50,
      experience: 250,
      gold: 150
    },
    completionMessage: 'You have reached the twisted halls of Rivendell. The once-beautiful elven sanctuary is now shrouded in darkness, but you sense that answers await within...'
  }
};
