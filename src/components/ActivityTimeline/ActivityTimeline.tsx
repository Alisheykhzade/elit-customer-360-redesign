import { useState, useMemo, useEffect } from 'react';
import {
  PhoneIncoming,
  PhoneOutgoing,
  PhoneMissed,
  StickyNote,
  CheckSquare,
  MessageSquare,
  ReceiptText,
  Headphones,
  Settings2,
  Sparkles,
  ChevronDown,
  ChevronUp,
  Check,
  Columns2,
  TableProperties,
  CalendarClock,
} from 'lucide-react';
import type { ActivityItem, ActivityType } from '../../types/crm';
import {
  ElitBadge,
  ElitButton,
  ElitFilterPills,
  ElitSearchInput,
  type ElitBadgeTone,
} from '../ui/ElitPrimitives';
import { formatRial, toPersianDigits } from '../../utils/format';

export type TimelineFilter =
  | 'all'
  | 'call'
  | 'note'
  | 'task'
  | 'sms'
  | 'ticket'
  | 'invoice'
  | 'system';

type TimelineViewMode = 'split' | 'ledger' | 'chronicle';

interface ActivityTimelineProps {
  activities: ActivityItem[];
  activeFilter: TimelineFilter;
  onFilterChange: (filter: TimelineFilter) => void;
  onToggleTask: (activityId: string) => void;
}

const FILTER_DEFS: Array<{ id: TimelineFilter; label: string }> = [
  { id: 'all', label: 'همهٔ تعاملات' },
  { id: 'call', label: 'تماس‌ها' },
  { id: 'sms', label: 'پیام‌ها' },
  { id: 'task', label: 'کارها' },
  { id: 'note', label: 'یادداشت‌ها' },
  { id: 'ticket', label: 'تیکت‌ها' },
  { id: 'invoice', label: 'فاکتورها' },
  { id: 'system', label: 'فعالیت‌های سیستمی' },
];

const VIEW_MODES: Array<{ id: TimelineViewMode; label: string; icon: typeof Columns2 }> = [
  { id: 'split', label: 'فهرست و جزئیات', icon: Columns2 },
  { id: 'ledger', label: 'جدول تعاملات', icon: TableProperties },
  { id: 'chronicle', label: 'ستون زمان', icon: CalendarClock },
];

function matchesFilter(type: ActivityType, filter: TimelineFilter): boolean {
  if (filter === 'all') return true;
  if (filter === 'call') return type === 'call' || type === 'call_cluster';
  return type === filter;
}

function getShortDate(dateGroup: string): string {
  // e.g. "۲۵ آذر ۱۴۰۵" -> "۲۵ آذر", "امروز · ۳۰ آذر ۱۴۰۵" -> "امروز"
  if (dateGroup.startsWith('امروز')) return 'امروز';
  const parts = dateGroup.trim().split(/\s+/);
  return parts.length >= 2 ? `${parts[0]} ${parts[1]}` : dateGroup;
}

interface TypeMeta {
  label: string;
  tone: ElitBadgeTone;
  iconColor: string;
  dotColor: string;
  Icon: typeof StickyNote;
}

function getTypeMeta(item: ActivityItem): TypeMeta {
  if (item.type === 'call' || item.type === 'call_cluster') {
    if (item.callOutcome === 'missed') {
      return {
        label: item.type === 'call_cluster' ? 'تماس‌های بی‌پاسخ' : 'تماس بی‌پاسخ',
        tone: 'rose',
        iconColor: 'text-rose-600',
        dotColor: 'bg-rose-500',
        Icon: PhoneMissed,
      };
    }
    return {
      label: item.callDirection === 'inbound' ? 'تماس ورودی' : 'تماس خروجی',
      tone: 'emerald',
      iconColor: 'text-emerald-600',
      dotColor: 'bg-emerald-500',
      Icon: item.callDirection === 'inbound' ? PhoneIncoming : PhoneOutgoing,
    };
  }
  if (item.type === 'note') {
    return {
      label: 'یادداشت',
      tone: 'purple',
      iconColor: 'text-purple-600',
      dotColor: 'bg-purple-500',
      Icon: StickyNote,
    };
  }
  if (item.type === 'task') {
    return {
      label: 'کار',
      tone: 'amber',
      iconColor: 'text-amber-600',
      dotColor: 'bg-amber-500',
      Icon: CheckSquare,
    };
  }
  if (item.type === 'sms') {
    return {
      label: 'پیام',
      tone: 'primary',
      iconColor: 'text-[#2447D8]',
      dotColor: 'bg-[#2447D8]',
      Icon: MessageSquare,
    };
  }
  if (item.type === 'invoice') {
    return {
      label: 'فاکتور',
      tone: 'emerald',
      iconColor: 'text-emerald-600',
      dotColor: 'bg-emerald-500',
      Icon: ReceiptText,
    };
  }
  if (item.type === 'ticket') {
    return {
      label: 'تیکت',
      tone: 'sky',
      iconColor: 'text-sky-600',
      dotColor: 'bg-sky-500',
      Icon: Headphones,
    };
  }
  return {
    label: 'سیستمی',
    tone: 'neutral',
    iconColor: 'text-[#6E7480]',
    dotColor: 'bg-[#98A2B3]',
    Icon: Settings2,
  };
}

function mapStatusTone(tone?: ActivityItem['statusTone']): ElitBadgeTone {
  if (tone === 'success') return 'emerald';
  if (tone === 'warning') return 'amber';
  if (tone === 'danger') return 'rose';
  if (tone === 'primary') return 'primary';
  return 'neutral';
}

function getKeyOutcomeChip(item: ActivityItem): { text: string; cls: string } | null {
  if (item.amount !== undefined) {
    return { text: formatRial(item.amount), cls: 'font-semibold text-[#142033] tabular-nums' };
  }
  if (item.callDuration) {
    return { text: `مدت ${item.callDuration}`, cls: 'text-[#4B5563] tabular-nums' };
  }
  if (item.type === 'task') {
    if (item.taskDone) return { text: 'انجام‌شده', cls: 'text-emerald-700 font-medium' };
    if (item.taskDue) return { text: `سررسید ${item.taskDue}`, cls: 'text-amber-700 font-medium' };
  }
  if (item.statusLabel) {
    const color =
      item.statusTone === 'success'
        ? 'text-emerald-700'
        : item.statusTone === 'warning'
          ? 'text-amber-700'
          : item.statusTone === 'danger'
            ? 'text-rose-700'
            : 'text-[#4B5563]';
    return { text: item.statusLabel, cls: `${color} font-medium` };
  }
  if (item.type === 'call_cluster' && item.clusterItems) {
    return {
      text: `${toPersianDigits(item.clusterItems.length)} تماس`,
      cls: 'text-rose-700 font-medium',
    };
  }
  return null;
}

export function ActivityTimeline({
  activities,
  activeFilter,
  onFilterChange,
  onToggleTask,
}: ActivityTimelineProps) {
  const [viewMode, setViewMode] = useState<TimelineViewMode>('split');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedId, setSelectedId] = useState<string | null>(activities[0]?.id ?? null);
  const [expandedRowId, setExpandedRowId] = useState<string | null>(null);
  const [expandedAiCalls, setExpandedAiCalls] = useState<Record<string, boolean>>({});
  const [expandedClusters, setExpandedClusters] = useState<Record<string, boolean>>({});

  const counts = useMemo(() => {
    const map: Record<TimelineFilter, number> = {
      all: activities.length,
      call: 0,
      note: 0,
      task: 0,
      sms: 0,
      ticket: 0,
      invoice: 0,
      system: 0,
    };
    for (const item of activities) {
      if (item.type === 'call' || item.type === 'call_cluster') map.call += 1;
      else if (item.type in map) map[item.type as TimelineFilter] += 1;
    }
    return map;
  }, [activities]);

  const filterItems = useMemo(
    () =>
      FILTER_DEFS.filter(
        (f) => f.id === 'all' || f.id === 'task' || f.id === 'system' || counts[f.id] > 0
      ).map((f) => ({
        id: f.id,
        label: f.label,
        count: counts[f.id],
      })),
    [counts]
  );

  const filtered = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return activities.filter((item) => {
      if (!matchesFilter(item.type, activeFilter)) return false;
      if (!q) return true;
      return (
        item.title.toLowerCase().includes(q) ||
        (item.body?.toLowerCase().includes(q) ?? false) ||
        item.actor.toLowerCase().includes(q)
      );
    });
  }, [activities, activeFilter, searchQuery]);

  // Keep Split-view selection valid whenever filter or customer changes
  useEffect(() => {
    if (filtered.length === 0) {
      setSelectedId(null);
      return;
    }
    if (!selectedId || !filtered.some((a) => a.id === selectedId)) {
      setSelectedId(filtered[0].id);
    }
  }, [filtered, selectedId]);

  const selectedItem = useMemo(
    () => filtered.find((a) => a.id === selectedId) ?? filtered[0] ?? null,
    [filtered, selectedId]
  );

  return (
    <section id="activity-timeline" aria-label="تاریخچه تعاملات" className="space-y-4">
      {/* Toolbar Row 1: Filter Pills */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <ElitFilterPills
          ariaLabel="نوع تعامل"
          items={filterItems}
          value={activeFilter}
          onChange={onFilterChange}
        />
      </div>

      {/* Toolbar Row 2: Search + Clean Layout Angle Switcher */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <ElitSearchInput
          value={searchQuery}
          onChange={setSearchQuery}
          placeholder="جستجو در عنوان، متن یا مسئول…"
          ariaLabel="جستجو در تعاملات"
          className="w-full sm:w-64"
        />

        <div
          role="group"
          aria-label="حالت نمایش تایم‌لاین"
          className="inline-flex items-center gap-0.5 rounded-[8px] border border-[#E5E5E5] bg-[#F5F6F9] p-0.5"
        >
          {VIEW_MODES.map((m) => {
            const Icon = m.icon;
            const active = viewMode === m.id;
            return (
              <button
                key={m.id}
                type="button"
                onClick={() => setViewMode(m.id)}
                aria-pressed={active}
                className={`h-[30px] px-2.5 rounded-[6px] text-[12px] inline-flex items-center gap-1.5 transition-colors duration-100 whitespace-nowrap ${
                  active
                    ? 'bg-white text-[#2447D8] font-semibold shadow-[0_1px_2px_rgba(20,32,51,0.08)]'
                    : 'text-[#6E7480] font-medium hover:text-[#142033]'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{m.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Empty State */}
      {filtered.length === 0 ? (
        <div className="py-12 text-center text-[14px] text-[#6E7480] rounded-[10px] border border-dashed border-[#E5E5E5]">
          تعاملی با این فیلتر یافت نشد.
        </div>
      ) : viewMode === 'split' ? (
        /* ==================================================================
         * ANGLE 1: MASTER–DETAIL SPLIT INBOX (فهرست و جزئیات)
         * Eliminates horizontal sprawl by geometry: compact chronological list
         * on the right (~38%), calm structured Detail Reader on the left (~62%).
         * ================================================================== */
        <div className="rounded-[10px] border border-[#E5E5E5] bg-white overflow-hidden grid grid-cols-1 md:grid-cols-[minmax(275px,39%)_1fr] min-h-[480px]">
          {/* Right Pane: Compact Chronological List */}
          <div className="border-b md:border-b-0 md:border-e border-[#E5E5E5] bg-[#FBFBFE] flex flex-col">
            <div className="px-4 py-2.5 border-b border-[#EFEFF4] flex items-center justify-between text-[12px] text-[#6E7480]">
              <span className="font-semibold text-[#4B5563]">فهرست زمانی</span>
              <span className="tabular-nums">{toPersianDigits(filtered.length)} مورد</span>
            </div>

            <div role="listbox" aria-label="لیست تعاملات" className="divide-y divide-[#EFEFF4] overflow-y-auto max-h-[560px]">
              {filtered.map((item) => {
                const meta = getTypeMeta(item);
                const Icon = meta.Icon;
                const isSelected = selectedItem?.id === item.id;
                const outcome = getKeyOutcomeChip(item);

                return (
                  <button
                    key={item.id}
                    type="button"
                    role="option"
                    aria-selected={isSelected}
                    onClick={() => setSelectedId(item.id)}
                    className={`w-full text-start px-4 py-3 transition-colors relative block focus-visible:outline-2 focus-visible:outline-inset focus-visible:outline-[#2447D8] ${
                      isSelected ? 'bg-[#F0F3FF]/85' : 'bg-white hover:bg-[#F5F6F9]/80'
                    }`}
                  >
                    {isSelected && (
                      <span
                        aria-hidden="true"
                        className="absolute top-0 bottom-0 start-0 w-[3px] bg-[#2447D8]"
                      />
                    )}

                    {/* Line 1: Type + Time (tightly adjacent, zero gulf!) */}
                    <div className="flex items-center justify-between gap-2 text-[11.5px]">
                      <span className="inline-flex items-center gap-1.5 font-medium text-[#4B5563] min-w-0 truncate">
                        <Icon className={`w-3.5 h-3.5 shrink-0 ${meta.iconColor}`} />
                        <span className="truncate">{meta.label}</span>
                      </span>
                      <time className="text-[#6E7480] tabular-nums shrink-0">
                        {getShortDate(item.dateGroup)} · {item.time}
                      </time>
                    </div>

                    {/* Line 2: Title */}
                    <div
                      className={`mt-1.5 text-[13.5px] font-semibold leading-5 line-clamp-1 ${
                        item.type === 'task' && item.taskDone
                          ? 'line-through text-[#6E7480]'
                          : 'text-[#142033]'
                      }`}
                    >
                      {item.title}
                    </div>

                    {/* Line 3: Actor + Key Outcome/Amount */}
                    <div className="mt-1 flex items-center justify-between gap-2 text-[12px]">
                      <span className="text-[#6E7480] truncate">{item.actor}</span>
                      {outcome && (
                        <span className={`shrink-0 truncate max-w-[55%] ${outcome.cls}`}>
                          {outcome.text}
                        </span>
                      )}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Left Pane: Calm Structured Activity Reader */}
          {selectedItem && (
            <div className="bg-white flex flex-col min-w-0">
              {(() => {
                const meta = getTypeMeta(selectedItem);
                const Icon = meta.Icon;

                const metadataCells: Array<{ label: string; value: string; ltr?: boolean }> = [
                  { label: 'ثبت‌کننده / مسئول', value: selectedItem.actor },
                  {
                    label: 'زمان دقیق',
                    value: `${selectedItem.dateGroup} · ساعت ${selectedItem.time}`,
                  },
                ];
                if (selectedItem.phoneNumber) {
                  metadataCells.push({
                    label: 'شماره تماس',
                    value: selectedItem.phoneNumber,
                    ltr: true,
                  });
                }
                if (selectedItem.callDuration) {
                  metadataCells.push({
                    label: 'مدت مکالمه',
                    value: selectedItem.callDuration,
                  });
                }
                if (selectedItem.amount !== undefined) {
                  metadataCells.push({
                    label: 'مبلغ',
                    value: formatRial(selectedItem.amount),
                  });
                }
                if (selectedItem.taskDue) {
                  metadataCells.push({
                    label: 'سررسید',
                    value: selectedItem.taskDue,
                  });
                }
                if (selectedItem.relatedBadge) {
                  metadataCells.push({
                    label: 'مرتبط با',
                    value: selectedItem.relatedBadge,
                  });
                }
                if (selectedItem.taskSource) {
                  metadataCells.push({
                    label: 'منبع ثبت',
                    value: selectedItem.taskSource,
                  });
                }

                return (
                  <>
                    {/* Detail Header */}
                    <div className="px-6 py-5 border-b border-[#EFEFF4] space-y-3">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex flex-wrap items-center gap-2">
                          <ElitBadge tone={meta.tone}>
                            <span className="inline-flex items-center gap-1.5">
                              <Icon className="w-3.5 h-3.5" />
                              {meta.label}
                            </span>
                          </ElitBadge>

                          {selectedItem.statusLabel && (
                            <ElitBadge tone={mapStatusTone(selectedItem.statusTone)} dot>
                              {selectedItem.statusLabel}
                            </ElitBadge>
                          )}

                          {selectedItem.type === 'task' && (
                            <ElitBadge tone={selectedItem.taskDone ? 'emerald' : 'amber'} dot>
                              {selectedItem.taskDone ? 'انجام‌شده' : 'در حال پیگیری'}
                            </ElitBadge>
                          )}
                        </div>

                        {selectedItem.type === 'task' && (
                          <ElitButton
                            variant={selectedItem.taskDone ? 'outline' : 'soft'}
                            size="sm"
                            onClick={() => onToggleTask(selectedItem.id)}
                          >
                            <Check className="w-3.5 h-3.5" />
                            <span>
                              {selectedItem.taskDone ? 'بازگشایی کار' : 'تکمیل کار'}
                            </span>
                          </ElitButton>
                        )}
                      </div>

                      <h3
                        className={`text-[16px] font-semibold leading-7 ${
                          selectedItem.type === 'task' && selectedItem.taskDone
                            ? 'line-through text-[#6E7480]'
                            : 'text-[#142033]'
                        }`}
                      >
                        {selectedItem.title}
                      </h3>
                    </div>

                    {/* Structured Key-Value Metadata Strip */}
                    <dl className="px-6 py-4 bg-[#FBFBFE] border-b border-[#EFEFF4] grid grid-cols-2 sm:grid-cols-3 gap-x-6 gap-y-3.5">
                      {metadataCells.map((cell) => (
                        <div key={cell.label} className="min-w-0">
                          <dt className="text-[11.5px] text-[#6E7480]">{cell.label}</dt>
                          <dd
                            className="mt-0.5 text-[13px] font-medium text-[#142033] tabular-nums leading-5"
                            dir={cell.ltr ? 'ltr' : undefined}
                            style={cell.ltr ? { textAlign: 'right' } : undefined}
                          >
                            {cell.value}
                          </dd>
                        </div>
                      ))}
                    </dl>

                    {/* Body, AI Summary & Call Cluster Content */}
                    <div className="px-6 py-5 space-y-5 flex-1">
                      {selectedItem.body && (
                        <div>
                          <div className="text-[12px] font-semibold text-[#6E7480] mb-1.5">
                            شرح و جزئیات
                          </div>
                          <p className="text-[14px] text-[#344054] leading-7">
                            {selectedItem.body}
                          </p>
                        </div>
                      )}

                      {selectedItem.aiCallSummary && (
                        <div className="rounded-[10px] border border-[#D5DFFF] bg-[#F0F3FF]/50 p-4 space-y-1.5">
                          <div className="inline-flex items-center gap-1.5 text-[12.5px] font-semibold text-[#2447D8]">
                            <Sparkles className="w-3.5 h-3.5" />
                            <span>خلاصه هوشمند مکالمه</span>
                          </div>
                          <p className="text-[13.5px] text-[#142033] leading-7">
                            {selectedItem.aiCallSummary}
                          </p>
                        </div>
                      )}

                      {selectedItem.type === 'call_cluster' && selectedItem.clusterItems && (
                        <div className="space-y-2">
                          <div className="text-[12px] font-semibold text-[#6E7480]">
                            ریـز تماس‌های تجمیع‌شده ({toPersianDigits(selectedItem.clusterItems.length)} مورد)
                          </div>
                          <div className="rounded-[8px] border border-[#EFEFF4] divide-y divide-[#EFEFF4] overflow-hidden">
                            {selectedItem.clusterItems.map((ci, idx) => (
                              <div
                                key={idx}
                                className="px-3.5 py-2.5 flex items-center justify-between gap-3 text-[13px] bg-white"
                              >
                                <span className="text-[#142033]">{ci.outcome}</span>
                                <span
                                  className="tabular-nums text-[#6E7480] text-[12.5px]"
                                  dir="ltr"
                                >
                                  {ci.phone} · {ci.time}
                                </span>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}

                      {!selectedItem.body &&
                        !selectedItem.aiCallSummary &&
                        !selectedItem.clusterItems && (
                          <p className="text-[13.5px] text-[#6E7480]">
                            جزئیات متنی بیشتری برای این تعامل ثبت نشده است.
                          </p>
                        )}
                    </div>
                  </>
                );
              })()}
            </div>
          )}
        </div>
      ) : viewMode === 'ledger' ? (
        /* ==================================================================
         * ANGLE 2: STRUCTURED COMPACT LEDGER TABLE (جدول تعاملات)
         * Time is anchored in Column 1 on the right edge! Clean aligned grid
         * matching Elit's table DNA, with expandable inline detail drawer.
         * ================================================================== */
        <div className="rounded-[10px] border border-[#E5E5E5] bg-white overflow-hidden">
          {/* Table Header */}
          <div className="hidden sm:grid grid-cols-[112px_minmax(0,1fr)_124px_144px_28px] items-center gap-3 px-4 py-2.5 bg-[#FBFBFE] border-b border-[#E5E5E5] text-[12px] font-semibold text-[#6E7480]">
            <span>تاریخ و ساعت</span>
            <span>تعامل و شرح</span>
            <span className="hidden xl:block">مسئول</span>
            <span className="xl:col-span-1 col-span-2 text-start">وضعیت / خروجی</span>
            <span />
          </div>

          {/* Table Rows */}
          <div className="divide-y divide-[#EFEFF4]">
            {filtered.map((item) => {
              const meta = getTypeMeta(item);
              const Icon = meta.Icon;
              const isOpen = expandedRowId === item.id;
              const outcome = getKeyOutcomeChip(item);
              const hasDetails = Boolean(
                item.body ||
                  item.aiCallSummary ||
                  item.clusterItems ||
                  item.phoneNumber ||
                  item.relatedBadge
              );

              return (
                <div key={item.id} className="transition-colors">
                  <div
                    role="button"
                    tabIndex={0}
                    onClick={() => setExpandedRowId(isOpen ? null : item.id)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        setExpandedRowId(isOpen ? null : item.id);
                      }
                    }}
                    className={`grid grid-cols-1 sm:grid-cols-[112px_minmax(0,1fr)_124px_144px_28px] items-center gap-2 sm:gap-3 px-4 py-3 cursor-pointer ${
                      isOpen ? 'bg-[#F0F3FF]/50' : 'hover:bg-[#FBFBFE]'
                    }`}
                  >
                    {/* Col 1 (Rightmost!): Date & Time — impossible to miss */}
                    <div className="flex sm:flex-col items-center sm:items-start gap-2 sm:gap-0.5 tabular-nums">
                      <span className="text-[13px] font-semibold text-[#142033]">
                        {item.time}
                      </span>
                      <span className="text-[11.5px] text-[#6E7480]">
                        {getShortDate(item.dateGroup)}
                      </span>
                    </div>

                    {/* Col 2: Icon + Title + 1-line preview */}
                    <div className="min-w-0 flex items-start gap-2.5">
                      {item.type === 'task' ? (
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            onToggleTask(item.id);
                          }}
                          aria-label="تغییر وضعیت کار"
                          className={`mt-0.5 w-[17px] h-[17px] rounded-[4px] border flex items-center justify-center shrink-0 transition-colors ${
                            item.taskDone
                              ? 'bg-emerald-600 border-emerald-600 text-white'
                              : 'border-[#C5CBD9] hover:border-[#2447D8] bg-white'
                          }`}
                        >
                          {item.taskDone && <Check className="w-3 h-3 stroke-[3]" />}
                        </button>
                      ) : (
                        <Icon className={`w-4 h-4 mt-0.5 shrink-0 ${meta.iconColor}`} />
                      )}

                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-2 min-w-0">
                          <span
                            className={`text-[13.5px] font-semibold truncate ${
                              item.type === 'task' && item.taskDone
                                ? 'line-through text-[#6E7480]'
                                : 'text-[#142033]'
                            }`}
                          >
                            {item.title}
                          </span>
                          {item.aiCallSummary && (
                            <Sparkles
                              className="w-3.5 h-3.5 text-[#2447D8] shrink-0"
                              aria-label="دارای خلاصه هوشمند"
                            />
                          )}
                        </div>
                        {(item.body || item.aiCallSummary) && (
                          <p className="mt-0.5 text-[12.5px] text-[#6E7480] truncate">
                            {item.body ?? item.aiCallSummary}
                          </p>
                        )}
                      </div>
                    </div>

                    {/* Col 3: Actor */}
                    <div className="hidden xl:block text-[12.5px] text-[#4B5563] truncate">
                      {item.actor}
                    </div>

                    {/* Col 4: Status / Amount / Duration */}
                    <div className="xl:col-span-1 col-span-2 flex flex-col items-start gap-1">
                      {item.amount !== undefined && (
                        <span className="text-[12.5px] font-semibold text-[#142033] tabular-nums">
                          {formatRial(item.amount)}
                        </span>
                      )}
                      {item.statusLabel ? (
                        <ElitBadge tone={mapStatusTone(item.statusTone)}>
                          {item.statusLabel}
                        </ElitBadge>
                      ) : item.amount === undefined && outcome ? (
                        <span className={`text-[12.5px] truncate ${outcome.cls}`}>
                          {outcome.text}
                        </span>
                      ) : item.amount === undefined ? (
                        <span className="text-[12px] text-[#98A2B3]">{meta.label}</span>
                      ) : null}
                    </div>

                    {/* Col 5: Expand indicator */}
                    <div className="hidden sm:flex justify-end text-[#6E7480]">
                      {hasDetails &&
                        (isOpen ? (
                          <ChevronUp className="w-4 h-4 text-[#2447D8]" />
                        ) : (
                          <ChevronDown className="w-4 h-4" />
                        ))}
                    </div>
                  </div>

                  {/* Expanded Inline Detail Drawer */}
                  {isOpen && (
                    <div className="px-5 py-4 bg-[#FBFBFE] border-t border-[#EFEFF4] space-y-3">
                      <div className="flex flex-wrap items-center gap-x-5 gap-y-1.5 text-[12.5px] text-[#6E7480]">
                        <span>
                          نوع: <strong className="text-[#142033] font-medium">{meta.label}</strong>
                        </span>
                        <span>
                          ثبت‌کننده:{' '}
                          <strong className="text-[#142033] font-medium">{item.actor}</strong>
                        </span>
                        <span>
                          تاریخ کامل:{' '}
                          <strong className="text-[#142033] font-medium tabular-nums">
                            {item.dateGroup} · {item.time}
                          </strong>
                        </span>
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
                        {item.amount !== undefined && (
                          <span>
                            مبلغ:{' '}
                            <strong className="text-[#142033] font-semibold tabular-nums">
                              {formatRial(item.amount)}
                            </strong>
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
                      </div>

                      {item.body && (
                        <p className="text-[13.5px] text-[#344054] leading-7 max-w-[75ch]">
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
      ) : (
        /* ==================================================================
         * ANGLE 3: EDITORIAL TIME-COLUMN CHRONICLE (ستون زمان)
         * Fixed 128px time gutter on the right edge — zero circles, zero dotted
         * lines, zero nested note cards, all content immediately readable.
         * ================================================================== */
        <div className="rounded-[10px] border border-[#E5E5E5] bg-white divide-y divide-[#EFEFF4] overflow-hidden">
          {filtered.map((item) => {
            const meta = getTypeMeta(item);
            const isAiOpen = !!expandedAiCalls[item.id];
            const isClusterOpen = !!expandedClusters[item.id];

            return (
              <article
                key={item.id}
                className="flex flex-col sm:flex-row items-stretch hover:bg-[#FBFBFE]/60 transition-colors"
              >
                {/* Right Fixed Time & Type Column */}
                <div className="sm:w-[136px] shrink-0 bg-[#FBFBFE] px-4 py-3.5 sm:border-e border-b sm:border-b-0 border-[#EFEFF4] flex sm:flex-col items-center sm:items-start justify-between sm:justify-start gap-1">
                  <div className="flex sm:flex-col items-baseline sm:items-start gap-2 sm:gap-0.5 tabular-nums">
                    <time className="text-[14px] font-semibold text-[#142033]">
                      {item.time}
                    </time>
                    <span className="text-[11.5px] text-[#6E7480]">{item.dateGroup}</span>
                  </div>

                  <span className="sm:mt-2 inline-flex items-center gap-1.5 text-[11.5px] font-medium text-[#4B5563]">
                    <span className={`w-1.5 h-1.5 rounded-full ${meta.dotColor}`} />
                    <span>{meta.label}</span>
                  </span>
                </div>

                {/* Left Clean Content Column */}
                <div className="flex-1 min-w-0 px-5 py-3.5">
                  <div className="flex flex-wrap items-center gap-2">
                    {item.type === 'task' && (
                      <button
                        type="button"
                        onClick={() => onToggleTask(item.id)}
                        aria-label="تغییر وضعیت کار"
                        className={`w-[17px] h-[17px] rounded-[4px] border flex items-center justify-center shrink-0 transition-colors ${
                          item.taskDone
                            ? 'bg-emerald-600 border-emerald-600 text-white'
                            : 'border-[#C5CBD9] hover:border-[#2447D8] bg-white'
                        }`}
                      >
                        {item.taskDone && <Check className="w-3 h-3 stroke-[3]" />}
                      </button>
                    )}

                    <h4
                      className={`text-[14px] font-semibold leading-6 ${
                        item.type === 'task' && item.taskDone
                          ? 'line-through text-[#6E7480]'
                          : 'text-[#142033]'
                      }`}
                    >
                      {item.title}
                    </h4>

                    {item.amount !== undefined && (
                      <span className="text-[13.5px] font-bold text-[#142033] tabular-nums bg-[#F5F6F9] px-2 py-0.5 rounded-[6px]">
                        {formatRial(item.amount)}
                      </span>
                    )}

                    {item.callDuration && (
                      <span className="text-[12.5px] font-medium text-[#4B5563] tabular-nums bg-[#F5F6F9] px-2 py-0.5 rounded-[6px]">
                        {item.callDuration}
                      </span>
                    )}

                    {item.statusLabel && (
                      <ElitBadge tone={mapStatusTone(item.statusTone)}>
                        {item.statusLabel}
                      </ElitBadge>
                    )}
                  </div>

                  {item.body && (
                    <p className="mt-1.5 text-[13.5px] text-[#344054] leading-7 max-w-[72ch]">
                      {item.body}
                    </p>
                  )}

                  {/* Clean Metadata Row */}
                  <div className="mt-2.5 flex flex-wrap items-center gap-x-4 gap-y-1 text-[12px] text-[#6E7480]">
                    <span>{item.actor}</span>
                    {item.phoneNumber && (
                      <span className="tabular-nums" dir="ltr">
                        {item.phoneNumber}
                      </span>
                    )}
                    {item.taskDue && (
                      <span className="text-amber-700 font-medium">
                        سررسید: {item.taskDue}
                      </span>
                    )}
                    {item.relatedBadge && (
                      <span className="text-[#2447D8] font-medium">{item.relatedBadge}</span>
                    )}

                    {item.aiCallSummary && (
                      <button
                        type="button"
                        onClick={() =>
                          setExpandedAiCalls((p) => ({ ...p, [item.id]: !p[item.id] }))
                        }
                        className="inline-flex items-center gap-1 font-medium text-[#2447D8] hover:underline"
                      >
                        <Sparkles className="w-3.5 h-3.5" />
                        <span>{isAiOpen ? 'بستن خلاصه تماس' : 'خلاصه هوشمند تماس'}</span>
                      </button>
                    )}

                    {item.type === 'call_cluster' && item.clusterItems && (
                      <button
                        type="button"
                        onClick={() =>
                          setExpandedClusters((p) => ({ ...p, [item.id]: !p[item.id] }))
                        }
                        className="inline-flex items-center gap-0.5 font-medium text-rose-700 hover:underline"
                      >
                        <span>
                          {isClusterOpen
                            ? 'بستن جزئیات'
                            : `مشاهده ${toPersianDigits(item.clusterItems.length)} تماس`}
                        </span>
                        {isClusterOpen ? (
                          <ChevronUp className="w-3.5 h-3.5" />
                        ) : (
                          <ChevronDown className="w-3.5 h-3.5" />
                        )}
                      </button>
                    )}
                  </div>

                  {item.aiCallSummary && isAiOpen && (
                    <div className="mt-2.5 rounded-[8px] border border-[#D5DFFF] bg-[#F0F3FF]/55 px-3.5 py-2.5 text-[13px] text-[#142033] leading-7 max-w-[72ch]">
                      {item.aiCallSummary}
                    </div>
                  )}

                  {item.type === 'call_cluster' && item.clusterItems && isClusterOpen && (
                    <div className="mt-2.5 flex flex-wrap gap-2">
                      {item.clusterItems.map((ci, idx) => (
                        <span
                          key={idx}
                          className="inline-flex items-center gap-2 rounded-[6px] border border-rose-200/70 bg-rose-50/50 px-2.5 py-1 text-[12px] text-[#4B5563]"
                        >
                          <span>{ci.outcome}</span>
                          <span className="tabular-nums text-[#6E7480]" dir="ltr">
                            {ci.time}
                          </span>
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}
