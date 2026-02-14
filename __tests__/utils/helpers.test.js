/**
 * TapGo — Tests: src/utils/helpers.js
 */
import {formatNumber, ordinal, truncate, delay, safeJsonParse, randomNick} from '../../src/utils/helpers';

describe('helpers', () => {
  // ── formatNumber ─────────────────────────────────────
  describe('formatNumber', () => {
    it('formats zero', () => {
      expect(formatNumber(0)).toBe('0');
    });

    it('formats null as "0"', () => {
      expect(formatNumber(null)).toBe('0');
    });

    it('formats undefined as "0"', () => {
      expect(formatNumber(undefined)).toBe('0');
    });

    it('formats positive numbers with locale separators', () => {
      const result = formatNumber(1234567);
      // Spanish locale uses . as separator → "1.234.567"
      expect(result).toMatch(/1[\.\,]?234[\.\,]?567/);
    });

    it('formats small numbers without separator', () => {
      expect(formatNumber(42)).toBe('42');
    });
  });

  // ── ordinal ──────────────────────────────────────────
  describe('ordinal', () => {
    it('returns 1º for 1', () => {
      expect(ordinal(1)).toBe('1º');
    });

    it('returns 25º for 25', () => {
      expect(ordinal(25)).toBe('25º');
    });

    it('returns 100º for 100', () => {
      expect(ordinal(100)).toBe('100º');
    });
  });

  // ── truncate ─────────────────────────────────────────
  describe('truncate', () => {
    it('returns empty string for null/undefined', () => {
      expect(truncate(null)).toBe('');
      expect(truncate(undefined)).toBe('');
    });

    it('returns short strings unchanged', () => {
      expect(truncate('Hello', 12)).toBe('Hello');
    });

    it('truncates long strings with ellipsis', () => {
      expect(truncate('This is a very long string', 10)).toBe('This is a …');
    });

    it('respects custom max length', () => {
      const result = truncate('ABCDEFGHIJ', 5);
      expect(result).toBe('ABCDE…');
      expect(result.length).toBe(6); // 5 chars + ellipsis
    });

    it('returns exact-length strings unchanged', () => {
      expect(truncate('exactly12ch', 12)).toBe('exactly12ch');
    });
  });

  // ── delay ────────────────────────────────────────────
  describe('delay', () => {
    it('returns a promise that resolves after ms', async () => {
      const start = Date.now();
      await delay(50);
      const elapsed = Date.now() - start;
      expect(elapsed).toBeGreaterThanOrEqual(40); // some tolerance
    });
  });

  // ── safeJsonParse ────────────────────────────────────
  describe('safeJsonParse', () => {
    it('parses valid JSON', () => {
      expect(safeJsonParse('{"type":"TAP"}')).toEqual({type: 'TAP'});
    });

    it('parses arrays', () => {
      expect(safeJsonParse('[1,2,3]')).toEqual([1, 2, 3]);
    });

    it('returns null for invalid JSON', () => {
      expect(safeJsonParse('not json')).toBeNull();
    });

    it('returns null for empty string', () => {
      expect(safeJsonParse('')).toBeNull();
    });

    it('returns null for undefined', () => {
      expect(safeJsonParse(undefined)).toBeNull();
    });
  });

  // ── randomNick ───────────────────────────────────────
  describe('randomNick', () => {
    it('starts with Player_', () => {
      expect(randomNick()).toMatch(/^Player_\d{4}$/);
    });

    it('generates 4-digit suffixes', () => {
      for (let i = 0; i < 20; i++) {
        const nick = randomNick();
        const num = parseInt(nick.split('_')[1], 10);
        expect(num).toBeGreaterThanOrEqual(1000);
        expect(num).toBeLessThan(10000);
      }
    });

    it('generates different nicks (statistical)', () => {
      const nicks = new Set();
      for (let i = 0; i < 50; i++) nicks.add(randomNick());
      // Very unlikely to get <5 unique nicks from 50 attempts
      expect(nicks.size).toBeGreaterThan(5);
    });
  });
});
