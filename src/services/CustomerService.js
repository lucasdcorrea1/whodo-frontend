// src/services/ProductService.js
import api from 'utils/api_customer';

const CustomerService = {
  getCustomer: async () => {
    const response = await api.get(`/api/v1/customer`);
    return response.data;
  },

};

export default CustomerService;
