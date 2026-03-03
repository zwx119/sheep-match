export enum TileType {
  GRASS = 'grass',
  CARROT = 'carrot',
  CABBAGE = 'cabbage',
  RADISH = 'radish',
  CORN = 'corn',
  TOMATO = 'tomato',
  EGGPLANT = 'eggplant',
  PUMPKIN = 'pumpkin',
  FIRE = 'fire',
  STUMP = 'stump',
  BUCKET = 'bucket',
  HAY = 'hay',
  MILK = 'milk',
  WOOL = 'wool',
  SHEARS = 'shears',
  BRUSH = 'brush',
}

export interface Position {
  x: number;  // X coordinate
  y: number;  // Y coordinate
  z: number;  // Z coordinate (layer)
}

export interface Tile {
  id: string;              // Unique identifier
  type: TileType;          // Tile type (pattern)
  position: Position;      // Position coordinates {x, y, z}
  layer: number;           // Layer (0 is the bottom layer)
  isVisible: boolean;      // Is visible (not completely covered by other tiles)
  isClickable: boolean;    // Is clickable (no tile directly above)
  isInDock: boolean;       // Is in the dock
  isMatched: boolean;      // Is matched and removed
}

export enum GameStatus {
  IDLE = 'idle',
  PLAYING = 'playing',
  PAUSED = 'paused',
  WON = 'won',
  LOST = 'lost'
}

export interface GameHistory {
  tiles: Tile[];
  dockTiles: Tile[];
  timestamp: number;
}

export interface GameState {
  // Game Status
  gameStatus: GameStatus;
  currentLevel: number;
  score: number;
  timeElapsed: number;
  
  // Tile Data
  tiles: Tile[];
  dockTiles: Tile[];      // Tiles in the dock
  
  // Game Configuration
  maxDockSize: number;     // Maximum dock capacity
  matchSize: number;       // Number of tiles needed for a match (usually 3)
  
  // Undo Feature
  history: GameHistory[];
  canUndo: boolean;
}
