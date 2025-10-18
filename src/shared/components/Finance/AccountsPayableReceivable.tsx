import React, { useState, useEffect } from 'react';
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
  Tabs,
  Tab,
  Pagination,
  InputAdornment,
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
import axios from 'axios';
import {
  getParties,
  getPayments,
  createPayment,
  updatePayment,
  deletePayment,
  getPartyStatement,
  getOverduePayments,
} from './accountsApi';

// انواع طرف حساب
enum PartyType {
  CUSTOMER = 'customer',
  SUPPLIER = 'supplier',
  EMPLOYEE = 'employee',
  BANK = 'bank',
  OTHER = 'other'
}

// انواع پرداخت
enum PaymentType {
  CASH = 'cash',
  CHECK = 'check',
  BANK_TRANSFER = 'bank_transfer',
  CREDIT_CARD = 'credit_card',
  PROMISSORY_NOTE = 'promissory_note',
  OTHER = 'other'
}

// وضعیت‌های پرداخت
enum PaymentStatus {
  PENDING = 'pending',
  PARTIAL = 'partial',
  PAID = 'paid',
  CANCELLED = 'cancelled',
  OVERDUE = 'overdue'
}

// رابط طرف حساب
interface Party {
  id: string;
  code: string;
  name: string;
  type: PartyType;
  taxId?: string;
  address?: string;
  phone?: string;
  email?: string;
  creditLimit: number;
  paymentTerms: number;
  isActive: boolean;
  balance: number;
}

// رابط پرداخت
interface Payment {
  id: string;
  partyId: string;
  documentId: string;
  type: PaymentType;
  amount: number;
  paymentDate: Date;
  dueDate?: Date;
  reference: string;
  description: string;
  status: PaymentStatus;
  checks: Check[];
  promissoryNotes: PromissoryNote[];
  currency: string;
  notes: string;
}

// رابط چک
interface Check {
  id: string;
  paymentId: string;
  checkNumber: string;
  bankName: string;
  amount: number;
  issueDate: Date;
  dueDate: Date;
  status: PaymentStatus;
  clearedDate?: Date;
}

// رابط سفته
interface PromissoryNote {
  id: string;
  paymentId: string;
  noteNumber: string;
  amount: number;
  issueDate: Date;
  dueDate: Date;
  status: PaymentStatus;
  clearedDate?: Date;
}

// رابط کامپوننت
interface AccountsPayableReceivableProps {
  type: 'payable' | 'receivable';
}

const AccountsPayableReceivable: React.FC<AccountsPayableReceivableProps> = ({ type }) => {
  // حالت‌ها
  const [parties, setParties] = useState<Party[]>([]);
  const [payments, setPayments] = useState<Payment[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [selectedPayment, setSelectedPayment] = useState<Payment | null>(null);
  const [formData, setFormData] = useState<Partial<Payment>>({});
  const [page, setPage] = useState(1);
  const [rowsPerPage] = useState(10);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState(0);
  const [searchQuery, setSearchQuery] = useState('');
  const [startDate, setStartDate] = useState<Date | null>(null);
  const [endDate, setEndDate] = useState<Date | null>(null);

  // توابع کمکی
  const getPartyTypeLabel = (type: PartyType) => {
    switch (type) {
      case PartyType.CUSTOMER:
        return 'مشتری';
      case PartyType.SUPPLIER:
        return 'تامین کننده';
      case PartyType.EMPLOYEE:
        return 'کارمند';
      case PartyType.BANK:
        return 'بانک';
      case PartyType.OTHER:
        return 'سایر';
      default:
        return type;
    }
  };

  const getPaymentTypeLabel = (type: PaymentType) => {
    switch (type) {
      case PaymentType.CASH:
        return 'نقدی';
      case PaymentType.CHECK:
        return 'چک';
      case PaymentType.BANK_TRANSFER:
        return 'حواله بانکی';
      case PaymentType.CREDIT_CARD:
        return 'کارت اعتباری';
      case PaymentType.PROMISSORY_NOTE:
        return 'سفته';
      case PaymentType.OTHER:
        return 'سایر';
      default:
        return type;
    }
  };

  const getStatusColor = (status: PaymentStatus) => {
    switch (status) {
      case PaymentStatus.PENDING:
        return 'warning';
      case PaymentStatus.PARTIAL:
        return 'info';
      case PaymentStatus.PAID:
        return 'success';
      case PaymentStatus.CANCELLED:
        return 'error';
      case PaymentStatus.OVERDUE:
        return 'error';
      default:
        return 'default';
    }
  };

  const getStatusLabel = (status: PaymentStatus) => {
    switch (status) {
      case PaymentStatus.PENDING:
        return 'در انتظار';
      case PaymentStatus.PARTIAL:
        return 'جزئی';
      case PaymentStatus.PAID:
        return 'پرداخت شده';
      case PaymentStatus.CANCELLED:
        return 'لغو شده';
      case PaymentStatus.OVERDUE:
        return 'سررسید گذشته';
      default:
        return status;
    }
  };

  // توابع API
  const fetchData = async () => {
    try {
      const partiesData = await getParties({ page, limit: rowsPerPage, search: searchQuery });
      const paymentsData = await getPayments({ page, limit: rowsPerPage, search: searchQuery });
      setParties(partiesData);
      setPayments(paymentsData);
    } catch (error) {
      console.error('Error fetching data:', error);
      setError('خطا در دریافت اطلاعات');
    }
  };

  const handleOpenDialog = (payment?: Payment) => {
    if (payment) {
      setSelectedPayment(payment);
      setFormData({
        partyId: payment.partyId,
        type: payment.type,
        amount: payment.amount,
        currency: payment.currency,
        dueDate: payment.dueDate,
        description: payment.description || '',
        reference: payment.reference || '',
        notes: payment.notes || '',
      });
    } else {
      setSelectedPayment(null);
      setFormData({
        partyId: '',
        type: type === 'payable' ? PaymentType.PAYABLE : PaymentType.RECEIVABLE,
        amount: 0,
        currency: 'IRR',
        dueDate: '',
        description: '',
        reference: '',
        notes: '',
      });
    }
    setShowForm(true);
  };

  const handleCloseDialog = () => {
    setShowForm(false);
    setSelectedPayment(null);
  };

  const handleSubmit = async () => {
    try {
      if (selectedPayment) {
        await updatePayment(selectedPayment.id, formData);
      } else {
        await createPayment(formData as Omit<Payment, 'id'>);
      }
      handleCloseDialog();
      fetchData();
      setSuccess('پرداخت با موفقیت ثبت شد');
    } catch (error) {
      console.error('Error saving payment:', error);
      setError('خطا در ثبت پرداخت');
    }
  };

  const handleDelete = async (id: string) => {
    if (window.confirm('آیا مطمئن هستید که می‌خواهید این پرداخت را حذف کنید؟')) {
      try {
        await deletePayment(id);
        fetchData();
        setSuccess('پرداخت با موفقیت حذف شد');
      } catch (error) {
        console.error('Error deleting payment:', error);
        setError('خطا در حذف پرداخت');
      }
    }
  };

  const handlePrintStatement = async (partyId: string) => {
    try {
      const statement = await getPartyStatement(partyId);
      // TODO: Implement print functionality
      console.log('Party Statement:', statement);
    } catch (error) {
      console.error('Error fetching party statement:', error);
      setError('خطا در دریافت صورت حساب طرف حساب');
    }
  };

  const handlePrintOverdue = async () => {
    try {
      const overduePayments = await getOverduePayments();
      // TODO: Implement print functionality
      console.log('Overdue Payments:', overduePayments);
    } catch (error) {
      console.error('Error fetching overdue payments:', error);
      setError('خطا در دریافت پرداخت‌های معوق');
    }
  };

  // بارگذاری اولیه داده‌ها
  useEffect(() => {
    fetchData();
  }, [page, searchQuery]);

  return (
    <Box>
      {/* هدر */}
      <Box display="flex" justifyContent="space-between" alignItems="center" mb={3}>
        <Typography variant="h5">
          {type === 'payable' ? 'حساب‌های پرداختنی' : 'حساب‌های دریافتنی'}
        </Typography>
        <Box>
          <Button
            variant="contained"
            color="primary"
            startIcon={<AddIcon />}
            onClick={() => handleOpenDialog()}
            sx={{ mr: 1 }}
          >
            افزودن پرداخت جدید
          </Button>
          <Button
            variant="outlined"
            color="primary"
            startIcon={<PrintIcon />}
            onClick={handlePrintOverdue}
          >
            چاپ پرداخت‌های معوق
          </Button>
        </Box>
      </Box>

      {/* جستجو */}
      <Box mb={3}>
        <TextField
          fullWidth
          variant="outlined"
          placeholder="جستجوی پرداخت..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          InputProps={{
            startAdornment: <SearchIcon sx={{ mr: 1 }} />
          }}
        />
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

      {/* تب‌ها */}
      <Tabs
        value={activeTab}
        onChange={(_, newValue) => setActiveTab(newValue)}
        sx={{ mb: 3 }}
      >
        <Tab label="لیست پرداخت‌ها" />
        <Tab label="صورت حساب طرف حساب" />
        <Tab label="پرداخت‌های معوق" />
      </Tabs>

      {/* محتوای تب‌ها */}
      {activeTab === 0 && (
        <TableContainer component={Paper}>
          <Table>
            <TableHead>
              <TableRow>
                <TableCell>شماره سند</TableCell>
                <TableCell>طرف حساب</TableCell>
                <TableCell>نوع پرداخت</TableCell>
                <TableCell>تاریخ</TableCell>
                <TableCell>مبلغ</TableCell>
                <TableCell>وضعیت</TableCell>
                <TableCell>عملیات</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {payments.map((payment) => (
                <TableRow key={payment.id}>
                  <TableCell>{payment.reference}</TableCell>
                  <TableCell>
                    {parties.find(p => p.id === payment.partyId)?.name}
                  </TableCell>
              {filteredPayments
                .slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage)
                .map((payment) => (
                  <TableRow key={payment.id}>
                    <TableCell>{payment.reference}</TableCell>
                    <TableCell>
                      {parties.find(p => p.id === payment.partyId)?.name}
                    </TableCell>
                    <TableCell>{getPaymentTypeLabel(payment.type)}</TableCell>
                    <TableCell>
                      {format(new Date(payment.paymentDate), 'yyyy/MM/dd', { locale: faIR })}
                    </TableCell>
                    <TableCell>
                      {payment.amount.toLocaleString('fa-IR')}
                    </TableCell>
                    <TableCell>
                      <Chip
                        label={getStatusLabel(payment.status)}
                        color={getStatusColor(payment.status)}
                        size="small"
                      />
                    </TableCell>
                    <TableCell>
                      <Box display="flex" gap={1}>
                        <Tooltip title="ویرایش">
                          <IconButton
                            size="small"
                            onClick={() => handleEditPayment(payment)}
                          >
                            <EditIcon />
                          </IconButton>
                        </Tooltip>
                        <Tooltip title="حذف">
                          <IconButton
                            size="small"
                            onClick={() => handleDeletePayment(payment.id)}
                          >
                            <DeleteIcon />
                          </IconButton>
                        </Tooltip>
                        <Tooltip title="چاپ">
                          <IconButton
                            size="small"
                            onClick={() => window.print()}
                          >
                            <PrintIcon />
                          </IconButton>
                        </Tooltip>
                      </Box>
                    </TableCell>
                  </TableRow>
                ))}
            </TableBody>
          </Table>
          <TablePagination
            rowsPerPageOptions={[5, 10, 25]}
            component="div"
            count={filteredPayments.length}
            rowsPerPage={rowsPerPage}
            page={page}
            onPageChange={handleChangePage}
            onRowsPerPageChange={handleChangeRowsPerPage}
            labelRowsPerPage="تعداد ردیف در صفحه"
            labelDisplayedRows={({ from, to, count }) =>
              `${from}-${to} از ${count}`
            }
          />
        </TableContainer>
      )}

      {activeTab === 1 && (
        <Box>
          <Grid container spacing={2} mb={3}>
            <Grid item xs={12} sm={6}>
              <LocalizationProvider dateAdapter={AdapterDateFns} adapterLocale={faIR}>
                <DatePicker
                  label="تاریخ شروع"
                  value={startDate}
                  onChange={setStartDate}
                  renderInput={(params) => <TextField {...params} fullWidth />}
                />
              </LocalizationProvider>
            </Grid>
            <Grid item xs={12} sm={6}>
              <LocalizationProvider dateAdapter={AdapterDateFns} adapterLocale={faIR}>
                <DatePicker
                  label="تاریخ پایان"
                  value={endDate}
                  onChange={setEndDate}
                  renderInput={(params) => <TextField {...params} fullWidth />}
                />
              </LocalizationProvider>
            </Grid>
          </Grid>
          <TableContainer component={Paper}>
            <Table>
              <TableHead>
                <TableRow>
                  <TableCell>طرف حساب</TableCell>
                  <TableCell>تاریخ</TableCell>
                  <TableCell>شماره سند</TableCell>
                  <TableCell>توضیحات</TableCell>
                  <TableCell>مبلغ</TableCell>
                  <TableCell>نوع</TableCell>
                  <TableCell>وضعیت</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {parties.map((party) => (
                  <TableRow key={party.id}>
                    <TableCell>{party.name}</TableCell>
                    <TableCell>-</TableCell>
                    <TableCell>-</TableCell>
                    <TableCell>-</TableCell>
                    <TableCell>
                      {party.balance.toLocaleString('fa-IR')}
                    </TableCell>
                    <TableCell>{getPartyTypeLabel(party.type)}</TableCell>
                    <TableCell>
                      <Chip
                        label={party.balance > 0 ? 'بدهکار' : 'بستانکار'}
                        color={party.balance > 0 ? 'error' : 'success'}
                        size="small"
                      />
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
        </Box>
      )}

      {activeTab === 2 && (
        <TableContainer component={Paper}>
          <Table>
            <TableHead>
              <TableRow>
                <TableCell>طرف حساب</TableCell>
                <TableCell>شماره سند</TableCell>
                <TableCell>مبلغ</TableCell>
                <TableCell>تاریخ سررسید</TableCell>
                <TableCell>وضعیت</TableCell>
                <TableCell>تعداد روز تاخیر</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {payments
                .filter(payment => payment.status === PaymentStatus.OVERDUE)
                .map((payment) => (
                  <TableRow key={payment.id}>
                    <TableCell>
                      {parties.find(p => p.id === payment.partyId)?.name}
                    </TableCell>
                    <TableCell>{payment.reference}</TableCell>
                    <TableCell>
                      {payment.amount.toLocaleString('fa-IR')}
                    </TableCell>
                    <TableCell>
                      {payment.dueDate
                        ? format(new Date(payment.dueDate), 'yyyy/MM/dd', { locale: faIR })
                        : '-'}
                    </TableCell>
                    <TableCell>
                      <Chip
                        label={getStatusLabel(payment.status)}
                        color={getStatusColor(payment.status)}
                        size="small"
                      />
                    </TableCell>
                    <TableCell>
                      {payment.dueDate
                        ? Math.max(0, Math.floor((new Date().getTime() - new Date(payment.dueDate).getTime()) / (1000 * 60 * 60 * 24)))
                        : '-'}
                    </TableCell>
                  </TableRow>
                ))}
            </TableBody>
          </Table>
        </TableContainer>
      )}

      {/* فرم افزودن/ویرایش پرداخت */}
      <Dialog
        open={showForm}
        onClose={() => setShowForm(false)}
        maxWidth="md"
        fullWidth
      >
        <DialogTitle>
          {selectedPayment ? 'ویرایش پرداخت' : 'افزودن پرداخت جدید'}
        </DialogTitle>
        <DialogContent>
          <Grid container spacing={2} sx={{ mt: 1 }}>
            <Grid item xs={12} sm={6}>
              <FormControl fullWidth>
                <InputLabel>طرف حساب</InputLabel>
                <Select
                  value={formData.partyId || ''}
                  onChange={(e) =>
                    setFormData({ ...formData, partyId: e.target.value })
                  }
                  label="طرف حساب"
                >
                  {parties.map((party) => (
                    <MenuItem key={party.id} value={party.id}>
                      {party.name}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Grid>
            <Grid item xs={12} sm={6}>
              <FormControl fullWidth>
                <InputLabel>نوع پرداخت</InputLabel>
                <Select
                  value={formData.type || PaymentType.CASH}
                  onChange={(e) =>
                    setFormData({ ...formData, type: e.target.value as PaymentType })
                  }
                  label="نوع پرداخت"
                >
                  {Object.values(PaymentType).map((type) => (
                    <MenuItem key={type} value={type}>
                      {getPaymentTypeLabel(type)}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Grid>
            <Grid item xs={12} sm={6}>
              <LocalizationProvider dateAdapter={AdapterDateFns} adapterLocale={faIR}>
                <DatePicker
                  label="تاریخ پرداخت"
                  value={formData.paymentDate ? new Date(formData.paymentDate) : new Date()}
                  onChange={(date) =>
                    setFormData({ ...formData, paymentDate: date || new Date() })
                  }
                  renderInput={(params) => <TextField {...params} fullWidth />}
                />
              </LocalizationProvider>
            </Grid>
            <Grid item xs={12} sm={6}>
              <LocalizationProvider dateAdapter={AdapterDateFns} adapterLocale={faIR}>
                <DatePicker
                  label="تاریخ سررسید"
                  value={formData.dueDate ? new Date(formData.dueDate) : null}
                  onChange={(date) =>
                    setFormData({ ...formData, dueDate: date || undefined })
                  }
                  renderInput={(params) => <TextField {...params} fullWidth />}
                />
              </LocalizationProvider>
            </Grid>
            <Grid item xs={12}>
              <TextField
                fullWidth
                label="شماره سند"
                value={formData.reference || ''}
                onChange={(e) =>
                  setFormData({ ...formData, reference: e.target.value })
                }
              />
            </Grid>
            <Grid item xs={12}>
              <TextField
                fullWidth
                label="توضیحات"
                multiline
                rows={4}
                value={formData.description || ''}
                onChange={(e) =>
                  setFormData({ ...formData, description: e.target.value })
                }
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                label="مبلغ"
                type="number"
                value={formData.amount || 0}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    amount: parseFloat(e.target.value)
                  })
                }
              />
            </Grid>
          </Grid>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setShowForm(false)}>انصراف</Button>
          <Button onClick={handleSubmit} variant="contained" color="primary">
            {selectedPayment ? 'بروزرسانی' : 'افزودن'}
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default AccountsPayableReceivable; 