import React, { useCallback, useEffect } from 'react';
import { Box, Button, Typography, Snackbar, Alert } from '@mui/material';
import { useTranslation } from 'react-i18next';
import PromissoryNoteTable from './PromissoryNoteTable';
import PromissoryNoteForm from './PromissoryNoteForm';
import { usePromissoryNote } from './context/PromissoryNoteContext';
import * as api from '../api/accounts';

const PromissoryNoteManagement: React.FC = () => {
  const { t } = useTranslation();
  const {
    state,
    addNote,
    updateNote,
    deleteNote,
    setSelectedNote,
    setSelectedPayment,
    setFormOpen,
    setLoading,
    setError,
  } = usePromissoryNote();

  const fetchNotes = useCallback(async () => {
    try {
      setLoading(true);
      const response = await api.getPromissoryNotes();
      addNote(response);
    } catch (error) {
      setError(t('error.fetchNotes'));
    } finally {
      setLoading(false);
    }
  }, [addNote, setError, setLoading, t]);

  useEffect(() => {
    fetchNotes();
  }, [fetchNotes]);

  const handleAddNote = useCallback(
    (payment: Payment) => {
      setSelectedPayment(payment);
      setSelectedNote(null);
      setFormOpen(true);
    },
    [setSelectedPayment, setSelectedNote, setFormOpen]
  );

  const handleEditNote = useCallback(
    (note: PromissoryNote) => {
      setSelectedNote(note);
      setSelectedPayment(null);
      setFormOpen(true);
    },
    [setSelectedNote, setSelectedPayment, setFormOpen]
  );

  const handleDeleteNote = useCallback(
    async (id: string) => {
      try {
        setLoading(true);
        await api.deletePromissoryNote(id);
        deleteNote(id);
      } catch (error) {
        setError(t('error.deleteNote'));
      } finally {
        setLoading(false);
      }
    },
    [deleteNote, setError, setLoading, t]
  );

  const handleSubmitNote = useCallback(
    async (note: PromissoryNote) => {
      try {
        setLoading(true);
        if (note.id) {
          const updatedNote = await api.updatePromissoryNote(note);
          updateNote(updatedNote);
        } else {
          const newNote = await api.createPromissoryNote(note);
          addNote(newNote);
        }
        setFormOpen(false);
      } catch (error) {
        setError(t('error.saveNote'));
      } finally {
        setLoading(false);
      }
    },
    [addNote, updateNote, setError, setFormOpen, setLoading, t]
  );

  const handleCloseForm = useCallback(() => {
    setFormOpen(false);
    setSelectedNote(null);
    setSelectedPayment(null);
  }, [setFormOpen, setSelectedNote, setSelectedPayment]);

  return (
    <Box>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 2 }}>
        <Typography variant="h5">{t('finance.promissoryNotes')}</Typography>
      </Box>

      <PromissoryNoteTable
        notes={state.notes}
        loading={state.loading}
        onEdit={handleEditNote}
        onDelete={handleDeleteNote}
      />

      <PromissoryNoteForm
        open={state.isFormOpen}
        note={state.selectedNote}
        payment={state.selectedPayment}
        onClose={handleCloseForm}
        onSubmit={handleSubmitNote}
      />

      <Snackbar
        open={!!state.error}
        autoHideDuration={6000}
        onClose={() => setError(null)}
      >
        <Alert severity="error" onClose={() => setError(null)}>
          {state.error}
        </Alert>
      </Snackbar>
    </Box>
  );
};

export default PromissoryNoteManagement; 