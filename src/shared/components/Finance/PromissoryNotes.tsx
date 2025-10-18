import React from 'react';
import { Box, Button, Typography } from '@mui/material';
import { Add as AddIcon } from '@mui/icons-material';
import { useTranslation } from 'react-i18next';
import PromissoryNoteTable from './PromissoryNoteTable';
import PromissoryNoteForm from './PromissoryNoteForm';
import { PromissoryNote, Payment } from './types';

const PromissoryNotes: React.FC = () => {
  const { t } = useTranslation();
  const [selectedNote, setSelectedNote] = React.useState<PromissoryNote | null>(null);
  const [selectedPayment, setSelectedPayment] = React.useState<Payment | null>(null);
  const [isFormOpen, setIsFormOpen] = React.useState(false);

  const handleEdit = (note: PromissoryNote) => {
    setSelectedNote(note);
    setIsFormOpen(true);
  };

  const handleAdd = (payment: Payment) => {
    setSelectedPayment(payment);
    setIsFormOpen(true);
  };

  const handleCloseForm = () => {
    setSelectedNote(null);
    setSelectedPayment(null);
    setIsFormOpen(false);
  };

  const handleSubmit = async (data: Partial<PromissoryNote>) => {
    try {
      // TODO: Implement API call to save promissory note
      console.log('Saving promissory note:', data);
      handleCloseForm();
    } catch (error) {
      console.error('Error saving promissory note:', error);
    }
  };

  return (
    <Box>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 3 }}>
        <Typography variant="h5">{t('finance.promissoryNotes')}</Typography>
      </Box>

      <PromissoryNoteTable onEdit={handleEdit} onAdd={handleAdd} />

      <PromissoryNoteForm
        open={isFormOpen}
        onClose={handleCloseForm}
        onSubmit={handleSubmit}
        note={selectedNote}
        payment={selectedPayment}
      />
    </Box>
  );
};

export default PromissoryNotes; 