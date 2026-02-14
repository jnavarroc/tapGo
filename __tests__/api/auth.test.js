/**
 * TapGo — Tests: src/api/auth.js
 */
import {login, logout} from '../../src/api/auth';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {STORAGE_KEYS} from '../../src/utils/constants';

describe('auth API', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    const store = AsyncStorage.__mockStorage;
    Object.keys(store).forEach(k => delete store[k]);
  });

  describe('login', () => {
    it('sends provider and token to /api/auth', async () => {
      const mockResponse = {
        token: 'jwt-new',
        player: {id: 1, nick: 'Hero'},
        isNew: true,
      };

      global.fetch.mockResolvedValueOnce({
        ok: true,
        status: 201,
        json: () => Promise.resolve(mockResponse),
      });

      const result = await login('google', 'google-oauth-token');

      // Verify request
      const [url, config] = global.fetch.mock.calls[0];
      expect(url).toContain('/api/auth');
      expect(config.method).toBe('POST');
      const body = JSON.parse(config.body);
      expect(body.provider).toBe('google');
      expect(body.token).toBe('google-oauth-token');

      // Verify result
      expect(result.token).toBe('jwt-new');
      expect(result.player.nick).toBe('Hero');
    });

    it('stores JWT and player data on success', async () => {
      global.fetch.mockResolvedValueOnce({
        ok: true,
        status: 200,
        json: () =>
          Promise.resolve({
            token: 'jwt-stored',
            player: {id: 2, nick: 'Player2'},
          }),
      });

      await login('facebook', 'fb-token');

      // Check that token and player data were stored
      expect(AsyncStorage.setItem).toHaveBeenCalledWith(
        STORAGE_KEYS.JWT_TOKEN,
        'jwt-stored',
      );
      expect(AsyncStorage.setItem).toHaveBeenCalledWith(
        STORAGE_KEYS.PLAYER_DATA,
        JSON.stringify({id: 2, nick: 'Player2'}),
      );
    });
  });

  describe('logout', () => {
    it('clears all stored data', async () => {
      // Pre-populate storage
      AsyncStorage.__mockStorage[STORAGE_KEYS.JWT_TOKEN] = 'jwt';
      AsyncStorage.__mockStorage[STORAGE_KEYS.PLAYER_DATA] = '{}';

      await logout();

      expect(AsyncStorage.multiRemove).toHaveBeenCalledWith(
        Object.values(STORAGE_KEYS),
      );
    });
  });
});
