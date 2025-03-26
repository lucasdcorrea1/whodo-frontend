import api from "utils/api_auth";

const UserService = {
  getUsers: async () => {
    const response = await api.get(`/api/v1/users`);
    return response.data;
  },
  createUser: async (userData) => {
    const response = await api.post(`/api/v1/users`, userData);
    return response.data;
  },
  updateUser: async (id, userData) => {
    const response = await api.put(`/api/v1/users/${id}`, userData);
    return response.data;
  },
};

export default UserService;
