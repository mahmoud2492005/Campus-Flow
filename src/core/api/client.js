/**
 * The single Axios instance used by the whole app.
 *
 * - Base URL comes from VITE_API_BASE_URL when a real backend exists.
 * - Without a backend we attach the in-browser mock adapter, so every call is
 *   still a genuine Axios request (config, interceptors, status codes, errors).
 * - A response interceptor turns any failure into one readable message that
 *   the UI can show directly.
 */
import axios from 'axios';
import { createMockAdapter } from './mockBackend.js';

const baseURL = import.meta.env.VITE_API_BASE_URL || '';
const useMockApi = !baseURL;

export const apiClient = axios.create({
  baseURL,
  timeout: 15000,
  headers: { 'Content-Type': 'application/json' },
});

if (useMockApi) {
  apiClient.defaults.adapter = createMockAdapter();
}

apiClient.interceptors.request.use((config) => {
  config.metadata = { startedAt: Date.now() };
  return config;
});

apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error.response?.status;
    const serverMessage = error.response?.data?.message;
    const message =
      serverMessage ||
      (error.code === 'ECONNABORTED'
        ? 'The request timed out. Check your connection and try again.'
        : null) ||
      error.message ||
      'Something went wrong. Please try again.';

    error.status = status;
    error.friendlyMessage = message;
    return Promise.reject(error);
  }
);

export const usingMockApi = useMockApi;
