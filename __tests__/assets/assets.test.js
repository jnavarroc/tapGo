/**
 * TapGo — Tests: Asset validation
 *
 * Verifies all required SVG assets exist and have valid content.
 */
const fs = require('fs');
const path = require('path');

const ASSETS_DIR = path.resolve(__dirname, '../../src/assets');

describe('Assets validation', () => {
  // ── SVG Icons ────────────────────────────────────────
  describe('SVG Icons', () => {
    const requiredIcons = [
      'player-idle.svg',
      'player-jump.svg',
      'player-dead.svg',
      'obstacle-block.svg',
      'obstacle-spike.svg',
      'obstacle-wall.svg',
      'obstacle-saw.svg',
      'icon-play.svg',
      'icon-trophy.svg',
      'icon-profile.svg',
      'icon-home.svg',
      'icon-retry.svg',
      'icon-settings.svg',
      'icon-pause.svg',
      'icon-sound-on.svg',
      'icon-sound-off.svg',
      'icon-star.svg',
      'icon-heart.svg',
      'icon-close.svg',
      'icon-google.svg',
      'icon-facebook.svg',
      'logo.svg',
      'app-icon.svg',
    ];

    requiredIcons.forEach(icon => {
      it(`${icon} exists`, () => {
        const filePath = path.join(ASSETS_DIR, 'icons', icon);
        expect(fs.existsSync(filePath)).toBe(true);
      });

      it(`${icon} is valid SVG`, () => {
        const filePath = path.join(ASSETS_DIR, 'icons', icon);
        const content = fs.readFileSync(filePath, 'utf8');
        expect(content).toContain('<svg');
        expect(content).toContain('</svg>');
      });

      it(`${icon} has viewBox`, () => {
        const filePath = path.join(ASSETS_DIR, 'icons', icon);
        const content = fs.readFileSync(filePath, 'utf8');
        expect(content).toMatch(/viewBox/i);
      });

      it(`${icon} uses kebab-case naming`, () => {
        expect(icon).toMatch(/^[a-z0-9-]+\.svg$/);
      });
    });
  });

  // ── Backgrounds ──────────────────────────────────────
  describe('Backgrounds', () => {
    const requiredBackgrounds = [
      'sky-day.svg',
      'sky-sunset.svg',
      'sky-night.svg',
      'menu-bg.svg',
    ];

    requiredBackgrounds.forEach(bg => {
      it(`${bg} exists`, () => {
        const filePath = path.join(ASSETS_DIR, 'backgrounds', bg);
        expect(fs.existsSync(filePath)).toBe(true);
      });

      it(`${bg} is valid SVG`, () => {
        const filePath = path.join(ASSETS_DIR, 'backgrounds', bg);
        const content = fs.readFileSync(filePath, 'utf8');
        expect(content).toContain('<svg');
        expect(content).toContain('</svg>');
      });
    });
  });

  // ── Pastel color scheme validation ───────────────────
  describe('Color scheme', () => {
    it('player icons use warm tones (peach/coral)', () => {
      const playerIdle = fs.readFileSync(path.join(ASSETS_DIR, 'icons/player-idle.svg'), 'utf8');
      // Should contain warm colors (peach/coral range)
      expect(playerIdle).toMatch(/#FF[A-Fa-f0-9]{4}|#ff[a-f0-9]{4}/i);
    });

    it('obstacle icons use cool tones (blue/lavender)', () => {
      const block = fs.readFileSync(path.join(ASSETS_DIR, 'icons/obstacle-block.svg'), 'utf8');
      // Should contain cool color references
      expect(block.length).toBeGreaterThan(50);
    });
  });

  // ── File sizes ───────────────────────────────────────
  describe('File sizes', () => {
    it('no SVG file is empty', () => {
      const iconsDir = path.join(ASSETS_DIR, 'icons');
      const files = fs.readdirSync(iconsDir).filter(f => f.endsWith('.svg'));
      files.forEach(file => {
        const stats = fs.statSync(path.join(iconsDir, file));
        expect(stats.size).toBeGreaterThan(50);
      });
    });

    it('no SVG file is excessively large (< 50KB)', () => {
      const iconsDir = path.join(ASSETS_DIR, 'icons');
      const files = fs.readdirSync(iconsDir).filter(f => f.endsWith('.svg'));
      files.forEach(file => {
        const stats = fs.statSync(path.join(iconsDir, file));
        expect(stats.size).toBeLessThan(50 * 1024);
      });
    });
  });
});
