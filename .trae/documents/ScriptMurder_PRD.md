# Product Requirements Document: Script Murder (Desktop)

## 1. Introduction
A desktop application (EXE) for hosting and playing script murder mysteries (剧本杀) for 6 players. One player hosts the game (Server), others join (Clients). The system can act as the DM (Dungeon Master) or a player can facilitate.

## 2. Core Features

### 2.1 Game Modes
- **System DM Mode**: 6 players. The system automatically distributes clues and advances the story based on time or voting.
- **Human DM Mode**: 5 players + 1 DM. The DM controls the flow, releasing clues manually.
- **Hybrid Mode**: One player is also the DM (Host + Player).

### 2.2 Role & Story System
- **Character Selection**: Random assignment or manual selection.
- **Story Reader**:
  - **Private Story**: Only visible to the assigned player.
  - **Public Story**: Visible to everyone (e.g., crime scene description).
- **Phases**:
  - **Introduction**: Reading background story.
  - **Search/Investigation**: Using AP (Action Points) to find clues.
  - **Discussion**: Open chat/voice.
  - **Voting**: Identifying the murderer.
  - **Resolution**: Reveal the truth.

### 2.3 Clue System
- **Clue Types**:
  - **Public**: Visible to all after discovery.
  - **Private**: Visible only to the finder, can be shared later.
  - **Deep**: Requires further investigation to unlock.
- **Inventory**: Players have a clue inventory.

### 2.4 Technical Requirements
- **Platform**: Windows (EXE) / macOS (DMG).
- **Networking**: Local Network (LAN) or Direct IP Connection.
- **Architecture**: Electron (Client) + Express/Socket.io (Server embedded in Host app).

## 3. UI/UX Design
- **Theme**: Mystery/Suspense (Dark, moody).
- **Layout**:
  - **Left**: Story text / Current objective.
  - **Center**: Discussion area / Clue board.
  - **Right**: Character list / Inventory.
  - **Bottom**: Input / Action buttons.

## 4. User Flow (Host)
1. Open App -> "Create Game".
2. Select Script (e.g., "The Mansion Mystery").
3. Configure settings (DM Mode, Timer).
4. Share IP with friends.
5. Wait for 5-6 players.
6. Start Game.

## 5. User Flow (Client)
1. Open App -> "Join Game".
2. Enter Host IP.
3. Enter Name.
4. Join Lobby.
5. Receive Character & Story.
