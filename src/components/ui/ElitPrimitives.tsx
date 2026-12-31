import type { ButtonHTMLAttributes, InputHTMLAttributes, ReactNode, SelectHTMLAttributes } from 'react';
import { useLayoutEffect, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, Search } from 'lucide-react';
import { toPersianDigits } from '../../utils/format';

/* ============================================================================
 * Elit CRM Shared Design-System Primitives
 * Derived directly from app.elit.ir CSS variables & component tokens:
 * --crm-background: #FBFBFE | --crm-muted: #F5F6F9 | --crm-secondary: #F0F3FF
 * --crm-accent: #2447D8     | --crm-text: #142033  | border: #E5E5E5
 * ============================================================================ */

export type ElitButtonVariant = 'primary' | 'outline' | 'soft' | 'ghost' | 'danger';
export type ElitButtonSize = 'sm' | 'md';

interface ElitButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ElitButtonVariant;
  size?: ElitButtonSize;
}

const BTN_VARIANTS: Record<ElitButtonVariant, string> = {
  primary: 'bg-[#2447D8] hover:bg-[#1D3BB5] text-white border border-transparent',
  outline: 'bg-white hover:bg-[#F5F6F9] text-[#142033] border border-[#E5E5E5]',
  soft: 'bg-[#F0F3FF] hover:bg-[#E4E8FF] text-[#2447D8] border border-transparent',
  ghost: 'bg-transparent hover:bg-[#F5F6F9] text-[#142033] border border-transparent',
  danger: 'bg-[#E11D48] hover:bg-[#BE123C] text-white border border-transparent',
};

const BTN_SIZES: Record<ElitButtonSize, string> = {
  sm: 'h-[34px] px-3 text-[13px] rounded-[8px] gap-1.5',
  md: 'h-[40px] px-4 text-[13.5px] rounded-[8px] gap-2',
};

export function ElitButton({
  variant = 'outline',
  size = 'md',
  className = '',
  type = 'button',
  ...props
}: ElitButtonProps) {
  return (
    <button
      type={type}
      className={`active:scale-[0.98] inline-flex items-center justify-center font-medium transition-colors whitespace-nowrap disabled:opacity-50 disabled:pointer-events-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2447D8] ${BTN_VARIANTS[variant]} ${BTN_SIZES[size]} ${className}`}
      {...props}
    />
  );
}

export function ElitCreateButton({ children, onClick, secondary = false }: {
  children: ReactNode;
  onClick: () => void;
  secondary?: boolean;
}) {
  return (
    <ElitButton
      size="sm"
      variant={secondary ? 'outline' : 'primary'}
      onClick={onClick}
      className={`h-9! rounded-[10px]! @max-[360px]:px-2! @max-[360px]:text-xs! @max-[300px]:gap-1! @max-[300px]:px-1.5! ${secondary
        ? 'text-elit-ink-secondary! hover:border-elit-primary-tint! hover:bg-elit-primary-soft! hover:text-elit-primary!'
        : 'bg-linear-to-b from-[#3659EA] to-[#2447D8] shadow-[inset_0_1px_0_#ffffff35,0_2px_4px_#2447D826] hover:from-[#2949D8] hover:to-[#1C39B5]'
      }`}
    >
      {children}
    </ElitButton>
  );
}

/* Elit Segmented Pill Tabs — exact match to Elit's Tickets / WebCall / Dialog Tabs */
export interface ElitTabItem<T extends string> {
  id: T;
  label: string;
  count?: number;
}

interface ElitTabsProps<T extends string> {
  items: Array<ElitTabItem<T>>;
  value: T | null;
  onChange: (id: T) => void;
  ariaLabel: string;
}

export function ElitTabs<T extends string>({ items, value, onChange, ariaLabel }: ElitTabsProps<T>) {
  const frame = useRef<HTMLDivElement>(null);
  const scroller = useRef<HTMLDivElement>(null);
  const strip = useRef<HTMLDivElement>(null);
  const [overflow, setOverflow] = useState(false);
  const [atStart, setAtStart] = useState(true);
  const [atEnd, setAtEnd] = useState(false);

  function updateEdges() {
    const el = scroller.current!;
    const distance = Math.abs(el.scrollLeft);
    setAtStart(distance < 1);
    setAtEnd(distance + el.clientWidth >= el.scrollWidth - 1);
  }

  useLayoutEffect(() => {
    const container = frame.current!;
    const row = strip.current!;
    const observer = new ResizeObserver(() => {
      setOverflow(row.scrollWidth > container.clientWidth - 8);
      updateEdges();
    });
    observer.observe(container);
    observer.observe(row);
    return () => observer.disconnect();
  }, []);

  const tabOrder = items.map(item => item.id).join(',');
  useLayoutEffect(() => {
    const active = strip.current?.querySelector('[aria-selected="true"]');
    if (active && overflow) active.scrollIntoView({ block: 'nearest', inline: 'nearest' });
    updateEdges();
  }, [value, overflow, tabOrder]);

  function scroll(direction: number) {
    const el = scroller.current!;
    el.scrollBy({
      left: direction * el.clientWidth * 0.8,
      behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth',
    });
  }

  const arrow = 'grid size-8 shrink-0 place-items-center rounded-lg text-elit-primary hover:bg-white disabled:text-[#C0C6D3] disabled:cursor-default';

  return (
    <div ref={frame} className="flex items-center rounded-[10px] border border-[#E5E5E5] bg-[#F5F6F9] p-1">
      {overflow && (
        <button type="button" aria-label="تب‌های قبلی" className={arrow} disabled={atStart} onClick={() => scroll(1)}>
          <ChevronRight className="size-4" />
        </button>
      )}
      <div
        ref={scroller}
        className="min-w-0 flex-1 overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
        style={overflow ? {
          maskImage: `linear-gradient(to right, ${atEnd ? 'black' : 'transparent'}, black 16px, black calc(100% - 16px), ${atStart ? 'black' : 'transparent'})`,
        } : undefined}
        onScroll={updateEdges}
      >
        <div
          ref={strip}
          role="tablist"
          aria-label={ariaLabel}
          className="flex w-max min-w-full items-center gap-0.5"
          onKeyDown={(event) => {
            const buttons = Array.from(event.currentTarget.querySelectorAll('button'));
            const index = buttons.indexOf(document.activeElement as HTMLButtonElement);
            const target = {
              ArrowLeft: (index + 1) % buttons.length,
              ArrowRight: (index + buttons.length - 1) % buttons.length,
              Home: 0,
              End: buttons.length - 1,
            }[event.key];
            if (target === undefined) return;
            event.preventDefault();
            buttons[target].focus();
          }}
        >
          {items.map((item) => {
            const active = item.id === value;
            return (
              <button
                key={item.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => onChange(item.id)}
                className={`inline-flex h-9 flex-auto items-center justify-center gap-1 whitespace-nowrap rounded-[8px] px-2 text-[13px] font-medium transition-colors focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-elit-primary @min-[580px]:@max-[740px]:gap-0.5 @min-[580px]:@max-[665px]:px-0.5 @min-[665px]:@max-[740px]:px-0.75 @min-[740px]:@max-[800px]:px-1.5 @min-[580px]:@max-[665px]:text-xs @min-[665px]:@max-[800px]:text-[12.5px] ${active
                  ? 'bg-white text-elit-primary shadow-[0_1px_3px_rgba(20,32,51,0.08)]'
                  : 'text-[#4B5563] hover:bg-white/70 hover:text-elit-ink'
                }`}
              >
                {item.label}
                {item.count !== undefined && (
                  <span className={`text-[11.5px] tabular-nums ${active ? 'text-elit-primary' : 'text-[#6E7480]'}`}>
                    {toPersianDigits(item.count)}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </div>
      {overflow && (
        <button type="button" aria-label="تب‌های بعدی" className={arrow} disabled={atEnd} onClick={() => scroll(-1)}>
          <ChevronLeft className="size-4" />
        </button>
      )}
    </div>
  );
}

/* Elit Badge — exact match to Elit's rounded-full bordered status & entity badges */
export type ElitBadgeTone = 'emerald' | 'amber' | 'sky' | 'purple' | 'rose' | 'primary' | 'neutral';

const BADGE_TONES: Record<ElitBadgeTone, { box: string; dot: string }> = {
  emerald: {
    box: 'border-emerald-200 bg-emerald-50 text-emerald-800',
    dot: 'bg-emerald-500',
  },
  amber: {
    box: 'border-amber-200 bg-amber-50 text-amber-800',
    dot: 'bg-amber-500',
  },
  sky: {
    box: 'border-sky-200 bg-sky-50 text-sky-700',
    dot: 'bg-sky-500',
  },
  purple: {
    box: 'border-purple-200 bg-purple-50 text-purple-800',
    dot: 'bg-purple-500',
  },
  rose: {
    box: 'border-rose-200 bg-rose-50 text-rose-800',
    dot: 'bg-rose-500',
  },
  primary: {
    box: 'border-[#D5DFFF] bg-[#F0F3FF] text-[#2447D8]',
    dot: 'bg-[#2447D8]',
  },
  neutral: {
    box: 'border-[#E5E5E5] bg-[#F5F6F9] text-[#4B5563]',
    dot: 'bg-[#6E7480]',
  },
};

export function ElitBadge({
  tone = 'neutral',
  dot = false,
  className = '',
  children,
}: {
  tone?: ElitBadgeTone;
  dot?: boolean;
  className?: string;
  children: ReactNode;
}) {
  const styles = BADGE_TONES[tone];
  return (
    <span
      className={`inline-flex w-fit max-w-full shrink-0 items-center rounded-full border font-medium h-[26px] gap-1.5 whitespace-nowrap px-2.5 text-[12px] leading-none ${styles.box} ${className}`}
    >
      {dot && <span className={`w-1.5 h-1.5 rounded-full shrink-0 ${styles.dot}`} />}
      <span>{children}</span>
    </span>
  );
}

/* Elit Surface Card — exact rounded-[10px] border-[#E5E5E5] bg-white */
export function ElitCard({
  className = '',
  children,
}: {
  className?: string;
  children: ReactNode;
}) {
  return (
    <div className={`rounded-[10px] border border-[#E5E5E5] bg-white ${className}`}>
      {children}
    </div>
  );
}

/* Elit Form Controls — exact #FBFBFE surface + #E5E5E5 border + #2447D8 focus */
export function ElitInput({ className = '', ...props }: InputHTMLAttributes<HTMLInputElement>) {
  return (
    <input
      className={`w-full h-[40px] px-3 text-[13.5px] rounded-[8px] bg-[#FBFBFE] border border-[#E5E5E5] text-[#142033] placeholder:text-[#98A2B3] focus:bg-white focus:border-[#2447D8] focus:outline-none transition-colors ${className}`}
      {...props}
    />
  );
}

export function ElitSelect({
  className = '',
  children,
  ...props
}: SelectHTMLAttributes<HTMLSelectElement>) {
  return (
    <select
      className={`h-[40px] px-3 text-[13.5px] rounded-[8px] bg-[#FBFBFE] border border-[#E5E5E5] text-[#142033] focus:bg-white focus:border-[#2447D8] focus:outline-none transition-colors ${className || 'w-full'}`}
      {...props}
    >
      {children}
    </select>
  );
}

export function ElitSearchInput({
  value,
  onChange,
  placeholder = 'جستجو…',
  ariaLabel = 'جستجو',
  className = '',
}: {
  value: string;
  onChange: (val: string) => void;
  placeholder?: string;
  ariaLabel?: string;
  className?: string;
}) {
  return (
    <div className={`relative ${className}`}>
      <Search className="w-4 h-4 text-[#6E7480] absolute start-3 top-1/2 -translate-y-1/2 pointer-events-none" />
      <input
        type="search"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        aria-label={ariaLabel}
        className="w-full h-[36px] ps-9 pe-3 rounded-[8px] bg-[#FBFBFE] border border-[#E5E5E5] text-[13px] text-[#142033] placeholder:text-[#98A2B3] focus:bg-white focus:border-[#2447D8] focus:outline-none transition-colors"
      />
    </div>
  );
}
