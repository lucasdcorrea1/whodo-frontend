// src/services/CompanyService.js
import api from "utils/api_company"; // Certifique-se de que api_company aponta para a URL base correta para Company

const CompanyService = {
  // Busca os dados de uma empresa pelo seu ID
  getCompanyById: async (id) => {
    const response = await api.get(`/api/v1/companies/${id}`);
    return response.data;
  },

  // Lista todas as companies
  listCompanies: async () => {
    const response = await api.get(`/api/v1/companies`);
    return response.data;
  },

  saveCompany: async (companyId, payload) => {
    const response = await api.put(`/api/v1/companies/${companyId}`, payload);
    return response.data;
  },

  createCompany: async (payload) => {
    const response = await api.post(`/api/v1/companies`, payload);
    return response.data;
  },

  deleteCompany: async (companyId) => {
    const response = await api.delete(`/api/v1/companies/${companyId}`);
    return response.data;
  },
};

export default CompanyService;
