/**
 * TapGo — Auth API
 *
 * Handles OAuth login flow:
 * 1. Native SDK gets OAuth token (Google / Facebook)
 * 2. Send token to backend → backend validates → returns JWT + player
 * 3. Store JWT + player data locally
 */
import {request} from './client';
import {setToken, removeToken, setPlayerData, removePlayerData, clearAll} from '../utils/storage';

/**
 * Login with an OAuth provider.
 *
 * @param {'google'|'facebook'} provider
 * @param {string} oauthToken  Token from native SDK
 * @returns {Promise<{player: object, token: string, isNew: boolean}>}
 */
export async function login(provider, oauthToken) {
  const data = await request('/api/auth', {
    method: 'POST',
    body: {provider, token: oauthToken},
    auth: false,
  });

  // Persist session
  await setToken(data.token);
  await setPlayerData(data.player);

  return data;
}

/**
 * Logout — clear local session. No server call needed for JWT.
 */
export async function logout() {
  await clearAll();
}

/**
 * Refresh player data from server profile endpoint.
 * Useful after nick changes or to sync stats.
 */
export async function refreshProfile() {
  const data = await request('/api/profile');
  await setPlayerData(data.player);
  return data;
}
