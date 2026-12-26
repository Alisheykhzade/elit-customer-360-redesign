import { useState, useRef, useEffect } from 'react';
import {
  Phone,
  PhoneOff,
  MessageSquare,
  MoreHorizontal,
  Video,
  FilePlus2,
  Target,
  Headphones,
  Building2,
  ArrowUpLeft,
  Pencil,
  Copy,
  Check,
} from 'lucide-react';
import type { CustomerRecord } from '../../types/crm';
import type { ModalType } from '../Modals/CreationModals';
import { ElitBadge, ElitButton, ElitTabs } from '../ui/ElitPrimitives';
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
  const [moreOpen, setMoreOpen] = useState(false);
  const [copiedPhone, setCopiedPhone] = useState(false);
  const moreRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleOutside(e: MouseEvent) {
      if (moreRef.current && !moreRef.current.contains(e.target as Node)) {
        setMoreOpen(false);
      }
    }
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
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

  return (
    <header className="bg-white border-b border-[#E5E5E5] px-6 lg:px-8 py-5 space-y-4">
      {/* Row 1: Primary Customer Identity Title + Actions (Single source of truth, right above tabs) */}
      <div className="flex flex-col 2xl:flex-row 2xl:items-center justify-between gap-4">
        <div className="flex items-start gap-3.5 min-w-0">
          <div
            className={`w-[48px] h-[48px] rounded-[12px] shrink-0 flex items-center justify-center font-semibold text-[16px] border ${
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

          <div className="min-w-0 space-y-1.5">
            {/* Title Line: Name + Company link + Status Badge + Edit */}
            <div className="flex flex-wrap items-center gap-2.5">
              <h1 className="text-[20px] leading-7 font-semibold text-[#142033]">
                {customer.name}
              </h1>

              {customer.companyName && (
                <button
                  type="button"
                  onClick={() =>
                    customer.companyRecordId && onSwitchCustomer(customer.companyRecordId)
                  }
                  className={`inline-flex items-center gap-1 text-[13.5px] font-medium ${
                    customer.companyRecordId
                      ? 'text-[#2447D8] hover:underline'
                      : 'text-[#6E7480] cursor-default'
                  }`}
                >
                  <span>{customer.companyName}</span>
                  {customer.companyRecordId && <ArrowUpLeft className="w-3.5 h-3.5 shrink-0" />}
                </button>
              )}

              <ElitBadge tone="emerald" dot>
                {customer.statusLabel}
              </ElitBadge>

              <button
                type="button"
                onClick={() => onOpenModal('editCustomer')}
                aria-label="ویرایش اطلاعات"
                title="ویرایش اطلاعات پرونده"
                className="h-7 px-2 rounded-[7px] text-[12.5px] font-medium text-[#6E7480] hover:text-[#2447D8] hover:bg-[#F0F3FF] inline-flex items-center gap-1 transition-colors"
              >
                <Pencil className="w-3.5 h-3.5" />
                <span>ویرایش</span>
              </button>
            </div>

            {/* Sub-line: Copyable Phone (or Subtitle for company) */}
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[13.5px]">
              <button
                type="button"
                onClick={handleCopyPhone}
                className="inline-flex items-center gap-1.5 text-[#2447D8] hover:text-[#1D3BB5] font-medium transition-colors tabular-nums"
                title="کپی شماره"
              >
                <span dir="ltr">{customer.phone}</span>
                {copiedPhone ? (
                  <Check className="w-3.5 h-3.5 text-emerald-600" />
                ) : (
                  <Copy className="w-3.5 h-3.5 opacity-60" />
                )}
              </button>
              {customer.kind === 'company' && customer.subtitle && (
                <>
                  <span className="text-[#D5D9E5]">·</span>
                  <span className="text-[13px] text-[#6E7480]">{customer.subtitle}</span>
                </>
              )}
            </div>
          </div>
        </div>

        {/* Action Bar */}
        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <ElitButton variant="ghost" size="sm" onClick={() => onOpenModal('note')}>
            افزودن یادداشت
          </ElitButton>
          <ElitButton variant="ghost" size="sm" onClick={() => onOpenModal('task')}>
            ثبت کار
          </ElitButton>
          <ElitButton variant="outline" size="sm" onClick={() => onOpenModal('sms')}>
            <MessageSquare className="w-3.5 h-3.5 text-[#4B5563]" />
            <span>پیام</span>
          </ElitButton>

          {isCallActive ? (
            <ElitButton variant="danger" size="sm" onClick={onEndCall}>
              <PhoneOff className="w-3.5 h-3.5" />
              <span className="tabular-nums">پایان تماس ({formatTimer(callSeconds)})</span>
            </ElitButton>
          ) : (
            <ElitButton variant="primary" size="sm" onClick={onStartCall}>
              <Phone className="w-3.5 h-3.5" />
              <span>تماس با مشتری</span>
            </ElitButton>
          )}

          <div className="relative" ref={moreRef}>
            <ElitButton
              variant="outline"
              size="sm"
              aria-label="ایجاد مورد جدید"
              onClick={() => setMoreOpen((v) => !v)}
              className="w-[34px] px-0"
            >
              <MoreHorizontal className="w-4 h-4 text-[#4B5563]" />
            </ElitButton>
            {moreOpen && (
              <div className="absolute end-0 top-full mt-1.5 w-48 bg-white border border-[#E5E5E5] rounded-[10px] shadow-[0_10px_28px_rgba(20,32,51,0.10)] py-1.5 z-40 text-[13px]">
                <button
                  type="button"
                  onClick={() => {
                    setMoreOpen(false);
                    onOpenModal('deal');
                  }}
                  className="w-full text-start px-3.5 py-2 hover:bg-[#F5F6F9] text-[#142033] flex items-center gap-2.5"
                >
                  <Target className="w-4 h-4 text-[#6E7480]" />
                  <span>ایجاد فرصت فروش</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setMoreOpen(false);
                    onOpenInvoiceCreate();
                  }}
                  className="w-full text-start px-3.5 py-2 hover:bg-[#F5F6F9] text-[#142033] flex items-center gap-2.5"
                >
                  <FilePlus2 className="w-4 h-4 text-[#6E7480]" />
                  <span>ایجاد فاکتور</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setMoreOpen(false);
                    onOpenModal('ticket');
                  }}
                  className="w-full text-start px-3.5 py-2 hover:bg-[#F5F6F9] text-[#142033] flex items-center gap-2.5"
                >
                  <Headphones className="w-4 h-4 text-[#6E7480]" />
                  <span>ایجاد تیکت</span>
                </button>
                <div className="my-1 border-t border-[#F0F1F5]" />
                <button
                  type="button"
                  onClick={() => {
                    setMoreOpen(false);
                    onConference();
                  }}
                  className="w-full text-start px-3.5 py-2 hover:bg-[#F5F6F9] text-[#142033] flex items-center gap-2.5"
                >
                  <Video className="w-4 h-4 text-[#6E7480]" />
                  <span>اتاق کنفرانس</span>
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Live Call Strip */}
      {isCallActive && (
        <div className="px-4 py-2.5 rounded-[10px] bg-emerald-50 border border-emerald-200 flex flex-wrap items-center justify-between gap-2 text-[13px] text-emerald-800">
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
            <span className="font-medium">در حال مکالمه با {customer.name}</span>
            <span className="font-semibold tabular-nums">({formatTimer(callSeconds)})</span>
          </div>
          <button
            type="button"
            onClick={() => onOpenModal('note')}
            className="font-medium underline hover:text-emerald-950"
          >
            افزودن یادداشت حین تماس
          </button>
        </div>
      )}

      {/* Row 2: Workspace Tabs */}
      <ElitTabs
        ariaLabel="بخش‌های پرونده مشتری"
        items={tabs}
        value={activeTab}
        onChange={onTabChange}
      />
    </header>
  );
}
