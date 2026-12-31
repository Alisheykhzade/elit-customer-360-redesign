import { useEffect, useRef, useState } from 'react';
import {
  BriefcaseBusiness,
  Check,
  ListChecks,
  MessageSquare,
  MoreHorizontal,
  NotebookPen,
  Paperclip,
  Phone,
  PhoneOff,
  ReceiptText,
  SlidersHorizontal,
  Ticket,
  Video,
} from 'lucide-react';
import { toPersianDigits } from '../../utils/format';
import { shortcutLabels, type ShortcutTab } from '../../utils/workspaceTabs';

export interface ContactActionsProps {
  name: string;
  phone: string;
  inCall: boolean;
  seconds: number;
  onCall: () => void;
  onMessage: () => void;
  onConference: () => void;
  onShowToast: (message: string) => void;
}

export interface QuickCreateDockProps {
  pinned: ShortcutTab[];
  onCreate: (id: ShortcutTab) => void;
  onTogglePin: (id: ShortcutTab) => void;
  onEditLayout: () => void;
}

const ALL_CREATE_ITEMS: ShortcutTab[] = ['note', 'task', 'deals', 'invoices', 'tickets', 'files'];

const DOCK_LABELS: Record<ShortcutTab, string> = {
  note: 'یادداشت',
  task: 'کار',
  deals: 'فرصت',
  invoices: 'فاکتور',
  tickets: 'تیکت',
  files: 'فایل',
};

const CREATE_ICONS: Record<ShortcutTab, typeof ListChecks> = {
  task: ListChecks,
  note: NotebookPen,
  deals: BriefcaseBusiness,
  tickets: Ticket,
  invoices: ReceiptText,
  files: Paperclip,
};

export function ContactActions({
  name,
  phone,
  inCall,
  seconds,
  onCall,
  onMessage,
  onConference,
  quickCreate,
  customizing = false,
  onToggleCustomize,
  compact = false,
}: ContactActionsProps & {
  quickCreate?: QuickCreateDockProps;
  customizing?: boolean;
  onToggleCustomize?: (next: boolean) => void;
  compact?: boolean;
}) {
  const [moreOpen, setMoreOpen] = useState(false);
  const moreRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!moreOpen) return;
    function handleOutside(e: MouseEvent) {
      if (moreRef.current && !moreRef.current.contains(e.target as Node)) {
        setMoreOpen(false);
      }
    }
    function handleKey(e: KeyboardEvent) {
      if (e.key === 'Escape') setMoreOpen(false);
    }
    document.addEventListener('mousedown', handleOutside);
    document.addEventListener('keydown', handleKey);
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      document.removeEventListener('keydown', handleKey);
    };
  }, [moreOpen]);

  const duration = toPersianDigits(
    [Math.floor(seconds / 60), seconds % 60]
      .map((part) => String(part).padStart(2, '0'))
      .join(':')
  );

  /* Collapsed 52px Mini-Rail vertical icons */
  if (compact) {
    return (
      <div role="group" aria-label="اقدامات سریع" className="grid w-9 gap-2">
        <button
          type="button"
          onClick={onCall}
          aria-label={inCall ? 'پایان تماس' : `تماس با ${name}`}
          title={inCall ? `پایان تماس (${duration})` : `تماس با ${phone}`}
          className={`grid size-9 place-items-center rounded-[10px] text-white transition-colors ${
            inCall ? 'bg-rose-600 hover:bg-rose-700' : 'bg-elit-primary hover:bg-elit-primary-hover'
          }`}
        >
          {inCall ? <PhoneOff className="size-4" /> : <Phone className="size-4" />}
        </button>

        <button
          type="button"
          onClick={onMessage}
          aria-label="ارسال پیامک"
          title="ارسال پیامک"
          className="grid size-9 place-items-center rounded-[10px] bg-[#EEF2FF] text-elit-primary hover:bg-[#E2E8FF] transition-colors"
        >
          <MessageSquare className="size-4" />
        </button>

        <button
          type="button"
          onClick={onConference}
          aria-label="اتاق کنفرانس"
          title="اتاق کنفرانس"
          className="grid size-9 place-items-center rounded-[10px] border border-elit-border bg-white text-elit-ink-secondary hover:text-elit-primary transition-colors"
        >
          <Video className="size-4" />
        </button>
      </div>
    );
  }

  const pinnedItems = quickCreate
    ? ALL_CREATE_ITEMS.filter((id) => quickCreate.pinned.includes(id))
    : [];
  const unpinnedItems = quickCreate
    ? ALL_CREATE_ITEMS.filter((id) => !quickCreate.pinned.includes(id))
    : [];

  return (
    <div role="group" aria-label="اقدامات پرونده" className="space-y-3" ref={moreRef}>
      {/* Active Call Strip (shown cleanly above tiles when on a live call) */}
      {inCall && (
        <div className="rounded-[11px] border border-emerald-200 bg-emerald-50/90 px-3 py-2 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 text-emerald-800 min-w-0">
            <span className="size-2 rounded-full bg-emerald-500 animate-pulse shrink-0" />
            <span className="text-[12px] font-medium truncate">در حال مکالمه</span>
            <bdi dir="ltr" className="text-[12.5px] font-semibold tabular-nums">
              {duration}
            </bdi>
          </div>
          <button
            type="button"
            onClick={onCall}
            className="h-7 px-2.5 rounded-[7px] bg-rose-600 hover:bg-rose-700 text-white text-[11.5px] font-medium inline-flex items-center gap-1 transition-colors shrink-0"
          >
            <PhoneOff className="size-3" />
            <span>پایان</span>
          </button>
        </div>
      )}

      {/* Inline Customization Header Bar (only shown when user clicks customize) */}
      {quickCreate && customizing && (
        <div className="flex items-center justify-between gap-2 rounded-[9px] bg-[#F0F3FF] px-2.5 py-1.5 text-[11.5px]">
          <span className="font-medium text-elit-primary">دکمه‌های قابل نمایش را انتخاب کنید</span>
          <button
            type="button"
            onClick={() => onToggleCustomize?.(false)}
            className="rounded-md bg-elit-primary px-2 py-0.5 text-[11px] font-semibold text-white hover:bg-elit-primary-hover transition-colors"
          >
            تایید
          </button>
        </div>
      )}

      {/* Unified Symmetrical 4-Column Squircle Action Grid — Direct Visible Buttons! */}
      <div className={`grid gap-x-1.5 gap-y-2.5 ${quickCreate ? 'grid-cols-4' : 'grid-cols-3'}`}>
        {/* 1. Primary Call */}
        {!inCall && (
          <button
            type="button"
            onClick={onCall}
            title={`تماس مستقیم با ${phone}`}
            className="group flex flex-col items-center gap-1 rounded-[10px] py-0.5 focus-visible:outline-elit-primary"
          >
            <span className="grid size-10 place-items-center rounded-[11px] bg-elit-primary text-white shadow-[0_3px_10px_rgba(36,71,216,0.20)] group-hover:bg-elit-primary-hover group-active:scale-[0.97] transition-all">
              <Phone className="size-[17px]" strokeWidth={1.9} />
            </span>
            <span className="text-[11px] font-medium text-elit-ink group-hover:text-elit-primary transition-colors">
              تماس
            </span>
          </button>
        )}

        {/* 2. SMS */}
        <button
          type="button"
          onClick={onMessage}
          title="ارسال پیامک"
          className="group flex flex-col items-center gap-1 rounded-[10px] py-0.5 focus-visible:outline-elit-primary"
        >
          <span className="grid size-10 place-items-center rounded-[11px] bg-[#EEF2FF] text-elit-primary group-hover:bg-[#E2E8FF] group-active:scale-[0.97] transition-all">
            <MessageSquare className="size-[17px]" strokeWidth={1.9} />
          </span>
          <span className="text-[11px] font-medium text-elit-ink-secondary group-hover:text-elit-primary transition-colors">
            پیامک
          </span>
        </button>

        {/* 3. Conference */}
        <button
          type="button"
          onClick={onConference}
          title="ایجاد اتاق کنفرانس"
          className="group flex flex-col items-center gap-1 rounded-[10px] py-0.5 focus-visible:outline-elit-primary"
        >
          <span className="grid size-10 place-items-center rounded-[11px] border border-elit-border bg-white text-elit-ink-secondary group-hover:border-[#C5D0F6] group-hover:bg-[#F8FAFF] group-hover:text-elit-primary group-active:scale-[0.97] transition-all">
            <Video className="size-[17px]" strokeWidth={1.85} />
          </span>
          <span className="text-[11px] font-medium text-elit-ink-secondary group-hover:text-elit-primary transition-colors">
            کنفرانس
          </span>
        </button>

        {/* 4+. Direct Visible Quick-Create Buttons (or In-Place Toggle Tiles when customizing) */}
        {quickCreate &&
          (customizing ? ALL_CREATE_ITEMS : pinnedItems).map((id) => {
            const Icon = CREATE_ICONS[id];
            const isPinned = quickCreate.pinned.includes(id);

            if (customizing) {
              return (
                <button
                  key={id}
                  type="button"
                  aria-pressed={isPinned}
                  onClick={() => quickCreate.onTogglePin(id)}
                  title={isPinned ? `پنهان کردن ${DOCK_LABELS[id]}` : `نمایش ${DOCK_LABELS[id]}`}
                  className="group flex flex-col items-center gap-1 rounded-[10px] py-0.5 focus-visible:outline-elit-primary"
                >
                  <span
                    className={`relative grid size-10 place-items-center rounded-[11px] border transition-all ${
                      isPinned
                        ? 'border-elit-primary bg-[#F0F3FF] text-elit-primary'
                        : 'border-dashed border-[#CBD5E1] bg-white/60 text-[#98A2B3] hover:border-[#94A3B8] hover:text-elit-ink-secondary'
                    }`}
                  >
                    <Icon className="size-[17px]" strokeWidth={1.85} />
                    {isPinned && (
                      <span className="absolute -top-1 -end-1 grid size-4 place-items-center rounded-full bg-elit-primary text-white ring-2 ring-[#FAFBFD]">
                        <Check className="size-2.5 stroke-[3]" />
                      </span>
                    )}
                  </span>
                  <span
                    className={`text-[11px] font-medium ${
                      isPinned ? 'text-elit-primary' : 'text-[#98A2B3]'
                    }`}
                  >
                    {DOCK_LABELS[id]}
                  </span>
                </button>
              );
            }

            return (
              <button
                key={id}
                type="button"
                onClick={() => quickCreate.onCreate(id)}
                title={shortcutLabels[id]}
                className="group flex flex-col items-center gap-1 rounded-[10px] py-0.5 focus-visible:outline-elit-primary"
              >
                <span className="grid size-10 place-items-center rounded-[11px] border border-elit-border bg-white text-elit-ink-secondary group-hover:border-[#C5D0F6] group-hover:bg-[#F8FAFF] group-hover:text-elit-primary group-active:scale-[0.97] transition-all">
                  <Icon className="size-[17px]" strokeWidth={1.85} />
                </span>
                <span className="text-[11px] font-medium text-elit-ink-secondary group-hover:text-elit-primary transition-colors">
                  {DOCK_LABELS[id]}
                </span>
              </button>
            );
          })}

        {/* Overflow Tile ("بیشتر") — appears ONLY when some actions are hidden/unpinned */}
        {quickCreate && !customizing && unpinnedItems.length > 0 && (
          <div className="relative flex justify-center">
            <button
              type="button"
              onClick={() => setMoreOpen((v) => !v)}
              aria-expanded={moreOpen}
              aria-haspopup="menu"
              title="سایر اقدامات و شخصی‌سازی دکمه‌ها"
              className="group flex flex-col items-center gap-1 rounded-[10px] py-0.5 focus-visible:outline-elit-primary"
            >
              <span
                className={`grid size-10 place-items-center rounded-[11px] border transition-all ${
                  moreOpen
                    ? 'border-elit-primary bg-[#F0F3FF] text-elit-primary'
                    : 'border-dashed border-[#D5D9E5] bg-transparent text-[#6E7480] hover:border-[#C5D0F6] hover:bg-white hover:text-elit-primary'
                }`}
              >
                <MoreHorizontal className="size-[18px]" />
              </span>
              <span
                className={`text-[11px] font-medium ${
                  moreOpen ? 'text-elit-primary' : 'text-[#6E7480]'
                }`}
              >
                بیشتر
              </span>
            </button>

            {moreOpen && (
              <div
                role="menu"
                className="absolute end-0 top-full mt-2 w-48 rounded-[12px] border border-elit-border bg-white p-1.5 shadow-[0_14px_34px_rgba(20,32,51,0.12)] z-30 space-y-0.5"
              >
                {unpinnedItems.map((id) => {
                  const Icon = CREATE_ICONS[id];
                  return (
                    <button
                      key={id}
                      type="button"
                      role="menuitem"
                      onClick={() => {
                        setMoreOpen(false);
                        quickCreate.onCreate(id);
                      }}
                      className="flex w-full items-center gap-2.5 rounded-[8px] px-2.5 py-2 text-[12.5px] font-medium text-elit-ink hover:bg-[#F5F6F9] hover:text-elit-primary transition-colors text-start"
                    >
                      <Icon className="size-4 text-[#6E7480] shrink-0" />
                      <span>{shortcutLabels[id]}</span>
                    </button>
                  );
                })}

                <div className="my-1 border-t border-elit-border-subtle" />

                <button
                  type="button"
                  onClick={() => {
                    setMoreOpen(false);
                    onToggleCustomize?.(true);
                  }}
                  className="flex w-full items-center gap-2 rounded-[8px] px-2.5 py-1.5 text-[12px] font-medium text-elit-primary hover:bg-[#F0F3FF] transition-colors text-start"
                >
                  <SlidersHorizontal className="size-3.5 shrink-0" />
                  <span>سفارشی‌سازی دکمه‌ها</span>
                </button>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
