import React from 'react';
import { GameBoard } from '../components/GameBoard';

const GameRoom: React.FC = () => {
  return (
    <div className="min-h-screen bg-green-100 flex items-center justify-center p-4">
      <GameBoard />
    </div>
  );
};

export default GameRoom;
