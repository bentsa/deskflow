import axios from 'axios';

const apiClient = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000/api',
  withCredentials: true, // send/receive the httpOnly access_token / refresh_token cookies
});

let refreshPromise = null;

// If a request fails with 401, try a single silent refresh (via the refresh_token
// cookie) and retry the original request once. If that also fails, the error is
// passed through so callers (AuthContext) can treat it as "logged out".
apiClient.interceptors.response.use(
  (res) => res,
  async (error) => {
    const { config, response } = error;
    const isAuthEndpoint =
      config?.url?.includes('/auth/login') ||
      config?.url?.includes('/auth/register') ||
      config?.url?.includes('/auth/refresh');

    if (response?.status === 401 && !config._retried && !isAuthEndpoint) {
      config._retried = true;
      try {
        refreshPromise = refreshPromise || apiClient.post('/auth/refresh');
        await refreshPromise;
        refreshPromise = null;
        return apiClient(config);
      } catch (refreshErr) {
        refreshPromise = null;
        return Promise.reject(refreshErr);
      }
    }

    return Promise.reject(error);
  }
);

export default apiClient;
