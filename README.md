# 🐑 Sheep Match (Sheep a Sheep Clone)

A challenging tile-matching game built with React, TypeScript, and Zustand. Inspired by the viral game "Yang Le Ge Yang".

## 🎮 Game Features

- **Challenging Gameplay**: Match 3 identical tiles to clear them.
- **Multi-layer Levels**: Tiles are stacked in multiple layers, requiring strategic thinking.
- **Progressive Difficulty**:
  - Level 1: Tutorial (Easy)
  - Level 2: Standard (Hard)
  - Level 3: Inferno (Very Hard)
- **Power-ups**:
  - ↩️ **Undo**: Revert your last move.
  - 🔀 **Shuffle**: Randomize the remaining tiles.
  - 🔄 **Restart**: Try the level again.

## 🛠 Tech Stack

- **Frontend**: React 18, TypeScript, Vite
- **Styling**: Tailwind CSS, clsx
- **State Management**: Zustand (with persistence)
- **Animation**: Framer Motion
- **Icons**: Lucide React

## 🚀 How to Run Locally

1. **Install dependencies**:
   ```bash
   npm install
   ```

2. **Start the development server**:
   ```bash
   npm run client:dev
   ```

3. **Open in browser**:
   Visit `http://localhost:5173`

## ☁️ How to Deploy

### Deploy to Vercel (Recommended)

1. **Push your code to GitHub/GitLab/Bitbucket**.
2. **Import the project** in Vercel.
3. Vercel will automatically detect **Vite**.
4. Click **Deploy**.

The `vercel.json` is already configured for Single Page Application (SPA) routing.

### Deploy to Netlify

1. Drag and drop the `dist` folder (after running `npm run build`) to Netlify Drop.
2. Or connect your repository for automatic builds.
   - Build command: `npm run build`
   - Publish directory: `dist`
