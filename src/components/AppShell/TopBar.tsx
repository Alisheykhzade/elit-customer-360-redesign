import {
  Search,
  Phone,
  Calendar,
  Bell,
  MessageSquarePlus,
  PanelRightClose,
  PanelRightOpen,
  ChevronLeft,
} from 'lucide-react';
import type { RecordKind } from '../../types/crm';
import { toPersianDigits } from '../../utils/format';

interface TopBarProps {
  sidebarCollapsed: boolean;
  onToggleSidebar: () => void;
  recordKind: RecordKind;
  recordName: string;
  isCreatingInvoice?: boolean;
  onBackToRecord?: () => void;
  isCallActive: boolean;
  callSeconds: number;
  onToggleCall: () => void;
}

function formatDuration(sec: number): string {
  const m = Math.floor(sec / 60).toString().padStart(2, '0');
  const s = (sec % 60).toString().padStart(2, '0');
  return toPersianDigits(`${m}:${s}`);
}

export function TopBar({
  sidebarCollapsed,
  onToggleSidebar,
  recordKind,
  recordName,
  isCreatingInvoice = false,
  onBackToRecord,
  isCallActive,
  callSeconds,
  onToggleCall,
}: TopBarProps) {
  return (
    <header className="h-[65px] shrink-0 bg-white border-b border-[#E5E7EB] px-5 lg:px-7 flex items-center justify-between gap-4 sticky top-0 z-30">
      {/* Start: Sidebar toggle + Breadcrumb */}
      <div className="flex items-center gap-3 min-w-0">
        <button
          type="button"
          onClick={onToggleSidebar}
          aria-label="جمع کردن سایدبار"
          className="w-8 h-8 rounded-full border border-[#E5E7EB] hover:bg-[#F6F7FB] text-[#667085] flex items-center justify-center transition-colors shrink-0"
        >
          {sidebarCollapsed ? (
            <PanelRightOpen className="w-4 h-4" />
          ) : (
            <PanelRightClose className="w-4 h-4" />
          )}
        </button>

        <nav
          aria-label="مسیر صفحه"
          className="flex items-center gap-1.5 text-[14px] text-[#6E7480] min-w-0"
        >
          <span className="text-[#2447D8] font-medium shrink-0">
            {recordKind === 'person' ? 'مخاطبان' : 'سازمانها'}
          </span>
          <ChevronLeft className="w-4 h-4 shrink-0" />
          {isCreatingInvoice ? (
            <>
              <button
                type="button"
                onClick={onBackToRecord}
                className="text-[#2447D8] font-medium hover:underline truncate"
              >
                {recordName}
              </button>
              <ChevronLeft className="w-4 h-4 shrink-0" />
              <span className="text-[#142033] font-semibold shrink-0">ایجاد فاکتور</span>
            </>
          ) : (
            <span className="text-[#142033] font-semibold truncate">{recordName}</span>
          )}
        </nav>
      </div>

      {/* Center: Exact Elit 40px Search Bar */}
      <div className="hidden md:flex flex-1 max-w-[460px]">
        <button
          type="button"
          className="w-full h-[40px] px-3.5 rounded-[10px] bg-[#FBFBFE] border border-[#E5E5E5] hover:border-[#D0D5E2] text-[13px] text-[#667085] flex items-center justify-between transition-colors"
        >
          <span className="flex items-center gap-2 truncate">
            <Search className="w-4 h-4 text-[#8C95A6] shrink-0" />
            <span>جستجوی رکوردها، فرایندها و برچسب ها…</span>
          </span>
          <kbd className="w-6 h-6 rounded-[6px] bg-white border border-[#E5E5E5] text-[11px] text-[#667085] flex items-center justify-center font-sans">
            /
          </kbd>
        </button>
      </div>

      {/* End: Exact Elit 40px Phone, Calendar, User controls */}
      <div className="flex items-center gap-2.5 shrink-0">
        <button
          type="button"
          onClick={onToggleCall}
          className={`h-[40px] px-3.5 rounded-[10px] text-[13px] font-medium flex items-center gap-2 transition-colors ${
            isCallActive
              ? 'bg-[#ECFDF5] text-[#059669] border border-[#A7F3D0]'
              : 'bg-[#F0F3FF] text-[#667085] hover:bg-[#E5EAFF]'
          }`}
        >
          <Phone className="w-4 h-4" />
          <span>{isCallActive ? `مکالمه · ${formatDuration(callSeconds)}` : 'تلفن'}</span>
          <span
            className={`w-2 h-2 rounded-full ${
              isCallActive ? 'bg-[#059669] animate-pulse' : 'bg-[#F59E0B]'
            }`}
          />
        </button>

        <button
          type="button"
          className="hidden sm:flex h-[40px] px-3.5 rounded-[10px] bg-[#F4F5FA] hover:bg-[#EAEDF7] text-[13px] font-medium text-[#667085] items-center gap-2 transition-colors"
        >
          <Calendar className="w-4 h-4" />
          <span>تقویم</span>
        </button>

        <div className="h-[40px] px-1.5 rounded-[12px] border border-[#E5E7EB] bg-white flex items-center gap-1">
          <button
            type="button"
            aria-label="ارسال بازخورد"
            className="hidden sm:flex w-8 h-8 rounded-[8px] text-[#667085] hover:bg-[#F4F5FA] hover:text-[#142033] items-center justify-center transition-colors"
          >
            <MessageSquarePlus className="w-4 h-4" />
          </button>
          <button
            type="button"
            aria-label="اعلان‌ها"
            className="w-8 h-8 rounded-[8px] text-[#667085] hover:bg-[#F4F5FA] hover:text-[#142033] flex items-center justify-center relative transition-colors"
          >
            <Bell className="w-4 h-4" />
          </button>
          <button
            type="button"
            aria-label="حساب کاربری"
            className="w-8 h-8 rounded-[10px] bg-[#DFE7FF] text-[#2447D8] font-semibold text-[11px] flex items-center justify-center"
          >
            عش
          </button>
        </div>
      </div>
    </header>
  );
}
