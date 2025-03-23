// src/services/TemplateService.js
import api from "utils/api_company"; // Certifique-se de que api_company está configurado corretamente

const TemplateService = {
  // Busca o template da company usando o ID da empresa
  getTemplateById: async (companyId) => {
    const response = await api.get(`/api/v1/companies/${companyId}/template`);
    return response.data;
  },

  // Atualiza o template da company
  updateTemplate: async (companyId, payload) => {
    const response = await api.put(`/api/v1/companies/${companyId}/template`, payload);
    return response.data;
  },
};

export default TemplateService;
