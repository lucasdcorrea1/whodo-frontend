import api from "utils/api_kanban";
import apiTracking from "utils/api_tracking";
const KanbanService = {
  getCards: async (search = '', showArchived = null) => {
    let url = '/api/v1/tasks';
    
    const params = new URLSearchParams();
    if (search) params.append('taskSearch', search);


    if (showArchived) params.append('forceDeleted', showArchived);
    const queryString = params.toString();
    if (queryString) {
    url += `?${queryString}`;
  }
    const response = await api.get(url);
    
    if (response.status !== 200) {
      throw new Error('Erro ao buscar cards');
    }

    return response.data;
  },

  fetchAllTrackingHistory: async (userId, startDate = null, endDate = null) => {
    let url = `/api/v1/tracking/card/${userId}/history`;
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

    const response = await apiTracking.get(url);

    if (response.status !== 200) {
      throw new Error('Erro ao buscar histórico de tracking');
    }

    return response.data;
  },
  
  fetchTrackingHistory: async (cardId) => {
    const response = await apiTracking.get(`/api/v1/tracking/card/${cardId}/history`);
    
    if (response.status !== 200) {
      throw new Error('Erro ao buscar histórico de tracking');
    }

    return response.data;
  },

  startTracking: async (cardId, userId = null) => {
    try {
      const response = await apiTracking.post(`/api/v1/tracking/card/${cardId}/start`, { userId });
      return response.data;
    } catch (error) {
      console.error('Erro ao iniciar tracking:', error);
      throw error;
    }
  },

  endTracking: async (cardId, userId = null) => {
    try {
      const response = await api.post(`/api/v1/tracking/card/${cardId}/end`, { userId });
      return response.data;
    } catch (error) {
      console.error('Erro ao finalizar tracking:', error);
      throw error;
    }
  },

  // getActiveSessions: async () => {
  //   try {
  //     const response = await api.get('/api/v1/tracking/active');
  //     return response.data;
  //   } catch (error) {
  //     console.error('Erro ao buscar sessões ativas:', error);
  //     throw error;
  //   }
  // },

  updateCard: async (cardId, cardData) => {
    const response = await api.put(`/api/v1/tasks/${cardId}`, cardData);
    
    if (response.status !== 200) {
      throw new Error('Erro ao atualizar card');
    }

    return response.data;
  },

  updateCardAssignment: async (cardId, userId) => {
    try {
      const response = await api.post(`/api/v1/tasks/${cardId}/assignment`, { userId });
      return response.data;
    } catch (error) {
      console.error('Erro ao atribuir usuário ao card:', error);
      throw error;
    }
  },

  searchTasks: async (searchTerm) => {
    try {
      const response = await api.get(`/api/v1/tasks?taskSearch=${searchTerm}`);
      return response.data;
    } catch (error) {
      console.error('Erro ao buscar tasks:', error);
      throw error;
    }
  },

  addRelatedTask: async (taskId, relatedId) => {
    try {
      const response = await api.post('/api/v1/tasks/related', {
        task_id: taskId,
        related_id: relatedId
      });
      return response.data;
    } catch (error) {
      console.error('Erro ao vincular tasks:', error);
      throw error;
    }
  },

  removeRelatedTask: async (taskId, relatedId) => {
    try {
      const response = await api.delete(`/api/v1/tasks/related`, {
        data: {
          task_id: taskId,
          related_id: relatedId
        }
      });
      return response.data;
    } catch (error) {
      console.error('Erro ao remover vínculo entre tasks:', error);
      throw error;
    }
  },

  // Arquivar (deletar) uma tarefa
  archiveTask: async (taskId) => {
    try {
      const response = await api.delete(`/api/v1/tasks/${taskId}`);
      if (response.status !== 200 && response.status !== 204) {
        throw new Error('Erro ao arquivar tarefa');
      }
      return response.data;
    } catch (error) {
      console.error('Erro ao arquivar tarefa:', error);
      throw error;
    }
  }
};

export function buildTaskTree(tasks) {
  // Cria um mapa de todas as tasks por id
  const taskMap = {};
  tasks.forEach(task => {
    taskMap[task.id] = { ...task, children: [] };
  });

  // Adiciona filhos usando relatedTasks
  tasks.forEach(task => {
    if (task.relatedTasks && Array.isArray(task.relatedTasks)) {
      task.relatedTasks.forEach(rel => {
        if (rel.task) {
          // Se o filho não está no taskMap, adiciona ele
          if (!taskMap[rel.task.id]) {
            taskMap[rel.task.id] = { ...rel.task, children: [] };
          }
          // Evita duplicidade
          if (!taskMap[task.id].children.some(child => child.id === rel.task.id)) {
            taskMap[task.id].children.push(taskMap[rel.task.id]);
          }
        }
      });
    }
  });

  // Raízes: tarefas que não são filhas de ninguém
  const allChildIds = new Set();
  tasks.forEach(task => {
    if (task.relatedTasks && Array.isArray(task.relatedTasks)) {
      task.relatedTasks.forEach(rel => {
        if (rel.task) {
          allChildIds.add(rel.task.id);
        }
      });
    }
  });

  return Object.values(taskMap).filter(task => !allChildIds.has(task.id));
}

export default KanbanService;