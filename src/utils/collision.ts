import { Tile } from '../types/game';

// Constants for tile dimensions (relative units or pixels)
// Assuming a standard tile size for collision detection
export const TILE_WIDTH = 8;  // Logic units
export const TILE_HEIGHT = 10; // Logic units

/**
 * Checks if a tile is covered by any other tile in the list.
 * A tile is covered if there is another tile on a higher layer that overlaps with it.
 */
export function isTileClickable(tile: Tile, allTiles: Tile[]): boolean {
  // Filter tiles that are on higher layers
  const higherLayerTiles = allTiles.filter(t => 
    !t.isMatched && 
    !t.isInDock && 
    t.layer > tile.layer
  );

  // If no tiles are on higher layers, this tile is definitely clickable
  if (higherLayerTiles.length === 0) {
    return true;
  }

  // Check if any higher layer tile overlaps with this tile
  for (const otherTile of higherLayerTiles) {
    if (doTilesOverlap(tile, otherTile)) {
      return false; // It is covered
    }
  }

  return true;
}

/**
 * Checks if two tiles overlap.
 * Uses a simple bounding box intersection test with a small threshold.
 */
export function doTilesOverlap(tile1: Tile, tile2: Tile): boolean {
  const overlapThreshold = 0.1; // Small threshold to avoid precision issues

  const dx = Math.abs(tile1.position.x - tile2.position.x);
  const dy = Math.abs(tile1.position.y - tile2.position.y);

  // If the distance between centers is less than the dimensions, they overlap
  // We use a slightly smaller dimension for collision to allow for visual spacing
  return dx < TILE_WIDTH * (1 - overlapThreshold) && dy < TILE_HEIGHT * (1 - overlapThreshold);
}
