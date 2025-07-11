import AuthUserService from 'services/AuthUserService';

const menuPermissionMap = {
  kanban: 'view_kanban',
  tracking: 'view_tracking',
  'tracking-calendar': 'view_tracking',
  'users_list': 'view_users',
  products: 'view_products',
  stock: 'view_products_stock_group',
  'products_critical_stock_group': 'view_products_critical_stock_group',
  orders: 'view_orders',
  customers: 'view_customers',
  companies: 'view_companies',
  calendar: 'view_calendar',
  'task-list-view': 'view_task_list',
  'themeEditor': 'view_themes',
  'time-clock': 'time-clock',
  purchase_order: 'view_purchase_order',
  'kanban-weekly': 'kanban-weekly',
  'kanban-status': 'kanban-status',
  'workspaces': 'workspaces',
  
  // Adicionando as novas permissões de produto
  'product:view': 'product:view',
  'product:edit': 'product:edit',
  'product:xlsx': 'product:xlsx',
  'product:report:view': 'product:report:view'
};

export const hasMenuPermission = (menuKey, permissions) => {
  if (!permissions) return false;

  if (permissions === 'super.admin') {
    return true;
  }

  const requiredPermission = menuPermissionMap[menuKey];
  if (!requiredPermission) return false;
  
  const hasPermission = permissions.some(permission => permission.name === requiredPermission);
  
  if (!hasPermission) {
    const relatedPermissions = {
      'view_users': ['user:create', 'user:update'],
      'view_products': ['edit_products', 'product:view'],
      'view_products_stock_group': ['edit_products_stock_group'],
      'view_tracking': ['start_tracking', 'edit_tracking'],
      'view_orders': ['edit_orders'],
      'view_companies': ['edit_companies'],
      'view_customers': ['edit_customers'],
      'view_calendar': ['edit_calendar'],
      'view_task_list': ['edit_task_list'],
      'time-clock': ['time-clock'],
      'view_themes': ['edit_themes'],
      'view_purchase_order': ['edit_purchase_order'],
      'kanban-status': ['kanban-status'],
      'kanban-weekly': ['kanban-weekly'],
      'workspaces': ['workspaces'],
      
      // Relacionando as novas permissões
      'product:view': ['product:edit', 'product:xlsx', 'product:report:view'],
      'product:edit': ['product:view', 'product:xlsx', 'product:report:view'],
      'product:xlsx': ['product:view', 'product:edit'],
      'product:report:view': ['product:view', 'product:edit']
    };

    if (relatedPermissions[requiredPermission]) {
      return permissions.some(permission => 
        relatedPermissions[requiredPermission].includes(permission.name)
      );
    }
  }

  return hasPermission;
};

export const filterMenuItems = async (menuItems, permissions) => {
  const filteredItems = [];
  
  for (const item of menuItems) {
    if (item.type === 'group' && item.children || item.type === 'collapse' && item.children) {
      const filteredChildren = [];
      let hasAnyPermission = false;
      
      for (const child of item.children) {
        if (child.type === 'item') {
          const hasPermission = hasMenuPermission(child.id, permissions);
          if (hasPermission) {
            filteredChildren.push(child);
            hasAnyPermission = true;
          }
        } else {
          const subGroupResult = await filterMenuItems([child], permissions);
          if (subGroupResult.length > 0) {
            filteredChildren.push(subGroupResult[0]);
            hasAnyPermission = true;
          }
        }
      }
      
      if (hasAnyPermission) {
        filteredItems.push({
          ...item,
          children: filteredChildren
        });
      }
    } else if (item.type === 'item') {
      const hasPermission = hasMenuPermission(item.id, permissions);
      if (hasPermission) {
        filteredItems.push(item);
      }
    }
  }
  
  return filteredItems;
}; 