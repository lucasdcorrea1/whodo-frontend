import api from "utils/api_auth";

const UserService = {
  getUsers: async () => {
    const response = await api.get(`/api/v1/users`);
    return response.data;
  },
  createUser: async (userData) => {
    const response = await api.post(`/api/v1/users`, {
      ...userData,
      company_id: parseInt(userData.company_id),
      permission_ids: userData.permission_ids || []
    });
    return response.data;
  },
  updateUser: async (id, userData) => {
    const response = await api.put(`/api/v1/users/${id}`, {
      ...userData,
      company_id: parseInt(userData.company_id),
      permission_ids: userData.permission_ids || []
    });
    return response.data;
  },
  updateUserStatus: async (userId, status) => {
    const response = await api.patch(`/api/v1/users/${userId}/${status}`);
    return response.data;
  },
  deleteUser: async (userId) => {
    const response = await api.delete(`/api/v1/users/${userId}`);
    return response.data;
  },
};

export default UserService;
