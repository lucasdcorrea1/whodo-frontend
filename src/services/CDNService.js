// src/services/ProductService.js
import api from 'utils/api_cdn';

const CDNService = {
  uploadImage: async (file) => {
    const formData = new FormData();
    formData.append('file', file); // 'file' should be the file object you want to upload
    const response = await api.post(`/api/v1/upload/image`, formData, {
      headers: {
      'Content-Type': 'multipart/form-data',
      },
    });
    return response.data;
  },

};

export default CDNService;
