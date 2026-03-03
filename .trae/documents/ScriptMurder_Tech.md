# Technical Architecture: Script Murder (Desktop)

## 1. System Overview
The application uses Electron to wrap a React frontend and a Node.js backend. This allows it to run as a standalone desktop application while reusing web technologies.

## 2. Architecture: Hybrid P2P (Host-Client)

### 2.1 Host (Server + Client)
- **Electron Main Process**:
  - Spawns a child process running the `Express + Socket.io` server on port 3001.
  - Loads the `React` frontend (Client) on port 3000 (dev) or file:// (prod).
- **Server Responsibilities**:
  - Manages game state (Script progress, Clue distribution).
  - Handles socket connections from other clients.
  - Stores script data (JSON files).

### 2.2 Client (Client Only)
- **Electron Main Process**:
  - Loads the `React` frontend.
  - Connects to the Host's IP via `Socket.io-client`.
- **Client Responsibilities**:
  - Renders UI.
  - Sends actions (Vote, Search) to Host.
  - Receives updates (Story segments, Clues).

## 3. Data Structures

### 3.1 Script JSON Structure
```json
{
  "id": "mansion_mystery",
  "title": "The Mansion Mystery",
  "min_players": 6,
  "characters": [
    { "id": "c1", "name": "Dr. Black", "intro": "..." },
    { "id": "c2", "name": "Ms. White", "intro": "..." }
  ],
  "phases": [
    {
      "id": 1,
      "name": "Introduction",
      "content": "You arrive at the mansion...",
      "clues_available": []
    },
    {
      "id": 2,
      "name": "Investigation 1",
      "clues_available": ["clue1", "clue2"]
    }
  ],
  "clues": [
    { "id": "clue1", "name": "Bloody Knife", "desc": "Found in the kitchen...", "type": "public" }
  ]
}
```

### 3.2 Game State (Server Memory)
- `currentPhase`: number
- `players`: Map<SocketID, Player>
- `cluesFound`: Set<ClueID>
- `votes`: Map<PlayerID, TargetID>

## 4. Electron Integration
- **Main Process (`electron/main.js`)**:
  - Handles window creation.
  - Manages server lifecycle (start/stop).
  - IPC (Inter-Process Communication) for "Start Server" / "Stop Server" commands from UI.
- **Renderer Process**:
  - Standard React App.
  - Uses `window.electronAPI` (Context Bridge) to talk to main process if needed (e.g., to get local IP).

## 5. Technology Stack
- **Frontend**: React, Tailwind CSS, Framer Motion.
- **Backend**: Node.js, Socket.io (Embedded).
- **Packaging**: Electron, Electron-Builder.
