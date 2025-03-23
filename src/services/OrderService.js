// src/services/ProductService.js
import api from 'utils/api_orders';

const OrderService = {
  getOrders: async () => {
    const response = await api.get(`/api/v1/orders`);
    return response.data;
  },

};

export default OrderService;
