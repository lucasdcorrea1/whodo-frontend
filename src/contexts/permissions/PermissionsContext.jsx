// PermissionsContext.jsx
import React, {
  createContext,
  useReducer,
  useContext,
  useEffect,
  useCallback
} from 'react';
import AuthUserService from 'services/AuthUserService';
import PermissionService from 'services/PermissionService';
import { PERMISSIONS } from './constantsPermissions';

const relatedPermissionsMap = {
  [PERMISSIONS.VIEW_USERS]: [PERMISSIONS.USER_CREATE, PERMISSIONS.USER_UPDATE],
  [PERMISSIONS.VIEW_PRODUCTS]: [PERMISSIONS.EDIT_PRODUCTS],
  [PERMISSIONS.VIEW_PRODUCTS_STOCK_GROUP]: [PERMISSIONS.EDIT_PRODUCTS_STOCK_GROUP],
  [PERMISSIONS.VIEW_TRACKING]: [PERMISSIONS.START_TRACKING, PERMISSIONS.EDIT_TRACKING],
  [PERMISSIONS.VIEW_ORDERS]: [PERMISSIONS.EDIT_ORDERS],
  [PERMISSIONS.VIEW_COMPANIES]: [PERMISSIONS.EDIT_COMPANIES],
  [PERMISSIONS.VIEW_CUSTOMERS]: [PERMISSIONS.EDIT_CUSTOMERS],
  [PERMISSIONS.VIEW_CALENDAR]: [PERMISSIONS.EDIT_CALENDAR],
  [PERMISSIONS.VIEW_TASK_LIST]: [PERMISSIONS.EDIT_TASK_LIST],
  [PERMISSIONS.VIEW_PURCHASE_ORDER]: [PERMISSIONS.EDIT_PURCHASE_ORDER]
};

const PermissionsContext = createContext(null);

const initialState = {
  permissions: [],    // array vindo direto do serviço, objetos com `.name`
  isLoading: true,
  error: null,
  apiCalled: false
};

function reducer(state, action) {
  switch (action.type) {
    case 'FETCH_START':
      return { ...state, isLoading: true, error: null, apiCalled: true };
    case 'FETCH_SUCCESS':
      console.log('Fetched permissions:', action.payload);
      return { ...state, isLoading: false, permissions: action.payload };
    case 'FETCH_ERROR':
      console.error('Error fetching permissions:', action.payload);
      return { ...state, isLoading: false, error: action.payload };
    default:
      return state;
  }
}

export function PermissionsProvider({ children }) {
  const [state, dispatch] = useReducer(reducer, initialState);

  const fetchPermissions = useCallback(async () => {
    dispatch({ type: 'FETCH_START' });
    try {
      const userId = AuthUserService.getUserId();
      if (!userId) throw new Error('Usuário não autenticado');

      // Puxa direto do serviço: [{ id, permission_id, name }, ...]
      const perms = await PermissionService.getUserPermissions(userId);
      if (!Array.isArray(perms)) throw new Error('Formato inválido');
      
      // Só passamos adiante o array tal qual, mantendo .name intacto
      dispatch({ type: 'FETCH_SUCCESS', payload: perms });
    } catch (err) {
      dispatch({ type: 'FETCH_ERROR', payload: err.message });
    }
  }, []);

  const hasPermission = useCallback((permissionKey) => {
    const perms = state.permissions;
    if (!perms) return false;

    // super.admin libera tudo
    if (perms === 'super.admin' || perms.some(p => p.name === PERMISSIONS.FULLACCESS_USER)) {
      return true;
    }

    // permissão direta
    if (perms.some(p => p.name === permissionKey)) {
      return true;
    }

    // permissões relacionadas
    const related = relatedPermissionsMap[permissionKey];
    if (related) {
      return perms.some(p => related.includes(p.name));
    }

    return false;
  }, [state.permissions]);

  useEffect(() => {
    if (!state.apiCalled) fetchPermissions();
  }, [state.apiCalled, fetchPermissions]);

  return (
    <PermissionsContext.Provider
      value={{
        permissions: state.permissions,
        isLoading: state.isLoading,
        error: state.error,
        hasPermission,
        PERMISSIONS,
        reloadPermissions: fetchPermissions
      }}
    >
      {children}
    </PermissionsContext.Provider>
  );
}

export function usePermissions() {
  const context = useContext(PermissionsContext);
  if (!context) {
    throw new Error('usePermissions deve ser usado dentro de PermissionsProvider');
  }
  return context;
}
