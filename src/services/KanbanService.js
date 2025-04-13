import api from "utils/api_kanban"; // Certifique-se de que api_company aponta para a URL base correta para Company

const KanbanService = {
  // Busca os dados de uma empresa pelo seu ID

  fetchTrackingHistory: async (cardId) => {
    const response = await api.get(`/api/v1/cards/${cardId}/tracking/history`);
    
    if (response.status !== 200) {
      throw new Error('Erro ao buscar histórico de tracking');
    }

    return response.data;
  },

  startTracking: async (cardId, userId) => {
    const response = await api.post(`/api/v1/cards/${cardId}/tracking/start`, { userId });
    
    if (response.status !== 200) {
      throw new Error('Falha ao iniciar tracking');
    }

    return response.data;
  },

  endTracking: async (cardId, userId) => {
    const response = await api.post(`/api/v1/cards/${cardId}/tracking/end`, { userId });
    
    if (response.status !== 200) {
      throw new Error('Falha ao finalizar tracking');
    }

    return response.data;
  }
};

export default KanbanService;
