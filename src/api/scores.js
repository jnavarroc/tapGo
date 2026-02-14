/**
 * TapGo — Scores & Leaderboard API
 */
import {request} from './client';

/**
 * Submit a score after game over.
 *
 * @param {number} score     Points
 * @param {number} distance  Distance travelled
 * @returns {Promise<{score: object, personal_best: boolean}>}
 */
export async function submitScore(score, distance = 0) {
  return request('/api/scores', {
    method: 'POST',
    body: {score, distance},
  });
}

/**
 * Get player's own score history (paginated).
 *
 * @param {number} page
 * @param {number} limit
 * @returns {Promise<{scores: Array, pagination: object}>}
 */
export async function getMyScores(page = 1, limit = 20) {
  return request(`/api/scores?page=${page}&limit=${limit}`);
}

/**
 * Get the global leaderboard.
 *
 * @param {number} top  Number of positions (default 50)
 * @returns {Promise<{leaderboard: Array, player_rank?: object}>}
 */
export async function getLeaderboard(top = 50) {
  return request(`/api/leaderboard?top=${top}`);
}

/**
 * Get player profile & stats.
 *
 * @returns {Promise<{player: object, stats: object, recent_scores: Array, global_rank: object}>}
 */
export async function getProfile() {
  return request('/api/profile');
}

/**
 * Update player nick.
 *
 * @param {string} nick
 * @returns {Promise<{player: object, token: string}>}
 */
export async function updateNick(nick) {
  return request('/api/profile', {
    method: 'PUT',
    body: {nick},
  });
}
