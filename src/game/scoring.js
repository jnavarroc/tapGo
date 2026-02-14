/**
 * TapGo — Scoring module
 *
 * Difficulty progression constants. The actual scoring logic
 * runs inside the WebView (gameHtml.js).
 */
import {GAME} from '../utils/constants';

export const SCORING = {
  initialSpeed: GAME.INITIAL_SPEED,
  maxSpeed: GAME.MAX_SPEED,
  speedIncrement: GAME.SPEED_INCREMENT,
  pointsPerDistance: 20, // 1 point per N pixels
  speedUpEveryFrames: 300,
};

/**
 * Calculate difficulty level based on distance.
 * Used for UI display or analytics.
 */
export function getDifficultyLevel(distance) {
  if (distance < 500) return 1;
  if (distance < 2000) return 2;
  if (distance < 5000) return 3;
  if (distance < 10000) return 4;
  return 5;
}

/**
 * Get difficulty label for UI.
 */
export function getDifficultyLabel(level) {
  const labels = ['', 'Fácil', 'Normal', 'Difícil', 'Extremo', 'Imposible'];
  return labels[level] || labels[1];
}
