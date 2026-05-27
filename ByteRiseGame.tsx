import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Dimensions, Pressable, StyleSheet, Text, View } from 'react-native';
import { GestureDetector, Gesture } from 'react-native-gesture-handler';
import Animated, { useAnimatedStyle, useSharedValue, withSpring } from 'react-native-reanimated';
import { GameColors } from '@/constants/colors';
import {
  GRID_COLS,
  GRID_ROWS,
  BASE_SPEED,
  SPEED_INCREMENT,
  MIN_SPEED,
  PERFECT_BONUS,
  BASE_SCORE,
  COMBO_MULTIPLIER,
  MAX_LIVES,
  INITIAL_BLOCK_WIDTH,
} from '@/constants/game';
import { SoundFX } from '@/utils/audio';

interface Block {
  col: number;
  width: number;
}

interface StackLayer {
  col: number;
  width: number;
}

type GameState = 'idle' | 'playing' | 'over';

interface GameStats {
  score: number;
  combo: number;
  lives: number;
  level: number;
  perfects: number;
}

const { width: SCREEN_W } = Dimensions.get('window');

function calcCellSize() {
  const availW = Math.min(SCREEN_W - 32, 400);
  return Math.floor(availW / GRID_COLS);
}

const CELL = calcCellSize();
const GRID_W = CELL * GRID_COLS;
const GRID_H = CELL * GRID_ROWS;

interface ByteRiseGameProps {
  onGameOver?: (score: number, perfects: number, level: number) => void;
}

export default function ByteRiseGame({ onGameOver }: ByteRiseGameProps = {}) {
  const [gameState, setGameState] = useState<GameState>('idle');
  const [stats, setStats] = useState<GameStats>({
    score: 0,
    combo: 0,
    lives: MAX_LIVES,
    level: 1,
    perfects: 0,
  });
  const [stack, setStack] = useState<StackLayer[]>([]);
  const [currentBlock, setCurrentBlock] = useState<Block | null>(null);
  const [direction, setDirection] = useState<1 | -1>(1);
  const [particles, setParticles] = useState<{ x: number; y: number; id: number }[]>([]);
  const [flashMsg, setFlashMsg] = useState('');
  const [flashColor, setFlashColor] = useState(GameColors.perfect);

  const moveRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const speedRef = useRef(BASE_SPEED);
  const dirRef = useRef<1 | -1>(1);
  const stackRef = useRef<StackLayer[]>([]);
  const blockRef = useRef<Block | null>(null);
  const statsRef = useRef<GameStats>(stats);
  const rowRef = useRef(GRID_ROWS - 1);
  const particleId = useRef(0);

  const triggerGameOver = useCallback(() => {
    setGameState('over');
    SoundFX.gameOver();
    const s = statsRef.current;
    onGameOver?.(s.score, s.perfects, s.level);
  }, [onGameOver]);

  // Keep refs in sync
  useEffect(() => { stackRef.current = stack; }, [stack]);
  useEffect(() => { statsRef.current = stats; }, [stats]);
  useEffect(() => { blockRef.current = currentBlock; }, [currentBlock]);

  // Button press animation
  const leftScale = useSharedValue(1);
  const rightScale = useSharedValue(1);
  const actionScale = useSharedValue(1);

  const leftAnimStyle = useAnimatedStyle(() => ({
    transform: [{ scale: leftScale.value }],
  }));
  const rightAnimStyle = useAnimatedStyle(() => ({
    transform: [{ scale: rightScale.value }],
  }));
  const actionAnimStyle = useAnimatedStyle(() => ({
    transform: [{ scale: actionScale.value }],
  }));

  function pressAnim(scale: { value: number }) {
    scale.value = withSpring(0.9, { damping: 10 }, () => {
      scale.value = withSpring(1, { damping: 12 });
    });
  }

  const spawnBlock = useCallback(() => {
    const prevStack = stackRef.current;
    const row = rowRef.current;

    if (prevStack.length >= GRID_ROWS) {
      triggerGameOver();
      return;
    }

    let w = INITIAL_BLOCK_WIDTH;
    let col = 0;

    if (prevStack.length > 0) {
      const last = prevStack[prevStack.length - 1];
      w = last.width;
      col = 0;
    }

    const newBlock: Block = { col, width: w };
    blockRef.current = newBlock;
    setCurrentBlock(newBlock);

    const dir: 1 | -1 = Math.random() > 0.5 ? 1 : -1;
    dirRef.current = dir;
    setDirection(dir);
  }, []);

  const startMove = useCallback(() => {
    if (moveRef.current) clearInterval(moveRef.current);

    const speed = speedRef.current;
    moveRef.current = setInterval(() => {
      const blk = blockRef.current;
      if (!blk) return;

      const newCol = blk.col + dirRef.current;

      if (newCol < 0) {
        dirRef.current = 1;
        setDirection(1);
        blockRef.current = { ...blk, col: 0 };
        setCurrentBlock({ ...blk, col: 0 });
      } else if (newCol + blk.width > GRID_COLS) {
        dirRef.current = -1;
        setDirection(-1);
        blockRef.current = { ...blk, col: GRID_COLS - blk.width };
        setCurrentBlock({ ...blk, col: GRID_COLS - blk.width });
      } else {
        blockRef.current = { ...blk, col: newCol };
        setCurrentBlock({ ...blk, col: newCol });
      }
    }, speed / GRID_COLS);
  }, []);

  const stopMove = useCallback(() => {
    if (moveRef.current) {
      clearInterval(moveRef.current);
      moveRef.current = null;
    }
  }, []);

  const placeBlock = useCallback(() => {
    const blk = blockRef.current;
    const prevStack = stackRef.current;
    if (!blk) return;

    stopMove();

    if (prevStack.length === 0) {
      const newStack = [...prevStack, { col: blk.col, width: blk.width }];
      stackRef.current = newStack;
      setStack(newStack);
      rowRef.current = GRID_ROWS - 2;
      spawnBlock();
      startMove();
      return;
    }

    const last = prevStack[prevStack.length - 1];

    const overlapStart = Math.max(blk.col, last.col);
    const overlapEnd = Math.min(blk.col + blk.width, last.col + last.width);
    const overlapWidth = overlapEnd - overlapStart;

    if (overlapWidth <= 0) {
      const s = statsRef.current;
      const newLives = s.lives - 1;
      const newStats = { ...s, lives: newLives, combo: 0 };
      statsRef.current = newStats;
      setStats(newStats);
      SoundFX.miss();
      setFlashMsg('MISS!');
      setFlashColor(GameColors.miss);
      setTimeout(() => setFlashMsg(''), 600);

      if (newLives <= 0) {
        triggerGameOver();
        return;
      }

      spawnBlock();
      startMove();
      return;
    }

    const isPerfect = blk.col === last.col && blk.width === last.width;
    const newCombo = isPerfect ? statsRef.current.combo + 1 : 0;
    const comboBonus = Math.floor(newCombo * COMBO_MULTIPLIER * BASE_SCORE);
    const perfectBonus = isPerfect ? PERFECT_BONUS : 0;
    const roundScore = BASE_SCORE + comboBonus + perfectBonus;

    const newStack = [
      ...prevStack,
      { col: overlapStart, width: overlapWidth },
    ];
    stackRef.current = newStack;
    setStack(newStack);

    const newLevel = Math.min(8, Math.floor(newStack.length / 5) + 1);
    const newStats: GameStats = {
      score: statsRef.current.score + roundScore,
      combo: newCombo,
      lives: statsRef.current.lives,
      level: newLevel,
      perfects: statsRef.current.perfects + (isPerfect ? 1 : 0),
    };
    statsRef.current = newStats;
    setStats(newStats);
    speedRef.current = Math.max(MIN_SPEED, BASE_SPEED - (newLevel - 1) * SPEED_INCREMENT);

    if (isPerfect) {
      SoundFX.perfect();
      setFlashMsg(`PERFECT! +${roundScore}`);
      setFlashColor(GameColors.perfect);

      const row = GRID_ROWS - 1 - newStack.length + 1;
      const px = overlapStart * CELL + (overlapWidth * CELL) / 2;
      const py = row * CELL;
      const newParticles = Array.from({ length: 6 }, (_, i) => ({
        x: px + (Math.random() - 0.5) * 30,
        y: py + (Math.random() - 0.5) * 20,
        id: particleId.current++,
      }));
      setParticles(prev => [...prev, ...newParticles]);
      setTimeout(() => setParticles(prev => prev.filter(p => !newParticles.find(np => np.id === p.id))), 500);
    } else {
      SoundFX.drop();
      if (overlapWidth < blk.width) {
        setFlashMsg(`+${roundScore}`);
        setFlashColor(GameColors.score);
      }
    }
    setTimeout(() => setFlashMsg(''), 500);

    if (newStack.length > prevStack.length && newLevel > statsRef.current.level) {
      SoundFX.levelUp();
    }

    rowRef.current = GRID_ROWS - 1 - newStack.length;

    if (newStack.length >= GRID_ROWS) {
      triggerGameOver();
      return;
    }

    spawnBlock();
    startMove();
  }, [spawnBlock, startMove, stopMove]);

  const startGame = useCallback(() => {
    stopMove();
    stackRef.current = [];
    setStack([]);
    rowRef.current = GRID_ROWS - 1;
    speedRef.current = BASE_SPEED;
    const newStats: GameStats = {
      score: 0,
      combo: 0,
      lives: MAX_LIVES,
      level: 1,
      perfects: 0,
    };
    statsRef.current = newStats;
    setStats(newStats);
    setGameState('playing');
    SoundFX.startGame();
    spawnBlock();
    setTimeout(() => startMove(), 300);
  }, [spawnBlock, startMove, stopMove]);

  useEffect(() => {
    return () => {
      stopMove();
    };
  }, [stopMove]);

  // Tap gesture for action
  const tapGesture = useMemo(
    () =>
      Gesture.Tap().onEnd(() => {
        if (gameState === 'playing') {
          placeBlock();
        }
      }),
    [gameState, placeBlock]
  );

  const renderGrid = () => {
    const cells: React.ReactNode[] = [];

    for (let row = 0; row < GRID_ROWS; row++) {
      for (let col = 0; col < GRID_COLS; col++) {
        const stackIdx = stack.length - 1 - (GRID_ROWS - 1 - row);
        const isStack = stackIdx >= 0 && stackIdx < stack.length;
        const isCurrentBlock =
          currentBlock &&
          row === GRID_ROWS - 1 - stack.length &&
          col >= currentBlock.col &&
          col < currentBlock.col + currentBlock.width;

        let bgColor = GameColors.grid;
        let borderColor = 'transparent';

        if (isStack) {
          const layer = stack[stackIdx];
          if (col >= layer.col && col < layer.col + layer.width) {
            const isTopLayer = stackIdx === stack.length - 1;
            bgColor = isTopLayer ? GameColors.block : GameColors.blockStacked;
            borderColor = GameColors.block;
          }
        }

        if (isCurrentBlock) {
          bgColor = GameColors.blockMoving;
          borderColor = GameColors.block;
        }

        cells.push(
          <View
            key={`${row}-${col}`}
            style={[
              styles.cell,
              {
                backgroundColor: bgColor,
                borderColor,
                width: CELL,
                height: CELL,
              },
            ]}
          />
        );
      }
    }

    return cells;
  };

  const gameOverOverlay = gameState === 'over' && (
    <View style={styles.overlay}>
      <Text style={styles.overlayTitle}>GAME OVER</Text>
      <Text style={styles.overlayScore}>SCORE: {stats.score}</Text>
      <Text style={styles.overlayDetail}>PERFECTS: {stats.perfects}</Text>
      <Pressable
        style={styles.restartBtn}
        onPress={() => {
          SoundFX.buttonPress();
          startGame();
        }}
      >
        <Text style={styles.restartText}>RETRY</Text>
      </Pressable>
    </View>
  );

  const idleOverlay = gameState === 'idle' && (
    <View style={styles.overlay}>
      <Text style={styles.gameTitle}>BYTE</Text>
      <Text style={styles.gameTitleSub}>RISE</Text>
      <Text style={styles.overlayDetail}>STACK THE BYTES</Text>
      <Pressable
        style={styles.startBtn}
        onPress={() => {
          SoundFX.buttonPress();
          startGame();
        }}
      >
        <Text style={styles.startText}>START</Text>
      </Pressable>
    </View>
  );

  const flashOverlay = flashMsg ? (
    <View style={styles.flashContainer} pointerEvents="none">
      <Text style={[styles.flashText, { color: flashColor }]}>{flashMsg}</Text>
    </View>
  ) : null;

  const particlesOverlay = particles.map(p => (
    <View
      key={p.id}
      style={[styles.particle, { left: p.x, top: p.y }]}
    />
  ));

  return (
    <View style={styles.container}>
      {/* HUD */}
      <View style={styles.hud}>
        <View style={styles.hudItem}>
          <Text style={styles.hudLabel}>SCR</Text>
          <Text style={styles.hudValue}>{stats.score}</Text>
        </View>
        <View style={styles.hudItem}>
          <Text style={styles.hudLabel}>LVL</Text>
          <Text style={styles.hudValue}>{stats.level}</Text>
        </View>
        <View style={styles.hudItem}>
          <Text style={styles.hudLabel}>CMB</Text>
          <Text style={styles.hudValue}>{stats.combo}x</Text>
        </View>
        <View style={styles.hudItem}>
          <Text style={styles.hudLabel}>LP</Text>
          <Text style={styles.hudValue}>
            {'♥'.repeat(stats.lives)}{'♡'.repeat(MAX_LIVES - stats.lives)}
          </Text>
        </View>
      </View>

      {/* Game Grid */}
      <GestureDetector gesture={tapGesture}>
        <View style={[styles.gridContainer, { width: GRID_W, height: GRID_H }]}>
          <View style={[styles.grid, { width: GRID_W, height: GRID_H }]}>
            {renderGrid()}
          </View>
          {flashOverlay}
          {particlesOverlay}
          {gameOverOverlay}
          {idleOverlay}
        </View>
      </GestureDetector>

      {/* Controls */}
      <View style={styles.controls}>
        <Pressable
          onPressIn={() => {
            SoundFX.move();
            pressAnim(leftScale);
            if (gameState === 'playing' && blockRef.current) {
              const blk = blockRef.current;
              if (blk.col > 0) {
                const updated = { ...blk, col: blk.col - 1 };
                blockRef.current = updated;
                setCurrentBlock(updated);
              }
            }
          }}
          style={styles.ctrlBtnOuter}
        >
          <Animated.View style={[styles.ctrlBtn, leftAnimStyle]}>
            <Text style={styles.ctrlText}>◄</Text>
          </Animated.View>
        </Pressable>

        <Pressable
          onPressIn={() => {
            SoundFX.buttonPress();
            pressAnim(actionScale);
            if (gameState === 'playing') {
              placeBlock();
            } else if (gameState === 'idle' || gameState === 'over') {
              startGame();
            }
          }}
          style={styles.ctrlBtnOuter}
        >
          <Animated.View style={[styles.actionBtn, actionAnimStyle]}>
            <Text style={styles.actionText}>DROP</Text>
          </Animated.View>
        </Pressable>

        <Pressable
          onPressIn={() => {
            SoundFX.move();
            pressAnim(rightScale);
            if (gameState === 'playing' && blockRef.current) {
              const blk = blockRef.current;
              if (blk.col + blk.width < GRID_COLS) {
                const updated = { ...blk, col: blk.col + 1 };
                blockRef.current = updated;
                setCurrentBlock(updated);
              }
            }
          }}
          style={styles.ctrlBtnOuter}
        >
          <Animated.View style={[styles.ctrlBtn, rightAnimStyle]}>
            <Text style={styles.ctrlText}>►</Text>
          </Animated.View>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    gap: 12,
  },
  hud: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    width: GRID_W,
    paddingHorizontal: 4,
    paddingVertical: 6,
    backgroundColor: '#0A0500',
    borderWidth: 1,
    borderColor: GameColors.grid,
    borderRadius: 2,
  },
  hudItem: {
    alignItems: 'center',
  },
  hudLabel: {
    fontFamily: 'PressStart2P',
    fontSize: 7,
    color: GameColors.score,
    opacity: 0.7,
  },
  hudValue: {
    fontFamily: 'PressStart2P',
    fontSize: 10,
    color: GameColors.score,
  },
  gridContainer: {
    position: 'relative',
    backgroundColor: '#0A0500',
    borderWidth: 2,
    borderColor: '#1A1100',
    borderRadius: 2,
    overflow: 'hidden',
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  cell: {
    borderWidth: 0.5,
    borderColor: 'rgba(255,140,0,0.05)',
  },
  overlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(10,5,0,0.92)',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 8,
  },
  gameTitle: {
    fontFamily: 'PressStart2P',
    fontSize: 28,
    color: GameColors.block,
    letterSpacing: 6,
  },
  gameTitleSub: {
    fontFamily: 'PressStart2P',
    fontSize: 22,
    color: GameColors.blockMoving,
    letterSpacing: 8,
    marginBottom: 16,
  },
  overlayTitle: {
    fontFamily: 'PressStart2P',
    fontSize: 20,
    color: GameColors.miss,
    letterSpacing: 4,
  },
  overlayScore: {
    fontFamily: 'PressStart2P',
    fontSize: 14,
    color: GameColors.score,
    marginTop: 8,
  },
  overlayDetail: {
    fontFamily: 'PressStart2P',
    fontSize: 9,
    color: GameColors.score,
    opacity: 0.7,
  },
  startBtn: {
    marginTop: 16,
    paddingHorizontal: 28,
    paddingVertical: 12,
    backgroundColor: GameColors.block,
    borderRadius: 2,
  },
  startText: {
    fontFamily: 'PressStart2P',
    fontSize: 12,
    color: '#0A0500',
  },
  restartBtn: {
    marginTop: 12,
    paddingHorizontal: 24,
    paddingVertical: 10,
    backgroundColor: GameColors.block,
    borderRadius: 2,
  },
  restartText: {
    fontFamily: 'PressStart2P',
    fontSize: 11,
    color: '#0A0500',
  },
  flashContainer: {
    position: 'absolute',
    top: '40%',
    left: 0,
    right: 0,
    alignItems: 'center',
  },
  flashText: {
    fontFamily: 'PressStart2P',
    fontSize: 14,
    backgroundColor: 'rgba(10,5,0,0.7)',
    paddingHorizontal: 12,
    paddingVertical: 4,
  },
  particle: {
    position: 'absolute',
    width: 4,
    height: 4,
    backgroundColor: GameColors.blockMoving,
    borderRadius: 2,
  },
  controls: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 20,
    marginTop: 4,
  },
  ctrlBtnOuter: {
    padding: 4,
  },
  ctrlBtn: {
    width: 56,
    height: 56,
    backgroundColor: '#1A1100',
    borderWidth: 2,
    borderColor: GameColors.block,
    borderRadius: 4,
    justifyContent: 'center',
    alignItems: 'center',
  },
  ctrlText: {
    fontFamily: 'PressStart2P',
    fontSize: 16,
    color: GameColors.block,
  },
  actionBtn: {
    width: 80,
    height: 56,
    backgroundColor: GameColors.block,
    borderRadius: 4,
    justifyContent: 'center',
    alignItems: 'center',
  },
  actionText: {
    fontFamily: 'PressStart2P',
    fontSize: 11,
    color: '#0A0500',
  },
});
