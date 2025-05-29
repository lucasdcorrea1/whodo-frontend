import { useMemo } from 'react';

// Funções de ordenação específicas para cada tipo
const sortFunctions = {
  // Ordenações básicas
  title: (a, b, order = 'asc') => {
    const result = a.title.localeCompare(b.title);
    return order === 'desc' ? -result : result;
  },
  
  priority: (a, b, order = 'asc') => {
    const result = a.priority - b.priority;
    return order === 'desc' ? -result : result;
  },
  
  status: (a, b, order = 'asc') => {
    const statusOrder = { 'todo': 1, 'in_progress': 2, 'done': 3 };
    const result = (statusOrder[a.status] || 0) - (statusOrder[b.status] || 0);
    return order === 'desc' ? -result : result;
  },
  
  estimatedDelivery: (a, b, order = 'asc') => {
    const dateA = new Date(a.estimatedDelivery || 0);
    const dateB = new Date(b.estimatedDelivery || 0);
    const result = dateA - dateB;
    return order === 'desc' ? -result : result;
  },
  
  startDate: (a, b, order = 'asc') => {
    const dateA = new Date(a.startDate || 0);
    const dateB = new Date(b.startDate || 0);
    const result = dateA - dateB;
    return order === 'desc' ? -result : result;
  },
  
  createdAt: (a, b, order = 'asc') => {
    const dateA = new Date(a.createdAt || 0);
    const dateB = new Date(b.createdAt || 0);
    const result = dateA - dateB;
    return order === 'desc' ? -result : result;
  },
  
  totalTrackedTime: (a, b, order = 'asc') => {
    const result = (a.totalTrackedTime || 0) - (b.totalTrackedTime || 0);
    return order === 'desc' ? -result : result;
  },
  
  // Ordenações específicas para visualizações
  kanbanWeekly: (a, b, order = 'asc') => {
    // Para Kanban semanal: prioridade > data de entrega > título
    const priorityDiff = a.priority - b.priority;
    if (priorityDiff !== 0) return order === 'desc' ? -priorityDiff : priorityDiff;
    
    const deliveryDiff = new Date(a.estimatedDelivery || 0) - new Date(b.estimatedDelivery || 0);
    if (deliveryDiff !== 0) return order === 'desc' ? -deliveryDiff : deliveryDiff;
    
    const titleResult = a.title.localeCompare(b.title);
    return order === 'desc' ? -titleResult : titleResult;
  },
  
  kanbanStatus: (a, b, order = 'asc') => {
    // Para Kanban por status: prioridade > data de criação > título
    const priorityDiff = a.priority - b.priority;
    if (priorityDiff !== 0) return order === 'desc' ? -priorityDiff : priorityDiff;
    
    const createdDiff = new Date(a.createdAt || 0) - new Date(b.createdAt || 0);
    if (createdDiff !== 0) return order === 'desc' ? -createdDiff : createdDiff;
    
    const titleResult = a.title.localeCompare(b.title);
    return order === 'desc' ? -titleResult : titleResult;
  },
  
  taskList: (a, b, order = 'asc') => {
    // Para lista de tarefas: data de entrega > prioridade > título
    const deliveryDiff = new Date(a.estimatedDelivery || 0) - new Date(b.estimatedDelivery || 0);
    if (deliveryDiff !== 0) return order === 'desc' ? -deliveryDiff : deliveryDiff;
    
    const priorityDiff = a.priority - b.priority;
    if (priorityDiff !== 0) return order === 'desc' ? -priorityDiff : priorityDiff;
    
    const titleResult = a.title.localeCompare(b.title);
    return order === 'desc' ? -titleResult : titleResult;
  }
};

// Configurações de ordenação padrão para cada visualização
const defaultSortConfigs = {
  taskList: { sortBy: 'estimatedDelivery', order: 'asc' },
  kanbanWeekly: { sortBy: 'kanbanWeekly', order: 'asc' },
  kanbanStatus: { sortBy: 'kanbanStatus', order: 'asc' },
  calendar: { sortBy: 'startDate', order: 'asc' }
};

/**
 * Função utilitária para ordenação de tarefas (NÃO é um hook)
 * Pode ser usada dentro de useMemo, useEffect, callbacks, etc.
 * @param {Array} tasks - Array de tarefas para ordenar
 * @param {string} viewType - Tipo da visualização ('taskList', 'kanbanWeekly', 'kanbanStatus', 'calendar')
 * @param {Object} customSort - Configuração personalizada de ordenação { sortBy, order }
 * @param {Object} customSortFunctions - Funções de ordenação personalizadas
 * @returns {Array} - Array de tarefas ordenadas
 */
 const sortTasks = (
  tasks, 
  viewType = 'taskList', 
  customSort = null, 
  customSortFunctions = {}
) => {
  // Primeira linha de defesa: garantir que temos um array válido
  let safeTasks;
  try {
    if (!tasks) {
      safeTasks = [];
    } else if (Array.isArray(tasks)) {
      safeTasks = tasks;
    } else {
      console.warn('sortTasks: tasks não é um array:', { tasks, type: typeof tasks, viewType });
      safeTasks = [];
    }
  } catch (error) {
    console.error('sortTasks: Erro ao verificar tasks:', error);
    safeTasks = [];
  }
  
  // Segunda linha de defesa: verificar se o array não está vazio
  if (safeTasks.length === 0) {
    return [];
  }
  
  try {
    // Combina funções padrão com personalizadas
    const allSortFunctions = { ...sortFunctions, ...customSortFunctions };
    
    // Usa ordenação personalizada ou padrão da visualização
    const sortConfig = customSort || defaultSortConfigs[viewType] || defaultSortConfigs.taskList;
    const { sortBy, order } = sortConfig;
    
    // Verifica se a função de ordenação existe
    if (!allSortFunctions[sortBy]) {
      console.warn(`Função de ordenação '${sortBy}' não encontrada. Usando ordenação padrão.`);
      return [...safeTasks]; // Clona o array mesmo sem ordenação
    }
    
    // Terceira linha de defesa: tentar clonar e ordenar com try/catch
    return [...safeTasks].sort((a, b) => {
      try {
        return allSortFunctions[sortBy](a, b, order);
      } catch (sortError) {
        console.error('Erro durante ordenação:', sortError);
        return 0; // Mantém ordem original em caso de erro
      }
    });
  } catch (error) {
    console.error('sortTasks: Erro durante processamento:', error);
    // Em caso de qualquer erro, retorna o array original clonado ou array vazio
    return Array.isArray(safeTasks) ? [...safeTasks] : [];
  }
};

/**
 * Hook para ordenação de tarefas baseado no tipo de visualização
 * @param {Array} tasks - Array de tarefas para ordenar
 * @param {string} viewType - Tipo da visualização ('taskList', 'kanbanWeekly', 'kanbanStatus', 'calendar')
 * @param {Object} customSort - Configuração personalizada de ordenação { sortBy, order }
 * @param {Array} customSortFunctions - Funções de ordenação personalizadas
 * @returns {Array} - Array de tarefas ordenadas
 */
export const useSortedTasks = (
  tasks, 
  viewType = 'taskList', 
  customSort = null, 
  customSortFunctions = {}
) => {
  // Normalizar todas as dependências para garantir que nunca sejam undefined
  const normalizedTasks = tasks || [];
  const normalizedViewType = viewType || 'taskList';
  const normalizedCustomSort = customSort || null;
  const normalizedCustomSortFunctions = customSortFunctions || {};

  const sortedTasks = useMemo(() => {
    return sortTasks(normalizedTasks, normalizedViewType, normalizedCustomSort, normalizedCustomSortFunctions);
  }, [normalizedTasks, normalizedViewType, normalizedCustomSort, normalizedCustomSortFunctions]);
  
  return sortedTasks;
};

/**
 * Hook para múltiplas ordenações (ordenação secundária, terciária, etc.)
 * @param {Array} tasks - Array de tarefas para ordenar
 * @param {Array} sortConfigs - Array de configurações de ordenação [{ sortBy, order }, ...]
 * @param {Object} customSortFunctions - Funções de ordenação personalizadas
 * @returns {Array} - Array de tarefas ordenadas
 */
export const useMultiSortedTasks = (tasks, sortConfigs = [], customSortFunctions = {}) => {
  // Normalizar todas as dependências para garantir que nunca sejam undefined
  const normalizedTasks = tasks || [];
  const normalizedSortConfigs = sortConfigs || [];
  const normalizedCustomSortFunctions = customSortFunctions || {};

  const sortedTasks = useMemo(() => {
    // Verificar se tasks é um array válido e se há configurações de ordenação
    if (!normalizedTasks || !Array.isArray(normalizedTasks) || normalizedTasks.length === 0 || normalizedSortConfigs.length === 0) {
      return Array.isArray(normalizedTasks) ? normalizedTasks : [];
    }
    
    const allSortFunctions = { ...sortFunctions, ...normalizedCustomSortFunctions };
    
    return [...normalizedTasks].sort((a, b) => {
      for (const config of normalizedSortConfigs) {
        const { sortBy, order } = config;
        
        if (!allSortFunctions[sortBy]) continue;
        
        const result = allSortFunctions[sortBy](a, b, order);
        if (result !== 0) return result;
      }
      return 0;
    });
  }, [normalizedTasks, normalizedSortConfigs, normalizedCustomSortFunctions]);
  
  return sortedTasks;
};

// Exporta as funções de ordenação para uso externo se necessário
export { sortFunctions, defaultSortConfigs, sortTasks };
export default useSortedTasks; 