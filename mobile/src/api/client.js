import axios from 'axios';

export const API_BASE_URL = 'http://192.168.18.43:5000/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 4000,
  headers: {
    'Content-Type': 'application/json'
  }
});

export default api;