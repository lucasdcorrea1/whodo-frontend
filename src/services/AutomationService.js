import axios from 'axios';
const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000';

const AutomationService = {
  async list() {
    try {
      const response = await axios.get(`${API_URL}/automations`);
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  async get(id) {
    try {
      const response = await axios.get(`${API_URL}/automations/${id}`);
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  async create(data) {
    try {
      const response = await axios.post(`${API_URL}/automations`, data);
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  async update(id, data) {
    try {
      const response = await axios.put(`${API_URL}/automations/${id}`, data);
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  async delete(id) {
    try {
      const response = await axios.delete(`${API_URL}/automations/${id}`);
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  // Funções mock para desenvolvimento
  async mockList() {
    return [
      {
        id: 1,
        name: 'Automação de Status',
        description: 'Muda o status do card automaticamente',
        trigger: {
          type: 'card_status_change',
          config: {
            fromStatus: 'Em Progresso',
            toStatus: 'Concluído'
          }
        },
        actions: [
          {
            type: 'change_card_status',
            config: {
              status: 'Finalizado'
            }
          }
        ],
        active: true
      },
      {
        id: 2,
        name: 'Transferência de Workspace',
        description: 'Transfere o card para outro workspace',
        trigger: {
          type: 'card_created',
          config: {
            workspace: 'Desenvolvimento'
          }
        },
        actions: [
          {
            type: 'transfer_workspace',
            config: {
              targetWorkspace: 'Produção'
            }
          }
        ],
        active: true
      }
    ];
  },

  async mockGet(id) {
    const automations = await this.mockList();
    return automations.find(a => a.id === parseInt(id));
  },

  async mockCreate(data) {
    return {
      id: Math.floor(Math.random() * 1000),
      ...data,
      active: true
    };
  },

  async mockUpdate(id, data) {
    return {
      id: parseInt(id),
      ...data
    };
  },

  async mockDelete(id) {
    return { success: true };
  }
}

export default AutomationService; 