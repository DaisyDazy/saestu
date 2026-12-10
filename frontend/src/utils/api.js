const API_BASE_URL = (import.meta.env.VITE_API_URL || '').replace(/\/$/, '')

export function apiUrl(path) {
  const normalized = path.startsWith('/') ? path : `/${path}`
  // Accept VITE_API_URL as host or host/api/v1.
  const base = API_BASE_URL.replace(/\/api\/v1\/?$/, '')
  const endpoint = normalized.startsWith('/api/v1/')
    ? normalized.slice('/api/v1'.length)
    : normalized
  return `${base}/api/v1${endpoint}`
}

export async function apiFetch(path, options) {
  return fetch(apiUrl(path), options)
}
