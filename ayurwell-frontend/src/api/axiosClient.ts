import axios from 'axios';

const API_BASE_URL = 'http://localhost:8080/api/v1';

export const axiosClient = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 15000,
});

axiosClient.interceptors.request.use(
  async (config) => {
    const isAuthEndpoint = config.url?.includes('/auth/login') || config.url?.includes('/auth/register');
    const token = sessionStorage.getItem('ayurwell_jwt');

    if (token && !isAuthEndpoint) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    if (config.url?.includes('/auth/')) {
      console.log(`[AyurWell API Request] ${config.method?.toUpperCase()} ${config.baseURL}${config.url}`);
    }
    return config;
  },
  (error) => {
    console.error('[AyurWell API Request Error]', error);
    return Promise.reject(error);
  }
);

axiosClient.interceptors.response.use(
  (response) => {
    if (response.config.url?.includes('/auth/')) {
      console.log(
        `[AyurWell API Response] ${response.status} ${response.config.url}`,
        response.data ? { success: response.data.success, message: response.data.message, maskedEmail: response.data.maskedEmail } : {}
      );
    }
    return response;
  },
  (error) => {
    if (error.response?.config?.url?.includes('/auth/')) {
      console.warn(
        `[AyurWell API Error] ${error.response?.status || 'NETWORK_ERROR'} ${error.config?.url}`,
        error.response?.data?.message || error.message
      );
    }
    const isAuthEndpoint = error.config?.url?.includes('/auth/');
    if (error.response && error.response.status === 401 && !isAuthEndpoint) {
      sessionStorage.removeItem('ayurwell_jwt');
      sessionStorage.removeItem('ayurwell_user');
      localStorage.removeItem('ayurwell_jwt');
      localStorage.removeItem('ayurwell_user');
      window.dispatchEvent(new CustomEvent('ayurwell-auth-expired'));
    }
    return Promise.reject(error);
  }
);
