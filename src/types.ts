export type GamePhase = 'waiting' | 'intro' | 'investigation' | 'discussion' | 'voting' | 'finished';

export interface ScriptCharacter {
  id: string;
  name: string;
  avatar: string;
  intro: string;
  story: string;
}

export interface ScriptPhase {
  id: number;
  name: string;
  description: string;
  duration: number;
  clues_unlockable?: string[];
}

export interface Clue {
  id: string;
  name: string;
  description: string;
  location: string;
  finderId?: string;
  isPublic: boolean;
}

export interface Script {
  id: string;
  title: string;
  intro: string;
  min_players: number;
  max_players: number;
  characters: ScriptCharacter[];
  phases: ScriptPhase[];
  clues: Clue[];
}

export interface Player {
  id: string;
  username: string;
  avatar?: string;
  characterId?: string;
  isAlive: boolean;
  isReady: boolean;
  roomId: string;
  isHost: boolean;
  cluesFound: string[];
  ap: number;
}

export interface Room {
  id: string;
  hostId: string;
  players: Player[];
  phase: GamePhase;
  scriptId: string;
  currentScriptPhase: number;
  createdAt: number;
  votes: Record<string, string>;
  clues: Clue[];
}

export interface ChatMessage {
    sender: string;
    content: string;
    timestamp: number;
}
