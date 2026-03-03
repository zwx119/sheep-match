import React from 'react';
import { motion } from 'framer-motion';
import { Tile as TileType, TileType as ETileType } from '../types/game';
import { 
  Sprout, Carrot, Apple, Egg, Ghost, Flame, 
  TreeDeciduous, Milk, Scissors, Paintbrush, 
  Wheat, Box, Disc
} from 'lucide-react';
import { clsx } from 'clsx';

interface TileProps {
  tile: TileType;
  onClick: (id: string) => void;
  index?: number; // For dock positioning
}

const TILE_SIZE = 48; // px

const TileIcon = ({ type }: { type: ETileType }) => {
  switch (type) {
    case ETileType.GRASS: return <Sprout className="text-green-600" />;
    case ETileType.CARROT: return <Carrot className="text-orange-500" />;
    case ETileType.CABBAGE: return <Disc className="text-green-400" />; // Fallback
    case ETileType.RADISH: return <Disc className="text-red-400" />;
    case ETileType.CORN: return <Wheat className="text-yellow-500" />;
    case ETileType.TOMATO: return <Apple className="text-red-600" />;
    case ETileType.EGGPLANT: return <Egg className="text-purple-600" />;
    case ETileType.PUMPKIN: return <Ghost className="text-orange-600" />; // Close enough
    case ETileType.FIRE: return <Flame className="text-red-500" />;
    case ETileType.STUMP: return <TreeDeciduous className="text-amber-800" />;
    case ETileType.BUCKET: return <Box className="text-blue-500" />;
    case ETileType.HAY: return <Box className="text-yellow-200" />;
    case ETileType.MILK: return <Milk className="text-slate-200" />;
    case ETileType.WOOL: return <Disc className="text-slate-100" />;
    case ETileType.SHEARS: return <Scissors className="text-slate-400" />;
    case ETileType.BRUSH: return <Paintbrush className="text-amber-600" />;
    default: return <div className="w-4 h-4 rounded-full bg-gray-400" />;
  }
};

export const Tile: React.FC<TileProps> = ({ tile, onClick }) => {
  const isClickable = tile.isClickable;
  
  // Calculate position styles
  const style: React.CSSProperties = tile.isInDock 
    ? { position: 'relative' } 
    : {
        position: 'absolute',
        left: '50%',
        top: '50%',
        // We multiply by TILE_SIZE/8 because logic units were 8x10
        // Adjust these multipliers to fit the screen
        marginLeft: tile.position.x * 6 - TILE_SIZE / 2,
        marginTop: tile.position.y * 6 - TILE_SIZE / 2,
        zIndex: tile.layer,
      };

  return (
    <motion.div
      layoutId={tile.id}
      initial={false}
      animate={{
        scale: 1,
        opacity: 1,
        filter: isClickable || tile.isInDock ? 'brightness(100%)' : 'brightness(60%)',
      }}
      style={style}
      className={clsx(
        "flex items-center justify-center rounded-lg shadow-md border-2 cursor-pointer select-none transition-colors",
        "bg-white border-slate-300",
        tile.isInDock ? "w-10 h-12 m-0.5" : "w-12 h-14",
        !isClickable && !tile.isInDock && "cursor-not-allowed bg-slate-100"
      )}
      onClick={() => isClickable || tile.isInDock ? onClick(tile.id) : undefined}
      whileHover={isClickable ? { y: -4, boxShadow: "0 10px 15px -3px rgba(0, 0, 0, 0.1)" } : {}}
      whileTap={isClickable ? { scale: 0.95 } : {}}
    >
      <TileIcon type={tile.type} />
      
      {/* Layer indicator for debug or visual depth */}
      {!tile.isInDock && (
        <div className="absolute -bottom-6 left-1/2 -translate-x-1/2 w-full h-1 bg-black/10 blur-sm rounded-full" />
      )}
    </motion.div>
  );
};
