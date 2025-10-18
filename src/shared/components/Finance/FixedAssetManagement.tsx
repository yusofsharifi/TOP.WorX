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
  Tab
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

// انواع دارایی
enum AssetType {
  BUILDING = 'building',
  VEHICLE = 'vehicle',
  EQUIPMENT = 'equipment',
  FURNITURE = 'furniture',
  SOFTWARE = 'software',
  OTHER = 'other'
}

// وضعیت‌های دارایی
enum AssetStatus {
  ACTIVE = 'active',
  INACTIVE = 'inactive',
  MAINTENANCE = 'maintenance',
  DISPOSED = 'disposed',
  LOST = 'lost'
}

// وضعیت‌های مستندات
enum DocumentStatus {
  ACTIVE = 'active',
  INACTIVE = 'inactive',
  EXPIRED = 'expired',
  PENDING = 'pending'
}

// رابط دارایی ثابت
interface FixedAsset {
  id: string;
  code: string;
  name: string;
  type: AssetType;
  category: string;
  description: string;
  purchaseDate: Date;
  purchasePrice: number;
  currentValue: number;
  depreciationRate: number;
  usefulLife: number;
  location: string;
  department: string;
  responsiblePerson: string;
  status: AssetStatus;
  documents: AssetDocument[];
  maintenanceHistory: MaintenanceRecord[];
  depreciationHistory: DepreciationRecord[];
  createdAt: Date;
  updatedAt: Date;
}

// رابط مستندات دارایی
interface AssetDocument {
  id: string;
  assetId: string;
  type: string;
  title: string;
  description: string;
  fileName: string;
  fileSize: number;
  fileType: string;
  uploadDate: Date;
  uploadedBy: string;
  status: DocumentStatus;
  expiryDate?: Date;
}

// رابط سابقه تعمیر و نگهداری
interface MaintenanceRecord {
  id: string;
  assetId: string;
  date: Date;
  type: string;
  description: string;
  cost: number;
  performedBy: string;
  nextMaintenanceDate?: Date;
}

// رابط سابقه استهلاک
interface DepreciationRecord {
  id: string;
  assetId: string;
  date: Date;
  amount: number;
  accumulatedDepreciation: number;
  bookValue: number;
}

// رابط کامپوننت
interface FixedAssetManagementProps {
  assets: FixedAsset[];
  onAddAsset: (asset: Omit<FixedAsset, 'id' | 'createdAt' | 'updatedAt'>) => Promise<void>;
  onEditAsset: (id: string, asset: Partial<FixedAsset>) => Promise<void>;
  onDeleteAsset: (id: string) => Promise<void>;
  onPrintAsset: (id: string) => Promise<void>;
  onDownloadDocument: (assetId: string, documentId: string) => Promise<void>;
  onUploadDocument: (assetId: string, file: File) => Promise<void>;
  onAddMaintenance: (assetId: string, maintenance: Omit<MaintenanceRecord, 'id'>) => Promise<void>;
  onCalculateDepreciation: (assetId: string) => Promise<void>;
}

const FixedAssetManagement: React.FC<FixedAssetManagementProps> = ({
  assets,
  onAddAsset,
  onEditAsset,
  onDeleteAsset,
  onPrintAsset,
  onDownloadDocument,
  onUploadDocument,
  onAddMaintenance,
  onCalculateDepreciation
}) => {
  // حالت‌ها
  const [showForm, setShowForm] = useState(false);
  const [selectedAsset, setSelectedAsset] = useState<FixedAsset | null>(null);
  const [formData, setFormData] = useState<Partial<FixedAsset>>({});
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState(0);
  const [searchQuery, setSearchQuery] = useState('');

  // توابع کمکی
  const getAssetTypeLabel = (type: AssetType) => {
    switch (type) {
      case AssetType.BUILDING:
        return 'ساختمان';
      case AssetType.VEHICLE:
        return 'وسیله نقلیه';
      case AssetType.EQUIPMENT:
        return 'تجهیزات';
      case AssetType.FURNITURE:
        return 'مبلمان';
      case AssetType.SOFTWARE:
        return 'نرم‌افزار';
      case AssetType.OTHER:
        return 'سایر';
      default:
        return type;
    }
  };

  const getStatusColor = (status: AssetStatus) => {
    switch (status) {
      case AssetStatus.ACTIVE:
        return 'success';
      case AssetStatus.INACTIVE:
        return 'default';
      case AssetStatus.MAINTENANCE:
        return 'warning';
      case AssetStatus.DISPOSED:
        return 'error';
      case AssetStatus.LOST:
        return 'error';
      default:
        return 'default';
    }
  };

  const getStatusLabel = (status: AssetStatus) => {
    switch (status) {
      case AssetStatus.ACTIVE:
        return 'فعال';
      case AssetStatus.INACTIVE:
        return 'غیرفعال';
      case AssetStatus.MAINTENANCE:
        return 'در تعمیر';
      case AssetStatus.DISPOSED:
        return 'حذف شده';
      case AssetStatus.LOST:
        return 'مفقود';
      default:
        return status;
    }
  };

  const getDocumentStatusColor = (status: DocumentStatus) => {
    switch (status) {
      case DocumentStatus.ACTIVE:
        return 'success';
      case DocumentStatus.INACTIVE:
        return 'default';
      case DocumentStatus.EXPIRED:
        return 'error';
      case DocumentStatus.PENDING:
        return 'warning';
      default:
        return 'default';
    }
  };

  const getDocumentStatusLabel = (status: DocumentStatus) => {
    switch (status) {
      case DocumentStatus.ACTIVE:
        return 'فعال';
      case DocumentStatus.INACTIVE:
        return 'غیرفعال';
      case DocumentStatus.EXPIRED:
        return 'منقضی';
      case DocumentStatus.PENDING:
        return 'در انتظار';
      default:
        return status;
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
  const handleAddAsset = () => {
    setSelectedAsset(null);
    setFormData({
      type: AssetType.EQUIPMENT,
      status: AssetStatus.ACTIVE,
      purchaseDate: new Date(),
      purchasePrice: 0,
      currentValue: 0,
      depreciationRate: 0,
      usefulLife: 0,
      documents: [],
      maintenanceHistory: [],
      depreciationHistory: []
    });
    setShowForm(true);
  };

  const handleEditAsset = (asset: FixedAsset) => {
    setSelectedAsset(asset);
    setFormData(asset);
    setShowForm(true);
  };

  const handleDeleteAsset = async (id: string) => {
    try {
      await onDeleteAsset(id);
      setSuccess('دارایی با موفقیت حذف شد');
    } catch (err) {
      setError('خطا در حذف دارایی');
    }
  };

  const handleSubmit = async () => {
    try {
      if (selectedAsset) {
        await onEditAsset(selectedAsset.id, formData);
        setSuccess('دارایی با موفقیت بروزرسانی شد');
      } else {
        await onAddAsset(formData as Omit<FixedAsset, 'id' | 'createdAt' | 'updatedAt'>);
        setSuccess('دارایی با موفقیت ایجاد شد');
      }
      setShowForm(false);
    } catch (err) {
      setError('خطا در ذخیره دارایی');
    }
  };

  const handleFileUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    if (event.target.files && event.target.files.length > 0 && selectedAsset) {
      try {
        await onUploadDocument(selectedAsset.id, event.target.files[0]);
        setSuccess('فایل با موفقیت آپلود شد');
      } catch (err) {
        setError('خطا در آپلود فایل');
      }
    }
  };

  // مدیریت صفحه‌بندی
  const handleChangePage = (event: unknown, newPage: number) => {
    setPage(newPage);
  };

  const handleChangeRowsPerPage = (event: React.ChangeEvent<HTMLInputElement>) => {
    setRowsPerPage(parseInt(event.target.value, 10));
    setPage(0);
  };

  // فیلتر دارایی‌ها بر اساس جستجو
  const filteredAssets = assets.filter(asset =>
    asset.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    asset.code.toLowerCase().includes(searchQuery.toLowerCase()) ||
    asset.description.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <Box>
      {/* هدر */}
      <Box display="flex" justifyContent="space-between" alignItems="center" mb={3}>
        <Typography variant="h5">مدیریت دارایی‌های ثابت</Typography>
        <Button
          variant="contained"
          color="primary"
          startIcon={<AddIcon />}
          onClick={handleAddAsset}
        >
          افزودن دارایی جدید
        </Button>
      </Box>

      {/* جستجو */}
      <Box mb={3}>
        <TextField
          fullWidth
          variant="outlined"
          placeholder="جستجوی دارایی..."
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
        <Tab label="لیست دارایی‌ها" />
        <Tab label="گزارش استهلاک" />
        <Tab label="گزارش تعمیر و نگهداری" />
      </Tabs>

      {/* محتوای تب‌ها */}
      {activeTab === 0 && (
        <TableContainer component={Paper}>
          <Table>
            <TableHead>
              <TableRow>
                <TableCell>کد دارایی</TableCell>
                <TableCell>نام دارایی</TableCell>
                <TableCell>نوع</TableCell>
                <TableCell>تاریخ خرید</TableCell>
                <TableCell>قیمت خرید</TableCell>
                <TableCell>ارزش فعلی</TableCell>
                <TableCell>وضعیت</TableCell>
                <TableCell>عملیات</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {filteredAssets
                .slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage)
                .map((asset) => (
                  <TableRow key={asset.id}>
                    <TableCell>{asset.code}</TableCell>
                    <TableCell>{asset.name}</TableCell>
                    <TableCell>{getAssetTypeLabel(asset.type)}</TableCell>
                    <TableCell>
                      {format(new Date(asset.purchaseDate), 'yyyy/MM/dd', { locale: faIR })}
                    </TableCell>
                    <TableCell>
                      {asset.purchasePrice.toLocaleString('fa-IR')}
                    </TableCell>
                    <TableCell>
                      {asset.currentValue.toLocaleString('fa-IR')}
                    </TableCell>
                    <TableCell>
                      <Chip
                        label={getStatusLabel(asset.status)}
                        color={getStatusColor(asset.status)}
                        size="small"
                      />
                    </TableCell>
                    <TableCell>
                      <Box display="flex" gap={1}>
                        <Tooltip title="ویرایش">
                          <IconButton
                            size="small"
                            onClick={() => handleEditAsset(asset)}
                          >
                            <EditIcon />
                          </IconButton>
                        </Tooltip>
                        <Tooltip title="حذف">
                          <IconButton
                            size="small"
                            onClick={() => handleDeleteAsset(asset.id)}
                          >
                            <DeleteIcon />
                          </IconButton>
                        </Tooltip>
                        <Tooltip title="چاپ">
                          <IconButton
                            size="small"
                            onClick={() => onPrintAsset(asset.id)}
                          >
                            <PrintIcon />
                          </IconButton>
                        </Tooltip>
                        <Tooltip title="بارگذاری فایل">
                          <IconButton
                            size="small"
                            component="label"
                          >
                            <input
                              type="file"
                              hidden
                              onChange={handleFileUpload}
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
          <TablePagination
            rowsPerPageOptions={[5, 10, 25]}
            component="div"
            count={filteredAssets.length}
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
        <TableContainer component={Paper}>
          <Table>
            <TableHead>
              <TableRow>
                <TableCell>کد دارایی</TableCell>
                <TableCell>نام دارایی</TableCell>
                <TableCell>تاریخ</TableCell>
                <TableCell>مبلغ استهلاک</TableCell>
                <TableCell>استهلاک انباشته</TableCell>
                <TableCell>ارزش دفتری</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {assets.flatMap(asset =>
                asset.depreciationHistory.map(record => (
                  <TableRow key={record.id}>
                    <TableCell>{asset.code}</TableCell>
                    <TableCell>{asset.name}</TableCell>
                    <TableCell>
                      {format(new Date(record.date), 'yyyy/MM/dd', { locale: faIR })}
                    </TableCell>
                    <TableCell>
                      {record.amount.toLocaleString('fa-IR')}
                    </TableCell>
                    <TableCell>
                      {record.accumulatedDepreciation.toLocaleString('fa-IR')}
                    </TableCell>
                    <TableCell>
                      {record.bookValue.toLocaleString('fa-IR')}
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </TableContainer>
      )}

      {activeTab === 2 && (
        <TableContainer component={Paper}>
          <Table>
            <TableHead>
              <TableRow>
                <TableCell>کد دارایی</TableCell>
                <TableCell>نام دارایی</TableCell>
                <TableCell>تاریخ</TableCell>
                <TableCell>نوع تعمیر</TableCell>
                <TableCell>توضیحات</TableCell>
                <TableCell>هزینه</TableCell>
                <TableCell>تاریخ تعمیر بعدی</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {assets.flatMap(asset =>
                asset.maintenanceHistory.map(record => (
                  <TableRow key={record.id}>
                    <TableCell>{asset.code}</TableCell>
                    <TableCell>{asset.name}</TableCell>
                    <TableCell>
                      {format(new Date(record.date), 'yyyy/MM/dd', { locale: faIR })}
                    </TableCell>
                    <TableCell>{record.type}</TableCell>
                    <TableCell>{record.description}</TableCell>
                    <TableCell>
                      {record.cost.toLocaleString('fa-IR')}
                    </TableCell>
                    <TableCell>
                      {record.nextMaintenanceDate
                        ? format(new Date(record.nextMaintenanceDate), 'yyyy/MM/dd', { locale: faIR })
                        : '-'}
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </TableContainer>
      )}

      {/* فرم افزودن/ویرایش دارایی */}
      <Dialog
        open={showForm}
        onClose={() => setShowForm(false)}
        maxWidth="md"
        fullWidth
      >
        <DialogTitle>
          {selectedAsset ? 'ویرایش دارایی' : 'افزودن دارایی جدید'}
        </DialogTitle>
        <DialogContent>
          <Grid container spacing={2} sx={{ mt: 1 }}>
            <Grid item xs={12} sm={6}>
              <FormControl fullWidth>
                <InputLabel>نوع دارایی</InputLabel>
                <Select
                  value={formData.type || AssetType.EQUIPMENT}
                  onChange={(e) =>
                    setFormData({ ...formData, type: e.target.value as AssetType })
                  }
                  label="نوع دارایی"
                >
                  {Object.values(AssetType).map((type) => (
                    <MenuItem key={type} value={type}>
                      {getAssetTypeLabel(type)}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Grid>
            <Grid item xs={12} sm={6}>
              <FormControl fullWidth>
                <InputLabel>وضعیت</InputLabel>
                <Select
                  value={formData.status || AssetStatus.ACTIVE}
                  onChange={(e) =>
                    setFormData({ ...formData, status: e.target.value as AssetStatus })
                  }
                  label="وضعیت"
                >
                  {Object.values(AssetStatus).map((status) => (
                    <MenuItem key={status} value={status}>
                      {getStatusLabel(status)}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Grid>
            <Grid item xs={12}>
              <TextField
                fullWidth
                label="کد دارایی"
                value={formData.code || ''}
                onChange={(e) =>
                  setFormData({ ...formData, code: e.target.value })
                }
              />
            </Grid>
            <Grid item xs={12}>
              <TextField
                fullWidth
                label="نام دارایی"
                value={formData.name || ''}
                onChange={(e) =>
                  setFormData({ ...formData, name: e.target.value })
                }
              />
            </Grid>
            <Grid item xs={12}>
              <TextField
                fullWidth
                label="دسته‌بندی"
                value={formData.category || ''}
                onChange={(e) =>
                  setFormData({ ...formData, category: e.target.value })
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
              <LocalizationProvider dateAdapter={AdapterDateFns} adapterLocale={faIR}>
                <DatePicker
                  label="تاریخ خرید"
                  value={formData.purchaseDate ? new Date(formData.purchaseDate) : new Date()}
                  onChange={(date) =>
                    setFormData({ ...formData, purchaseDate: date || new Date() })
                  }
                  renderInput={(params) => <TextField {...params} fullWidth />}
                />
              </LocalizationProvider>
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                label="قیمت خرید"
                type="number"
                value={formData.purchasePrice || 0}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    purchasePrice: parseFloat(e.target.value)
                  })
                }
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                label="نرخ استهلاک"
                type="number"
                value={formData.depreciationRate || 0}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    depreciationRate: parseFloat(e.target.value)
                  })
                }
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                label="عمر مفید (سال)"
                type="number"
                value={formData.usefulLife || 0}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    usefulLife: parseInt(e.target.value)
                  })
                }
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                label="محل نگهداری"
                value={formData.location || ''}
                onChange={(e) =>
                  setFormData({ ...formData, location: e.target.value })
                }
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                label="مسئول"
                value={formData.responsiblePerson || ''}
                onChange={(e) =>
                  setFormData({ ...formData, responsiblePerson: e.target.value })
                }
              />
            </Grid>
          </Grid>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setShowForm(false)}>انصراف</Button>
          <Button onClick={handleSubmit} variant="contained" color="primary">
            {selectedAsset ? 'بروزرسانی' : 'افزودن'}
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default FixedAssetManagement; 