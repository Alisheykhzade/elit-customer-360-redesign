import { useState } from 'react';
import {
  Plus,
  Upload,
  FileText,
  Image as ImageIcon,
  CheckCircle2,
  RotateCcw,
  Eye,
  Download,
  Trash2,
  X,
  FileCheck2,
} from 'lucide-react';
import type { AttachmentItem, InvoiceItem, TicketItem } from '../../types/crm';
import { ElitBadge, ElitButton, ElitCard } from '../ui/ElitPrimitives';
import { formatRial, toPersianDigits } from '../../utils/format';

/* 1. Invoices Tab — Amounts in Rials + Status Lifecycle Actions */
export function InvoicesTab({
  invoices,
  onOpenCreateInvoice,
  onChangeInvoiceStatus,
}: {
  invoices: InvoiceItem[];
  onOpenCreateInvoice: () => void;
  onChangeInvoiceStatus: (invoiceId: string, status: InvoiceItem['status']) => void;
}) {
  return (
    <section className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-[17px] font-semibold text-[#142033]">فاکتورها و وضعیت مالی</h3>
          <p className="text-[13.5px] text-[#6E7480] mt-0.5">
            {toPersianDigits(invoices.length)} فاکتور ثبت‌شده · مبالغ به ریال
          </p>
        </div>
        <ElitButton variant="primary" onClick={onOpenCreateInvoice}>
          <Plus className="w-4 h-4" />
          <span>ایجاد فاکتور</span>
        </ElitButton>
      </div>

      {invoices.length === 0 ? (
        <ElitCard className="py-12 border-dashed text-center text-[14px] text-[#6E7480]">
          فاکتوری ثبت نشده است.
        </ElitCard>
      ) : (
        <ElitCard className="overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-start border-collapse">
              <thead>
                <tr className="bg-[#F8F9FC] border-b border-[#E5E5E5] text-[13px] font-medium text-[#6E7480]">
                  <th className="py-3 px-4 text-start font-medium">شماره</th>
                  <th className="py-3 px-4 text-start font-medium">شرح فاکتور</th>
                  <th className="py-3 px-4 text-start font-medium">تاریخ</th>
                  <th className="py-3 px-4 text-start font-medium">مبلغ (ریال)</th>
                  <th className="py-3 px-4 text-start font-medium">وضعیت</th>
                  <th className="py-3 px-4 text-end font-medium">عملیات</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F0F1F5] text-[14px]">
                {invoices.map((inv) => (
                  <tr key={inv.id} className="hover:bg-[#FBFBFE] transition-colors">
                    <td className="py-3.5 px-4 text-[#6E7480] tabular-nums text-start whitespace-nowrap">
                      <span dir="ltr" className="inline-block">
                        {inv.code}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 font-semibold text-[#142033]">{inv.title}</td>
                    <td className="py-3.5 px-4 text-[#6E7480] tabular-nums">{inv.date}</td>
                    <td className="py-3.5 px-4 font-bold text-[#142033] tabular-nums whitespace-nowrap">
                      {formatRial(inv.amount)}
                    </td>
                    <td className="py-3.5 px-4">
                      <ElitBadge
                        tone={
                          inv.status === 'paid'
                            ? 'emerald'
                            : inv.status === 'draft'
                              ? 'neutral'
                              : 'amber'
                        }
                        dot
                      >
                        {inv.status === 'paid'
                          ? 'پرداخت‌شده'
                          : inv.status === 'draft'
                            ? 'پیش‌فاکتور'
                            : 'در انتظار پرداخت'}
                      </ElitBadge>
                    </td>
                    <td className="py-3.5 px-4 text-end">
                      <div className="inline-flex items-center gap-1.5">
                        {inv.status === 'draft' && (
                          <ElitButton
                            variant="outline"
                            size="sm"
                            onClick={() => onChangeInvoiceStatus(inv.id, 'pending')}
                          >
                            <FileCheck2 className="w-3.5 h-3.5 text-[#2447D8]" />
                            <span>تبدیل به فاکتور</span>
                          </ElitButton>
                        )}
                        {inv.status !== 'paid' ? (
                          <ElitButton
                            variant="soft"
                            size="sm"
                            onClick={() => onChangeInvoiceStatus(inv.id, 'paid')}
                            className="bg-emerald-50 hover:bg-emerald-100 text-emerald-800"
                          >
                            <CheckCircle2 className="w-3.5 h-3.5" />
                            <span>ثبت پرداخت</span>
                          </ElitButton>
                        ) : (
                          <ElitButton
                            variant="ghost"
                            size="sm"
                            onClick={() => onChangeInvoiceStatus(inv.id, 'pending')}
                            className="text-[#6E7480]"
                          >
                            <RotateCcw className="w-3.5 h-3.5" />
                            <span>بازگشت به معوق</span>
                          </ElitButton>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </ElitCard>
      )}
    </section>
  );
}

/* 2. Tickets Tab — Open/Close/Reopen Lifecycle Actions */
export function TicketsTab({
  tickets,
  onOpenCreateTicket,
  onChangeTicketStatus,
}: {
  tickets: TicketItem[];
  onOpenCreateTicket: () => void;
  onChangeTicketStatus: (ticketId: string, status: TicketItem['status']) => void;
}) {
  return (
    <section className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-[17px] font-semibold text-[#142033]">تیکت‌های پشتیبانی</h3>
          <p className="text-[13.5px] text-[#6E7480] mt-0.5">
            {toPersianDigits(tickets.length)} تیکت در پرونده
          </p>
        </div>
        <ElitButton variant="primary" onClick={onOpenCreateTicket}>
          <Plus className="w-4 h-4" />
          <span>تیکت جدید</span>
        </ElitButton>
      </div>

      {tickets.length === 0 ? (
        <ElitCard className="py-12 border-dashed text-center text-[14px] text-[#6E7480]">
          تیکتی برای این مشتری ثبت نشده است.
        </ElitCard>
      ) : (
        <ElitCard className="overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-start border-collapse">
              <thead>
                <tr className="bg-[#F8F9FC] border-b border-[#E5E5E5] text-[13px] font-medium text-[#6E7480]">
                  <th className="py-3 px-4 text-start font-medium">شماره</th>
                  <th className="py-3 px-4 text-start font-medium">موضوع درخواست</th>
                  <th className="py-3 px-4 text-start font-medium">وضعیت</th>
                  <th className="py-3 px-4 text-start font-medium">مهلت پاسخ</th>
                  <th className="py-3 px-4 text-start font-medium">آخرین فعالیت</th>
                  <th className="py-3 px-4 text-end font-medium">عملیات</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F0F1F5] text-[14px]">
                {tickets.map((tkt) => (
                  <tr key={tkt.id} className="hover:bg-[#FBFBFE] transition-colors">
                    <td className="py-3.5 px-4 text-[#6E7480] tabular-nums text-start">
                      <span dir="ltr" className="inline-block">
                        {tkt.code}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 font-semibold text-[#142033]">{tkt.subject}</td>
                    <td className="py-3.5 px-4">
                      <ElitBadge tone={tkt.status === 'open' ? 'sky' : 'emerald'} dot>
                        {tkt.status === 'open' ? 'باز' : 'حل‌شده'}
                      </ElitBadge>
                    </td>
                    <td className="py-3.5 px-4 text-[13px]">
                      {tkt.status === 'open' && tkt.slaRemaining ? (
                        <span className="text-rose-700 font-medium">{tkt.slaRemaining}</span>
                      ) : (
                        <span className="text-[#6E7480]">بدون مهلت</span>
                      )}
                    </td>
                    <td className="py-3.5 px-4 text-[#6E7480] text-[13px]">{tkt.updatedAt}</td>
                    <td className="py-3.5 px-4 text-end">
                      {tkt.status === 'open' ? (
                        <ElitButton
                          variant="soft"
                          size="sm"
                          onClick={() => onChangeTicketStatus(tkt.id, 'resolved')}
                          className="bg-emerald-50 hover:bg-emerald-100 text-emerald-800"
                        >
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          <span>بستن تیکت</span>
                        </ElitButton>
                      ) : (
                        <ElitButton
                          variant="ghost"
                          size="sm"
                          onClick={() => onChangeTicketStatus(tkt.id, 'open')}
                          className="text-[#6E7480]"
                        >
                          <RotateCcw className="w-3.5 h-3.5" />
                          <span>بازگشایی</span>
                        </ElitButton>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </ElitCard>
      )}
    </section>
  );
}

/* 3. Files Tab — Preview Modal, Real Download, and Delete */
export function FilesTab({
  attachments,
  onAddAttachment,
  onDeleteAttachment,
  onShowToast,
}: {
  attachments: AttachmentItem[];
  onAddAttachment: (att: AttachmentItem) => void;
  onDeleteAttachment: (attachmentId: string) => void;
  onShowToast: (msg: string) => void;
}) {
  const [previewItem, setPreviewItem] = useState<AttachmentItem | null>(null);

  const handleFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const ext = file.name.split('.').pop()?.toLowerCase() ?? '';
    const type: AttachmentItem['type'] = ['png', 'jpg', 'jpeg', 'webp'].includes(ext)
      ? 'image'
      : ext === 'pdf'
        ? 'pdf'
        : 'doc';
    const kb = Math.max(12, Math.round(file.size / 1024));
    const objectUrl = URL.createObjectURL(file);

    onAddAttachment({
      id: `att-${Date.now()}`,
      name: file.name,
      size:
        kb >= 1024
          ? `${toPersianDigits((kb / 1024).toFixed(1))} مگابایت`
          : `${toPersianDigits(kb)} کیلوبایت`,
      type,
      uploadedAt: 'هم‌اکنون',
      uploadedBy: 'علی شیخ‌زاده',
      previewUrl: objectUrl,
    });
    e.target.value = '';
  };

  const handleDownload = (att: AttachmentItem) => {
    const a = document.createElement('a');
    if (att.previewUrl) {
      a.href = att.previewUrl;
    } else {
      const sampleText = `فایل پیوست الیت CRM\nنام فایل: ${att.name}\nحجم: ${att.size}\nآپلودکننده: ${att.uploadedBy}\nتاریخ: ${att.uploadedAt}\n${att.previewDescription ?? ''}`;
      const blob = new Blob([sampleText], { type: 'text/plain;charset=utf-8' });
      a.href = URL.createObjectURL(blob);
    }
    a.download = att.name;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    onShowToast(`دانلود «${att.name}» شروع شد`);
  };

  return (
    <section className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-[17px] font-semibold text-[#142033]">پیوست‌ها و اسناد</h3>
          <p className="text-[13.5px] text-[#6E7480] mt-0.5">
            {toPersianDigits(attachments.length)} فایل پیوست‌شده
          </p>
        </div>

        <label className="active:scale-[0.98] h-[40px] px-4 rounded-[8px] bg-[#2447D8] hover:bg-[#1D3BB5] text-white text-[13.5px] font-medium inline-flex items-center gap-2 cursor-pointer transition-colors">
          <input type="file" className="sr-only" onChange={handleFile} />
          <Upload className="w-4 h-4" />
          <span>افزودن فایل</span>
        </label>
      </div>

      {attachments.length === 0 ? (
        <ElitCard className="py-12 border-dashed text-center text-[14px] text-[#6E7480]">
          فایلی ثبت نشده است.
        </ElitCard>
      ) : (
        <ElitCard className="divide-y divide-[#F0F1F5]">
          {attachments.map((att) => (
            <div
              key={att.id}
              className="px-5 py-3.5 flex flex-wrap items-center justify-between gap-3 hover:bg-[#FBFBFE] transition-colors"
            >
              <div className="flex items-center gap-3 min-w-0 flex-1">
                <span className="w-10 h-10 rounded-[8px] bg-[#F0F3FF] text-[#2447D8] flex items-center justify-center shrink-0">
                  {att.type === 'image' ? (
                    <ImageIcon className="w-4 h-4" />
                  ) : (
                    <FileText className="w-4 h-4" />
                  )}
                </span>
                <div className="min-w-0">
                  <p className="text-[14px] font-semibold text-[#142033] truncate">{att.name}</p>
                  <p className="text-[12.5px] text-[#6E7480]">
                    {att.size} · {att.uploadedBy} · {att.uploadedAt}
                  </p>
                </div>
              </div>

              {/* Preview, Download, Delete actions */}
              <div className="flex items-center gap-1.5 shrink-0">
                <ElitButton
                  variant="outline"
                  size="sm"
                  onClick={() => setPreviewItem(att)}
                  title="پیش‌نمایش فایل"
                >
                  <Eye className="w-3.5 h-3.5 text-[#4B5563]" />
                  <span>پیش‌نمایش</span>
                </ElitButton>
                <ElitButton
                  variant="outline"
                  size="sm"
                  onClick={() => handleDownload(att)}
                  title="دانلود فایل"
                >
                  <Download className="w-3.5 h-3.5 text-[#4B5563]" />
                  <span>دانلود</span>
                </ElitButton>
                <ElitButton
                  variant="ghost"
                  size="sm"
                  onClick={() => onDeleteAttachment(att.id)}
                  aria-label={`حذف ${att.name}`}
                  title="حذف فایل"
                  className="text-[#6E7480] hover:text-rose-700 hover:bg-rose-50 px-2.5"
                >
                  <Trash2 className="w-4 h-4" />
                </ElitButton>
              </div>
            </div>
          ))}
        </ElitCard>
      )}

      {/* File Preview Modal */}
      {previewItem && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#142033]/35"
          onMouseDown={(e) => e.target === e.currentTarget && setPreviewItem(null)}
        >
          <div
            role="dialog"
            aria-modal="true"
            className="w-full max-w-[640px] bg-white rounded-[16px] border border-[#E5E5E5] shadow-xl p-6 space-y-4"
          >
            <div className="flex items-start justify-between gap-4">
              <div className="min-w-0">
                <h4 className="text-[16px] font-semibold text-[#142033] truncate">
                  {previewItem.name}
                </h4>
                <p className="text-[12.5px] text-[#6E7480] mt-0.5">
                  {previewItem.size} · آپلود توسط {previewItem.uploadedBy} در {previewItem.uploadedAt}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setPreviewItem(null)}
                aria-label="بستن"
                className="w-8 h-8 rounded-[8px] hover:bg-[#F5F6F9] text-[#6E7480] flex items-center justify-center"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="rounded-[10px] border border-[#E5E5E5] bg-[#F8F9FC] p-6 min-h-[240px] flex flex-col items-center justify-center text-center gap-3">
              {previewItem.previewUrl && previewItem.type === 'image' ? (
                <img
                  src={previewItem.previewUrl}
                  alt={previewItem.name}
                  className="max-h-[360px] rounded-[8px] object-contain"
                />
              ) : (
                <>
                  <span className="w-14 h-14 rounded-[12px] bg-[#F0F3FF] text-[#2447D8] flex items-center justify-center">
                    {previewItem.type === 'image' ? (
                      <ImageIcon className="w-7 h-7" />
                    ) : (
                      <FileText className="w-7 h-7" />
                    )}
                  </span>
                  <p className="text-[14px] font-semibold text-[#142033]">{previewItem.name}</p>
                  <p className="text-[13px] text-[#4B5563] max-w-md leading-6">
                    {previewItem.previewDescription ??
                      'پیش‌نمایش فایل آماده است. برای مشاهده نسخه کامل روی دکمه دانلود کلیک کنید.'}
                  </p>
                </>
              )}
            </div>

            <div className="flex items-center justify-between pt-1">
              <ElitButton variant="primary" onClick={() => handleDownload(previewItem)}>
                <Download className="w-4 h-4" />
                <span>دانلود فایل</span>
              </ElitButton>
              <ElitButton variant="outline" onClick={() => setPreviewItem(null)}>
                بستن
              </ElitButton>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
