import axios from 'axios';

const API_BASE_URL = process.env.REACT_APP_API_BASE_URL || 'http://localhost:8000/api/v1';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Add request interceptor for authentication
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Add response interceptor for error handling
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      // Handle unauthorized access
      localStorage.removeItem('token');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

// Auth services
export const authService = {
  login: (credentials: { username: string; password: string }) =>
    api.post('/auth/login', credentials),
  logout: () => api.post('/auth/logout'),
  getProfile: () => api.get('/auth/profile'),
};

// CRM services
export const crmService = {
  getCustomers: () => api.get('/crm/customers'),
  getOpportunities: () => api.get('/crm/opportunities'),
  getContacts: () => api.get('/crm/contacts'),
  getLeads: () => api.get('/crm/leads'),
  getCampaigns: () => api.get('/crm/campaigns'),
};

// Inventory services
export const inventoryService = {
  getProducts: () => api.get('/inventory/products'),
  getWarehouse: () => api.get('/inventory/warehouse'),
  getOrders: () => api.get('/inventory/orders'),
  getStock: () => api.get('/inventory/stock'),
  getTransfers: () => api.get('/inventory/transfers'),
};

// Accounting services
export const accountingService = {
  getAccounts: () => api.get('/accounting/accounts'),
  getInvoices: () => api.get('/accounting/invoices'),
  getPayments: () => api.get('/accounting/payments'),
  getReports: () => api.get('/accounting/reports'),
  getTaxes: () => api.get('/accounting/taxes'),
};

// HR services
export const hrService = {
  getEmployees: () => api.get('/hr/employees'),
  getAttendance: () => api.get('/hr/attendance'),
  getPayroll: () => api.get('/hr/payroll'),
  getLeaves: () => api.get('/hr/leaves'),
  getPerformance: () => api.get('/hr/performance'),
};

// Reports services
export const reportsService = {
  getSalesReports: () => api.get('/reports/sales'),
  getInventoryReports: () => api.get('/reports/inventory'),
  getFinancialReports: () => api.get('/reports/financial'),
  getHRReports: () => api.get('/reports/hr'),
};

// Dashboard services
export const dashboardService = {
  getOverview: () => api.get('/dashboard/overview'),
  getRecentActivities: () => api.get('/dashboard/activities'),
  getSalesChart: () => api.get('/dashboard/sales-chart'),
  getInventoryStatus: () => api.get('/dashboard/inventory-status'),
  getPendingTasks: () => api.get('/dashboard/pending-tasks'),
};

export default api; 