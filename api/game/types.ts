export type Role = 'player' | 'dm'; // In script murder, roles are specific characters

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
  finderId?: string; // Player ID who found it
  isPublic: boolean; // If true, everyone can see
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
  characterId?: string; // Assigned script character
  isAlive: boolean; // Usually always true in script murder
  isReady: boolean;
  roomId: string;
  isHost: boolean; // If true, can control game flow
  cluesFound: string[]; // IDs of clues found
  ap: number; // Action points for investigation
}

export interface Room {
  id: string;
  hostId: string;
  players: Player[];
  phase: GamePhase; // Current high-level phase
  scriptId: string;
  currentScriptPhase: number; // Index in script.phases
  createdAt: number;
  votes: Record<string, string>; // voterId -> targetId
  clues: Clue[]; // Current state of clues in the room
}

export interface CreateRoomPayload {
  username: string;
  avatar?: string;
  maxPlayers?: number;
  scriptId?: string;
}

export interface JoinRoomPayload {
  roomId: string;
  username: string;
  avatar?: string;
}
