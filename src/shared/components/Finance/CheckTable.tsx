import React from 'react';
import {
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  IconButton,
  Chip,
  CircularProgress,
  Box,
  Tooltip,
} from '@mui/material';
import {
  Edit as EditIcon,
  Delete as DeleteIcon,
  CheckCircle as CheckCircleIcon,
} from '@mui/icons-material';
import { format } from 'date-fns';
import { useTranslation } from 'react-i18next';
import { Check, PaymentStatus } from './types';

interface CheckTableProps {
  checks: Check[];
  loading: boolean;
  onEdit: (check: Check) => void;
  onDelete: (id: string) => void;
  onClear: (check: Check) => void;
}

const CheckTable: React.FC<CheckTableProps> = ({
  checks,
  loading,
  onEdit,
  onDelete,
  onClear,
}) => {
  const { t } = useTranslation();

  const getStatusColor = (status: PaymentStatus) => {
    switch (status) {
      case PaymentStatus.PENDING:
        return 'warning';
      case PaymentStatus.PAID:
        return 'success';
      case PaymentStatus.OVERDUE:
        return 'error';
      case PaymentStatus.CANCELLED:
        return 'default';
      default:
        return 'default';
    }
  };

  if (loading) {
    return (
      <Box display="flex" justifyContent="center" p={3}>
        <CircularProgress />
      </Box>
    );
  }

  if (checks.length === 0) {
    return (
      <Box display="flex" justifyContent="center" p={3}>
        {t('common.noData')}
      </Box>
    );
  }

  return (
    <TableContainer component={Paper}>
      <Table>
        <TableHead>
          <TableRow>
            <TableCell>{t('finance.checkNumber')}</TableCell>
            <TableCell>{t('finance.bank')}</TableCell>
            <TableCell>{t('finance.branch')}</TableCell>
            <TableCell>{t('finance.account')}</TableCell>
            <TableCell>{t('finance.issueDate')}</TableCell>
            <TableCell>{t('finance.dueDate')}</TableCell>
            <TableCell>{t('finance.status')}</TableCell>
            <TableCell>{t('common.actions')}</TableCell>
          </TableRow>
        </TableHead>
        <TableBody>
          {checks.map((check) => (
            <TableRow key={check.id}>
              <TableCell>{check.number}</TableCell>
              <TableCell>{check.bank}</TableCell>
              <TableCell>{check.branch}</TableCell>
              <TableCell>{check.account}</TableCell>
              <TableCell>{format(new Date(check.issueDate), 'yyyy-MM-dd')}</TableCell>
              <TableCell>{format(new Date(check.dueDate), 'yyyy-MM-dd')}</TableCell>
              <TableCell>
                <Chip
                  label={t(`finance.paymentStatuses.${check.status.toLowerCase()}`)}
                  color={getStatusColor(check.status)}
                  size="small"
                />
              </TableCell>
              <TableCell>
                <Box display="flex" gap={1}>
                  <Tooltip title={t('action.edit')}>
                    <IconButton size="small" onClick={() => onEdit(check)}>
                      <EditIcon />
                    </IconButton>
                  </Tooltip>
                  <Tooltip title={t('action.delete')}>
                    <IconButton size="small" onClick={() => onDelete(check.id)}>
                      <DeleteIcon />
                    </IconButton>
                  </Tooltip>
                  {check.status === PaymentStatus.PENDING && (
                    <Tooltip title={t('action.clearCheck')}>
                      <IconButton size="small" onClick={() => onClear(check)}>
                        <CheckCircleIcon />
                      </IconButton>
                    </Tooltip>
                  )}
                </Box>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </TableContainer>
  );
};

export default CheckTable; 