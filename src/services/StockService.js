// src/services/StockService.js
import api from 'utils/api_stock_group';

const StockService = {
  getStockGroup: async () => {
    try {
      const response = await api.get(`/api/v1/stockgroup`);

      return response.data;
    } catch (error) {
      console.error('Erro ao buscar grupos de estoque:', error);
      throw error;
    }
  },

  updateStockGroupMovement: async (movement) => {
    try {
      const response = await api.post(`/stockgroup/movement`, movement);

      return response.data;
    } catch (error) {
      console.error('Erro ao enviar movimento de estoque:', error);
      throw error;
    }
  },

  updateStockGroup: async (id, data) => {
    try {
      const response = await api.put(`/api/v1/stockgroup/${id}`, data);
      return response.data;
    } catch (error) {
      console.error('Erro ao atualizar o grupo de estoque:', error);
      throw error;
    }
  }
};

export default StockService;
