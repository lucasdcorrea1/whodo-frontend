import { useState, useEffect } from 'react';

// Configuração padrão dos status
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
  review: {
    label: 'Em Revisão',
    color: '#2196f3',
    backgroundColor: '#e3f2fd',
    order: 2
  },
  done: {
    label: 'Concluído',
    color: '#4caf50',
    backgroundColor: '#e8f5e8',
    order: 3
  }
};

const STORAGE_KEY = 'kanban_status_config';

export const useStatusConfig = () => {
  const [statusConfig, setStatusConfig] = useState(DEFAULT_STATUS_CONFIG);

  // Carrega configuração do localStorage na inicialização
  useEffect(() => {
    try {
      const savedConfig = localStorage.getItem(STORAGE_KEY);
      if (savedConfig) {
        const parsedConfig = JSON.parse(savedConfig);
        setStatusConfig(parsedConfig);
      }
    } catch (error) {
      console.error('Erro ao carregar configuração de status:', error);
      // Se houver erro, usa a configuração padrão
      setStatusConfig(DEFAULT_STATUS_CONFIG);
    }
  }, []);

  // Salva configuração no localStorage
  const saveStatusConfig = (newConfig) => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(newConfig));
      setStatusConfig(newConfig);
    } catch (error) {
      console.error('Erro ao salvar configuração de status:', error);
    }
  };

  // Reseta para configuração padrão
  const resetToDefault = () => {
    localStorage.removeItem(STORAGE_KEY);
    setStatusConfig(DEFAULT_STATUS_CONFIG);
  };

  // Obtém status ordenados
  const getOrderedStatuses = () => {
    return Object.entries(statusConfig).sort(
      ([, a], [, b]) => (a.order || 0) - (b.order || 0)
    );
  };

  // Obtém apenas os IDs dos status na ordem correta
  const getStatusOrder = () => {
    return getOrderedStatuses().map(([statusId]) => statusId);
  };

  // Verifica se um status existe
  const hasStatus = (statusId) => {
    return statusId in statusConfig;
  };

  // Obtém configuração de um status específico
  const getStatusConfig = (statusId) => {
    return statusConfig[statusId] || null;
  };

  return {
    statusConfig,
    saveStatusConfig,
    resetToDefault,
    getOrderedStatuses,
    getStatusOrder,
    hasStatus,
    getStatusConfig
  };
}; 