import { useState } from 'react';
import {
  Pencil,
  Check,
  X,
  Plus,
  ArrowUpLeft,
  ArrowLeft,
  ChevronDown,
  ChevronUp,
} from 'lucide-react';
import type { CustomerRecord } from '../../types/crm';
import type { WorkspaceTab } from '../CustomerHeader/CustomerHeader';
import { OWNERS, PIPELINE_STAGES, TASK_STATUSES } from '../../data/mockCustomers';
import { formatRial, formatToman, getInitials, toPersianDigits } from '../../utils/format';

interface ProfileSidebarProps {
  customer: CustomerRecord;
  onUpdateField: (key: string, value: string) => void;
  onChangeOwner: (owner: string) => void;
  onAddTag: (tag: string) => void;
  onRemoveTag: (tag: string) => void;
  onSwitchCustomer: (id: string) => void;
  onNavigateTab: (tab: WorkspaceTab) => void;
  onFocusTasks: () => void;
  onOpenEditModal: () => void;
  onShowToast: (msg: string) => void;
}

export function ProfileSidebar({
  customer,
  onUpdateField,
  onChangeOwner,
  onAddTag,
  onRemoveTag,
  onSwitchCustomer,
  onNavigateTab,
  onFocusTasks,
  onOpenEditModal,
  onShowToast,
}: ProfileSidebarProps) {
  const [editingKey, setEditingKey] = useState<string | null>(null);
  const [draftVal, setDraftVal] = useState('');
  const [addingTag, setAddingTag] = useState(false);
  const [newTag, setNewTag] = useState('');
  const [metaOpen, setMetaOpen] = useState(false);

  const openDeals = customer.deals.filter((d) => d.status === 'open');
  const openDealsValue = openDeals.reduce((sum, d) => sum + d.amount, 0);
  const topDeal = openDeals[0];
  const topDealStage = topDeal
    ? PIPELINE_STAGES.find((s) => s.id === topDeal.stageId) ?? PIPELINE_STAGES[0]
    : null;

  const paidRevenueRial = customer.invoices
    .filter((i) => i.status === 'paid')
    .reduce((sum, i) => sum + i.amount, 0);
  const openTicketsCount = customer.tickets.filter((t) => t.status !== 'resolved').length;
  const closedTaskStatusIds = new Set(TASK_STATUSES.filter((s) => s.isClosed).map((s) => s.id));
  const openTasksCount = customer.activities.filter(
    (a) => a.type === 'task' && (!a.taskStatusId || !closedTaskStatusIds.has(a.taskStatusId))
  ).length;

  const commitEdit = () => {
    if (editingKey && draftVal.trim()) {
      onUpdateField(editingKey, draftVal.trim());
    }
    setEditingKey(null);
  };

  const handleTagSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = newTag.trim();
    if (cleaned && !customer.tags.includes(cleaned)) {
      onAddTag(cleaned);
    }
    setNewTag('');
    setAddingTag(false);
  };

  return (
    <aside
      aria-label="جزئیات پرونده"
      className="w-full lg:w-[340px] xl:w-[364px] shrink-0 bg-[#FAFBFD] border-t lg:border-t-0 lg:border-s border-[#E5E5E5] divide-y divide-[#ECEEF4]"
    >
      {/* 1. Summary Metrics */}
      <div className="p-6 grid grid-cols-2 gap-x-5 gap-y-5">
        <button
          type="button"
          onClick={() => onNavigateTab('deals')}
          className="text-start group"
        >
          <span className="text-[13px] text-[#6E7480] block mb-1">فرصت‌های باز</span>
          <span className="text-[15.5px] font-bold text-[#142033] group-hover:text-[#2447D8] transition-colors tabular-nums">
            {openDealsValue > 0 ? formatToman(openDealsValue, true) : '—'}
          </span>
        </button>

        <button
          type="button"
          onClick={() => onNavigateTab('invoices')}
          className="text-start group"
        >
          <span className="text-[13px] text-[#6E7480] block mb-1">مجموع خرید</span>
          <span className="text-[15.5px] font-bold text-[#142033] group-hover:text-[#2447D8] transition-colors tabular-nums">
            {paidRevenueRial > 0 ? formatRial(paidRevenueRial, true) : '۰ ریال'}
          </span>
        </button>

        <button
          type="button"
          onClick={() => onNavigateTab('tickets')}
          className="text-start group"
        >
          <span className="text-[13px] text-[#6E7480] block mb-1">تیکت‌های باز</span>
          <span
            className={`text-[15.5px] font-bold tabular-nums transition-colors ${
              openTicketsCount > 0
                ? 'text-rose-700 group-hover:underline'
                : 'text-[#142033] group-hover:text-[#2447D8]'
            }`}
          >
            {openTicketsCount > 0 ? `${toPersianDigits(openTicketsCount)} تیکت` : '۰ تیکت'}
          </span>
        </button>

        {/* Clicking Open Tasks switches to Overview AND activates 'task' filter! */}
        <button
          type="button"
          onClick={onFocusTasks}
          className="text-start group"
        >
          <span className="text-[13px] text-[#6E7480] block mb-1">کارهای باز</span>
          <span className="text-[15.5px] font-bold text-[#142033] group-hover:text-[#2447D8] transition-colors tabular-nums">
            {openTasksCount > 0 ? `${toPersianDigits(openTasksCount)} مورد` : '۰ مورد'}
          </span>
        </button>
      </div>

      {/* 2. Active Deal Glance */}
      <div className="p-6 space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="text-[13.5px] font-semibold text-[#6E7480]">فرصت فروش فعال</h3>
          <button
            type="button"
            onClick={() => onNavigateTab('deals')}
            className="text-[13px] font-medium text-[#2447D8] hover:underline inline-flex items-center gap-1"
          >
            <span>{openDeals.length > 0 ? 'مسیر فروش' : 'ایجاد'}</span>
            <ArrowLeft className="w-3.5 h-3.5" />
          </button>
        </div>

        {topDeal && topDealStage ? (
          <button
            type="button"
            onClick={() => onNavigateTab('deals')}
            className="w-full text-start space-y-2.5 group"
          >
            <p className="text-[14.5px] font-semibold text-[#142033] group-hover:text-[#2447D8] transition-colors leading-snug">
              {topDeal.title}
            </p>
            <div className="flex items-center justify-between text-[13px] text-[#6E7480] tabular-nums">
              <span>{topDealStage.shortLabel}</span>
              <span className="font-semibold text-[#2447D8]">
                {toPersianDigits(topDealStage.probability)}٪
              </span>
            </div>
            <div className="h-2 rounded-full bg-[#E8ECF4] overflow-hidden">
              <div
                className="h-full rounded-full bg-[#2447D8] transition-all duration-300"
                style={{ width: `${topDealStage.probability}%` }}
              />
            </div>
            {openDeals.length > 1 && (
              <p className="text-[12.5px] text-[#6E7480] tabular-nums">
                + {toPersianDigits(openDeals.length - 1)} فرصت باز دیگر
              </p>
            )}
          </button>
        ) : (
          <p className="text-[13.5px] text-[#6E7480]">فرصت فروشی ثبت نشده است.</p>
        )}
      </div>

      {/* 3. Editable Properties with Explicit Edit Trigger */}
      <div className="p-6 space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-[13.5px] font-semibold text-[#6E7480]">
            {customer.kind === 'person' ? 'مشخصات مخاطب' : 'مشخصات سازمان'}
          </h3>
          <button
            type="button"
            onClick={onOpenEditModal}
            className="text-[12.5px] font-medium text-[#2447D8] hover:underline inline-flex items-center gap-1"
          >
            <Pencil className="w-3.5 h-3.5" />
            <span>ویرایش</span>
          </button>
        </div>

        <dl className="space-y-3 text-[14px]">
          <div className="flex items-center justify-between gap-2">
            <dt className="text-[#6E7480] shrink-0">مسئول پرونده</dt>
            <dd>
              <select
                aria-label="مسئول پرونده"
                value={customer.owner}
                onChange={(e) => onChangeOwner(e.target.value)}
                className="bg-transparent font-medium text-[#142033] hover:text-[#2447D8] text-end focus:outline-none cursor-pointer"
              >
                {OWNERS.map((o) => (
                  <option key={o} value={o}>
                    {o}
                  </option>
                ))}
              </select>
            </dd>
          </div>

          {customer.fields.map((field) => {
            const isEditing = editingKey === field.key;
            return (
              <div key={field.key} className="flex items-center justify-between gap-3 group">
                <dt className="text-[#6E7480] shrink-0">{field.label}</dt>
                <dd className="text-[#142033] font-medium text-end min-w-0">
                  {isEditing ? (
                    <div className="flex items-center gap-1.5">
                      <input
                        type="text"
                        value={draftVal}
                        onChange={(e) => setDraftVal(e.target.value)}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter') commitEdit();
                          if (e.key === 'Escape') setEditingKey(null);
                        }}
                        autoFocus
                        className="w-36 px-2 py-1 text-[13.5px] rounded-[7px] border border-[#2447D8] bg-white focus:outline-none"
                      />
                      <button
                        type="button"
                        onClick={commitEdit}
                        className="text-[#2447D8]"
                        aria-label="ذخیره"
                      >
                        <Check className="w-4 h-4" />
                      </button>
                    </div>
                  ) : field.isLinkToRecordId ? (
                    <button
                      type="button"
                      onClick={() => onSwitchCustomer(field.isLinkToRecordId!)}
                      className="inline-flex items-center gap-1 text-[#2447D8] hover:underline truncate"
                    >
                      <span className="truncate">{field.value}</span>
                      <ArrowUpLeft className="w-3.5 h-3.5 shrink-0" />
                    </button>
                  ) : (
                    <button
                      type="button"
                      disabled={!field.editable}
                      onClick={() => {
                        if (!field.editable) return;
                        setEditingKey(field.key);
                        setDraftVal(field.value);
                      }}
                      className={`inline-flex items-center gap-1.5 truncate ${
                        field.editable ? 'hover:text-[#2447D8] transition-colors' : 'cursor-default'
                      }`}
                    >
                      <span className="truncate tabular-nums" dir={field.isPhone ? 'ltr' : undefined}>
                        {field.value}
                      </span>
                      {field.editable && (
                        <Pencil className="w-3.5 h-3.5 text-[#98A2B3] opacity-40 group-hover:opacity-100 transition-opacity shrink-0" />
                      )}
                    </button>
                  )}
                </dd>
              </div>
            );
          })}
        </dl>

        {/* Tags */}
        <div className="pt-2 flex flex-wrap items-center gap-2">
          {customer.tags.map((tag) => (
            <span
              key={tag}
              className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-white border border-[#E5E5E5] text-[12px] text-[#4B5563]"
            >
              <span>{tag}</span>
              <button
                type="button"
                onClick={() => onRemoveTag(tag)}
                aria-label={`حذف ${tag}`}
                className="text-[#98A2B3] hover:text-rose-600"
              >
                <X className="w-3 h-3" />
              </button>
            </span>
          ))}

          {addingTag ? (
            <form onSubmit={handleTagSubmit} className="inline-flex items-center gap-1">
              <input
                type="text"
                value={newTag}
                onChange={(e) => setNewTag(e.target.value)}
                placeholder="برچسب…"
                autoFocus
                onBlur={() => !newTag.trim() && setAddingTag(false)}
                className="w-24 px-2 py-1 text-[12px] rounded-full border border-[#2447D8] bg-white focus:outline-none"
              />
            </form>
          ) : (
            <button
              type="button"
              onClick={() => setAddingTag(true)}
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[12px] text-[#6E7480] hover:text-[#2447D8] hover:bg-white transition-colors"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>برچسب</span>
            </button>
          )}
        </div>
      </div>

      {/* 4. Linked Contacts (Company View) */}
      {customer.kind === 'company' && customer.linkedContacts && (
        <div className="p-6 space-y-3">
          <h3 className="text-[13.5px] font-semibold text-[#6E7480]">
            مخاطبان سازمان ({toPersianDigits(customer.linkedContacts.length)})
          </h3>
          <ul className="space-y-2">
            {customer.linkedContacts.map((c) => (
              <li key={c.id}>
                <button
                  type="button"
                  onClick={() =>
                    c.recordId
                      ? onSwitchCustomer(c.recordId)
                      : onShowToast(`پرونده ${c.name} در نسخه کامل باز می‌شود`)
                  }
                  className="w-full text-start py-2 px-2.5 -mx-2.5 rounded-[9px] hover:bg-white transition-colors flex items-center gap-3"
                >
                  <span className="w-8 h-8 rounded-[8px] bg-[#F0F3FF] text-[#2447D8] text-[12px] font-bold flex items-center justify-center shrink-0">
                    {getInitials(c.name)}
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="text-[14px] font-medium text-[#142033] truncate">{c.name}</p>
                    <p className="text-[12.5px] text-[#6E7480] truncate">{c.role}</p>
                  </div>
                  <ArrowUpLeft className="w-4 h-4 text-[#98A2B3]" />
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* 5. Collapsible System Info */}
      <div className="p-6">
        <button
          type="button"
          onClick={() => setMetaOpen((v) => !v)}
          className="w-full flex items-center justify-between text-[13px] text-[#6E7480] hover:text-[#142033]"
        >
          <span>اطلاعات سیستمی</span>
          {metaOpen ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
        </button>
        {metaOpen && (
          <dl className="mt-3 space-y-2 text-[13px]">
            <div className="flex justify-between">
              <dt className="text-[#6E7480]">تاریخ ایجاد</dt>
              <dd className="text-[#142033]">{customer.createdAt}</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-[#6E7480]">ایجادکننده</dt>
              <dd className="text-[#142033]">{customer.createdBy}</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-[#6E7480]">آخرین تعامل</dt>
              <dd className="text-[#142033]">{customer.lastInteraction}</dd>
            </div>
          </dl>
        )}
      </div>
    </aside>
  );
}
