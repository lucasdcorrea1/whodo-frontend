// src/services/SectorService.js
import api from "utils/api_company";
import apiSector from "utils/api_sector"
const SectorService = {
  listSectors: async (companyId) => {
    const response = await api.get(`/api/v1/companies/${companyId}/sectors`);
    return response.data;
  },

  getSector: async (companyId, sectorId) => {
    const response = await api.get(`/api/v1/companies/${companyId}/sectors/${sectorId}`);
    return response.data;
  },

  createSectorCompany: async (payload) => {
    const response = await api.post(`/api/v1/companies/sector`, payload);
    return response.data;
  },

  createSector: async (payload) => {
    const response = await apiSector.post(`/api/v1/sectors`, payload);
    return response.data;
  },

  updateSector: async (sectorId, payload) => {
    const response = await apiSector.put(`/api/v1/sectors/${sectorId}`, payload);
    return response.data;
  },

  deleteSector: async (sectorId) => {
    const response = await apiSector.delete(`/api/v1/sectors/${sectorId}`);
    return response.data;
  },
};

export default SectorService;
