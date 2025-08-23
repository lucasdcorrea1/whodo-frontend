import axios from 'axios';

const apiAccounts = axios.create({
  baseURL: 'http://localhost:8050',
  withCredentials: false
});

apiAccounts.interceptors.request.use((config) => {
  config.headers['Origin'] = import.meta.env.VITE_APP_ORIGIN;
  return config;
});

export default apiAccounts; 