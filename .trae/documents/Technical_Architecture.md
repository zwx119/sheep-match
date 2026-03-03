# Technical Architecture Document: Werewolf Online Platform

## 1. System Overview
The system is a monolithic web application with a React frontend and an Express.js backend, communicating via REST API and WebSockets (Socket.io) for real-time game state synchronization.

## 2. Tech Stack
- **Frontend**:
  - React (TypeScript)
  - Vite (Build tool)
  - Tailwind CSS (Styling)
  - Zustand (State Management)
  - Socket.io-client (Real-time communication)
  - React Router DOM (Routing)
- **Backend**:
  - Node.js
  - Express.js (API & Static serving)
  - Socket.io (Game server)
- **Database & Auth**:
  - Supabase (PostgreSQL, Authentication)

## 3. Architecture Components

### 3.1 Frontend Architecture
- **Pages**:
  - `Login/Register`: Auth forms.
  - `Lobby`: Room listing and creation.
  - `GameRoom`: Main game interface.
- **State Management (Zustand)**:
  - `useAuthStore`: User session.
  - `useGameStore`: Current room state, player list, chat messages, game phase.
- **Socket Service**:
  - Singleton service to handle socket connection and event listeners.

### 3.2 Backend Architecture
- **Express Server**: Handles HTTP requests (if any specific API is needed outside Supabase) and serves frontend static files in production.
- **Socket.io Server**:
  - `RoomManager`: Manages room states in memory (for performance).
  - `GameEngine`: Handles game logic (phase transitions, action resolution).
- **Data Persistence**:
  - User profiles and match history stored in Supabase.
  - Active game state primarily in-memory, optionally persisted to Redis/DB for recovery (MVP: In-memory).

## 4. Data Model (Supabase)

### 4.1 Tables
- **profiles**
  - `id` (UUID, PK, references auth.users)
  - `username` (Text)
  - `avatar_url` (Text)
  - `created_at` (Timestamp)

*Note: Game state is transient and managed by the Node.js server in memory for the MVP.*

## 5. API Design

### 5.1 Socket Events (Client -> Server)
- `join_lobby`: Connect to lobby.
- `create_room`: Create a new game room.
- `join_room`: Join a specific room.
- `leave_room`: Leave current room.
- `send_message`: Chat message.
- `game_action`: Player action (vote, kill, heal, check).

### 5.2 Socket Events (Server -> Client)
- `room_list_update`: Update lobby room list.
- `room_state_update`: Full update of room state (players, ready status).
- `game_phase_update`: Change of game phase (Day/Night).
- `chat_message`: New message.
- `error`: Error notification.

## 6. Directory Structure
```
/
├── src/ (Frontend)
│   ├── components/
│   ├── pages/
│   ├── stores/
│   ├── services/ (socket.ts)
│   └── App.tsx
├── api/ (Backend)
│   ├── index.ts (Entry point)
│   ├── game/ (Game logic)
│   └── socket/ (Socket handlers)
├── supabase/
└── ...config files
```
