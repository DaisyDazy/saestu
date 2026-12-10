const API_BASE_URL = (import.meta.env.VITE_API_URL || '').replace(/\/$/, '')

export function apiUrl(path) {
  const normalized = path.startsWith('/') ? path : `/${path}`
  // Accept both VITE_API_URL=https://host and /api/v1.
  // Callers may provide either /children or /api/v1/children.
  const base = API_BASE_URL.replace(/\/api\/v1\/$/, '').replace(/\/api\/v1$/, '')
  const endpoint = normalized.startsWith('/api/v1/')
    ? normalized.slice('/api/v1'.length)
    : normalized
  return `${base}${endpoint}`
}

export async function apiFetch(path, options) {
  return fetch(apiUrl(path), options)
}
