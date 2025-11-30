import axios from 'axios';
import { loadingService } from './loadingService';

const api = axios.create({
  baseURL: 'http://localhost:5000/api',
  headers: {
    'Content-Type': 'application/json',
  },
});

// --- REQUEST INTERCEPTOR ---
api.interceptors.request.use(
  (config) => {
    // 1. Trigger Loading Start
    loadingService.start();

    // 2. Attach Token
    const userInfo = localStorage.getItem('userInfo');
    if (userInfo) {
      try {
        const { token } = JSON.parse(userInfo);
        if (token) {
          config.headers.Authorization = `Bearer ${token}`;
        }
      } catch (e) {
        // Ignore JSON parse errors
      }
    }
    return config;
  },
  (error) => {
    // Stop loading if request fails immediately
    loadingService.finish();
    return Promise.reject(error);
  }
);

// --- RESPONSE INTERCEPTOR ---
api.interceptors.response.use(
  (response) => {
    // Trigger Loading Finish on Success
    loadingService.finish();
    return response;
  },
  (error) => {
    // Trigger Loading Finish on Error
    loadingService.finish();
    return Promise.reject(error);
  }
);

export default api;