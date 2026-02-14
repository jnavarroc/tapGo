/**
 * TapGo — Async Storage helpers
 */
import AsyncStorage from '@react-native-async-storage/async-storage';
import {STORAGE_KEYS} from './constants';

// ── Token ──────────────────────────────────────────────
export async function getToken() {
  try {
    return await AsyncStorage.getItem(STORAGE_KEYS.JWT_TOKEN);
  } catch {
    return null;
  }
}

export async function setToken(token) {
  await AsyncStorage.setItem(STORAGE_KEYS.JWT_TOKEN, token);
}

export async function removeToken() {
  await AsyncStorage.removeItem(STORAGE_KEYS.JWT_TOKEN);
}

// ── Player data ────────────────────────────────────────
export async function getPlayerData() {
  try {
    const json = await AsyncStorage.getItem(STORAGE_KEYS.PLAYER_DATA);
    return json ? JSON.parse(json) : null;
  } catch {
    return null;
  }
}

export async function setPlayerData(data) {
  await AsyncStorage.setItem(STORAGE_KEYS.PLAYER_DATA, JSON.stringify(data));
}

export async function removePlayerData() {
  await AsyncStorage.removeItem(STORAGE_KEYS.PLAYER_DATA);
}

// ── Sound setting ──────────────────────────────────────
export async function getSoundEnabled() {
  try {
    const val = await AsyncStorage.getItem(STORAGE_KEYS.SOUND_ENABLED);
    return val !== 'false'; // default true
  } catch {
    return true;
  }
}

export async function setSoundEnabled(enabled) {
  await AsyncStorage.setItem(STORAGE_KEYS.SOUND_ENABLED, String(enabled));
}

// ── Local high score ───────────────────────────────────
export async function getLocalHighScore() {
  try {
    const val = await AsyncStorage.getItem(STORAGE_KEYS.HIGH_SCORE_LOCAL);
    return val ? parseInt(val, 10) : 0;
  } catch {
    return 0;
  }
}

export async function setLocalHighScore(score) {
  await AsyncStorage.setItem(STORAGE_KEYS.HIGH_SCORE_LOCAL, String(score));
}

// ── Clear all ──────────────────────────────────────────
export async function clearAll() {
  await AsyncStorage.multiRemove(Object.values(STORAGE_KEYS));
}
