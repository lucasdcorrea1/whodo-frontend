import api from "utils/api_kanban";

const TagService = {
  // Buscar todas as tags com filtro de busca
  searchTags: async (search = '') => {
    try {
      let url = '/api/v1/tags';
      if (search) {
        url += `?search=${encodeURIComponent(search)}`;
      }
      
      const response = await api.get(url);
      
      if (response.status !== 200) {
        throw new Error('Erro ao buscar tags');
      }
      
      return response.data;
    } catch (error) {
      console.error('Erro ao buscar tags:', error);
      throw error;
    }
  },

  // Criar uma nova tag
  createTag: async (tagData) => {
    try {
      const response = await api.post('/api/v1/tags', tagData);
      
      if (response.status !== 200 && response.status !== 201) {
        throw new Error('Erro ao criar tag');
      }
      
      return response.data;
    } catch (error) {
      console.error('Erro ao criar tag:', error);
      throw error;
    }
  },

  // Atualizar uma tag
  updateTag: async (tagId, tagData) => {
    try {
      const response = await api.put(`/api/v1/tags/${tagId}`, tagData);
      
      if (response.status !== 200) {
        throw new Error('Erro ao atualizar tag');
      }
      
      return response.data;
    } catch (error) {
      console.error('Erro ao atualizar tag:', error);
      throw error;
    }
  },

  // Deletar uma tag
  deleteTag: async (tagId) => {
    try {
      const response = await api.delete(`/api/v1/tags/${tagId}`);
      
      if (response.status !== 200 && response.status !== 204) {
        throw new Error('Erro ao deletar tag');
      }
      
      return response.data;
    } catch (error) {
      console.error('Erro ao deletar tag:', error);
      throw error;
    }
  },

  getTaskTags: async (taskId) => {
    try {
      const response = await api.get(`/api/v1/tasks/tags?taskId=${taskId}`);
      
      if (response.status !== 200) {
        throw new Error('Erro ao buscar tags da task');
      }

      const taskTags = response.data;
      
      if (Array.isArray(taskTags)) {
        return taskTags.map(taskTag => ({
          ...taskTag,
          tag: taskTag.tag_id
        }));
      }
      
      return response.data;
    } catch (error) {
      console.error('Erro ao buscar tags da task:', error);
      throw error;
    }
  },

  // Vincular uma tag a uma task
  linkTagToTask: async (tagId, taskId) => {
    try {
      const response = await api.post('/api/v1/tasks/tags', {
        tagId,
        taskId
      });
      
      if (response.status !== 200 && response.status !== 201) {
        throw new Error('Erro ao vincular tag à task');
      }
      
      return response.data;
    } catch (error) {
      console.error('Erro ao vincular tag à task:', error);
      throw error;
    }
  },

  // Desvincular uma tag de uma task
  unlinkTagFromTask: async (taskTagId, tagId = null, taskId = null) => {
    try {
      // Se não foi fornecido taskTagId, buscar baseado em tagId e taskId
      if (!taskTagId && tagId && taskId) {
        const taskTags = await this.getTaskTags(taskId);
        const taskTag = taskTags.find(tt => tt.tag_id?.id === tagId || tt.tag?.id === tagId);
        if (taskTag) {
          taskTagId = taskTag.id;
        } else {
          throw new Error('TaskTag não encontrado para desvincular');
        }
      }
      
      const response = await api.delete(`/api/v1/tasks/tags/${taskTagId}`);
      
      if (response.status !== 200 && response.status !== 204) {
        throw new Error('Erro ao desvincular tag da task');
      }
      
      return response.data;
    } catch (error) {
      console.error('Erro ao desvincular tag da task:', error);
      throw error;
    }
  },

  // Atualizar tags de uma task (remove todas as antigas e adiciona as novas)
  updateTaskTags: async (taskId, tagIds) => {
    try {
      // Primeiro busca as tags atuais da task
      const currentTaskTags = await this.getTaskTags(taskId);
      
      // Remove todas as tags atuais
      for (const taskTag of currentTaskTags) {
        await this.unlinkTagFromTask(taskTag.id);
      }
      
      // Adiciona as novas tags
      const results = [];
      for (const tagId of tagIds) {
        const result = await this.linkTagToTask(tagId, taskId);
        results.push(result);
      }
      
      return results;
    } catch (error) {
      console.error('Erro ao atualizar tags da task:', error);
      throw error;
    }
  }
};

export default TagService; 