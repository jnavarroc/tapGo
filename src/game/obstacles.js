/**
 * TapGo — Obstacles module (reference)
 *
 * Obstacle type definitions. The actual spawning and rendering
 * happens inside the WebView game engine (gameHtml.js).
 */

export const OBSTACLE_TYPES = {
  BLOCK: 'block',
  SPIKE: 'spike',
  SAW: 'saw',
};

export const OBSTACLE_CONFIG = {
  block: {width: 40, height: 50, color: '#B5D8FF'},
  spike: {width: 36, height: 40, color: '#E0D5F5'},
  saw: {width: 40, height: 40, color: '#90A4AE'},
};
