export type LeadStatus = 'NUEVO' | 'CONTACTADO' | 'CERRADO';

export interface DiagnosticLead {
  id: string;
  company: string;
  email: string;
  plan: string;
  processDescription: string;
  estimatedMonthlySavingsEur?: number;
  status: LeadStatus;
  createdAt: string;
}

export interface CreateLeadInput {
  company: string;
  email: string;
  plan: string;
  processDescription: string;
  estimatedMonthlySavingsEur?: number;
}

export interface UpdateLeadStatusInput {
  id: string;
  status: LeadStatus;
}

export interface LeadServiceMode {
  isConnected: boolean;
  mode: 'aws' | 'local';
  label: string;
}