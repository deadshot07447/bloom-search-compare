import axios from 'axios'

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:8080'

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 120000, // 2 minutes timeout for massive benchmarks/generation
})

export const searchApi = {
  // Normal direct database search
  normalSearch: async (email) => {
    const response = await api.post('/search/normal', { email })
    return response.data
  },

  // Bloom Filter lookup
  bloomSearch: async (email) => {
    const response = await api.post('/search/bloom', { email })
    return response.data
  },
}

export const benchmarkApi = {
  // Run comparison benchmark
  runBenchmark: async (iterations, existingRatio) => {
    const response = await api.post('/benchmark', { iterations, existingRatio })
    return response.data
  },
}

export const datasetApi = {
  // Generate random emails dataset
  generate: async (count) => {
    const response = await api.post(`/api/dataset/generate?count=${count}`)
    return response.data
  },

  // Clear dataset
  clear: async () => {
    const response = await api.post('/api/dataset/clear')
    return response.data
  },

  // Get dataset stats
  getStats: async () => {
    const response = await api.get('/api/dataset/stats')
    return response.data
  },

  // Get sample existing emails
  getSample: async (limit = 10) => {
    const response = await api.get(`/api/dataset/sample?limit=${limit}`)
    return response.data
  },
}

export const bloomApi = {
  // Get Bloom filter statistics
  getStats: async () => {
    const response = await api.get('/api/bloom/stats')
    return response.data
  },

  // Reset Bloom filter in-memory
  reset: async () => {
    const response = await api.post('/api/bloom/reset')
    return response.data
  },

  // Reload Bloom filter from MySQL
  reload: async () => {
    const response = await api.post('/api/bloom/reload')
    return response.data
  },
}

export default api
