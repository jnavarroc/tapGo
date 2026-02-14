/**
 * TapGo — Tests: src/api/client.js
 */
import {request, ApiError} from '../../src/api/client';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {STORAGE_KEYS} from '../../src/utils/constants';

describe('API client', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    const store = AsyncStorage.__mockStorage;
    Object.keys(store).forEach(k => delete store[k]);
  });

  // ── Successful requests ──────────────────────────────
  describe('successful requests', () => {
    it('makes GET request to correct URL', async () => {
      global.fetch.mockResolvedValueOnce({
        ok: true,
        status: 200,
        json: () => Promise.resolve({data: 'test'}),
      });

      const result = await request('/api/test', {auth: false});
      expect(result).toEqual({data: 'test'});
      expect(global.fetch).toHaveBeenCalledTimes(1);

      const [url, config] = global.fetch.mock.calls[0];
      expect(url).toContain('/api/test');
      expect(config.method).toBe('GET');
    });

    it('makes POST request with JSON body', async () => {
      global.fetch.mockResolvedValueOnce({
        ok: true,
        status: 200,
        json: () => Promise.resolve({created: true}),
      });

      await request('/api/scores', {
        method: 'POST',
        body: {score: 100},
        auth: false,
      });

      const [, config] = global.fetch.mock.calls[0];
      expect(config.method).toBe('POST');
      expect(config.body).toBe(JSON.stringify({score: 100}));
      expect(config.headers['Content-Type']).toBe('application/json');
    });

    it('handles 204 No Content', async () => {
      global.fetch.mockResolvedValueOnce({
        ok: true,
        status: 204,
      });

      const result = await request('/api/delete', {method: 'DELETE', auth: false});
      expect(result).toBeNull();
    });
  });

  // ── Authentication ───────────────────────────────────
  describe('authentication', () => {
    it('includes JWT token in Authorization header when auth=true', async () => {
      AsyncStorage.__mockStorage[STORAGE_KEYS.JWT_TOKEN] = 'my-jwt-token';

      global.fetch.mockResolvedValueOnce({
        ok: true,
        status: 200,
        json: () => Promise.resolve({}),
      });

      await request('/api/profile');

      const [, config] = global.fetch.mock.calls[0];
      expect(config.headers.Authorization).toBe('Bearer my-jwt-token');
    });

    it('does not include Authorization when auth=false', async () => {
      AsyncStorage.__mockStorage[STORAGE_KEYS.JWT_TOKEN] = 'my-jwt-token';

      global.fetch.mockResolvedValueOnce({
        ok: true,
        status: 200,
        json: () => Promise.resolve({}),
      });

      await request('/api/public', {auth: false});

      const [, config] = global.fetch.mock.calls[0];
      expect(config.headers.Authorization).toBeUndefined();
    });

    it('works without token when auth=true but no token stored', async () => {
      global.fetch.mockResolvedValueOnce({
        ok: true,
        status: 200,
        json: () => Promise.resolve({}),
      });

      await request('/api/test');

      const [, config] = global.fetch.mock.calls[0];
      expect(config.headers.Authorization).toBeUndefined();
    });
  });

  // ── Error handling ───────────────────────────────────
  describe('error handling', () => {
    it('throws ApiError for HTTP error responses', async () => {
      global.fetch.mockResolvedValueOnce({
        ok: false,
        status: 401,
        json: () => Promise.resolve({error: 'Unauthorized'}),
      });

      await expect(request('/api/secure', {auth: false})).rejects.toThrow(ApiError);
    });

    it('ApiError has status and body', async () => {
      global.fetch.mockResolvedValueOnce({
        ok: false,
        status: 404,
        json: () => Promise.resolve({error: 'Not found'}),
      });

      try {
        await request('/api/missing', {auth: false});
        fail('Should have thrown');
      } catch (err) {
        expect(err).toBeInstanceOf(ApiError);
        expect(err.status).toBe(404);
        expect(err.body).toEqual({error: 'Not found'});
        expect(err.message).toBe('Not found');
      }
    });

    it('throws ApiError on network failure', async () => {
      global.fetch.mockRejectedValueOnce(new Error('Network request failed'));

      await expect(request('/api/test', {auth: false})).rejects.toThrow('Network error');
    });

    it('throws ApiError on invalid JSON response', async () => {
      global.fetch.mockResolvedValueOnce({
        ok: true,
        status: 200,
        json: () => Promise.reject(new Error('Invalid JSON')),
      });

      await expect(request('/api/test', {auth: false})).rejects.toThrow(
        'Invalid JSON response',
      );
    });
  });
});
