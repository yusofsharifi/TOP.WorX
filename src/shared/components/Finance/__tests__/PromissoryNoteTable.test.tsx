import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import { PromissoryNoteProvider } from '../context/PromissoryNoteContext';
import { PromissoryNoteTable } from '../PromissoryNoteTable';
import { PromissoryNote, Payment } from '../types';

const mockNotes: PromissoryNote[] = [
  {
    id: '1',
    paymentId: '1',
    number: 'PN-001',
    dueDate: new Date('2024-12-31'),
    status: 'PENDING',
    notes: 'Test note 1',
    createdAt: new Date(),
    updatedAt: new Date(),
  },
  {
    id: '2',
    paymentId: '2',
    number: 'PN-002',
    dueDate: new Date('2024-12-31'),
    status: 'PAID',
    notes: 'Test note 2',
    createdAt: new Date(),
    updatedAt: new Date(),
  },
];

const mockPayments: Payment[] = [
  {
    id: '1',
    partyId: '1',
    type: 'RECEIVABLE',
    amount: 1000,
    currency: 'USD',
    dueDate: new Date('2024-12-31'),
    status: 'PENDING',
    description: 'Test payment 1',
    reference: 'REF-001',
    notes: 'Test payment note 1',
    createdAt: new Date(),
    updatedAt: new Date(),
  },
  {
    id: '2',
    partyId: '2',
    type: 'PAYABLE',
    amount: 2000,
    currency: 'USD',
    dueDate: new Date('2024-12-31'),
    status: 'PAID',
    description: 'Test payment 2',
    reference: 'REF-002',
    notes: 'Test payment note 2',
    createdAt: new Date(),
    updatedAt: new Date(),
  },
];

describe('PromissoryNoteTable', () => {
  it('should render table with notes', () => {
    render(
      <PromissoryNoteProvider>
        <PromissoryNoteTable notes={mockNotes} payments={mockPayments} />
      </PromissoryNoteProvider>
    );

    expect(screen.getByText('PN-001')).toBeInTheDocument();
    expect(screen.getByText('PN-002')).toBeInTheDocument();
    expect(screen.getByText('REF-001')).toBeInTheDocument();
    expect(screen.getByText('REF-002')).toBeInTheDocument();
  });

  it('should display correct status colors', () => {
    render(
      <PromissoryNoteProvider>
        <PromissoryNoteTable notes={mockNotes} payments={mockPayments} />
      </PromissoryNoteProvider>
    );

    const pendingStatus = screen.getByText('PENDING');
    const paidStatus = screen.getByText('PAID');

    expect(pendingStatus).toHaveStyle({ backgroundColor: '#ff9800' });
    expect(paidStatus).toHaveStyle({ backgroundColor: '#4caf50' });
  });

  it('should handle note selection', () => {
    render(
      <PromissoryNoteProvider>
        <PromissoryNoteTable notes={mockNotes} payments={mockPayments} />
      </PromissoryNoteProvider>
    );

    const editButton = screen.getAllByTestId('EditIcon')[0];
    fireEvent.click(editButton);

    // Add your context-specific test here
    // For example, check if the context's selectedNote was updated
  });

  it('should handle payment selection', () => {
    render(
      <PromissoryNoteProvider>
        <PromissoryNoteTable notes={mockNotes} payments={mockPayments} />
      </PromissoryNoteProvider>
    );

    const paymentRef = screen.getByText('REF-001');
    fireEvent.click(paymentRef);

    // Add your context-specific test here
    // For example, check if the context's selectedPayment was updated
  });

  it('should display empty state when no notes are available', () => {
    render(
      <PromissoryNoteProvider>
        <PromissoryNoteTable notes={[]} payments={[]} />
      </PromissoryNoteProvider>
    );

    expect(screen.getByText('No promissory notes found')).toBeInTheDocument();
  });
}); 