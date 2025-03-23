import React, { createContext, useContext, useReducer } from 'react';
import api from 'utils/api_kanban';

// Estado inicial para os cards
const initialState = {
  cards: [],
  isLoading: false,
  error: null,
};

// Reducer para tratar as ações do contexto
const cardsReducer = (state, action) => {
  switch (action.type) {
    case 'FETCH_CARDS_START':
      return { ...state, isLoading: true, error: null };
    case 'FETCH_CARDS_SUCCESS':
      return { ...state, isLoading: false, cards: action.payload };
    case 'FETCH_CARDS_ERROR':
      return { ...state, isLoading: false, error: action.payload };
    case 'SET_CARDS':
      return { ...state, cards: action.payload };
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

  const createCard = async (card) => {
    dispatch({ type: 'CREATE_CARDS_START' });
    try {
      // Exemplo: endpoint que suporta query params para filtrar pelo projectId
      const response = await api.post(`/api/v1/cards` ,{
        ...card
      });
      const cards = response.data;
      dispatch({ type: 'CREATE_CARDS_SUCCESS', payload: cards });
      // Persiste no localStorage
      // localStorage.setItem('cards', JSON.stringify(cards));
    } catch (error) {
      dispatch({ type: 'CREATE_CARDS_ERROR', payload: error.message });
    }
  };
  // Função para buscar os cards filtrados por projectId
  const fetchCards = async (projectId) => {
    dispatch({ type: 'FETCH_CARDS_START' });
    try {
      // Exemplo: endpoint que suporta query params para filtrar pelo projectId
      const response = await api.get(`/api/v1/cards?projectId=${projectId}`);
      const cards = response.data;
      dispatch({ type: 'FETCH_CARDS_SUCCESS', payload: cards });
      // Persiste no localStorage
      // localStorage.setItem('cards', JSON.stringify(cards));
    } catch (error) {
      dispatch({ type: 'FETCH_CARDS_ERROR', payload: error.message });
    }
  };

  // Função para atualizar os cards manualmente (caso necessário)
  const updateCard = async (card) => {
    dispatch({ type: 'UPDATE_CARDS_START', payload: card });

    try {
      // Exemplo: endpoint que suporta query params para filtrar pelo projectId
      const response = await api.put(`/api/v1/cards/${card.id}` , {
        ...card
      });
      const cards = response.data;
      dispatch({ type: 'UPDATE_CARDS_SUCCESS', payload: cards });
      // Persiste no localStorage
      // localStorage.UPDATEItem('cards', JSON.stringify(cards));
    } catch (error) {
      dispatch({ type: 'UPDATE_CARDS_FAIL', payload: error.message });
    }
  };

  return (
    <CardsContext.Provider value={{ state, fetchCards, updateCard, createCard }}>
      {children}
    </CardsContext.Provider>
  );
};

// Hook para consumir o contexto de Cards
export const useCards = () => useContext(CardsContext);
