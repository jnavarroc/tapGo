/**
 * TapGo — Generic helpers
 */

/** Format a number with thousand separators */
export function formatNumber(n) {
  if (n == null) return '0';
  return Number(n).toLocaleString('es-ES');
}

/** Ordinal label: 1º, 2º, etc. */
export function ordinal(n) {
  return `${n}º`;
}

/** Truncate string */
export function truncate(str, max = 12) {
  if (!str) return '';
  return str.length > max ? str.slice(0, max) + '…' : str;
}

/** Delay promise */
export function delay(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

/** Safe JSON parse */
export function safeJsonParse(str) {
  try {
    return JSON.parse(str);
  } catch {
    return null;
  }
}

/** Generate a random nick like "Player_8293" */
export function randomNick() {
  const n = Math.floor(1000 + Math.random() * 9000);
  return `Player_${n}`;
}
