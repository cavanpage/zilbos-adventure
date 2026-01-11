import { useState } from 'react';
import { useAppDispatch, useAppSelector } from '../store/hooks';
import { equipItem, unequipItem } from '../store/gameSlice';
import type { EquipmentSlots, Item } from '../types/game';
import './EquipmentModal.css';

interface EquipmentModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function EquipmentModal({ isOpen, onClose }: EquipmentModalProps) {
  const dispatch = useAppDispatch();
  const gameState = useAppSelector((state) => state.game);
  const [draggedItem, setDraggedItem] = useState<string | null>(null);

  if (!isOpen) return null;

  const getItemStats = (item: Item): string[] => {
    const stats: string[] = [];
    if (item.damage) stats.push(`Damage: ${item.damage}`);
    if (item.defense) stats.push(`Defense: ${item.defense}`);
    if (item.warmth) stats.push(`Warmth: ${item.warmth}`);
    return stats;
  };

  const handleDragStart = (e: React.DragEvent, itemId: string) => {
    setDraggedItem(itemId);
    e.dataTransfer.effectAllowed = 'move';
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
  };

  const handleDrop = (e: React.DragEvent, slot: keyof EquipmentSlots) => {
    e.preventDefault();
    if (draggedItem) {
      dispatch(equipItem({ itemId: draggedItem, slot }));
      setDraggedItem(null);
    }
  };

  const handleUnequip = (slot: keyof EquipmentSlots) => {
    dispatch(unequipItem(slot));
  };

  const getEquippableItems = () => {
    return gameState.inventory.filter(itemId => {
      const item = gameState.items[itemId];
      return ['weapon', 'shield', 'helmet', 'armor', 'boots', 'gloves'].includes(item.itemType || '');
    });
  };

  const slots: { key: keyof EquipmentSlots; label: string }[] = [
    { key: 'weapon', label: 'Weapon' },
    { key: 'shield', label: 'Shield' },
    { key: 'helmet', label: 'Helmet' },
    { key: 'armor', label: 'Armor' },
    { key: 'boots', label: 'Boots' },
    { key: 'gloves', label: 'Gloves' }
  ];

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="equipment-modal" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h2>Equipment</h2>
          <button className="close-button" onClick={onClose}>×</button>
        </div>

        <div className="equipment-content">
          <div className="equipment-slots">
            <h3>Equipped</h3>
            {slots.map(({ key, label }) => {
              const equippedItemId = gameState.equipment[key];
              const equippedItem = equippedItemId ? gameState.items[equippedItemId] : null;

              return (
                <div
                  key={key}
                  className="equipment-slot"
                  onDragOver={handleDragOver}
                  onDrop={(e) => handleDrop(e, key)}
                >
                  <div className="slot-label">{label}</div>
                  <div className="slot-content">
                    {equippedItem ? (
                      <div className="equipped-item item-with-tooltip">
                        <span>{equippedItem.name}</span>
                        <button
                          className="unequip-button"
                          onClick={() => handleUnequip(key)}
                        >
                          Unequip
                        </button>
                        {getItemStats(equippedItem).length > 0 && (
                          <div className="item-tooltip">
                            <div className="tooltip-name">{equippedItem.name}</div>
                            {getItemStats(equippedItem).map((stat, idx) => (
                              <div key={idx} className="tooltip-stat">{stat}</div>
                            ))}
                          </div>
                        )}
                      </div>
                    ) : (
                      <div className="empty-slot">Drop here</div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>

          <div className="inventory-items">
            <h3>Inventory</h3>
            <div className="draggable-items">
              {getEquippableItems().length === 0 ? (
                <p className="no-items">No equippable items</p>
              ) : (
                getEquippableItems().map(itemId => {
                  const item = gameState.items[itemId];
                  return (
                    <div
                      key={itemId}
                      className="draggable-item item-with-tooltip"
                      draggable
                      onDragStart={(e) => handleDragStart(e, itemId)}
                    >
                      <div className="item-info">
                        <span className="item-name">{item.name}</span>
                        <span className="item-type">({item.itemType})</span>
                      </div>
                      <button
                        className="quick-equip-button"
                        onClick={() => dispatch(equipItem({ itemId }))}
                      >
                        Equip
                      </button>
                      {getItemStats(item).length > 0 && (
                        <div className="item-tooltip">
                          <div className="tooltip-name">{item.name}</div>
                          {getItemStats(item).map((stat, idx) => (
                            <div key={idx} className="tooltip-stat">{stat}</div>
                          ))}
                        </div>
                      )}
                    </div>
                  );
                })
              )}
            </div>
          </div>
        </div>

        <div className="modal-footer">
          <p className="hint">💡 Click "Equip" or drag items to equipment slots</p>
        </div>
      </div>
    </div>
  );
}
