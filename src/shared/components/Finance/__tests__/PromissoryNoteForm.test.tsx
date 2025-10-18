import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
import { AdapterDateFns } from '@mui/x-date-pickers/AdapterDateFns';
import PromissoryNoteForm from '../PromissoryNoteForm';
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

const Wrapper: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <LocalizationProvider dateAdapter={AdapterDateFns}>
    {children}
  </LocalizationProvider>
);

describe('PromissoryNoteForm', () => {
  const onSubmit = jest.fn();
  const onClose = jest.fn();

  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('renders add form correctly', () => {
    render(
      <Wrapper>
        <PromissoryNoteForm
          open={true}
          onClose={onClose}
          onSubmit={onSubmit}
        />
      </Wrapper>
    );

    expect(screen.getByText('finance.addPromissoryNote')).toBeInTheDocument();
    expect(screen.getByLabelText('finance.promissoryNoteNumber')).toBeInTheDocument();
    expect(screen.getByLabelText('finance.dueDate')).toBeInTheDocument();
    expect(screen.getByLabelText('finance.status')).toBeInTheDocument();
    expect(screen.getByLabelText('common.notes')).toBeInTheDocument();
  });

  it('renders edit form correctly', () => {
    render(
      <Wrapper>
        <PromissoryNoteForm
          open={true}
          onClose={onClose}
          onSubmit={onSubmit}
          note={mockNote}
        />
      </Wrapper>
    );

    expect(screen.getByText('finance.editPromissoryNote')).toBeInTheDocument();
    expect(screen.getByDisplayValue('PN-001')).toBeInTheDocument();
    expect(screen.getByDisplayValue('Test note')).toBeInTheDocument();
  });

  it('validates required fields', async () => {
    render(
      <Wrapper>
        <PromissoryNoteForm
          open={true}
          onClose={onClose}
          onSubmit={onSubmit}
        />
      </Wrapper>
    );

    fireEvent.click(screen.getByText('common.save'));

    await waitFor(() => {
      expect(screen.getByText('finance.errors.required')).toBeInTheDocument();
    });
  });

  it('submits form with valid data', async () => {
    render(
      <Wrapper>
        <PromissoryNoteForm
          open={true}
          onClose={onClose}
          onSubmit={onSubmit}
          payment={mockPayment}
        />
      </Wrapper>
    );

    fireEvent.change(screen.getByLabelText('finance.promissoryNoteNumber'), {
      target: { value: 'PN-002' },
    });

    fireEvent.click(screen.getByText('common.save'));

    await waitFor(() => {
      expect(onSubmit).toHaveBeenCalledWith(
        expect.objectContaining({
          number: 'PN-002',
          paymentId: '1',
        })
      );
    });
  });

  it('handles loading state', () => {
    render(
      <Wrapper>
        <PromissoryNoteForm
          open={true}
          onClose={onClose}
          onSubmit={onSubmit}
          loading={true}
        />
      </Wrapper>
    );

    expect(screen.getByText('common.saving')).toBeInTheDocument();
    expect(screen.getByLabelText('finance.promissoryNoteNumber')).toBeDisabled();
  });

  it('displays error message', () => {
    const error = 'Test error message';
    render(
      <Wrapper>
        <PromissoryNoteForm
          open={true}
          onClose={onClose}
          onSubmit={onSubmit}
          error={error}
        />
      </Wrapper>
    );

    expect(screen.getByText(error)).toBeInTheDocument();
  });
}); 