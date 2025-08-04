// API base URL - will be relative for production deployment
const API_BASE_URL = process.env.NODE_ENV === 'production' ? '/api' : 'http://localhost:5000/api'

// Generic API request function
const apiRequest = async (endpoint, options = {}) => {
  const url = `${API_BASE_URL}${endpoint}`
  const config = {
    headers: {
      'Content-Type': 'application/json',
      ...options.headers,
    },
    ...options,
  }

  try {
    const response = await fetch(url, config)
    const data = await response.json()
    
    if (!response.ok) {
      throw new Error(data.message || 'API request failed')
    }
    
    return data
  } catch (error) {
    console.error('API Error:', error)
    throw error
  }
}

// Feed Preparation API
export const feedPreparationAPI = {
  // Get all feed preparations
  getAll: (date = null) => {
    const params = date ? `?date=${date}` : ''
    return apiRequest(`/feed-preparations${params}`)
  },

  // Get specific feed preparation
  getById: (id) => apiRequest(`/feed-preparations/${id}`),

  // Create new feed preparation
  create: (data) => apiRequest('/feed-preparations', {
    method: 'POST',
    body: JSON.stringify(data),
  }),

  // Update feed preparation
  update: (id, data) => apiRequest(`/feed-preparations/${id}`, {
    method: 'PUT',
    body: JSON.stringify(data),
  }),

  // Delete feed preparation
  delete: (id) => apiRequest(`/feed-preparations/${id}`, {
    method: 'DELETE',
  }),
}

// Customer API
export const customerAPI = {
  // Get all customers with optional filtering
  getAll: (params = {}) => {
    const searchParams = new URLSearchParams()
    Object.keys(params).forEach(key => {
      if (params[key]) searchParams.append(key, params[key])
    })
    const queryString = searchParams.toString()
    return apiRequest(`/customers${queryString ? `?${queryString}` : ''}`)
  },

  // Get specific customer
  getById: (id) => apiRequest(`/customers/${id}`),

  // Create new customer
  create: (data) => apiRequest('/customers', {
    method: 'POST',
    body: JSON.stringify(data),
  }),

  // Update customer
  update: (id, data) => apiRequest(`/customers/${id}`, {
    method: 'PUT',
    body: JSON.stringify(data),
  }),

  // Delete customer
  delete: (id) => apiRequest(`/customers/${id}`, {
    method: 'DELETE',
  }),

  // Search customers
  search: (query) => apiRequest(`/customers/search?q=${encodeURIComponent(query)}`),

  // Get all districts
  getDistricts: () => apiRequest('/customers/districts'),
}

// Delivery Planning API
export const deliveryAPI = {
  // Get all delivery plans
  getAll: () => apiRequest('/delivery-plans'),

  // Get specific delivery plan
  getById: (id) => apiRequest(`/delivery-plans/${id}`),

  // Create new delivery plan
  create: (data) => apiRequest('/delivery-plans', {
    method: 'POST',
    body: JSON.stringify(data),
  }),

  // Update delivery plan
  update: (id, data) => apiRequest(`/delivery-plans/${id}`, {
    method: 'PUT',
    body: JSON.stringify(data),
  }),

  // Delete delivery plan
  delete: (id) => apiRequest(`/delivery-plans/${id}`, {
    method: 'DELETE',
  }),

  // Get customers for delivery plan
  getPlanCustomers: (id, search = '') => {
    const params = search ? `?search=${encodeURIComponent(search)}` : ''
    return apiRequest(`/delivery-plans/${id}/customers${params}`)
  },

  // Filter customers by districts
  filterCustomers: (data) => apiRequest('/delivery/filter-customers', {
    method: 'POST',
    body: JSON.stringify(data),
  }),
}

// Dashboard API (for statistics)
export const dashboardAPI = {
  // Get dashboard statistics
  getStats: async () => {
    try {
      // Get data from multiple endpoints
      const [feedPreps, customers, districts] = await Promise.all([
        feedPreparationAPI.getAll(new Date().toISOString().split('T')[0]),
        customerAPI.getAll(),
        customerAPI.getDistricts(),
      ])

      return {
        todayPreparations: feedPreps.data?.length || 0,
        totalCustomers: customers.data?.length || 0,
        activeDistricts: districts.data?.length || 0,
        thisMonth: 0, // This would need a separate endpoint for monthly stats
      }
    } catch (error) {
      console.error('Error fetching dashboard stats:', error)
      return {
        todayPreparations: 0,
        totalCustomers: 0,
        activeDistricts: 0,
        thisMonth: 0,
      }
    }
  },
}

