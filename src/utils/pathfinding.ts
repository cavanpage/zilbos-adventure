interface Position {
  x: number;
  y: number;
}

interface Node {
  pos: Position;
  g: number; // Cost from start
  h: number; // Heuristic (estimated cost to goal)
  f: number; // Total cost (g + h)
  parent: Node | null;
}

// Manhattan distance heuristic
function heuristic(a: Position, b: Position): number {
  return Math.abs(a.x - b.x) + Math.abs(a.y - b.y);
}

function positionsEqual(a: Position, b: Position): boolean {
  return a.x === b.x && a.y === b.y;
}

function isWall(pos: Position, walls: Position[]): boolean {
  return walls.some(wall => positionsEqual(wall, pos));
}

function inBounds(pos: Position, gridWidth: number, gridHeight: number): boolean {
  return pos.x >= 0 && pos.x < gridWidth && pos.y >= 0 && pos.y < gridHeight;
}

/**
 * A* pathfinding algorithm
 * Returns an array of positions from start to goal (excluding start, including goal)
 * Returns empty array if no path found
 */
export function findPath(
  start: Position,
  goal: Position,
  walls: Position[],
  gridWidth: number,
  gridHeight: number
): Position[] {
  // If goal is a wall or out of bounds, return empty path
  if (isWall(goal, walls) || !inBounds(goal, gridWidth, gridHeight)) {
    return [];
  }

  // If start and goal are the same, return empty path
  if (positionsEqual(start, goal)) {
    return [];
  }

  const openList: Node[] = [];
  const closedSet = new Set<string>();

  const startNode: Node = {
    pos: start,
    g: 0,
    h: heuristic(start, goal),
    f: heuristic(start, goal),
    parent: null
  };

  openList.push(startNode);

  while (openList.length > 0) {
    // Find node with lowest f score
    let currentIndex = 0;
    for (let i = 1; i < openList.length; i++) {
      if (openList[i].f < openList[currentIndex].f) {
        currentIndex = i;
      }
    }

    const current = openList[currentIndex];

    // Found the goal
    if (positionsEqual(current.pos, goal)) {
      const path: Position[] = [];
      let node: Node | null = current;
      while (node && node.parent) {
        path.unshift(node.pos);
        node = node.parent;
      }
      return path;
    }

    // Remove current from open list and add to closed set
    openList.splice(currentIndex, 1);
    closedSet.add(`${current.pos.x},${current.pos.y}`);

    // Check all neighbors (4-directional movement)
    const neighbors: Position[] = [
      { x: current.pos.x, y: current.pos.y - 1 }, // Up
      { x: current.pos.x, y: current.pos.y + 1 }, // Down
      { x: current.pos.x - 1, y: current.pos.y }, // Left
      { x: current.pos.x + 1, y: current.pos.y }  // Right
    ];

    for (const neighborPos of neighbors) {
      // Skip if out of bounds, is a wall, or already evaluated
      if (
        !inBounds(neighborPos, gridWidth, gridHeight) ||
        isWall(neighborPos, walls) ||
        closedSet.has(`${neighborPos.x},${neighborPos.y}`)
      ) {
        continue;
      }

      const gScore = current.g + 1;
      const hScore = heuristic(neighborPos, goal);
      const fScore = gScore + hScore;

      // Check if neighbor is already in open list
      const existingIndex = openList.findIndex(node =>
        positionsEqual(node.pos, neighborPos)
      );

      if (existingIndex === -1) {
        // Not in open list, add it
        const neighbor: Node = {
          pos: neighborPos,
          g: gScore,
          h: hScore,
          f: fScore,
          parent: current
        };
        openList.push(neighbor);
      } else if (gScore < openList[existingIndex].g) {
        // Found a better path to this neighbor
        openList[existingIndex].g = gScore;
        openList[existingIndex].f = fScore;
        openList[existingIndex].parent = current;
      }
    }
  }

  // No path found
  return [];
}
