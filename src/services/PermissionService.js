import api from "utils/api_auth";
import apiPermissions from "utils/api_permissions";
const PermissionService = {
  getPermissions: async () => {
    const response = await apiPermissions.get('/api/v1/permissions');
    return response.data;
  },
  getUserPermissions: async (userId) => {
    const response = await api.get(`/api/v1/users/${userId}/permissions`);
    return response.data;
  },
  createPermission: async (permission) =>  {
    try {
      const response = await apiPermissions.post('/api/v1/permissions', permission);
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  updatePermission: async (id, permission) => {
    try {
      const response = await apiPermissions.put(`/api/v1/permissions/${id}`, permission);
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  deletePermission: async (id) => {
    try {
      const response = await apiPermissions.delete(`/api/v1/permissions/${id}`);
      return response.data;
    } catch (error) {
      throw error;
    }
  },
}

export default PermissionService; 