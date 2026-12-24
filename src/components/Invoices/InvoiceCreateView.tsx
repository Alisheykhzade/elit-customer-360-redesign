import { useState } from 'react';
import {
  ArrowRight,
  Eye,
  Plus,
  X,
  ChevronDown,
  ChevronUp,
  Save,
} from 'lucide-react';
import type { CustomerRecord, InvoiceItem } from '../../types/crm';
import { ElitButton, ElitCard, ElitInput, ElitSelect } from '../ui/ElitPrimitives';
import { formatRial, formatShortNumber, toPersianDigits } from '../../utils/format';

interface InvoiceCreateViewProps {
  customer: CustomerRecord;
  onCancel: () => void;
  onSave: (invoice: InvoiceItem) => void;
}

interface LineRow {
  id: number;
  name: string;
  description: string;
  qty: number;
  unitPrice: number; // Rial
  discount: number;
  discountType: 'percent' | 'amount';
}

export function InvoiceCreateView({ customer, onCancel, onSave }: InvoiceCreateViewProps) {
  const [docType, setDocType] = useState<'invoice' | 'proforma'>('invoice');
  const [invoiceKind, setInvoiceKind] = useState<'regular' | 'official'>('regular');
  const [companyName, setCompanyName] = useState(customer.companyName ?? '');
  const [rows, setRows] = useState<LineRow[]>([
    {
      id: 1,
      name: '',
      description: '',
      qty: 1,
      unitPrice: 0,
      discount: 0,
      discountType: 'percent',
    },
  ]);

  const [invoiceDiscount, setInvoiceDiscount] = useState(0);
  const [invoiceDiscountType, setInvoiceDiscountType] = useState<'amount' | 'percent'>('amount');
  const [moreOpen, setMoreOpen] = useState(false);
  const [dueDate, setDueDate] = useState('۱۰ دی ۱۴۰۵');
  const [footerNote, setFooterNote] = useState('');
  const [previewOpen, setPreviewOpen] = useState(false);

  const rowTotal = (r: LineRow): number => {
    const gross = r.qty * r.unitPrice;
    const disc =
      r.discountType === 'percent'
        ? Math.round((gross * Math.min(100, Math.max(0, r.discount))) / 100)
        : Math.min(gross, Math.max(0, r.discount));
    return Math.max(0, gross - disc);
  };

  const subtotal = rows.reduce((sum, r) => sum + r.qty * r.unitPrice, 0);
  const rowDiscountsTotal = rows.reduce((sum, r) => sum + (r.qty * r.unitPrice - rowTotal(r)), 0);
  const afterRowDiscounts = Math.max(0, subtotal - rowDiscountsTotal);
  const extraDiscount =
    invoiceDiscountType === 'percent'
      ? Math.round((afterRowDiscounts * Math.min(100, Math.max(0, invoiceDiscount))) / 100)
      : Math.min(afterRowDiscounts, Math.max(0, invoiceDiscount));
  const totalDiscount = rowDiscountsTotal + extraDiscount;
  const taxableBase = Math.max(0, subtotal - totalDiscount);
  const tax = invoiceKind === 'official' ? Math.round(taxableBase * 0.1) : 0;
  const grandTotal = taxableBase + tax;

  const updateRow = (id: number, patch: Partial<LineRow>) => {
    setRows((prev) => prev.map((r) => (r.id === id ? { ...r, ...patch } : r)));
  };

  const addRow = () => {
    setRows((prev) => [
      ...prev,
      {
        id: Date.now(),
        name: '',
        description: '',
        qty: 1,
        unitPrice: 0,
        discount: 0,
        discountType: 'percent',
      },
    ]);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const title =
      rows
        .map((r) => r.name.trim())
        .filter(Boolean)
        .join('، ') ||
      (docType === 'proforma' ? 'پیش‌فاکتور فروش خدمات' : 'فاکتور فروش خدمات');

    onSave({
      id: `inv-${Date.now()}`,
      code: `INV-1405-${Math.floor(950 + Math.random() * 49)}`,
      title,
      amount: grandTotal, // Stored in Rials
      date: 'امروز · ۳۰ آذر ۱۴۰۵',
      status: docType === 'proforma' ? 'draft' : 'pending',
    });
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="flex-1 flex flex-col min-h-[calc(100vh-65px)] bg-[#FBFBFE]"
    >
      {/* Top Sub-header matching app.elit.ir/records/invoices/new */}
      <div className="px-6 lg:px-10 pt-5 pb-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onCancel}
            className="inline-flex items-center gap-1.5 text-[13px] font-medium text-[#4B5563] hover:text-[#142033] transition-colors"
          >
            <ArrowRight className="w-4 h-4" />
            <span>بازگشت</span>
          </button>
          <span className="h-4 w-px bg-[#E5E5E5]" />
          <h2 className="text-[18px] font-semibold text-[#142033]">ایجاد فاکتور فروش</h2>
        </div>

        <ElitButton variant="outline" size="sm" onClick={() => setPreviewOpen(true)}>
          <Eye className="w-4 h-4 text-[#4B5563]" />
          <span>پیش‌نمایش</span>
        </ElitButton>
      </div>

      {/* Main 2-Column Body (Exact Elit Layout: Right Main Cards + Left Invoice Summary) */}
      <div className="flex-1 px-6 lg:px-10 pb-8">
        <div className="grid grid-cols-1 xl:grid-cols-[minmax(0,1fr)_320px] gap-5 items-start">
          {/* Right: Main Form Cards */}
          <div className="space-y-5 min-w-0">
            {/* 1. اطلاعات اصلی */}
            <ElitCard className="p-5 space-y-5">
              <h3 className="text-[15px] font-semibold text-[#142033]">اطلاعات اصلی</h3>

              <div className="flex flex-wrap items-center gap-8">
                {/* نوع سند */}
                <div className="flex items-center gap-3">
                  <span className="text-[13px] text-[#6E7480]">نوع سند</span>
                  <div className="inline-flex p-1 rounded-[9px] bg-[#F5F6F9] border border-[#E5E5E5]">
                    {[
                      { id: 'invoice' as const, label: 'فاکتور' },
                      { id: 'proforma' as const, label: 'پیش‌فاکتور' },
                    ].map((opt) => (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => setDocType(opt.id)}
                        className={`px-3.5 py-1.5 rounded-[7px] text-[12.5px] font-medium transition-colors ${
                          docType === opt.id
                            ? 'bg-[#2447D8] text-white'
                            : 'text-[#4B5563] hover:text-[#142033]'
                        }`}
                      >
                        {opt.label}
                      </button>
                    ))}
                  </div>
                </div>

                {/* نوع فاکتور */}
                <div className="flex items-center gap-3">
                  <span className="text-[13px] text-[#6E7480]">نوع فاکتور</span>
                  <div className="inline-flex p-1 rounded-[9px] bg-[#F5F6F9] border border-[#E5E5E5]">
                    {[
                      { id: 'regular' as const, label: 'عادی' },
                      { id: 'official' as const, label: 'رسمی' },
                    ].map((opt) => (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => setInvoiceKind(opt.id)}
                        className={`px-3.5 py-1.5 rounded-[7px] text-[12.5px] font-medium transition-colors ${
                          invoiceKind === opt.id
                            ? 'bg-[#2447D8] text-white'
                            : 'text-[#4B5563] hover:text-[#142033]'
                        }`}
                      >
                        {opt.label}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-[12.5px] font-medium text-[#142033] mb-1.5">
                    مخاطب <span className="text-rose-600">*</span>
                  </label>
                  <div className="h-[40px] px-3 rounded-[8px] bg-[#F8F9FC] border border-[#E5E5E5] flex items-center text-[13.5px] text-[#142033]">
                    {customer.name}
                  </div>
                </div>
                <div>
                  <label className="block text-[12.5px] font-medium text-[#142033] mb-1.5">
                    شرکت
                  </label>
                  <ElitInput
                    value={companyName}
                    onChange={(e) => setCompanyName(e.target.value)}
                    placeholder="انتخاب شرکت"
                  />
                </div>
              </div>
            </ElitCard>

            {/* 2. اقلام فاکتور (Exact 6 columns matching Elit: محصول/شرح، توضیحات، تعداد، قیمت واحد، تخفیف، جمع ردیف) */}
            <ElitCard className="p-5 space-y-4">
              <h3 className="text-[15px] font-semibold text-[#142033]">اقلام فاکتور</h3>

              <div className="overflow-x-auto">
                <table className="w-full min-w-[780px] border-collapse">
                  <thead>
                    <tr className="bg-[#F5F6F9] text-[12.5px] font-medium text-[#4B5563] rounded-[8px]">
                      <th className="py-2.5 px-3 text-start rounded-s-[8px] w-[24%]">محصول / شرح</th>
                      <th className="py-2.5 px-3 text-start w-[22%]">توضیحات</th>
                      <th className="py-2.5 px-2 text-center w-[9%]">تعداد</th>
                      <th className="py-2.5 px-2 text-center w-[16%]">قیمت واحد (ریال)</th>
                      <th className="py-2.5 px-2 text-center w-[15%]">تخفیف</th>
                      <th className="py-2.5 px-3 text-end rounded-e-[8px] w-[14%]">جمع ردیف</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#F0F1F5]">
                    {rows.map((row, idx) => (
                      <tr key={row.id}>
                        <td className="py-3 pe-2">
                          <ElitInput
                            value={row.name}
                            onChange={(e) => updateRow(row.id, { name: e.target.value })}
                            placeholder={`نام کالا یا خدمت ردیف ${toPersianDigits(idx + 1)}`}
                          />
                        </td>
                        <td className="py-3 px-1.5">
                          <ElitInput
                            value={row.description}
                            onChange={(e) => updateRow(row.id, { description: e.target.value })}
                            placeholder="توضیحات قلم"
                          />
                        </td>
                        <td className="py-3 px-1.5">
                          <ElitInput
                            type="number"
                            min={1}
                            value={row.qty}
                            onChange={(e) =>
                              updateRow(row.id, { qty: Math.max(1, Number(e.target.value) || 1) })
                            }
                            className="text-center tabular-nums px-2"
                          />
                        </td>
                        <td className="py-3 px-1.5">
                          <ElitInput
                            type="number"
                            min={0}
                            step={1_000_000}
                            dir="ltr"
                            value={row.unitPrice}
                            onChange={(e) =>
                              updateRow(row.id, {
                                unitPrice: Math.max(0, Number(e.target.value) || 0),
                              })
                            }
                            className="text-end tabular-nums"
                          />
                        </td>
                        <td className="py-3 px-1.5">
                          <div className="flex items-center gap-1">
                            <ElitInput
                              type="number"
                              min={0}
                              value={row.discount}
                              onChange={(e) =>
                                updateRow(row.id, {
                                  discount: Math.max(0, Number(e.target.value) || 0),
                                })
                              }
                              className="w-16 text-center tabular-nums px-1.5"
                            />
                            <ElitSelect
                              value={row.discountType}
                              onChange={(e) =>
                                updateRow(row.id, {
                                  discountType: e.target.value as 'percent' | 'amount',
                                })
                              }
                              className="w-16 px-1.5 text-[12px]"
                            >
                              <option value="percent">٪</option>
                              <option value="amount">ریال</option>
                            </ElitSelect>
                          </div>
                        </td>
                        <td className="py-3 ps-2">
                          <div className="flex items-center justify-end gap-2">
                            <span className="text-[13px] font-semibold text-[#142033] tabular-nums whitespace-nowrap">
                              {formatRial(rowTotal(row))}
                            </span>
                            <button
                              type="button"
                              disabled={rows.length === 1}
                              onClick={() => setRows((p) => p.filter((r) => r.id !== row.id))}
                              aria-label="حذف سطر"
                              className="w-7 h-7 rounded-[6px] text-[#6E7480] hover:text-rose-600 hover:bg-rose-50 disabled:opacity-30 flex items-center justify-center shrink-0"
                            >
                              <X className="w-4 h-4" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <button
                type="button"
                onClick={addRow}
                className="inline-flex items-center gap-1.5 text-[13px] font-medium text-[#2447D8] hover:underline"
              >
                <Plus className="w-4 h-4" />
                <span>افزودن سطر</span>
              </button>
            </ElitCard>

            {/* 3. گزینه‌های بیشتر (Exact Elit collapsible section) */}
            <ElitCard className="p-5">
              <button
                type="button"
                onClick={() => setMoreOpen((v) => !v)}
                className="w-full flex items-center justify-between text-[14.5px] font-semibold text-[#142033]"
              >
                <span>گزینه‌های بیشتر</span>
                {moreOpen ? (
                  <ChevronUp className="w-4 h-4 text-[#6E7480]" />
                ) : (
                  <ChevronDown className="w-4 h-4 text-[#6E7480]" />
                )}
              </button>

              {moreOpen && (
                <div className="mt-4 pt-4 border-t border-[#F0F1F5] grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-[12.5px] font-medium text-[#142033] mb-1.5">
                      تاریخ سررسید پرداخت
                    </label>
                    <ElitInput value={dueDate} onChange={(e) => setDueDate(e.target.value)} />
                  </div>
                  <div>
                    <label className="block text-[12.5px] font-medium text-[#142033] mb-1.5">
                      توضیحات تکمیلی پایین فاکتور
                    </label>
                    <ElitInput
                      value={footerNote}
                      onChange={(e) => setFooterNote(e.target.value)}
                      placeholder="شرایط پرداخت یا شماره شبا…"
                    />
                  </div>
                </div>
              )}
            </ElitCard>
          </div>

          {/* Left: Sticky خلاصه فاکتور (Exact Elit Sidebar Summary in Rials) */}
          <div className="space-y-3 xl:sticky xl:top-[84px]">
            <ElitCard className="p-5 space-y-4">
              <div>
                <h3 className="text-[16px] font-semibold text-[#142033]">خلاصه فاکتور</h3>
                <p className="text-[12px] text-[#6E7480] mt-0.5">مبالغ به ریال</p>
              </div>

              <div>
                <label className="block text-[12.5px] font-medium text-[#142033] mb-1.5">
                  تخفیف فاکتور
                </label>
                <div className="flex items-center gap-2">
                  <ElitInput
                    type="number"
                    min={0}
                    dir="ltr"
                    value={invoiceDiscount}
                    onChange={(e) => setInvoiceDiscount(Math.max(0, Number(e.target.value) || 0))}
                    className="flex-1 text-end tabular-nums"
                  />
                  <ElitSelect
                    value={invoiceDiscountType}
                    onChange={(e) =>
                      setInvoiceDiscountType(e.target.value as 'amount' | 'percent')
                    }
                    className="w-28 shrink-0"
                  >
                    <option value="amount">مبلغ</option>
                    <option value="percent">درصد</option>
                  </ElitSelect>
                </div>
                <p className="text-[11.5px] text-[#6E7480] mt-1.5">
                  مالیات پس از تخفیف کل فاکتور محاسبه می‌شود.
                </p>
              </div>

              <dl className="space-y-2.5 pt-2 border-t border-[#F0F1F5] text-[13.5px]">
                <div className="flex items-center justify-between">
                  <dt className="text-[#6E7480]">جمع جزء</dt>
                  <dd className="font-medium text-[#142033] tabular-nums">
                    {formatRial(subtotal)}
                  </dd>
                </div>
                <div className="flex items-center justify-between">
                  <dt className="text-[#6E7480]">جمع تخفیف</dt>
                  <dd className="font-medium text-[#142033] tabular-nums">
                    {formatRial(totalDiscount)}
                  </dd>
                </div>
                <div className="flex items-center justify-between">
                  <dt className="text-[#6E7480]">جمع مالیات ۱۰٪</dt>
                  <dd className="font-medium text-[#142033] tabular-nums">{formatRial(tax)}</dd>
                </div>
              </dl>

              <div className="p-3.5 rounded-[10px] bg-[#F5F6F9] flex items-center justify-between">
                <span className="text-[14px] font-semibold text-[#142033]">مبلغ کل</span>
                <span className="text-[16px] font-bold text-[#2447D8] tabular-nums">
                  {formatRial(grandTotal)}
                </span>
              </div>
            </ElitCard>

            <p className="text-[12px] text-[#6E7480] text-center">
              شماره یکتا هنگام ذخیره تعیین می‌شود.
            </p>
          </div>
        </div>
      </div>

      {/* Exact Elit Sticky Bottom Action Bar */}
      <div className="sticky bottom-0 z-20 bg-white border-t border-[#E5E5E5] px-6 lg:px-10 py-3.5 flex items-center justify-between">
        <ElitButton type="submit" variant="primary">
          <Save className="w-4 h-4" />
          <span>ذخیره فاکتور</span>
        </ElitButton>
        <ElitButton type="button" variant="ghost" onClick={onCancel}>
          انصراف
        </ElitButton>
      </div>

      {/* Invoice Preview Dialog */}
      {previewOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#142033]/35"
          onMouseDown={(e) => e.target === e.currentTarget && setPreviewOpen(false)}
        >
          <div className="w-full max-w-[680px] bg-white rounded-[16px] border border-[#E5E5E5] shadow-xl p-6 space-y-5">
            <div className="flex items-center justify-between pb-3 border-b border-[#E5E5E5]">
              <div>
                <h3 className="text-[16px] font-semibold text-[#142033]">
                  پیش‌نمایش {docType === 'proforma' ? 'پیش‌فاکتور' : 'فاکتور فروش'} (
                  {invoiceKind === 'official' ? 'رسمی' : 'عادی'})
                </h3>
                <p className="text-[12.5px] text-[#6E7480] mt-0.5">
                  خریدار: {customer.name} {companyName ? `· ${companyName}` : ''}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setPreviewOpen(false)}
                className="w-8 h-8 rounded-[8px] hover:bg-[#F5F6F9] flex items-center justify-center text-[#6E7480]"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="border border-[#E5E5E5] rounded-[10px] overflow-hidden">
              <table className="w-full text-[13px]">
                <thead className="bg-[#F8F9FC] border-b border-[#E5E5E5] text-[#6E7480]">
                  <tr>
                    <th className="py-2.5 px-3 text-start">شرح</th>
                    <th className="py-2.5 px-3 text-center">تعداد</th>
                    <th className="py-2.5 px-3 text-end">قیمت واحد</th>
                    <th className="py-2.5 px-3 text-end">جمع ردیف</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#F0F1F5]">
                  {rows.map((r, i) => (
                    <tr key={r.id}>
                      <td className="py-2.5 px-3">
                        <div className="font-medium text-[#142033]">
                          {r.name.trim() || `قلم ${toPersianDigits(i + 1)}`}
                        </div>
                        {r.description && (
                          <div className="text-[11.5px] text-[#6E7480]">{r.description}</div>
                        )}
                      </td>
                      <td className="py-2.5 px-3 text-center tabular-nums">
                        {toPersianDigits(r.qty)}
                      </td>
                      <td className="py-2.5 px-3 text-end tabular-nums">
                        {formatShortNumber(r.unitPrice)} ریال
                      </td>
                      <td className="py-2.5 px-3 text-end font-semibold tabular-nums">
                        {formatRial(rowTotal(r))}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="flex items-center justify-between p-3.5 rounded-[10px] bg-[#F5F6F9] text-[14px]">
              <span className="font-semibold text-[#142033]">مبلغ قابل پرداخت:</span>
              <span className="font-bold text-[#2447D8] tabular-nums">
                {formatRial(grandTotal)}
              </span>
            </div>

            <div className="flex justify-end">
              <ElitButton variant="outline" onClick={() => setPreviewOpen(false)}>
                بستن پیش‌نمایش
              </ElitButton>
            </div>
          </div>
        </div>
      )}
    </form>
  );
}
