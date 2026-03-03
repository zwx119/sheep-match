import { create } from 'zustand';
import { devtools, persist } from 'zustand/middleware';
import { GameState, GameStatus, Tile } from '../types/game';
import { generateLevel } from '../utils/levelGenerator';
import { isTileClickable } from '../utils/collision';

interface GameStore extends GameState {
  // Game Control
  startGame: (level: number) => void;
  pauseGame: () => void;
  resumeGame: () => void;
  resetGame: () => void;
  
  // Tile Operations
  clickTile: (tileId: string) => void;
  undoLastMove: () => void;
  shuffleBoard: () => void;
  
  // Helpers
  getTileById: (id: string) => Tile | undefined;
}

// Helper to check match in dock
const checkMatch = (dockTiles: Tile[], matchSize: number): { hasMatch: boolean; matchedTiles: Tile[] } => {
  const typeCounts: Record<string, Tile[]> = {};
  
  dockTiles.forEach(tile => {
    if (!typeCounts[tile.type]) {
      typeCounts[tile.type] = [];
    }
    typeCounts[tile.type].push(tile);
  });
  
  for (const type in typeCounts) {
    if (typeCounts[type].length >= matchSize) {
      return { 
        hasMatch: true, 
        matchedTiles: typeCounts[type].slice(0, matchSize) 
      };
    }
  }
  
  return { hasMatch: false, matchedTiles: [] };
};

// Helper to update tile visibility
const updateTilesVisibility = (tiles: Tile[]): Tile[] => {
  return tiles.map(tile => ({
    ...tile,
    isClickable: isTileClickable(tile, tiles)
  }));
};

export const useGameStore = create<GameStore>()(
  devtools(
    persist(
      (set, get) => ({
        // Initial State
        gameStatus: GameStatus.IDLE,
        currentLevel: 1,
        score: 0,
        timeElapsed: 0,
        tiles: [],
        dockTiles: [],
        maxDockSize: 7,
        matchSize: 3,
        history: [],
        canUndo: false,
        
        // Actions
        startGame: (level) => {
          const tiles = generateLevel(level);
          const visibleTiles = updateTilesVisibility(tiles);
          
          set({
            gameStatus: GameStatus.PLAYING,
            currentLevel: level,
            tiles: visibleTiles,
            dockTiles: [],
            score: 0,
            timeElapsed: 0,
            history: [],
            canUndo: false
          });
        },
        
        pauseGame: () => set({ gameStatus: GameStatus.PAUSED }),
        resumeGame: () => set({ gameStatus: GameStatus.PLAYING }),
        
        resetGame: () => {
          const { currentLevel, startGame } = get();
          startGame(currentLevel);
        },
        
        clickTile: (tileId) => {
          const { tiles, dockTiles, maxDockSize, matchSize, history, gameStatus } = get();
          
          if (gameStatus !== GameStatus.PLAYING) return;
          if (dockTiles.length >= maxDockSize) return;
          
          const tileIndex = tiles.findIndex(t => t.id === tileId);
          if (tileIndex === -1) return;
          
          const tile = tiles[tileIndex];
          if (!tile.isClickable) return;
          
          // Save history for undo
          const newHistory = [
            ...history,
            {
              tiles: JSON.parse(JSON.stringify(tiles)),
              dockTiles: JSON.parse(JSON.stringify(dockTiles)),
              timestamp: Date.now()
            }
          ];
          
          // Move tile to dock
          // We want to insert it near other tiles of the same type if possible, 
          // or just append if not. 
          // But "Yang Le Ge Yang" logic usually appends, BUT visually sorts or groups?
          // Actually, standard behavior is append to end, but if there are same types, they might get grouped?
          // Let's implement simple append for now, or find index of last same type.
          
          let insertIndex = dockTiles.length;
          // Find the last index of the same type
          for (let i = dockTiles.length - 1; i >= 0; i--) {
            if (dockTiles[i].type === tile.type) {
              insertIndex = i + 1;
              break;
            }
          }
          
          const newDockTiles = [...dockTiles];
          const tileInDock = { ...tile, isInDock: true, isClickable: false };
          newDockTiles.splice(insertIndex, 0, tileInDock);
          
          // Remove from board tiles (mark as in dock or remove? We keep in tiles array but mark isInDock)
          // Actually, to make logic easier, let's keep it in 'tiles' but mark it.
          // BUT, our 'tiles' state usually represents board tiles.
          // Let's remove it from 'tiles' array to avoid collision checks with it.
          const newBoardTiles = tiles.filter(t => t.id !== tileId);
          
          // Update visibility of remaining board tiles
          const updatedBoardTiles = updateTilesVisibility(newBoardTiles);
          
          set({
            tiles: updatedBoardTiles,
            dockTiles: newDockTiles,
            history: newHistory,
            canUndo: true
          });
          
          // Check for match
          setTimeout(() => {
            const { hasMatch, matchedTiles } = checkMatch(newDockTiles, matchSize);
            
            if (hasMatch) {
              const matchedIds = matchedTiles.map(t => t.id);
              const remainingDockTiles = newDockTiles.filter(t => !matchedIds.includes(t.id));
              
              set(state => ({
                dockTiles: remainingDockTiles,
                score: state.score + matchedTiles.length * 10,
                // Clear history after a match (optional, but prevents weird undo states)
                // or keep it. Let's keep it but undoing a match is complex.
                // Usually undo is disabled after match or match is not undoable easily.
                // For simplicity, let's allow undo to pre-match state if we didn't use setTimeout.
                // With setTimeout, the state transition happens later.
              }));
              
              // Check Win
              const { tiles } = get();
              if (tiles.length === 0 && remainingDockTiles.length === 0) {
                set({ gameStatus: GameStatus.WON });
              }
            } else {
              // Check Loss
              if (newDockTiles.length >= maxDockSize) {
                set({ gameStatus: GameStatus.LOST });
              }
            }
          }, 200); // Small delay for visual effect
        },
        
        undoLastMove: () => {
          const { history } = get();
          if (history.length === 0) return;
          
          const lastState = history[history.length - 1];
          const newHistory = history.slice(0, -1);
          
          set({
            tiles: lastState.tiles,
            dockTiles: lastState.dockTiles,
            history: newHistory,
            canUndo: newHistory.length > 0
          });
        },
        
        shuffleBoard: () => {
          const { tiles } = get();
          const activeTiles = [...tiles];
          
          // Shuffle positions (types)
          // We keep positions fixed but swap types?
          // Or we shuffle positions?
          // Let's shuffle the types among the existing positions to keep structure but randomize tiles.
          
          const types = activeTiles.map(t => t.type);
          for (let i = types.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [types[i], types[j]] = [types[j], types[i]];
          }
          
          const newTiles = activeTiles.map((tile, index) => ({
            ...tile,
            type: types[index]
          }));
          
          set({ tiles: newTiles });
        },
        
        getTileById: (id) => get().tiles.find(t => t.id === id)
      }),
      {
        name: 'yanglegeyang-storage',
        partialize: (state) => ({
          currentLevel: state.currentLevel,
          score: state.score
        })
      }
    )
  )
);
