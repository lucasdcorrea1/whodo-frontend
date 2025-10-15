import axios from "axios";

const apiToken = axios.create({
  baseURL: import.meta.env.VITE_APP_API_TOKEN,
  withCredentials: false,
});

// injeta Bearer igual ao api_auth, se você quiser reaproveitar o token
apiToken.interceptors.request.use((config) => {
  const token = localStorage.getItem("authToken");
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export default apiToken;
