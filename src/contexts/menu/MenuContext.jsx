import React, { createContext, useContext, useState, useEffect } from 'react';
import { filterMenuItems } from 'utils/menuPermissions';
import kanban from 'menu-items/kanban';
import pages from 'menu-items/page';
import users from 'menu-items/users';
import ecommerce from 'menu-items/ecommerce';
import orders from 'menu-items/orders';
import companies from 'menu-items/companies';
import tracking from 'menu-items/tracking';
import taskList from 'menu-items/task-list';
import automation from 'menu-items/automation';
import { useAuth } from 'contexts/auth-reducer/auth';
import PermissionService from 'services/PermissionService';
import AuthUserService from 'services/AuthUserService';

const MenuContext = createContext();

export const MenuProvider = ({ children }) => {
  const [filteredItems, setFilteredItems] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [permissionsCache, setPermissionsCache] = useState(null);
  const { state: authState } = useAuth();

  const loadPermissions = async () => {
    try {
      const userId = AuthUserService.getUserId();
      if (!userId) return null;

      const roles = AuthUserService.getRoleList();
      if (Array.isArray(roles) && roles.includes('super.admin')) {
        return 'super.admin';
      }

      const permissions = await PermissionService.getUserPermissions(userId);
      return permissions;
    } catch (error) {
      console.error('Erro ao carregar permissões:', error);
      return null;
    }
  };

  const loadMenuItems = async (permissions) => {
    try {
      setIsLoading(true);
      const allItems = [kanban, tracking, taskList, users, pages, orders, companies, ecommerce, automation];
      const filtered = await filterMenuItems(allItems, permissions);
      setFilteredItems(filtered);
    } catch (error) {
      console.error('Erro ao carregar menu:', error);
      setFilteredItems([]);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    const initializeMenu = async () => {
      if (authState.isLoggedIn) {
        if (!permissionsCache) {
          const permissions = await loadPermissions();
          setPermissionsCache(permissions);
          await loadMenuItems(permissions);
        } else {
          await loadMenuItems(permissionsCache);
        }
      } else {
        setFilteredItems([]);
        setPermissionsCache(null);
        setIsLoading(false);
      }
    };

    initializeMenu();
  }, [authState.isLoggedIn]);

  const value = {
    items: filteredItems,
    isLoading,
    loadMenuItems: () => loadMenuItems(permissionsCache)
  };

  return (
    <MenuContext.Provider value={value}>
      {children}
    </MenuContext.Provider>
  );
};

export const useMenu = () => {
  const context = useContext(MenuContext);
  if (!context) {
    throw new Error('useMenu must be used within a MenuProvider');
  }
  return context;
}; 