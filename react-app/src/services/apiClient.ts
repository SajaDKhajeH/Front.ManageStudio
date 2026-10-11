import axios, { AxiosInstance, AxiosResponse } from 'axios'

const apiClient: AxiosInstance = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || 'https://localhost:44393',
  withCredentials: true, // for httpOnly cookie
  timeout: 10000,
})

// Request interceptor - attach JWT if using memory auth
apiClient.interceptors.request.use(
  (config) => {
    // Token will be sent via httpOnly cookie; x-api-key for tenant identification
    // if needed: config.headers['x-api-key'] = store.getState().auth.userRoleId
    return config
  },
  (error) => Promise.reject(error)
)

// Response interceptor
apiClient.interceptors.response.use(
  (response: AxiosResponse) => response,
  (error) => {
    if (error.response?.status === 401) {
      // TODO: Clear auth store and redirect to login
      // window.location.href = '/login?returnUrl=' + window.location.pathname
    }
    return Promise.reject(error)
  }
)

export default apiClient