import axios from 'axios';

const apiAuth = axios.create({
  baseURL: import.meta.env.VITE_APP_API_PERMISSIONS,
  withCredentials: false
});

apiAuth.interceptors.request.use((config) => {
  if (config.url.includes('/login')) {
    return config;
  }
  const token = localStorage.getItem('authToken');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
    // config.headers['Content-Type'] = 'application/json';
  } else {
    window.location.href = '/login';
    return Promise.reject(new Error('Usuário não autenticado. Por favor, faça login.'));
  }
  return config;
});

apiAuth.interceptors.response.use(
  (response) => response,
  (e) => {
    const error = e || {};
    const { response = {} } = error;

    if (response.status >= 500 || !response.status) {
      const undefinedMessage = 'Tivemos um problema, tente novamente mais tarde';
      error.message = response?.data ? (response?.data?.message || response?.data?.description) : undefinedMessage;   

    } else {
      if (response.status === 401) {
        localStorage.removeItem('authToken');
        localStorage.removeItem('user');
        window.location.href = '/login';
        return Promise.reject(new Error('Usuário não autenticado. Por favor, faça login.'));
      }
    }

    console.error('[AXIOS][ERROR]:', error.message);
    return Promise.reject(error);
  },
);

export default apiAuth;
