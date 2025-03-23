// src/services/StockMovement.js
import api from 'utils/api_stock_group';

const StockMovement = {
  getStockMovements: async ({limit, offset, stockGroupId}) => {
    try {
      const response = await api.get(`/api/v1/stockgroup/movement`, {
        params: { limit, offset, stock_group_id: stockGroupId }
      });

      return response.data;
    } catch (error) {
      console.error('Erro no download da planilha:', error);
      throw error;
    }
  },

  updateStockGroupMovement: async (movement) => {
    try {
      const response = await api.post(`/api/v1/stockgroup/movement`, movement);

      return response.data;
    } catch (error) {
      console.error('Erro no download da planilha:', error);
      throw error;
    }
  },

};

export default StockMovement;
