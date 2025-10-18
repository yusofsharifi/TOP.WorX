import React, { createContext, useContext, useReducer } from 'react';
import {
  promissoryNoteReducer,
  initialState,
  PromissoryNoteState,
  PromissoryNoteAction,
} from '../reducers/promissoryNoteReducer';
import { PromissoryNote, Payment } from '../types';

interface PromissoryNoteContextType {
  state: PromissoryNoteState;
  dispatch: React.Dispatch<PromissoryNoteAction>;
  addNote: (note: PromissoryNote) => void;
  updateNote: (note: PromissoryNote) => void;
  deleteNote: (id: string) => void;
  setSelectedNote: (note: PromissoryNote | null) => void;
  setSelectedPayment: (payment: Payment | null) => void;
  setFormOpen: (isOpen: boolean) => void;
  setLoading: (loading: boolean) => void;
  setError: (error: string | null) => void;
}

const PromissoryNoteContext = createContext<PromissoryNoteContextType | undefined>(
  undefined
);

export const PromissoryNoteProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [state, dispatch] = useReducer(promissoryNoteReducer, initialState);

  const addNote = (note: PromissoryNote) => {
    dispatch({ type: 'ADD_NOTE', payload: note });
  };

  const updateNote = (note: PromissoryNote) => {
    dispatch({ type: 'UPDATE_NOTE', payload: note });
  };

  const deleteNote = (id: string) => {
    dispatch({ type: 'DELETE_NOTE', payload: id });
  };

  const setSelectedNote = (note: PromissoryNote | null) => {
    dispatch({ type: 'SET_SELECTED_NOTE', payload: note });
  };

  const setSelectedPayment = (payment: Payment | null) => {
    dispatch({ type: 'SET_SELECTED_PAYMENT', payload: payment });
  };

  const setFormOpen = (isOpen: boolean) => {
    dispatch({ type: 'SET_FORM_OPEN', payload: isOpen });
  };

  const setLoading = (loading: boolean) => {
    dispatch({ type: 'SET_LOADING', payload: loading });
  };

  const setError = (error: string | null) => {
    dispatch({ type: 'SET_ERROR', payload: error });
  };

  return (
    <PromissoryNoteContext.Provider
      value={{
        state,
        dispatch,
        addNote,
        updateNote,
        deleteNote,
        setSelectedNote,
        setSelectedPayment,
        setFormOpen,
        setLoading,
        setError,
      }}
    >
      {children}
    </PromissoryNoteContext.Provider>
  );
};

export const usePromissoryNote = () => {
  const context = useContext(PromissoryNoteContext);
  if (context === undefined) {
    throw new Error(
      'usePromissoryNote must be used within a PromissoryNoteProvider'
    );
  }
  return context;
}; 