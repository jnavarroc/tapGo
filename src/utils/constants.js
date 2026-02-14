/**
 * TapGo — App Constants
 */

// API base URL — change per environment
export const API_BASE_URL = __DEV__
  ? 'http://localhost:8000'
  : 'https://tapgo.example.com';

// Colors — pastel palette
export const COLORS = {
  // Primary warm (player)
  peach: '#FFB5A0',
  coral: '#FF9A7B',
  coralLight: '#FFCBB5',
  pink: '#FFD5E0',
  pinkDark: '#FF8FAA',
  pinkSoft: '#FFB5C8',

  // Cool (obstacles / accents)
  blue: '#B5D8FF',
  blueDark: '#7AA8D8',
  lavender: '#E0D5F5',
  lavenderDark: '#C5B5E0',
  mint: '#D5F0E0',
  mintDark: '#A0D8B0',
  teal: '#A0D8C8',

  // Neutrals
  white: '#FFFFFF',
  offWhite: '#FFF8F0',
  grey: '#B0B0B0',
  greyLight: '#E0E0E0',
  greyDark: '#4A4A4A',
  dark: '#2A2A3E',

  // Functional
  gold: '#FFE5A0',
  goldDark: '#F0C860',
  red: '#FF8A8A',
  green: '#A0D8B0',

  // Backgrounds
  bgPrimary: '#FFF8F0',
  bgCard: '#FFFFFF',
  bgOverlay: 'rgba(42, 42, 62, 0.6)',
};

// Typography
export const FONTS = {
  title: 40,
  subtitle: 24,
  heading: 20,
  body: 16,
  caption: 13,
  small: 11,
};

// Spacing
export const SPACING = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
  xxl: 48,
};

// Border radius
export const RADIUS = {
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
  full: 999,
};

// Game constants
export const GAME = {
  INITIAL_SPEED: 3,
  MAX_SPEED: 12,
  SPEED_INCREMENT: 0.3,
  OBSTACLE_INTERVAL_MS: 1500,
  MIN_OBSTACLE_INTERVAL_MS: 400,
};

// Storage keys
export const STORAGE_KEYS = {
  JWT_TOKEN: '@tapgo_jwt',
  PLAYER_DATA: '@tapgo_player',
  SOUND_ENABLED: '@tapgo_sound',
  HIGH_SCORE_LOCAL: '@tapgo_highscore',
};
