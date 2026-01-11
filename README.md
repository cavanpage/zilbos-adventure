# Zilbo Zagginz: A Strange Adventure

A text-based adventure game that combines the classic gameplay of Zork and Planetfall with a unique story blending The Hobbit, Lord of the Rings, and Stranger Things. Play as Zilbo Zagginz, a hobbit whose quiet life in the Shire is disrupted by mysterious forces from another dimension.

## Features

- Classic text adventure gameplay with a modern twist
- Interactive story with multiple rooms to explore
- Inventory system for collecting items
- Save/Load functionality using Redux and localStorage
- Retro terminal-style interface
- Simple command parser supporting various verbs and directions

## Tech Stack

- **Vite** - Fast build tool and dev server
- **React** - UI framework
- **TypeScript** - Type-safe JavaScript
- **Redux Toolkit** - State management
- **React Redux** - React bindings for Redux

## Getting Started

### Prerequisites

- Node.js (version 18 or higher recommended)
- npm (comes with Node.js)

### Installation

1. Clone or navigate to this repository:
```bash
cd zilbo-zagginz-text-adventure
```

2. Install dependencies:
```bash
npm install
```

### Running the Game Locally

Start the development server:
```bash
npm run dev
```

The game will be available at `http://localhost:5173` (or another port if 5173 is busy).

Open your browser and navigate to the URL shown in the terminal to start playing!

### Building for Production

To create a production build:
```bash
npm run build
```

To preview the production build:
```bash
npm run preview
```

## How to Play

### Starting the Game

1. Open the game in your browser
2. Click "START NEW GAME" to begin a fresh adventure
3. If you have a saved game, click "LOAD SAVED GAME" to continue where you left off

### Commands

The game uses a simple text parser. Here are the available commands:

#### Movement
- Click on exit buttons in the sidebar to move between locations
- Or type `GO [exit name]` (e.g., `go pantry`, `go green door`)
- Exit names are shown when you `LOOK` around

#### Interaction
- `LOOK` or `L` - Look around the current room
- `EXAMINE [item]` or `X [item]` - Examine an item closely
- `TAKE [item]` or `GET [item]` - Pick up an item
- `INVENTORY` or `INV` or `I` - Check what you're carrying

#### System
- `SAVE` - Save your current game progress
- `UNDO` or `U` - Undo the last action (movement, item pickup, or consumption)
- `HELP` or `?` - Show list of available commands

### Quick Command Buttons

The sidebar includes panels for easy navigation and quick commands:
- **EXITS** - Click any exit button to move to that location
- **LOOK** - Examine your surroundings
- **STATUS** - Check your health and mana
- **INVENTORY** - Check what you're carrying
- **UNDO** - Undo your last action
- **SAVE GAME** - Save your progress

### Tips

- Use the **EXITS** panel to quickly navigate - no need to guess or type directions!
- Read room descriptions carefully for clues
- Examine items to learn more about them
- Not all items can be picked up
- Your game is automatically saved to your browser's localStorage when you use the SAVE command
- The game features a mix of fantasy and sci-fi elements - expect the unexpected!
- You can UNDO your last action if you make a mistake

## Game Story

You are Zilbo Zagginz, a hobbit living peacefully in Bag End. One morning, you wake to find strange anomalies in your usually quiet hobbit hole. A mysterious poster depicting children from another time, flickering lights in the sky, and a growing sense that something is very wrong in the Shire.

Your journey will take you through familiar lands that have been twisted by otherworldly forces. Will you uncover the source of these disturbances and restore peace to your world?

## Project Structure

```
src/
├── data/
│   └── initialGameData.ts    # Room and item definitions
├── engine/
│   └── commandParser.ts       # Text command parser
├── store/
│   ├── gameSlice.ts          # Redux game state and actions
│   ├── hooks.ts              # Typed Redux hooks
│   └── store.ts              # Redux store configuration
├── types/
│   └── game.ts               # TypeScript type definitions
├── App.tsx                   # Main game component
├── App.css                   # Game styling
└── main.tsx                  # Application entry point
```

## Future Enhancements

Some ideas for expanding the game:

- More rooms and a larger world to explore
- Puzzles and challenges
- NPC interactions and dialogue trees
- Combat system
- Multiple endings based on player choices
- Sound effects and ambient audio
- More complex item interactions
- Quest system

## Contributing

Feel free to fork this project and add your own rooms, items, and story elements. The game data is structured to make it easy to expand!

## License

This is a personal project created for educational and entertainment purposes.

---

**Have fun exploring the strange world of Zilbo Zagginz!**
