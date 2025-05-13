import React, { createContext, useContext, useReducer } from 'react';
import { LOGIN, LOGOUT } from './actions';
import api from 'utils/api_kanban';
import apiAuth from 'utils/api_auth';
import { toast } from 'react-toastify';

const initialState = {
  isLoggedIn: false,
  user: null,
  token: null,
  isInitialized: false
};

const init = (initialState) => {
  const storedToken = localStorage.getItem('authToken');

  if (storedToken) {
    api.defaults.headers['Authorization'] = `Bearer ${storedToken}`;
    return {
      ...initialState,
      isLoggedIn: true,
      token: storedToken,
      user: JSON.parse(localStorage.getItem('user')),
      isInitialized: true
    };

  }
  return { ...initialState, isInitialized: true };
};

const AuthContext = createContext();

const authReducer = (state, action) => {
  switch (action.type) {
    case LOGIN: {
      const { user, token } = action.payload;
      const newState = {
        ...state,
        isLoggedIn: true,
        user,
        token,
        isInitialized: true
      };
      return newState;
    }
    case LOGOUT: {
      const logoutState = {
        ...state,
        isLoggedIn: false,
        user: null,
        token: null,
        isInitialized: true
      };
      return logoutState;
    }
    default:
      return state;
  }
};

export const AuthProvider = ({ children }) => {
  const [state, dispatch] = useReducer(authReducer, initialState, init);

  const login = async (email, password) => {
    try {
      const response = await apiAuth.post('/api/v1/auth/login', { email, password });
      const { token, user } = response.data;
      
      localStorage.setItem('authToken', token);
      localStorage.setItem('user', JSON.stringify(user));
      api.defaults.headers['Authorization'] = `Bearer ${token}`;
      
      toast.success("Login realizado com sucesso");
      dispatch({ type: LOGIN, payload: { user, token } });
    } catch (error) {
      toast.error("Erro ao realizar login");
    }
  };

  const isAdmin = state.user?.roles?.some(role => role.name === 'admin')
  const isSuperAdmin = state.user?.roles?.some(role => role.name === 'super.admin')
  const isUser = state.user?.roles?.some(role => role.name === 'user')

  const logout = () => {
    localStorage.removeItem('authToken');
    localStorage.removeItem('user');
    api.defaults.headers['Authorization'] = '';
    dispatch({ type: LOGOUT });
  };

  return (
    <AuthContext.Provider value={{ state, login, logout, isAdmin, isSuperAdmin, isUser }}>
      {children}
    </AuthContext.Provider>
  );
};

// Hook para acessar o contexto de autenticação
export const useAuth = () => useContext(AuthContext);
