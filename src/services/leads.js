import axios from 'axios';
import api from 'utils/api_customer';

const API_URL = import.meta.env.VITE_APP_API_CUSTOMER

export const createLead = async (leadData) => {
  try {
    const response = await api.post(`${API_URL}api/v1/customer/whodo`, leadData);
    return response.data;
  } catch (error) {
    throw error;
  }
}; 