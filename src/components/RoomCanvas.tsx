import { useEffect, useRef, useState } from 'react';
import type { Room, Item } from '../types/game';
import { findPath } from '../utils/pathfinding';
import './RoomCanvas.css';

interface RoomCanvasProps {
  room: Room;
  playerPosition: { x: number; y: number };
  items: { [id: string]: Item };
  onItemCollected: (position: { x: number; y: number }) => void;
  onPlayerMove: (newPosition: { x: number; y: number }) => void;
  onMerchantClick?: () => void;
  onExitReached?: (exitName: string) => void;
}

const TILE_SIZE = 48;

export function RoomCanvas({
  room,
  playerPosition,
  items,
  onItemCollected,
  onPlayerMove,
  onMerchantClick,
  onExitReached
}: RoomCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [isMoving, setIsMoving] = useState(false);
  const animationRef = useRef<number | null>(null);
  const pathRef = useRef<{ x: number; y: number }[]>([]);
  const currentPathIndexRef = useRef(0);
  const animationProgressRef = useRef(0);

  const gridWidth = room.gridWidth || 10;
  const gridHeight = room.gridHeight || 8;
  const walls = room.walls || [];
  const itemPositions = room.itemPositions || {};
  const exitPositions = room.exitPositions || {};

  // Draw the room
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Clear canvas
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // Draw floor tiles
    for (let y = 0; y < gridHeight; y++) {
      for (let x = 0; x < gridWidth; x++) {
        const isWall = walls.some(w => w.x === x && w.y === y);

        if (isWall) {
          // Draw wall
          ctx.fillStyle = '#333333';
          ctx.fillRect(x * TILE_SIZE, y * TILE_SIZE, TILE_SIZE, TILE_SIZE);
          ctx.strokeStyle = '#222222';
          ctx.strokeRect(x * TILE_SIZE, y * TILE_SIZE, TILE_SIZE, TILE_SIZE);
        } else {
          // Draw floor
          ctx.fillStyle = '#1a3a1a';
          ctx.fillRect(x * TILE_SIZE, y * TILE_SIZE, TILE_SIZE, TILE_SIZE);
          ctx.strokeStyle = '#0d1f0d';
          ctx.strokeRect(x * TILE_SIZE, y * TILE_SIZE, TILE_SIZE, TILE_SIZE);
        }
      }
    }

    // Draw exits with labels
    ctx.font = '24px Arial';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    Object.entries(exitPositions).forEach(([exitName, pos]) => {
      ctx.fillStyle = '#ffaa00';
      ctx.fillText('🚪', pos.x * TILE_SIZE + TILE_SIZE / 2, pos.y * TILE_SIZE + TILE_SIZE / 2);

      // Draw exit label - position based on door location to avoid clipping
      ctx.font = 'bold 10px monospace';
      ctx.fillStyle = '#ffaa00';
      ctx.strokeStyle = '#001a00';
      ctx.lineWidth = 3;

      // Smart label positioning based on door location
      let labelY;
      if (pos.y === 0) {
        // Door at top - label below
        labelY = pos.y * TILE_SIZE + TILE_SIZE + 12;
      } else if (pos.y === gridHeight - 1) {
        // Door at bottom - label above
        labelY = pos.y * TILE_SIZE - 8;
      } else {
        // Door in middle - label above
        labelY = pos.y * TILE_SIZE - 8;
      }

      ctx.strokeText(exitName, pos.x * TILE_SIZE + TILE_SIZE / 2, labelY);
      ctx.fillText(exitName, pos.x * TILE_SIZE + TILE_SIZE / 2, labelY);
      ctx.font = '24px Arial'; // Reset font
    });

    // Draw items
    Object.entries(itemPositions).forEach(([itemId, pos]) => {
      if (room.items.includes(itemId)) {
        const item = items[itemId];
        ctx.fillStyle = '#ffff00';

        // Simple emoji-based items
        let emoji = '📦';
        if (item.itemType === 'weapon') emoji = '⚔️';
        else if (item.itemType === 'shield') emoji = '🛡️';
        else if (item.itemType === 'helmet') emoji = '⛑️';
        else if (item.itemType === 'armor') emoji = '🦺';
        else if (item.itemType === 'boots') emoji = '🥾';
        else if (item.itemType === 'gloves') emoji = '🧤';
        else if (item.itemType === 'consumable') emoji = '🍎';
        else if (item.itemType === 'currency') emoji = '💰';
        else if (item.name.toLowerCase().includes('ring')) emoji = '💍';
        else if (item.name.toLowerCase().includes('poster')) emoji = '📜';
        else if (item.name.toLowerCase().includes('pipe')) emoji = '🚬';

        ctx.fillText(emoji, pos.x * TILE_SIZE + TILE_SIZE / 2, pos.y * TILE_SIZE + TILE_SIZE / 2);
      }
    });

    // Draw merchant (if present)
    if (room.merchant && room.merchantPosition) {
      ctx.fillStyle = '#ff9900';
      ctx.fillText('🧙‍♂️', room.merchantPosition.x * TILE_SIZE + TILE_SIZE / 2, room.merchantPosition.y * TILE_SIZE + TILE_SIZE / 2);
    }

    // Draw player
    ctx.fillStyle = '#00ffff';
    ctx.fillText('🧙', playerPosition.x * TILE_SIZE + TILE_SIZE / 2, playerPosition.y * TILE_SIZE + TILE_SIZE / 2);
  }, [room, playerPosition, items, gridWidth, gridHeight, walls, itemPositions, exitPositions]);

  // Animation loop for movement
  useEffect(() => {
    if (!isMoving || pathRef.current.length === 0) return;

    const animate = () => {
      animationProgressRef.current += 0.1; // Movement speed

      if (animationProgressRef.current >= 1) {
        // Reached next tile
        animationProgressRef.current = 0;
        currentPathIndexRef.current += 1;

        const currentPos = pathRef.current[currentPathIndexRef.current];

        if (currentPathIndexRef.current >= pathRef.current.length) {
          // Reached destination
          setIsMoving(false);
          pathRef.current = [];
          currentPathIndexRef.current = 0;

          // Check for exit at final position
          const exitAtPos = Object.entries(exitPositions).find(
            ([_exitName, pos]) => pos.x === currentPos.x && pos.y === currentPos.y
          );

          if (exitAtPos && onExitReached) {
            onExitReached(exitAtPos[0]);
            return;
          }

          // Check for item collection at final position
          const itemAtPos = Object.entries(itemPositions).find(
            ([itemId, pos]) => pos.x === currentPos.x && pos.y === currentPos.y && room.items.includes(itemId)
          );

          if (itemAtPos) {
            onItemCollected(currentPos);
          }
          return;
        } else {
          // Update position to next tile
          onPlayerMove(currentPos);

          // Check for exit at current position
          const exitAtPos = Object.entries(exitPositions).find(
            ([_exitName, pos]) => pos.x === currentPos.x && pos.y === currentPos.y
          );

          if (exitAtPos && onExitReached) {
            // Stop movement and trigger exit
            setIsMoving(false);
            pathRef.current = [];
            currentPathIndexRef.current = 0;
            onExitReached(exitAtPos[0]);
            return;
          }

          // Check for item collection at intermediate positions
          const itemAtPos = Object.entries(itemPositions).find(
            ([itemId, pos]) => pos.x === currentPos.x && pos.y === currentPos.y && room.items.includes(itemId)
          );

          if (itemAtPos) {
            onItemCollected(currentPos);
          }
        }
      }

      animationRef.current = requestAnimationFrame(animate);
    };

    animationRef.current = requestAnimationFrame(animate);

    return () => {
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current);
      }
    };
  }, [isMoving, onPlayerMove, onItemCollected, itemPositions, room.items]);

  const handleCanvasClick = (e: React.MouseEvent<HTMLCanvasElement>) => {
    if (isMoving) return; // Don't allow new clicks while moving

    const canvas = canvasRef.current;
    if (!canvas) return;

    const rect = canvas.getBoundingClientRect();
    const x = Math.floor((e.clientX - rect.left) / TILE_SIZE);
    const y = Math.floor((e.clientY - rect.top) / TILE_SIZE);

    // Check if clicked on merchant
    if (room.merchant && room.merchantPosition &&
        room.merchantPosition.x === x && room.merchantPosition.y === y) {
      if (onMerchantClick) {
        onMerchantClick();
      }
      return;
    }

    // Find path to clicked tile
    const path = findPath(playerPosition, { x, y }, walls, gridWidth, gridHeight);

    if (path.length > 0) {
      pathRef.current = path;
      currentPathIndexRef.current = 0;
      animationProgressRef.current = 0;
      setIsMoving(true);
    }
  };

  return (
    <div className="room-canvas-container">
      <canvas
        ref={canvasRef}
        width={gridWidth * TILE_SIZE}
        height={gridHeight * TILE_SIZE}
        onClick={handleCanvasClick}
        className="room-canvas"
      />
    </div>
  );
}
