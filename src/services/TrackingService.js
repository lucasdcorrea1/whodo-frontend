import api from 'utils/api_tracking';
import axios from 'axios';

const API_URL = 'https://tracking.api.whodo.com.br';

class TrackingService {
  // Iniciar tracking
  startTracking = async (cardId, userId) => {
    const response = await api.post(`/api/v1/tracking/card/${cardId}/start`, {
      userId,
      notes: "Iniciando tracking do card"
    });
    return response.data;
  };

  // Parar tracking
  stopTracking = async (cardId, userId) => {
    const response = await api.post(`/api/v1/tracking/card/${cardId}/end`, {
      userId,
      notes: "Parando tracking do card"
    });
    return response.data;
  };

  // Pausar tracking
  pauseTracking = async (cardId, userId) => {
    const response = await api.post(`/api/v1/tracking/pause`, {
      cardId,
      userId
    });
    return response.data;
  };

  // Retomar tracking
  resumeTracking = async (cardId, userId) => {
    const response = await api.post(`/api/v1/tracking/resume`, {
      cardId,
      userId
    });
    return response.data;
  };

  // Buscar histórico de tracking de um card
  getCardHistory = async (cardId) => {
    const response = await api.get(`/api/v1/tracking/card/${cardId}/history`);
    return response.data;
  };

  // Buscar histórico de tracking de um usuário
  getUserHistory = async (userId, startDate = null, endDate = null) => {
    let url = `/api/v1/tracking/user/${userId}/history`;
    const params = new URLSearchParams();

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
    return response.data;
  };

  // Buscar sessões ativas
  // getActiveSessions = async (userId = null) => {
  //   let url = `/api/v1/tracking/active`;
  //   if (userId) {
  //     url += `?userId=${userId}`;
  //   }
  //   const response = await api.get(url);
  //   return response.data;
  // };

  // Buscar resumo de tempo
  getTimeSummary = async (userId, period = 'day') => {
    const response = await api.get(`/api/v1/tracking/summary/${userId}?period=${period}`);
    return response.data;
  };

  // Exportar relatório
  exportReport = async (userId, startDate, endDate, format = 'csv') => {
    const response = await api.get(`/api/v1/tracking/export/${userId}`, {
      params: {
        startDate,
        endDate,
        format
      },
      responseType: 'blob'
    });
    return response.data;
  };

  getCardUsersTracking = async ({ startDate, endDate, userId = null }) => {
    const params = { startDate, endDate };
    if (userId) params.userId = userId;
    const response = await api.get(`/api/v1/tracking/card/sessions/users`, { params });
    return response.data;
  }

  getTrackingSessions = async ({ startDate, endDate, userId = null }) => {
    try {
      const params = { startDate, endDate };
      if (userId) params.userId = userId;
      
      const response = await api.get(`/api/v1/tracking/card/sessions/users`, { params });
      
      const sessions = response.data.user.map(session => ({
        ...session,
        title: `Card #${session.entityId}`,
        startDate: new Date(session.startTime),
        endDate: new Date(session.endTime),
        status: session.status,
        totalTimeMinutes: session.totalTimeMinutes,
        userId: session.userId,
        entityId: session.entityId,
        entityType: session.entityType
      }));

      return {
        sessions,
        message: response.data.message
      };
    } catch (error) {
      throw this.handleError(error);
    }
  }

  async getDailyStats(userId, date) {
    try {
      const response = await axios.get(`${API_URL}/tracking/stats/daily`, {
        params: { userId, date }
      });
      return response.data;
    } catch (error) {
      throw this.handleError(error);
    }
  }

  async getWeeklyStats(userId, weekStart) {
    try {
      const response = await axios.get(`${API_URL}/tracking/stats/weekly`, {
        params: { userId, weekStart }
      });
      return response.data;
    } catch (error) {
      throw this.handleError(error);
    }
  }

  async getMonthlyStats(userId, month) {
    try {
      const response = await axios.get(`${API_URL}/tracking/stats/monthly`, {
        params: { userId, month }
      });
      return response.data;
    } catch (error) {
      throw this.handleError(error);
    }
  }

  async getProjectStats(userId, projectId, period) {
    try {
      const response = await axios.get(`${API_URL}/tracking/stats/project`, {
        params: { userId, projectId, period }
      });
      return response.data;
    } catch (error) {
      throw this.handleError(error);
    }
  }

  async getTeamStats(teamId, period) {
    try {
      const response = await axios.get(`${API_URL}/tracking/stats/team`, {
        params: { teamId, period }
      });
      return response.data;
    } catch (error) {
      throw this.handleError(error);
    }
  }

  async getProductivityMetrics(userId, period) {
    try {
      const response = await axios.get(`${API_URL}/tracking/metrics/productivity`, {
        params: { userId, period }
      });
      return response.data;
    } catch (error) {
      throw this.handleError(error);
    }
  }

  async getBreaks(userId, period) {
    try {
      const response = await axios.get(`${API_URL}/tracking/breaks`, {
        params: { userId, period }
      });
      return response.data;
    } catch (error) {
      throw this.handleError(error);
    }
  }

  async getOvertime(userId, period) {
    try {
      const response = await axios.get(`${API_URL}/tracking/overtime`, {
        params: { userId, period }
      });
      return response.data;
    } catch (error) {
      throw this.handleError(error);
    }
  }

  // Adicionar tempo manual
  addManualTime = async (type, id, data) => {
    const response = await api.post(`/api/v1/tracking/${type}/${id}/manual`, {
      work_date: data.workDate,
      duration: data.duration, // em minutos
      description: data.description,
      entity_id: parseInt(id),
      entity_type: type
    });
    return response.data;
  };

  // Remover tempo manual (usando duração negativa)
  removeManualTime = async (type, id, data) => {
    const response = await api.post(`/api/v1/tracking/${type}/${id}/manual`, {
      work_date: data.workDate,
      duration: -Math.abs(data.duration), // duração negativa em minutos para remoção
      description: data.description,
      entity_id: parseInt(id),
      entity_type: type
    });
    return response.data;
  };

  // Buscar entradas manuais de tempo
  getManualTimeEntries = async (type, id) => {
    const response = await api.get(`/api/v1/tracking/${type}/${id}/manual`);
    return response.data;
  };

  handleError(error) {
    if (error.response) {
      return new Error(error.response.data.message || 'Erro ao processar a requisição');
    }
    return new Error('Erro de conexão com o servidor');
  }
}

export default new TrackingService(); 