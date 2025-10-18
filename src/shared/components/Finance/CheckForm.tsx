import React from 'react';
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  TextField,
  Grid,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Box,
} from '@mui/material';
import { DatePicker } from '@mui/x-date-pickers/DatePicker';
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
import { AdapterDateFns } from '@mui/x-date-pickers/AdapterDateFns';
import { useTranslation } from 'react-i18next';
import { Check, PaymentStatus, Payment } from './types';

interface CheckFormProps {
  open: boolean;
  check: Check | null;
  payment: Payment | null;
  onClose: () => void;
  onSubmit: (check: Partial<Check>) => void;
}

const CheckForm: React.FC<CheckFormProps> = ({
  open,
  check,
  payment,
  onClose,
  onSubmit,
}) => {
  const { t } = useTranslation();
  const [formData, setFormData] = React.useState<Partial<Check>>({
    status: PaymentStatus.PENDING,
    issueDate: new Date().toISOString(),
    dueDate: new Date().toISOString(),
  });

  React.useEffect(() => {
    if (check) {
      setFormData(check);
    } else if (payment) {
      setFormData({
        paymentId: payment.id,
        status: PaymentStatus.PENDING,
        issueDate: new Date().toISOString(),
        dueDate: payment.dueDate,
      });
    } else {
      setFormData({
        status: PaymentStatus.PENDING,
        issueDate: new Date().toISOString(),
        dueDate: new Date().toISOString(),
      });
    }
  }, [check, payment]);

  const handleSubmit = () => {
    onSubmit(formData);
    onClose();
  };

  return (
    <Dialog open={open} onClose={onClose} maxWidth="md" fullWidth>
      <DialogTitle>
        {check ? t('action.editCheck') : t('action.addCheck')}
      </DialogTitle>
      <DialogContent>
        <Box sx={{ mt: 2 }}>
          <Grid container spacing={2}>
            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                label={t('finance.checkNumber')}
                value={formData.number || ''}
                onChange={(e) =>
                  setFormData({ ...formData, number: e.target.value })
                }
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                label={t('finance.bank')}
                value={formData.bank || ''}
                onChange={(e) =>
                  setFormData({ ...formData, bank: e.target.value })
                }
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                label={t('finance.branch')}
                value={formData.branch || ''}
                onChange={(e) =>
                  setFormData({ ...formData, branch: e.target.value })
                }
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                label={t('finance.account')}
                value={formData.account || ''}
                onChange={(e) =>
                  setFormData({ ...formData, account: e.target.value })
                }
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <LocalizationProvider dateAdapter={AdapterDateFns}>
                <DatePicker
                  label={t('finance.issueDate')}
                  value={formData.issueDate ? new Date(formData.issueDate) : null}
                  onChange={(date) =>
                    setFormData({
                      ...formData,
                      issueDate: date ? date.toISOString() : new Date().toISOString(),
                    })
                  }
                  renderInput={(params) => <TextField {...params} fullWidth />}
                />
              </LocalizationProvider>
            </Grid>
            <Grid item xs={12} sm={6}>
              <LocalizationProvider dateAdapter={AdapterDateFns}>
                <DatePicker
                  label={t('finance.dueDate')}
                  value={formData.dueDate ? new Date(formData.dueDate) : null}
                  onChange={(date) =>
                    setFormData({
                      ...formData,
                      dueDate: date ? date.toISOString() : new Date().toISOString(),
                    })
                  }
                  renderInput={(params) => <TextField {...params} fullWidth />}
                />
              </LocalizationProvider>
            </Grid>
            <Grid item xs={12} sm={6}>
              <FormControl fullWidth>
                <InputLabel>{t('finance.status')}</InputLabel>
                <Select
                  value={formData.status}
                  label={t('finance.status')}
                  onChange={(e) =>
                    setFormData({ ...formData, status: e.target.value as PaymentStatus })
                  }
                >
                  {Object.values(PaymentStatus).map((status) => (
                    <MenuItem key={status} value={status}>
                      {t(`finance.paymentStatuses.${status.toLowerCase()}`)}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Grid>
            <Grid item xs={12}>
              <TextField
                fullWidth
                label={t('finance.notes')}
                multiline
                rows={4}
                value={formData.notes || ''}
                onChange={(e) =>
                  setFormData({ ...formData, notes: e.target.value })
                }
              />
            </Grid>
          </Grid>
        </Box>
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose}>{t('common.cancel')}</Button>
        <Button onClick={handleSubmit} variant="contained" color="primary">
          {t('common.save')}
        </Button>
      </DialogActions>
    </Dialog>
  );
};

export default CheckForm; 