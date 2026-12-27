import { useState, useEffect, useRef } from 'react';
import {
  X,
  Check,
  Calendar,
  Upload,
  Bold,
  Italic,
  Strikethrough,
  Link2,
  List,
  ListOrdered,
  Quote,
  Code,
  Heading1,
  Heading2,
} from 'lucide-react';
import type {
  ActivityItem,
  CustomerRecord,
  Deal,
  TicketItem,
} from '../../types/crm';
import { OWNERS, PIPELINE_STAGES, SMS_TEMPLATES } from '../../data/mockCustomers';
import { makeSmsActivity } from '../../utils/sms';
import { toPersianDigits } from '../../utils/format';

export type ModalType = 'note' | 'task' | 'sms' | 'deal' | 'ticket' | 'editCustomer' | null;

interface CreationModalsProps {
  activeModal: ModalType;
  prefillText?: string;
  customer: CustomerRecord;
  onClose: () => void;
  onCreateNote: (activity: ActivityItem) => void;
  onCreateTask: (activity: ActivityItem) => void;
  onSendSms: (activity: ActivityItem) => void;
  onCreateDeal: (deal: Deal) => void;
  onCreateTicket: (ticket: TicketItem) => void;
  onSaveCustomerEdits: (updates: Record<string, string>, owner: string) => void;
}

const TICKET_CATEGORIES = [
  'بدون دسته‌بندی',
  'موارد مشتریان',
  'گزارش و بررسی باگ توسط کارشناس',
  'ارتباط سامانه پیامکی',
  'نصب و راه‌اندازی کلود',
  'نصب و راه‌اندازی لوکال',
  'درخواست API',
  'تغییر سناریو',
  'رجیستر داخلی سیسکو / سافت‌فون',
];

const TICKET_QUEUES = ['بدون صف', 'نرم‌افزار', 'فنی و زیرساخت', 'پشتیبانی کلود'];
const SMS_PROVIDERS = ['مدیانا (خط خدماتی)', 'کاوه‌نگار', 'خط اختصاصی تلینا'];
const SALES_PIPELINES = ['مشتریان ابری', 'مشتریان لوکال', 'تمدید و ارتقا'];

function nowPersianTime(): string {
  const now = new Date();
  return toPersianDigits(
    `${now.getHours().toString().padStart(2, '0')}:${now.getMinutes().toString().padStart(2, '0')}`
  );
}

/* Shared Elit Modal Backdrop & Frame (matches exact 640px/768px Elit dialog look) */
function ModalShell({
  title,
  subtitle,
  maxWidth = 'max-w-[640px]',
  onClose,
  children,
}: {
  title: string;
  subtitle?: string;
  maxWidth?: string;
  onClose: () => void;
  children: React.ReactNode;
}) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#142033]/35 backdrop-blur-[1px]"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        className={`w-full ${maxWidth} max-h-[90vh] overflow-y-auto bg-white rounded-[16px] shadow-[0_20px_50px_rgba(20,32,51,0.18)] border border-[#E5E7EB] p-6`}
      >
        <div className="flex items-start justify-between gap-4 mb-5">
          <div>
            <h2 className="text-[16px] font-semibold text-[#142033]">{title}</h2>
            {subtitle && <p className="text-[12px] text-[#667085] mt-1">{subtitle}</p>}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="بستن"
            className="w-8 h-8 rounded-[8px] text-[#667085] hover:text-[#142033] hover:bg-[#F4F5FA] flex items-center justify-center transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}

const inputCls =
  'w-full h-[40px] px-3 text-[13px] rounded-[10px] bg-[#FBFBFE] border border-[#E5E7EB] text-[#142033] placeholder:text-[#98A2B3] focus:bg-white focus:border-[#2447D8] focus:outline-none transition-colors';
const labelCls = 'block text-[12px] font-medium text-[#142033] mb-1.5';

export function CreationModals({
  activeModal,
  prefillText,
  customer,
  onClose,
  onCreateNote,
  onCreateTask,
  onSendSms,
  onCreateDeal,
  onCreateTicket,
  onSaveCustomerEdits,
}: CreationModalsProps) {
  if (!activeModal) return null;

  if (activeModal === 'note') {
    return (
      <NoteModal
        initialText={prefillText}
        onClose={onClose}
        onSubmit={(text) => {
          onCreateNote({
            id: `note-${Date.now()}`,
            type: 'note',
            dateGroup: 'امروز · ۳۰ آذر ۱۴۰۵',
            time: nowPersianTime(),
            title: 'یادداشت ثبت شد',
            body: text,
            actor: 'علی شیخ‌زاده',
          });
          onClose();
        }}
      />
    );
  }

  if (activeModal === 'task') {
    return (
      <TaskModal
        customerName={customer.name}
        initialTitle={prefillText}
        onClose={onClose}
        onSubmit={({ title, due, assignee, meetingType }) => {
          onCreateTask({
            id: `task-${Date.now()}`,
            type: 'task',
            dateGroup: 'امروز · ۳۰ آذر ۱۴۰۵',
            time: nowPersianTime(),
            title,
            body: meetingType ? `نوع قرار: ${meetingType}` : undefined,
            actor: assignee,
            taskStatusId: 'pending',
            statusLabel: 'در انتظار بررسی',
            statusTone: 'neutral',
            taskDue: due,
            taskPriority: 'medium',
            relatedBadge: customer.name,
          });
          onClose();
        }}
      />
    );
  }

  if (activeModal === 'sms') {
    return (
      <SmsModal
        phone={customer.phone}
        initialText={prefillText}
        onClose={onClose}
        onSubmit={({ phone, body, provider }) => {
          onSendSms(makeSmsActivity({
            id: `sms-${Date.now()}`,
            dateGroup: 'امروز · ۳۰ آذر ۱۴۰۵',
            time: nowPersianTime(),
            phoneNumber: phone,
            body,
            actor: 'علی شیخ‌زاده',
            smsProvider: provider,
            smsStatus: 'delivered',
          }));
          onClose();
        }}
      />
    );
  }

  if (activeModal === 'deal') {
    return (
      <DealModal
        customer={customer}
        onClose={onClose}
        onSubmit={(deal) => {
          onCreateDeal(deal);
          onClose();
        }}
      />
    );
  }

  if (activeModal === 'ticket') {
    return (
      <TicketModal
        customerName={customer.name}
        onClose={onClose}
        onSubmit={(ticket) => {
          onCreateTicket(ticket);
          onClose();
        }}
      />
    );
  }

  if (activeModal === 'editCustomer') {
    return (
      <EditCustomerModal
        customer={customer}
        onClose={onClose}
        onSubmit={(updates, owner) => {
          onSaveCustomerEdits(updates, owner);
          onClose();
        }}
      />
    );
  }

  return null;
}

/* 1. ایجاد یادداشت (Exact Elit Markdown Note Modal) */
function NoteModal({
  initialText = '',
  onClose,
  onSubmit,
}: {
  initialText?: string;
  onClose: () => void;
  onSubmit: (text: string) => void;
}) {
  const [content, setContent] = useState(initialText);
  const taRef = useRef<HTMLTextAreaElement>(null);

  const insertMarkdown = (prefix: string, suffix = '') => {
    const el = taRef.current;
    if (!el) return;
    const start = el.selectionStart;
    const end = el.selectionEnd;
    const selected = content.slice(start, end) || 'متن';
    const next = content.slice(0, start) + prefix + selected + suffix + content.slice(end);
    setContent(next);
    setTimeout(() => el.focus(), 20);
  };

  const tools = [
    { icon: Heading1, label: 'عنوان ۱', action: () => insertMarkdown('# ') },
    { icon: Heading2, label: 'عنوان ۲', action: () => insertMarkdown('## ') },
    { icon: Bold, label: 'ضخیم', action: () => insertMarkdown('**', '**') },
    { icon: Italic, label: 'کج', action: () => insertMarkdown('*', '*') },
    { icon: Strikethrough, label: 'خط‌خورده', action: () => insertMarkdown('~~', '~~') },
    { icon: Link2, label: 'لینک', action: () => insertMarkdown('[', '](https://)') },
    { icon: List, label: 'فهرست', action: () => insertMarkdown('- ') },
    { icon: ListOrdered, label: 'فهرست شماره‌دار', action: () => insertMarkdown('1. ') },
    { icon: Quote, label: 'نقل‌قول', action: () => insertMarkdown('> ') },
    { icon: Code, label: 'کد', action: () => insertMarkdown('`', '`') },
  ];

  return (
    <ModalShell title="ایجاد یادداشت" subtitle="متن یادداشت را بنویسید" onClose={onClose}>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          if (content.trim()) onSubmit(content.trim());
        }}
        className="space-y-4"
      >
        <div>
          <label className={labelCls}>
            متن یادداشت (Markdown) <span className="text-[#E11D48]">*</span>
          </label>
          <div className="rounded-[10px] border border-[#E5E7EB] overflow-hidden focus-within:border-[#2447D8] transition-colors">
            <div className="flex flex-wrap items-center gap-0.5 px-2.5 py-1.5 bg-[#F8F9FC] border-b border-[#E5E7EB]">
              {tools.map((t) => {
                const Icon = t.icon;
                return (
                  <button
                    key={t.label}
                    type="button"
                    title={t.label}
                    onClick={t.action}
                    className="w-7 h-7 rounded-[6px] text-[#475467] hover:bg-white hover:text-[#142033] flex items-center justify-center transition-colors"
                  >
                    <Icon className="w-3.5 h-3.5" />
                  </button>
                );
              })}
            </div>
            <textarea
              ref={taRef}
              rows={7}
              autoFocus
              value={content}
              onChange={(e) => setContent(e.target.value)}
              placeholder="یادداشت خود را بنویسید…"
              className="w-full p-3.5 text-[13px] bg-white focus:outline-none resize-y leading-relaxed"
            />
          </div>
          <p className="text-[11px] text-[#8C95A6] mt-1.5">
            برای عنوان از # و برای فهرست از - استفاده کنید.
          </p>
        </div>

        <div className="flex items-center justify-between pt-2">
          <button
            type="submit"
            disabled={!content.trim()}
            className="h-[40px] px-5 rounded-[10px] bg-[#2447D8] hover:bg-[#1C39B5] disabled:bg-[#D5D9E5] text-white text-[13px] font-medium inline-flex items-center gap-1.5 transition-colors"
          >
            <Check className="w-4 h-4" />
            <span>ذخیره یادداشت</span>
          </button>
          <button
            type="button"
            onClick={onClose}
            className="h-[40px] px-4 rounded-[10px] bg-[#F4F5FA] hover:bg-[#EAEDF5] text-[#475467] text-[13px] font-medium transition-colors"
          >
            انصراف
          </button>
        </div>
      </form>
    </ModalShell>
  );
}

/* 2. ایجاد کار (Exact Elit Task Modal) */
function TaskModal({
  customerName,
  initialTitle = '',
  onClose,
  onSubmit,
}: {
  customerName: string;
  initialTitle?: string;
  onClose: () => void;
  onSubmit: (data: { title: string; due: string; assignee: string; meetingType: string }) => void;
}) {
  const [title, setTitle] = useState(initialTitle);
  const [due, setDue] = useState('۳۰ آذر ۱۴۰۵، ۱۵:۳۰');
  const [assignee, setAssignee] = useState('علی شیخ‌زاده');
  const [meetingType, setMeetingType] = useState('');

  return (
    <ModalShell
      title="ایجاد کار"
      subtitle="عنوان و جزئیات پیگیری را مشخص کنید"
      onClose={onClose}
    >
      <form
        onSubmit={(e) => {
          e.preventDefault();
          if (title.trim()) onSubmit({ title: title.trim(), due, assignee, meetingType });
        }}
        className="space-y-4"
      >
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className={labelCls}>
              یادداشت <span className="text-[#E11D48]">*</span>
            </label>
            <input
              type="text"
              autoFocus
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="مقدار را وارد کنید"
              className={inputCls}
            />
            <p className="text-[11px] text-[#8C95A6] mt-1">عنوان کار یا پیگیری</p>
          </div>

          <div>
            <label className={labelCls}>تاریخ سررسید</label>
            <div className="relative">
              <input
                type="text"
                value={due}
                onChange={(e) => setDue(e.target.value)}
                className={`${inputCls} pe-9 tabular-nums`}
              />
              <Calendar className="w-4 h-4 text-[#8C95A6] absolute end-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            </div>
            <div className="flex items-center gap-3 mt-1.5 text-[11.5px] font-medium text-[#2447D8]">
              <button
                type="button"
                onClick={() => setDue('۱ دی ۱۴۰۵، ۱۰:۰۰ (فردا)')}
                className="hover:underline"
              >
                فردا
              </button>
              <button
                type="button"
                onClick={() => setDue('۷ دی ۱۴۰۵، ۱۰:۰۰ (هفته بعد)')}
                className="hover:underline"
              >
                هفته بعد
              </button>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className={labelCls}>ارجاع به</label>
            <select
              value={assignee}
              onChange={(e) => setAssignee(e.target.value)}
              className={inputCls}
            >
              {OWNERS.map((o) => (
                <option key={o} value={o}>
                  {o}
                </option>
              ))}
            </select>
            <p className="text-[11px] text-[#8C95A6] mt-1">
              عضوی که پیگیری این رکورد به او ارجاع داده شده است.
            </p>
          </div>

          <div>
            <label className={labelCls}>نوع قرار</label>
            <select
              value={meetingType}
              onChange={(e) => setMeetingType(e.target.value)}
              className={inputCls}
            >
              <option value="">گزینه را انتخاب کنید</option>
              <option value="تلفنی">تلفنی</option>
              <option value="ویدیو کنفرانس">ویدیو کنفرانس</option>
              <option value="حضوری">حضوری</option>
            </select>
          </div>
        </div>

        <div>
          <label className={labelCls}>رکوردهای مرتبط (اختیاری)</label>
          <div className="h-[40px] px-3 rounded-[10px] bg-[#F8F9FC] border border-[#E5E7EB] flex items-center text-[13px] text-[#142033]">
            {customerName}
          </div>
        </div>

        <div className="flex items-center justify-between pt-2">
          <button
            type="submit"
            disabled={!title.trim()}
            className="h-[40px] px-5 rounded-[10px] bg-[#2447D8] hover:bg-[#1C39B5] disabled:bg-[#D5D9E5] text-white text-[13px] font-medium inline-flex items-center gap-1.5 transition-colors"
          >
            <Check className="w-4 h-4" />
            <span>ذخیره کار</span>
          </button>
          <button
            type="button"
            onClick={onClose}
            className="h-[40px] px-4 rounded-[10px] bg-[#F4F5FA] hover:bg-[#EAEDF5] text-[#475467] text-[13px] font-medium transition-colors"
          >
            انصراف
          </button>
        </div>
      </form>
    </ModalShell>
  );
}

/* 3. ارسال پیام به مشتری (Exact Elit SMS Modal) */
function SmsModal({
  phone,
  initialText = '',
  onClose,
  onSubmit,
}: {
  phone: string;
  initialText?: string;
  onClose: () => void;
  onSubmit: (data: { phone: string; body: string; provider: string }) => void;
}) {
  const [templateId, setTemplateId] = useState('custom');
  const [provider, setProvider] = useState(SMS_PROVIDERS[0]);
  const [recipient, setRecipient] = useState(phone);
  const [body, setBody] = useState(initialText);

  const handleTemplateChange = (val: string) => {
    setTemplateId(val);
    const tpl = SMS_TEMPLATES.find((t) => t.id === val);
    if (tpl) setBody(tpl.text);
  };

  return (
    <ModalShell
      title="ارسال پیام به مشتری"
      subtitle="ارائه‌دهنده و شماره گیرنده را انتخاب کنید و متن پیام را بنویسید."
      onClose={onClose}
    >
      <form
        onSubmit={(e) => {
          e.preventDefault();
          if (body.trim()) onSubmit({ phone: recipient, body: body.trim(), provider });
        }}
        className="space-y-4"
      >
        <div>
          <label className={labelCls}>نام قالب</label>
          <select
            value={templateId}
            onChange={(e) => handleTemplateChange(e.target.value)}
            className={inputCls}
          >
            <option value="custom">نوشتن پیام</option>
            {SMS_TEMPLATES.map((t) => (
              <option key={t.id} value={t.id}>
                {t.label}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className={labelCls}>ارائه‌دهنده پیام</label>
          <select
            value={provider}
            onChange={(e) => setProvider(e.target.value)}
            className={inputCls}
          >
            {SMS_PROVIDERS.map((p) => (
              <option key={p} value={p}>
                {p}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className={labelCls}>شماره گیرنده</label>
          <input
            type="tel"
            dir="ltr"
            value={recipient}
            onChange={(e) => setRecipient(e.target.value)}
            className={`${inputCls} text-end tabular-nums`}
          />
        </div>

        <div>
          <label className={labelCls}>متن پیام</label>
          <textarea
            rows={4}
            autoFocus
            value={body}
            onChange={(e) => setBody(e.target.value)}
            placeholder="متن پیامک را بنویسید…"
            className="w-full p-3 text-[13px] rounded-[10px] bg-[#FBFBFE] border border-[#E5E7EB] focus:bg-white focus:border-[#2447D8] focus:outline-none resize-y leading-relaxed"
          />
        </div>

        <div className="flex items-center justify-between pt-2">
          <button
            type="submit"
            disabled={!body.trim()}
            className="h-[40px] px-5 rounded-[10px] bg-[#2447D8] hover:bg-[#1C39B5] disabled:bg-[#D5D9E5] text-white text-[13px] font-medium transition-colors"
          >
            ارسال پیام
          </button>
          <button
            type="button"
            onClick={onClose}
            className="h-[40px] px-4 rounded-[10px] bg-[#F4F5FA] hover:bg-[#EAEDF5] text-[#475467] text-[13px] font-medium transition-colors"
          >
            انصراف
          </button>
        </div>
      </form>
    </ModalShell>
  );
}

/* 4. ایجاد فرصت فروش (Exact Elit Opportunity Modal) */
function DealModal({
  customer,
  onClose,
  onSubmit,
}: {
  customer: CustomerRecord;
  onClose: () => void;
  onSubmit: (deal: Deal) => void;
}) {
  const [title, setTitle] = useState('');
  const [amount, setAmount] = useState('55000000');
  const [pipeline, setPipeline] = useState(SALES_PIPELINES[0]);
  const [owner, setOwner] = useState(customer.owner);
  const [stageId, setStageId] = useState(PIPELINE_STAGES[0].id);

  return (
    <ModalShell title="ایجاد فرصت فروش" subtitle={customer.name} onClose={onClose}>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          const finalTitle = title.trim() || `فرصت فروش ${customer.name} (${pipeline})`;
          onSubmit({
            id: `deal-${Date.now()}`,
            title: finalTitle,
            amount: Math.max(0, Number(amount.replace(/[^\d]/g, '')) || 0),
            stageId,
            status: 'open',
            owner,
            expectedClose: '۲۰ دی ۱۴۰۵',
            updatedAt: 'هم‌اکنون',
            productTag: pipeline,
          });
        }}
        className="space-y-5"
      >
        {/* مخاطب و شرکت */}
        <div className="space-y-3 pt-1 border-t border-[#F0F1F5]">
          <p className="text-[12px] font-semibold text-[#142033]">مخاطب و شرکت</p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className={labelCls}>
                مخاطب <span className="text-[#E11D48]">*</span>
              </label>
              <div className="h-[40px] px-3 rounded-[10px] bg-[#F8F9FC] border border-[#E5E7EB] flex items-center text-[13px] text-[#142033]">
                {customer.name}
              </div>
            </div>
            <div>
              <label className={labelCls}>شرکت</label>
              <div className="h-[40px] px-3 rounded-[10px] bg-[#F8F9FC] border border-[#E5E7EB] flex items-center text-[13px] text-[#667085]">
                {customer.companyName ?? 'انتخاب شرکت'}
              </div>
            </div>
          </div>
        </div>

        {/* اطلاعات فروش */}
        <div className="space-y-3 pt-3 border-t border-[#F0F1F5]">
          <p className="text-[12px] font-semibold text-[#142033]">اطلاعات فروش</p>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className={labelCls}>عنوان فرصت</label>
              <input
                type="text"
                autoFocus
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="مثلاً: اشتراک سالانه ابری…"
                className={inputCls}
              />
            </div>
            <div>
              <label className={labelCls}>ارزش تخمینی (تومان)</label>
              <input
                type="text"
                dir="ltr"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                className={`${inputCls} text-end tabular-nums`}
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className={labelCls}>ارجاع به</label>
              <select
                value={owner}
                onChange={(e) => setOwner(e.target.value)}
                className={inputCls}
              >
                {OWNERS.map((o) => (
                  <option key={o} value={o}>
                    {o}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className={labelCls}>مسیر فروش</label>
              <select
                value={pipeline}
                onChange={(e) => setPipeline(e.target.value)}
                className={inputCls}
              >
                {SALES_PIPELINES.map((p) => (
                  <option key={p} value={p}>
                    {p}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className={labelCls}>مرحله فرصت</label>
            <select
              value={stageId}
              onChange={(e) => setStageId(e.target.value)}
              className={inputCls}
            >
              {PIPELINE_STAGES.map((st) => (
                <option key={st.id} value={st.id}>
                  {st.label} ({toPersianDigits(st.probability)}٪)
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="flex items-center justify-between pt-2">
          <button
            type="submit"
            className="h-[40px] px-5 rounded-[10px] bg-[#2447D8] hover:bg-[#1C39B5] text-white text-[13px] font-medium transition-colors"
          >
            ایجاد فرصت فروش
          </button>
          <button
            type="button"
            onClick={onClose}
            className="h-[40px] px-4 rounded-[10px] bg-[#F4F5FA] hover:bg-[#EAEDF5] text-[#475467] text-[13px] font-medium transition-colors"
          >
            انصراف
          </button>
        </div>
      </form>
    </ModalShell>
  );
}

/* 5. ایجاد تیکت (Exact Elit Ticket Modal — 768px) */
function TicketModal({
  customerName,
  onClose,
  onSubmit,
}: {
  customerName: string;
  onClose: () => void;
  onSubmit: (ticket: TicketItem) => void;
}) {
  const [kind, setKind] = useState<'external' | 'internal'>('external');
  const [subject, setSubject] = useState('');
  const [category, setCategory] = useState(TICKET_CATEGORIES[0]);
  const [queue, setQueue] = useState(TICKET_QUEUES[0]);

  return (
    <ModalShell title="ایجاد تیکت" maxWidth="max-w-[768px]" onClose={onClose}>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          if (!subject.trim()) return;
          onSubmit({
            id: `tkt-${Date.now()}`,
            code: `T-${Math.floor(4830 + Math.random() * 60)}`,
            subject: subject.trim(),
            status: 'open',
            priority: 'high',
            updatedAt: 'هم‌اکنون',
            slaRemaining: '۴ ساعت تا SLA',
          });
        }}
        className="space-y-4"
      >
        {/* External / Internal Segment */}
        <div className="inline-flex p-1 rounded-[10px] bg-[#F4F5FA]">
          <button
            type="button"
            onClick={() => setKind('external')}
            className={`px-3.5 py-1.5 rounded-[8px] text-[12px] font-medium transition-colors ${
              kind === 'external'
                ? 'bg-[#2447D8] text-white'
                : 'text-[#475467] hover:text-[#142033]'
            }`}
          >
            تیکت بیرونی
          </button>
          <button
            type="button"
            onClick={() => setKind('internal')}
            className={`px-3.5 py-1.5 rounded-[8px] text-[12px] font-medium transition-colors ${
              kind === 'internal'
                ? 'bg-[#2447D8] text-white'
                : 'text-[#475467] hover:text-[#142033]'
            }`}
          >
            درخواست داخلی
          </button>
        </div>

        <div>
          <label className={labelCls}>
            شرکت یا مخاطب <span className="text-[#E11D48]">*</span>
          </label>
          <div className="h-[40px] px-3 rounded-[10px] bg-[#F8F9FC] border border-[#E5E7EB] flex items-center text-[13px] text-[#142033]">
            {customerName}
          </div>
        </div>

        <div>
          <label className={labelCls}>موضوع</label>
          <input
            type="text"
            autoFocus
            value={subject}
            onChange={(e) => setSubject(e.target.value)}
            placeholder="خلاصه‌ای روشن از درخواست بنویسید"
            className={inputCls}
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className={labelCls}>دسته‌بندی</label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className={inputCls}
            >
              {TICKET_CATEGORIES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className={labelCls}>صف</label>
            <select value={queue} onChange={(e) => setQueue(e.target.value)} className={inputCls}>
              {TICKET_QUEUES.map((q) => (
                <option key={q} value={q}>
                  {q}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div>
          <label className={labelCls}>پیوست‌ها</label>
          <label className="h-[42px] px-3.5 rounded-[10px] bg-[#FBFBFE] border border-[#E5E7EB] hover:border-[#2447D8] flex items-center justify-between text-[12.5px] text-[#475467] cursor-pointer transition-colors">
            <input type="file" className="sr-only" />
            <span>انتخاب فایل</span>
            <Upload className="w-4 h-4 text-[#8C95A6]" />
          </label>
        </div>

        <div className="flex items-center justify-between pt-2">
          <button
            type="submit"
            disabled={!subject.trim()}
            className="h-[40px] px-5 rounded-[10px] bg-[#2447D8] hover:bg-[#1C39B5] disabled:bg-[#D5D9E5] text-white text-[13px] font-medium inline-flex items-center gap-1.5 transition-colors"
          >
            <Check className="w-4 h-4" />
            <span>ثبت تیکت</span>
          </button>
          <button
            type="button"
            onClick={onClose}
            className="h-[40px] px-4 rounded-[10px] bg-[#F4F5FA] hover:bg-[#EAEDF5] text-[#475467] text-[13px] font-medium transition-colors"
          >
            انصراف
          </button>
        </div>
      </form>
    </ModalShell>
  );
}

/* 6. ویرایش اطلاعات مخاطب / سازمان (Authentic Elit Edit Record Modal) */
function EditCustomerModal({
  customer,
  onClose,
  onSubmit,
}: {
  customer: CustomerRecord;
  onClose: () => void;
  onSubmit: (updates: Record<string, string>, owner: string) => void;
}) {
  const [owner, setOwner] = useState(customer.owner);
  const [values, setValues] = useState<Record<string, string>>(() => {
    const map: Record<string, string> = {};
    for (const f of customer.fields) {
      map[f.key] = f.value;
    }
    return map;
  });

  const editableFields = customer.fields.filter((f) => !f.isLinkToRecordId);

  return (
    <ModalShell
      title={customer.kind === 'person' ? 'ویرایش اطلاعات مخاطب' : 'ویرایش اطلاعات سازمان'}
      subtitle={`تغییرات روی پرونده «${customer.name}» در تاریخچه سیستمی ثبت می‌شود`}
      onClose={onClose}
    >
      <form
        onSubmit={(e) => {
          e.preventDefault();
          onSubmit(values, owner);
        }}
        className="space-y-4"
      >
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {editableFields.map((field) => (
            <div key={field.key}>
              <label className={labelCls}>{field.label}</label>
              <input
                type={field.isPhone ? 'tel' : 'text'}
                dir={field.isPhone ? 'ltr' : undefined}
                value={values[field.key] ?? ''}
                onChange={(e) => setValues((p) => ({ ...p, [field.key]: e.target.value }))}
                className={`${inputCls} ${field.isPhone ? 'text-end tabular-nums' : ''}`}
              />
            </div>
          ))}

          <div>
            <label className={labelCls}>مسئول پرونده</label>
            <select
              value={owner}
              onChange={(e) => setOwner(e.target.value)}
              className={inputCls}
            >
              {OWNERS.map((o) => (
                <option key={o} value={o}>
                  {o}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="flex items-center justify-between pt-2">
          <button
            type="submit"
            className="h-[40px] px-5 rounded-[10px] bg-[#2447D8] hover:bg-[#1C39B5] text-white text-[13px] font-medium inline-flex items-center gap-1.5 transition-colors"
          >
            <Check className="w-4 h-4" />
            <span>ذخیره تغییرات</span>
          </button>
          <button
            type="button"
            onClick={onClose}
            className="h-[40px] px-4 rounded-[10px] bg-[#F4F5FA] hover:bg-[#EAEDF5] text-[#475467] text-[13px] font-medium transition-colors"
          >
            انصراف
          </button>
        </div>
      </form>
    </ModalShell>
  );
}
