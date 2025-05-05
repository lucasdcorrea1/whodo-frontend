import api from "utils/api_auth";

const PermissionService = {
  getUserPermissions: async (userId) => {
    const response = await api.get(`/api/v1/users/${userId}/permissions`);
    return response.data;
  },

  updateUserPermissions: async (userId, permissionIds) => {
    const response = await api.put(`/api/v1/users/${userId}/permissions`, {
      permission_ids: permissionIds
    });
    return response.data;
  }
};

export default PermissionService; 