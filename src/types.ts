export type LeadStatus = 'new' | 'contacted' | 'follow-up' | 'converted' | 'lost';

export interface Lead {
  id: string;
  name: string;
  email: string;
  phone: string;
  company: string;
  service: string;
  status: LeadStatus;
  value: number;
  lastContacted: string;
  nextFollowUp?: string;
  notes: string[];
  ownerId: string;
}

export interface Task {
  id: string;
  title: string;
  dueDate: string;
  completed: boolean;
  priority: 'low' | 'medium' | 'high';
  leadId?: string;
  ownerId: string;
}

export interface Meeting {
  id: string;
  leadId: string;
  title: string;
  date: string;
  notes: string;
  ownerId: string;
}

export interface Payment {
  id: string;
  leadId: string;
  amount: number;
  date: string;
  status: 'pending' | 'completed' | 'failed';
  invoiceNumber: string;
  ownerId: string;
}

export interface Quotation {
  id: string;
  leadId: string;
  amount: number;
  date: string;
  status: 'draft' | 'sent' | 'accepted' | 'rejected';
  items: string;
  ownerId: string;
}
