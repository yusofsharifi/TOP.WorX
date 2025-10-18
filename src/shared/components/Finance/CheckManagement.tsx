import React from 'react';
import {
  Box,
  Paper,
  Button,
  TextField,
  Grid,
  Typography,
  Snackbar,
  Alert,
  IconButton,
} from '@mui/material';
import { Add as AddIcon, Refresh as RefreshIcon } from '@mui/icons-material';
import { useTranslation } from 'react-i18next';
import { Check, Payment } from './types';
import CheckTable from './CheckTable';
import CheckForm from './CheckForm';
import * as api from '../api/accounts';

const CheckManagement: React.FC = () => {
  const { t } = useTranslation();
  const [checks, setChecks] = React.useState<Check[]>([]);
  const [loading, setLoading] = React.useState(false);
  const [formOpen, setFormOpen] = React.useState(false);
  const [selectedCheck, setSelectedCheck] = React.useState<Check | null>(null);
  const [selectedPayment, setSelectedPayment] = React.useState<Payment | null>(null);
  const [searchTerm, setSearchTerm] = React.useState('');
  const [page, setPage] = React.useState(1);
  const [totalPages, setTotalPages] = React.useState(1);
  const [snackbar, setSnackbar] = React.useState<{
    open: boolean;
    message: string;
    severity: 'success' | 'error';
  }>({
    open: false,
    message: '',
    severity: 'success',
  });

  const fetchChecks = React.useCallback(async () => {
    try {
      setLoading(true);
      const response = await api.getChecks({
        page,
        limit: 10,
        search: searchTerm,
      });
      setChecks(response.items);
      setTotalPages(response.totalPages);
    } catch (error) {
      setSnackbar({
        open: true,
        message: t('error.fetchChecks'),
        severity: 'error',
      });
    } finally {
      setLoading(false);
    }
  }, [page, searchTerm, t]);

  React.useEffect(() => {
    fetchChecks();
  }, [fetchChecks]);

  const handleAddCheck = (payment?: Payment) => {
    setSelectedCheck(null);
    setSelectedPayment(payment || null);
    setFormOpen(true);
  };

  const handleEditCheck = (check: Check) => {
    setSelectedCheck(check);
    setSelectedPayment(null);
    setFormOpen(true);
  };

  const handleDeleteCheck = async (id: string) => {
    try {
      await api.deleteCheck(id);
      setSnackbar({
        open: true,
        message: t('success.deleteCheck'),
        severity: 'success',
      });
      fetchChecks();
    } catch (error) {
      setSnackbar({
        open: true,
        message: t('error.deleteCheck'),
        severity: 'error',
      });
    }
  };

  const handleClearCheck = async (check: Check) => {
    try {
      await api.clearCheck(check.id, new Date().toISOString());
      setSnackbar({
        open: true,
        message: t('success.clearCheck'),
        severity: 'success',
      });
      fetchChecks();
    } catch (error) {
      setSnackbar({
        open: true,
        message: t('error.clearCheck'),
        severity: 'error',
      });
    }
  };

  const handleSubmitCheck = async (check: Partial<Check>) => {
    try {
      if (selectedCheck) {
        await api.updateCheck(selectedCheck.id, check);
        setSnackbar({
          open: true,
          message: t('success.updateCheck'),
          severity: 'success',
        });
      } else {
        await api.createCheck(check as Omit<Check, 'id' | 'createdAt' | 'updatedAt'>);
        setSnackbar({
          open: true,
          message: t('success.createCheck'),
          severity: 'success',
        });
      }
      fetchChecks();
    } catch (error) {
      setSnackbar({
        open: true,
        message: t('error.saveCheck'),
        severity: 'error',
      });
    }
  };

  return (
    <Box>
      <Paper>
        <Box sx={{ p: 2 }}>
          <Grid container spacing={2} alignItems="center">
            <Grid item xs>
              <TextField
                fullWidth
                label={t('common.search')}
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </Grid>
            <Grid item>
              <IconButton onClick={fetchChecks}>
                <RefreshIcon />
              </IconButton>
            </Grid>
            <Grid item>
              <Button
                variant="contained"
                startIcon={<AddIcon />}
                onClick={() => handleAddCheck()}
              >
                {t('action.addCheck')}
              </Button>
            </Grid>
          </Grid>
        </Box>

        <CheckTable
          checks={checks}
          loading={loading}
          onEdit={handleEditCheck}
          onDelete={handleDeleteCheck}
          onClear={handleClearCheck}
        />
      </Paper>

      <CheckForm
        open={formOpen}
        check={selectedCheck}
        payment={selectedPayment}
        onClose={() => setFormOpen(false)}
        onSubmit={handleSubmitCheck}
      />

      <Snackbar
        open={snackbar.open}
        autoHideDuration={6000}
        onClose={() => setSnackbar({ ...snackbar, open: false })}
      >
        <Alert severity={snackbar.severity} onClose={() => setSnackbar({ ...snackbar, open: false })}>
          {snackbar.message}
        </Alert>
      </Snackbar>
    </Box>
  );
};

export default CheckManagement; 