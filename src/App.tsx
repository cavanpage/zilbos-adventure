import { useState, useEffect, useRef } from 'react';
import './App.css';
import { useAppDispatch, useAppSelector } from './store/hooks';
import { startGame, addCommand, loadGame, acceptQuest, setPlayerPosition, collectItemAt, buyItem, movePlayer, takeAllItems } from './store/gameSlice';
import { parseCommand } from './engine/commandParser';
import { EquipmentModal } from './components/EquipmentModal';
import { RoomCanvas } from './components/RoomCanvas';
import { MerchantDialog } from './components/MerchantDialog';

function App() {
  const [command, setCommand] = useState('');
  const [isProcessingStatSpend, setIsProcessingStatSpend] = useState(false);
  const [isEquipmentOpen, setIsEquipmentOpen] = useState(false);
  const [isMerchantOpen, setIsMerchantOpen] = useState(false);
  const dispatch = useAppDispatch();
  const gameState = useAppSelector((state) => state.game);
  const outputEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    outputEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [gameState.outputHistory]);

  const handleStartGame = () => {
    dispatch(startGame());
  };

  const handleLoadGame = () => {
    const savedGame = localStorage.getItem('zilboZagginzSave');
    if (savedGame) {
      dispatch(loadGame(JSON.parse(savedGame)));
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (command.trim()) {
      // Prevent double-spending stat points
      if (command.includes('stats spend') && isProcessingStatSpend) {
        setCommand('');
        return;
      }

      if (command.includes('stats spend')) {
        setIsProcessingStatSpend(true);
        setTimeout(() => setIsProcessingStatSpend(false), 100);
      }

      dispatch(addCommand(command));
      parseCommand(command, dispatch);
      setCommand('');
    }
  };

  const handleQuickCommand = (cmd: string) => {
    // Prevent double-spending stat points
    if (cmd.includes('stats spend') && isProcessingStatSpend) {
      return;
    }

    if (cmd.includes('stats spend')) {
      setIsProcessingStatSpend(true);
      setTimeout(() => setIsProcessingStatSpend(false), 100);
    }

    dispatch(addCommand(cmd));
    parseCommand(cmd, dispatch);
  };

  const hasSavedGame = localStorage.getItem('zilboZagginzSave') !== null;

  if (!gameState.gameStarted) {
    return (
      <div className="app">
        <div className="start-screen">
          <h2>ZILBO ZAGGINZ: A STRANGE ADVENTURE</h2>
          <p>
            A peculiar hobbit named Zilbo Zagginz discovers that their quiet life in the Shire
            has been invaded by strange forces from another dimension. Journey through a twisted
            blend of Middle-earth and the Upside Down in this text-based adventure.
          </p>
          <div>
            <button className="start-button" onClick={handleStartGame}>
              START NEW GAME
            </button>
            {hasSavedGame && (
              <button className="load-button" onClick={handleLoadGame}>
                LOAD SAVED GAME
              </button>
            )}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="app">
      <div className="game-title">
        <h1>ZILBO ZAGGINZ: A STRANGE ADVENTURE</h1>
        <p>A text adventure in the spirit of Zork and Planetfall</p>
      </div>

      <div className="game-container">
        <div className="main-content">
          {gameState.rooms[gameState.currentRoomId].gridWidth ? (
            <RoomCanvas
              room={gameState.rooms[gameState.currentRoomId]}
              playerPosition={gameState.playerPosition}
              items={gameState.items}
              onItemCollected={(pos) => dispatch(collectItemAt(pos))}
              onPlayerMove={(pos) => dispatch(setPlayerPosition(pos))}
              onMerchantClick={() => setIsMerchantOpen(true)}
              onExitReached={(exitName) => dispatch(movePlayer(exitName))}
            />
          ) : gameState.rooms[gameState.currentRoomId].imageUrl && (
            <div className="room-image-container">
              <img
                src={gameState.rooms[gameState.currentRoomId].imageUrl}
                alt={gameState.rooms[gameState.currentRoomId].name}
                className="room-image"
              />
            </div>
          )}

          <div className="output-panel">
            {gameState.outputHistory.map((line, index) => (
              <div
                key={index}
                className="output-line"
                dangerouslySetInnerHTML={{ __html: line.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>') }}
              />
            ))}
            <div ref={outputEndRef} />
          </div>
        </div>

        <div className="sidebar right-sidebar">
          <div className="navigation-panel">
            <h3>EXITS</h3>
            <div className="exit-buttons">
              {Object.keys(gameState.rooms[gameState.currentRoomId].exits).length === 0 ? (
                <p>No exits</p>
              ) : (
                Object.keys(gameState.rooms[gameState.currentRoomId].exits).map((exitName) => (
                  <button
                    key={exitName}
                    onClick={() => handleQuickCommand(`go ${exitName}`)}
                    className="exit-button"
                  >
                    {exitName}
                  </button>
                ))
              )}
            </div>
          </div>

          <div className="quests-panel">
            <h3>QUESTS</h3>
            <div className="quest-list">
              {Object.values(gameState.quests).filter(q => q.status === 'available').length === 0 &&
               Object.values(gameState.quests).filter(q => q.status === 'active').length === 0 ? (
                <p className="no-quests">No active quests</p>
              ) : (
                <>
                  {Object.values(gameState.quests)
                    .filter(q => q.status === 'available')
                    .map(quest => (
                      <div key={quest.id} className="quest-item available">
                        <div className="quest-header">
                          <span className="quest-status">!</span>
                          <span className="quest-name">{quest.name}</span>
                        </div>
                        <button
                          className="quest-accept-btn"
                          onClick={() => dispatch(acceptQuest(quest.id))}
                        >
                          Accept Quest
                        </button>
                      </div>
                    ))}
                  {Object.values(gameState.quests)
                    .filter(q => q.status === 'active')
                    .map(quest => (
                      <div key={quest.id} className="quest-item active">
                        <div className="quest-header">
                          <span className="quest-status">→</span>
                          <span className="quest-name">{quest.name}</span>
                        </div>
                        <div className="quest-objectives">
                          {quest.objectives.map(obj => (
                            <div key={obj.id} className="quest-objective">
                              <span className={`objective-status ${obj.completed ? 'completed' : ''}`}>
                                {obj.completed ? '✓' : '○'}
                              </span>
                              <span className="objective-text">{obj.description}</span>
                            </div>
                          ))}
                        </div>
                      </div>
                    ))}
                </>
              )}
            </div>
          </div>

          <div className="inventory-panel">
            <h3>INVENTORY</h3>
            {gameState.inventory.length === 0 ? (
              <p>Empty</p>
            ) : (
              <ul className="inventory-list">
                {gameState.inventory.map((itemId) => (
                  <li key={itemId}>{gameState.items[itemId].name}</li>
                ))}
              </ul>
            )}
          </div>
        </div>
      </div>

      <div className="bottom-panel">
        <div className="stats-compact">
          <div className="stat-item" title="Experience Points">
            <span className="stat-label-compact">Lvl {gameState.level}</span>
            <div className="stat-bar-compact">
              <div className="stat-bar-fill xp-bar" style={{ width: `${(gameState.xp / gameState.xpToNextLevel) * 100}%` }} />
            </div>
            <span className="stat-value-compact">{gameState.xp}/{gameState.xpToNextLevel}</span>
          </div>
          <div className="stat-item" title="Health Points">
            <span className="stat-label-compact">HP</span>
            <div className="stat-bar-compact">
              <div className="stat-bar-fill health-bar" style={{ width: `${(gameState.health / gameState.maxHealth) * 100}%` }} />
            </div>
            <span className="stat-value-compact">{gameState.health}/{gameState.maxHealth}</span>
          </div>
          <div className="stat-item" title="Mana Points">
            <span className="stat-label-compact">MP</span>
            <div className="stat-bar-compact">
              <div className="stat-bar-fill mana-bar" style={{ width: `${(gameState.mana / gameState.maxMana) * 100}%` }} />
            </div>
            <span className="stat-value-compact">{gameState.mana}/{gameState.maxMana}</span>
          </div>
          <div className="stat-item gold-item" title="Gold">
            <span className="gold-text-compact">💰 {gameState.gold}</span>
          </div>
          {gameState.statPoints > 0 && (
            <div className="stat-item stat-points-item" title="Available Stat Points">
              <span className="stat-points-text-compact">⚡ {gameState.statPoints}</span>
            </div>
          )}
        </div>

        <div className="quick-actions">
          <button onClick={() => handleQuickCommand('look')} className="quick-action-btn" title="Look Around">
            👁️
          </button>
          <button onClick={() => handleQuickCommand('stats')} className="quick-action-btn" title="Status">
            📊
          </button>
          <button onClick={() => handleQuickCommand('quests')} className="quick-action-btn" title="Quest Log">
            📜
          </button>
          <button onClick={() => setIsEquipmentOpen(true)} className="quick-action-btn" title="Equipment">
            ⚔️
          </button>
          <button onClick={() => handleQuickCommand('inventory')} className="quick-action-btn" title="Inventory">
            🎒
          </button>
          <button onClick={() => dispatch(takeAllItems())} className="quick-action-btn" title="Take All Items">
            📦
          </button>
          {gameState.statPoints > 0 && (
            <>
              <button
                className="quick-action-btn health-btn"
                onClick={() => handleQuickCommand('stats spend health')}
                title="Upgrade Health"
              >
                ❤️+
              </button>
              <button
                className="quick-action-btn mana-btn"
                onClick={() => handleQuickCommand('stats spend mana')}
                title="Upgrade Mana"
              >
                💙+
              </button>
            </>
          )}
          <button onClick={() => handleQuickCommand('undo')} className="quick-action-btn" title="Undo">
            ↶
          </button>
          <button onClick={() => handleQuickCommand('save')} className="quick-action-btn" title="Save Game">
            💾
          </button>
        </div>
      </div>

      <form className="input-panel" onSubmit={handleSubmit}>
        <input
          type="text"
          className="command-input"
          value={command}
          onChange={(e) => setCommand(e.target.value)}
          placeholder="Enter command..."
          autoFocus
        />
        <button type="submit" className="submit-button">
          SUBMIT
        </button>
      </form>

      <EquipmentModal
        isOpen={isEquipmentOpen}
        onClose={() => setIsEquipmentOpen(false)}
      />

      {isMerchantOpen && gameState.rooms[gameState.currentRoomId].merchant && (
        <MerchantDialog
          merchant={gameState.rooms[gameState.currentRoomId].merchant!}
          items={gameState.items}
          playerGold={gameState.gold}
          onClose={() => setIsMerchantOpen(false)}
          onBuyItem={(itemId) => {
            dispatch(buyItem(itemId));
          }}
        />
      )}
    </div>
  );
}

export default App;
