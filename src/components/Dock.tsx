import React from 'react';
import { useGameStore } from '../store/useGameStore';
import { Tile } from './Tile';

export const Dock: React.FC = () => {
  const dockTiles = useGameStore(state => state.dockTiles);
  const maxDockSize = useGameStore(state => state.maxDockSize);

  return (
    <div className="w-full max-w-2xl mx-auto mt-8 p-4 bg-amber-100 rounded-xl border-4 border-amber-900 shadow-xl">
      <div className="flex justify-center items-center min-h-[4rem] gap-1">
        {dockTiles.map((tile, index) => (
          <Tile 
            key={tile.id} 
            tile={tile} 
            onClick={() => {}} 
            index={index} 
          />
        ))}
        {/* Placeholders for empty slots */}
        {Array.from({ length: maxDockSize - dockTiles.length }).map((_, i) => (
          <div 
            key={`placeholder-${i}`} 
            className="w-10 h-12 m-0.5 rounded-lg border-2 border-dashed border-amber-900/30 bg-amber-900/5"
          />
        ))}
      </div>
    </div>
  );
};
