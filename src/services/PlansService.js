import apiPlans from '../utils/api_plans';

export const PlansService = {
  getCompanyPlans: async () => {
    try {
      const response = await apiPlans.get('/api/v1/plans/company');
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  getAvailablePlans: async () => {
    try {
      const response = await apiPlans.get('/api/v1/plans/available');
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  // Função para iniciar o processo de checkout
  initiateCheckout: async (planId, paymentData) => {
    try {
      const response = await apiPlans.post('/api/v1/plans/checkout/init', {
        planId,
        ...paymentData
      });
      return response.data;
    } catch (error) {
      throw error;
    }
  }
}; 