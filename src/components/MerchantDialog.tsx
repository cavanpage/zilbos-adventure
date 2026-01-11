import { useState } from 'react';
import type { Merchant, Item } from '../types/game';
import './MerchantDialog.css';

interface MerchantDialogProps {
  merchant: Merchant;
  items: { [id: string]: Item };
  playerGold: number;
  onClose: () => void;
  onBuyItem: (itemId: string) => void;
}

export function MerchantDialog({
  merchant,
  items,
  playerGold,
  onClose,
  onBuyItem
}: MerchantDialogProps) {
  const [selectedItemId, setSelectedItemId] = useState<string | null>(null);

  const selectedShopItem = selectedItemId
    ? merchant.shopItems.find(si => si.itemId === selectedItemId)
    : null;
  const selectedItem = selectedItemId ? items[selectedItemId] : null;

  const handleBuy = () => {
    if (selectedItemId) {
      onBuyItem(selectedItemId);
      setSelectedItemId(null);
    }
  };

  const canAfford = selectedShopItem ? playerGold >= selectedShopItem.price : false;
  const inStock = selectedShopItem ? (selectedShopItem.stock === undefined || selectedShopItem.stock > 0) : false;

  return (
    <div className="merchant-dialog-overlay" onClick={onClose}>
      <div className="merchant-dialog" onClick={(e) => e.stopPropagation()}>
        <div className="merchant-header">
          <h2>🧙‍♂️ {merchant.name}</h2>
          <button className="close-btn" onClick={onClose}>×</button>
        </div>

        <div className="merchant-greeting">
          {merchant.greeting}
        </div>

        <div className="merchant-gold">
          Your Gold: <span className="gold-amount">{playerGold} 💰</span>
        </div>

        <div className="merchant-content">
          <div className="shop-items">
            <h3>Shop Inventory</h3>
            {merchant.shopItems.map((shopItem) => {
              const item = items[shopItem.itemId];
              const isSelected = selectedItemId === shopItem.itemId;
              const outOfStock = shopItem.stock !== undefined && shopItem.stock <= 0;

              return (
                <div
                  key={shopItem.itemId}
                  className={`shop-item ${isSelected ? 'selected' : ''} ${outOfStock ? 'out-of-stock' : ''}`}
                  onClick={() => setSelectedItemId(shopItem.itemId)}
                >
                  <div className="shop-item-name">{item.name}</div>
                  <div className="shop-item-price">{shopItem.price} gold</div>
                  {shopItem.stock !== undefined && (
                    <div className="shop-item-stock">
                      {outOfStock ? 'Out of Stock' : `Stock: ${shopItem.stock}`}
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          <div className="item-details">
            {selectedItem ? (
              <>
                <h3>{selectedItem.name}</h3>
                <p className="item-description">{selectedItem.description}</p>
                {selectedShopItem && (
                  <>
                    <div className="item-stats">
                      {selectedItem.damage && <div>⚔️ Damage: {selectedItem.damage}</div>}
                      {selectedItem.defense && <div>🛡️ Defense: {selectedItem.defense}</div>}
                      {selectedItem.warmth && <div>🔥 Warmth: {selectedItem.warmth}</div>}
                      {selectedItem.healthRestore && <div>❤️ Restores: {selectedItem.healthRestore} HP</div>}
                      {selectedItem.manaRestore && <div>💙 Restores: {selectedItem.manaRestore} MP</div>}
                    </div>
                    <div className="purchase-section">
                      <div className="price-display">Price: {selectedShopItem.price} gold</div>
                      <button
                        className="buy-btn"
                        onClick={handleBuy}
                        disabled={!canAfford || !inStock}
                      >
                        {!inStock ? 'Out of Stock' : !canAfford ? 'Not Enough Gold' : 'Purchase'}
                      </button>
                    </div>
                  </>
                )}
              </>
            ) : (
              <div className="no-selection">
                <p>Select an item to view details</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
