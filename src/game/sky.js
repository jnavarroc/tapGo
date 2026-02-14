/**
 * TapGo — Sky module (reference)
 *
 * Sky/background configuration for the game. Actual rendering
 * is in the WebView (gameHtml.js) — these constants serve as
 * the shared source of truth.
 */

export const SKY_THEMES = {
  day: {
    sky1: '#87CEEB',
    sky2: '#E0F0FF',
    sun: '#FFE5A0',
    clouds: 'rgba(255,255,255,0.7)',
  },
  sunset: {
    sky1: '#FF9A7B',
    sky2: '#FFE5A0',
    sun: '#FF6B4A',
    clouds: 'rgba(255,200,180,0.6)',
  },
  night: {
    sky1: '#2A2A5E',
    sky2: '#4A4A8E',
    sun: '#E0E0FF',
    clouds: 'rgba(200,200,255,0.3)',
  },
};

/** Pick a random sky theme */
export function randomSkyTheme() {
  const keys = Object.keys(SKY_THEMES);
  return keys[Math.floor(Math.random() * keys.length)];
}
