import { useEffect, useState, useRef } from 'react';
import {
  Phone,
  PhoneOff,
  MessageSquare,
  Plus,
  Video,
  Building2,
  ChevronDown,
  Copy,
  Check,
  StickyNote,
  ClipboardList,
  Paperclip,
} from 'lucide-react';
import type { CustomerRecord } from '../../types/crm';
import type { ModalType } from '../Modals/CreationModals';
import { ElitButton, ElitTabs } from '../ui/ElitPrimitives';
import { getInitials, toPersianDigits } from '../../utils/format';

export type WorkspaceTab = 'overview' | 'deals' | 'invoices' | 'tickets' | 'files';

interface CustomerHeaderProps {
  customer: CustomerRecord;
  activeTab: WorkspaceTab;
  onTabChange: (tab: WorkspaceTab) => void;
  onOpenCompanies: () => void;
  isCallActive: boolean;
  callSeconds: number;
  onStartCall: () => void;
  onEndCall: () => void;
  onOpenModal: (modal: ModalType) => void;
  onOpenInvoiceCreate: () => void;
  onAddAttachment: (file: File) => void;
  onConference: () => void;
  onShowToast: (msg: string) => void;
}

function formatTimer(sec: number): string {
  const m = Math.floor(sec / 60).toString().padStart(2, '0');
  const s = (sec % 60).toString().padStart(2, '0');
  return toPersianDigits(`${m}:${s}`);
}

export function CustomerHeader({
  customer,
  activeTab,
  onTabChange,
  onOpenCompanies,
  isCallActive,
  callSeconds,
  onStartCall,
  onEndCall,
  onOpenModal,
  onOpenInvoiceCreate,
  onAddAttachment,
  onConference,
  onShowToast,
}: CustomerHeaderProps) {
  const [copiedNumber, setCopiedNumber] = useState<string | null>(null);
  const copyTimer = useRef<number | undefined>(undefined);
  useEffect(() => () => window.clearTimeout(copyTimer.current), []);
  const fileInput = useRef<HTMLInputElement>(null);

  const companyCount = customer.relatedCompanyIds?.length ?? 0;
  const companyLabel = companyCount === 0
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
      className="inline-flex h-6 max-w-[117px] items-center gap-1 rounded-md text-[13px] font-medium text-elit-primary transition-colors hover:bg-[#F0F3FF] hover:text-elit-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-elit-primary @min-[690px]:max-w-[114px] @min-[690px]:text-elit-ink @min-[745px]:max-w-[149px]"
    >
      <span className="truncate">{companyLabel}</span>
      {companyCount ? (
        <ChevronDown className="size-3.5 shrink-0 @min-[690px]:text-[#6E7480]" />
      ) : (
        <Plus className="size-3.5 shrink-0" />
      )}
    </button>
  );
  const status = <span className="text-[12.5px] font-medium text-emerald-700">{customer.statusLabel}</span>;

  const openDealsCount = customer.deals.filter((d) => d.status === 'open').length;
  const openTicketsCount = customer.tickets.filter((t) => t.status !== 'resolved').length;

  const tabs: Array<{ id: WorkspaceTab; label: string; count?: number }> = [
    { id: 'overview', label: 'تعاملات' },
    { id: 'deals', label: 'فرصت‌های فروش', count: openDealsCount },
    { id: 'invoices', label: 'فاکتورها', count: customer.invoices.length },
    { id: 'tickets', label: 'تیکت‌ها', count: openTicketsCount },
    { id: 'files', label: 'پیوست‌ها', count: customer.attachments.length },
  ];

  const phoneNumber = customer.phone
    .replace(/[۰-۹]/g, (digit) => String('۰۱۲۳۴۵۶۷۸۹'.indexOf(digit)))
    .replace(/[\s()-]/g, '');
  const displayPhone = toPersianDigits(
    /^09\d{9}$/.test(phoneNumber)
      ? phoneNumber.replace(/^(\d{4})(\d{3})(\d{4})$/, '$1 $2 $3')
      : customer.phone
  );
  const copiedPhone = copiedNumber === phoneNumber;

  const handleCopyPhone = async () => {
    try {
      await navigator.clipboard.writeText(phoneNumber);
      setCopiedNumber(phoneNumber);
      window.clearTimeout(copyTimer.current);
      copyTimer.current = window.setTimeout(() => setCopiedNumber(null), 1600);
    } catch {
      onShowToast('کپی انجام نشد. شماره را انتخاب و کپی کنید.');
    }
  };

  const statusDotColor =
    customer.statusTone === 'success'
      ? 'bg-emerald-500'
      : customer.statusTone === 'warning'
        ? 'bg-amber-500'
        : 'bg-[#2447D8]';

  const tabActions = {
    overview: (
      <>
        <ElitButton variant="ghost" size="sm" onClick={() => onOpenModal('note')}>
          <StickyNote className="size-4" />
          یادداشت
        </ElitButton>
        <ElitButton variant="ghost" size="sm" onClick={() => onOpenModal('task')}>
          <ClipboardList className="size-4" />
          کار جدید
        </ElitButton>
        <ElitButton variant="ghost" size="sm" onClick={onConference}>
          <Video className="size-4" />
          کنفرانس
        </ElitButton>
      </>
    ),
    deals: (
      <ElitButton variant="soft" size="sm" onClick={() => onOpenModal('deal')}>
        <Plus className="size-4" />
        فرصت فروش جدید
      </ElitButton>
    ),
    invoices: (
      <ElitButton variant="soft" size="sm" onClick={onOpenInvoiceCreate}>
        <Plus className="size-4" />
        صدور فاکتور
      </ElitButton>
    ),
    tickets: (
      <ElitButton variant="soft" size="sm" onClick={() => onOpenModal('ticket')}>
        <Plus className="size-4" />
        تیکت جدید
      </ElitButton>
    ),
    files: (
      <>
        <input
          ref={fileInput}
          type="file"
          hidden
          onChange={(event) => {
            const file = event.currentTarget.files?.[0];
            if (file) onAddAttachment(file);
            event.currentTarget.value = '';
          }}
        />
        <ElitButton variant="soft" size="sm" onClick={() => fileInput.current?.click()}>
          <Paperclip className="size-4" />
          افزودن فایل
        </ElitButton>
      </>
    ),
  };

  return (
    <header className="@container bg-white border-b border-[#E5E5E5] px-6 lg:px-8 pt-5 pb-4 space-y-4">
      <div className="flex flex-col @min-[632px]:flex-row @min-[632px]:items-center justify-between gap-4 @max-[680px]:gap-2">
        {/* Right: Minimal Typographic Identity Signature */}
        <div className="flex min-w-0 items-center gap-2.5 @min-[745px]:gap-3.5">
          {/* Monogram with integrated live status indicator dot */}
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
              className={`absolute -bottom-0.5 -start-0.5 w-3.5 h-3.5 rounded-full ring-2 ring-white ${statusDotColor}`}
            />
          </div>

          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-x-2.5 gap-y-0.5">
              <h1 className="text-[21px] leading-7 font-semibold text-elit-ink">
                {customer.name}
              </h1>
              {companyButton && <span className="@min-[690px]:hidden">{status}</span>}
            </div>

            <div className="mt-px flex min-h-6 flex-wrap items-center gap-x-1.5 text-[13px] leading-[22px] text-[#6E7480] @min-[745px]:gap-x-[7px]">
              {companyButton ? (
                <>
                  <span className="hidden @min-[690px]:contents">{status}</span>
                  <span className="contents @min-[690px]:hidden">{companyButton}</span>
                </>
              ) : status}
              {customer.subtitle && (
                <span className="flex min-w-0 items-center gap-1.5">
                  <span aria-hidden="true" className="text-[#B1B6C1]">·</span>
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

        <div className="flex items-center shrink-0">
          {isCallActive ? (
            <div
              role="status"
              className="h-[40px] rounded-[10px] border border-emerald-200 bg-emerald-50/90 ps-3.5 pe-1.5 flex items-center gap-3 transition-all"
            >
              {/* Subtle live call pulse bars */}
              <div className="flex items-center gap-2 text-emerald-800">
                <span className="flex items-end gap-[2px] h-3.5" aria-hidden="true">
                  <span className="w-[2.5px] h-2 bg-emerald-500 rounded-full animate-pulse" />
                  <span className="w-[2.5px] h-3.5 bg-emerald-600 rounded-full animate-pulse [animation-delay:120ms]" />
                  <span className="w-[2.5px] h-2.5 bg-emerald-500 rounded-full animate-pulse [animation-delay:240ms]" />
                </span>
                <span className="text-[13px] font-semibold tabular-nums" dir="ltr">
                  {formatTimer(callSeconds)}
                </span>
                <span className="text-[13px] text-emerald-700 tabular-nums whitespace-nowrap @max-[315px]:hidden" dir="ltr">
                  {displayPhone}
                </span>
              </div>

              <button
                type="button"
                onClick={onEndCall}
                className="h-[28px] px-2.5 rounded-[7px] bg-[#E11D48] hover:bg-[#BE123C] text-white text-[12px] font-medium inline-flex items-center gap-1.5 transition-colors"
              >
                <PhoneOff className="w-3.5 h-3.5" />
                <span>پایان</span>
              </button>
            </div>
          ) : (
            <div
              role="group"
              aria-label="ارتباط تلفنی و پیامکی"
              className="flex items-center gap-1"
            >
              <ElitButton
                variant="primary"
                size="sm"
                onClick={onStartCall}
                aria-label={`تماس مستقیم با ${customer.name}`}
                title={`تماس مستقیم با ${customer.name}`}
                className="size-9! p-0! me-[7px]"
              >
                <Phone className="size-[17px]" strokeWidth={1.85} />
              </ElitButton>

              <bdi
                dir="ltr"
                className="select-text whitespace-nowrap text-[16px] font-[570] tabular-nums [word-spacing:1px] text-[#142033]"
              >
                {displayPhone}
              </bdi>

              <ElitButton
                variant="ghost"
                size="sm"
                onClick={handleCopyPhone}
                aria-label="کپی شماره تماس"
                title={copiedPhone ? undefined : 'کپی شماره تماس'}
                className="relative size-9! p-0! text-[#6E7480]! hover:text-[#2447D8]! hover:bg-[#F0F3FF]!"
              >
                {copiedPhone ? (
                  <>
                    <Check className="size-4 text-emerald-600" />
                    <span role="status" className="absolute bottom-full mb-1 rounded-md bg-[#142033] px-2 py-1 text-[13px] text-white">
                      کپی شد
                    </span>
                  </>
                ) : (
                  <Copy className="size-[15px]" strokeWidth={1.85} />
                )}
              </ElitButton>

              <span aria-hidden="true" className="mx-1.5 h-[18px] w-px bg-[#E5E5E5]" />

              <ElitButton
                variant="ghost"
                size="sm"
                onClick={() => onOpenModal('sms')}
                aria-label="ارسال پیامک به این شماره"
                title="ارسال پیامک"
                className="h-9! px-2! text-[13.5px]! text-[#4B5563]! hover:text-[#2447D8]! hover:bg-[#F0F3FF]!"
              >
                <MessageSquare className="size-4" strokeWidth={1.85} />
                <span className="@max-[315px]:hidden">پیام</span>
              </ElitButton>
            </div>
          )}
        </div>
      </div>

      <div className="flex flex-col @min-[640px]:flex-row @min-[640px]:items-center justify-between gap-2 pt-0.5">
        <ElitTabs
          ariaLabel="بخش‌های پرونده مشتری"
          items={tabs}
          value={activeTab}
          onChange={onTabChange}
          className="min-w-0 @max-[880px]:[&>button]:px-2.5 @max-[750px]:[&>button]:px-1.5
            @max-[800px]:[&>button]:gap-1 @max-[800px]:[&>button>span+span]:px-0.5"
        />
        <div
          role="group"
          aria-label="عملیات تب فعال"
          className="flex flex-wrap items-center justify-end shrink-0 gap-1
            @max-[880px]:[&>button]:px-1.5 @max-[800px]:[&>button]:gap-1
            @min-[640px]:@max-[710px]:[&>button:not(:only-of-type)_svg]:hidden"
        >
          {tabActions[activeTab]}
        </div>
      </div>
    </header>
  );
}
