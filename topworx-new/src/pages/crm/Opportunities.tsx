import React, { useState, useEffect } from 'react';
import {
  Box,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  IconButton,
  Button,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  CircularProgress,
  Typography,
} from '@mui/material';
import { Add as AddIcon, Edit as EditIcon, Delete as DeleteIcon } from '@mui/icons-material';
import { useTranslation } from 'react-i18next';

interface Opportunity {
  id: number;
  title: string;
  customer: string;
  value: number;
  probability: number;
  status: string;
  expectedDate: string;
  createdAt: string;
}

const initialFormData = {
  title: '',
  customer: '',
  value: 0,
  probability: 0,
  status: 'جدید',
  expectedDate: '',
  createdAt: '',
};

const Opportunities: React.FC = () => {
  const { t } = useTranslation();
  const [opportunities, setOpportunities] = useState<Opportunity[]>([]);
  const [loading, setLoading] = useState(true);
  const [openDialog, setOpenDialog] = useState(false);
  const [formData, setFormData] = useState(initialFormData);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [deleteConfirmOpen, setDeleteConfirmOpen] = useState(false);
  const [deleteId, setDeleteId] = useState<number | null>(null);

  useEffect(() => {
    fetchOpportunities();
  }, []);

  const fetchOpportunities = async () => {
    try {
      // TODO: Replace with actual API call
      const mockData: Opportunity[] = [
        {
          id: 1,
          title: 'فرصت فروش نرم‌افزار حسابداری',
          customer: 'شرکت الف',
          value: 1000000000,
          probability: 75,
          status: 'در حال پیگیری',
          expectedDate: '1403/03/15',
          createdAt: '1402/12/01',
        },
        {
          id: 2,
          title: 'پروژه اتوماسیون اداری',
          customer: 'شرکت ب',
          value: 2500000000,
          probability: 60,
          status: 'جدید',
          expectedDate: '1403/04/20',
          createdAt: '1402/12/10',
        },
      ];
      setOpportunities(mockData);
      setLoading(false);
    } catch (error) {
      console.error('Error fetching opportunities:', error);
      setLoading(false);
    }
  };

  const handleOpenDialog = (opportunity?: Opportunity) => {
    if (opportunity) {
      setFormData(opportunity);
      setEditingId(opportunity.id);
    } else {
      setFormData(initialFormData);
      setEditingId(null);
    }
    setOpenDialog(true);
  };

  const handleCloseDialog = () => {
    setOpenDialog(false);
    setFormData(initialFormData);
    setEditingId(null);
  };

  const handleSubmit = async () => {
    try {
      if (editingId) {
        // TODO: Replace with actual API call
        const updatedOpportunity: Opportunity = {
          ...formData,
          id: editingId,
          createdAt: formData.createdAt || new Date().toLocaleDateString('fa-IR'),
        };
        setOpportunities(opportunities.map(opp =>
          opp.id === editingId ? updatedOpportunity : opp
        ));
      } else {
        // TODO: Replace with actual API call
        const newOpportunity: Opportunity = {
          ...formData,
          id: opportunities.length + 1,
          createdAt: new Date().toLocaleDateString('fa-IR'),
        };
        setOpportunities([...opportunities, newOpportunity]);
      }
      handleCloseDialog();
    } catch (error) {
      console.error('Error saving opportunity:', error);
    }
  };

  const handleDeleteClick = (id: number) => {
    setDeleteId(id);
    setDeleteConfirmOpen(true);
  };

  const handleDelete = async () => {
    try {
      // TODO: Replace with actual API call
      setOpportunities(opportunities.filter(opp => opp.id !== deleteId));
      setDeleteConfirmOpen(false);
    } catch (error) {
      console.error('Error deleting opportunity:', error);
    }
  };

  if (loading) {
    return (
      <Box display="flex" justifyContent="center" alignItems="center" minHeight="400px">
        <CircularProgress />
      </Box>
    );
  }

  return (
    <Box p={3}>
      <Box display="flex" justifyContent="space-between" alignItems="center" mb={3}>
        <Typography variant="h5">{t('crm.opportunities')}</Typography>
        <Button
          variant="contained"
          color="primary"
          startIcon={<AddIcon />}
          onClick={() => handleOpenDialog()}
        >
          {t('crm.addOpportunity')}
        </Button>
      </Box>

      <TableContainer component={Paper}>
        <Table>
          <TableHead>
            <TableRow>
              <TableCell>{t('crm.title')}</TableCell>
              <TableCell>{t('crm.customer')}</TableCell>
              <TableCell align="right">{t('crm.value')}</TableCell>
              <TableCell align="right">{t('crm.probability')}</TableCell>
              <TableCell>{t('crm.status')}</TableCell>
              <TableCell>{t('crm.expectedDate')}</TableCell>
              <TableCell>{t('crm.createdAt')}</TableCell>
              <TableCell>{t('common.actions')}</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {opportunities.map((opportunity) => (
              <TableRow key={opportunity.id}>
                <TableCell>{opportunity.title}</TableCell>
                <TableCell>{opportunity.customer}</TableCell>
                <TableCell align="right">
                  {new Intl.NumberFormat('fa-IR').format(opportunity.value)}
                </TableCell>
                <TableCell align="right">{opportunity.probability}%</TableCell>
                <TableCell>{opportunity.status}</TableCell>
                <TableCell>{opportunity.expectedDate}</TableCell>
                <TableCell>{opportunity.createdAt}</TableCell>
                <TableCell>
                  <IconButton onClick={() => handleOpenDialog(opportunity)} size="small">
                    <EditIcon />
                  </IconButton>
                  <IconButton onClick={() => handleDeleteClick(opportunity.id)} size="small">
                    <DeleteIcon />
                  </IconButton>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </TableContainer>

      <Dialog open={openDialog} onClose={handleCloseDialog} maxWidth="sm" fullWidth>
        <DialogTitle>
          {editingId ? t('crm.editOpportunity') : t('crm.addOpportunity')}
        </DialogTitle>
        <DialogContent>
          <Box display="flex" flexDirection="column" gap={2} py={2}>
            <TextField
              label={t('crm.title')}
              value={formData.title}
              onChange={(e) => setFormData({ ...formData, title: e.target.value })}
              fullWidth
            />
            <TextField
              label={t('crm.customer')}
              value={formData.customer}
              onChange={(e) => setFormData({ ...formData, customer: e.target.value })}
              fullWidth
            />
            <TextField
              label={t('crm.value')}
              type="number"
              value={formData.value}
              onChange={(e) => setFormData({ ...formData, value: Number(e.target.value) })}
              fullWidth
            />
            <TextField
              label={t('crm.probability')}
              type="number"
              value={formData.probability}
              onChange={(e) => setFormData({ ...formData, probability: Number(e.target.value) })}
              fullWidth
              InputProps={{ inputProps: { min: 0, max: 100 } }}
            />
            <TextField
              label={t('crm.status')}
              value={formData.status}
              onChange={(e) => setFormData({ ...formData, status: e.target.value })}
              fullWidth
            />
            <TextField
              label={t('crm.expectedDate')}
              type="text"
              value={formData.expectedDate}
              onChange={(e) => setFormData({ ...formData, expectedDate: e.target.value })}
              fullWidth
              placeholder="1403/03/15"
            />
          </Box>
        </DialogContent>
        <DialogActions>
          <Button onClick={handleCloseDialog}>{t('common.cancel')}</Button>
          <Button onClick={handleSubmit} variant="contained" color="primary">
            {t('common.save')}
          </Button>
        </DialogActions>
      </Dialog>

      <Dialog open={deleteConfirmOpen} onClose={() => setDeleteConfirmOpen(false)}>
        <DialogTitle>{t('crm.deleteOpportunity')}</DialogTitle>
        <DialogContent>
          <Typography>{t('crm.confirmDelete')}</Typography>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setDeleteConfirmOpen(false)}>{t('common.cancel')}</Button>
          <Button onClick={handleDelete} color="error" variant="contained">
            {t('common.delete')}
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default Opportunities; 