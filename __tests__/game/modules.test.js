/**
 * TapGo — Tests: src/game/ modules
 */
import {MSG, createTapMessage, parseGameMessage} from '../../src/game/engine';
import {PLAYER_CONFIG} from '../../src/game/player';
import {OBSTACLE_TYPES, OBSTACLE_CONFIG} from '../../src/game/obstacles';
import {SCORING, getDifficultyLevel, getDifficultyLabel} from '../../src/game/scoring';
import {SKY_THEMES, randomSkyTheme} from '../../src/game/sky';
import {prism3D, pyramid3D, lowPolySphere} from '../../src/game/geometry';
import gameHtml from '../../src/game/gameHtml';

describe('game modules', () => {
  // ── Engine ───────────────────────────────────────────
  describe('engine', () => {
    it('defines all message types', () => {
      expect(MSG.TAP).toBe('TAP');
      expect(MSG.SCORE).toBe('SCORE');
      expect(MSG.GAME_OVER).toBe('GAME_OVER');
    });

    it('createTapMessage returns valid JSON', () => {
      const msg = createTapMessage();
      const parsed = JSON.parse(msg);
      expect(parsed.type).toBe('TAP');
    });

    it('parseGameMessage parses valid message', () => {
      const result = parseGameMessage('{"type":"SCORE","value":42}');
      expect(result.type).toBe('SCORE');
      expect(result.value).toBe(42);
    });

    it('parseGameMessage returns null for invalid input', () => {
      expect(parseGameMessage('invalid')).toBeNull();
      expect(parseGameMessage('')).toBeNull();
      expect(parseGameMessage(null)).toBeNull();
    });

    it('parseGameMessage handles object input', () => {
      const result = parseGameMessage({type: 'GAME_OVER', score: 100});
      expect(result.type).toBe('GAME_OVER');
      expect(result.score).toBe(100);
    });

    it('parseGameMessage returns null for objects without type', () => {
      expect(parseGameMessage({data: 'no type'})).toBeNull();
    });
  });

  // ── Player ───────────────────────────────────────────
  describe('player', () => {
    it('has required config properties', () => {
      expect(PLAYER_CONFIG.width).toBeGreaterThan(0);
      expect(PLAYER_CONFIG.height).toBeGreaterThan(0);
      expect(PLAYER_CONFIG.jumpForce).toBeLessThan(0); // negative = upward
      expect(PLAYER_CONFIG.gravity).toBeGreaterThan(0);
    });

    it('has valid color values', () => {
      expect(PLAYER_CONFIG.color).toMatch(/^#[0-9A-Fa-f]{6}$/);
      expect(PLAYER_CONFIG.colorDark).toMatch(/^#[0-9A-Fa-f]{6}$/);
    });
  });

  // ── Obstacles ────────────────────────────────────────
  describe('obstacles', () => {
    it('defines all obstacle types', () => {
      expect(OBSTACLE_TYPES.BLOCK).toBe('block');
      expect(OBSTACLE_TYPES.SPIKE).toBe('spike');
      expect(OBSTACLE_TYPES.SAW).toBe('saw');
    });

    it('each type has a config with dimensions and color', () => {
      Object.values(OBSTACLE_TYPES).forEach(type => {
        const config = OBSTACLE_CONFIG[type];
        expect(config).toBeDefined();
        expect(config.width).toBeGreaterThan(0);
        expect(config.height).toBeGreaterThan(0);
        expect(config.color).toMatch(/^#[0-9A-Fa-f]{6}$/);
      });
    });
  });

  // ── Scoring ──────────────────────────────────────────
  describe('scoring', () => {
    it('has valid speed parameters', () => {
      expect(SCORING.initialSpeed).toBeLessThan(SCORING.maxSpeed);
      expect(SCORING.speedIncrement).toBeGreaterThan(0);
      expect(SCORING.pointsPerDistance).toBeGreaterThan(0);
    });

    describe('getDifficultyLevel', () => {
      it('returns level 1 for low distance', () => {
        expect(getDifficultyLevel(0)).toBe(1);
        expect(getDifficultyLevel(300)).toBe(1);
      });

      it('returns level 2 for medium distance', () => {
        expect(getDifficultyLevel(1000)).toBe(2);
      });

      it('returns level 3 for high distance', () => {
        expect(getDifficultyLevel(3000)).toBe(3);
      });

      it('returns level 4 for very high distance', () => {
        expect(getDifficultyLevel(8000)).toBe(4);
      });

      it('returns level 5 for extreme distance', () => {
        expect(getDifficultyLevel(15000)).toBe(5);
      });

      it('increases monotonically', () => {
        const distances = [0, 500, 2000, 5000, 10000, 20000];
        let prev = 0;
        distances.forEach(d => {
          const level = getDifficultyLevel(d);
          expect(level).toBeGreaterThanOrEqual(prev);
          prev = level;
        });
      });
    });

    describe('getDifficultyLabel', () => {
      it('returns Spanish labels for all levels', () => {
        expect(getDifficultyLabel(1)).toBe('Fácil');
        expect(getDifficultyLabel(2)).toBe('Normal');
        expect(getDifficultyLabel(3)).toBe('Difícil');
        expect(getDifficultyLabel(4)).toBe('Extremo');
        expect(getDifficultyLabel(5)).toBe('Imposible');
      });

      it('defaults to Fácil for unknown levels', () => {
        expect(getDifficultyLabel(0)).toBe('Fácil');
        expect(getDifficultyLabel(99)).toBe('Fácil');
      });
    });
  });

  // ── Sky ──────────────────────────────────────────────
  describe('sky', () => {
    it('defines day, sunset and night themes', () => {
      expect(SKY_THEMES.day).toBeDefined();
      expect(SKY_THEMES.sunset).toBeDefined();
      expect(SKY_THEMES.night).toBeDefined();
    });

    it('each theme has required color properties', () => {
      Object.values(SKY_THEMES).forEach(theme => {
        expect(theme.sky1).toBeDefined();
        expect(theme.sky2).toBeDefined();
        expect(theme.sun).toBeDefined();
        expect(theme.clouds).toBeDefined();
      });
    });

    it('randomSkyTheme returns a valid theme key', () => {
      for (let i = 0; i < 20; i++) {
        const key = randomSkyTheme();
        expect(SKY_THEMES[key]).toBeDefined();
      }
    });
  });

  // ── Geometry ─────────────────────────────────────────
  describe('geometry', () => {
    describe('prism3D', () => {
      it('returns front, top, and side faces', () => {
        const result = prism3D(10, 20, 40, 50);
        expect(result.front).toHaveLength(4);
        expect(result.top).toHaveLength(4);
        expect(result.side).toHaveLength(4);
      });

      it('front face matches input dimensions', () => {
        const {front} = prism3D(0, 0, 100, 80);
        expect(front[0]).toEqual({x: 0, y: 0});
        expect(front[1]).toEqual({x: 100, y: 0});
        expect(front[2]).toEqual({x: 100, y: 80});
        expect(front[3]).toEqual({x: 0, y: 80});
      });

      it('respects custom depth', () => {
        const {top} = prism3D(0, 0, 50, 50, 15);
        // Top face should be offset by depth=15
        expect(top[1]).toEqual({x: 15, y: -15});
      });
    });

    describe('pyramid3D', () => {
      it('returns front and side faces', () => {
        const result = pyramid3D(0, 0, 40, 60);
        expect(result.front).toHaveLength(3); // triangle
        expect(result.side).toHaveLength(3);
      });

      it('apex is at center-top', () => {
        const {front} = pyramid3D(10, 20, 40, 60);
        expect(front[0]).toEqual({x: 30, y: 20}); // x + baseW/2
      });
    });

    describe('lowPolySphere', () => {
      it('generates correct number of points', () => {
        const points = lowPolySphere(50, 50, 20, 8);
        expect(points).toHaveLength(8);
      });

      it('all points are within radius of center', () => {
        const cx = 100, cy = 100, r = 30;
        const points = lowPolySphere(cx, cy, r);
        points.forEach(p => {
          const dist = Math.sqrt((p.x - cx) ** 2 + (p.y - cy) ** 2);
          expect(dist).toBeCloseTo(r, 5);
        });
      });

      it('default sides is 8', () => {
        const points = lowPolySphere(0, 0, 10);
        expect(points).toHaveLength(8);
      });
    });
  });

  // ── Game HTML ────────────────────────────────────────
  describe('gameHtml', () => {
    it('is a non-empty string', () => {
      expect(typeof gameHtml).toBe('string');
      expect(gameHtml.length).toBeGreaterThan(100);
    });

    it('contains valid HTML structure', () => {
      expect(gameHtml).toContain('<!DOCTYPE html>');
      expect(gameHtml).toContain('<html>');
      expect(gameHtml).toContain('</html>');
      expect(gameHtml).toContain('<canvas');
      expect(gameHtml).toContain('</script>');
    });

    it('contains game state management', () => {
      expect(gameHtml).toContain("gameState = 'waiting'");
      expect(gameHtml).toContain("gameState = 'playing'");
      expect(gameHtml).toContain("gameState = 'dead'");
    });

    it('contains RN communication protocol', () => {
      expect(gameHtml).toContain('ReactNativeWebView');
      expect(gameHtml).toContain('postMessage');
      // TAP messages are received (compared), not sent
      expect(gameHtml).toContain("=== 'TAP'");
      expect(gameHtml).toContain("type: 'SCORE'");
      expect(gameHtml).toContain("type: 'GAME_OVER'");
    });

    it('contains all obstacle types', () => {
      expect(gameHtml).toContain("'block'");
      expect(gameHtml).toContain("'spike'");
      expect(gameHtml).toContain("'saw'");
    });

    it('contains pastel color definitions', () => {
      expect(gameHtml).toContain('#FFB5A0'); // player peach
      expect(gameHtml).toContain('#B5D8FF'); // obstacle blue
      expect(gameHtml).toContain('#E0D5F5'); // obstacle lavender
    });

    it('contains game loop', () => {
      expect(gameHtml).toContain('requestAnimationFrame');
      expect(gameHtml).toContain('gameLoop');
    });

    it('contains collision detection', () => {
      expect(gameHtml).toContain('collides');
    });

    it('contains player physics', () => {
      expect(gameHtml).toContain('gravity');
      expect(gameHtml).toContain('jumpForce');
      expect(gameHtml).toContain('grounded');
    });

    it('contains sound functions', () => {
      expect(gameHtml).toContain('zzfx');
      expect(gameHtml).toContain('playTap');
      expect(gameHtml).toContain('playGameOver');
    });

    it('contains visual elements', () => {
      expect(gameHtml).toContain('drawPlayer');
      expect(gameHtml).toContain('drawObstacle');
      expect(gameHtml).toContain('drawCloud');
      expect(gameHtml).toContain('drawHills');
    });

    it('handles touch and message events', () => {
      expect(gameHtml).toContain('touchstart');
      expect(gameHtml).toContain('mousedown');
      expect(gameHtml).toContain("addEventListener('message'");
    });

    it('contains difficulty progression', () => {
      expect(gameHtml).toContain('speed');
      expect(gameHtml).toContain('nextObstacleIn');
    });
  });
});
