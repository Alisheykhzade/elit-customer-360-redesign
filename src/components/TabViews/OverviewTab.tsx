import { useState } from 'react';
import {
  AlertTriangle,
  CheckCheck,
  ClipboardList,
  Clock3,
  FileText,
  Headphones,
  History,
  MessageSquareMore,
  MessageSquareShare,
  NotebookPen,
  PhoneIncoming,
  PhoneMissed,
  PhoneOutgoing,
  Plus,
  Reply,
  Sparkles,
} from 'lucide-react';
import { DEMO_TODAY, PIPELINE_STAGES, TASK_STATUSES } from '../../data/mockCustomers';
import type { ActivityItem, CustomerRecord } from '../../types/crm';
import { customerOverview, type OpenQueueItem } from '../../utils/customerOverview';
import { formatRial, formatToman, responseTime, toPersianDigits } from '../../utils/format';
import type { WorkspaceTab } from '../../utils/workspaceTabs';
import { ElitBadge, type ElitBadgeTone } from '../ui/ElitPrimitives';
import { OverviewDetails, type SectionId } from './OverviewDetails';

interface OverviewTabProps {
  customer: CustomerRecord;
  hidden: WorkspaceTab[];
  onNavigate: (tab: WorkspaceTab) => void;
  onMessage: () => void;
  onCreateTask: () => void;
}

type FeedFilter = 'all' | 'comms' | 'notes' | 'alerts';

function shortDate(dateGroup: string): string {
  if (dateGroup.startsWith('امروز')) return 'امروز';
  const parts = dateGroup.trim().split(/\s+/);
  return parts.length >= 2 ? `${parts[0]} ${parts[1]}` : dateGroup;
}

function mapQueueTone(tone: OpenQueueItem['statusTone']): ElitBadgeTone {
  if (tone === 'danger') return 'rose';
  if (tone === 'warning') return 'amber';
  if (tone === 'primary') return 'primary';
  return 'neutral';
}

function isAlertItem(item: ActivityItem): boolean {
  return (
    (item.type === 'sms' && item.smsStatus === 'failed') ||
    ((item.type === 'call' || item.type === 'call_cluster') && item.callOutcome === 'missed')
  );
}

function DialogueIcon({ item }: { item: ActivityItem }) {
  if (item.type === 'note') {
    return <NotebookPen className="size-3.5 text-purple-600 shrink-0" />;
  }
  if (item.type === 'sms') {
    if (item.smsStatus === 'failed') {
      return <AlertTriangle className="size-3.5 text-rose-600 shrink-0" />;
    }
    return item.smsStatus === 'received' ? (
      <MessageSquareMore className="size-3.5 text-elit-primary shrink-0" />
    ) : (
      <MessageSquareShare className="size-3.5 text-[#6E7480] shrink-0" />
    );
  }
  if (item.callOutcome === 'missed') {
    return <PhoneMissed className="size-3.5 text-rose-600 shrink-0" />;
  }
  return item.callDirection === 'inbound' ? (
    <PhoneIncoming className="size-3.5 text-emerald-600 shrink-0" />
  ) : (
    <PhoneOutgoing className="size-3.5 text-emerald-600 shrink-0" />
  );
}

function getFeedAccent(item: ActivityItem): string {
  if (isAlertItem(item)) return 'bg-rose-500';
  if (item.type === 'note') return 'bg-purple-500';
  if (item.type === 'sms') return item.smsStatus === 'received' ? 'bg-elit-primary' : 'bg-[#94A3B8]';
  return 'bg-emerald-500';
}

function getFeedLabel(item: ActivityItem): string {
  if (item.type === 'note') return item.title === 'یادداشت ثبت شد' ? 'یادداشت' : item.title;
  if (item.type === 'sms') {
    if (item.smsStatus === 'failed') return 'پیامک ناموفق';
    return item.smsStatus === 'received' ? 'پیامک دریافتی' : 'پیامک ارسالی';
  }
  return item.title;
}

export function OverviewTab({
  customer,
  hidden,
  onNavigate,
  onMessage,
  onCreateTask,
}: OverviewTabProps) {
  const [feedFilter, setFeedFilter] = useState<FeedFilter>('all');
  const [inlineSection, setInlineSection] = useState<SectionId | null>(null);

  const data = customerOverview(customer, TASK_STATUSES, DEMO_TODAY);

  function openSection(tab: SectionId) {
    if (!hidden.includes(tab)) {
      onNavigate(tab);
      document.querySelector('main [role="tablist"]')?.scrollIntoView({ block: 'nearest' });
      return;
    }
    setInlineSection((prev) => (prev === tab ? null : tab));
  }

  const visibleQueue = data.openQueue.slice(0, 4);
  const alertCount = data.unifiedFeed.filter(isAlertItem).length;

  const filteredFeed = data.unifiedFeed.filter((item) => {
    if (feedFilter === 'all') return true;
    if (feedFilter === 'notes') return item.type === 'note';
    if (feedFilter === 'alerts') return isAlertItem(item);
    return (item.type === 'sms' || item.type === 'call') && !isAlertItem(item);
  });

  return (
    <section aria-label="نمای کلی مشتری" className="@container space-y-4">
      {/* 1. Single-Line Architectural Metric Ribbon (0.3s Executive Scan) */}
      <div className="rounded-[12px] border border-elit-border bg-white overflow-hidden grid grid-cols-2 @min-[680px]:grid-cols-4 divide-y @min-[680px]:divide-y-0 divide-x divide-x-reverse divide-elit-border-subtle">
        <button
          type="button"
          onClick={() => openSection(data.openTicketsCount > 0 ? 'tickets' : 'task')}
          className="group text-start px-4 py-3.5 hover:bg-[#FBFBFE] transition-colors"
        >
          <div className="flex items-center gap-1.5 text-[11.5px] text-elit-ink-muted">
            <span
              className={`size-1.5 rounded-full ${
                data.openQueue.length > 0 ? 'bg-amber-500' : 'bg-emerald-500'
              }`}
            />
            <span>موارد باز</span>
          </div>
          <div className="mt-1 flex items-baseline gap-1.5">
            <span className="text-[17px] font-bold text-elit-ink group-hover:text-elit-primary tabular-nums transition-colors">
              {toPersianDigits(data.openQueue.length)} مورد
            </span>
            {data.openQueue.length > 0 && (
              <span className="text-[11px] text-elit-ink-muted truncate tabular-nums">
                ({toPersianDigits(data.openTicketsCount)} تیکت · {toPersianDigits(data.openTasksCount)} کار)
              </span>
            )}
          </div>
        </button>

        <button
          type="button"
          onClick={() => openSection('deals')}
          className="group text-start px-4 py-3.5 hover:bg-[#FBFBFE] transition-colors"
        >
          <div className="flex items-center gap-1.5 text-[11.5px] text-elit-ink-muted">
            <span className="size-1.5 rounded-full bg-elit-primary" />
            <span>فرصت‌های باز</span>
          </div>
          <div className="mt-1 flex items-baseline gap-1.5">
            <span className="text-[17px] font-bold text-elit-ink group-hover:text-elit-primary tabular-nums transition-colors">
              {data.openToman > 0 ? formatToman(data.openToman, true) : '۰'}
            </span>
            {data.openDeals.length > 0 && (
              <span className="text-[11px] text-elit-primary font-medium tabular-nums">
                {toPersianDigits(data.openDeals.length)} فرصت
              </span>
            )}
          </div>
        </button>

        <button
          type="button"
          onClick={() => openSection('invoices')}
          className="group text-start px-4 py-3.5 hover:bg-[#FBFBFE] transition-colors"
        >
          <div className="flex items-center gap-1.5 text-[11.5px] text-elit-ink-muted">
            <span
              className={`size-1.5 rounded-full ${
                data.pendingRial > 0 ? 'bg-amber-500' : 'bg-slate-300'
              }`}
            />
            <span>در انتظار پرداخت</span>
          </div>
          <div className="mt-1 flex items-baseline gap-1.5">
            <span
              className={`text-[17px] font-bold tabular-nums transition-colors ${
                data.pendingRial > 0
                  ? 'text-amber-800 group-hover:text-elit-primary'
                  : 'text-elit-ink-muted'
              }`}
            >
              {data.pendingRial > 0 ? formatRial(data.pendingRial, true) : '۰ ریال'}
            </span>
          </div>
        </button>

        <button
          type="button"
          onClick={() => openSection('invoices')}
          className="group text-start px-4 py-3.5 hover:bg-[#FBFBFE] transition-colors"
        >
          <div className="flex items-center gap-1.5 text-[11.5px] text-elit-ink-muted">
            <span className="size-1.5 rounded-full bg-emerald-500" />
            <span>مجموع خرید</span>
          </div>
          <div className="mt-1 flex items-baseline gap-1.5">
            <span className="text-[17px] font-bold text-elit-ink group-hover:text-elit-primary tabular-nums transition-colors">
              {data.paidRial > 0 ? formatRial(data.paidRial, true) : '۰ ریال'}
            </span>
            {data.paidCount > 0 && (
              <span className="text-[11px] text-elit-ink-muted tabular-nums">
                ({toPersianDigits(data.paidCount)} فاکتور)
              </span>
            )}
          </div>
        </button>
      </div>

      {/* 2. Asymmetric 2-Zone Workspace: 62% Live Human Briefing Feed + 38% Active Rail */}
      <div className="grid gap-4 @min-[760px]:grid-cols-[1.55fr_1fr] items-start">
        {/* RIGHT (62%): Unified Chronological Briefing Feed */}
        <article className="rounded-[12px] border border-elit-border bg-white overflow-hidden">
          <header className="px-4 py-3 border-b border-elit-border-subtle flex flex-wrap items-center justify-between gap-2 bg-[#FBFBFE]/70">
            <div className="flex items-center gap-2">
              <h2 className="text-[14px] font-bold text-elit-ink">جریان اخیر پرونده</h2>
              <div className="flex items-center gap-1">
                {(
                  [
                    ['all', 'همه'],
                    ['comms', 'گفتگوها'],
                    ['notes', 'یادداشت'],
                    ...(alertCount > 0
                      ? ([['alerts', `هشدار (${toPersianDigits(alertCount)})`]] as const)
                      : []),
                  ] as Array<[FeedFilter, string]>
                ).map(([id, label]) => (
                  <button
                    key={id}
                    type="button"
                    onClick={() => setFeedFilter(id)}
                    className={`h-6 rounded-md px-2 text-[11.5px] font-medium transition-colors ${
                      feedFilter === id
                        ? id === 'alerts'
                          ? 'bg-rose-100 text-rose-800'
                          : 'bg-[#EEF2FF] text-elit-primary'
                        : 'text-[#6E7480] hover:bg-white hover:text-elit-ink'
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>
            </div>

            <button
              type="button"
              onClick={onMessage}
              className="inline-flex items-center gap-1 text-xs font-medium text-elit-primary hover:underline"
            >
              <Reply className="size-3.5" />
              <span>ارسال پیام</span>
            </button>
          </header>

          {filteredFeed.length > 0 ? (
            <ul className="divide-y divide-elit-border-subtle">
              {filteredFeed.map((item) => {
                const targetTab: SectionId =
                  item.type === 'note' ? 'note' : item.type === 'sms' ? 'sms' : 'call';
                const alert = isAlertItem(item);
                const snippet =
                  item.body ||
                  item.aiCallSummary ||
                  (item.callDuration ? `مدت مکالمه: ${item.callDuration}` : '');

                return (
                  <li key={item.id}>
                    <button
                      type="button"
                      onClick={() => openSection(targetTab)}
                      className={`group w-full text-start px-4 py-3 flex items-stretch gap-3 transition-colors ${
                        alert ? 'bg-rose-50/30 hover:bg-rose-50/60' : 'hover:bg-[#FBFBFE]'
                      }`}
                    >
                      <span
                        aria-hidden="true"
                        className={`w-[3px] rounded-full shrink-0 my-0.5 ${getFeedAccent(item)}`}
                      />

                      <div className="min-w-0 flex-1 space-y-1">
                        <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[12px]">
                          <span
                            className={`inline-flex items-center gap-1.5 font-semibold ${
                              alert ? 'text-rose-800' : 'text-elit-ink'
                            }`}
                          >
                            <DialogueIcon item={item} />
                            <span>{getFeedLabel(item)}</span>
                          </span>

                          {item.callDuration && (
                            <span className="rounded bg-[#F5F6F9] px-1.5 py-0.5 text-[11px] font-medium text-elit-ink-secondary tabular-nums">
                              {item.callDuration}
                            </span>
                          )}

                          {item.aiCallSummary && (
                            <Sparkles
                              className="size-3 text-elit-primary shrink-0"
                              aria-label="دارای خلاصه هوشمند"
                            />
                          )}

                          <span className="text-elit-border">·</span>
                          <span className="text-elit-ink-muted tabular-nums">
                            {shortDate(item.dateGroup)}، <bdi dir="ltr">{item.time}</bdi>
                          </span>
                          <span className="hidden @min-[520px]:inline text-elit-ink-muted">
                            · <bdi>{item.actor}</bdi>
                          </span>
                        </div>

                        {snippet && (
                          <p className="text-[13px] leading-6 text-elit-ink-secondary group-hover:text-elit-ink line-clamp-2 [overflow-wrap:anywhere] transition-colors">
                            {snippet}
                          </p>
                        )}
                      </div>
                    </button>
                  </li>
                );
              })}
            </ul>
          ) : (
            <div className="px-4 py-8 text-center text-xs text-elit-ink-muted">
              موردی با این فیلتر ثبت نشده است.
            </div>
          )}
        </article>

        {/* LEFT (38%): Unified Active Rail (Open Queue + 5-Step Segmented Pipeline + Files) */}
        <div className="rounded-[12px] border border-elit-border bg-[#FAFBFD]/80 divide-y divide-elit-border-subtle overflow-hidden">
          {/* 2A. Open Tickets & Tasks */}
          <section className="p-4 space-y-2.5">
            <div className="flex items-center justify-between gap-2">
              <h3 className="text-[12.5px] font-bold text-elit-ink">کارها و تیکت‌های باز</h3>
              <button
                type="button"
                onClick={onCreateTask}
                className="inline-flex items-center gap-1 text-[11.5px] font-medium text-elit-primary hover:underline"
              >
                <Plus className="size-3" />
                <span>ثبت کار</span>
              </button>
            </div>

            {visibleQueue.length > 0 ? (
              <ul className="space-y-2">
                {visibleQueue.map((item) => {
                  const isTicket = item.kind === 'ticket';
                  return (
                    <li key={item.id}>
                      <button
                        type="button"
                        onClick={() => openSection(isTicket ? 'tickets' : 'task')}
                        className="group w-full text-start rounded-[10px] border border-elit-border bg-white hover:border-[#C5D0F6] p-2.5 space-y-1.5 transition-colors"
                      >
                        <div className="flex items-start justify-between gap-2">
                          <span className="inline-flex items-center gap-1.5 text-[11px] font-medium text-elit-ink-muted">
                            {isTicket ? (
                              <Headphones className="size-3.5 text-sky-600 shrink-0" />
                            ) : (
                              <ClipboardList className="size-3.5 text-amber-600 shrink-0" />
                            )}
                            <span>
                              {isTicket ? (
                                <>
                                  تیکت <bdi>{item.code}</bdi>
                                </>
                              ) : (
                                'کار باز'
                              )}
                            </span>
                          </span>

                          <ElitBadge tone={mapQueueTone(item.statusTone)}>
                            {item.statusLabel}
                          </ElitBadge>
                        </div>

                        <div className="text-[13px] font-semibold text-elit-ink group-hover:text-elit-primary leading-5 line-clamp-2 transition-colors">
                          {item.title}
                        </div>

                        <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[11px] text-elit-ink-muted tabular-nums">
                          {item.meta && <span>{item.meta}</span>}
                          {item.responseMinutes != null && (
                            <span className="inline-flex items-center gap-1 font-semibold text-[#A04A12]">
                              <Clock3 className="size-3" />
                              {responseTime(item.responseMinutes)}
                            </span>
                          )}
                        </div>
                      </button>
                    </li>
                  );
                })}
              </ul>
            ) : (
              <div className="rounded-[9px] bg-white border border-dashed border-elit-border px-3 py-3 flex items-center gap-2 text-xs text-elit-ink-muted">
                <CheckCheck className="size-4 text-emerald-600 shrink-0" />
                <span>مورد بازی ثبت نشده است.</span>
              </div>
            )}
          </section>

          {/* 2B. Visual 5-Step Segmented Pipeline for EVERY Open Deal */}
          <section className="p-4 space-y-2.5">
            <div className="flex items-center justify-between gap-2">
              <h3 className="text-[12.5px] font-bold text-elit-ink">مسیر فروش فعال</h3>
              {data.openDeals.length > 0 && (
                <button
                  type="button"
                  onClick={() => openSection('deals')}
                  className="text-[11.5px] font-medium text-elit-primary hover:underline"
                >
                  همه ({toPersianDigits(data.openDeals.length)})
                </button>
              )}
            </div>

            {data.openDeals.length > 0 ? (
              <ul className="space-y-2">
                {data.openDeals.slice(0, 3).map((deal) => {
                  const stageIdx = Math.max(
                    0,
                    PIPELINE_STAGES.findIndex((s) => s.id === deal.stageId)
                  );
                  const stage = PIPELINE_STAGES[stageIdx] ?? PIPELINE_STAGES[0];

                  return (
                    <li key={deal.id}>
                      <button
                        type="button"
                        onClick={() => openSection('deals')}
                        className="group w-full text-start rounded-[10px] border border-elit-border bg-white hover:border-[#C5D0F6] p-2.5 space-y-2 transition-colors"
                      >
                        <div className="flex items-start justify-between gap-2">
                          <span className="text-[12.5px] font-semibold text-elit-ink group-hover:text-elit-primary leading-5 line-clamp-1">
                            {deal.title}
                          </span>
                          <span className="shrink-0 text-[12px] font-bold text-elit-ink tabular-nums">
                            {formatToman(deal.amount, true)}
                          </span>
                        </div>

                        <div className="space-y-1">
                          <div className="grid grid-cols-5 gap-1" aria-hidden="true">
                            {PIPELINE_STAGES.map((st, idx) => (
                              <span
                                key={st.id}
                                className={`h-1.5 rounded-full ${
                                  idx <= stageIdx ? 'bg-elit-primary' : 'bg-[#E5E9F5]'
                                }`}
                              />
                            ))}
                          </div>
                          <div className="flex items-center justify-between text-[11px] text-elit-ink-muted tabular-nums">
                            <span>{stage.shortLabel}</span>
                            <span className="font-semibold text-elit-primary">
                              {toPersianDigits(stage.probability)}٪
                            </span>
                          </div>
                        </div>
                      </button>
                    </li>
                  );
                })}
              </ul>
            ) : (
              <p className="text-xs text-elit-ink-muted">فرصت فروش بازی ثبت نشده است.</p>
            )}
          </section>

          {/* 2C. Quiet Compact Attachments & System Audit */}
          {(data.recentFiles.length > 0 || data.systemCount > 0) && (
            <section className="px-4 py-3 space-y-2">
              {data.recentFiles.length > 0 && (
                <div className="flex flex-wrap items-center gap-1.5">
                  {data.recentFiles.map((file) => (
                    <button
                      key={file.id}
                      type="button"
                      onClick={() => openSection('files')}
                      title={`${file.name} · ${file.size}`}
                      className="inline-flex items-center gap-1.5 max-w-full rounded-lg border border-elit-border bg-white hover:border-[#C5D0F6] hover:text-elit-primary px-2 py-1 text-[11.5px] text-elit-ink-secondary transition-colors"
                    >
                      <FileText className="size-3 shrink-0 text-elit-ink-muted" />
                      <span className="truncate">{file.name}</span>
                    </button>
                  ))}
                </div>
              )}

              {data.systemCount > 0 && (
                <button
                  type="button"
                  onClick={() => openSection('system')}
                  className="inline-flex items-center gap-1.5 text-[11px] text-elit-ink-muted hover:text-elit-primary transition-colors"
                >
                  <History className="size-3" />
                  <span className="tabular-nums">
                    {toPersianDigits(data.systemCount)} رویداد سیستمی
                  </span>
                </button>
              )}
            </section>
          )}
        </div>
      </div>

      {/* Inline Fallback Details (only if a section's tab is hidden in LayoutDialog) */}
      {inlineSection && (
        <OverviewDetails
          key={inlineSection}
          tab={inlineSection}
          customer={customer}
          onClose={() => setInlineSection(null)}
        />
      )}
    </section>
  );
}
