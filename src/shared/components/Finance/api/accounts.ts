import axios, { AxiosError } from 'axios';
import { Party, Payment, Check, PromissoryNote, PartyStatement, OverduePayment } from '../types';

const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:8000/api';

export interface ApiResponse<T> {
  data: T;
  message?: string;
  success: boolean;
}

export interface PaginatedResponse<T> {
  items: T[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export interface PaginationParams {
  page?: number;
  limit?: number;
  sortBy?: string;
  sortOrder?: 'asc' | 'desc';
  search?: string;
}

// Error handling wrapper
const handleApiError = (error: unknown) => {
  if (axios.isAxiosError(error)) {
    const axiosError = error as AxiosError<{ message: string }>;
    throw new Error(axiosError.response?.data?.message || 'An unexpected error occurred');
  }
  throw error;
};

// Party APIs
export const getParties = async (params?: PaginationParams): Promise<PaginatedResponse<Party>> => {
  try {
    const response = await axios.get(`${API_BASE_URL}/parties`, { params });
    return response.data;
  } catch (error) {
    return handleApiError(error);
  }
};

export const createParty = async (party: Omit<Party, 'id' | 'createdAt' | 'updatedAt'>): Promise<ApiResponse<Party>> => {
  try {
    const response = await axios.post(`${API_BASE_URL}/parties`, party);
    return response.data;
  } catch (error) {
    return handleApiError(error);
  }
};

export const updateParty = async (id: string, party: Partial<Party>): Promise<ApiResponse<Party>> => {
  try {
    const response = await axios.put(`${API_BASE_URL}/parties/${id}`, party);
    return response.data;
  } catch (error) {
    return handleApiError(error);
  }
};

export const deleteParty = async (id: string): Promise<ApiResponse<void>> => {
  try {
    const response = await axios.delete(`${API_BASE_URL}/parties/${id}`);
    return response.data;
  } catch (error) {
    return handleApiError(error);
  }
};

// Payment APIs
export const getPayments = async (params?: PaginationParams): Promise<PaginatedResponse<Payment>> => {
  try {
    const response = await axios.get(`${API_BASE_URL}/payments`, { params });
    return response.data;
  } catch (error) {
    return handleApiError(error);
  }
};

export const createPayment = async (payment: Omit<Payment, 'id' | 'createdAt' | 'updatedAt'>): Promise<ApiResponse<Payment>> => {
  try {
    const response = await axios.post(`${API_BASE_URL}/payments`, payment);
    return response.data;
  } catch (error) {
    return handleApiError(error);
  }
};

export const updatePayment = async (id: string, payment: Partial<Payment>): Promise<ApiResponse<Payment>> => {
  try {
    const response = await axios.put(`${API_BASE_URL}/payments/${id}`, payment);
    return response.data;
  } catch (error) {
    return handleApiError(error);
  }
};

export const deletePayment = async (id: string): Promise<ApiResponse<void>> => {
  try {
    const response = await axios.delete(`${API_BASE_URL}/payments/${id}`);
    return response.data;
  } catch (error) {
    return handleApiError(error);
  }
};

// Check APIs
export const getChecks = async (params?: PaginationParams): Promise<PaginatedResponse<Check>> => {
  try {
    const response = await axios.get(`${API_BASE_URL}/checks`, { params });
    return response.data;
  } catch (error) {
    return handleApiError(error);
  }
};

export const createCheck = async (check: Omit<Check, 'id' | 'createdAt' | 'updatedAt'>): Promise<ApiResponse<Check>> => {
  try {
    const response = await axios.post(`${API_BASE_URL}/checks`, check);
    return response.data;
  } catch (error) {
    return handleApiError(error);
  }
};

export const updateCheck = async (id: string, check: Partial<Check>): Promise<ApiResponse<Check>> => {
  try {
    const response = await axios.put(`${API_BASE_URL}/checks/${id}`, check);
    return response.data;
  } catch (error) {
    return handleApiError(error);
  }
};

// Promissory Note APIs
export const getPromissoryNotes = async (params?: PaginationParams): Promise<PaginatedResponse<PromissoryNote>> => {
  try {
    const response = await axios.get(`${API_BASE_URL}/promissory-notes`, { params });
    return response.data;
  } catch (error) {
    return handleApiError(error);
  }
};

export const createPromissoryNote = async (note: Omit<PromissoryNote, 'id' | 'createdAt' | 'updatedAt'>): Promise<ApiResponse<PromissoryNote>> => {
  try {
    const response = await axios.post(`${API_BASE_URL}/promissory-notes`, note);
    return response.data;
  } catch (error) {
    return handleApiError(error);
  }
};

export const updatePromissoryNote = async (id: string, note: Partial<PromissoryNote>): Promise<ApiResponse<PromissoryNote>> => {
  try {
    const response = await axios.put(`${API_BASE_URL}/promissory-notes/${id}`, note);
    return response.data;
  } catch (error) {
    return handleApiError(error);
  }
};

// Report APIs
export const getPartyStatement = async (partyId: string, startDate?: string, endDate?: string): Promise<ApiResponse<PartyStatement>> => {
  try {
    const response = await axios.get(`${API_BASE_URL}/parties/${partyId}/statement`, {
      params: { startDate, endDate }
    });
    return response.data;
  } catch (error) {
    return handleApiError(error);
  }
};

export const getOverduePayments = async (params?: PaginationParams): Promise<PaginatedResponse<OverduePayment>> => {
  try {
    const response = await axios.get(`${API_BASE_URL}/payments/overdue`, { params });
    return response.data;
  } catch (error) {
    return handleApiError(error);
  }
}; 