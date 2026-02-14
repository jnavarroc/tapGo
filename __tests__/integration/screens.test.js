/**
 * TapGo — Integration tests: Screen rendering
 *
 * Verifies each screen renders without crashing
 * and critical UI elements are present.
 */
import React from 'react';
import {render, fireEvent, waitFor} from '@testing-library/react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {STORAGE_KEYS} from '../../src/utils/constants';

// ── LoginScreen ────────────────────────────────────────
describe('LoginScreen', () => {
  let LoginScreen;

  beforeAll(() => {
    LoginScreen = require('../../src/app/screens/LoginScreen').default;
  });

  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('renders without crashing', () => {
    const navigation = {reset: jest.fn()};
    const {getByText} = render(<LoginScreen navigation={navigation} />);
    expect(getByText('TapGo')).toBeTruthy();
  });

  it('shows login subtitle', () => {
    const navigation = {reset: jest.fn()};
    const {getByText} = render(<LoginScreen navigation={navigation} />);
    expect(getByText('¡Toca, esquiva, avanza!')).toBeTruthy();
  });

  it('shows Google and Facebook buttons', () => {
    const navigation = {reset: jest.fn()};
    const {getByText} = render(<LoginScreen navigation={navigation} />);
    expect(getByText('Continuar con Google')).toBeTruthy();
    expect(getByText('Continuar con Facebook')).toBeTruthy();
  });

  it('shows skip button in dev mode', () => {
    const navigation = {reset: jest.fn()};
    const {getByText} = render(<LoginScreen navigation={navigation} />);
    // __DEV__ is true in test environment
    expect(getByText('Saltar (dev)')).toBeTruthy();
  });

  it('navigates to Menu when skip is pressed', () => {
    const navigation = {reset: jest.fn()};
    const {getByText} = render(<LoginScreen navigation={navigation} />);
    fireEvent.press(getByText('Saltar (dev)'));
    expect(navigation.reset).toHaveBeenCalledWith({
      index: 0,
      routes: [{name: 'Menu'}],
    });
  });

  it('shows privacy notice footer', () => {
    const navigation = {reset: jest.fn()};
    const {getByText} = render(<LoginScreen navigation={navigation} />);
    expect(
      getByText('Solo usamos tu nombre público para el ranking.'),
    ).toBeTruthy();
  });
});

// ── MenuScreen ─────────────────────────────────────────
describe('MenuScreen', () => {
  let MenuScreen;

  beforeAll(() => {
    MenuScreen = require('../../src/app/screens/MenuScreen').default;
  });

  beforeEach(() => {
    jest.clearAllMocks();
    const store = AsyncStorage.__mockStorage;
    Object.keys(store).forEach(k => delete store[k]);
  });

  it('renders without crashing', () => {
    const navigation = {navigate: jest.fn(), addListener: jest.fn(() => jest.fn())};
    const {getByText} = render(<MenuScreen navigation={navigation} />);
    expect(getByText('TapGo')).toBeTruthy();
  });

  it('shows play, ranking and profile buttons', () => {
    const navigation = {navigate: jest.fn(), addListener: jest.fn(() => jest.fn())};
    const {getByText} = render(<MenuScreen navigation={navigation} />);
    expect(getByText('¡Jugar!')).toBeTruthy();
    expect(getByText('Ranking')).toBeTruthy();
    expect(getByText('Perfil')).toBeTruthy();
  });

  it('navigates to Game when play is pressed', () => {
    const navigation = {navigate: jest.fn(), addListener: jest.fn(() => jest.fn())};
    const {getByText} = render(<MenuScreen navigation={navigation} />);
    fireEvent.press(getByText('¡Jugar!'));
    expect(navigation.navigate).toHaveBeenCalledWith('Game');
  });

  it('navigates to Leaderboard when ranking is pressed', () => {
    const navigation = {navigate: jest.fn(), addListener: jest.fn(() => jest.fn())};
    const {getByText} = render(<MenuScreen navigation={navigation} />);
    fireEvent.press(getByText('Ranking'));
    expect(navigation.navigate).toHaveBeenCalledWith('Leaderboard');
  });

  it('navigates to Profile when profile is pressed', () => {
    const navigation = {navigate: jest.fn(), addListener: jest.fn(() => jest.fn())};
    const {getByText} = render(<MenuScreen navigation={navigation} />);
    fireEvent.press(getByText('Perfil'));
    expect(navigation.navigate).toHaveBeenCalledWith('Profile');
  });

  it('shows version number', () => {
    const navigation = {navigate: jest.fn(), addListener: jest.fn(() => jest.fn())};
    const {getByText} = render(<MenuScreen navigation={navigation} />);
    expect(getByText('v1.0.0')).toBeTruthy();
  });
});

// ── LeaderboardScreen ──────────────────────────────────
describe('LeaderboardScreen', () => {
  let LeaderboardScreen;

  beforeAll(() => {
    LeaderboardScreen = require('../../src/app/screens/LeaderboardScreen').default;
  });

  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('renders loading state initially', () => {
    global.fetch.mockReturnValue(new Promise(() => {})); // never resolves
    const navigation = {goBack: jest.fn()};
    const {getByText} = render(<LeaderboardScreen navigation={navigation} />);
    expect(getByText('Cargando ranking…')).toBeTruthy();
  });

  it('renders leaderboard data', async () => {
    global.fetch.mockResolvedValueOnce({
      ok: true,
      status: 200,
      json: () =>
        Promise.resolve({
          leaderboard: [
            {rank: 1, nick: 'Champion', best_score: 9999, player_id: 99},
          ],
          player_rank: null,
        }),
    });

    const navigation = {goBack: jest.fn()};
    const {findByText} = render(<LeaderboardScreen navigation={navigation} />);

    expect(await findByText('Champion')).toBeTruthy();
  });

  it('shows back button', async () => {
    global.fetch.mockResolvedValueOnce({
      ok: true,
      status: 200,
      json: () => Promise.resolve({leaderboard: []}),
    });

    const navigation = {goBack: jest.fn()};
    const {findByText} = render(<LeaderboardScreen navigation={navigation} />);

    const backBtn = await findByText('← Atrás');
    expect(backBtn).toBeTruthy();
    fireEvent.press(backBtn);
    expect(navigation.goBack).toHaveBeenCalled();
  });

  it('shows empty message when no scores', async () => {
    global.fetch.mockResolvedValueOnce({
      ok: true,
      status: 200,
      json: () => Promise.resolve({leaderboard: []}),
    });

    const navigation = {goBack: jest.fn()};
    const {findByText} = render(<LeaderboardScreen navigation={navigation} />);

    expect(
      await findByText('No hay puntuaciones aún. ¡Sé el primero!'),
    ).toBeTruthy();
  });
});
