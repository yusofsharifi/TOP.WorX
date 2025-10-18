import axios from 'axios';
import { Party, Payment, Check, PromissoryNote, PartyStatement, OverduePayment } from './types';

const API_BASE_URL = process.env.REACT_APP_API_BASE_URL || 'http://localhost:8000/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Add request interceptor to include auth token
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

interface PaginationParams {
  page: number;
  limit: number;
  search?: string;
}

export const getParties = async (params: PaginationParams): Promise<Party[]> => {
  const response = await api.get('/parties', { params });
  return response.data;
};

export const getPayments = async (params: PaginationParams): Promise<Payment[]> => {
  const response = await api.get('/payments', { params });
  return response.data;
};

export const createPayment = async (payment: Omit<Payment, 'id'>): Promise<Payment> => {
  const response = await api.post('/payments', payment);
  return response.data;
};

export const updatePayment = async (id: string, payment: Partial<Payment>): Promise<Payment> => {
  const response = await api.put(`/payments/${id}`, payment);
  return response.data;
};

export const deletePayment = async (id: string): Promise<void> => {
  await api.delete(`/payments/${id}`);
};

export const getPartyStatement = async (partyId: string): Promise<PartyStatement> => {
  const response = await api.get(`/parties/${partyId}/statement`);
  return response.data;
};

export const getOverduePayments = async (): Promise<OverduePayment[]> => {
  const response = await api.get('/payments/overdue');
  return response.data;
};

export const accountsApi = {
  // Party Management
  getParties: getParties,

  getParty: async (id: string) => {
    const response = await api.get(`/parties/${id}`);
  getParties: async (params: {
    page?: number;
    limit?: number;
    type?: string;
    search?: string;
  }) => {
    const response = await api.get('/parties', { params });
    return response.data;
  },

  getParty: async (id: string) => {
    const response = await api.get(`/parties/${id}`);
    return response.data;
  },

  createParty: async (party: Omit<Party, 'id' | 'createdAt' | 'updatedAt'>) => {
    const response = await api.post('/parties', party);
    return response.data;
  },

  updateParty: async (id: string, party: Partial<Party>) => {
    const response = await api.put(`/parties/${id}`, party);
    return response.data;
  },

  deleteParty: async (id: string) => {
    await api.delete(`/parties/${id}`);
  },

  // Payment Management
  getPayments: async (params: {
    page?: number;
    limit?: number;
    partyId?: string;
    type?: string;
    status?: string;
    startDate?: string;
    endDate?: string;
  }) => {
    const response = await api.get('/payments', { params });
    return response.data;
  },

  getPayment: async (id: string) => {
    const response = await api.get(`/payments/${id}`);
    return response.data;
  },

  createPayment: async (payment: Omit<Payment, 'id' | 'createdAt' | 'updatedAt'>) => {
    const response = await api.post('/payments', payment);
    return response.data;
  },

  updatePayment: async (id: string, payment: Partial<Payment>) => {
    const response = await api.put(`/payments/${id}`, payment);
    return response.data;
  },

  deletePayment: async (id: string) => {
    await api.delete(`/payments/${id}`);
  },

  // Check Management
  getChecks: async (params: {
    page?: number;
    limit?: number;
    partyId?: string;
    status?: string;
    startDate?: string;
    endDate?: string;
  }) => {
    const response = await api.get('/checks', { params });
    return response.data;
  },

  getCheck: async (id: string) => {
    const response = await api.get(`/checks/${id}`);
    return response.data;
  },

  createCheck: async (check: Omit<Check, 'id' | 'createdAt' | 'updatedAt'>) => {
    const response = await api.post('/checks', check);
    return response.data;
  },

  updateCheck: async (id: string, check: Partial<Check>) => {
    const response = await api.put(`/checks/${id}`, check);
    return response.data;
  },

  deleteCheck: async (id: string) => {
    await api.delete(`/checks/${id}`);
  },

  clearCheck: async (id: string, clearanceDate: string) => {
    const response = await api.post(`/checks/${id}/clear`, { clearanceDate });
    return response.data;
  },

  // Promissory Note Management
  getPromissoryNotes: async (params: {
    page?: number;
    limit?: number;
    partyId?: string;
    status?: string;
    startDate?: string;
    endDate?: string;
  }) => {
    const response = await api.get('/promissory-notes', { params });
    return response.data;
  },

  getPromissoryNote: async (id: string) => {
    const response = await api.get(`/promissory-notes/${id}`);
    return response.data;
  },

  createPromissoryNote: async (note: Omit<PromissoryNote, 'id' | 'createdAt' | 'updatedAt'>) => {
    const response = await api.post('/promissory-notes', note);
    return response.data;
  },

  updatePromissoryNote: async (id: string, note: Partial<PromissoryNote>) => {
    const response = await api.put(`/promissory-notes/${id}`, note);
    return response.data;
  },

  deletePromissoryNote: async (id: string) => {
    await api.delete(`/promissory-notes/${id}`);
  },

  clearPromissoryNote: async (id: string, clearanceDate: string) => {
    const response = await api.post(`/promissory-notes/${id}/clear`, { clearanceDate });
    return response.data;
  },

  // Reports
  getPartyStatement: async (partyId: string, startDate: string, endDate: string) => {
    const response = await api.get(`/parties/${partyId}/statement`, {
      params: { startDate, endDate },
    });
    return response.data;
  },

  getOverduePayments: async (params: {
    page?: number;
    limit?: number;
    type?: string;
    daysOverdue?: number;
  }) => {
    const response = await api.get('/payments/overdue', { params });
    return response.data;
  },
}; 