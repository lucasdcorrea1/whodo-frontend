import React, { createContext, useContext, useState, useEffect, useMemo, useCallback } from 'react';
import PropTypes from 'prop-types';
import WorkspaceService from 'services/WorkspaceService';
import { useAuth } from 'contexts/auth-reducer/auth';

const WorkspaceStatusContext = createContext();

const DEFAULT_STATUS_CONFIG = {
  todo: {
    label: 'A Fazer',
    color: '#f44336',
    backgroundColor: '#ffebee',
    order: 0
  },
  in_progress: {
    label: 'Em Progresso',
    color: '#ff9800',
    backgroundColor: '#fff3e0',
    order: 1
  },
  done: {
    label: 'Concluído',
    color: '#4caf50',
    backgroundColor: '#e8f5e8',
    order: 2
  }
};

export const WorkspaceStatusProvider = ({ children }) => {
  const { state } = useAuth();
  const [allWorkspaces, setAllWorkspaces] = useState([]);
  const [allStatusConfigs, setAllStatusConfigs] = useState({});
  const [currentWorkspace, setCurrentWorkspace] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  
  const [statusInfoCache, setStatusInfoCache] = useState(new Map());
  const [configCache, setConfigCache] = useState(new Map());

  useEffect(() => {
    if (state.isLoggedIn) {
      loadAllWorkspaces();
    }
  }, [state.isLoggedIn]);

  const loadAllWorkspaces = async () => {
    try {
      setLoading(true);
      setError(null);
      const workspaces = await WorkspaceService.getWorkspaces();
      
      const processedWorkspaces = workspaces.map(workspace => 
        WorkspaceService.applyWorkspaceConfig(workspace)
      ).filter(Boolean); 
      
      const userId = state.user?.id;
      const accessibleWorkspaces = userId 
        ? WorkspaceService.filterWorkspacesByUserAccess(processedWorkspaces, userId)
        : processedWorkspaces;
      
      setAllWorkspaces(accessibleWorkspaces);
      
      const statusConfigs = {};
      accessibleWorkspaces.forEach(workspace => {
        try {
          if (workspace && workspace.statusConfig) {
            statusConfigs[workspace.id] = {
              workspaceName: workspace.name,
              statusConfig: workspace.statusConfig,
              workspaceConfig: workspace.workspaceConfig
            };
          }
        } catch (error) {
          console.warn(`Erro ao processar workspace ${workspace.id}:`, error);
        }
      });
      
      setAllStatusConfigs(statusConfigs);
      
    } catch (error) {
      console.error('Erro ao carregar workspaces:', error);
      setError(error);
    } finally {
      setLoading(false);
    }
  };


  const selectWorkspace = useCallback((workspace) => {
    setCurrentWorkspace(workspace);
    loadAllWorkspaces();
    if (workspace) {
      localStorage.setItem('selected_workspace', JSON.stringify(workspace));
    } else {
      localStorage.removeItem('selected_workspace');
    }
  }, []);

  const createWorkspace = async (workspaceData) => {
    setLoading(true);
    setError(null);
    try {
      const newWorkspace = await WorkspaceService.createWorkspace(workspaceData);
      const processedWorkspace = WorkspaceService.applyWorkspaceConfig(newWorkspace);
      
      if (processedWorkspace) {
        setAllWorkspaces(prev => [...prev, processedWorkspace]);
        
        addWorkspaceToContext(newWorkspace);
        
        return processedWorkspace;
      }
      return newWorkspace;
    } catch (err) {
      setError(err.message);
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const updateWorkspace = async (id, workspaceData) => {
    setLoading(true);
    setError(null);
    try {
      const updatedWorkspace = await WorkspaceService.updateWorkspace(id, workspaceData);
      const processedWorkspace = WorkspaceService.applyWorkspaceConfig(updatedWorkspace);
      
      if (processedWorkspace) {
        setAllWorkspaces(prev => 
          prev.map(ws => ws.id === id ? processedWorkspace : ws)
        );
        
        updateWorkspaceInContext(updatedWorkspace);
        
        if (currentWorkspace && currentWorkspace.id === id) {
          setCurrentWorkspace(processedWorkspace);
          localStorage.setItem('selected_workspace', JSON.stringify(processedWorkspace));
        }
        
        return processedWorkspace;
      }
      return updatedWorkspace;
    } catch (err) {
      setError(err.message);
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const deleteWorkspace = async (id) => {
    setLoading(true);
    setError(null);
    try {
      await WorkspaceService.deleteWorkspace(id);
      setAllWorkspaces(prev => prev.filter(ws => ws.id !== id));
      
      removeWorkspaceFromContext(id);
      
      if (currentWorkspace && currentWorkspace.id === id) {
        setCurrentWorkspace(null);
        localStorage.removeItem('selected_workspace');
      }
    } catch (err) {
      setError(err.message);
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const getCurrentStatusConfig = () => {
    return currentWorkspace?.statusConfig || null;
  };

  const hasSelectedWorkspace = () => {
    return !!currentWorkspace;
  };

  const getStatusConfigByWorkspaceId = useMemo(() => {
    return (workspaceId) => {

      const workspace = allWorkspaces.find(ws => ws.id === workspaceId);
      if (!workspace) {
        return DEFAULT_STATUS_CONFIG;
      }

      return workspace.statusConfig ;
    };
  }, [allWorkspaces]);

  const getStatusInfo = useCallback((statusId, workspaceId = null) => {
    const cacheKey = `status_${statusId}_${workspaceId || 'default'}`;
    if (statusInfoCache.has(cacheKey)) {
      return statusInfoCache.get(cacheKey);
    }
    
    const statusConfig = workspaceId 
      ? getStatusConfigByWorkspaceId(workspaceId)
      : DEFAULT_STATUS_CONFIG;
    
    const statusInfo = statusConfig[statusId] || {
      label: statusId,
      color: '#757575',
      backgroundColor: '#f5f5f5',
      order: 999
    };
    
    setStatusInfoCache(prev => new Map(prev.set(cacheKey, statusInfo)));
    return statusInfo;
  }, [getStatusConfigByWorkspaceId, statusInfoCache]);

  const getAllStatusConfigs = () => {
    return allStatusConfigs;
  };

  const getAllUniqueStatuses = () => {
    const uniqueStatuses = new Map();
    
    Object.entries(DEFAULT_STATUS_CONFIG).forEach(([statusId, statusData]) => {
      uniqueStatuses.set(statusId, statusData);
    });
    
    Object.values(allStatusConfigs).forEach(({ statusConfig }) => {
      Object.entries(statusConfig).forEach(([statusId, statusData]) => {
        if (!uniqueStatuses.has(statusId)) {
          uniqueStatuses.set(statusId, statusData);
        }
      });
    });
    
    return Object.fromEntries(uniqueStatuses);
  };

  const getWorkspaceById = (workspaceId) => {
    return allWorkspaces.find(workspace => workspace.id === workspaceId);
  };

  const refreshWorkspaces = () => {
    // loadAllWorkspaces();
  };

  const updateWorkspaceInContext = (updatedWorkspace) => {
    try {
      const processedWorkspace = WorkspaceService.applyWorkspaceConfig(updatedWorkspace);
      
      if (processedWorkspace && processedWorkspace.statusConfig) {
        // Verificar se o usuário ainda tem acesso à workspace atualizada
        const userId = state.user?.id;
        const hasAccess = WorkspaceService.hasUserAccess(processedWorkspace, userId);
        
        if (hasAccess) {
          setAllWorkspaces(prev => 
            prev.map(ws => ws.id === updatedWorkspace.id ? processedWorkspace : ws)
          );
          
          setAllStatusConfigs(prev => ({
            ...prev,
            [updatedWorkspace.id]: {
              workspaceName: updatedWorkspace.name,
              statusConfig: processedWorkspace.statusConfig,
              workspaceConfig: processedWorkspace.workspaceConfig
            }
          }));

        } else {
          // Se o usuário perdeu acesso, remove a workspace do contexto
          setAllWorkspaces(prev => prev.filter(ws => ws.id !== updatedWorkspace.id));
          setAllStatusConfigs(prev => {
            const newConfigs = { ...prev };
            delete newConfigs[updatedWorkspace.id];
            return newConfigs;
          });
          
          // Se era a workspace atual, limpa a seleção
          if (currentWorkspace && currentWorkspace.id === updatedWorkspace.id) {
            setCurrentWorkspace(null);
            localStorage.removeItem('selected_workspace');
          }
          
        }
      }
    } catch (error) {
      console.error('Erro ao atualizar workspace no contexto:', error);
      // loadAllWorkspaces();
    }
  };

  const addWorkspaceToContext = (newWorkspace) => {
    try {
      const processedWorkspace = WorkspaceService.applyWorkspaceConfig(newWorkspace);
      
      if (processedWorkspace && processedWorkspace.statusConfig) {
        // Verificar se o usuário tem acesso à nova workspace
        const userId = state.user?.id;
        const hasAccess = WorkspaceService.hasUserAccess(processedWorkspace, userId);
        
        if (hasAccess) {
          setAllWorkspaces(prev => [...prev, processedWorkspace]);
          
          setAllStatusConfigs(prev => ({
            ...prev,
            [newWorkspace.id]: {
              workspaceName: newWorkspace.name,
              statusConfig: processedWorkspace.statusConfig,
              workspaceConfig: processedWorkspace.workspaceConfig
            }
          }));
          
        
        } 
      }
    } catch (error) {
      console.error('Erro ao adicionar workspace no contexto:', error);
      // loadAllWorkspaces();
    }
  };

  const removeWorkspaceFromContext = (workspaceId) => {
    setAllWorkspaces(prev => prev.filter(ws => ws.id !== workspaceId));
    setAllStatusConfigs(prev => {
      const newConfigs = { ...prev };
      delete newConfigs[workspaceId];
      return newConfigs;
    });
    
  };

  const clearCache = useCallback(() => {
    setStatusInfoCache(new Map());
    setConfigCache(new Map());
  }, []);

  // useEffect(() => {
  //   clearCache();
  // }, [allStatusConfigs, clearCache]);

  const value = {
    // Estados
    allWorkspaces,
    allStatusConfigs,
    currentWorkspace,
    loading,
    error,
    
    // Funções de workspace (CRUD + seleção)
    selectWorkspace,
    createWorkspace,
    updateWorkspace,
    deleteWorkspace,
    getCurrentStatusConfig,
    hasSelectedWorkspace,
    
    // Funções de status
    getStatusConfigByWorkspaceId,
    getStatusInfo,
    getAllStatusConfigs,
    getAllUniqueStatuses,
    getWorkspaceById,
    refreshWorkspaces,
    updateWorkspaceInContext,
    addWorkspaceToContext,
    removeWorkspaceFromContext,
    
    // Configuração padrão
    defaultStatusConfig: DEFAULT_STATUS_CONFIG,
    
    // Aliases para compatibilidade com useWorkspaces
    workspaces: allWorkspaces,
    fetchWorkspaces: loadAllWorkspaces
  };

  return (
    <WorkspaceStatusContext.Provider value={value}>
      {children}
    </WorkspaceStatusContext.Provider>
  );
};

WorkspaceStatusProvider.propTypes = {
  children: PropTypes.node.isRequired,
};

export const useOptimizedStatusInfo = (statusId, workspaceId = null) => {
  const { getStatusInfo } = useWorkspaceStatus();
  
  return useMemo(() => {
    return getStatusInfo(statusId, workspaceId);
  }, [getStatusInfo, statusId, workspaceId]);
};

// Hook para usar o contexto
export const useWorkspaceStatus = () => {
  const context = useContext(WorkspaceStatusContext);
  if (!context) {
    throw new Error('useWorkspaceStatus deve ser usado dentro de WorkspaceStatusProvider');
  }
  return context;
};

// Hook de compatibilidade para substituir useWorkspaces
export const useWorkspaces = () => {
  const context = useContext(WorkspaceStatusContext);
  if (!context) {
    throw new Error('useWorkspaces deve ser usado dentro de WorkspaceStatusProvider');
  }
  
  // Retorna apenas as propriedades que eram usadas no useWorkspaces original
  return {
    workspaces: context.allWorkspaces,
    currentWorkspace: context.currentWorkspace,
    loading: context.loading,
    error: context.error,
    fetchWorkspaces: context.fetchWorkspaces,
    selectWorkspace: context.selectWorkspace,
    createWorkspace: context.createWorkspace,
    updateWorkspace: context.updateWorkspace,
    deleteWorkspace: context.deleteWorkspace,
    getCurrentStatusConfig: context.getCurrentStatusConfig,
    hasSelectedWorkspace: context.hasSelectedWorkspace,
  };
};

export default WorkspaceStatusContext; 