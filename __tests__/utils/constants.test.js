/**
 * TapGo — Tests: src/utils/constants.js
 */
import {COLORS, FONTS, SPACING, RADIUS, GAME, STORAGE_KEYS, API_BASE_URL} from '../../src/utils/constants';

describe('constants', () => {
  // ── COLORS ────────────────────────────────────────────
  describe('COLORS', () => {
    it('defines all primary warm colors', () => {
      expect(COLORS.peach).toBeDefined();
      expect(COLORS.coral).toBeDefined();
      expect(COLORS.pink).toBeDefined();
    });

    it('defines all cool colors', () => {
      expect(COLORS.blue).toBeDefined();
      expect(COLORS.lavender).toBeDefined();
      expect(COLORS.mint).toBeDefined();
      expect(COLORS.teal).toBeDefined();
    });

    it('defines background colors', () => {
      expect(COLORS.bgPrimary).toBeDefined();
      expect(COLORS.bgCard).toBeDefined();
      expect(COLORS.bgOverlay).toBeDefined();
    });

    it('all hex colors are valid format', () => {
      const hexColorRegex = /^#[0-9A-Fa-f]{6}$/;
      const rgbaColorRegex = /^rgba\(/;
      Object.entries(COLORS).forEach(([key, value]) => {
        expect(
          hexColorRegex.test(value) || rgbaColorRegex.test(value),
        ).toBe(true);
      });
    });
  });

  // ── FONTS ─────────────────────────────────────────────
  describe('FONTS', () => {
    it('defines all size levels', () => {
      expect(FONTS.title).toBeGreaterThan(FONTS.subtitle);
      expect(FONTS.subtitle).toBeGreaterThan(FONTS.heading);
      expect(FONTS.heading).toBeGreaterThan(FONTS.body);
      expect(FONTS.body).toBeGreaterThan(FONTS.caption);
      expect(FONTS.caption).toBeGreaterThan(FONTS.small);
    });

    it('all values are positive numbers', () => {
      Object.values(FONTS).forEach(v => {
        expect(typeof v).toBe('number');
        expect(v).toBeGreaterThan(0);
      });
    });
  });

  // ── SPACING ──────────────────────────────────────────
  describe('SPACING', () => {
    it('has ascending values xs < sm < md < lg < xl < xxl', () => {
      expect(SPACING.xs).toBeLessThan(SPACING.sm);
      expect(SPACING.sm).toBeLessThan(SPACING.md);
      expect(SPACING.md).toBeLessThan(SPACING.lg);
      expect(SPACING.lg).toBeLessThan(SPACING.xl);
      expect(SPACING.xl).toBeLessThan(SPACING.xxl);
    });
  });

  // ── RADIUS ───────────────────────────────────────────
  describe('RADIUS', () => {
    it('has ascending values', () => {
      expect(RADIUS.sm).toBeLessThan(RADIUS.md);
      expect(RADIUS.md).toBeLessThan(RADIUS.lg);
      expect(RADIUS.lg).toBeLessThan(RADIUS.xl);
      expect(RADIUS.xl).toBeLessThan(RADIUS.full);
    });

    it('full is a very large number for circular shapes', () => {
      expect(RADIUS.full).toBeGreaterThanOrEqual(999);
    });
  });

  // ── GAME ─────────────────────────────────────────────
  describe('GAME', () => {
    it('INITIAL_SPEED < MAX_SPEED', () => {
      expect(GAME.INITIAL_SPEED).toBeLessThan(GAME.MAX_SPEED);
    });

    it('SPEED_INCREMENT is positive', () => {
      expect(GAME.SPEED_INCREMENT).toBeGreaterThan(0);
    });

    it('obstacle intervals are positive with min < default', () => {
      expect(GAME.MIN_OBSTACLE_INTERVAL_MS).toBeGreaterThan(0);
      expect(GAME.MIN_OBSTACLE_INTERVAL_MS).toBeLessThan(GAME.OBSTACLE_INTERVAL_MS);
    });
  });

  // ── STORAGE_KEYS ─────────────────────────────────────
  describe('STORAGE_KEYS', () => {
    it('all keys start with @tapgo_', () => {
      Object.values(STORAGE_KEYS).forEach(key => {
        expect(key).toMatch(/^@tapgo_/);
      });
    });

    it('all keys are unique', () => {
      const values = Object.values(STORAGE_KEYS);
      const unique = new Set(values);
      expect(unique.size).toBe(values.length);
    });

    it('has required keys', () => {
      expect(STORAGE_KEYS.JWT_TOKEN).toBeDefined();
      expect(STORAGE_KEYS.PLAYER_DATA).toBeDefined();
      expect(STORAGE_KEYS.SOUND_ENABLED).toBeDefined();
      expect(STORAGE_KEYS.HIGH_SCORE_LOCAL).toBeDefined();
    });
  });

  // ── API_BASE_URL ─────────────────────────────────────
  describe('API_BASE_URL', () => {
    it('is a string', () => {
      expect(typeof API_BASE_URL).toBe('string');
    });

    it('starts with http', () => {
      expect(API_BASE_URL).toMatch(/^https?:\/\//);
    });
  });
});
