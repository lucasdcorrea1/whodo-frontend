// src/services/SupplierService.js
import api from "utils/api_supplier";

const SupplierService = {

  createSupplier: async (supplierData) => {
    const response = await api.post('/api/v1/supplier', supplierData);
    return response.data;
  },

  getSuppliers: async ({ 
    page = 1, 
    limit = 10, 
    search 
  } = {}) => {
    const response = await api.get('/api/v1/supplier', {
      params: { page, limit, search }
    });
    return response.data;
  },

  getSupplier: async (id) => {
    const response = await api.get(`/api/v1/supplier/${id}`);
    return response.data;
  },

  updateSupplier: async (id, updateData) => {
    const response = await api.put(`/api/v1/supplier/${id}`, updateData);
    return response.data;
  },

  deleteSupplier: async (id) => {
    const response = await api.delete(`/api/v1/supplier/${id}`);
    return response.data;
  },

  searchSuppliers: async (query) => {
    const response = await api.get('/api/v1/supplier', {
      params: { search: query }
    });
    return response.data;
  },

  getAllSuppliers: async () => {
    const response = await api.get('/api/v1/supplier', {
      params: {
        page: 1,
        limit: 9999
      }
    });
    return response.data.items || response.data; 
  }
};

export default SupplierService;
