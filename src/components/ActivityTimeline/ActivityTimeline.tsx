import { useState, useMemo } from 'react';
import {
  PhoneIncoming,
  PhoneOutgoing,
  PhoneMissed,
  StickyNote,
  ClipboardList,
  MessageSquare,
  Settings2,
  Sparkles,
  ChevronDown,
  ChevronUp,
} from 'lucide-react';
import type { ActivityItem, ActivityType } from '../../types/crm';
import { TASK_STATUSES } from '../../data/mockCustomers';
import {
  ElitBadge,
  ElitButton,
  ElitFilterPills,
  ElitSearchInput,
  type ElitBadgeTone,
} from '../ui/ElitPrimitives';
import { toPersianDigits } from '../../utils/format';

type TimelineFilter = 'all' | 'call' | 'sms' | 'task' | 'note' | 'system';

interface ActivityTimelineProps {
  activities: ActivityItem[];
  onComposeMessage: () => void;
  onChangeTaskStatus: (activityId: string, statusId: string) => void;
}

const timelineColumns =
  '@min-[500px]:grid-cols-[100px_minmax(0,1fr)_124px_24px] @min-[640px]:grid-cols-[108px_minmax(0,1fr)_120px_142px_28px]';

const FILTER_DEFS: Array<{ id: TimelineFilter; label: string }> = [
  { id: 'all', label: 'همه' },
  { id: 'call', label: 'تماس‌ها' },
  { id: 'sms', label: 'پیام‌ها' },
  { id: 'task', label: 'کارها' },
  { id: 'note', label: 'یادداشت‌ها' },
  { id: 'system', label: 'سیستمی' },
];

function isTimelineInteraction(type: ActivityType): boolean {
  // Invoices & Tickets live exclusively in their own tabs — never duplicate them here
  return type !== 'invoice' && type !== 'ticket';
}

function matchesFilter(type: ActivityType, filter: TimelineFilter): boolean {
  if (!isTimelineInteraction(type)) return false;
  if (filter === 'all') return true;
  if (filter === 'call') return type === 'call' || type === 'call_cluster';
  return type === filter;
}

function getShortDate(dateGroup: string): string {
  if (dateGroup.startsWith('امروز')) return 'امروز';
  const parts = dateGroup.trim().split(/\s+/);
  return parts.length >= 2 ? `${parts[0]} ${parts[1]}` : dateGroup;
}

interface TypeMeta {
  label: string;
  iconColor: string;
  Icon: typeof StickyNote;
}

function getTypeMeta(item: ActivityItem): TypeMeta {
  if (item.type === 'call' || item.type === 'call_cluster') {
    if (item.callOutcome === 'missed') {
      return {
        label: item.type === 'call_cluster' ? 'تماس‌های بی‌پاسخ' : 'تماس بی‌پاسخ',
        iconColor: 'text-rose-600',
        Icon: PhoneMissed,
      };
    }
    return {
      label: item.callDirection === 'inbound' ? 'تماس ورودی' : 'تماس خروجی',
      iconColor: 'text-emerald-600',
      Icon: item.callDirection === 'inbound' ? PhoneIncoming : PhoneOutgoing,
    };
  }
  if (item.type === 'note') {
    return { label: 'یادداشت', iconColor: 'text-purple-600', Icon: StickyNote };
  }
  if (item.type === 'task') {
    return { label: 'کار', iconColor: 'text-amber-600', Icon: ClipboardList };
  }
  if (item.type === 'sms') {
    return { label: 'پیام', iconColor: 'text-[#2447D8]', Icon: MessageSquare };
  }
  return { label: 'سیستمی', iconColor: 'text-[#6E7480]', Icon: Settings2 };
}

function mapStatusTone(tone?: ActivityItem['statusTone']): ElitBadgeTone {
  if (tone === 'success') return 'emerald';
  if (tone === 'warning') return 'amber';
  if (tone === 'danger') return 'rose';
  if (tone === 'primary') return 'primary';
  return 'neutral';
}

export function ActivityTimeline({
  activities,
  onComposeMessage,
  onChangeTaskStatus,
}: ActivityTimelineProps) {
  const [activeFilter, setActiveFilter] = useState<TimelineFilter | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [expandedRowId, setExpandedRowId] = useState<string | null>(null);

  const visibleActivities = useMemo(
    () => activities.filter((a) => isTimelineInteraction(a.type)),
    [activities]
  );

  const counts = useMemo(() => {
    const map: Record<TimelineFilter, number> = {
      all: visibleActivities.length,
      call: 0,
      sms: 0,
      task: 0,
      note: 0,
      system: 0,
    };
    for (const item of visibleActivities) {
      if (item.type === 'call' || item.type === 'call_cluster') map.call += 1;
      else if (item.type in map) map[item.type as TimelineFilter] += 1;
    }
    return map;
  }, [visibleActivities]);

  const filterItems = useMemo(
    () =>
      FILTER_DEFS.filter(
        (f) => (f.id !== 'call' && f.id !== 'note') || counts[f.id] > 0
      ).map((f) => ({
        id: f.id,
        label: f.label,
        count: counts[f.id],
      })),
    [counts]
  );

  const filtered = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!activeFilter && !q) return null;
    return visibleActivities.filter((item) => {
      if (activeFilter && !matchesFilter(item.type, activeFilter)) return false;
      if (!q) return true;
      return (
        item.title.toLowerCase().includes(q) ||
        (item.body?.toLowerCase().includes(q) ?? false) ||
        (item.type === 'sms' && (item.smsProvider?.toLowerCase().includes(q) || item.phoneNumber?.includes(q))) ||
        item.actor.toLowerCase().includes(q)
      );
    });
  }, [visibleActivities, activeFilter, searchQuery]);

  const showingMessages = activeFilter === 'sms';
  const searchLabel = showingMessages ? 'جستجو در پیام‌ها' : 'جستجو در تعاملات';

  return (
    <section id="activity-timeline" aria-label="تاریخچه تعاملات" className="@container space-y-3.5">
      {/* Single Clean Toolbar Row: Filters + Search */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <ElitFilterPills
          ariaLabel="نوع تعامل"
          items={filterItems}
          value={activeFilter}
          onChange={(filter) => {
            setActiveFilter(activeFilter === filter ? null : filter);
            setExpandedRowId(null);
          }}
        />

        <ElitSearchInput
          value={searchQuery}
          onChange={setSearchQuery}
          placeholder={`${searchLabel}…`}
          ariaLabel={searchLabel}
          className="w-full @min-[620px]:w-44 @min-[760px]:w-56"
        />
      </div>

      {/* Clean Single-Source-of-Truth Structured Activity Table */}
      {filtered === null ? null : showingMessages && counts.sms === 0 && !searchQuery.trim() ? (
        <div className="flex flex-col items-center gap-3 rounded-[10px] border border-dashed border-[#E5E5E5] py-10">
          <p className="text-[14px] text-[#6E7480]">هنوز پیامی برای این پرونده ثبت نشده است.</p>
          <ElitButton variant="soft" size="sm" onClick={onComposeMessage} aria-haspopup="dialog">
            <MessageSquare className="size-4" />
            نوشتن پیام
          </ElitButton>
        </div>
      ) : filtered.length === 0 ? (
        <div className="py-12 text-center text-[14px] text-[#6E7480] rounded-[10px] border border-dashed border-[#E5E5E5]">
          {showingMessages ? 'پیامی با این عبارت پیدا نشد.' : 'تعاملی با این فیلتر یافت نشد.'}
        </div>
      ) : (
        <div className="rounded-[10px] border border-[#E5E5E5] bg-white overflow-hidden">
          <div className={`hidden @min-[500px]:grid ${timelineColumns} items-center gap-3 px-4 py-2.5 bg-[#FBFBFE] border-b border-[#E5E5E5] text-[12px] font-semibold text-[#6E7480]`}>
            <span>زمان</span>
            <span>تعامل و شرح</span>
            <span className="hidden @min-[640px]:block">مسئول</span>
            <span>وضعیت / مدت</span>
            <span />
          </div>

          <div className="divide-y divide-[#EFEFF4]">
            {filtered.map((item) => {
              const meta = getTypeMeta(item);
              const Icon = meta.Icon;
              const isOpen = expandedRowId === item.id;
              const hasDetails = Boolean(
                item.body ||
                  item.aiCallSummary ||
                  item.clusterItems ||
                  item.phoneNumber ||
                  item.relatedBadge ||
                  item.type === 'task'
              );

              return (
                <div key={item.id}>
                  <div
                    role="button"
                    tabIndex={0}
                    onClick={() => hasDetails && setExpandedRowId(isOpen ? null : item.id)}
                    onKeyDown={(e) => {
                      if (hasDetails && (e.key === 'Enter' || e.key === ' ')) {
                        e.preventDefault();
                        setExpandedRowId(isOpen ? null : item.id);
                      }
                    }}
                    className={`grid grid-cols-1 ${timelineColumns} items-center gap-2 @min-[500px]:gap-3 px-4 py-3 transition-colors ${
                      hasDetails ? 'cursor-pointer' : 'cursor-default'
                    } ${isOpen ? 'bg-[#F0F3FF]/50' : 'hover:bg-[#FBFBFE]'}`}
                  >
                    {/* Col 1 (Right Edge): Time & Short Date */}
                    <div className="flex @min-[500px]:flex-col items-center @min-[500px]:items-start gap-2 @min-[500px]:gap-0.5 tabular-nums">
                      <span className="text-[13px] font-semibold text-[#142033]">
                        {item.time}
                      </span>
                      <span className="text-[11.5px] text-[#6E7480]">
                        {getShortDate(item.dateGroup)}
                      </span>
                    </div>

                    {/* Col 2: Icon + Title + 1-line preview */}
                    <div className="min-w-0 flex items-start gap-2.5">
                      <Icon className={`w-4 h-4 mt-0.5 shrink-0 ${meta.iconColor}`} />
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-2 min-w-0">
                          <span className="text-[13.5px] font-semibold truncate text-[#142033]">
                            {item.title}
                          </span>
                          {item.aiCallSummary && (
                            <Sparkles
                              className="w-3.5 h-3.5 text-[#2447D8] shrink-0"
                              aria-label="دارای خلاصه هوشمند"
                            />
                          )}
                        </div>
                        {!isOpen && (item.body || item.aiCallSummary) && (
                          <p className="mt-0.5 text-[12.5px] text-[#6E7480] truncate">
                            {item.body ?? item.aiCallSummary}
                          </p>
                        )}
                      </div>
                    </div>

                    {/* Col 3: Actor */}
                    <div className="hidden @min-[640px]:block text-[12.5px] text-[#4B5563] truncate">
                      {item.actor}
                    </div>

                    {/* Col 4: Status / Duration / Count */}
                    <div className="flex items-center">
                      {item.statusLabel ? (
                        <ElitBadge tone={mapStatusTone(item.statusTone)}>
                          {item.statusLabel}
                        </ElitBadge>
                      ) : item.callDuration ? (
                        <span className="text-[12.5px] text-[#4B5563] tabular-nums">
                          {item.callDuration}
                        </span>
                      ) : item.type === 'call_cluster' && item.clusterItems ? (
                        <span className="text-[12.5px] font-medium text-rose-700">
                          {toPersianDigits(item.clusterItems.length)} تماس بی‌پاسخ
                        </span>
                      ) : (
                        <span className="text-[12px] text-[#98A2B3]">{meta.label}</span>
                      )}
                    </div>

                    {/* Col 5: Chevron */}
                    <div className="hidden @min-[500px]:flex justify-end text-[#6E7480]">
                      {hasDetails &&
                        (isOpen ? (
                          <ChevronUp className="w-4 h-4 text-[#2447D8]" />
                        ) : (
                          <ChevronDown className="w-4 h-4" />
                        ))}
                    </div>
                  </div>

                  {/* Expanded Detail Drawer — shows ONLY additional details not already repeated */}
                  {isOpen && (
                    <div className="px-5 py-4 bg-[#FBFBFE] border-t border-[#EFEFF4] space-y-3">
                      <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-[12.5px] text-[#6E7480]">
                        <span>
                          تاریخ کامل:{' '}
                          <strong className="text-[#142033] font-medium tabular-nums">
                            {item.dateGroup}
                          </strong>
                        </span>
                        {item.smsProvider && (
                          <span>ارائه‌دهنده <strong className="text-elit-ink font-medium">{item.smsProvider}</strong></span>
                        )}
                        {item.phoneNumber && (
                          <span>
                            شماره:{' '}
                            <strong
                              className="text-[#142033] font-medium tabular-nums inline-block"
                              dir="ltr"
                            >
                              {item.phoneNumber}
                            </strong>
                          </span>
                        )}
                        {item.taskDue && (
                          <span>
                            سررسید:{' '}
                            <strong className="text-amber-700 font-medium">{item.taskDue}</strong>
                          </span>
                        )}
                        {item.relatedBadge && (
                          <span>
                            مرتبط با:{' '}
                            <strong className="text-[#2447D8] font-medium">
                              {item.relatedBadge}
                            </strong>
                          </span>
                        )}
                        {item.type === 'task' && (
                          <label className="inline-flex items-center gap-1.5">
                            <span>تغییر وضعیت:</span>
                            <select
                              value={item.taskStatusId ?? TASK_STATUSES[0].id}
                              onChange={(e) => onChangeTaskStatus(item.id, e.target.value)}
                              aria-label="وضعیت کار"
                              className="h-[28px] px-2.5 rounded-[6px] bg-white border border-[#E5E5E5] text-[12px] font-medium text-[#142033] focus:border-[#2447D8] focus:outline-none cursor-pointer"
                            >
                              {TASK_STATUSES.map((st) => (
                                <option key={st.id} value={st.id}>
                                  {st.label}
                                </option>
                              ))}
                            </select>
                          </label>
                        )}
                      </div>

                      {item.body && (
                        <p className="text-[13.5px] text-[#344054] leading-7 max-w-[75ch] whitespace-pre-line wrap-anywhere">
                          {item.body}
                        </p>
                      )}

                      {item.aiCallSummary && (
                        <div className="rounded-[8px] border border-[#D5DFFF] bg-[#F0F3FF]/60 px-3.5 py-2.5 text-[13px] text-[#142033] leading-7 max-w-[75ch]">
                          <span className="inline-flex items-center gap-1 font-semibold text-[#2447D8] me-2">
                            <Sparkles className="w-3.5 h-3.5" />
                            خلاصه هوشمند:
                          </span>
                          {item.aiCallSummary}
                        </div>
                      )}

                      {item.type === 'call_cluster' && item.clusterItems && (
                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 pt-1">
                          {item.clusterItems.map((ci, idx) => (
                            <div
                              key={idx}
                              className="rounded-[8px] border border-[#EFEFF4] bg-white px-3 py-2 flex items-center justify-between text-[12px]"
                            >
                              <span className="text-[#4B5563]">{ci.outcome}</span>
                              <span className="tabular-nums text-[#6E7480]" dir="ltr">
                                {ci.time}
                              </span>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}
    </section>
  );
}
