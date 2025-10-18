export enum DocumentType {
  INVOICE = 'INVOICE',
  RECEIPT = 'RECEIPT',
  PAYMENT = 'PAYMENT',
  EXPENSE = 'EXPENSE',
  TRANSFER = 'TRANSFER',
}

export enum DocumentStatus {
  DRAFT = 'DRAFT',
  PENDING = 'PENDING',
  APPROVED = 'APPROVED',
  REJECTED = 'REJECTED',
  PAID = 'PAID',
  CANCELLED = 'CANCELLED',
}

export enum DocumentPriority {
  LOW = 'LOW',
  MEDIUM = 'MEDIUM',
  HIGH = 'HIGH',
  URGENT = 'URGENT',
}

export interface DocumentLine {
  id: string;
  description: string;
  amount: number;
  quantity: number;
  unitPrice: number;
  taxRate: number;
  taxAmount: number;
  totalAmount: number;
}

export interface DocumentApproval {
  id: string;
  approverId: string;
  approverName: string;
  status: 'PENDING' | 'APPROVED' | 'REJECTED';
  comment?: string;
  date: Date;
}

export interface DocumentAttachment {
  id: string;
  name: string;
  type: string;
  size: number;
  url: string;
  uploadDate: Date;
}

export interface FinancialDocument {
  id: string;
  number: string;
  type: DocumentType;
  date: Date;
  amount: number;
  currency: string;
  status: DocumentStatus;
  priority: DocumentPriority;
  description?: string;
  lines: DocumentLine[];
  approvals: DocumentApproval[];
  attachments: DocumentAttachment[];
  createdAt: Date;
  updatedAt: Date;
  createdBy: string;
  updatedBy: string;
}

export enum PartyType {
  CUSTOMER = 'CUSTOMER',
  SUPPLIER = 'SUPPLIER',
  EMPLOYEE = 'EMPLOYEE',
  BANK = 'BANK'
}

export enum PaymentType {
  RECEIVABLE = 'RECEIVABLE',
  PAYABLE = 'PAYABLE'
}

export enum PaymentStatus {
  PENDING = 'PENDING',
  PAID = 'PAID',
  OVERDUE = 'OVERDUE',
  CANCELLED = 'CANCELLED'
}

export interface Party {
  id: string;
  name: string;
  type: PartyType;
  code: string;
  taxId?: string;
  address?: string;
  phone?: string;
  email?: string;
  notes?: string;
  createdAt: string;
  updatedAt: string;
}

export interface Payment {
  id: string;
  partyId: string;
  type: PaymentType;
  amount: number;
  currency: string;
  dueDate: string;
  status: PaymentStatus;
  description?: string;
  reference?: string;
  notes?: string;
  createdAt: string;
  updatedAt: string;
}

export interface Check {
  id: string;
  paymentId: string;
  number: string;
  bank: string;
  branch: string;
  account: string;
  issueDate: string;
  dueDate: string;
  status: PaymentStatus;
  notes?: string;
  createdAt: string;
  updatedAt: string;
}

export interface PromissoryNote {
  id: string;
  paymentId: string;
  number: string;
  dueDate: string;
  status: PaymentStatus;
  notes?: string;
  createdAt: string;
  updatedAt: string;
}

export interface PartyStatement {
  party: Party;
  openingBalance: number;
  totalReceivables: number;
  totalPayables: number;
  closingBalance: number;
  transactions: Payment[];
}

export interface OverduePayment {
  payment: Payment;
  party: Party;
  daysOverdue: number;
} 