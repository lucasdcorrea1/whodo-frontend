import React, { createContext, useContext, useReducer } from 'react';
import api from 'utils/api_kanban';

// Estado inicial para os cards
const initialState = {
  cards: [],
  unknownCards: [],
  isLoading: false,
  error: null,
  filters: {
    workspaceId: null,
    startDate: null,
    endDate: null,
    userId: null
  }
};

// Reducer para tratar as ações do contexto
const cardsReducer = (state, action) => {
  switch (action.type) {
    case 'FETCH_CARDS_START':
      return { ...state, isLoading: true, error: null };
    case 'FETCH_CARDS_SUCCESS':
      return { ...state, isLoading: false, cards: action.payload };
    case 'FETCH_UNKNOWN_CARDS_START':
      return { ...state, isLoading: true, error: null };
    case 'FETCH_UNKNOWN_CARDS_SUCCESS':
      return { ...state, isLoading: false, unknownCards: action.payload };
    case 'FETCH_UNKNOWN_CARDS_ERROR':
      return { ...state, isLoading: false, error: action.payload };
    case 'FETCH_CARDS_ERROR':
      return { ...state, isLoading: false, error: action.payload };
    case 'SET_CARDS':
      return { ...state, cards: action.payload };
    case 'CREATE_CARDS_START':
      return { ...state, isLoading: true, error: null };
    case 'CREATE_CARDS_SUCCESS':
      return { ...state, isLoading: false, cards: [...state.cards, action.payload] };
    case 'CREATE_CARDS_ERROR':
      return { ...state, isLoading: false, error: action.payload };
    case 'UPDATE_CARDS_START':
      return { ...state, isLoading: true, error: null };
    case 'UPDATE_CARDS_SUCCESS':
      // Atualiza o card específico na lista
      const updatedCards = state.cards.map(card => 
        card.id === action.payload.id ? action.payload : card
      );
      return { ...state, isLoading: false, cards: updatedCards };
    case 'UPDATE_CARDS_FAIL':
      return { ...state, isLoading: false, error: action.payload };
    case 'UPDATE_CARDS_ASSIGNMENT_START':
      return { ...state, isLoading: true, error: null };
    case 'UPDATE_CARDS_ASSIGNMENT_SUCCESS':
      return { ...state, isLoading: false };
    case 'UPDATE_CARDS_ASSIGNMENT_FAIL':
      return { ...state, isLoading: false, error: action.payload };
    case 'SET_FILTERS':
      return { ...state, filters: action.payload };
    default:
      return state;
  }
};

const CardsContext = createContext();

// Lazy initializer para carregar os cards do localStorage, se existirem
const init = (initialState) => {
  const storedCards = localStorage.getItem('cards');
  if (storedCards) {
    return { ...initialState, cards: JSON.parse(storedCards) };
  }
  return initialState;
};

export const CardsProvider = ({ children }) => {
  const [state, dispatch] = useReducer(cardsReducer, initialState, init);

  const formatDate = (date) => {
    return date.toISOString().split('T')[0];
  };

  const setFilters = (filters) => {
    const startDate = filters.startDate ? filters.startDate : null;
    const endDate = filters.endDate ? filters.endDate : null;
    dispatch({ type: 'SET_FILTERS', payload: { ...filters, startDate, endDate } });
    // fetchCards();
  };

  const createCard = async (card) => {
    dispatch({ type: 'CREATE_CARDS_START' });
    try {
      
      const response = await api.post(`/api/v1/tasks` ,{
        ...card
      });

      const cards = response.data;
      dispatch({ type: 'CREATE_CARDS_SUCCESS', payload: cards });

      return cards;
    } catch (error) {
      dispatch({ type: 'CREATE_CARDS_ERROR', payload: error.message });
    }
  };

  const fetchCards = async () => {
    dispatch({ type: 'FETCH_CARDS_START' });
    try {
      console.log('state.filters', state.filters);
      if (!state.filters.workspaceId) return;

      const params = new URLSearchParams();
      
      if (state.filters.workspaceId) params.append('workspaceId', state.filters.workspaceId);
      if (state.filters.startDate) params.append('startDate', formatDate(state.filters.startDate));
      if (state.filters.endDate) params.append('endDate', formatDate(state.filters.endDate));
      if (state.filters.userId) params.append('targetUserId', state.filters.userId);

      const queryString = params.toString();
      const url = `/api/v1/tasks${queryString ? `?${queryString}` : ''}`;
      
      const response = await api.get(url);
      const cards = response.data;
      dispatch({ type: 'FETCH_CARDS_SUCCESS', payload: cards });
    } catch (error) {
      dispatch({ type: 'FETCH_CARDS_ERROR', payload: error.message });
    }
  };

  const fetchUnknownCards = async () => {
    dispatch({ type: 'FETCH_UNKNOWN_CARDS_START' });
    try {
      const response = await api.get('/api/v1/tasks/workspaces?without_workspace=true');
      const cards = response.data;
      dispatch({ type: 'FETCH_UNKNOWN_CARDS_SUCCESS', payload: cards });
    } catch (error) {
      dispatch({ type: 'FETCH_UNKNOWN_CARDS_ERROR', payload: error.message });
    }
  };

  const updateCard = async (card) => {
    dispatch({ type: 'UPDATE_CARDS_START', payload: card });

    try {
      const response = await api.put(`/api/v1/tasks/${card.id}` , {
        ...card
      });
      const updatedCard = response.data;
      dispatch({ type: 'UPDATE_CARDS_SUCCESS', payload: updatedCard });
      return updatedCard;
    } catch (error) {
      dispatch({ type: 'UPDATE_CARDS_FAIL', payload: error.message });
      throw error;
    }
  };

  const updateCardAssignment = async (cardAssignment) => {
    dispatch({ type: 'UPDATE_CARDS_ASSIGNMENT_START' });
    try {
      const response = await api.post(`/api/v1/tasks/users`, cardAssignment);
      const cards = response.data;
      dispatch({ type: 'UPDATE_CARDS_ASSIGNMENT_SUCCESS', payload: cards });
      return cards;
    } catch (error) {
      dispatch({ type: 'UPDATE_CARDS_ASSIGNMENT_FAIL', payload: error.message });
      throw error;
    }
  };

  const updateCardCompany = async (cardAssignment) => {
    dispatch({ type: 'UPDATE_CARDS_ASSIGNMENT_START' });
    try {
      const response = await api.post(`/api/v1/tasks/users`, cardAssignment);
      const cards = response.data;
      dispatch({ type: 'UPDATE_CARDS_ASSIGNMENT_SUCCESS', payload: cards });
      return cards;
    } catch (error) {
      dispatch({ type: 'UPDATE_CARDS_ASSIGNMENT_FAIL', payload: error.message });
      throw error;
    }
  };

  return (
    <CardsContext.Provider value={{ state, setFilters, fetchCards, fetchUnknownCards, updateCard, createCard, updateCardAssignment }}>
      {children}
    </CardsContext.Provider>
  );
};

// Hook para consumir o contexto de Cards
export const useCards = () => useContext(CardsContext);
