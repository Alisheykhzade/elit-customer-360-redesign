import { useState, useRef, useEffect } from 'react';
import {
  Pencil,
  Check,
  X,
  Plus,
  ArrowUpLeft,
  ChevronDown,
  ChevronUp,
  PanelLeftClose,
  PanelLeftOpen,
  Mail,
  Phone,
  MessageSquareMore,
  MessageSquareShare,
  PhoneIncoming,
  PhoneOutgoing,
  Briefcase,
  Layers,
  Compass,
  MapPin,
  Users,
  Tag,
  Copy,
  UserCheck,
  User,
  SlidersHorizontal,
} from 'lucide-react';
import { latestContact } from '../../utils/customerOverview';
import type { ActivityItem, CustomerRecord } from '../../types/crm';
import { OWNERS } from '../../data/mockCustomers';
import { getInitials, toPersianDigits } from '../../utils/format';
import type { WorkspaceShortcutsProps } from './WorkspaceShortcuts';
import { ContactActions, type ContactActionsProps } from './ContactActions';

interface ProfileSidebarProps {
  contact: ContactActionsProps;
  shortcuts: WorkspaceShortcutsProps;
  customer: CustomerRecord;
  onUpdateField: (key: string, value: string) => void;
  onChangeOwner: (owner: string) => void;
  onAddTag: (tag: string) => void;
  onRemoveTag: (tag: string) => void;
  onSwitchCustomer: (id: string) => void;
  onOpenEditModal: () => void;
  onShowToast: (msg: string) => void;
}

/* Identity fields already shown in CustomerHeader or Contact Channels */
const HEADER_IDENTITY_KEYS = new Set([
  'fullName',
  'companyName',
  'phone',
  'company',
  'status',
  'role',
]);

function getFieldIcon(key: string) {
  switch (key) {
    case 'edition':
      return Layers;
    case 'source':
      return Compass;
    case 'city':
      return MapPin;
    case 'industry':
      return Briefcase;
    case 'size':
      return Users;
    default:
      return Briefcase;
  }
}

function getLastContact(activities: ActivityItem[]) {
  const item = latestContact(activities);
  if (!item) return null;
  if (item.type === 'sms') {
    const received = item.smsStatus === 'received';
    return {
      item,
      Icon: received ? MessageSquareMore : MessageSquareShare,
      label: received ? 'پیامک دریافتی' : 'پیامک ارسالی',
    };
  }
  const incoming = item.callDirection === 'inbound';
  return {
    item,
    Icon: incoming ? PhoneIncoming : PhoneOutgoing,
    label: incoming ? 'تماس ورودی' : 'تماس خروجی',
  };
}

function formatDisplayPhone(phone: string) {
  const clean = phone
    .replace(/[۰-۹]/g, (digit) => String('۰۱۲۳۴۵۶۷۸۹'.indexOf(digit)))
    .replace(/[\s()-]/g, '');
  const display = toPersianDigits(
    /^09\d{9}$/.test(clean) ? clean.replace(/^(\d{4})(\d{3})(\d{4})$/, '$1 $2 $3') : phone
  );
  return { clean, display };
}

const TAG_DOT_COLORS = ['bg-[#2447D8]', 'bg-emerald-500', 'bg-amber-500', 'bg-purple-500'];

export function ProfileSidebar({
  customer,
  contact,
  shortcuts,
  onUpdateField,
  onChangeOwner,
  onAddTag,
  onRemoveTag,
  onSwitchCustomer,
  onOpenEditModal,
  onShowToast,
}: ProfileSidebarProps) {
  const [collapsed, setCollapsed] = useState(false);
  const [customizingDock, setCustomizingDock] = useState(false);
  const [editingKey, setEditingKey] = useState<string | null>(null);
  const [draftVal, setDraftVal] = useState('');
  const [addingTag, setAddingTag] = useState(false);
  const [newTag, setNewTag] = useState('');
  const [metaOpen, setMetaOpen] = useState(false);
  const [ownerOpen, setOwnerOpen] = useState(false);
  const [copiedKey, setCopiedKey] = useState<'phone' | 'email' | null>(null);
  const ownerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleOutside(e: MouseEvent) {
      if (ownerRef.current && !ownerRef.current.contains(e.target as Node)) {
        setOwnerOpen(false);
      }
    }
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, []);

  const detailFields = customer.fields.filter((f) => !HEADER_IDENTITY_KEYS.has(f.key));
  const lastContact = getLastContact(customer.activities);
  const { clean: rawPhone, display: displayPhone } = formatDisplayPhone(customer.phone);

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

  const handleCopy = (kind: 'phone' | 'email', text: string, label: string) => {
    navigator.clipboard?.writeText(text).catch(() => {});
    setCopiedKey(kind);
    onShowToast(`${label} کپی شد`);
    setTimeout(() => setCopiedKey(null), 1600);
  };

  return (
    <>
      {/* Sleek 50px Collapsed Mini-Rail */}
      {collapsed && (
        <aside
          aria-label="پنل جمع‌شده مشخصات"
          className="hidden lg:flex w-[52px] shrink-0 bg-[#FAFBFD] border-s border-[#E5E5E5] flex-col items-center py-4 gap-3"
        >
          <button
            type="button"
            onClick={() => setCollapsed(false)}
            title="باز کردن پنل مشخصات"
            aria-label="باز کردن پنل مشخصات"
            className="w-8 h-8 rounded-[8px] text-[#6E7480] hover:text-[#2447D8] hover:bg-white border border-transparent hover:border-[#E5E5E5] flex items-center justify-center transition-colors"
          >
            <PanelLeftOpen className="w-4 h-4" />
          </button>

          <ContactActions key={customer.id} {...contact} compact />

          <div className="w-6 h-px bg-[#ECEEF4]" />

          <button
            type="button"
            onClick={() => setCollapsed(false)}
            title={`مسئول پرونده: ${customer.owner}`}
            className="w-8 h-8 rounded-full bg-[#F0F3FF] text-[#2447D8] text-[11px] font-semibold flex items-center justify-center border border-[#D5DFFF]"
          >
            {getInitials(customer.owner)}
          </button>

          {customer.email && (
            <button
              type="button"
              onClick={() => handleCopy('email', customer.email!, `ایمیل ${customer.email}`)}
              title={`کپی ایمیل: ${customer.email}`}
              className="w-8 h-8 rounded-[8px] text-[#6E7480] hover:text-[#2447D8] hover:bg-white flex items-center justify-center transition-colors"
            >
              <Mail className="w-4 h-4" />
            </button>
          )}

          <button
            type="button"
            onClick={() => setCollapsed(false)}
            title={`${toPersianDigits(customer.tags.length)} برچسب`}
            className="w-8 h-8 rounded-[8px] text-[#6E7480] hover:text-[#2447D8] hover:bg-white flex items-center justify-center transition-colors"
          >
            <Tag className="w-4 h-4" />
          </button>
        </aside>
      )}

      {/* =====================================================================
       * FROM-SCRATCH REDESIGNED SIDEBAR:
       * 1. Header Bar
       * 2. Symmetrical 4-Icon Action Dock (Call / SMS / Conference / + Create)
       * 3. Unified Contact Channels (Phone + Email + Last Touchpoint)
       * 4. Unified Record Properties (Owner inline + Fields + Tags)
       * 5. Linked Contacts (Company) & Collapsible System Metadata
       * ===================================================================== */}
      <aside
        aria-label="مشخصات پرونده"
        className={`${collapsed ? 'lg:hidden' : ''} w-full lg:w-[306px] xl:w-[320px] shrink-0 bg-[#FAFBFD] border-t lg:border-t-0 lg:border-s border-[#E5E5E5] flex flex-col divide-y divide-[#ECEEF4]`}
      >
        {/* 1. Minimal Inspector Header */}
        <div className="px-5 py-3.5 flex items-center justify-between gap-2">
          <h2 className="text-[12.5px] font-semibold text-[#6E7480]">
            {customer.kind === 'person' ? 'پرونده مخاطب' : 'پرونده سازمان'}
          </h2>

          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={() => setCustomizingDock((v) => !v)}
              title="سفارشی‌سازی دکمه‌های سریع"
              aria-label="سفارشی‌سازی دکمه‌های سریع"
              aria-pressed={customizingDock}
              className={`hidden lg:flex w-7 h-7 rounded-[7px] items-center justify-center transition-colors ${
                customizingDock
                  ? 'bg-[#F0F3FF] text-elit-primary'
                  : 'text-[#6E7480] hover:text-elit-primary hover:bg-white'
              }`}
            >
              <SlidersHorizontal className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={onOpenEditModal}
              title="ویرایش همه مشخصات"
              className="h-7 px-2 rounded-[7px] text-[12px] font-medium text-[#6E7480] hover:text-[#2447D8] hover:bg-white inline-flex items-center gap-1 transition-colors"
            >
              <Pencil className="w-3.5 h-3.5" />
              <span>ویرایش</span>
            </button>
            <button
              type="button"
              onClick={() => setCollapsed(true)}
              title="جمع کردن پنل کنار"
              aria-label="جمع کردن پنل کنار"
              className="hidden lg:flex w-7 h-7 rounded-[7px] text-[#6E7480] hover:text-[#142033] hover:bg-white items-center justify-center transition-colors"
            >
              <PanelLeftClose className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* 2. Direct Visible Action Dock (Desktop) */}
        <div className="hidden lg:block px-4 py-4">
          <ContactActions
            key={customer.id}
            {...contact}
            customizing={customizingDock}
            onToggleCustomize={setCustomizingDock}
            quickCreate={{
              pinned: shortcuts.items,
              onCreate: shortcuts.onCreate,
              onTogglePin: shortcuts.onTogglePin,
              onEditLayout: shortcuts.onEditLayout,
            }}
          />
        </div>

        {/* 3. Unified Contact Channels (Mobile + Email + Last Touchpoint together!) */}
        <div className="px-5 py-4 space-y-2">
          <h3 className="text-[11.5px] font-semibold text-[#6E7480]">راه‌های ارتباطی</h3>

          <div className="space-y-1">
            {/* Phone Channel */}
            <div className="flex items-center justify-between gap-2 py-1 group">
              <span className="inline-flex items-center gap-2 text-[12.5px] text-[#6E7480] shrink-0">
                <Phone className="size-3.5 text-[#98A2B3]" />
                <span>موبایل</span>
              </span>
              <div className="flex items-center gap-1 min-w-0">
                <bdi
                  dir="ltr"
                  className="select-text text-[13.5px] font-semibold text-elit-ink tabular-nums [word-spacing:1.5px]"
                >
                  {displayPhone}
                </bdi>
                <button
                  type="button"
                  onClick={() => handleCopy('phone', rawPhone, `شماره ${displayPhone}`)}
                  aria-label="کپی شماره"
                  title="کپی شماره"
                  className="grid size-6 place-items-center rounded-md text-[#98A2B3] hover:bg-white hover:text-elit-primary transition-colors"
                >
                  {copiedKey === 'phone' ? (
                    <Check className="size-3.5 text-emerald-600" />
                  ) : (
                    <Copy className="size-3.5" />
                  )}
                </button>
              </div>
            </div>

            {/* Email Channel */}
            {customer.email && (
              <div className="flex items-center justify-between gap-2 py-1 group">
                <span className="inline-flex items-center gap-2 text-[12.5px] text-[#6E7480] shrink-0">
                  <Mail className="size-3.5 text-[#98A2B3]" />
                  <span>ایمیل</span>
                </span>
                <div className="flex items-center gap-1 min-w-0">
                  <span
                    dir="ltr"
                    className="select-text truncate text-[12.5px] font-medium text-elit-ink"
                  >
                    {customer.email}
                  </span>
                  <button
                    type="button"
                    onClick={() => handleCopy('email', customer.email!, `ایمیل ${customer.email}`)}
                    aria-label="کپی ایمیل"
                    title="کپی ایمیل"
                    className="grid size-6 shrink-0 place-items-center rounded-md text-[#98A2B3] hover:bg-white hover:text-elit-primary transition-colors"
                  >
                    {copiedKey === 'email' ? (
                      <Check className="size-3.5 text-emerald-600" />
                    ) : (
                      <Copy className="size-3.5" />
                    )}
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Quiet Last Contact Footnote */}
          {lastContact && (
            <div
              aria-live="polite"
              className="mt-1.5 flex items-center gap-1.5 rounded-[8px] bg-white/80 border border-[#ECEEF4] px-2.5 py-1.5 text-[11.5px] text-[#6E7480]"
            >
              <lastContact.Icon
                aria-hidden="true"
                className={`size-3.5 shrink-0 ${
                  lastContact.item.type === 'sms' ? 'text-elit-primary' : 'text-emerald-600'
                }`}
              />
              <span className="truncate tabular-nums">
                آخرین: <strong className="font-medium text-elit-ink">{lastContact.label}</strong>
                <span className="mx-1 text-[#CBD5E1]">·</span>
                {lastContact.item.dateGroup.replace(/^(امروز .*) [۰-۹]{4}$/, '$1')}،{' '}
                <bdi dir="ltr">{lastContact.item.time}</bdi>
              </span>
            </div>
          )}
        </div>

        {/* 4. Unified Record Properties (Owner inline + Attributes + Tags) */}
        <div className="px-5 py-4 space-y-2.5">
          <h3 className="text-[11.5px] font-semibold text-[#6E7480]">مشخصات</h3>

          <div className="space-y-1">
            {/* Owner Inline Property Row (No separate floating card!) */}
            <div className="flex items-center justify-between gap-2 py-1" ref={ownerRef}>
              <span className="inline-flex items-center gap-2 text-[12.5px] text-[#6E7480] shrink-0">
                <User className="size-3.5 text-[#98A2B3]" />
                <span>مسئول</span>
              </span>

              <div className="relative min-w-0">
                <button
                  type="button"
                  onClick={() => setOwnerOpen((v) => !v)}
                  aria-expanded={ownerOpen}
                  className="inline-flex items-center gap-1.5 rounded-[7px] px-2 py-1 text-[13px] font-medium text-elit-ink hover:bg-white hover:text-elit-primary transition-colors max-w-full"
                >
                  <span className="size-5 rounded-full bg-[#EEF2FF] text-elit-primary text-[9.5px] font-semibold inline-flex items-center justify-center shrink-0">
                    {getInitials(customer.owner)}
                  </span>
                  <span className="truncate">{customer.owner}</span>
                  <ChevronDown
                    className={`size-3 text-[#98A2B3] shrink-0 transition-transform ${
                      ownerOpen ? 'rotate-180 text-elit-primary' : ''
                    }`}
                  />
                </button>

                {ownerOpen && (
                  <div className="absolute end-0 top-full mt-1 w-48 bg-white border border-[#E5E5E5] rounded-[10px] shadow-[0_10px_28px_rgba(20,32,51,0.10)] p-1 z-30">
                    {OWNERS.map((o) => {
                      const selected = o === customer.owner;
                      return (
                        <button
                          key={o}
                          type="button"
                          onClick={() => {
                            onChangeOwner(o);
                            setOwnerOpen(false);
                          }}
                          className={`w-full px-2.5 py-1.5 rounded-[7px] text-[12.5px] flex items-center justify-between gap-2 transition-colors ${
                            selected
                              ? 'bg-[#F0F3FF] text-[#2447D8] font-medium'
                              : 'text-[#142033] hover:bg-[#F5F6F9]'
                          }`}
                        >
                          <span className="flex items-center gap-2 truncate">
                            <span className="size-5 rounded-full bg-[#F5F6F9] text-[#4B5563] text-[9.5px] font-semibold flex items-center justify-center shrink-0">
                              {getInitials(o)}
                            </span>
                            <span className="truncate">{o}</span>
                          </span>
                          {selected && <UserCheck className="size-3.5 shrink-0" />}
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>

            {/* Hover-Editable Record Attributes */}
            {detailFields.map((field) => {
              const isEditing = editingKey === field.key;
              const FieldIcon = getFieldIcon(field.key);
              return (
                <div key={field.key} className="flex items-center justify-between gap-3 py-1">
                  <span className="inline-flex items-center gap-2 text-[12.5px] text-[#6E7480] shrink-0">
                    <FieldIcon className="w-3.5 h-3.5 text-[#98A2B3]" />
                    <span>{field.label}</span>
                  </span>

                  <div className="min-w-0 text-end">
                    {isEditing ? (
                      <div className="flex items-center gap-1">
                        <input
                          type="text"
                          value={draftVal}
                          onChange={(e) => setDraftVal(e.target.value)}
                          onKeyDown={(e) => {
                            if (e.key === 'Enter') commitEdit();
                            if (e.key === 'Escape') setEditingKey(null);
                          }}
                          autoFocus
                          className="w-36 px-2 py-1 text-[12.5px] rounded-[6px] border border-[#2447D8] bg-white focus:outline-none"
                        />
                        <button
                          type="button"
                          onClick={commitEdit}
                          className="text-[#2447D8]"
                          aria-label="ذخیره"
                        >
                          <Check className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    ) : (
                      <button
                        type="button"
                        disabled={!field.editable}
                        onClick={() => {
                          if (!field.editable) return;
                          setEditingKey(field.key);
                          setDraftVal(field.value);
                        }}
                        title={field.editable ? 'برای ویرایش کلیک کنید' : undefined}
                        className={`px-2 py-1 rounded-[6px] text-[13px] font-medium text-[#142033] text-end leading-5 transition-colors ${
                          field.editable
                            ? 'hover:bg-white hover:text-[#2447D8] cursor-text'
                            : 'cursor-default'
                        }`}
                      >
                        <span className="tabular-nums">{field.value}</span>
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>

          {/* Minimal Color-Dot Tags */}
          <div className="pt-2 flex flex-wrap items-center gap-1.5">
            {customer.tags.map((tag, idx) => (
              <span
                key={tag}
                className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-[7px] bg-white border border-[#E5E5E5] text-[12px] text-[#344054]"
              >
                <span
                  className={`w-1.5 h-1.5 rounded-full shrink-0 ${
                    TAG_DOT_COLORS[idx % TAG_DOT_COLORS.length]
                  }`}
                />
                <span>{tag}</span>
                <button
                  type="button"
                  onClick={() => onRemoveTag(tag)}
                  aria-label={`حذف ${tag}`}
                  className="text-[#98A2B3] hover:text-rose-600 transition-colors"
                >
                  <X className="w-3 h-3" />
                </button>
              </span>
            ))}

            {addingTag ? (
              <form onSubmit={handleTagSubmit} className="inline-flex items-center">
                <input
                  type="text"
                  value={newTag}
                  onChange={(e) => setNewTag(e.target.value)}
                  placeholder="برچسب…"
                  autoFocus
                  onBlur={() => !newTag.trim() && setAddingTag(false)}
                  className="w-24 px-2 py-1 text-[12px] rounded-[7px] border border-[#2447D8] bg-white focus:outline-none"
                />
              </form>
            ) : (
              <button
                type="button"
                onClick={() => setAddingTag(true)}
                className="inline-flex items-center gap-1 px-2 py-1 rounded-[7px] text-[12px] text-[#6E7480] hover:text-[#2447D8] hover:bg-white transition-colors"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>برچسب</span>
              </button>
            )}
          </div>
        </div>

        {/* 5. Linked Contacts (Company View only) */}
        {customer.kind === 'company' && customer.linkedContacts && (
          <div className="px-5 py-4 space-y-2.5">
            <h3 className="text-[11.5px] font-semibold text-[#6E7480]">
              مخاطبان سازمان ({toPersianDigits(customer.linkedContacts.length)})
            </h3>
            <ul className="space-y-1">
              {customer.linkedContacts.map((c) => (
                <li key={c.id}>
                  <button
                    type="button"
                    onClick={() =>
                      c.recordId
                        ? onSwitchCustomer(c.recordId)
                        : onShowToast(`پرونده ${c.name} در نسخه کامل باز می‌شود`)
                    }
                    className="w-full text-start py-1.5 px-2 -mx-2 rounded-[8px] hover:bg-white transition-colors flex items-center gap-2.5"
                  >
                    <span className="w-7 h-7 rounded-[7px] bg-[#F0F3FF] text-[#2447D8] text-[11px] font-bold flex items-center justify-center shrink-0">
                      {getInitials(c.name)}
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="text-[13px] font-medium text-[#142033] truncate">{c.name}</p>
                      <p className="text-[11.5px] text-[#6E7480] truncate">{c.role}</p>
                    </div>
                    <ArrowUpLeft className="w-3.5 h-3.5 text-[#98A2B3]" />
                  </button>
                </li>
              ))}
            </ul>
          </div>
        )}

        {/* 6. Collapsible System Metadata */}
        <div className="px-5 py-4">
          <button
            type="button"
            onClick={() => setMetaOpen((v) => !v)}
            className="w-full flex items-center justify-between text-[12px] text-[#6E7480] hover:text-[#142033]"
          >
            <span>اطلاعات سیستمی</span>
            {metaOpen ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
          </button>
          {metaOpen && (
            <dl className="mt-3 space-y-2 text-[12px]">
              <div className="flex justify-between">
                <dt className="text-[#6E7480]">تاریخ ایجاد</dt>
                <dd className="text-[#142033] tabular-nums">{customer.createdAt}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-[#6E7480]">ایجادکننده</dt>
                <dd className="text-[#142033]">{customer.createdBy}</dd>
              </div>
            </dl>
          )}
        </div>
      </aside>
    </>
  );
}
