import { useState, useRef, useEffect } from 'react';
import {
  Phone,
  PhoneOff,
  MessageSquare,
  MoreHorizontal,
  Building2,
  ChevronLeft,
  Video,
  FilePlus2,
  Copy,
  Check,
  Target,
  Headphones,
  Pencil,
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
      {/* Row 1: Clean Breadcrumb only (demo switcher removed) */}
      <nav aria-label="مسیر صفحه" className="flex items-center gap-1.5 text-[13px] text-[#6E7480]">
        <span className="text-[#2447D8] font-medium">
          {customer.kind === 'person' ? 'مخاطبان' : 'سازمانها'}
        </span>
        <ChevronLeft className="w-4 h-4" />
        <span className="text-[#142033] font-medium">{customer.name}</span>
      </nav>

      {/* Row 2: Identity + Explicit Edit Button + Actions (clean wrap at 1280px) */}
      <div className="flex flex-col 2xl:flex-row 2xl:items-center justify-between gap-4">
        <div className="flex items-center gap-4 min-w-0">
          <div
            className={`w-[50px] h-[50px] rounded-[12px] shrink-0 flex items-center justify-center font-semibold text-[16px] border ${
              customer.kind === 'company'
                ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                : 'bg-[#F0F3FF] text-[#2447D8] border-[#D5DFFF]'
            }`}
          >
            {customer.kind === 'company' ? (
              <Building2 className="w-6 h-6" />
            ) : (
              getInitials(customer.name)
            )}
          </div>

          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2.5">
              <h2 className="text-[24px] leading-[32px] font-semibold text-[#142033]">
                {customer.name}
              </h2>
              {customer.companyName && (
                <button
                  type="button"
                  onClick={() =>
                    customer.companyRecordId && onSwitchCustomer(customer.companyRecordId)
                  }
                  className={`text-[15px] font-normal text-[#6E7480] ${
                    customer.companyRecordId
                      ? 'hover:text-[#2447D8] transition-colors'
                      : 'cursor-default'
                  }`}
                >
                  ({customer.companyName})
                </button>
              )}

              {/* Explicit Edit Record Button matching Elit's real header */}
              <button
                type="button"
                onClick={() => onOpenModal('editCustomer')}
                aria-label="ویرایش اطلاعات"
                title="ویرایش اطلاعات پرونده"
                className="w-8 h-8 rounded-[8px] text-[#6E7480] hover:text-[#2447D8] hover:bg-[#F0F3FF] flex items-center justify-center transition-colors"
              >
                <Pencil className="w-4 h-4" />
              </button>

              <ElitBadge tone="emerald" dot>
                {customer.statusLabel}
              </ElitBadge>
            </div>

            <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-[13px] text-[#6E7480]">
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
              <span className="text-[#D5D9E5]">·</span>
              <span>آخرین تعامل: {customer.lastInteraction}</span>
            </div>
          </div>
        </div>

        {/* Action Bar */}
        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <ElitButton variant="ghost" onClick={() => onOpenModal('note')}>
            افزودن یادداشت
          </ElitButton>
          <ElitButton variant="ghost" onClick={() => onOpenModal('task')}>
            ثبت کار
          </ElitButton>
          <ElitButton variant="outline" onClick={() => onOpenModal('sms')}>
            <MessageSquare className="w-4 h-4 text-[#4B5563]" />
            <span>پیام</span>
          </ElitButton>

          {isCallActive ? (
            <ElitButton variant="danger" onClick={onEndCall}>
              <PhoneOff className="w-4 h-4" />
              <span className="tabular-nums">پایان تماس ({formatTimer(callSeconds)})</span>
            </ElitButton>
          ) : (
            <ElitButton variant="primary" onClick={onStartCall}>
              <Phone className="w-4 h-4" />
              <span>تماس با مشتری</span>
            </ElitButton>
          )}

          <div className="relative" ref={moreRef}>
            <ElitButton
              variant="outline"
              aria-label="عملیات بیشتر"
              onClick={() => setMoreOpen((v) => !v)}
              className="w-[40px] px-0"
            >
              <MoreHorizontal className="w-4 h-4 text-[#4B5563]" />
            </ElitButton>
            {moreOpen && (
              <div className="absolute end-0 top-full mt-1.5 w-52 bg-white border border-[#E5E5E5] rounded-[10px] shadow-[0_10px_28px_rgba(20,32,51,0.10)] py-1.5 z-40 text-[13px]">
                <button
                  type="button"
                  onClick={() => {
                    setMoreOpen(false);
                    onOpenModal('editCustomer');
                  }}
                  className="w-full text-start px-3.5 py-2.5 hover:bg-[#F5F6F9] text-[#142033] flex items-center gap-2.5"
                >
                  <Pencil className="w-4 h-4 text-[#6E7480]" />
                  <span>ویرایش اطلاعات</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setMoreOpen(false);
                    onOpenModal('deal');
                  }}
                  className="w-full text-start px-3.5 py-2.5 hover:bg-[#F5F6F9] text-[#142033] flex items-center gap-2.5"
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
                  className="w-full text-start px-3.5 py-2.5 hover:bg-[#F5F6F9] text-[#142033] flex items-center gap-2.5"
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
                  className="w-full text-start px-3.5 py-2.5 hover:bg-[#F5F6F9] text-[#142033] flex items-center gap-2.5"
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
                  className="w-full text-start px-3.5 py-2.5 hover:bg-[#F5F6F9] text-[#142033] flex items-center gap-2.5"
                >
                  <Video className="w-4 h-4 text-[#6E7480]" />
                  <span>ایجاد اتاق کنفرانس</span>
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Live Call Strip */}
      {isCallActive && (
        <div className="px-4 py-3 rounded-[10px] bg-emerald-50 border border-emerald-200 flex flex-wrap items-center justify-between gap-2 text-[13.5px] text-emerald-800">
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse" />
            <span className="font-medium">در حال مکالمه با {customer.name}</span>
            <span className="font-semibold tabular-nums">({formatTimer(callSeconds)})</span>
          </div>
          <button
            type="button"
            onClick={() => onOpenModal('note')}
            className="text-[13.5px] font-medium underline hover:text-emerald-950"
          >
            افزودن یادداشت حین تماس
          </button>
        </div>
      )}

      {/* Row 3: Authentic Elit General Segmented Tabs */}
      <div className="pt-0.5">
        <ElitTabs
          ariaLabel="بخش‌های پرونده مشتری"
          items={tabs}
          value={activeTab}
          onChange={onTabChange}
        />
      </div>
    </header>
  );
}
