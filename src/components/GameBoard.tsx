import React, { useEffect } from 'react';
import { useGameStore } from '../store/useGameStore';
import { Tile } from './Tile';
import { Dock } from './Dock';
import { GameControls } from './GameControls'; // We'll create this next
import { GameStatus } from '../types/game';

export const GameBoard: React.FC = () => {
  const { 
    tiles, 
    clickTile, 
    gameStatus, 
    currentLevel, 
    startGame, 
    resetGame 
  } = useGameStore();

  useEffect(() => {
    if (tiles.length === 0 && gameStatus === GameStatus.IDLE) {
      startGame(1);
    }
  }, [startGame, tiles.length, gameStatus]);

  const activeTiles = tiles.filter(t => !t.isMatched && !t.isInDock);

  if (gameStatus === GameStatus.WON) {
    return (
      <div className="flex flex-col items-center justify-center h-full space-y-4 animate-in fade-in zoom-in">
        <h2 className="text-4xl font-bold text-green-600">Level Complete!</h2>
        <button 
          onClick={() => startGame(currentLevel < 3 ? currentLevel + 1 : 1)}
          className="px-6 py-3 bg-green-500 text-white rounded-lg font-bold hover:bg-green-600 transition-colors"
        >
          {currentLevel < 3 ? "Next Level" : "Play Again"}
        </button>
      </div>
    );
  }

  if (gameStatus === GameStatus.LOST) {
    return (
      <div className="flex flex-col items-center justify-center h-full space-y-4 animate-in fade-in zoom-in">
        <h2 className="text-4xl font-bold text-red-600">Game Over</h2>
        <button 
          onClick={resetGame}
          className="px-6 py-3 bg-red-500 text-white rounded-lg font-bold hover:bg-red-600 transition-colors"
        >
          Try Again
        </button>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-full w-full max-w-4xl mx-auto p-4">
      {/* Header Info */}
      <div className="flex justify-between items-center mb-4 text-slate-700 font-bold">
        <div>Level: {currentLevel}</div>
        <div>Tiles Left: {activeTiles.length}</div>
      </div>

      {/* Game Area */}
      <div className="flex-1 relative bg-sky-50 rounded-xl border-2 border-sky-200 min-h-[500px]">
        {/* Render tiles sorted by layer to ensure correct z-indexing visually */}
        {activeTiles
          .sort((a, b) => a.layer - b.layer || a.position.y - b.position.y)
          .map(tile => (
            <Tile 
              key={tile.id} 
              tile={tile} 
              onClick={clickTile} 
            />
          ))
        }
      </div>

      {/* Controls & Dock */}
      <div className="mt-4">
        <GameControls />
        <Dock />
      </div>
    </div>
  );
};
