import { useState, useRef, useEffect } from 'react';
import {
  Phone,
  PhoneOff,
  MessageSquare,
  MoreHorizontal,
  ChevronLeft,
  Video,
  FilePlus2,
  Target,
  Headphones,
} from 'lucide-react';
import type { CustomerRecord } from '../../types/crm';
import type { ModalType } from '../Modals/CreationModals';
import { ElitButton, ElitTabs } from '../ui/ElitPrimitives';
import { toPersianDigits } from '../../utils/format';

export type WorkspaceTab = 'overview' | 'deals' | 'invoices' | 'tickets' | 'files';

interface CustomerHeaderProps {
  customer: CustomerRecord;
  activeTab: WorkspaceTab;
  onTabChange: (tab: WorkspaceTab) => void;
  isCallActive: boolean;
  callSeconds: number;
  onStartCall: () => void;
  onEndCall: () => void;
  onOpenModal: (modal: ModalType) => void;
  onOpenInvoiceCreate: () => void;
  onConference: () => void;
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
  isCallActive,
  callSeconds,
  onStartCall,
  onEndCall,
  onOpenModal,
  onOpenInvoiceCreate,
  onConference,
}: CustomerHeaderProps) {
  const [moreOpen, setMoreOpen] = useState(false);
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

  return (
    <header className="bg-white border-b border-[#E5E5E5] px-6 lg:px-8 py-4 space-y-3.5">
      {/* Row 1: Minimal Breadcrumb + Primary Actions (Zero duplicated customer info!) */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <nav aria-label="مسیر صفحه" className="flex items-center gap-1.5 text-[13.5px] text-[#6E7480]">
          <span className="text-[#2447D8] font-medium">
            {customer.kind === 'person' ? 'مخاطبان' : 'سازمانها'}
          </span>
          <ChevronLeft className="w-4 h-4" />
          <span className="text-[#142033] font-semibold">{customer.name}</span>
        </nav>

        <div className="flex flex-wrap items-center gap-2">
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

      {/* Row 2: Single Source of Truth Workspace Tabs */}
      <ElitTabs
        ariaLabel="بخش‌های پرونده مشتری"
        items={tabs}
        value={activeTab}
        onChange={onTabChange}
      />
    </header>
  );
}
