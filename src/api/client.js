/**
 * TapGo — HTTP Client wrapper
 *
 * Centralised fetch with JWT auth, JSON handling and error normalisation.
 */
import {API_BASE_URL} from '../utils/constants';
import {getToken} from '../utils/storage';

class ApiError extends Error {
  constructor(status, body) {
    super(body?.error || `HTTP ${status}`);
    this.status = status;
    this.body = body;
  }
}

/**
 * Perform an authenticated (or public) request to the TapGo API.
 *
 * @param {string}  path     e.g. '/api/scores'
 * @param {object}  options  { method, body, auth }
 * @returns {Promise<object>}
 */
export async function request(path, {method = 'GET', body = null, auth = true} = {}) {
  const headers = {'Content-Type': 'application/json'};

  if (auth) {
    const token = await getToken();
    if (token) {
      headers.Authorization = `Bearer ${token}`;
    }
  }

  const config = {method, headers};
  if (body) {
    config.body = JSON.stringify(body);
  }

  const url = `${API_BASE_URL}${path}`;

  let res;
  try {
    res = await fetch(url, config);
  } catch (err) {
    throw new ApiError(0, {error: 'Network error: ' + err.message});
  }

  // Empty response (204, etc.)
  if (res.status === 204) {
    return null;
  }

  let data;
  try {
    data = await res.json();
  } catch {
    throw new ApiError(res.status, {error: 'Invalid JSON response'});
  }

  if (!res.ok) {
    throw new ApiError(res.status, data);
  }

  return data;
}

export {ApiError};
