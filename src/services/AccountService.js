import apiAccounts from "utils/api_accounts";

const AccountService = {
  createAccount: async (accountData) => {
    const response = await apiAccounts.post(`/api/v1/accounts`, accountData);
    return response.data;
  },

  getPlans: async () => {
    const response = await apiAccounts.get(`/api/v1/plans`);
    return response.data;
  },

  updateCompanyPlan: async (companyId, planId) => {
    const response = await apiAccounts.put(`/api/v1/accounts/${companyId}/plan`, {
      plan_id: planId
    });
    return response.data;
  }
};

export default AccountService; 