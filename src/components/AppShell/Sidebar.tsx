import {
  Sparkles,
  LayoutGrid,
  Users,
  Building2,
  UserSearch,
  Target,
  FileSpreadsheet,
  CheckSquare,
  Package,
  StickyNote,
  Headphones,
  ArrowLeftRight,
  PhoneCall,
  Coins,
  ClipboardCheck,
  Award,
  BarChart3,
  Settings,
} from 'lucide-react';
import type { RecordKind } from '../../types/crm';

interface SidebarProps {
  collapsed: boolean;
  onToggleCollapse: () => void;
  activeKind: RecordKind;
  onSelectEntity: (kind: RecordKind) => void;
}

const ENTITY_ITEMS = [
  { id: 'people', label: 'مخاطبان', icon: Users, color: 'bg-[#2447D8]', kind: 'person' as const },
  { id: 'companies', label: 'سازمانها', icon: Building2, color: 'bg-[#15803D]', kind: 'company' as const },
  { id: 'leads', label: 'سرنخ‌های فروش', icon: UserSearch, color: 'bg-[#EA580C]' },
  { id: 'opportunities', label: 'فرصت‌های فروش', icon: Target, color: 'bg-[#7C3AED]' },
  { id: 'invoices', label: 'فاکتورها', icon: FileSpreadsheet, color: 'bg-[#65A30D]' },
  { id: 'tasks', label: 'مدیریت کارها', icon: CheckSquare, color: 'bg-[#8B5CF6]' },
  { id: 'products', label: 'محصولات', icon: Package, color: 'bg-[#EC4899]' },
  { id: 'notes', label: 'یادداشت‌ها', icon: StickyNote, color: 'bg-[#DC2626]' },
  { id: 'tickets', label: 'تیکت‌ها', icon: Headphones, color: 'bg-[#0891B2]' },
  { id: 'transactions', label: 'گردش مالی', icon: ArrowLeftRight, color: 'bg-[#2563EB]' },
  { id: 'call-analyses', label: 'تحلیل تماس‌ها', icon: PhoneCall, color: 'bg-[#0284C7]' },
  { id: 'fund', label: 'تنخواه', icon: Coins, color: 'bg-[#1D4ED8]' },
  { id: 'checklist', label: 'چک لیست نصب و راه اندازی', icon: ClipboardCheck, color: 'bg-[#2563EB]' },
  { id: 'commission', label: 'کمیسیون', icon: Award, color: 'bg-[#DC2626]' },
  { id: 'qc', label: 'کنترل کیفیت', icon: BarChart3, color: 'bg-[#1D4ED8]' },
];

export function Sidebar({
  collapsed,
  activeKind,
  onSelectEntity,
}: SidebarProps) {
  return (
    <aside
      aria-label="منوی اصلی"
      className={`hidden lg:flex flex-col shrink-0 h-screen sticky top-0 bg-[#F6F7FB] border-e border-[#E5E7EB] transition-[width] duration-200 select-none ${
        collapsed ? 'w-[72px]' : 'w-[247px]'
      }`}
    >
      {/* Brand header — matches Elit 65px topbar alignment */}
      <div className="h-[65px] px-4 flex items-center gap-2.5 shrink-0">
        <div className="w-7 h-7 rounded-[8px] bg-[#2447D8] text-white flex items-center justify-center font-bold text-[13px] shrink-0">
          ت
        </div>
        {!collapsed && (
          <span className="font-semibold text-[14px] text-[#142033] truncate">تلینا</span>
        )}
      </div>

      {/* Navigation scroll area — exact 40px rows, 28px icon boxes, 12px font */}
      <nav aria-label="ناوبری" className="flex-1 overflow-y-auto px-3 pb-4 space-y-3">
        <div>
          {!collapsed && (
            <p className="px-2 mb-1.5 text-[12px] font-medium text-[#8C95A6]">فضای کاری</p>
          )}
          <div className="space-y-0.5">
            <button
              type="button"
              className="w-full h-[42px] px-2 rounded-[10px] flex items-center gap-3 text-[13.5px] font-normal text-[#475467] hover:bg-white/80 hover:text-[#142033] transition-colors"
            >
              <span className="w-[28px] h-[28px] rounded-[8px] flex items-center justify-center shrink-0 text-[#2447D8]">
                <Sparkles className="w-4 h-4" />
              </span>
              {!collapsed && <span className="truncate">دستیار الیت</span>}
            </button>
            <button
              type="button"
              className="w-full h-[42px] px-2 rounded-[10px] flex items-center gap-3 text-[13.5px] font-normal text-[#475467] hover:bg-white/80 hover:text-[#142033] transition-colors"
            >
              <span className="w-[28px] h-[28px] rounded-[8px] flex items-center justify-center shrink-0 text-[#667085]">
                <LayoutGrid className="w-4 h-4" />
              </span>
              {!collapsed && <span className="truncate">داشبورد</span>}
            </button>
          </div>
        </div>

        <div>
          {!collapsed && (
            <p className="px-2 mb-1.5 text-[12px] font-medium text-[#8C95A6]">موجودیت‌ها</p>
          )}
          <div className="space-y-0.5">
            {ENTITY_ITEMS.map((item) => {
              const Icon = item.icon;
              const isActive =
                (item.id === 'people' && activeKind === 'person') ||
                (item.id === 'companies' && activeKind === 'company');
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => item.kind && onSelectEntity(item.kind)}
                  title={collapsed ? item.label : undefined}
                  className={`w-full h-[42px] px-2 rounded-[10px] flex items-center gap-3 text-[13.5px] transition-colors ${
                    isActive
                      ? 'bg-[#E9EEFF] text-[#2447D8] font-semibold'
                      : 'text-[#475467] font-normal hover:bg-white/80 hover:text-[#142033]'
                  }`}
                >
                  <span
                    className={`w-[28px] h-[28px] rounded-[8px] ${item.color} text-white flex items-center justify-center shrink-0`}
                  >
                    <Icon className="w-4 h-4" />
                  </span>
                  {!collapsed && <span className="truncate">{item.label}</span>}
                </button>
              );
            })}
          </div>
        </div>
      </nav>

      {/* Settings footer */}
      <div className="p-3 border-t border-[#E5E7EB]">
        <button
          type="button"
          className="w-full h-[38px] px-2 rounded-[10px] flex items-center gap-2.5 text-[12px] font-normal text-[#667085] hover:bg-white hover:text-[#142033] transition-colors"
        >
          <Settings className="w-4 h-4 shrink-0" />
          {!collapsed && <span>تنظیمات</span>}
        </button>
      </div>
    </aside>
  );
}
