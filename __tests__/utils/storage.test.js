/**
 * TapGo — Tests: src/utils/storage.js
 */
import AsyncStorage from '@react-native-async-storage/async-storage';
import {STORAGE_KEYS} from '../../src/utils/constants';
import {
  getToken,
  setToken,
  removeToken,
  getPlayerData,
  setPlayerData,
  removePlayerData,
  getSoundEnabled,
  setSoundEnabled,
  getLocalHighScore,
  setLocalHighScore,
  clearAll,
} from '../../src/utils/storage';

describe('storage', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    // Reset mock storage
    const store = AsyncStorage.__mockStorage;
    Object.keys(store).forEach(k => delete store[k]);
  });

  // ── Token ────────────────────────────────────────────
  describe('token', () => {
    it('getToken returns null when no token stored', async () => {
      expect(await getToken()).toBeNull();
    });

    it('setToken + getToken roundtrip', async () => {
      await setToken('jwt-123');
      expect(AsyncStorage.setItem).toHaveBeenCalledWith(
        STORAGE_KEYS.JWT_TOKEN,
        'jwt-123',
      );
      expect(await getToken()).toBe('jwt-123');
    });

    it('removeToken clears the token', async () => {
      await setToken('jwt-123');
      await removeToken();
      expect(AsyncStorage.removeItem).toHaveBeenCalledWith(STORAGE_KEYS.JWT_TOKEN);
    });
  });

  // ── Player Data ──────────────────────────────────────
  describe('playerData', () => {
    const mockPlayer = {id: 1, nick: 'TestPlayer', oauth_provider: 'google'};

    it('getPlayerData returns null when empty', async () => {
      expect(await getPlayerData()).toBeNull();
    });

    it('setPlayerData + getPlayerData roundtrip', async () => {
      await setPlayerData(mockPlayer);
      expect(AsyncStorage.setItem).toHaveBeenCalledWith(
        STORAGE_KEYS.PLAYER_DATA,
        JSON.stringify(mockPlayer),
      );
      const result = await getPlayerData();
      expect(result).toEqual(mockPlayer);
    });

    it('removePlayerData clears data', async () => {
      await setPlayerData(mockPlayer);
      await removePlayerData();
      expect(AsyncStorage.removeItem).toHaveBeenCalledWith(STORAGE_KEYS.PLAYER_DATA);
    });
  });

  // ── Sound Setting ────────────────────────────────────
  describe('soundEnabled', () => {
    it('defaults to true when not set', async () => {
      expect(await getSoundEnabled()).toBe(true);
    });

    it('respects false setting', async () => {
      await setSoundEnabled(false);
      expect(await getSoundEnabled()).toBe(false);
    });

    it('respects true setting', async () => {
      await setSoundEnabled(true);
      expect(await getSoundEnabled()).toBe(true);
    });
  });

  // ── Local High Score ─────────────────────────────────
  describe('localHighScore', () => {
    it('defaults to 0', async () => {
      expect(await getLocalHighScore()).toBe(0);
    });

    it('stores and retrieves high score', async () => {
      await setLocalHighScore(9999);
      expect(await getLocalHighScore()).toBe(9999);
    });
  });

  // ── clearAll ─────────────────────────────────────────
  describe('clearAll', () => {
    it('removes all storage keys', async () => {
      await setToken('t');
      await setPlayerData({id: 1});
      await clearAll();
      expect(AsyncStorage.multiRemove).toHaveBeenCalledWith(
        Object.values(STORAGE_KEYS),
      );
    });
  });
});
