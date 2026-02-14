/**
 * TapGo — Tests: src/api/scores.js
 */
import {submitScore, getMyScores, getLeaderboard, getProfile, updateNick} from '../../src/api/scores';

describe('scores API', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('submitScore', () => {
    it('sends POST with score and distance', async () => {
      global.fetch.mockResolvedValueOnce({
        ok: true,
        status: 201,
        json: () => Promise.resolve({score: {id: 1, score: 500}, personal_best: true}),
      });

      const result = await submitScore(500, 1200);

      const [url, config] = global.fetch.mock.calls[0];
      expect(url).toContain('/api/scores');
      expect(config.method).toBe('POST');
      expect(JSON.parse(config.body)).toEqual({score: 500, distance: 1200});
      expect(result.personal_best).toBe(true);
    });

    it('defaults distance to 0', async () => {
      global.fetch.mockResolvedValueOnce({
        ok: true,
        status: 201,
        json: () => Promise.resolve({score: {id: 2, score: 100}}),
      });

      await submitScore(100);

      const body = JSON.parse(global.fetch.mock.calls[0][1].body);
      expect(body.distance).toBe(0);
    });
  });

  describe('getMyScores', () => {
    it('sends GET with pagination params', async () => {
      global.fetch.mockResolvedValueOnce({
        ok: true,
        status: 200,
        json: () => Promise.resolve({scores: [], pagination: {page: 2, limit: 10}}),
      });

      await getMyScores(2, 10);

      const [url] = global.fetch.mock.calls[0];
      expect(url).toContain('page=2');
      expect(url).toContain('limit=10');
    });
  });

  describe('getLeaderboard', () => {
    it('fetches leaderboard with top parameter', async () => {
      const mockLB = {
        leaderboard: [{rank: 1, nick: 'Pro', best_score: 9999}],
        player_rank: {rank: 42, nick: 'Me', best_score: 500},
      };

      global.fetch.mockResolvedValueOnce({
        ok: true,
        status: 200,
        json: () => Promise.resolve(mockLB),
      });

      const result = await getLeaderboard(25);

      const [url] = global.fetch.mock.calls[0];
      expect(url).toContain('top=25');
      expect(result.leaderboard).toHaveLength(1);
      expect(result.player_rank.rank).toBe(42);
    });

    it('defaults to top=50', async () => {
      global.fetch.mockResolvedValueOnce({
        ok: true,
        status: 200,
        json: () => Promise.resolve({leaderboard: []}),
      });

      await getLeaderboard();

      const [url] = global.fetch.mock.calls[0];
      expect(url).toContain('top=50');
    });
  });

  describe('getProfile', () => {
    it('fetches player profile', async () => {
      global.fetch.mockResolvedValueOnce({
        ok: true,
        status: 200,
        json: () =>
          Promise.resolve({
            player: {id: 1, nick: 'Hero'},
            stats: {games_played: 10, best_score: 500},
          }),
      });

      const result = await getProfile();
      expect(result.player.nick).toBe('Hero');
      expect(result.stats.games_played).toBe(10);
    });
  });

  describe('updateNick', () => {
    it('sends PUT with new nick', async () => {
      global.fetch.mockResolvedValueOnce({
        ok: true,
        status: 200,
        json: () =>
          Promise.resolve({
            player: {id: 1, nick: 'NewNick'},
            token: 'new-jwt',
          }),
      });

      const result = await updateNick('NewNick');

      const [url, config] = global.fetch.mock.calls[0];
      expect(url).toContain('/api/profile');
      expect(config.method).toBe('PUT');
      expect(JSON.parse(config.body)).toEqual({nick: 'NewNick'});
      expect(result.token).toBe('new-jwt');
    });
  });
});
