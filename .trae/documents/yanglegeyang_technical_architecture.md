# 羊了个羊小游戏技术架构文档

## 1. 架构设计

```mermaid
graph TD
    A[用户浏览器] --> B[React前端应用]
    B --> C[Zustand状态管理]
    C --> D[游戏逻辑引擎]
    D --> E[瓦片数据层]
    D --> F[关卡生成器]
    D --> G[匹配检测器]
    
    subgraph "前端层"
        B
        C
        D
    end
    
    subgraph "游戏核心模块"
        E
        F
        G
    end
```

## 2. 技术描述

- 前端: React@18 + TypeScript + TailwindCSS@3 + Vite
- 初始化工具: vite-init
- 状态管理: Zustand
- 动画库: Framer Motion
- 后端: 无（纯前端游戏）

## 3. 路由定义

| 路由 | 目的 |
|------|------|
| / | 游戏主页，显示游戏界面 |
| /game | 游戏主界面，包含游戏区域和操作区 |
| /level-select | 关卡选择界面 |

## 4. 数据结构设计

### 4.1 瓦片数据结构

```typescript
interface Tile {
  id: string;              // 唯一标识符
  type: TileType;          // 瓦片类型（图案）
  position: Position;      // 位置坐标 {x, y, z}
  layer: number;           // 层级（0为最底层）
  isVisible: boolean;      // 是否可见（不被其他瓦片完全遮挡）
  isClickable: boolean;   // 是否可点击（上层无遮挡）
  isInDock: boolean;       // 是否在暂存区
  isMatched: boolean;      // 是否已匹配消除
}

enum TileType {
  GRASS = 'grass',
  CARROT = 'carrot',
  CABBAGE = 'cabbage',
  RADISH = 'radish',
  CORN = 'corn',
  TOMATO = 'tomato',
  EGGPLANT = 'eggplant',
  PUMPKIN = 'pumpkin'
}

interface Position {
  x: number;  // X坐标
  y: number;  // Y坐标  
  z: number;  // Z坐标（层级）
}
```

### 4.2 游戏状态结构

```typescript
interface GameState {
  // 游戏状态
  gameStatus: GameStatus;
  currentLevel: number;
  score: number;
  timeElapsed: number;
  
  // 瓦片数据
  tiles: Tile[];
  dockTiles: Tile[];      // 暂存区瓦片
  
  // 游戏配置
  maxDockSize: number;     // 暂存区最大容量
  matchSize: number;       // 匹配数量（通常为3个）
  
  // 撤销功能
  history: GameHistory[];
  canUndo: boolean;
}

enum GameStatus {
  IDLE = 'idle',
  PLAYING = 'playing',
  PAUSED = 'paused',
  WON = 'won',
  LOST = 'lost'
}

interface GameHistory {
  tiles: Tile[];
  dockTiles: Tile[];
  timestamp: number;
}
```

## 5. 核心游戏逻辑

### 5.1 瓦片点击逻辑

```typescript
// 点击瓦片处理
function handleTileClick(tile: Tile): void {
  if (!tile.isClickable || tile.isMatched) return;
  
  // 检查暂存区是否已满
  if (dockTiles.length >= maxDockSize) return;
  
  // 移动瓦片到暂存区
  moveTileToDock(tile);
  
  // 更新瓦片遮挡状态
  updateTileVisibility();
  
  // 检查匹配
  checkForMatch();
  
  // 保存历史记录
  saveGameHistory();
}
```

### 5.2 遮挡检测算法

```typescript
// 检测瓦片是否被遮挡
function isTileCovered(tile: Tile): boolean {
  return tiles.some(otherTile => {
    // 同一层级或更高层级的瓦片
    if (otherTile.layer <= tile.layer) return false;
    
    // 检查是否有重叠
    return doTilesOverlap(tile, otherTile);
  });
}

// 检测两个瓦片是否重叠
function doTilesOverlap(tile1: Tile, tile2: Tile): boolean {
  const overlapThreshold = 0.3; // 重叠阈值
  
  const dx = Math.abs(tile1.position.x - tile2.position.x);
  const dy = Math.abs(tile1.position.y - tile2.position.y);
  
  return dx < TILE_WIDTH * overlapThreshold && dy < TILE_HEIGHT * overlapThreshold;
}
```

### 5.3 匹配检测逻辑

```typescript
// 检查暂存区中的匹配
function checkForMatch(): void {
  const typeGroups = groupBy(dockTiles, 'type');
  
  Object.entries(typeGroups).forEach(([type, tiles]) => {
    if (tiles.length >= matchSize) {
      // 找到匹配的瓦片
      const matchedTiles = tiles.slice(0, matchSize);
      
      // 消除瓦片
      matchedTiles.forEach(tile => {
        tile.isMatched = true;
        removeTileFromDock(tile);
      });
      
      // 更新分数
      updateScore(matchedTiles.length * 10);
    }
  });
  
  // 检查游戏结束条件
  checkGameEnd();
}
```

### 5.4 游戏结束检测

```typescript
// 检查游戏是否结束
function checkGameEnd(): void {
  // 检查是否获胜（所有瓦片都被消除）
  const remainingTiles = tiles.filter(tile => !tile.isMatched);
  if (remainingTiles.length === 0) {
    gameStatus = GameStatus.WON;
    return;
  }
  
  // 检查是否失败（暂存区已满且无匹配）
  if (dockTiles.length >= maxDockSize) {
    const hasMatch = canMakeMatch();
    if (!hasMatch) {
      gameStatus = GameStatus.LOST;
    }
  }
}

// 检查是否可以形成匹配
function canMakeMatch(): boolean {
  const typeGroups = groupBy(dockTiles, 'type');
  return Object.values(typeGroups).some(tiles => tiles.length >= matchSize);
}
```

## 6. 关卡生成策略

### 6.1 瓦片布局生成

```typescript
// 生成关卡布局
function generateLevel(level: number): Tile[] {
  const config = getLevelConfig(level);
  const tiles: Tile[] = [];
  
  // 生成多层结构
  for (let layer = 0; layer < config.layers; layer++) {
    const layerTiles = generateLayer(layer, config);
    tiles.push(...layerTiles);
  }
  
  return tiles;
}

// 生成单层瓦片
function generateLayer(layer: number, config: LevelConfig): Tile[] {
  const tiles: Tile[] = [];
  const positions = generateValidPositions(layer, config);
  
  // 确保每种类型都有足够的数量进行匹配
  const typeDistribution = calculateTypeDistribution(positions.length, config);
  
  let tileIndex = 0;
  Object.entries(typeDistribution).forEach(([type, count]) => {
    for (let i = 0; i < count; i++) {
      const position = positions[tileIndex++];
      tiles.push(createTile(type as TileType, position, layer));
    }
  });
  
  return tiles;
}
```

### 6.2 难度配置

```typescript
interface LevelConfig {
  layers: number;           // 层数
  tilesPerLayer: number;    // 每层瓦片数
  tileTypes: TileType[];   // 可用瓦片类型
  maxDockSize: number;     // 暂存区容量
  matchSize: number;       // 匹配数量
}

// 关卡难度配置
const LEVEL_CONFIGS: Record<number, LevelConfig> = {
  1: {
    layers: 3,
    tilesPerLayer: 16,
    tileTypes: [TileType.GRASS, TileType.CARROT, TileType.CABBAGE],
    maxDockSize: 7,
    matchSize: 3
  },
  2: {
    layers: 4,
    tilesPerLayer: 20,
    tileTypes: [TileType.GRASS, TileType.CARROT, TileType.CABBAGE, TileType.RADISH],
    maxDockSize: 7,
    matchSize: 3
  },
  3: {
    layers: 5,
    tilesPerLayer: 24,
    tileTypes: Object.values(TileType),
    maxDockSize: 7,
    matchSize: 3
  }
};
```

## 7. Zustand状态管理

```typescript
import { create } from 'zustand';
import { devtools, persist } from 'zustand/middleware';

interface GameStore extends GameState {
  // 游戏控制
  startGame: (level: number) => void;
  pauseGame: () => void;
  resumeGame: () => void;
  resetGame: () => void;
  
  // 瓦片操作
  clickTile: (tileId: string) => void;
  undoLastMove: () => void;
  shuffleDock: () => void;
  
  // 工具函数
  getClickableTiles: () => Tile[];
  getTileById: (id: string) => Tile | undefined;
}

export const useGameStore = create<GameStore>()(
  devtools(
    persist(
      (set, get) => ({
        // 初始状态
        gameStatus: GameStatus.IDLE,
        currentLevel: 1,
        score: 0,
        timeElapsed: 0,
        tiles: [],
        dockTiles: [],
        maxDockSize: 7,
        matchSize: 3,
        history: [],
        canUndo: false,
        
        // 游戏控制方法
        startGame: (level) => {
          const tiles = generateLevel(level);
          set({
            gameStatus: GameStatus.PLAYING,
            currentLevel: level,
            tiles,
            dockTiles: [],
            score: 0,
            timeElapsed: 0,
            history: []
          });
        },
        
        clickTile: (tileId) => {
          const state = get();
          const tile = state.getTileById(tileId);
          
          if (!tile || !tile.isClickable) return;
          
          // 执行点击逻辑
          handleTileClick(tile);
        }
      }),
      {
        name: 'yanglegeyang-game-storage',
        partialize: (state) => ({
          currentLevel: state.currentLevel,
          score: state.score
        })
      }
    )
  )
);
```

## 8. 性能优化策略

### 8.1 瓦片渲染优化
- 使用React.memo包装瓦片组件，避免不必要的重渲染
- 只渲染可见的瓦片，使用虚拟化技术处理大量瓦片
- 使用CSS transform进行位置变换，避免重排重绘

### 8.2 遮挡检测优化
- 缓存遮挡关系，只在瓦片状态改变时重新计算
- 使用空间分区算法减少检测次数
- 批量更新瓦片状态，避免频繁的状态更新

### 8.3 动画优化
- 使用GPU加速的CSS动画
- 合理设置动画时长，提升用户体验
- 避免在动画过程中进行复杂计算