import type { ActivityItem, CustomerRecord, TaskStatusOption, TicketItem } from '../types/crm';

export function isHumanContact(item: ActivityItem): boolean {
  return (
    (item.type === 'sms' && (item.smsStatus === 'received' || item.smsStatus === 'delivered')) ||
    (item.type === 'call' && item.callOutcome === 'answered')
  );
}

export function latestContact(activities: ActivityItem[]) {
  return activities.find(isHumanContact);
}

export interface OpenQueueItem {
  id: string;
  kind: 'ticket' | 'task';
  title: string;
  code?: string;
  statusLabel: string;
  statusTone: 'danger' | 'warning' | 'primary' | 'neutral';
  meta?: string;
  actor?: string;
  urgencyRank: number;
  responseMinutes?: number;
}

export interface OperationalSignal {
  id: string;
  label: string;
  date: string;
  tab: 'sms' | 'call';
}

const ticketPriorityRank: Record<TicketItem['priority'], number> = {
  high: 0,
  medium: 1,
  low: 2,
};

const taskPriorityRank: Record<'high' | 'medium' | 'low', number> = {
  high: 1,
  medium: 2,
  low: 3,
};

export function customerOverview(customer: CustomerRecord, statuses: TaskStatusOption[], _today?: number) {
  const openDeals = [...customer.deals.filter((deal) => deal.status === 'open')].sort(
    (a, b) => b.amount - a.amount
  );

  const pendingInvoices = customer.invoices.filter((invoice) => invoice.status === 'pending');
  const paidInvoices = customer.invoices.filter((invoice) => invoice.status === 'paid');

  // 100% Dynamic Open Queue: strictly built from real open tickets + real open tasks (zero hardcoded assumptions)
  const openTickets = customer.tickets.filter((ticket) => ticket.status !== 'resolved');
  const closedTaskIds = new Set(statuses.filter((s) => s.isClosed).map((s) => s.id));
  const openTasks = customer.activities.filter(
    (item) => item.type === 'task' && !closedTaskIds.has(item.taskStatusId ?? '')
  );

  const openQueue: OpenQueueItem[] = [
    ...openTickets.map((ticket): OpenQueueItem => ({
      id: ticket.id,
      kind: 'ticket',
      code: ticket.code,
      title: ticket.subject,
      statusLabel: ticket.status === 'pending' ? 'در انتظار پاسخ' : 'تیکت باز',
      statusTone: ticket.priority === 'high' ? 'danger' : 'warning',
      meta: ticket.updatedAt,
      responseMinutes: ticket.responseMinutes,
      urgencyRank: ticketPriorityRank[ticket.priority],
    })),
    ...openTasks.map((task): OpenQueueItem => {
      const statusObj = statuses.find((s) => s.id === task.taskStatusId);
      const tone = statusObj?.tone === 'danger'
        ? 'danger'
        : statusObj?.tone === 'warning'
          ? 'warning'
          : statusObj?.tone === 'primary'
            ? 'primary'
            : 'neutral';
      return {
        id: task.id,
        kind: 'task',
        title: task.title,
        statusLabel: statusObj?.label || task.statusLabel || 'باز',
        statusTone: tone,
        meta: task.taskDue,
        actor: task.actor,
        urgencyRank: taskPriorityRank[task.taskPriority ?? 'medium'],
      };
    }),
  ].sort((a, b) => a.urgencyRank - b.urgencyRank);

  // Real dialogue stream: up to 3 most recent successful human conversations (SMS + answered calls)
  const recentDialogue = customer.activities.filter(isHumanContact).slice(0, 3);

  // Unified chronological human story feed for Overview V2 (SMS, Calls, Notes, Missed/Failed Alerts — zero system/task noise)
  const unifiedFeed = customer.activities
    .filter(
      (item) =>
        item.type === 'sms' ||
        item.type === 'call' ||
        item.type === 'call_cluster' ||
        item.type === 'note'
    )
    .slice(0, 6);

  // Latest human note
  const latestNote = customer.activities.find((item) => item.type === 'note') ?? null;

  // Operational risk / exception signals (failed SMS, missed calls) — dynamic, only shown when present
  const signals: OperationalSignal[] = [];
  const failedSms = customer.activities.find((item) => item.type === 'sms' && item.smsStatus === 'failed');
  if (failedSms) {
    signals.push({
      id: failedSms.id,
      label: 'پیامک ناموفق',
      date: failedSms.dateGroup,
      tab: 'sms',
    });
  }
  const missedCall = customer.activities.find(
    (item) => (item.type === 'call' || item.type === 'call_cluster') && item.callOutcome === 'missed'
  );
  if (missedCall) {
    signals.push({
      id: missedCall.id,
      label: missedCall.clusterItems
        ? `${missedCall.clusterItems.length} تماس بی‌پاسخ متوالی`
        : 'تماس بی‌پاسخ',
      date: missedCall.dateGroup,
      tab: 'call',
    });
  }

  const systemEvents = customer.activities.filter((item) => item.type === 'system');

  return {
    openQueue,
    openTicketsCount: openTickets.length,
    openTasksCount: openTasks.length,
    contact: recentDialogue[0],
    recentDialogue,
    unifiedFeed,
    latestNote,
    signals,
    openDeals,
    primaryDeal: openDeals[0] ?? null,
    otherOpenDeals: openDeals.slice(1),
    openToman: openDeals.reduce((sum, deal) => sum + deal.amount, 0),
    pending: pendingInvoices,
    pendingRial: pendingInvoices.reduce((sum, invoice) => sum + invoice.amount, 0),
    paidCount: paidInvoices.length,
    paidRial: paidInvoices.reduce((sum, invoice) => sum + invoice.amount, 0),
    recentFiles: customer.attachments.slice(0, 3),
    systemCount: systemEvents.length,
  };
}
