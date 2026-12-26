import { useState, useRef, useEffect } from 'react';
import {
  Phone,
  PhoneOff,
  MessageSquare,
  Plus,
  Video,
  FilePlus2,
  Target,
  Headphones,
  Building2,
  ArrowUpLeft,
  Pencil,
  Copy,
  Check,
  StickyNote,
  ClipboardList,
  ChevronDown,
  Paperclip,
} from 'lucide-react';
import type { CustomerRecord } from '../../types/crm';
import type { ModalType } from '../Modals/CreationModals';
import { ElitTabs } from '../ui/ElitPrimitives';
import { getInitials, toPersianDigits } from '../../utils/format';

export type WorkspaceTab = 'overview' | 'deals' | 'invoices' | 'tickets' | 'files';

interface CustomerHeaderProps {
  customer: CustomerRecord;
  activeTab: WorkspaceTab;
  onTabChange: (tab: WorkspaceTab) => void;
  onSwitchCustomer: (id: string) => void;
  isCallActive: boolean;
  callSeconds: number;
  onStartCall: () => void;
  onEndCall: () => void;
  onOpenModal: (modal: ModalType) => void;
  onOpenInvoiceCreate: () => void;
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
  onSwitchCustomer,
  isCallActive,
  callSeconds,
  onStartCall,
  onEndCall,
  onOpenModal,
  onOpenInvoiceCreate,
  onConference,
  onShowToast,
}: CustomerHeaderProps) {
  const [commandOpen, setCommandOpen] = useState(false);
  const [copiedPhone, setCopiedPhone] = useState(false);
  const commandRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleOutside(e: MouseEvent) {
      if (commandRef.current && !commandRef.current.contains(e.target as Node)) {
        setCommandOpen(false);
      }
    }
    function handleKey(e: KeyboardEvent) {
      if (e.key === 'Escape') setCommandOpen(false);
    }
    document.addEventListener('mousedown', handleOutside);
    document.addEventListener('keydown', handleKey);
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      document.removeEventListener('keydown', handleKey);
    };
  }, []);

  const openDealsCount = customer.deals.filter((d) => d.status === 'open').length;
  const openTicketsCount = customer.tickets.filter((t) => t.status !== 'resolved').length;

  const tabs: Array<{ id: WorkspaceTab; label: string; count?: number }> = [
    { id: 'overview', label: 'تعاملات' },
    { id: 'deals', label: 'فرصت‌های فروش', count: openDealsCount },
    { id: 'invoices', label: 'فاکتورها', count: customer.invoices.length },
    { id: 'tickets', label: 'تیکت‌ها', count: openTicketsCount },
    { id: 'files', label: 'پیوست‌ها', count: customer.attachments.length },
  ];

  const handleCopyPhone = () => {
    navigator.clipboard?.writeText(customer.phone).catch(() => {});
    setCopiedPhone(true);
    onShowToast(`شماره ${customer.phone} کپی شد`);
    setTimeout(() => setCopiedPhone(false), 1600);
  };

  const statusDotColor =
    customer.statusTone === 'success'
      ? 'bg-emerald-500'
      : customer.statusTone === 'warning'
        ? 'bg-amber-500'
        : 'bg-[#2447D8]';

  const renderContextualTabAction = () => {
    if (activeTab === 'overview') {
      return (
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => onOpenModal('note')}
            className="h-[32px] px-2.5 rounded-[8px] text-[12.5px] font-medium text-[#4B5563] hover:text-[#2447D8] hover:bg-[#F0F3FF] inline-flex items-center gap-1.5 transition-colors"
          >
            <StickyNote className="w-3.5 h-3.5" />
            <span>یادداشت</span>
          </button>
          <button
            type="button"
            onClick={() => onOpenModal('task')}
            className="h-[32px] px-2.5 rounded-[8px] text-[12.5px] font-medium text-[#4B5563] hover:text-[#2447D8] hover:bg-[#F0F3FF] inline-flex items-center gap-1.5 transition-colors"
          >
            <ClipboardList className="w-3.5 h-3.5" />
            <span>ثبت کار</span>
          </button>
        </div>
      );
    }
    if (activeTab === 'deals') {
      return (
        <button
          type="button"
          onClick={() => onOpenModal('deal')}
          className="h-[32px] px-3 rounded-[8px] text-[12.5px] font-medium text-[#2447D8] bg-[#F0F3FF] hover:bg-[#E4E8FF] inline-flex items-center gap-1.5 transition-colors"
        >
          <Plus className="w-3.5 h-3.5" />
          <span>فرصت فروش جدید</span>
        </button>
      );
    }
    if (activeTab === 'invoices') {
      return (
        <button
          type="button"
          onClick={onOpenInvoiceCreate}
          className="h-[32px] px-3 rounded-[8px] text-[12.5px] font-medium text-[#2447D8] bg-[#F0F3FF] hover:bg-[#E4E8FF] inline-flex items-center gap-1.5 transition-colors"
        >
          <Plus className="w-3.5 h-3.5" />
          <span>صدور فاکتور</span>
        </button>
      );
    }
    if (activeTab === 'tickets') {
      return (
        <button
          type="button"
          onClick={() => onOpenModal('ticket')}
          className="h-[32px] px-3 rounded-[8px] text-[12.5px] font-medium text-[#2447D8] bg-[#F0F3FF] hover:bg-[#E4E8FF] inline-flex items-center gap-1.5 transition-colors"
        >
          <Plus className="w-3.5 h-3.5" />
          <span>تیکت جدید</span>
        </button>
      );
    }
    return (
      <button
        type="button"
        onClick={() => onShowToast('برای آپلود فایل از دکمهٔ داخل تب پیوست‌ها استفاده کنید')}
        className="h-[32px] px-3 rounded-[8px] text-[12.5px] font-medium text-[#4B5563] hover:text-[#2447D8] hover:bg-[#F0F3FF] inline-flex items-center gap-1.5 transition-colors"
      >
        <Paperclip className="w-3.5 h-3.5" />
        <span>پیوست‌ها</span>
      </button>
    );
  };

  return (
    <header className="bg-white border-b border-[#E5E5E5] px-6 lg:px-8 pt-5 pb-4 space-y-4">
      {/* Row 1: Editorial Customer Signature (Right) + Unified Action-Phone Capsule & Command Create (Left) */}
      <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-4">
        {/* Right: Minimal Typographic Identity Signature */}
        <div className="flex items-center gap-3.5 min-w-0">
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
            {/* Editorial Slash Pairing: Name / Company */}
            <div className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
              <h1 className="text-[21px] leading-7 font-semibold text-[#142033] tracking-[-0.01em]">
                {customer.name}
              </h1>

              {customer.companyName && (
                <>
                  <span className="text-[#CBD5E1] text-[15px] select-none">/</span>
                  <button
                    type="button"
                    onClick={() =>
                      customer.companyRecordId && onSwitchCustomer(customer.companyRecordId)
                    }
                    className={`inline-flex items-center gap-1 text-[14px] font-medium ${
                      customer.companyRecordId
                        ? 'text-[#4B5563] hover:text-[#2447D8] transition-colors'
                        : 'text-[#6E7480] cursor-default'
                    }`}
                  >
                    <span>{customer.companyName}</span>
                    {customer.companyRecordId && (
                      <ArrowUpLeft className="w-3.5 h-3.5 text-[#98A2B3]" />
                    )}
                  </button>
                </>
              )}
            </div>

            {/* Quiet Status Whisper Line */}
            <div className="mt-0.5 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[12.5px] text-[#6E7480]">
              <span className="text-emerald-700 font-medium">{customer.statusLabel}</span>
              {customer.subtitle && (
                <>
                  <span className="text-[#D5D9E5]">·</span>
                  <span className="truncate">{customer.subtitle}</span>
                </>
              )}
            </div>
          </div>
        </div>

        {/* Left: Only TWO Iconic Controls — Unified Phone Capsule + Quick Command Create */}
        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          {/* 1. UNIFIED ACTION-PHONE CAPSULE (The phone number IS the interactive dial/copy/SMS dock!) */}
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
                <span className="text-[12.5px] text-emerald-700 tabular-nums hidden sm:inline" dir="ltr">
                  {customer.phone}
                </span>
              </div>

              <button
                type="button"
                onClick={() => onOpenModal('note')}
                className="h-[28px] px-2.5 rounded-[7px] bg-white/90 hover:bg-white text-[12px] font-medium text-emerald-800 border border-emerald-200/80 transition-colors"
              >
                یادداشت
              </button>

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
              className="h-[40px] rounded-[10px] border border-[#D5DFFF] bg-white p-[3px] flex items-center shadow-[0_1px_2px_rgba(36,71,216,0.06)]"
            >
              {/* Dial Surface: Click the phone number itself to call! */}
              <button
                type="button"
                onClick={onStartCall}
                title={`تماس مستقیم با ${customer.name}`}
                className="h-full px-3 rounded-[7px] bg-[#2447D8] hover:bg-[#1D3BB5] active:scale-[0.99] text-white inline-flex items-center gap-2 transition-colors"
              >
                <Phone className="w-3.5 h-3.5 shrink-0" />
                <span className="text-[13px] font-medium tracking-[0.02em] tabular-nums" dir="ltr">
                  {customer.phone}
                </span>
              </button>

              {/* Integrated Copy Trigger */}
              <button
                type="button"
                onClick={handleCopyPhone}
                aria-label="کپی شماره تماس"
                title={copiedPhone ? 'کپی شد' : 'کپی شماره تماس'}
                className="h-full w-[34px] rounded-[7px] text-[#6E7480] hover:text-[#2447D8] hover:bg-[#F0F3FF] inline-flex items-center justify-center transition-colors ms-0.5"
              >
                {copiedPhone ? (
                  <Check className="w-3.5 h-3.5 text-emerald-600" />
                ) : (
                  <Copy className="w-3.5 h-3.5" />
                )}
              </button>

              <span aria-hidden="true" className="w-px h-4 bg-[#ECEEF4] mx-0.5" />

              {/* Integrated SMS Trigger */}
              <button
                type="button"
                onClick={() => onOpenModal('sms')}
                aria-label="ارسال پیامک به این شماره"
                title="ارسال پیامک"
                className="h-full px-2.5 rounded-[7px] text-[#4B5563] hover:text-[#2447D8] hover:bg-[#F0F3FF] inline-flex items-center gap-1.5 text-[12.5px] font-medium transition-colors"
              >
                <MessageSquare className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">پیام</span>
              </button>
            </div>
          )}

          {/* 2. UNIFIED COMMAND CREATE PALETTE (+ ثبت) */}
          <div className="relative" ref={commandRef}>
            <button
              type="button"
              onClick={() => setCommandOpen((v) => !v)}
              aria-expanded={commandOpen}
              className={`h-[40px] px-3.5 rounded-[10px] border text-[13px] font-medium inline-flex items-center gap-1.5 transition-colors ${
                commandOpen
                  ? 'border-[#2447D8] bg-[#F0F3FF] text-[#2447D8]'
                  : 'border-[#E5E5E5] bg-white hover:bg-[#F5F6F9] text-[#142033]'
              }`}
            >
              <Plus className="w-4 h-4" />
              <span>ثبت جدید</span>
              <ChevronDown
                className={`w-3.5 h-3.5 text-[#6E7480] transition-transform ${
                  commandOpen ? 'rotate-180 text-[#2447D8]' : ''
                }`}
              />
            </button>

            {commandOpen && (
              <div className="absolute end-0 top-full mt-2 w-[280px] bg-white border border-[#E5E5E5] rounded-[12px] shadow-[0_14px_36px_rgba(20,32,51,0.12)] p-2 z-40">
                <div className="px-2.5 py-1.5 text-[11px] font-semibold text-[#6E7480]">
                  تعامل و پیگیری
                </div>
                <div className="grid grid-cols-2 gap-1">
                  <button
                    type="button"
                    onClick={() => {
                      setCommandOpen(false);
                      onOpenModal('note');
                    }}
                    className="flex items-center gap-2 px-2.5 py-2 rounded-[8px] hover:bg-[#F5F6F9] text-[13px] font-medium text-[#142033] text-start transition-colors"
                  >
                    <StickyNote className="w-4 h-4 text-purple-600 shrink-0" />
                    <span>یادداشت</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setCommandOpen(false);
                      onOpenModal('task');
                    }}
                    className="flex items-center gap-2 px-2.5 py-2 rounded-[8px] hover:bg-[#F5F6F9] text-[13px] font-medium text-[#142033] text-start transition-colors"
                  >
                    <ClipboardList className="w-4 h-4 text-amber-600 shrink-0" />
                    <span>کار جدید</span>
                  </button>
                </div>

                <div className="my-1.5 border-t border-[#F0F1F5]" />

                <div className="px-2.5 py-1.5 text-[11px] font-semibold text-[#6E7480]">
                  فروش و پشتیبانی
                </div>
                <div className="space-y-0.5">
                  <button
                    type="button"
                    onClick={() => {
                      setCommandOpen(false);
                      onOpenModal('deal');
                    }}
                    className="w-full flex items-center justify-between px-2.5 py-2 rounded-[8px] hover:bg-[#F5F6F9] text-[13px] text-[#142033] transition-colors"
                  >
                    <span className="flex items-center gap-2.5">
                      <Target className="w-4 h-4 text-[#2447D8]" />
                      <span>فرصت فروش</span>
                    </span>
                    <span className="text-[11px] text-[#98A2B3]">پایپ‌لاین</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setCommandOpen(false);
                      onOpenInvoiceCreate();
                    }}
                    className="w-full flex items-center justify-between px-2.5 py-2 rounded-[8px] hover:bg-[#F5F6F9] text-[13px] text-[#142033] transition-colors"
                  >
                    <span className="flex items-center gap-2.5">
                      <FilePlus2 className="w-4 h-4 text-emerald-600" />
                      <span>صدور فاکتور</span>
                    </span>
                    <span className="text-[11px] text-[#98A2B3]">ریالی</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setCommandOpen(false);
                      onOpenModal('ticket');
                    }}
                    className="w-full flex items-center justify-between px-2.5 py-2 rounded-[8px] hover:bg-[#F5F6F9] text-[13px] text-[#142033] transition-colors"
                  >
                    <span className="flex items-center gap-2.5">
                      <Headphones className="w-4 h-4 text-sky-600" />
                      <span>ثبت تیکت</span>
                    </span>
                    <span className="text-[11px] text-[#98A2B3]">پشتیبانی</span>
                  </button>
                </div>

                <div className="my-1.5 border-t border-[#F0F1F5]" />

                <div className="grid grid-cols-2 gap-1">
                  <button
                    type="button"
                    onClick={() => {
                      setCommandOpen(false);
                      onConference();
                    }}
                    className="flex items-center gap-2 px-2.5 py-2 rounded-[8px] hover:bg-[#F5F6F9] text-[12.5px] text-[#4B5563] transition-colors"
                  >
                    <Video className="w-3.5 h-3.5 text-[#6E7480]" />
                    <span>کنفرانس</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setCommandOpen(false);
                      onOpenModal('editCustomer');
                    }}
                    className="flex items-center gap-2 px-2.5 py-2 rounded-[8px] hover:bg-[#F5F6F9] text-[12.5px] text-[#4B5563] transition-colors"
                  >
                    <Pencil className="w-3.5 h-3.5 text-[#6E7480]" />
                    <span>ویرایش پرونده</span>
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Row 2: Integrated Workspace Rail — Authentic ElitTabs + Contextual 1-Click Tab Shortcut */}
      <div className="flex flex-wrap items-center justify-between gap-3 pt-0.5">
        <ElitTabs
          ariaLabel="بخش‌های پرونده مشتری"
          items={tabs}
          value={activeTab}
          onChange={onTabChange}
        />

        <div className="hidden sm:flex items-center shrink-0">
          {renderContextualTabAction()}
        </div>
      </div>
    </header>
  );
}
