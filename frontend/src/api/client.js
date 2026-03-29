/**
 * Axios API client with JWT interceptors
 * All requests go through Node backend only
 */

import axios from 'axios';

const client = axios.create({
  baseURL: '/api',
  headers: { 'Content-Type': 'application/json' }
});

// Attach token on every request
client.interceptors.request.use(config => {
  const token = localStorage.getItem('eagleeye_token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// Handle 401 globally
client.interceptors.response.use(
  res => res,
  err => {
    if (err.response?.status === 401) {
      localStorage.removeItem('eagleeye_token');
      window.location.href = '/';
    }
    return Promise.reject(err);
  }
);

export default client;
