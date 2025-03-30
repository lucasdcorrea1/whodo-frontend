// src/services/ThemeService.js
import api from "utils/api_company"; // Certifique-se de que api_company está configurado corretamente

const ThemeService = {
  // Busca o tema da empresa usando o ID da empresa
  getTheme: async (companyId) => {
    const response = await api.get(`/api/v1/companies/${companyId}/theme`);
    return response.data;
  },

  // Cria um novo tema para a empresa
  createTheme: async (payload) => {
    const response = await api.post(`/api/v1/companies/theme`, payload);
    return response.data;
  },

  // Atualiza o tema da empresa
  updateTheme: async (companyId, payload) => {
    const response = await api.put(`/api/v1/companies/${companyId}/theme`, payload);
    return response.data;
  },
};

export default ThemeService;
