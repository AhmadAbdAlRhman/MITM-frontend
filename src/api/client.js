import axios from 'axios';

const PROXY_MODE = import.meta.env.VITE_PROXY_MODE || 'direct';
const DIRECT_URL = import.meta.env.VITE_API_BASE_URL || 'http://192.168.56.30:8080/api';
const REVERSE_PROXY_URL = import.meta.env.VITE_REVERSE_PROXY_URL || 'http://192.168.56.10:8888/api';

function resolveBaseURL() {
  switch (PROXY_MODE) {
    case 'reverse':
      return REVERSE_PROXY_URL;
    case 'transparent':
      // Transparent proxy: same URL, network routing handles interception
      return DIRECT_URL;
    default:
      return DIRECT_URL;
  }
}

const client = axios.create({
  baseURL: resolveBaseURL(),
  timeout: 15000,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor
client.interceptors.request.use(
  (config) => {
    config.metadata = { startTime: Date.now() };
    return config;
  },
  (error) => Promise.reject(error)
);

// Response interceptor
client.interceptors.response.use(
  (response) => {
    const duration = Date.now() - response.config.metadata.startTime;
    response.duration = duration;
    return response;
  },
  (error) => {
    if (error.response) {
      const duration = error.config?.metadata
        ? Date.now() - error.config.metadata.startTime
        : null;
      error.duration = duration;
      error.statusCode = error.response.status;
    } else if (error.request) {
      error.statusCode = 0;
      error.networkError = true;
    }
    return Promise.reject(error);
  }
);

export { PROXY_MODE, DIRECT_URL, REVERSE_PROXY_URL };
export default client;
