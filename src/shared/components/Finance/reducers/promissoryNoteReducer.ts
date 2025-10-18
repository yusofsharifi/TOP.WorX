import { PromissoryNote, Payment } from '../types';

export type PromissoryNoteState = {
  notes: PromissoryNote[];
  selectedNote: PromissoryNote | null;
  selectedPayment: Payment | null;
  isFormOpen: boolean;
  loading: boolean;
  error: string | null;
};

export type PromissoryNoteAction =
  | { type: 'SET_NOTES'; payload: PromissoryNote[] }
  | { type: 'SET_SELECTED_NOTE'; payload: PromissoryNote | null }
  | { type: 'SET_SELECTED_PAYMENT'; payload: Payment | null }
  | { type: 'SET_FORM_OPEN'; payload: boolean }
  | { type: 'SET_LOADING'; payload: boolean }
  | { type: 'SET_ERROR'; payload: string | null }
  | { type: 'ADD_NOTE'; payload: PromissoryNote }
  | { type: 'UPDATE_NOTE'; payload: PromissoryNote }
  | { type: 'DELETE_NOTE'; payload: string };

export const initialState: PromissoryNoteState = {
  notes: [],
  selectedNote: null,
  selectedPayment: null,
  isFormOpen: false,
  loading: false,
  error: null,
};

export const promissoryNoteReducer = (
  state: PromissoryNoteState,
  action: PromissoryNoteAction
): PromissoryNoteState => {
  switch (action.type) {
    case 'SET_NOTES':
      return { ...state, notes: action.payload };
    case 'SET_SELECTED_NOTE':
      return { ...state, selectedNote: action.payload };
    case 'SET_SELECTED_PAYMENT':
      return { ...state, selectedPayment: action.payload };
    case 'SET_FORM_OPEN':
      return { ...state, isFormOpen: action.payload };
    case 'SET_LOADING':
      return { ...state, loading: action.payload };
    case 'SET_ERROR':
      return { ...state, error: action.payload };
    case 'ADD_NOTE':
      return { ...state, notes: [...state.notes, action.payload] };
    case 'UPDATE_NOTE':
      return {
        ...state,
        notes: state.notes.map((note) =>
          note.id === action.payload.id ? action.payload : note
        ),
      };
    case 'DELETE_NOTE':
      return {
        ...state,
        notes: state.notes.filter((note) => note.id !== action.payload),
      };
    default:
      return state;
  }
}; 