// src/services/ProductService.js
import { toast } from 'react-toastify';
import api from 'utils/api_products';

const ProductService = {
  getProducts: async ({
    search,
    filterCategory,
    filtercolor,
    filterSize,
    stockOperator,
    stockValue,
    page,
    limit,
    filtro,
  }) => {
    const response = await api.get(`/api/v1/products`, {
      params: {
        search,
        filterCategory,
        filtercolor,
        filterSize,
        stockOperator,
        stockValue,
        page,
        limit,
        filtro,
      },
    });


    return response.data;
  },

  createProduct: async (product) => {
    const response = await api.post('/api/v1/products', product);
    toast.success('Produto criado com sucesso!');
    return response.data;
  },

  updateProduct: async (id, product) => {
    const response = await api.put(`/api/v1/products/${id}`, product);
    toast.success('Produto atualizado com sucesso!');
    return response.data;
  },

  // Função unificada para salvar (cria ou atualiza)
  saveProduct: async (product) => {
    if (product.id) {
      // Se tiver ID, é update
      return await ProductService.updateProduct(product.id, product);
      
    } else {
      // Caso contrário, cria novo produto
      return await ProductService.createProduct(product);
    }
  },

  deleteProduct: async(productId) => {
    const response = await api.delete(`/api/v1/products/${productId}`);
    return response.data;
  }
};

export default ProductService;
