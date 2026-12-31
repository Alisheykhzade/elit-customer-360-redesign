import { useLayoutEffect, useRef, useState } from 'react';
import {
  ChevronDown, ChevronUp, Eye, EyeOff, Hash, Pin, RotateCcw, SlidersHorizontal, Sparkles, SquareDashed, X,
} from 'lucide-react';
import { defaultLayout, isShortcutTab, tabLabels, type WorkspaceLayout } from '../../utils/workspaceTabs';
import { toPersianDigits } from '../../utils/format';
import { ElitButton } from '../ui/ElitPrimitives';

interface LayoutDialogProps {
  layout: WorkspaceLayout;
  onApply: (layout: WorkspaceLayout) => void;
  onDismiss: () => void;
}

const iconButton = 'grid size-8 shrink-0 place-items-center rounded-lg text-elit-ink-muted hover:bg-elit-primary-soft hover:text-elit-primary focus-visible:outline-elit-primary disabled:opacity-30 disabled:pointer-events-none';

export function LayoutDialog({ layout, onApply, onDismiss }: LayoutDialogProps) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [draft, setDraft] = useState(layout);
  const { order, hidden } = draft;
  const visibleCount = order.length - hidden.length;

  useLayoutEffect(() => {
    const element = dialog.current!;
    element.showModal();
    return () => element.close();
  }, []);

  function move(index: number, direction: -1 | 1) {
    const next = [...order];
    const target = index + direction;
    [next[index], next[target]] = [next[target], next[index]];
    setDraft({ ...draft, order: next });
  }

  return (
    <dialog
      ref={dialog}
      aria-labelledby="layout-title"
      onCancel={onDismiss}
      onClick={event => { if (event.target === event.currentTarget) onDismiss(); }}
      className="m-auto w-[min(460px,94vw)] max-w-none max-h-[92dvh] rounded-2xl bg-white text-elit-ink shadow-2xl backdrop:bg-slate-950/30 backdrop:backdrop-blur-[2px]"
    >
      <div className="flex max-h-[92dvh] flex-col">
        <header className="flex items-center gap-3 border-b border-elit-border px-4 py-4 sm:px-5">
          <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-elit-primary-soft text-elit-primary">
            <SlidersHorizontal className="size-5" />
          </span>
          <div className="flex-1">
            <h2 id="layout-title" className="text-base font-bold">شخصی‌سازی صفحه</h2>
            <p className="mt-1 text-xs leading-5 text-elit-ink-muted">برای همهٔ پرونده‌ها در همین مرورگر ذخیره می‌شود.</p>
          </div>
          <button aria-label="بستن" onClick={onDismiss} className={iconButton}><X className="size-5" /></button>
        </header>

        <div className="overflow-y-auto overscroll-contain px-4 py-4 sm:px-5">
          <div className="divide-y divide-elit-border rounded-xl bg-elit-surface-muted px-3">
            {([
              ['showInsight', 'تحلیل هوشمند مشتری', Sparkles],
              ['showCounts', 'تعداد موارد کنار تب‌ها', Hash],
              ['startWithNoTab', 'باز شدن صفحه بدون انتخاب تب', SquareDashed],
            ] as const).map(([key, label, Icon]) => (
              <button
                key={key}
                role="switch"
                aria-checked={draft[key]}
                onClick={() => setDraft({ ...draft, [key]: !draft[key] })}
                className="flex h-11 w-full items-center gap-2 text-[13px] font-medium focus-visible:outline-elit-primary"
              >
                <Icon className="size-4 text-elit-primary" />
                {label}
                <span className={`ms-auto flex h-5 w-9 rounded-full p-[3px] transition-colors ${draft[key] ? 'bg-elit-primary' : 'bg-slate-300'}`}>
                  <span className={`size-3.5 rounded-full bg-white shadow-sm motion-safe:transition-transform ${draft[key] ? '' : '-translate-x-4'}`} />
                </span>
              </button>
            ))}
          </div>

          <div className="mb-2 mt-5 flex items-center justify-between">
            <h3 className="text-sm font-bold">ترتیب و نمایش تب‌ها</h3>
            <span className="text-xs text-elit-ink-muted" aria-live="polite">
              {toPersianDigits(visibleCount)} از {toPersianDigits(order.length)} تب فعال
            </span>
          </div>
          <p className="mb-2 flex items-center gap-1.5 text-xs leading-5 text-elit-ink-muted">
            <Pin className="size-3.5 shrink-0 text-elit-primary" />
            برای افزودن میان‌بر به پنل کناری، سنجاق را بزنید.
          </p>
          <ol className="divide-y divide-elit-border-subtle rounded-xl border border-elit-border">
            {order.map((id, i) => {
              const label = tabLabels[id];
              const visible = !hidden.includes(id);
              const pinned = isShortcutTab(id) && draft.shortcuts.includes(id);
              const lastVisible = visible && visibleCount === 1;
              return (
                <li key={id} className="flex h-10 items-center gap-1 px-2">
                  <button
                    aria-label={`نمایش ${label}`}
                    aria-pressed={visible}
                    disabled={lastVisible}
                    title={lastVisible ? 'حداقل یک تب باید فعال باشد' : visible ? 'پنهان کردن' : 'نمایش'}
                    className={`${iconButton} aria-pressed:text-elit-primary`}
                    onClick={() => setDraft({
                      ...draft, hidden: visible ? [...hidden, id] : hidden.filter(tab => tab !== id),
                    })}
                  >
                    {visible ? <Eye className="size-4" /> : <EyeOff className="size-4" />}
                  </button>
                  <span className={`flex-1 text-[13px] font-medium ${visible ? '' : 'text-elit-ink-muted'}`}>{label}</span>
                  {isShortcutTab(id) && (
                    <button
                      aria-label={`میان‌بر ${label} در پنل کناری`}
                      aria-pressed={visible && pinned}
                      title={!visible ? 'ابتدا تب را نمایش دهید' : pinned ? 'حذف از میان‌برها' : 'افزودن به میان‌برها'}
                      disabled={!visible}
                      className={`${iconButton} aria-pressed:bg-elit-primary-soft aria-pressed:text-elit-primary`}
                      onClick={() => setDraft({
                        ...draft,
                        shortcuts: pinned ? draft.shortcuts.filter(tab => tab !== id) : [...draft.shortcuts, id],
                      })}
                    >
                      <Pin className="size-3.5" fill={visible && pinned ? 'currentColor' : 'none'} />
                    </button>
                  )}
                  <button aria-label={`انتقال ${label} به بالا`} className={iconButton} disabled={i === 0} onClick={() => move(i, -1)}>
                    <ChevronUp className="size-4" />
                  </button>
                  <button aria-label={`انتقال ${label} به پایین`} className={iconButton} disabled={i === order.length - 1} onClick={() => move(i, 1)}>
                    <ChevronDown className="size-4" />
                  </button>
                </li>
              );
            })}
          </ol>
        </div>

        <footer className="flex flex-wrap items-center gap-2 border-t border-elit-border p-3 sm:px-5 max-[360px]:[&_button]:px-2! max-[360px]:[&_button]:text-xs!">
          <ElitButton size="sm" variant="ghost" className="me-auto px-1! text-elit-ink-muted!" onClick={() => setDraft(defaultLayout)}>
            <RotateCcw className="size-3.5" />
            پیش‌فرض
          </ElitButton>
          <ElitButton size="sm" onClick={onDismiss}>انصراف</ElitButton>
          <ElitButton size="sm" variant="primary" onClick={() => onApply(draft)}>ذخیره تغییرات</ElitButton>
        </footer>
      </div>
    </dialog>
  );
}
