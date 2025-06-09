import api from 'utils/api_tracking';

class TimeClockService {
  registerPoint = async (userId) => {
    if (!userId) {
      throw new Error('userId é obrigatório');
    }

    const response = await api.post(`/api/v1/tracking/ponto/${userId}`);
    return response.data;
  };

  getPoint = async (userId) => {
    if (!userId) {
      throw new Error('userId é obrigatório');
    }

    const response = await api.get(`/api/v1/tracking/ponto/${userId}`);
    return response.data;
  };

  getPointHistory = async (startDate, endDate, userId = null) => {
    const url = '/api/v1/tracking/ponto/users';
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
    const response = await api.post(`/api/v1/tracking/ponto/${recordId}/adjustment`, data);
    return response.data;
  };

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

  getCurrentStatus = async (userId, workId) => {
    if (!userId || !workId) {
      throw new Error('userId e workId são obrigatórios');
    }
    const response = await api.get(`/api/v1/tracking/work/${workId}/status`);
    return response.data;
  };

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
    const url = '/api/v1/tracking/ponto/users';
    const params = new URLSearchParams();
    
    params.append('startDate', startDate);
    params.append('endDate', endDate);
    if (userId) {
      params.append('userId', userId);
    }

    const response = await api.get(`${url}?${params.toString()}`);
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

  getCardTracking = async (startDate, endDate, userId = null) => {
    const params = new URLSearchParams();
    if (startDate) params.append('startDate', startDate);
    if (endDate) params.append('endDate', endDate);
    if (userId) params.append('userId', userId);
    
    const response = await api.get(`/api/v1/tracking/card/users?${params.toString()}`);
    return response.data;
  };

  getPointHistoryByUser = async (userId, startDate = null, endDate = null) => {
    if (!userId) {
      throw new Error('userId é obrigatório');
    }

    let url = `/api/v1/tracking/ponto/${userId}`;
    const params = new URLSearchParams();
    
    if (startDate) params.append('startDate', startDate);
    if (endDate) params.append('endDate', endDate);
    
    if (params.toString()) {
      url += `?${params.toString()}`;
    }

    const response = await api.get(url);
    return response.data;
  };
}

export default new TimeClockService(); 