/**
 * TapGo — Game Engine module
 *
 * Helpers for the game engine integration.
 * The actual engine runs inside the WebView (gameHtml.js).
 * This module provides utilities for the RN ↔ WebView bridge.
 */

/** Message types for the RN ↔ WebView protocol */
export const MSG = {
  // RN → Game
  TAP: 'TAP',

  // Game → RN
  SCORE: 'SCORE',
  GAME_OVER: 'GAME_OVER',
};

/** Create a TAP message to send to the WebView */
export function createTapMessage() {
  return JSON.stringify({type: MSG.TAP});
}

/** Parse a message received from the WebView */
export function parseGameMessage(data) {
  try {
    const msg = typeof data === 'string' ? JSON.parse(data) : data;
    if (msg && msg.type) return msg;
  } catch {}
  return null;
}
