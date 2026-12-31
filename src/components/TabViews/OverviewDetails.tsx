import { useState, type ReactNode } from 'react';
import {
  X, ArrowUpLeft, BriefcaseBusiness, ChevronDown, CircleCheckBig, History, MessageSquare,
  NotebookPen, Paperclip, Phone, ReceiptText, Ticket,
} from 'lucide-react';
import { PIPELINE_STAGES, TASK_STATUSES } from '../../data/mockCustomers';
import type { ActivityItem, CustomerRecord } from '../../types/crm';
import { formatRial, formatToman, responseTime, toPersianDigits } from '../../utils/format';
import { interactionType, tabLabels, type InteractionTab, type WorkspaceTab } from '../../utils/workspaceTabs';

export type SectionId = Exclude<WorkspaceTab, 'overview'>;

interface Entry {
  id: string;
  title: string;
  meta: ReactNode;
  status?: ReactNode;
  details: ReactNode;
}

const icons = {
  task: CircleCheckBig, note: NotebookPen, deals: BriefcaseBusiness, invoices: ReceiptText,
  tickets: Ticket, files: Paperclip, call: Phone, sms: MessageSquare, system: History,
};
const success = 'text-emerald-700';
const warning = 'text-amber-700';

function OverviewSection({ tab, rows, onOpen, onClose }: {
  tab: SectionId;
  rows: Entry[];
  onOpen?: () => void;
  onClose: () => void;
}) {
  const [showAll, setShowAll] = useState(false);
  const Icon = icons[tab];
  const label = tabLabels[tab];
  const title = (
    <>
      <Icon aria-hidden="true" className="size-4 shrink-0 text-elit-primary" />
      <span className="whitespace-nowrap">{label}</span>
      <span className="text-xs font-medium tabular-nums text-elit-ink-muted">{toPersianDigits(rows.length)}</span>
    </>
  );

  return (
    <section aria-label={label} className="min-w-0 rounded-xl border border-elit-border bg-white">
      <header className="flex flex-wrap items-center gap-2 px-3 py-2">
        <h3 className="me-auto flex items-center gap-2 text-[13.5px] font-semibold">{title}</h3>
        {onOpen && (
          <button type="button" onClick={onOpen} aria-label={`باز کردن تب ${label}`}
            className="inline-flex items-center gap-1 rounded-lg p-1.5 text-xs font-medium text-elit-primary hover:bg-elit-primary-soft">
            رفتن به تب <ArrowUpLeft className="size-3.5" />
          </button>
        )}
        <button type="button" aria-label="بستن جزئیات" onClick={onClose} className="rounded-lg p-2 text-elit-ink-muted hover:bg-elit-surface-muted">
          <X className="size-4" />
        </button>
      </header>
      <div className="mx-3 border-t border-elit-border-subtle">
        {!rows.length && <p className="py-3 text-xs text-elit-ink-muted">هنوز موردی ثبت نشده است.</p>}
        {(showAll ? rows : rows.slice(0, 4)).map(row => (
          <details key={row.id} className="group border-b border-elit-border-subtle last:border-0">
            <summary className="flex cursor-pointer list-none items-center gap-2 rounded-md px-0.5 py-2 hover:bg-elit-surface-muted focus-visible:outline-elit-primary [&::-webkit-details-marker]:hidden">
              <span className="min-w-0 flex-1">
                <span className="block truncate text-[13px] font-medium leading-5 group-open:whitespace-normal group-open:[overflow-wrap:anywhere]">{row.title}</span>
                <span className="mt-0.5 flex flex-wrap items-center justify-between gap-x-2 gap-y-0.5 text-[11.5px] leading-[18px] text-elit-ink-muted tabular-nums">
                  <span className="min-w-0 [overflow-wrap:anywhere]">{row.meta}</span>
                  {row.status && <span className="font-medium text-elit-ink-secondary">{row.status}</span>}
                </span>
              </span>
              <ChevronDown className="size-3.5 shrink-0 text-slate-400 group-open:rotate-180 group-open:text-elit-primary" />
            </summary>
            <div className="mb-2 rounded-lg bg-elit-surface-muted px-3 py-2 text-xs leading-6 whitespace-pre-line text-elit-ink-secondary [overflow-wrap:anywhere]">
              {row.details}
            </div>
          </details>
        ))}
        {rows.length > 4 && (
          <button type="button" aria-expanded={showAll} onClick={() => setShowAll(!showAll)}
            className="w-full rounded-md py-2 text-xs font-medium text-elit-primary hover:bg-elit-primary-soft">
            {showAll ? 'نمایش کمتر' : `نمایش ${toPersianDigits(rows.length - 4)} مورد دیگر`}
          </button>
        )}
      </div>
    </section>
  );
}

function activityRows(items: ActivityItem[], tab: InteractionTab): Entry[] {
  return items.filter(item => interactionType(item.type) === tab).map(item => {
    const timestamp = <>{item.dateGroup} · <bdi>{item.time}</bdi></>;
    const entry: Entry = {
      id: item.id,
      title: item.title,
      meta: timestamp,
      status: <bdi>{item.actor}</bdi>,
      details: item.body || item.relatedBadge || item.title,
    };
    switch (tab) {
      case 'task': {
        const status = TASK_STATUSES.find(option => option.id === item.taskStatusId);
        return {
          ...entry,
          meta: item.taskDue || timestamp,
          status: <span className={status?.isClosed ? success : warning}>{status?.label || item.statusLabel}</span>,
          details: <>{item.body}<div>مسئول کار · <bdi>{item.actor}</bdi> {item.relatedBadge}</div></>,
        };
      }
      case 'sms':
        return {
          ...entry,
          title: item.body || item.title,
          status: <span className={item.smsStatus === 'failed' ? 'text-rose-700' : item.smsStatus === 'received' ? 'text-elit-primary' : success}>{item.statusLabel || item.title}</span>,
          details: <>{item.title} · <bdi dir="ltr">{item.phoneNumber}</bdi><div>{item.smsProvider || item.actor}</div></>,
        };
      case 'call':
        return {
          ...entry,
          status: item.callDuration ? <bdi dir="ltr">{item.callDuration}</bdi> : <span className="text-rose-700">{item.callOutcome === 'missed' ? 'بی‌پاسخ' : item.statusLabel}</span>,
          details: <>
            <bdi dir="ltr">{item.phoneNumber}</bdi> · <bdi>{item.actor}</bdi>
            <div>{item.aiCallSummary || item.body}</div>
            {item.clusterItems?.map((call, i) => <div key={i}>{call.time} · {call.outcome} · <bdi dir="ltr">{call.phone}</bdi></div>)}
          </>,
        };
      case 'note':
        return item.title === 'یادداشت ثبت شد' && item.body
          ? { ...entry, title: item.body, details: <>{item.title} · <bdi>{item.actor}</bdi></> }
          : entry;
      case 'system':
        return entry;
    }
  });
}

export function OverviewDetails({ customer, tab, onOpen, onClose }: {
  customer: CustomerRecord;
  tab: SectionId;
  onOpen?: () => void;
  onClose: () => void;
}) {
  const rows: Record<SectionId, () => Entry[]> = {
    task: () => activityRows(customer.activities, 'task'),
    note: () => activityRows(customer.activities, 'note'),
    deals: () => customer.deals.map(deal => {
      const index = PIPELINE_STAGES.findIndex(stage => stage.id === deal.stageId);
      return {
        id: deal.id, title: deal.title,
        meta: deal.status === 'open' ? (
          <span className="inline-flex items-center gap-1.5 text-elit-primary">
            <span className="flex gap-0.5" aria-hidden="true">
              {PIPELINE_STAGES.map((stage, i) => <span key={stage.id} className={`h-1 w-2 rounded-full ${i <= index ? 'bg-elit-primary' : 'bg-elit-border'}`} />)}
            </span>
            {PIPELINE_STAGES[index]?.shortLabel}
          </span>
        ) : deal.status === 'won' ? 'موفق' : 'از دست رفته',
        status: formatToman(deal.amount),
        details: <>مسئول فروش · <bdi>{deal.owner}</bdi><div>تاریخ پیش‌بینی‌شده · {deal.expectedClose}</div>{deal.productTag}</>,
      };
    }),
    invoices: () => customer.invoices.map(invoice => ({
      id: invoice.id, title: invoice.title, meta: formatRial(invoice.amount),
      status: <span className={invoice.status === 'paid' ? success : warning}>
        {invoice.status === 'paid' ? 'پرداخت‌شده' : invoice.status === 'draft' ? 'پیش‌فاکتور' : 'در انتظار پرداخت'}
      </span>,
      details: <><bdi>{invoice.code}</bdi> · {invoice.date}</>,
    })),
    tickets: () => customer.tickets.map(ticket => ({
      id: ticket.id, title: ticket.subject,
      meta: <><bdi>{ticket.code}</bdi> · {ticket.updatedAt}</>,
      status: ticket.status === 'resolved' ? <span className={success}>حل‌شده</span> :
        <span className={warning}>{ticket.status === 'pending' ? 'در انتظار' : 'باز'}{ticket.priority === 'high' && ' · اولویت بالا'}</span>,
      details: <>اولویت {ticket.priority === 'high' ? 'بالا' : ticket.priority === 'medium' ? 'متوسط' : 'پایین'}
        {ticket.status !== 'resolved' && ticket.responseMinutes != null && ` · ${responseTime(ticket.responseMinutes)}`}</>,
    })),
    files: () => customer.attachments.map(file => ({
      id: file.id, title: file.name, meta: file.uploadedAt, status: file.size,
      details: <>بارگذاری توسط <bdi>{file.uploadedBy}</bdi><div>{file.previewDescription}</div></>,
    })),
    call: () => activityRows(customer.activities, 'call'),
    sms: () => activityRows(customer.activities, 'sms'),
    system: () => activityRows(customer.activities, 'system'),
  };

  return <OverviewSection tab={tab} rows={rows[tab]()} onOpen={onOpen} onClose={onClose} />;
}
