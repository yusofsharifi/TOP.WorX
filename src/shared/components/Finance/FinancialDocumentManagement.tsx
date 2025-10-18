import React, { useState, useEffect, useCallback } from 'react';
import {
  Box,
  Paper,
  Typography,
  Grid,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Button,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  Select,
  MenuItem,
  FormControl,
  InputLabel,
  IconButton,
  Chip,
  TablePagination,
  Tooltip,
  Alert,
  Snackbar,
  CircularProgress
} from '@mui/material';
import {
  Add as AddIcon,
  Edit as EditIcon,
  Delete as DeleteIcon,
  Print as PrintIcon,
  Download as DownloadIcon,
  AttachFile as AttachFileIcon,
  CheckCircle as CheckCircleIcon,
  Pending as PendingIcon,
  Cancel as CancelIcon,
  Search as SearchIcon
} from '@mui/icons-material';
import { DatePicker } from '@mui/x-date-pickers/DatePicker';
import { AdapterDateFns } from '@mui/x-date-pickers/AdapterDateFns';
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
import { format } from 'date-fns';
import { faIR } from 'date-fns/locale';
import { useTranslation } from 'react-i18next';

// انواع اسناد مالی
enum DocumentType {
  INVOICE = 'invoice',
  RECEIPT = 'receipt',
  PAYMENT = 'payment',
  JOURNAL = 'journal',
  OTHER = 'other'
}

// وضعیت‌های سند
enum DocumentStatus {
  DRAFT = 'draft',
  PENDING = 'pending',
  APPROVED = 'approved',
  REJECTED = 'rejected',
  POSTED = 'posted'
}

// اولویت‌های سند
enum DocumentPriority {
  LOW = 'low',
  MEDIUM = 'medium',
  HIGH = 'high',
  URGENT = 'urgent'
}

// دسته‌بندی‌های سند
enum DocumentClassification {
  PUBLIC = 'public',
  INTERNAL = 'internal',
  CONFIDENTIAL = 'confidential',
  RESTRICTED = 'restricted',
  SECRET = 'secret'
}

// رابط سند مالی
interface FinancialDocument {
  id: string;
  number: string;
  type: DocumentType;
  date: Date;
  reference: string;
  description: string;
  totalAmount: number;
  status: DocumentStatus;
  priority: DocumentPriority;
  classification: DocumentClassification;
  createdBy: string;
  approvedBy?: string;
  postedBy?: string;
  postedAt?: Date;
  createdAt: Date;
  updatedAt: Date;
  lines: DocumentLine[];
  approvals: DocumentApproval[];
  attachments: DocumentAttachment[];
}

// رابط خط سند
interface DocumentLine {
  id: string;
  accountId: string;
  debitAmount: number;
  creditAmount: number;
  description: string;
  costCenterId?: string;
  departmentId?: string;
  projectId?: string;
  productId?: string;
  locationId?: string;
  customerId?: string;
}

// رابط تایید سند
interface DocumentApproval {
  id: string;
  level: string;
  approverId: string;
  status: string;
  comments?: string;
  approvedAt?: Date;
  createdAt: Date;
}

// رابط پیوست سند
interface DocumentAttachment {
  id: string;
  fileName: string;
  fileType: string;
  fileSize: number;
  uploadedBy: string;
  uploadedAt: Date;
}

// رابط کامپوننت
interface FinancialDocumentManagementProps {
  documents: FinancialDocument[];
  onAddDocument: (document: Omit<FinancialDocument, 'id' | 'createdAt' | 'updatedAt'>) => Promise<void>;
  onEditDocument: (id: string, document: Partial<FinancialDocument>) => Promise<void>;
  onDeleteDocument: (id: string) => Promise<void>;
  onPrintDocument: (id: string) => Promise<void>;
  onDownloadAttachment: (documentId: string, attachmentId: string) => Promise<void>;
  onUploadAttachment: (documentId: string, file: File) => Promise<void>;
  onPostDocument: (id: string) => Promise<void>;
  onAddApproval: (documentId: string, approval: Omit<DocumentApproval, 'id' | 'createdAt'>) => Promise<void>;
}

const FinancialDocumentManagement: React.FC<FinancialDocumentManagementProps> = ({
  documents,
  onAddDocument,
  onEditDocument,
  onDeleteDocument,
  onPrintDocument,
  onDownloadAttachment,
  onUploadAttachment,
  onPostDocument,
  onAddApproval
}) => {
  const { t } = useTranslation();
  const [showForm, setShowForm] = useState(false);
  const [selectedDocument, setSelectedDocument] = useState<FinancialDocument | null>(null);
  const [formData, setFormData] = useState<Partial<FinancialDocument>>({});
  const [page, setPage] = useState(1);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterType, setFilterType] = useState<DocumentType | 'ALL'>('ALL');
  const [filterStatus, setFilterStatus] = useState<DocumentStatus | 'ALL'>('ALL');

  // توابع کمکی
  const getDocumentTypeLabel = (type: DocumentType) => {
    switch (type) {
      case DocumentType.INVOICE:
        return 'فاکتور';
      case DocumentType.RECEIPT:
        return 'رسید';
      case DocumentType.PAYMENT:
        return 'پرداخت';
      case DocumentType.JOURNAL:
        return 'دفتر روزنامه';
      case DocumentType.OTHER:
        return 'سایر';
      default:
        return type;
    }
  };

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
      case DocumentStatus.POSTED:
        return 'info';
      default:
        return 'default';
    }
  };

  const getStatusIcon = (status: DocumentStatus) => {
    switch (status) {
      case DocumentStatus.DRAFT:
        return <PendingIcon />;
      case DocumentStatus.PENDING:
        return <PendingIcon />;
      case DocumentStatus.APPROVED:
        return <CheckCircleIcon />;
      case DocumentStatus.REJECTED:
        return <CancelIcon />;
      case DocumentStatus.POSTED:
        return <CheckCircleIcon />;
      default:
        return null;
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

  const getPriorityLabel = (priority: DocumentPriority) => {
    switch (priority) {
      case DocumentPriority.LOW:
        return 'پایین';
      case DocumentPriority.MEDIUM:
        return 'متوسط';
      case DocumentPriority.HIGH:
        return 'بالا';
      case DocumentPriority.URGENT:
        return 'فوری';
      default:
        return priority;
    }
  };

  const getClassificationLabel = (classification: DocumentClassification) => {
    switch (classification) {
      case DocumentClassification.PUBLIC:
        return 'عمومی';
      case DocumentClassification.INTERNAL:
        return 'داخلی';
      case DocumentClassification.CONFIDENTIAL:
        return 'محرمانه';
      case DocumentClassification.RESTRICTED:
        return 'محدود';
      case DocumentClassification.SECRET:
        return 'محرمانه';
      default:
        return classification;
    }
  };

  const formatFileSize = (bytes: number) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB', 'TB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  // توابع مدیریت فرم
  const handleAddDocument = () => {
    setSelectedDocument(null);
    setFormData({
      type: DocumentType.INVOICE,
      status: DocumentStatus.DRAFT,
      priority: DocumentPriority.MEDIUM,
      classification: DocumentClassification.INTERNAL,
      date: new Date(),
      lines: [],
      approvals: [],
      attachments: []
    });
    setShowForm(true);
  };

  const handleEditDocument = (document: FinancialDocument) => {
    setSelectedDocument(document);
    setFormData(document);
    setShowForm(true);
  };

  const handleDeleteDocument = async (id: string) => {
    if (!window.confirm(t('confirm.deleteDocument'))) return;

    try {
      setLoading(true);
      await onDeleteDocument(id);
      setSuccess(t('success.documentDeleted'));
    } catch (err) {
      setError(t('error.deletingDocument'));
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async () => {
    try {
      setLoading(true);
      if (selectedDocument) {
        await onEditDocument(selectedDocument.id, formData);
        setSuccess(t('success.documentUpdated'));
      } else {
        await onAddDocument(formData as Omit<FinancialDocument, 'id' | 'createdAt' | 'updatedAt'>);
        setSuccess(t('success.documentCreated'));
      }
      setShowForm(false);
    } catch (err) {
      setError(t('error.savingDocument'));
    } finally {
      setLoading(false);
    }
  };

  const handleFileUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = event.target.files;
    if (!files || !selectedDocument) return;

    try {
      setLoading(true);
      const formData = new FormData();
      Array.from(files).forEach(file => {
        formData.append('files', file);
      });

      await onUploadAttachment(selectedDocument.id, files[0]);
      setSuccess(t('success.filesUploaded'));
    } catch (err) {
      setError(t('error.uploadingFiles'));
    } finally {
      setLoading(false);
    }
  };

  // مدیریت صفحه‌بندی
  const handleChangePage = (event: unknown, newPage: number) => {
    setPage(newPage);
  };

  const handleChangeRowsPerPage = (event: React.ChangeEvent<HTMLInputElement>) => {
    setRowsPerPage(parseInt(event.target.value, 10));
    setPage(1);
  };

  // Filter documents
  const filteredDocuments = documents.filter(doc => {
    const matchesSearch = doc.number.toLowerCase().includes(searchTerm.toLowerCase()) ||
      doc.description.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesType = filterType === 'ALL' || doc.type === filterType;
    const matchesStatus = filterStatus === 'ALL' || doc.status === filterStatus;
    return matchesSearch && matchesType && matchesStatus;
  });

  // Pagination
  const paginatedDocuments = filteredDocuments.slice(
    (page - 1) * rowsPerPage,
    page * rowsPerPage
  );

  return (
    <Box sx={{ p: 3 }}>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 3 }}>
        <Typography variant="h4" component="h1">
          {t('financial.documentManagement')}
        </Typography>
        <Button
          variant="contained"
          color="primary"
          startIcon={<AddIcon />}
          onClick={handleAddDocument}
        >
          {t('action.addDocument')}
        </Button>
      </Box>

      {/* Search and Filters */}
      <Box sx={{ mb: 3 }}>
        <Grid container spacing={2}>
          <Grid item xs={12} md={4}>
            <TextField
              fullWidth
              label={t('common.search')}
              variant="outlined"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              InputProps={{
                startAdornment: <SearchIcon />,
              }}
            />
          </Grid>
          <Grid item xs={12} md={4}>
            <FormControl fullWidth>
              <InputLabel>{t('financial.documentType')}</InputLabel>
              <Select
                value={filterType}
                label={t('financial.documentType')}
                onChange={(e) => setFilterType(e.target.value as DocumentType | 'ALL')}
              >
                <MenuItem value="ALL">{t('common.all')}</MenuItem>
                {Object.values(DocumentType).map((type) => (
                  <MenuItem key={type} value={type}>
                    {t(`financial.documentTypes.${type.toLowerCase()}`)}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
          </Grid>
          <Grid item xs={12} md={4}>
            <FormControl fullWidth>
              <InputLabel>{t('financial.status')}</InputLabel>
              <Select
                value={filterStatus}
                label={t('financial.status')}
                onChange={(e) => setFilterStatus(e.target.value as DocumentStatus | 'ALL')}
              >
                <MenuItem value="ALL">{t('common.all')}</MenuItem>
                {Object.values(DocumentStatus).map((status) => (
                  <MenuItem key={status} value={status}>
                    {t(`financial.statuses.${status.toLowerCase()}`)}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
          </Grid>
        </Grid>
      </Box>

      {/* پیام‌های موفقیت و خطا */}
      {error && (
        <Alert severity="error" onClose={() => setError(null)} sx={{ mb: 2 }}>
          {error}
        </Alert>
      )}
      {success && (
        <Alert severity="success" onClose={() => setSuccess(null)} sx={{ mb: 2 }}>
          {success}
        </Alert>
      )}

      {/* جدول اسناد */}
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
            {loading ? (
              <TableRow>
                <TableCell colSpan={7} align="center">
                  <CircularProgress />
                </TableCell>
              </TableRow>
            ) : paginatedDocuments.length === 0 ? (
              <TableRow>
                <TableCell colSpan={7} align="center">
                  {t('common.noData')}
                </TableCell>
              </TableRow>
            ) : (
              paginatedDocuments.map((doc) => (
                <TableRow key={doc.id}>
                  <TableCell>{doc.number}</TableCell>
                  <TableCell>{getDocumentTypeLabel(doc.type)}</TableCell>
                  <TableCell>
                    {format(new Date(doc.date), 'yyyy-MM-dd', { locale: faIR })}
                  </TableCell>
                  <TableCell>
                    {doc.totalAmount.toLocaleString('fa-IR')}
                  </TableCell>
                  <TableCell>
                    <Chip
                      icon={getStatusIcon(doc.status)}
                      label={doc.status}
                      color={getStatusColor(doc.status)}
                      size="small"
                    />
                  </TableCell>
                  <TableCell>
                    <Chip
                      label={getPriorityLabel(doc.priority)}
                      color={getPriorityColor(doc.priority)}
                      size="small"
                    />
                  </TableCell>
                  <TableCell>
                    <Box display="flex" gap={1}>
                      <Tooltip title={t('action.edit')}>
                        <IconButton
                          size="small"
                          onClick={() => handleEditDocument(doc)}
                        >
                          <EditIcon />
                        </IconButton>
                      </Tooltip>
                      <Tooltip title={t('action.delete')}>
                        <IconButton
                          size="small"
                          onClick={() => handleDeleteDocument(doc.id)}
                        >
                          <DeleteIcon />
                        </IconButton>
                      </Tooltip>
                      <Tooltip title={t('action.print')}>
                        <IconButton
                          size="small"
                          onClick={() => onPrintDocument(doc.id)}
                        >
                          <PrintIcon />
                        </IconButton>
                      </Tooltip>
                      <Tooltip title={t('action.uploadFiles')}>
                        <IconButton
                          size="small"
                          component="label"
                        >
                          <input
                            type="file"
                            hidden
                            multiple
                            onChange={handleFileUpload}
                          />
                          <AttachFileIcon />
                        </IconButton>
                      </Tooltip>
                    </Box>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
        <TablePagination
          rowsPerPageOptions={[5, 10, 25]}
          component="div"
          count={filteredDocuments.length}
          rowsPerPage={rowsPerPage}
          page={page}
          onPageChange={handleChangePage}
          onRowsPerPageChange={handleChangeRowsPerPage}
          labelRowsPerPage={t('common.rowsPerPage')}
          labelDisplayedRows={({ from, to, count }) =>
            `${from}-${to} ${t('common.of')} ${count}`
          }
        />
      </TableContainer>

      {/* فرم افزودن/ویرایش سند */}
      <Dialog
        open={showForm}
        onClose={() => setShowForm(false)}
        maxWidth="md"
        fullWidth
      >
        <DialogTitle>
          {selectedDocument ? t('action.editDocument') : t('action.addDocument')}
        </DialogTitle>
        <DialogContent>
          <Grid container spacing={2} sx={{ mt: 1 }}>
            <Grid item xs={12} sm={6}>
              <FormControl fullWidth>
                <InputLabel>{t('financial.documentType')}</InputLabel>
                <Select
                  value={formData.type || DocumentType.INVOICE}
                  onChange={(e) =>
                    setFormData({ ...formData, type: e.target.value as DocumentType })
                  }
                  label={t('financial.documentType')}
                >
                  {Object.values(DocumentType).map((type) => (
                    <MenuItem key={type} value={type}>
                      {getDocumentTypeLabel(type)}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Grid>
            <Grid item xs={12} sm={6}>
              <LocalizationProvider dateAdapter={AdapterDateFns} adapterLocale={faIR}>
                <DatePicker
                  label={t('financial.date')}
                  value={formData.date ? new Date(formData.date) : new Date()}
                  onChange={(date) =>
                    setFormData({ ...formData, date: date || new Date() })
                  }
                  renderInput={(params) => <TextField {...params} fullWidth />}
                />
              </LocalizationProvider>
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
            <Grid item xs={12} sm={6}>
              <FormControl fullWidth>
                <InputLabel>{t('financial.status')}</InputLabel>
                <Select
                  value={formData.status || DocumentStatus.DRAFT}
                  onChange={(e) =>
                    setFormData({ ...formData, status: e.target.value as DocumentStatus })
                  }
                  label={t('financial.status')}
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
                  value={formData.priority || DocumentPriority.MEDIUM}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      priority: e.target.value as DocumentPriority
                    })
                  }
                  label={t('financial.priority')}
                >
                  {Object.values(DocumentPriority).map((priority) => (
                    <MenuItem key={priority} value={priority}>
                      {getPriorityLabel(priority)}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Grid>
          </Grid>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setShowForm(false)}>{t('common.cancel')}</Button>
          <Button onClick={handleSubmit} variant="contained" color="primary">
            {t('common.save')}
          </Button>
        </DialogActions>
      </Dialog>

      {/* Notifications */}
      <Snackbar
        open={!!error}
        autoHideDuration={6000}
        onClose={() => setError(null)}
      >
        <Alert severity="error" onClose={() => setError(null)}>
          {error}
        </Alert>
      </Snackbar>
      <Snackbar
        open={!!success}
        autoHideDuration={6000}
        onClose={() => setSuccess(null)}
      >
        <Alert severity="success" onClose={() => setSuccess(null)}>
          {success}
        </Alert>
      </Snackbar>
    </Box>
  );
};

export default FinancialDocumentManagement; 