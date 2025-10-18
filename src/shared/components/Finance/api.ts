import axios from 'axios';
import { FinancialDocument, DocumentLine, DocumentApproval, DocumentAttachment } from './types';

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

export const financialDocumentApi = {
  // Get all documents with pagination and filters
  getDocuments: async (params: {
    page?: number;
    limit?: number;
    type?: string;
    status?: string;
    startDate?: string;
    endDate?: string;
  }) => {
    const response = await api.get('/financial-documents', { params });
    return response.data;
  },

  // Get a single document by ID
  getDocument: async (id: string) => {
    const response = await api.get(`/financial-documents/${id}`);
    return response.data;
  },

  // Create a new document
  createDocument: async (document: Omit<FinancialDocument, 'id' | 'createdAt' | 'updatedAt'>) => {
    const response = await api.post('/financial-documents', document);
    return response.data;
  },

  // Update an existing document
  updateDocument: async (id: string, document: Partial<FinancialDocument>) => {
    const response = await api.put(`/financial-documents/${id}`, document);
    return response.data;
  },

  // Delete a document
  deleteDocument: async (id: string) => {
    await api.delete(`/financial-documents/${id}`);
  },

  // Add a line to a document
  addDocumentLine: async (documentId: string, line: Omit<DocumentLine, 'id'>) => {
    const response = await api.post(`/financial-documents/${documentId}/lines`, line);
    return response.data;
  },

  // Update a document line
  updateDocumentLine: async (documentId: string, lineId: string, line: Partial<DocumentLine>) => {
    const response = await api.put(`/financial-documents/${documentId}/lines/${lineId}`, line);
    return response.data;
  },

  // Delete a document line
  deleteDocumentLine: async (documentId: string, lineId: string) => {
    await api.delete(`/financial-documents/${documentId}/lines/${lineId}`);
  },

  // Add an approval to a document
  addDocumentApproval: async (documentId: string, approval: Omit<DocumentApproval, 'id' | 'date'>) => {
    const response = await api.post(`/financial-documents/${documentId}/approvals`, approval);
    return response.data;
  },

  // Update an approval status
  updateApprovalStatus: async (
    documentId: string,
    approvalId: string,
    status: DocumentApproval['status'],
    comment?: string
  ) => {
    const response = await api.put(`/financial-documents/${documentId}/approvals/${approvalId}`, {
      status,
      comment,
    });
    return response.data;
  },

  // Upload an attachment
  uploadAttachment: async (documentId: string, file: File) => {
    const formData = new FormData();
    formData.append('file', file);
    const response = await api.post(`/financial-documents/${documentId}/attachments`, formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    return response.data;
  },

  // Delete an attachment
  deleteAttachment: async (documentId: string, attachmentId: string) => {
    await api.delete(`/financial-documents/${documentId}/attachments/${attachmentId}`);
  },
}; 