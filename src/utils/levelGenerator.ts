import { v4 as uuidv4 } from 'uuid';
import { Tile, TileType, Position } from '../types/game';
import { TILE_WIDTH, TILE_HEIGHT } from './collision';

interface LevelConfig {
  layers: number;
  tilesPerLayer: number;
  tileTypes: TileType[];
  matchSize: number;
}

const LEVEL_CONFIGS: Record<number, LevelConfig> = {
  1: {
    layers: 4,
    tilesPerLayer: 24, // 4 * 24 = 96 tiles
    tileTypes: [TileType.GRASS, TileType.CARROT, TileType.CABBAGE, TileType.RADISH],
    matchSize: 3
  },
  2: {
    layers: 8,
    tilesPerLayer: 30, // 8 * 30 = 240 tiles
    tileTypes: [
      TileType.GRASS, TileType.CARROT, TileType.CABBAGE, 
      TileType.RADISH, TileType.CORN, TileType.TOMATO,
      TileType.EGGPLANT, TileType.PUMPKIN
    ],
    matchSize: 3
  },
  3: {
    layers: 12,
    tilesPerLayer: 36, // 12 * 36 = 432 tiles
    tileTypes: Object.values(TileType) as TileType[],
    matchSize: 3
  }
};

export function getLevelConfig(level: number): LevelConfig {
  return LEVEL_CONFIGS[level] || LEVEL_CONFIGS[3];
}

export function generateLevel(level: number): Tile[] {
  const config = getLevelConfig(level);
  const tiles: Tile[] = [];
  
  // Calculate total tiles needed
  // To ensure solvability, the total number of tiles MUST be divisible by matchSize
  // We will generate pairs/triplets of tiles to ensure this
  
  const totalTilesTarget = config.layers * config.tilesPerLayer;
  // Adjust to be divisible by matchSize
  const adjustedTotalTiles = Math.ceil(totalTilesTarget / config.matchSize) * config.matchSize;
  
  // Generate the pool of types
  const typePool: TileType[] = [];
  const numMatches = adjustedTotalTiles / config.matchSize;
  
  for (let i = 0; i < numMatches; i++) {
    // Pick a random type from allowed types
    const type = config.tileTypes[Math.floor(Math.random() * config.tileTypes.length)];
    // Add matchSize amount of this type
    for (let j = 0; j < config.matchSize; j++) {
      typePool.push(type);
    }
  }
  
  // Shuffle the type pool
  shuffleArray(typePool);
  
  // Generate positions for each layer
  let typeIndex = 0;
  
  for (let layer = 0; layer < config.layers; layer++) {
    // Determine how many tiles in this layer
    // We can distribute them roughly evenly or with some pyramid structure
    // For simplicity, let's distribute roughly evenly but with some randomness
    const tilesInThisLayer = Math.floor(adjustedTotalTiles / config.layers);
    
    // Generate positions
    const positions = generateLayerPositions(layer, tilesInThisLayer);
    
    for (const pos of positions) {
      if (typeIndex >= typePool.length) break;
      
      const tile: Tile = {
        id: uuidv4(),
        type: typePool[typeIndex++],
        position: { ...pos, z: layer },
        layer: layer,
        isVisible: true,
        isClickable: true, // Will be updated by game logic
        isInDock: false,
        isMatched: false
      };
      tiles.push(tile);
    }
  }
  
  // If we have leftover types (due to integer division), add them to the top layer or random positions
  while (typeIndex < typePool.length) {
    const layer = Math.floor(Math.random() * config.layers);
    const pos = generateRandomPosition();
    
    const tile: Tile = {
      id: uuidv4(),
      type: typePool[typeIndex++],
      position: { ...pos, z: layer },
      layer: layer,
      isVisible: true,
      isClickable: true,
      isInDock: false,
      isMatched: false
    };
    tiles.push(tile);
  }
  
  return tiles;
}

function generateLayerPositions(layer: number, count: number): Omit<Position, 'z'>[] {
  const positions: Omit<Position, 'z'>[] = [];
  
  // Define a grid area (e.g., 8x8 units)
  // Center is 0,0
  const range = 2 + layer * 0.2; // Reduced range to prevent tiles from going off-screen

  for (let i = 0; i < count; i++) {
    positions.push(generateRandomPosition(range));
  }
  
  return positions;
}

function generateRandomPosition(range: number = 4): Omit<Position, 'z'> {
  // Generate random x, y within range
  // Snap to a grid to make it look organized (e.g., 0.5 unit steps)
  const step = 0.5 * TILE_WIDTH;
  
  const rawX = (Math.random() * 2 - 1) * range * TILE_WIDTH;
  const rawY = (Math.random() * 2 - 1) * range * TILE_HEIGHT;
  
  const x = Math.round(rawX / step) * step;
  const y = Math.round(rawY / step) * step;
  
  return { x, y };
}

function shuffleArray<T>(array: T[]): void {
  for (let i = array.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [array[i], array[j]] = [array[j], array[i]];
  }
}
