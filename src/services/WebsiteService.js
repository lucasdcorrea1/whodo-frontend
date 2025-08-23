// src/services/WebsiteService.js
import api from 'utils/api_websites';

const WebsiteService = {
  getWebsites: async () => {
    const response = await api.get(`/api/v1/websites`);
    return response.data;
  },

  createWebsite: async (websiteData) => {
    const response = await api.post('/api/v1/websites', websiteData);
    return response.data;
  },

  updateWebsite: async (id, websiteData) => {
    const response = await api.put(`/api/v1/websites/${id}`, websiteData);
    return response.data;
  },

  deleteWebsite: async (id) => {
    const response = await api.delete(`/api/v1/websites/${id}`);
    return response.data;
  },

  generateTokenWebsiteEdit: async (websiteId) => {
    const response = await api.post(`/api/v1/websites/${websiteId}/gen-token`);
    return response.data;
  },

  getPages: async (websiteId) => {
    const response = await api.get(`/api/v1/websites/${websiteId}/pages`);
    return response.data;
  },

  createPage: async (websiteId, pageData) => {
    // Mapear para CreatePageDTO
    const dto = {
      url: pageData.url,
      description: pageData.description,
      status: pageData.status,
      json_config: typeof pageData.json_config === 'string' 
        ? pageData.json_config 
        : JSON.stringify(pageData.json_config || {})
    };
    const response = await api.post(`/api/v1/websites/${websiteId}/pages`, dto);
    return response.data;
  },

  updatePage: async (websiteId, pageId, pageData) => {
    // Mapear para UpdatePageDTO
    const dto = {
      url: pageData.url,
      description: pageData.description,
      status: pageData.status,
      json_config: typeof pageData.json_config === 'string' 
        ? pageData.json_config 
        : JSON.stringify(pageData.json_config || {})
    };
    const response = await api.put(`/api/v1/websites/${websiteId}/pages/${pageId}`, dto);
    return response.data;
  },

  deletePage: async (websiteId, pageId) => {
    const response = await api.delete(`/api/v1/websites/${websiteId}/pages/${pageId}`);
    return response.data;
  }
};


export default WebsiteService


