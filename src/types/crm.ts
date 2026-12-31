export type RecordKind = 'person' | 'company';

export type ActivityType =
  | 'call'
  | 'call_cluster'
  | 'note'
  | 'task'
  | 'sms'
  | 'ticket'
  | 'invoice'
  | 'system';

export type HealthLevel = 'healthy' | 'attention' | 'risk';

export interface PipelineStage {
  id: string;
  label: string;
  shortLabel: string;
  probability: number;
}

export interface TaskStatusOption {
  id: string;
  label: string;
  tone: 'success' | 'warning' | 'danger' | 'neutral' | 'primary';
  isClosed?: boolean;
}

export interface Deal {
  id: string;
  title: string;
  amount: number; // Toman
  stageId: string;
  status: 'open' | 'won' | 'lost';
  owner: string;
  expectedClose: string;
  updatedAt: string;
  productTag?: string;
  blockedByTicketId?: string;
}

export interface ActivityItem {
  id: string;
  type: ActivityType;
  dateGroup: string; // e.g. 'امروز · ۳۰ آذر ۱۴۰۵'
  time: string; // e.g. '۱۱:۴۵'
  title: string;
  body?: string;
  actor: string;
  pinned?: boolean;
  smsStatus?: 'received' | 'delivered' | 'failed';
  smsProvider?: string;
  // Call specifics
  callDirection?: 'inbound' | 'outbound';
  callOutcome?: 'answered' | 'missed' | 'voicemail';
  callDuration?: string;
  phoneNumber?: string;
  aiCallSummary?: string;
  clusterItems?: Array<{ time: string; outcome: string; phone: string }>;
  // Task specifics (custom admin-defined statuses)
  taskStatusId?: string;
  taskPriority?: 'high' | 'medium' | 'low';
  taskDue?: string;
  relatedTicketId?: string;
  taskSource?: string;
  // Related entity badge
  relatedBadge?: string;
  // Invoice / Ticket specifics
  amount?: number;
  statusLabel?: string;
  statusTone?: 'success' | 'warning' | 'danger' | 'neutral' | 'primary';
}

export interface InvoiceItem {
  id: string;
  code: string;
  title: string;
  amount: number;
  date: string;
  status: 'paid' | 'pending' | 'draft';
}

export interface TicketItem {
  id: string;
  code: string;
  subject: string;
  status: 'open' | 'pending' | 'resolved';
  priority: 'high' | 'medium' | 'low';
  updatedAt: string;
  responseMinutes?: number; // Remaining at the last CRM refresh
}

export interface AttachmentItem {
  id: string;
  name: string;
  size: string;
  type: 'pdf' | 'image' | 'doc' | 'audio';
  uploadedAt: string;
  uploadedBy: string;
  previewUrl?: string;
  previewDescription?: string;
}

export interface LinkedContact {
  id: string;
  name: string;
  role: string;
  phone: string;
  isPrimary?: boolean;
  recordId?: string;
}

export interface AIInsight {
  generatedAt: string;
  summary: string;
  commitments: string[];
  risks: string[];
  nextAction: {
    label: string;
    detail: string;
    actionType: 'task' | 'sms' | 'call';
    prefillText: string;
  };
}

export interface CustomerField {
  key: string;
  label: string;
  value: string;
  editable?: boolean;
  isLinkToRecordId?: string;
  isPhone?: boolean;
  badgeTone?: 'primary' | 'success' | 'neutral';
}

export interface LifecycleStageOption {
  id: string;
  label: string;
  tone: 'success' | 'primary' | 'warning' | 'neutral';
}

export interface CustomerRecord {
  id: string;
  kind: RecordKind;
  name: string;
  subtitle?: string;
  companyName?: string;
  relatedCompanyIds?: string[];
  statusLabel: string;
  statusTone: 'success' | 'primary' | 'warning' | 'neutral';
  healthScore: number;
  healthLevel: HealthLevel;
  healthLabel: string;
  owner: string;
  phone: string;
  email?: string;
  createdAt: string;
  createdBy: string;
  tags: string[];
  fields: CustomerField[];
  linkedContacts?: LinkedContact[];
  aiInsight: AIInsight | null;
  pendingAiInsight: AIInsight; // Used when user clicks "تولید تحلیل"
  deals: Deal[];
  activities: ActivityItem[];
  invoices: InvoiceItem[];
  tickets: TicketItem[];
  attachments: AttachmentItem[];
}
