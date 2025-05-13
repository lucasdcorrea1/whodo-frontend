import api from 'utils/api_tracking';

class TimeClockService {
  // Registrar entrada
  clockIn = async (userId, workId) => {
    if (!userId || !workId) {
      throw new Error('userId e workId são obrigatórios');
    }

    const response = await api.post(`/api/v1/tracking/work/${workId}/start`, {
      userId,
      notes: 'Entrada',
      entityType: 'work'
    });
    return response.data;
  };

  // Registrar saída
  clockOut = async (userId, workId) => {
    if (!userId || !workId) {
      throw new Error('userId e workId são obrigatórios');
    }

    const response = await api.post(`/api/v1/tracking/work/${workId}/end`, {
      userId,
      notes: 'Saída',
      entityType: 'work'
    });
    return response.data;
  };

  // Buscar histórico de ponto do dia
  getWorkHistory = async (workId, userId = null) => {
    if (!workId) {
      throw new Error('workId é obrigatório');
    }
    let url = `/api/v1/tracking/work/${workId}/history`;
    if (userId) {
      url += `?userId=${userId}`;
    }
    const response = await api.get(url);
    return response.data;
  };

  // Buscar status atual do ponto do dia
  getCurrentStatus = async (userId, workId) => {
    if (!userId || !workId) {
      throw new Error('userId e workId são obrigatórios');
    }
    const response = await api.get(`/api/v1/tracking/work/${workId}/status`);
    return response.data;
  };

  // Exportar relatório de ponto
  exportTimeClockReport = async (userId, startDate, endDate, entityId, format = 'csv') => {
    if (!entityId) {
      throw new Error('entityId é obrigatório');
    }

    const params = {
      startDate,
      endDate,
      format,
      entityId
    };

    const response = await api.get(`/api/v1/tracking/time-clock/${userId}/export`, {
      params,
      responseType: 'blob'
    });
    return response.data;
  };

  // Buscar resumo diário
  getDailySummary = async (userId, date, entityId) => {
    if (!entityId) {
      throw new Error('entityId é obrigatório');
    }

    const url = `/api/v1/tracking/time-clock/${userId}/daily-summary`;
    const params = new URLSearchParams();
    
    params.append('date', date);
    params.append('entityId', entityId);

    const response = await api.get(`${url}?${params.toString()}`);
    return response.data;
  };

  // Buscar resumo mensal
  getMonthlySummary = async (userId, year, month, entityId) => {
    if (!entityId) {
      throw new Error('entityId é obrigatório');
    }

    const url = `/api/v1/tracking/time-clock/${userId}/monthly-summary`;
    const params = new URLSearchParams();
    
    params.append('year', year);
    params.append('month', month);
    params.append('entityId', entityId);

    const response = await api.get(`${url}?${params.toString()}`);
    return response.data;
  };

  getWorkHistoryByPeriod = async (startDate, endDate, userId = null) => {
    const url = '/api/v1/tracking/work/users';
    const params = new URLSearchParams();
    
    params.append('startDate', startDate);
    params.append('endDate', endDate);
    if (userId) {
      params.append('userId', userId);
    }

    const response = await api.get(`${url}?${params.toString()}`);
    return response.data;
  };

  requestTimeAdjustment = async (recordId, data) => {
    const response = await api.post(`/api/v1/tracking/work/${recordId}/adjustment-request`, data);
    return response.data;
  };

  adjustTimeRecord = async (recordId, data) => {
    const response = await api.put(`/api/v1/tracking/work/${recordId}/adjust`, data);
    return response.data;
  };

  addTimeRecord = async (data) => {
    const response = await api.post('/api/v1/tracking/work/record', data);
    return response.data;
  };
}

export default new TimeClockService(); 