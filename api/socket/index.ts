import { Server, Socket } from 'socket.io';
import { gameStore } from '../game/store.js';
import { scriptManager } from '../game/scriptManager.js';
import { CreateRoomPayload, JoinRoomPayload } from '../game/types.js';

export const initSocket = (io: Server) => {
  io.on('connection', (socket: Socket) => {
    console.log('User connected:', socket.id);

    socket.emit('room_list', gameStore.getAllRooms());
    socket.emit('script_list', scriptManager.getAllScripts());

    socket.on('create_room', (payload: CreateRoomPayload) => {
      const { username, avatar, scriptId } = payload;
      const room = gameStore.createRoom(socket.id, username, avatar, scriptId);
      socket.join(room.id);
      
      const script = scriptManager.getScript(room.scriptId);
      io.emit('room_list', gameStore.getAllRooms());
      socket.emit('room_joined', { room, script });
    });

    socket.on('join_room', (payload: JoinRoomPayload) => {
      const { roomId, username, avatar } = payload;
      const room = gameStore.joinRoom(roomId, socket.id, username, avatar);

      if (room) {
        socket.join(roomId);
        const script = scriptManager.getScript(room.scriptId);
        socket.emit('room_joined', { room, script });
        io.to(roomId).emit('room_update', room);
        io.emit('room_list', gameStore.getAllRooms());
      } else {
        socket.emit('error', { message: 'Cannot join room' });
      }
    });

    socket.on('start_game', () => {
      const player = gameStore.getPlayer(socket.id);
      if (player && player.isHost) {
        const updatedRoom = gameStore.startGame(player.roomId);
        if (updatedRoom) {
          io.to(player.roomId).emit('room_update', updatedRoom);
        }
      }
    });

    socket.on('next_phase', () => {
      const player = gameStore.getPlayer(socket.id);
      if (player && player.isHost) {
        const updatedRoom = gameStore.nextPhase(player.roomId);
        if (updatedRoom) {
          io.to(player.roomId).emit('room_update', updatedRoom);
        }
      }
    });

    socket.on('search_clue', (clueId: string) => {
      const result = gameStore.searchClue(socket.id, clueId);
      if (result) {
        io.to(result.room.id).emit('room_update', result.room);
        socket.emit('clue_found', result.clue);
      }
    });

    socket.on('send_message', (message: string) => {
        const player = gameStore.getPlayer(socket.id);
        if (player) {
            io.to(player.roomId).emit('chat_message', {
                sender: player.username,
                content: message,
                timestamp: Date.now()
            });
        }
    });

    socket.on('disconnect', () => {
      console.log('User disconnected:', socket.id);
      const roomId = gameStore.leaveRoom(socket.id);
      if (roomId) {
          const room = gameStore.getRoom(roomId);
          if (room) {
              io.to(roomId).emit('room_update', room);
          }
          io.emit('room_list', gameStore.getAllRooms());
      }
    });
  });
};
