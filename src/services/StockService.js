// src/services/StockService.js
import api from 'utils/api_stock_group';

const StockService = {
  getStockGroup: async () => {
    try {
      const response = await api.get(`/api/v1/stockgroup`);

      return response.data;
    } catch (error) {
      console.error('Erro no download da planilha:', error);
      throw error;
    }
  },

  updateStockGroupMovement: async (movement) => {
    try {
      const response = await api.post(`/stockgroup/movement`, movement);

      return response.data;
    } catch (error) {
      console.error('Erro no download da planilha:', error);
      throw error;
    }
  },

  
};

export default StockService;
