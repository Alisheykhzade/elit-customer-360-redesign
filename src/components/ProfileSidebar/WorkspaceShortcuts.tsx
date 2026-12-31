import { useEffect, useRef, useState } from 'react';
import {
  BriefcaseBusiness,
  Check,
  ChevronDown,
  ListChecks,
  NotebookPen,
  Paperclip,
  Plus,
  ReceiptText,
  SlidersHorizontal,
  Ticket,
} from 'lucide-react';
import { shortcutLabels, type ShortcutTab } from '../../utils/workspaceTabs';

const ALL_SHORTCUTS: ShortcutTab[] = ['task', 'note', 'deals', 'invoices', 'tickets', 'files'];

const SHORT_NAMES: Record<ShortcutTab, string> = {
  task: 'کار',
  note: 'یادداشت',
  deals: 'فرصت فروش',
  invoices: 'فاکتور',
  tickets: 'تیکت',
  files: 'پیوست',
};

const ICONS: Record<ShortcutTab, typeof ListChecks> = {
  task: ListChecks,
  note: NotebookPen,
  deals: BriefcaseBusiness,
  tickets: Ticket,
  invoices: ReceiptText,
  files: Paperclip,
};

export interface WorkspaceShortcutsProps {
  items: ShortcutTab[];
  onCreate: (id: ShortcutTab) => void;
  onTogglePin: (id: ShortcutTab) => void;
  onEditLayout: () => void;
}

export function WorkspaceShortcuts({
  items,
  onCreate,
  onTogglePin,
  onEditLayout,
  compact = false,
}: WorkspaceShortcutsProps & { compact?: boolean }) {
  const [managing, setManaging] = useState(false);
  const [moreOpen, setMoreOpen] = useState(false);
  const moreRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!moreOpen) return;
    function handleOutside(e: MouseEvent) {
      if (moreRef.current && !moreRef.current.contains(e.target as Node)) {
        setMoreOpen(false);
      }
    }
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, [moreOpen]);

  const unpinned = ALL_SHORTCUTS.filter((id) => !items.includes(id));

  /* Collapsed 50px Mini-Rail Mode */
  if (compact) {
    if (!items.length) return null;
    return (
      <section aria-label="ثبت سریع" className="w-9">
        <div className="grid gap-1.5">
          {items.slice(0, 4).map((id) => {
            const Icon = ICONS[id];
            const action = shortcutLabels[id];
            return (
              <button
                key={id}
                type="button"
                aria-label={action}
                title={action}
                onClick={() => onCreate(id)}
                className="relative grid size-9 place-items-center rounded-lg border border-elit-border bg-white text-elit-ink-secondary hover:text-elit-primary focus-visible:outline-elit-primary"
              >
                <Icon className="size-4" />
                <Plus className="absolute bottom-0.5 end-0.5 size-3 rounded-full bg-elit-primary-soft text-elit-primary" />
              </button>
            );
          })}
        </div>
      </section>
    );
  }

  return (
    <section aria-label="ثبت سریع" className="space-y-2">
      {/* Calm Section Header with Instant In-Place Manage Toggle */}
      <div className="flex items-center justify-between gap-2">
        <span className="text-[11.5px] font-medium text-[#6E7480]">
          {managing ? 'انتخاب میان‌برهای ثبت سریع' : 'ثبت سریع'}
        </span>

        <button
          type="button"
          onClick={() => {
            setManaging((v) => !v);
            setMoreOpen(false);
          }}
          className={`inline-flex h-6 items-center gap-1 rounded-md px-1.5 text-[11.5px] font-medium transition-colors ${
            managing
              ? 'bg-elit-primary text-white hover:bg-elit-primary-hover'
              : 'text-[#6E7480] hover:bg-white hover:text-elit-primary'
          }`}
        >
          {managing ? (
            <>
              <Check className="size-3" />
              <span>تایید</span>
            </>
          ) : (
            <>
              <SlidersHorizontal className="size-3" />
              <span>تنظیم</span>
            </>
          )}
        </button>
      </div>

      {managing ? (
        /* INLINE MANAGEMENT MODE: Tap any chip to pin/unpin right here without modal jump */
        <div className="space-y-2 rounded-[10px] border border-[#DCE3FA] bg-white p-2.5">
          <div className="flex flex-wrap gap-1.5">
            {ALL_SHORTCUTS.map((id) => {
              const Icon = ICONS[id];
              const pinned = items.includes(id);
              return (
                <button
                  key={id}
                  type="button"
                  aria-pressed={pinned}
                  onClick={() => onTogglePin(id)}
                  className={`inline-flex h-[30px] items-center gap-1.5 rounded-[7px] border px-2 text-[12px] font-medium transition-colors ${
                    pinned
                      ? 'border-[#C5D0F6] bg-[#F0F3FF] text-elit-primary'
                      : 'border-dashed border-[#D5D9E5] bg-[#FAFBFD] text-[#6E7480] hover:border-[#B6C2E8] hover:text-elit-ink'
                  }`}
                >
                  {pinned ? (
                    <Check className="size-3 shrink-0" />
                  ) : (
                    <Icon className="size-3 shrink-0 opacity-70" />
                  )}
                  <span>{SHORT_NAMES[id]}</span>
                </button>
              );
            })}
          </div>

          <div className="flex items-center justify-between pt-1.5 border-t border-elit-border-subtle text-[11px] text-[#6E7480]">
            <span>روی هر مورد بزنید تا اضافه/حذف شود</span>
            <button
              type="button"
              onClick={() => {
                setManaging(false);
                onEditLayout();
              }}
              className="font-medium text-elit-primary hover:underline shrink-0"
            >
              تنظیمات کامل
            </button>
          </div>
        </div>
      ) : (
        /* NORMAL CALM MODE: Clean single-action chips + compact "+ سایر" popover for unpinned */
        <div className="flex flex-wrap items-center gap-1.5">
          {items.map((id) => {
            const action = shortcutLabels[id];
            return (
              <button
                key={id}
                type="button"
                title={action}
                onClick={() => onCreate(id)}
                className="inline-flex h-[31px] items-center gap-1 rounded-[8px] border border-elit-border bg-white px-2.5 text-[12px] font-medium text-elit-ink-secondary hover:border-[#C5D0F6] hover:bg-[#F8FAFF] hover:text-elit-primary transition-colors focus-visible:outline-elit-primary"
              >
                <Plus className="size-3.5 text-elit-primary shrink-0" />
                <span>{SHORT_NAMES[id]}</span>
              </button>
            );
          })}

          {unpinned.length > 0 && (
            <div className="relative" ref={moreRef}>
              <button
                type="button"
                onClick={() => setMoreOpen((v) => !v)}
                aria-expanded={moreOpen}
                className={`inline-flex h-[31px] items-center gap-1 rounded-[8px] border px-2 text-[12px] font-medium transition-colors ${
                  moreOpen
                    ? 'border-[#C5D0F6] bg-[#F0F3FF] text-elit-primary'
                    : 'border-transparent bg-transparent text-[#6E7480] hover:bg-white hover:border-elit-border hover:text-elit-ink'
                }`}
              >
                <span>{items.length ? 'سایر' : 'افزودن مورد جدید'}</span>
                <ChevronDown
                  className={`size-3.5 transition-transform ${moreOpen ? 'rotate-180' : ''}`}
                />
              </button>

              {moreOpen && (
                <div className="absolute start-0 top-full mt-1.5 w-44 rounded-[10px] border border-elit-border bg-white p-1 shadow-[0_10px_28px_rgba(20,32,51,0.10)] z-30">
                  {unpinned.map((id) => {
                    const Icon = ICONS[id];
                    return (
                      <button
                        key={id}
                        type="button"
                        onClick={() => {
                          setMoreOpen(false);
                          onCreate(id);
                        }}
                        className="flex w-full items-center gap-2 rounded-[7px] px-2.5 py-2 text-[12.5px] font-medium text-elit-ink hover:bg-[#F5F6F9] hover:text-elit-primary transition-colors text-start"
                      >
                        <Icon className="size-3.5 text-[#6E7480] shrink-0" />
                        <span>{shortcutLabels[id]}</span>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          )}
        </div>
      )}
    </section>
  );
}
