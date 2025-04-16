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
      
      const response = await api.post(`/api/v1/cards` ,{
        ...card
      });

      const cards = response.data;
      dispatch({ type: 'CREATE_CARDS_SUCCESS', payload: cards });

      return cards;
    } catch (error) {
      dispatch({ type: 'CREATE_CARDS_ERROR', payload: error.message });
    }
  };

  const fetchCards = async (companyId) => {
    dispatch({ type: 'FETCH_CARDS_START' });
    try {
      const response = await api.get(`/api/v1/cards${companyId ? `?companyId=${companyId}` :  ''}`);
      const cards = response.data;
      dispatch({ type: 'FETCH_CARDS_SUCCESS', payload: cards });
    } catch (error) {
      dispatch({ type: 'FETCH_CARDS_ERROR', payload: error.message });
    }
  };

  const updateCard = async (card) => {
    dispatch({ type: 'UPDATE_CARDS_START', payload: card });

    try {
      const response = await api.put(`/api/v1/cards/${card.id}` , {
        ...card
      });
      const cards = response.data;
      dispatch({ type: 'UPDATE_CARDS_SUCCESS', payload: cards });
    } catch (error) {
      dispatch({ type: 'UPDATE_CARDS_FAIL', payload: error.message });
    }
  };


  const updateCardAssignment = async (cardAssignment) => {
    dispatch({ type: 'UPDATE_CARDS_ASSIGNMENT_START' });
    try {
      const response = await api.post(`/api/v1/cards/users`, cardAssignment);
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
      const response = await api.post(`/api/v1/cards/users`, cardAssignment);
      const cards = response.data;
      dispatch({ type: 'UPDATE_CARDS_ASSIGNMENT_SUCCESS', payload: cards });
      return cards;
    } catch (error) {
      dispatch({ type: 'UPDATE_CARDS_ASSIGNMENT_FAIL', payload: error.message });
      throw error;
    }
  };


  return (
    <CardsContext.Provider value={{ state, fetchCards, updateCard, createCard, updateCardAssignment }}>
      {children}
    </CardsContext.Provider>
  );
};

// Hook para consumir o contexto de Cards
export const useCards = () => useContext(CardsContext);
