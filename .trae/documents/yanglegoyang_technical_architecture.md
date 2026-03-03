## 1. 架构设计

```mermaid
graph TD
    A[用户浏览器] --> B[React前端应用]
    B --> C[Zustand状态管理]
    B --> D[Framer Motion动画]
    C --> E[游戏逻辑引擎]
    E --> F[卡片堆叠算法]
    E --> G[消除检测算法]
    E --> H[道具系统]
    
    subgraph "前端层"
        B
        C
        D
    end
    
    subgraph "游戏引擎"
        E
        F
        G
        H
    end
```

## 2. 技术描述
- **前端框架**：React@18 + TypeScript
- **样式方案**：Tailwind CSS@3 + 自定义CSS变量
- **状态管理**：Zustand@4
- **动画库**：Framer Motion@10
- **构建工具**：Vite
- **初始化工具**：vite-init
- **后端服务**：无（纯前端游戏，数据存储在localStorage）

## 3. 路由定义
| 路由 | 用途 |
|------|------|
| / | 主页面，游戏入口和导航 |
| /game | 游戏页面，核心游戏逻辑 |
| /result | 结算页面，显示游戏结果 |
| /ranking | 排行榜页面，显示各类排行榜 |
| /shop | 道具商城，购买游戏道具 |

## 4. 核心算法设计

### 4.1 卡片堆叠生成算法
```typescript
interface Card {
  id: string;
  type: string; // 卡片图案类型
  layer: number; // 所在层级
  position: { x: number; y: number }; // 网格位置
  isCovered: boolean; // 是否被遮挡
}

interface GameBoard {
  cards: Card[];
  width: number; // 网格宽度
  height: number; // 网格高度
}

// 生成随机堆叠的卡片
function generateCardStack(level: number): GameBoard {
  const cardTypes = getCardTypesByLevel(level); // 根据关卡获取卡片类型
  const layerCount = getLayerCountByLevel(level); // 获取层数
  
  const cards: Card[] = [];
  
  // 生成多层卡片，每层随机分布
  for (let layer = 0; layer < layerCount; layer++) {
    const layerCards = generateLayerCards(layer, cardTypes);
    cards.push(...layerCards);
  }
  
  // 更新卡片遮挡状态
  updateCardCoverage(cards);
  
  return { cards, width: 10, height: 10 };
}

// 检查卡片是否被遮挡
function updateCardCoverage(cards: Card[]): void {
  cards.forEach(card => {
    card.isCovered = cards.some(other => 
      other.layer > card.layer && 
      isOverlapping(card.position, other.position)
    );
  });
}
```

### 4.2 消除检测算法
```typescript
interface Slot {
  cards: Card[]; // 槽位中的卡片，最多7个
  maxSize: number;
}

// 检查并执行消除
function checkAndRemove(slot: Slot): { removed: Card[]; remaining: Card[] } {
  const typeGroups = groupBy(slot.cards, 'type');
  const removed: Card[] = [];
  const remaining: Card[] = [];
  
  Object.entries(typeGroups).forEach(([type, cards]) => {
    if (cards.length >= 3) {
      // 每3个相同卡片消除一组
      const groups = chunk(cards, 3);
      groups.forEach(group => {
        if (group.length === 3) {
          removed.push(...group);
        } else {
          remaining.push(...group);
        }
      });
    } else {
      remaining.push(...cards);
    }
  });
  
  return { removed, remaining };
}

// 检查游戏是否失败
function isGameOver(slot: Slot): boolean {
  return slot.cards.length >= slot.maxSize;
}

// 检查游戏是否胜利
function isGameWon(board: GameBoard): boolean {
  return board.cards.length === 0;
}
```

### 4.3 道具系统算法
```typescript
interface PowerUp {
  type: 'undo' | 'remove' | 'shuffle';
  count: number;
}

interface GameState {
  board: GameBoard;
  slot: Slot;
  powerUps: PowerUp[];
  history: GameHistory[];
}

// 撤回道具
function useUndo(state: GameState): GameState {
  if (state.history.length === 0) return state;
  
  const lastAction = state.history.pop()!;
  return {
    ...state,
    board: lastAction.previousBoard,
    slot: lastAction.previousSlot,
    history: state.history
  };
}

// 移出道具
function useRemove(state: GameState): GameState {
  if (state.slot.cards.length < 3) return state;
  
  // 移除槽位中的3张卡片
  const cardsToRemove = state.slot.cards.slice(0, 3);
  const remainingCards = state.slot.cards.slice(3);
  
  return {
    ...state,
    slot: {
      ...state.slot,
      cards: remainingCards
    }
  };
}

// 洗牌道具
function useShuffle(state: GameState): GameState {
  // 重新打乱所有卡片的排列
  const shuffledCards = shuffleArray(state.board.cards);
  
  return {
    ...state,
    board: {
      ...state.board,
      cards: shuffledCards
    }
  };
}
```

## 5. 状态管理设计

### 5.1 Zustand Store结构
```typescript
interface GameStore {
  // 游戏状态
  gameState: 'menu' | 'playing' | 'paused' | 'gameOver' | 'victory';
  currentLevel: number;
  score: number;
  
  // 游戏数据
  board: GameBoard;
  slot: Slot;
  powerUps: PowerUp[];
  
  // 历史记录
  moveHistory: MoveHistory[];
  
  // 操作方法
  startGame: (level: number) => void;
  selectCard: (cardId: string) => void;
  usePowerUp: (type: PowerUp['type']) => void;
  resetGame: () => void;
}

// 创建游戏store
const useGameStore = create<GameStore>((set, get) => ({
  gameState: 'menu',
  currentLevel: 1,
  score: 0,
  board: { cards: [], width: 10, height: 10 },
  slot: { cards: [], maxSize: 7 },
  powerUps: [
    { type: 'undo', count: 3 },
    { type: 'remove', count: 2 },
    { type: 'shuffle', count: 1 }
  ],
  moveHistory: [],
  
  startGame: (level) => {
    const board = generateCardStack(level);
    set({
      gameState: 'playing',
      currentLevel: level,
      board,
      slot: { cards: [], maxSize: 7 },
      moveHistory: []
    });
  },
  
  selectCard: (cardId) => {
    const { board, slot } = get();
    const card = board.cards.find(c => c.id === cardId);
    
    if (!card || card.isCovered) return;
    
    // 移动卡片到槽位
    const newBoard = {
      ...board,
      cards: board.cards.filter(c => c.id !== cardId)
    };
    
    const newSlot = {
      ...slot,
      cards: [...slot.cards, card]
    };
    
    // 检查消除
    const { removed, remaining } = checkAndRemove(newSlot);
    
    set({
      board: newBoard,
      slot: { ...newSlot, cards: remaining },
      moveHistory: [...get().moveHistory, { card, timestamp: Date.now() }]
    });
    
    // 检查游戏状态
    if (isGameWon(newBoard)) {
      set({ gameState: 'victory' });
    } else if (isGameOver({ ...newSlot, cards: remaining })) {
      set({ gameState: 'gameOver' });
    }
  }
}));
```

## 6. 动画设计

### 6.1 Framer Motion动画配置
```typescript
// 卡片动画配置
const cardAnimations = {
  initial: { scale: 0, opacity: 0, y: -50 },
  animate: { 
    scale: 1, 
    opacity: 1, 
    y: 0,
    transition: {
      type: "spring",
      stiffness: 260,
      damping: 20
    }
  },
  exit: { 
    scale: 0, 
    opacity: 0,
    transition: { duration: 0.2 }
  },
  whileHover: { 
    scale: 1.05,
    transition: { duration: 0.2 }
  },
  whileTap: { 
    scale: 0.95,
    y: -10
  }
};

// 槽位飞入动画
const slotFlyAnimation = {
  initial: { x: 0, y: 0, scale: 1 },
  animate: (custom: { startX: number; startY: number; endX: number; endY: number }) => ({
    x: [custom.startX, custom.endX],
    y: [custom.startY, custom.endY],
    scale: [1, 0.8, 1],
    transition: {
      duration: 0.5,
      ease: "easeInOut"
    }
  })
};

// 消除动画
const removeAnimation = {
  initial: { scale: 1, opacity: 1 },
  animate: { 
    scale: [1, 1.2, 0],
    opacity: [1, 1, 0],
    rotate: [0, 360],
    transition: {
      duration: 0.6,
      ease: "easeOut"
    }
  }
};
```

## 7. 数据持久化

### 7.1 LocalStorage数据结构
```typescript
interface GameData {
  // 用户进度
  progress: {
    highestLevel: number;
    totalScore: number;
    playCount: number;
  };
  
  // 道具库存
  inventory: PowerUp[];
  
  // 排行榜数据
  rankings: {
    friends: RankingItem[];
    global: RankingItem[];
    province: RankingItem[];
  };
  
  // 游戏设置
  settings: {
    soundEnabled: boolean;
    vibrationEnabled: boolean;
    language: string;
  };
}

// 保存游戏数据
function saveGameData(data: GameData): void {
  localStorage.setItem('yanglegoyang_game_data', JSON.stringify(data));
}

// 加载游戏数据
function loadGameData(): GameData | null {
  const data = localStorage.getItem('yanglegoyang_game_data');
  return data ? JSON.parse(data) : null;
}
```

## 8. 性能优化

### 8.1 渲染优化策略
- **虚拟化渲染**：只渲染可见区域的卡片
- **防抖处理**：快速点击时合并处理
- **记忆化计算**：缓存遮挡计算结果
- **批量更新**：合并多个状态更新

### 8.2 内存管理
- **及时清理**：游戏结束后清理大数组
- **对象池**：重用卡片对象减少GC
- **图片优化**：使用雪碧图减少HTTP请求