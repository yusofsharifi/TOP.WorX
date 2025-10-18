import React, { useMemo, useCallback } from 'react';
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  TextField,
  MenuItem,
  Grid,
  FormControl,
  InputLabel,
  Select,
  Box,
  Alert,
} from '@mui/material';
import { DatePicker } from '@mui/x-date-pickers/DatePicker';
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
import { AdapterDateFns } from '@mui/x-date-pickers/AdapterDateFns';
import { useTranslation } from 'react-i18next';
import { PromissoryNote, Payment } from './types';
import { useForm, Controller } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import * as yup from 'yup';

interface PromissoryNoteFormProps {
  open: boolean;
  onClose: () => void;
  onSubmit: (note: PromissoryNote) => void;
  note?: PromissoryNote;
  payment?: Payment;
  loading?: boolean;
  error?: string | null;
}

const schema = yup.object().shape({
  number: yup.string().required('finance.errors.required'),
  dueDate: yup.date().required('finance.errors.required'),
  status: yup.string().required('finance.errors.required'),
  notes: yup.string(),
});

const PromissoryNoteForm: React.FC<PromissoryNoteFormProps> = ({
  open,
  onClose,
  onSubmit,
  note,
  payment,
  loading,
  error,
}) => {
  const { t } = useTranslation();

  const defaultValues = useMemo(() => ({
    number: note?.number || '',
    dueDate: note?.dueDate || payment?.dueDate || new Date(),
    status: note?.status || 'PENDING',
    notes: note?.notes || '',
  }), [note, payment]);

  const {
    control,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm({
    defaultValues,
    resolver: yupResolver(schema),
  });

  React.useEffect(() => {
    reset(defaultValues);
  }, [defaultValues, reset]);

  const handleFormSubmit = useCallback((data: any) => {
    onSubmit({
      id: note?.id || '',
      paymentId: note?.paymentId || payment?.id || '',
      number: data.number,
      dueDate: data.dueDate,
      status: data.status,
      notes: data.notes || '',
      createdAt: note?.createdAt || new Date(),
      updatedAt: new Date(),
    });
  }, [note, payment, onSubmit]);

  const handleClose = useCallback(() => {
    reset();
    onClose();
  }, [reset, onClose]);

  return (
    <Dialog open={open} onClose={handleClose} maxWidth="sm" fullWidth>
      <DialogTitle>
        {note ? t('finance.editPromissoryNote') : t('finance.addPromissoryNote')}
      </DialogTitle>
      <form onSubmit={handleSubmit(handleFormSubmit)}>
        <DialogContent>
          <Grid container spacing={2}>
            <Grid item xs={12}>
              <Controller
                name="number"
                control={control}
                render={({ field }) => (
                  <TextField
                    {...field}
                    fullWidth
                    label={t('finance.promissoryNoteNumber')}
                    error={!!errors.number}
                    helperText={errors.number && t(errors.number.message)}
                    disabled={loading}
                  />
                )}
              />
            </Grid>
            <Grid item xs={12}>
              <Controller
                name="dueDate"
                control={control}
                render={({ field }) => (
                  <LocalizationProvider dateAdapter={AdapterDateFns}>
                    <DatePicker
                      {...field}
                      label={t('finance.dueDate')}
                      renderInput={(params) => (
                        <TextField
                          {...params}
                          fullWidth
                          error={!!errors.dueDate}
                          helperText={errors.dueDate && t(errors.dueDate.message)}
                          disabled={loading}
                        />
                      )}
                    />
                  </LocalizationProvider>
                )}
              />
            </Grid>
            <Grid item xs={12}>
              <Controller
                name="status"
                control={control}
                render={({ field }) => (
                  <FormControl fullWidth error={!!errors.status}>
                    <InputLabel>{t('finance.status')}</InputLabel>
                    <Select
                      {...field}
                      label={t('finance.status')}
                      disabled={loading}
                    >
                      <MenuItem value="PENDING">
                        {t('finance.status.pending')}
                      </MenuItem>
                      <MenuItem value="PAID">{t('finance.status.paid')}</MenuItem>
                      <MenuItem value="OVERDUE">
                        {t('finance.status.overdue')}
                      </MenuItem>
                      <MenuItem value="CANCELLED">
                        {t('finance.status.cancelled')}
                      </MenuItem>
                    </Select>
                    {errors.status && (
                      <Box sx={{ color: 'error.main', mt: 1 }}>
                        {t(errors.status.message)}
                      </Box>
                    )}
                  </FormControl>
                )}
              />
            </Grid>
            <Grid item xs={12}>
              <Controller
                name="notes"
                control={control}
                render={({ field }) => (
                  <TextField
                    {...field}
                    fullWidth
                    label={t('common.notes')}
                    multiline
                    rows={4}
                    disabled={loading}
                  />
                )}
              />
            </Grid>
          </Grid>
          {error && (
            <Box mt={2}>
              <Alert severity="error">{error}</Alert>
            </Box>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={handleClose} disabled={loading}>
            {t('common.cancel')}
          </Button>
          <Button
            type="submit"
            variant="contained"
            color="primary"
            disabled={loading}
          >
            {loading ? t('common.saving') : t('common.save')}
          </Button>
        </DialogActions>
      </form>
    </Dialog>
  );
};

export default React.memo(PromissoryNoteForm); 