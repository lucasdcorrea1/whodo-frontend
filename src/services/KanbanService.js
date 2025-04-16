import api from "utils/api_kanban";

const KanbanService = {
  getCards: async () => {
    const response = await api.get('/api/v1/cards');
    
    if (response.status !== 200) {
      throw new Error('Erro ao buscar cards');
    }

    return response.data;
  },

  fetchAllTrackingHistory: async (userId, startDate = null, endDate = null) => {
    let url = `/api/v1/cards/tracking/history/all`;
    const params = new URLSearchParams();

    if (userId) {
      params.append('userId', userId);
    }

    if (startDate) {
      params.append('startDate', startDate);
    }

    if (endDate) {
      params.append('endDate', endDate);
    }

    const queryString = params.toString();
    if (queryString) {
      url += `?${queryString}`;
    }

    const response = await api.get(url);

    if (response.status !== 200) {
      throw new Error('Erro ao buscar histórico de tracking');
    }

    return response.data;
  },
  
  fetchTrackingHistory: async (cardId, userId = null) => {
    let url = `/api/v1/cards/${cardId}/tracking/history`;
    if (userId) {
      url += `?userId=${userId}`;
    }
    
    const response = await api.get(url);
    
    if (response.status !== 200) {
      throw new Error('Erro ao buscar histórico de tracking');
    }

    return response.data;
  },

  startTracking: async (cardId, userId = null) => {
    try {
      const response = await api.post(`/api/v1/cards/${cardId}/tracking/start`, { userId });
      return response.data;
    } catch (error) {
      console.error('Erro ao iniciar tracking:', error);
      throw error;
    }
  },

  endTracking: async (cardId, userId = null) => {
    try {
      const response = await api.post(`/api/v1/cards/${cardId}/tracking/end`, { userId });
      return response.data;
    } catch (error) {
      console.error('Erro ao finalizar tracking:', error);
      throw error;
    }
  },

  getActiveSessions: async () => {
    try {
      const response = await api.get('/api/v1/tracking/active');
      return response.data;
    } catch (error) {
      console.error('Erro ao buscar sessões ativas:', error);
      throw error;
    }
  },

  updateCard: async (cardId, cardData) => {
    const response = await api.put(`/api/v1/cards/${cardId}`, cardData);
    
    if (response.status !== 200) {
      throw new Error('Erro ao atualizar card');
    }

    return response.data;
  },

  updateCardAssignment: async (cardId, userId) => {
    try {
      const response = await api.post(`/api/v1/cards/${cardId}/assignment`, { userId });
      return response.data;
    } catch (error) {
      console.error('Erro ao atribuir usuário ao card:', error);
      throw error;
    }
  }
};

export default KanbanService;