export const GRID_COLS = 7;
export const GRID_ROWS = 15;
export const BASE_SPEED = 2500;
export const SPEED_INCREMENT = 120;
export const MIN_SPEED = 600;
export const PERFECT_BONUS = 25;
export const BASE_SCORE = 10;
export const COMBO_MULTIPLIER = 0.5;
export const MAX_LIVES = 3;
export const INITIAL_BLOCK_WIDTH = 7;

export const SPEED_LEVELS = [
  { level: 1, speed: 2500, label: 'SLOW' },
  { level: 2, speed: 2200, label: 'EASY' },
  { level: 3, speed: 1900, label: 'MED' },
  { level: 4, speed: 1600, label: 'FAST' },
  { level: 5, speed: 1300, label: 'HARD' },
  { level: 6, speed: 1050, label: 'PRO' },
  { level: 7, speed: 800, label: 'INSANE' },
  { level: 8, speed: 650, label: 'MAX' },
];

export const STORAGE_KEYS = {
  HIGH_SCORES: 'byterise_high_scores',
  SETTINGS: 'byterise_settings',
};
