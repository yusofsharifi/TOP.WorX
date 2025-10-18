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
import { FinancialDocument, DocumentType, DocumentStatus, DocumentPriority } from './types';

interface FinancialDocumentFormProps {
  open: boolean;
  document: FinancialDocument | null;
  onClose: () => void;
  onSubmit: (document: Partial<FinancialDocument>) => void;
}

const FinancialDocumentForm: React.FC<FinancialDocumentFormProps> = ({
  open,
  document,
  onClose,
  onSubmit,
}) => {
  const { t } = useTranslation();
  const [formData, setFormData] = React.useState<Partial<FinancialDocument>>({
    type: DocumentType.INVOICE,
    status: DocumentStatus.DRAFT,
    priority: DocumentPriority.MEDIUM,
    date: new Date(),
    amount: 0,
    currency: 'IRR',
  });

  React.useEffect(() => {
    if (document) {
      setFormData(document);
    } else {
      setFormData({
        type: DocumentType.INVOICE,
        status: DocumentStatus.DRAFT,
        priority: DocumentPriority.MEDIUM,
        date: new Date(),
        amount: 0,
        currency: 'IRR',
      });
    }
  }, [document]);

  const handleSubmit = () => {
    onSubmit(formData);
    onClose();
  };

  return (
    <Dialog open={open} onClose={onClose} maxWidth="md" fullWidth>
      <DialogTitle>
        {document ? t('action.editDocument') : t('action.addDocument')}
      </DialogTitle>
      <DialogContent>
        <Box sx={{ mt: 2 }}>
          <Grid container spacing={2}>
            <Grid item xs={12} sm={6}>
              <FormControl fullWidth>
                <InputLabel>{t('financial.documentType')}</InputLabel>
                <Select
                  value={formData.type}
                  label={t('financial.documentType')}
                  onChange={(e) =>
                    setFormData({ ...formData, type: e.target.value as DocumentType })
                  }
                >
                  {Object.values(DocumentType).map((type) => (
                    <MenuItem key={type} value={type}>
                      {t(`financial.documentTypes.${type.toLowerCase()}`)}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Grid>
            <Grid item xs={12} sm={6}>
              <LocalizationProvider dateAdapter={AdapterDateFns}>
                <DatePicker
                  label={t('financial.date')}
                  value={formData.date}
                  onChange={(date) =>
                    setFormData({ ...formData, date: date || new Date() })
                  }
                  renderInput={(params) => <TextField {...params} fullWidth />}
                />
              </LocalizationProvider>
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                label={t('financial.amount')}
                type="number"
                value={formData.amount}
                onChange={(e) =>
                  setFormData({ ...formData, amount: Number(e.target.value) })
                }
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                label={t('financial.currency')}
                value={formData.currency}
                onChange={(e) =>
                  setFormData({ ...formData, currency: e.target.value })
                }
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <FormControl fullWidth>
                <InputLabel>{t('financial.status')}</InputLabel>
                <Select
                  value={formData.status}
                  label={t('financial.status')}
                  onChange={(e) =>
                    setFormData({ ...formData, status: e.target.value as DocumentStatus })
                  }
                >
                  {Object.values(DocumentStatus).map((status) => (
                    <MenuItem key={status} value={status}>
                      {t(`financial.statuses.${status.toLowerCase()}`)}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Grid>
            <Grid item xs={12} sm={6}>
              <FormControl fullWidth>
                <InputLabel>{t('financial.priority')}</InputLabel>
                <Select
                  value={formData.priority}
                  label={t('financial.priority')}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      priority: e.target.value as DocumentPriority,
                    })
                  }
                >
                  {Object.values(DocumentPriority).map((priority) => (
                    <MenuItem key={priority} value={priority}>
                      {t(`financial.priorities.${priority.toLowerCase()}`)}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Grid>
            <Grid item xs={12}>
              <TextField
                fullWidth
                label={t('financial.description')}
                multiline
                rows={4}
                value={formData.description || ''}
                onChange={(e) =>
                  setFormData({ ...formData, description: e.target.value })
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

export default FinancialDocumentForm; 