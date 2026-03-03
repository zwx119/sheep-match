import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useGameStore } from '../store/useGameStore';
import { Play, Trophy, Settings } from 'lucide-react';

const Home: React.FC = () => {
  const navigate = useNavigate();
  const startGame = useGameStore(state => state.startGame);

  const handleStartGame = () => {
    startGame(1);
    navigate('/room/1'); // Using a dummy ID for now, as we don't have multiplayer rooms yet
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-green-400 to-green-600 flex flex-col items-center justify-center p-4">
      <div className="bg-white/90 backdrop-blur-sm p-8 rounded-2xl shadow-2xl max-w-md w-full text-center space-y-8 animate-in fade-in slide-in-from-bottom-10 duration-700">
        <div className="space-y-2">
          <h1 className="text-5xl font-extrabold text-green-800 tracking-tight">
            Sheep Match
          </h1>
          <p className="text-green-600 font-medium">
            Can you clear all the tiles?
          </p>
        </div>

        <div className="flex justify-center">
          <div className="w-32 h-32 bg-green-100 rounded-full flex items-center justify-center border-4 border-green-500 shadow-inner">
            <span className="text-6xl">🐑</span>
          </div>
        </div>

        <div className="space-y-4">
          <button
            onClick={handleStartGame}
            className="w-full flex items-center justify-center space-x-3 bg-green-500 hover:bg-green-600 text-white text-xl font-bold py-4 rounded-xl shadow-lg transform transition hover:scale-105 active:scale-95"
          >
            <Play fill="currentColor" />
            <span>Start Game</span>
          </button>

          <div className="grid grid-cols-2 gap-4">
            <button className="flex items-center justify-center space-x-2 bg-yellow-400 hover:bg-yellow-500 text-yellow-900 font-bold py-3 rounded-xl shadow transition hover:-translate-y-1">
              <Trophy size={20} />
              <span>Rankings</span>
            </button>
            <button className="flex items-center justify-center space-x-2 bg-slate-200 hover:bg-slate-300 text-slate-700 font-bold py-3 rounded-xl shadow transition hover:-translate-y-1">
              <Settings size={20} />
              <span>Settings</span>
            </button>
          </div>
        </div>

        <div className="pt-4 text-xs text-green-700/60 font-mono">
          v1.0.0 • React + Zustand + Tailwind
        </div>
      </div>
    </div>
  );
};

export default Home;
