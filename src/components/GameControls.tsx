import React from 'react';
import { useGameStore } from '../store/useGameStore';
import { RotateCcw, Shuffle, RefreshCw } from 'lucide-react';

export const GameControls: React.FC = () => {
  const { undoLastMove, shuffleBoard, resetGame, canUndo } = useGameStore();

  return (
    <div className="flex justify-center space-x-4 mb-4">
      <button
        onClick={undoLastMove}
        disabled={!canUndo}
        className="flex items-center space-x-2 px-4 py-2 bg-blue-500 text-white rounded-lg font-bold hover:bg-blue-600 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
      >
        <RotateCcw size={20} />
        <span>Undo</span>
      </button>
      
      <button
        onClick={shuffleBoard}
        className="flex items-center space-x-2 px-4 py-2 bg-purple-500 text-white rounded-lg font-bold hover:bg-purple-600 transition-colors"
      >
        <Shuffle size={20} />
        <span>Shuffle</span>
      </button>
      
      <button
        onClick={resetGame}
        className="flex items-center space-x-2 px-4 py-2 bg-red-500 text-white rounded-lg font-bold hover:bg-red-600 transition-colors"
      >
        <RefreshCw size={20} />
        <span>Restart</span>
      </button>
    </div>
  );
};
