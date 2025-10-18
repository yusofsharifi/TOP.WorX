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
  Print as PrintIcon,
  AttachFile as AttachFileIcon,
} from '@mui/icons-material';
import { format } from 'date-fns';
import { useTranslation } from 'react-i18next';
import { FinancialDocument, DocumentType, DocumentStatus, DocumentPriority } from './types';

interface FinancialDocumentTableProps {
  documents: FinancialDocument[];
  loading: boolean;
  onEdit: (document: FinancialDocument) => void;
  onDelete: (id: string) => void;
  onPrint: (id: string) => void;
  onUpload: (event: React.ChangeEvent<HTMLInputElement>) => void;
}

const FinancialDocumentTable: React.FC<FinancialDocumentTableProps> = ({
  documents,
  loading,
  onEdit,
  onDelete,
  onPrint,
  onUpload,
}) => {
  const { t } = useTranslation();

  const getStatusColor = (status: DocumentStatus) => {
    switch (status) {
      case DocumentStatus.DRAFT:
        return 'default';
      case DocumentStatus.PENDING:
        return 'warning';
      case DocumentStatus.APPROVED:
        return 'success';
      case DocumentStatus.REJECTED:
        return 'error';
      case DocumentStatus.PAID:
        return 'info';
      case DocumentStatus.CANCELLED:
        return 'error';
      default:
        return 'default';
    }
  };

  const getPriorityColor = (priority: DocumentPriority) => {
    switch (priority) {
      case DocumentPriority.LOW:
        return 'success';
      case DocumentPriority.MEDIUM:
        return 'info';
      case DocumentPriority.HIGH:
        return 'warning';
      case DocumentPriority.URGENT:
        return 'error';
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

  if (documents.length === 0) {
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
            <TableCell>{t('financial.documentNumber')}</TableCell>
            <TableCell>{t('financial.type')}</TableCell>
            <TableCell>{t('financial.date')}</TableCell>
            <TableCell>{t('financial.amount')}</TableCell>
            <TableCell>{t('financial.status')}</TableCell>
            <TableCell>{t('financial.priority')}</TableCell>
            <TableCell>{t('common.actions')}</TableCell>
          </TableRow>
        </TableHead>
        <TableBody>
          {documents.map((doc) => (
            <TableRow key={doc.id}>
              <TableCell>{doc.documentNumber}</TableCell>
              <TableCell>{t(`financial.documentTypes.${doc.type.toLowerCase()}`)}</TableCell>
              <TableCell>{format(new Date(doc.date), 'yyyy-MM-dd')}</TableCell>
              <TableCell>{doc.amount} {doc.currency}</TableCell>
              <TableCell>
                <Chip
                  label={doc.status}
                  color={getStatusColor(doc.status)}
                  size="small"
                />
              </TableCell>
              <TableCell>
                <Chip
                  label={doc.priority}
                  color={getPriorityColor(doc.priority)}
                  size="small"
                />
              </TableCell>
              <TableCell>
                <Box display="flex" gap={1}>
                  <Tooltip title={t('action.edit')}>
                    <IconButton size="small" onClick={() => onEdit(doc)}>
                      <EditIcon />
                    </IconButton>
                  </Tooltip>
                  <Tooltip title={t('action.delete')}>
                    <IconButton size="small" onClick={() => onDelete(doc.id)}>
                      <DeleteIcon />
                    </IconButton>
                  </Tooltip>
                  <Tooltip title={t('action.print')}>
                    <IconButton size="small" onClick={() => onPrint(doc.id)}>
                      <PrintIcon />
                    </IconButton>
                  </Tooltip>
                  <Tooltip title={t('action.uploadFiles')}>
                    <IconButton size="small" component="label">
                      <input
                        type="file"
                        hidden
                        multiple
                        onChange={onUpload}
                      />
                      <AttachFileIcon />
                    </IconButton>
                  </Tooltip>
                </Box>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </TableContainer>
  );
};

export default FinancialDocumentTable; 