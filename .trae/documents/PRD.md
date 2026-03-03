# Product Requirements Document: Werewolf Online Platform

## 1. Introduction
Werewolf Online is a real-time multiplayer social deduction game platform. Players are assigned roles (Villager, Werewolf, Seer, Witch, etc.) and must work together or deceive others to win. The game cycles between day and night phases.

## 2. Core Features

### 2.1 User System
- **Registration/Login**: Users can sign up and log in using email/password (via Supabase Auth).
- **Profile**: Users can set a nickname and avatar.

### 2.2 Game Lobby
- **Room Creation**: Users can create a game room with settings (number of players, roles configuration).
- **Join Room**: Users can join a room via a room code or from the lobby list.
- **Room List**: Display available rooms with current player count.

### 2.3 Game Room (In-Game)
- **Role Assignment**: Random assignment of roles at game start.
- **Game Phases**:
  - **Night**: Werewolves choose a victim; Seer checks a player; Witch uses potions.
  - **Day**: Discussion phase; Voting phase to eliminate a player.
- **Chat System**:
  - Global chat (Day phase).
  - Werewolf chat (Night phase, only visible to werewolves).
  - System messages (Game events, results).
- **Status Indicators**: Alive/Dead status, current speaker.

### 2.4 Game Logic
- **Winning Conditions**:
  - **Villagers**: Eliminate all Werewolves.
  - **Werewolves**: Eliminate all Villagers or equal/outnumber them (depending on rule variation, usually eliminate all villagers or all gods+villagers).
- **Timer**: Each phase has a countdown timer.

## 3. User Interface (UI) Requirements
- **Theme**: Dark mode by default (fitting the "Werewolf" theme).
- **Layout**:
  - **Lobby**: Grid of rooms, "Create Room" button prominent.
  - **Game Room**: Circular seating arrangement visualization, chat box on the side/bottom, action buttons (Vote, Use Ability) clearly visible when active.
- **Responsiveness**: Mobile-friendly design.

## 4. Future Scope (v2)
- Voice chat integration.
- Ranked matchmaking.
- More roles (Hunter, Guard, Idiot, etc.).
