/**
 * TapGo — Tests: Project structure validation
 *
 * Verifies the entire project has the expected structure,
 * all imports resolve, and the architecture matches spec.
 */
const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '../..');
const SRC = path.join(ROOT, 'src');

describe('Project structure', () => {
  // ── Directory structure ──────────────────────────────
  describe('directories', () => {
    const requiredDirs = [
      'src',
      'src/app',
      'src/app/screens',
      'src/api',
      'src/components',
      'src/game',
      'src/utils',
      'src/assets',
      'src/assets/icons',
      'src/assets/backgrounds',
      'backend',
      'backend/api',
      'backend/db',
      'backend/helpers',
      'backend/config',
    ];

    requiredDirs.forEach(dir => {
      it(`${dir}/ exists`, () => {
        expect(fs.existsSync(path.join(ROOT, dir))).toBe(true);
      });
    });
  });

  // ── Required source files ────────────────────────────
  describe('source files', () => {
    const requiredFiles = [
      // Entry & config
      'index.js',
      'package.json',
      'babel.config.js',
      'metro.config.js',
      'app.json',
      '.gitignore',

      // App
      'src/App.js',
      'src/app/navigation.js',
      'src/app/screens/LoginScreen.js',
      'src/app/screens/MenuScreen.js',
      'src/app/screens/GameScreen.js',
      'src/app/screens/LeaderboardScreen.js',
      'src/app/screens/ProfileScreen.js',

      // API
      'src/api/client.js',
      'src/api/auth.js',
      'src/api/scores.js',

      // Components
      'src/components/PastelButton.js',
      'src/components/ScoreDisplay.js',
      'src/components/Card.js',
      'src/components/Loading.js',
      'src/components/LeaderboardRow.js',

      // Game
      'src/game/gameHtml.js',
      'src/game/engine.js',
      'src/game/player.js',
      'src/game/obstacles.js',
      'src/game/scoring.js',
      'src/game/sky.js',
      'src/game/geometry.js',
      'src/game/sound.js',

      // Utils
      'src/utils/constants.js',
      'src/utils/storage.js',
      'src/utils/helpers.js',

      // Backend
      'backend/index.php',
      'backend/api/auth.php',
      'backend/api/scores.php',
      'backend/api/leaderboard.php',
      'backend/api/profile.php',
      'backend/helpers/JWT.php',
      'backend/helpers/Database.php',
      'backend/helpers/OAuthValidator.php',
      'backend/helpers/Response.php',
      'backend/db/schema.sql',
      'backend/.htaccess',

      // Docker
      'Dockerfile',
      'docker-compose.yml',
    ];

    requiredFiles.forEach(file => {
      it(`${file} exists`, () => {
        expect(fs.existsSync(path.join(ROOT, file))).toBe(true);
      });
    });
  });

  // ── package.json validation ──────────────────────────
  describe('package.json', () => {
    let pkg;

    beforeAll(() => {
      pkg = JSON.parse(fs.readFileSync(path.join(ROOT, 'package.json'), 'utf8'));
    });

    it('has correct name', () => {
      expect(pkg.name).toBe('tapgo');
    });

    it('has all required dependencies', () => {
      const deps = Object.keys(pkg.dependencies);
      expect(deps).toContain('react');
      expect(deps).toContain('react-native');
      expect(deps).toContain('@react-navigation/native');
      expect(deps).toContain('@react-navigation/native-stack');
      expect(deps).toContain('react-native-webview');
      expect(deps).toContain('@react-native-async-storage/async-storage');
      expect(deps).toContain('react-native-svg');
      expect(deps).toContain('react-native-safe-area-context');
      expect(deps).toContain('react-native-screens');
      expect(deps).toContain('@react-native-google-signin/google-signin');
      expect(deps).toContain('react-native-fbsdk-next');
    });

    it('has test scripts', () => {
      expect(pkg.scripts.test).toBeDefined();
    });

    it('has jest configuration', () => {
      expect(pkg.jest).toBeDefined();
      expect(pkg.jest.preset).toBe('react-native');
    });
  });

  // ── app.json validation ──────────────────────────────
  describe('app.json', () => {
    let appJson;

    beforeAll(() => {
      appJson = JSON.parse(fs.readFileSync(path.join(ROOT, 'app.json'), 'utf8'));
    });

    it('has correct display name', () => {
      expect(appJson.displayName).toBe('TapGo');
    });

    it('has correct name', () => {
      expect(appJson.name).toBe('TapGo');
    });
  });

  // ── No Expo dependencies ─────────────────────────────
  describe('no Expo (CLI only)', () => {
    let pkg;

    beforeAll(() => {
      pkg = JSON.parse(fs.readFileSync(path.join(ROOT, 'package.json'), 'utf8'));
    });

    it('does not depend on expo', () => {
      const allDeps = {
        ...pkg.dependencies,
        ...pkg.devDependencies,
      };
      expect(allDeps.expo).toBeUndefined();
      expect(allDeps['expo-cli']).toBeUndefined();
    });
  });

  // ── Import chain validation ──────────────────────────
  describe('import chain', () => {
    it('App.js imports navigation', () => {
      const content = fs.readFileSync(path.join(SRC, 'App.js'), 'utf8');
      expect(content).toContain('./app/navigation');
    });

    it('navigation.js imports all screens', () => {
      const content = fs.readFileSync(path.join(SRC, 'app/navigation.js'), 'utf8');
      expect(content).toContain('LoginScreen');
      expect(content).toContain('MenuScreen');
      expect(content).toContain('GameScreen');
      expect(content).toContain('LeaderboardScreen');
      expect(content).toContain('ProfileScreen');
    });

    it('GameScreen imports gameHtml', () => {
      const content = fs.readFileSync(path.join(SRC, 'app/screens/GameScreen.js'), 'utf8');
      expect(content).toContain('gameHtml');
    });

    it('GameScreen uses WebView', () => {
      const content = fs.readFileSync(path.join(SRC, 'app/screens/GameScreen.js'), 'utf8');
      expect(content).toContain('WebView');
      expect(content).toContain('postMessage');
      expect(content).toContain('onMessage');
    });

    it('index.js registers App from src/App', () => {
      const content = fs.readFileSync(path.join(ROOT, 'index.js'), 'utf8');
      expect(content).toContain('AppRegistry');
      expect(content).toContain('./src/App');
    });
  });

  // ── WebView communication protocol ──────────────────
  describe('WebView protocol', () => {
    it('gameHtml sends SCORE messages', () => {
      const content = fs.readFileSync(path.join(SRC, 'game/gameHtml.js'), 'utf8');
      expect(content).toContain("type: 'SCORE'");
    });

    it('gameHtml sends GAME_OVER messages', () => {
      const content = fs.readFileSync(path.join(SRC, 'game/gameHtml.js'), 'utf8');
      expect(content).toContain("type: 'GAME_OVER'");
    });

    it('gameHtml handles TAP messages', () => {
      const content = fs.readFileSync(path.join(SRC, 'game/gameHtml.js'), 'utf8');
      expect(content).toContain("type: 'TAP'");
    });

    it('GameScreen sends TAP to WebView on touch', () => {
      const content = fs.readFileSync(path.join(SRC, 'app/screens/GameScreen.js'), 'utf8');
      expect(content).toContain('TAP');
      expect(content).toContain('postMessage');
    });

    it('GameScreen handles GAME_OVER from WebView', () => {
      const content = fs.readFileSync(path.join(SRC, 'app/screens/GameScreen.js'), 'utf8');
      expect(content).toContain('GAME_OVER');
      expect(content).toContain('submitScore');
    });
  });

  // ── Backend API routes ───────────────────────────────
  describe('Backend API routing', () => {
    it('router handles /api/auth', () => {
      const content = fs.readFileSync(path.join(ROOT, 'backend/index.php'), 'utf8');
      expect(content).toContain('auth');
    });

    it('router handles /api/scores', () => {
      const content = fs.readFileSync(path.join(ROOT, 'backend/index.php'), 'utf8');
      expect(content).toContain('scores');
    });

    it('router handles /api/leaderboard', () => {
      const content = fs.readFileSync(path.join(ROOT, 'backend/index.php'), 'utf8');
      expect(content).toContain('leaderboard');
    });

    it('router handles /api/profile', () => {
      const content = fs.readFileSync(path.join(ROOT, 'backend/index.php'), 'utf8');
      expect(content).toContain('profile');
    });
  });

  // ── Docker setup ─────────────────────────────────────
  describe('Docker configuration', () => {
    it('Dockerfile uses PHP 8.2-apache', () => {
      const content = fs.readFileSync(path.join(ROOT, 'Dockerfile'), 'utf8');
      expect(content).toContain('php:8.2');
    });

    it('docker-compose defines api, db, phpmyadmin services', () => {
      const content = fs.readFileSync(path.join(ROOT, 'docker-compose.yml'), 'utf8');
      expect(content).toContain('api:');
      expect(content).toContain('db:');
      expect(content).toContain('phpmyadmin:');
    });
  });
});
