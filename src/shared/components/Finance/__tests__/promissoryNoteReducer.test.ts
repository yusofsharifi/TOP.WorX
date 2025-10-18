import { promissoryNoteReducer, initialState } from '../reducers/promissoryNoteReducer';
import { PromissoryNote, Payment } from '../types';

const mockNote: PromissoryNote = {
  id: '1',
  paymentId: '1',
  number: 'PN-001',
  dueDate: new Date('2024-12-31'),
  status: 'PENDING',
  notes: 'Test note',
  createdAt: new Date(),
  updatedAt: new Date(),
};

const mockPayment: Payment = {
  id: '1',
  partyId: '1',
  type: 'RECEIVABLE',
  amount: 1000,
  currency: 'USD',
  dueDate: new Date('2024-12-31'),
  status: 'PENDING',
  description: 'Test payment',
  reference: 'REF-001',
  notes: 'Test payment note',
  createdAt: new Date(),
  updatedAt: new Date(),
};

describe('promissoryNoteReducer', () => {
  it('should handle SET_NOTES', () => {
    const action = {
      type: 'SET_NOTES',
      payload: [mockNote],
    };

    const state = promissoryNoteReducer(initialState, action);
    expect(state.notes).toEqual([mockNote]);
  });

  it('should handle SET_SELECTED_NOTE', () => {
    const action = {
      type: 'SET_SELECTED_NOTE',
      payload: mockNote,
    };

    const state = promissoryNoteReducer(initialState, action);
    expect(state.selectedNote).toEqual(mockNote);
  });

  it('should handle SET_SELECTED_PAYMENT', () => {
    const action = {
      type: 'SET_SELECTED_PAYMENT',
      payload: mockPayment,
    };

    const state = promissoryNoteReducer(initialState, action);
    expect(state.selectedPayment).toEqual(mockPayment);
  });

  it('should handle SET_FORM_OPEN', () => {
    const action = {
      type: 'SET_FORM_OPEN',
      payload: true,
    };

    const state = promissoryNoteReducer(initialState, action);
    expect(state.isFormOpen).toBe(true);
  });

  it('should handle SET_LOADING', () => {
    const action = {
      type: 'SET_LOADING',
      payload: true,
    };

    const state = promissoryNoteReducer(initialState, action);
    expect(state.loading).toBe(true);
  });

  it('should handle SET_ERROR', () => {
    const error = 'Test error';
    const action = {
      type: 'SET_ERROR',
      payload: error,
    };

    const state = promissoryNoteReducer(initialState, action);
    expect(state.error).toBe(error);
  });

  it('should handle ADD_NOTE', () => {
    const action = {
      type: 'ADD_NOTE',
      payload: mockNote,
    };

    const state = promissoryNoteReducer(initialState, action);
    expect(state.notes).toEqual([mockNote]);
  });

  it('should handle UPDATE_NOTE', () => {
    const updatedNote = {
      ...mockNote,
      number: 'PN-002',
    };

    const action = {
      type: 'UPDATE_NOTE',
      payload: updatedNote,
    };

    const state = promissoryNoteReducer(
      { ...initialState, notes: [mockNote] },
      action
    );
    expect(state.notes).toEqual([updatedNote]);
  });

  it('should handle DELETE_NOTE', () => {
    const action = {
      type: 'DELETE_NOTE',
      payload: '1',
    };

    const state = promissoryNoteReducer(
      { ...initialState, notes: [mockNote] },
      action
    );
    expect(state.notes).toEqual([]);
  });

  it('should return initial state for unknown action', () => {
    const action = {
      type: 'UNKNOWN_ACTION',
      payload: null,
    };

    const state = promissoryNoteReducer(initialState, action);
    expect(state).toEqual(initialState);
  });
}); 