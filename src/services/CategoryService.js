// src/services/ProductService.js
import api from 'utils/api_category';

const CategoryService = {
  getCategories: async () => {
    const response = await api.get(`/api/v1/category`);
    return response.data;
  },

};

export default CategoryService;
