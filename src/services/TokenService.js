// services/TokenService.js
import apiToken from "utils/api_token";

const TokenService = {
  getBalance: async (userId) => {
    // GET http://localhost:8051/token/balance/:userId
    const { data } = await apiToken.get(`/token/balance/${userId}`);
    return data; // { balance: number }
  },
  mint: async (amount) => {
    const { data } = await apiToken.post(`/token/mint`, { amount });
    return data;
  },
  transfer: async (to, amount) => {
    const { data } = await apiToken.post(`/token/transfer`, { to, amount });
    return data;
  },
  getHistory: async (userId) => {
    const { data } = await apiToken.get(`/token/history/${userId}`);
    return data; // { history: [...] }
  },
};

export default TokenService;
