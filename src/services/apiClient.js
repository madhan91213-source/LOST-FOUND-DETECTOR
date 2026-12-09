const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || '/api';

/**
 * Lightweight API client prepared for Express + Supabase backend integration (Phases 2+).
 * Never stores or embeds secret keys in frontend code.
 */
export async function apiRequest(endpoint, options = {}) {
  const url = `${API_BASE_URL}${endpoint}`;
  const headers = {
    'Content-Type': 'application/json',
    ...(options.headers || {}),
  };

  const response = await fetch(url, {
    ...options,
    headers,
  });

  if (!response.ok) {
    const errorPayload = await response.json().catch(() => ({}));
    throw new Error(errorPayload.message || `Request failed (${response.status})`);
  }

  return response.json();
}
