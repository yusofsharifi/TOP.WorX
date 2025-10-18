import React, { useMemo } from 'react';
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
  TablePagination,
  Tooltip,
} from '@mui/material';
import { Edit as EditIcon, Delete as DeleteIcon } from '@mui/icons-material';
import { format } from 'date-fns';
import { useTranslation } from 'react-i18next';
import { PromissoryNote, Payment } from './types';

interface PromissoryNoteTableProps {
  notes: PromissoryNote[];
  payments: Payment[];
  loading: boolean;
  onEdit: (note: PromissoryNote) => void;
  onDelete: (id: string) => void;
  page: number;
  rowsPerPage: number;
  totalCount: number;
  onPageChange: (page: number) => void;
  onRowsPerPageChange: (rowsPerPage: number) => void;
}

const PromissoryNoteTable: React.FC<PromissoryNoteTableProps> = ({
  notes,
  payments,
  loading,
  onEdit,
  onDelete,
  page,
  rowsPerPage,
  totalCount,
  onPageChange,
  onRowsPerPageChange,
}) => {
  const { t } = useTranslation();

  const getStatusColor = useMemo(() => {
    const colors: Record<string, 'warning' | 'success' | 'error' | 'default'> = {
      PENDING: 'warning',
      PAID: 'success',
      OVERDUE: 'error',
      CANCELLED: 'default',
    };
    return (status: string) => colors[status] || 'default';
  }, []);

  const getPaymentReference = useMemo(() => {
    const paymentMap = new Map(payments.map(p => [p.id, p.reference]));
    return (paymentId: string) => paymentMap.get(paymentId) || '';
  }, [payments]);

  const handleChangePage = (_: unknown, newPage: number) => {
    onPageChange(newPage);
  };

  const handleChangeRowsPerPage = (event: React.ChangeEvent<HTMLInputElement>) => {
    onRowsPerPageChange(parseInt(event.target.value, 10));
  };

  if (loading) {
    return (
      <Box display="flex" justifyContent="center" p={3}>
        <CircularProgress />
      </Box>
    );
  }

  if (notes.length === 0) {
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
            <TableCell>{t('finance.promissoryNoteNumber')}</TableCell>
            <TableCell>{t('finance.paymentReference')}</TableCell>
            <TableCell>{t('finance.dueDate')}</TableCell>
            <TableCell>{t('finance.status')}</TableCell>
            <TableCell>{t('common.actions')}</TableCell>
          </TableRow>
        </TableHead>
        <TableBody>
          {notes.map((note) => (
            <TableRow key={note.id}>
              <TableCell>{note.number}</TableCell>
              <TableCell>{getPaymentReference(note.paymentId)}</TableCell>
              <TableCell>
                {format(new Date(note.dueDate), 'yyyy-MM-dd')}
              </TableCell>
              <TableCell>
                <Chip
                  label={t(`finance.status.${note.status.toLowerCase()}`)}
                  color={getStatusColor(note.status)}
                  size="small"
                />
              </TableCell>
              <TableCell>
                <Box display="flex" gap={1}>
                  <Tooltip title={t('action.edit')}>
                    <IconButton
                      size="small"
                      onClick={() => onEdit(note)}
                      aria-label={t('action.edit')}
                    >
                      <EditIcon />
                    </IconButton>
                  </Tooltip>
                  <Tooltip title={t('action.delete')}>
                    <IconButton
                      size="small"
                      onClick={() => onDelete(note.id)}
                      aria-label={t('action.delete')}
                    >
                      <DeleteIcon />
                    </IconButton>
                  </Tooltip>
                </Box>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
      <TablePagination
        component="div"
        count={totalCount}
        page={page}
        onPageChange={handleChangePage}
        rowsPerPage={rowsPerPage}
        onRowsPerPageChange={handleChangeRowsPerPage}
        rowsPerPageOptions={[5, 10, 25, 50]}
        labelRowsPerPage={t('common.rowsPerPage')}
      />
    </TableContainer>
  );
};

export default React.memo(PromissoryNoteTable); 