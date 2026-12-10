const API_BASE = import.meta.env.VITE_API_URL || '/api/v1'

class APIError extends Error {
  constructor(message, status, response) {
    super(message)
    this.status = status
    this.response = response
  }
}

async function request(endpoint, options = {}) {
  const url = `${API_BASE}${endpoint}`
  const config = {
    headers: {
      'Content-Type': 'application/json',
      ...options.headers
    },
    ...options
  }

  try {
    const res = await fetch(url, config)
    
    if (!res.ok) {
      const error = await res.json().catch(() => ({ error: 'Unknown error' }))
      throw new APIError(error.error || 'Request failed', res.status, error)
    }

    return res.json()
  } catch (err) {
    if (err instanceof APIError) throw err
    throw new APIError('Network error', 0, null)
  }
}

export const api = {
  // Children
  getChildren: (params = {}) => {
    const query = new URLSearchParams(params).toString()
    return request(`/children${query ? '?' + query : ''}`)
  },

  getChild: (id) => request(`/children/${id}`),

  createChild: (data) => request('/children', {
    method: 'POST',
    body: JSON.stringify(data)
  }),

  updateChild: (id, data) => request(`/children/${id}`, {
    method: 'PUT',
    body: JSON.stringify(data)
  }),

  getChildMeasurements: (id, params = {}) => {
    const query = new URLSearchParams(params).toString()
    return request(`/children/${id}/measurements${query ? '?' + query : ''}`)
  },

  // Measurements
  getMeasurements: (params = {}) => {
    const query = new URLSearchParams(params).toString()
    return request(`/measurements${query ? '?' + query : ''}`)
  },

  createMeasurement: (data, apiKey) => request('/measurements', {
    method: 'POST',
    headers: {
      'X-API-Key': apiKey
    },
    body: JSON.stringify(data)
  }),

  // Posyandu Info
  getPosyanduInfo: () => request('/posyandu/info'),

  updatePosyanduInfo: (data) => request('/posyandu/info', {
    method: 'PUT',
    body: JSON.stringify(data)
  }),

  // Monthly Reports
  getMonthlyReports: (params = {}) => {
    const query = new URLSearchParams(params).toString()
    return request(`/reports/monthly${query ? '?' + query : ''}`)
  },

  getMonthlyReport: (period) => request(`/reports/monthly/${period}`)
}
