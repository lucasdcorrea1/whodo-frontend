import api from "utils/api_auth";

const AccountService = {
  createAccount: async (accountData) => {
    const response = await api.post(`/api/v1/accounts`, accountData);
    return response.data;
  },

  getPlans: async (page = 1, limit = 50) => {
    const response = await api.get(`/api/v1/plans`, {
      body: {
        page,
        limit
      }
    });
    return response.data;
  },

  updateCompanyPlan: async (companyId, planId) => {
    const response = await api.put(`/api/v1/accounts/${companyId}/plan`, {
      plan_id: planId
    });
    return response.data;
  }
};

export default AccountService; 