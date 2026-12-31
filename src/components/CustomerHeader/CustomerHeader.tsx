import { useEffect, useRef, useState, type ReactNode } from 'react';
import {
  SlidersHorizontal,
  Plus,
  Building2,
  ChevronDown,
  Check,
} from 'lucide-react';
import type { CustomerRecord } from '../../types/crm';
import { LIFECYCLE_STAGES } from '../../data/mockCustomers';
import { ContactActions, type ContactActionsProps } from '../ProfileSidebar/ContactActions';
import { ElitTabs } from '../ui/ElitPrimitives';
import { getInitials, toPersianDigits } from '../../utils/format';
import { workspaceTabs, type WorkspaceLayout, type WorkspaceTab } from '../../utils/workspaceTabs';

interface CustomerHeaderProps {
  customer: CustomerRecord;
  layout: WorkspaceLayout;
  insight: ReactNode;
  onEditLayout: () => void;
  activeTab: WorkspaceTab | null;
  onTabChange: (tab: WorkspaceTab) => void;
  onOpenCompanies: () => void;
  onChangeStatus: (stageId: string) => void;
  contact: ContactActionsProps;
}

const TONE_STYLES: Record<
  CustomerRecord['statusTone'],
  { pill: string; dot: string }
> = {
  success: {
    pill: 'border-emerald-200 bg-emerald-50/80 text-emerald-800 hover:bg-emerald-50',
    dot: 'bg-emerald-500',
  },
  primary: {
    pill: 'border-[#C5D0F6] bg-[#F0F3FF] text-elit-primary hover:bg-[#E4E8FF]',
    dot: 'bg-elit-primary',
  },
  warning: {
    pill: 'border-amber-200 bg-amber-50/80 text-amber-800 hover:bg-amber-50',
    dot: 'bg-amber-500',
  },
  neutral: {
    pill: 'border-[#DDE1EA] bg-[#F5F6F9] text-elit-ink-secondary hover:bg-[#ECEFF5]',
    dot: 'bg-[#6E7480]',
  },
};

export function CustomerHeader({
  customer,
  layout,
  insight,
  onEditLayout,
  activeTab,
  onTabChange,
  onOpenCompanies,
  onChangeStatus,
  contact,
}: CustomerHeaderProps) {
  const [statusOpen, setStatusOpen] = useState(false);
  const statusRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!statusOpen) return;
    function handleOutside(e: MouseEvent) {
      if (statusRef.current && !statusRef.current.contains(e.target as Node)) {
        setStatusOpen(false);
      }
    }
    function handleKey(e: KeyboardEvent) {
      if (e.key === 'Escape') setStatusOpen(false);
    }
    document.addEventListener('mousedown', handleOutside);
    document.addEventListener('keydown', handleKey);
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      document.removeEventListener('keydown', handleKey);
    };
  }, [statusOpen]);

  const companyCount = customer.relatedCompanyIds?.length ?? 0;
  const companyLabel =
    companyCount === 0
      ? 'افزودن شرکت'
      : companyCount === 1 && customer.companyName
        ? customer.companyName
        : `${toPersianDigits(companyCount)} شرکت مرتبط`;

  const companyButton = customer.kind === 'person' && (
    <button
      type="button"
      aria-haspopup="dialog"
      aria-label={companyCount ? `مدیریت شرکت‌های مرتبط، ${companyLabel}` : companyLabel}
      title={`${companyLabel} · مدیریت شرکت‌های مرتبط`}
      onClick={onOpenCompanies}
      className="inline-flex h-6 max-w-[140px] items-center gap-1 rounded-md text-[13px] font-medium text-elit-primary transition-colors hover:bg-[#F0F3FF] hover:text-elit-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-elit-primary @min-[690px]:text-elit-ink @min-[745px]:max-w-[165px]"
    >
      <span className="truncate">{companyLabel}</span>
      {companyCount ? (
        <ChevronDown className="size-3.5 shrink-0 @min-[690px]:text-[#6E7480]" />
      ) : (
        <Plus className="size-3.5 shrink-0" />
      )}
    </button>
  );

  const tabs = workspaceTabs(customer, layout);
  const currentTone = TONE_STYLES[customer.statusTone] ?? TONE_STYLES.neutral;

  return (
    <header className="@container bg-white px-6 lg:px-8 lg:max-[1320px]:px-4! pt-5 pb-4 space-y-4">
      <div className="flex items-center justify-between gap-3">
        {/* Right: Clean Identity Signature (without duplicating static status text) */}
        <div className="flex min-w-0 items-center gap-2.5 @min-[745px]:gap-3.5">
          {/* Monogram with live lifecycle dot */}
          <div className="relative shrink-0">
            <div
              className={`w-[46px] h-[46px] rounded-[12px] flex items-center justify-center font-semibold text-[15.5px] border ${
                customer.kind === 'company'
                  ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                  : 'bg-[#F0F3FF] text-[#2447D8] border-[#D5DFFF]'
              }`}
            >
              {customer.kind === 'company' ? (
                <Building2 className="w-5 h-5" />
              ) : (
                getInitials(customer.name)
              )}
            </div>
            <span
              title={customer.statusLabel}
              className={`absolute -bottom-0.5 -start-0.5 w-3.5 h-3.5 rounded-full ring-2 ring-white transition-colors ${currentTone.dot}`}
            />
          </div>

          <div className="min-w-0">
            <h1 className="text-[21px] leading-7 font-semibold text-elit-ink truncate">
              {customer.name}
            </h1>

            <div className="mt-px flex min-h-6 flex-wrap items-center gap-x-1.5 text-[13px] leading-[22px] text-[#6E7480]">
              {companyButton && <span className="contents @min-[690px]:hidden">{companyButton}</span>}
              {customer.subtitle && (
                <span className="flex min-w-0 items-center gap-1.5">
                  {companyButton && (
                    <span aria-hidden="true" className="text-[#B1B6C1] @min-[690px]:hidden">
                      ·
                    </span>
                  )}
                  <span className="truncate">{customer.subtitle}</span>
                </span>
              )}
            </div>
          </div>

          {companyButton && (
            <div className="hidden shrink-0 flex-col items-start gap-0.5 border-s border-[#E5E5E5] ps-2.5 @min-[690px]:flex @min-[745px]:ms-2 @min-[745px]:ps-[19px]">
              <span className="text-xs text-[#6E7480]">
                {companyCount > 1 ? 'شرکت‌های مرتبط' : 'شرکت مرتبط'}
              </span>
              {companyButton}
            </div>
          )}
        </div>

        {/* Left: Interactive Lifecycle Status Switcher (Logs changes to سیستمی!) */}
        <div className="relative shrink-0" ref={statusRef}>
          <button
            type="button"
            onClick={() => setStatusOpen((v) => !v)}
            aria-expanded={statusOpen}
            aria-haspopup="listbox"
            aria-label={`وضعیت پرونده: ${customer.statusLabel}`}
            title="تغییر وضعیت پرونده"
            className={`inline-flex h-[34px] items-center gap-2 rounded-full border px-3 text-[13px] font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-elit-primary ${currentTone.pill}`}
          >
            <span className={`size-2 rounded-full shrink-0 ${currentTone.dot}`} />
            <span className="whitespace-nowrap">{customer.statusLabel}</span>
            <ChevronDown
              className={`size-3.5 opacity-70 transition-transform ${
                statusOpen ? 'rotate-180' : ''
              }`}
            />
          </button>

          {statusOpen && (
            <div
              role="listbox"
              aria-label="انتخاب وضعیت پرونده"
              className="absolute end-0 top-full mt-2 w-48 rounded-[12px] border border-elit-border bg-white p-1.5 shadow-[0_14px_34px_rgba(20,32,51,0.12)] z-30 space-y-0.5"
            >
              <div className="px-2.5 py-1 text-[11px] font-medium text-elit-ink-muted">
                وضعیت پرونده
              </div>
              {LIFECYCLE_STAGES.map((stage) => {
                const selected = stage.label === customer.statusLabel;
                const dot = TONE_STYLES[stage.tone].dot;
                return (
                  <button
                    key={stage.id}
                    type="button"
                    role="option"
                    aria-selected={selected}
                    onClick={() => {
                      onChangeStatus(stage.id);
                      setStatusOpen(false);
                    }}
                    className={`flex w-full items-center justify-between gap-2 rounded-[8px] px-2.5 py-2 text-[13px] transition-colors ${
                      selected
                        ? 'bg-[#F0F3FF] text-elit-primary font-semibold'
                        : 'text-elit-ink hover:bg-[#F5F6F9] font-medium'
                    }`}
                  >
                    <span className="flex items-center gap-2">
                      <span className={`size-2 rounded-full shrink-0 ${dot}`} />
                      <span>{stage.label}</span>
                    </span>
                    {selected && <Check className="size-3.5 shrink-0" />}
                  </button>
                );
              })}
            </div>
          )}
        </div>
      </div>

      <div className="rounded-xl border border-elit-border px-3 pb-3 pt-1.5 lg:hidden">
        <ContactActions key={customer.id} {...contact} />
      </div>

      {insight}

      <div className="flex items-center gap-2">
        <div className="@container min-w-0 flex-1">
          <ElitTabs
            key={customer.id}
            ariaLabel="بخش‌های پرونده مشتری"
            items={tabs}
            value={activeTab}
            onChange={onTabChange}
          />
        </div>
        <button
          type="button"
          aria-haspopup="dialog"
          aria-label="شخصی‌سازی صفحه"
          title="شخصی‌سازی صفحه"
          onClick={onEditLayout}
          className="grid size-10 shrink-0 place-items-center rounded-[10px] border border-elit-border text-elit-ink-secondary transition-colors hover:border-elit-primary-tint hover:bg-elit-primary-soft hover:text-elit-primary focus-visible:outline-elit-primary"
        >
          <SlidersHorizontal className="size-[18px]" />
        </button>
      </div>
    </header>
  );
}
