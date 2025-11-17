import axios from 'axios'

// Resolve CSRF token from meta tag
const csrfToken = typeof document !== 'undefined'
  ? document.querySelector('meta[name="csrf-token"]')?.getAttribute('content')
  : null

const api = axios.create({
  withCredentials: true,
  headers: {
    'X-Requested-With': 'XMLHttpRequest',
    ...(csrfToken ? { 'X-CSRF-TOKEN': csrfToken } : {}),
  },
})

// Interceptor: attach latest CSRF token if it changes (e.g., after a refresh)
api.interceptors.request.use((config) => {
  if (typeof document !== 'undefined') {
    const latest = document.querySelector('meta[name="csrf-token"]')?.getAttribute('content')
    if (latest) {
      config.headers = config.headers || {}
      config.headers['X-CSRF-TOKEN'] = latest
    }
  }
  return config
})

export default api


