import { Room, Player, Script, ScriptCharacter } from './types.js';
import { v4 as uuidv4 } from 'uuid';
import { scriptManager } from './scriptManager.js';

class GameStore {
  private rooms: Map<string, Room> = new Map();
  private players: Map<string, Player> = new Map();

  createRoom(hostId: string, username: string, avatar?: string, scriptId: string = 'mansion_mystery'): Room {
    const roomId = uuidv4().slice(0, 6).toUpperCase();
    const script = scriptManager.getScript(scriptId);
    
    const host: Player = {
      id: hostId,
      username,
      avatar,
      isAlive: true,
      isReady: true,
      roomId,
      isHost: true,
      cluesFound: [],
      ap: 0
    };

    const room: Room = {
      id: roomId,
      hostId,
      players: [host],
      phase: 'waiting',
      scriptId,
      currentScriptPhase: 0,
      createdAt: Date.now(),
      votes: {},
      clues: script ? script.clues.map(c => ({ ...c, isPublic: false })) : []
    };

    this.rooms.set(roomId, room);
    this.players.set(hostId, host);
    return room;
  }

  joinRoom(roomId: string, playerId: string, username: string, avatar?: string): Room | null {
    const room = this.rooms.get(roomId);
    if (!room) return null;
    
    const script = scriptManager.getScript(room.scriptId);
    if (!script) return null;
    
    if (room.players.length >= script.max_players) return null;
    if (room.phase !== 'waiting') return null;

    const player: Player = {
      id: playerId,
      username,
      avatar,
      isAlive: true,
      isReady: false,
      roomId,
      isHost: false,
      cluesFound: [],
      ap: 0
    };

    room.players.push(player);
    this.players.set(playerId, player);
    return room;
  }

  leaveRoom(playerId: string): string | null {
    const player = this.players.get(playerId);
    if (!player) return null;

    const roomId = player.roomId;
    const room = this.rooms.get(roomId);

    if (room) {
      room.players = room.players.filter(p => p.id !== playerId);
      if (room.players.length === 0) {
        this.rooms.delete(roomId);
      } else if (room.hostId === playerId) {
        room.hostId = room.players[0].id;
        room.players[0].isHost = true;
      }
    }

    this.players.delete(playerId);
    return roomId;
  }

  startGame(roomId: string): Room | null {
    const room = this.rooms.get(roomId);
    if (!room) return null;
    
    const script = scriptManager.getScript(room.scriptId);
    if (!script) return null;

    // Assign characters
    const shuffledCharacters = [...script.characters].sort(() => Math.random() - 0.5);
    room.players.forEach((player, index) => {
      player.characterId = shuffledCharacters[index].id;
      player.ap = 2; // Initial AP
    });

    room.phase = 'intro';
    room.currentScriptPhase = 0;
    
    return room;
  }

  nextPhase(roomId: string): Room | null {
    const room = this.rooms.get(roomId);
    if (!room) return null;
    
    const script = scriptManager.getScript(room.scriptId);
    if (!script) return null;

    if (room.currentScriptPhase < script.phases.length - 1) {
      room.currentScriptPhase++;
      const nextPhaseData = script.phases[room.currentScriptPhase];
      
      // Update high-level phase based on script phase name/type
      if (nextPhaseData.name.toLowerCase().includes('investigation')) {
          room.phase = 'investigation';
          room.players.forEach(p => p.ap = 2); // Reset AP
      } else if (nextPhaseData.name.toLowerCase().includes('discussion')) {
          room.phase = 'discussion';
      } else if (nextPhaseData.name.toLowerCase().includes('voting')) {
          room.phase = 'voting';
      }
    } else {
        room.phase = 'finished';
    }
    
    return room;
  }

  searchClue(playerId: string, clueId: string): { room: Room; clue: any } | null {
      const player = this.players.get(playerId);
      if (!player || player.ap <= 0) return null;
      
      const room = this.rooms.get(player.roomId);
      if (!room || room.phase !== 'investigation') return null;
      
      const clue = room.clues.find(c => c.id === clueId);
      if (!clue || clue.finderId) return null;
      
      clue.finderId = playerId;
      player.cluesFound.push(clueId);
      player.ap--;
      
      return { room, clue };
  }

  getRoom(roomId: string): Room | undefined {
    return this.rooms.get(roomId);
  }

  getPlayer(playerId: string): Player | undefined {
    return this.players.get(playerId);
  }

  getAllRooms(): Room[] {
    return Array.from(this.rooms.values());
  }
}

export const gameStore = new GameStore();
