import api from 'utils/api_websites';

const WebsiteMenuService = {
  // Operações de Menu
  getMenus: async (websiteId) => {
    const response = await api.get(`/api/v1/websites/${websiteId}/menus`);
    return response.data;
  },

  createMenu: async (websiteId, menuData) => {
    // Mapear para CreateMenuDTO
    const dto = {
      website_id: websiteId,
      name: menuData.name,
      status: menuData.status || 'active'
    };
    const response = await api.post(`/api/v1/websites/${websiteId}/menus`, dto);
    return response.data;
  },

  updateMenu: async (websiteId, menuId, menuData) => {
    // Mapear para UpdateMenuDTO
    const dto = {
      name: menuData.name,
      status: menuData.status
    };
    const response = await api.put(`/api/v1/websites/${websiteId}/menus/${menuId}`, dto);
    return response.data;
  },

  deleteMenu: async (websiteId, menuId) => {
    const response = await api.delete(`/api/v1/websites/${websiteId}/menus/${menuId}`);
    return response.data;
  },

  // Operações de Itens de Menu
  getMenuItems: async (websiteId, menuId) => {
    const response = await api.get(`/api/v1/websites/${websiteId}/menus/${menuId}/items`);
    return response.data;
  },

  createMenuItem: async (websiteId, menuId, itemData) => {
    // Mapear para CreateMenuItemDTO
    const dto = {
      menu_id: menuId,
      parent_id: itemData.parent_id || null,
      label: itemData.label,
      path: itemData.path,
      order: itemData.order,
      status: itemData.status || 'active'
    };
    const response = await api.post(`/api/v1/websites/${websiteId}/menus/${menuId}/items`, dto);
    return response.data;
  },

  updateMenuItem: async (websiteId, menuId, itemId, itemData) => {
    // Mapear para UpdateMenuItemDTO
    const dto = {
      parent_id: itemData.parent_id || null,
      label: itemData.label,
      path: itemData.path,
      order: itemData.order,
      status: itemData.status
    };
    const response = await api.put(`/api/v1/websites/${websiteId}/menus/${menuId}/items/${itemId}`, dto);
    return response.data;
  },

  updateMenuItems: async (websiteId, menuId, items) => {
    const updatePromises = items.map((item, index) => {
      // Mapear para UpdateMenuItemDTO
      const dto = {
        parent_id: item.parent_id || null,
        label: item.label,
        path: item.path,
        order: index + 1,
        status: item.status
      };
      return api.put(`/api/v1/websites/${websiteId}/menus/${menuId}/items/${item.id}`, dto);
    });
    return Promise.all(updatePromises);
  },

  deleteMenuItem: async (websiteId, menuId, itemId) => {
    const response = await api.delete(`/api/v1/websites/${websiteId}/menus/${menuId}/items/${itemId}`);
    return response.data;
  }
};

export default WebsiteMenuService;