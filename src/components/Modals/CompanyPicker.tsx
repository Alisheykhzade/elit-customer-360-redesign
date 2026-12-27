import { useLayoutEffect, useRef, useState } from 'react';
import { ArrowUpLeft, Check, Link2, Plus, Search, SearchX, Star, X } from 'lucide-react';
import { ElitButton, ElitInput } from '../ui/ElitPrimitives';
import { CompanyMark } from '../CustomerHeader/CompanyMark';
import type { CustomerRecord } from '../../types/crm';
import { getInitials, toPersianDigits } from '../../utils/format';
import './CompanyPicker.css';

interface CompanyOption {
  id: string;
  name: string;
  industry?: string;
  hasProfile?: boolean;
}

interface CompanyPickerProps {
  customer: Pick<CustomerRecord, 'name' | 'subtitle'>;
  companies: CompanyOption[];
  selectedIds: string[];
  onSave: (ids: string[]) => void;
  onClose: () => void;
  onOpenRecord: (id: string) => void;
}

function normalize(text: string) {
  return text.replace(/ي/g, 'ی').replace(/ك/g, 'ک').replace(/[\s\u200c]/g, '').toLowerCase();
}

export function CompanyPicker({
  customer, companies, selectedIds, onSave, onClose, onOpenRecord,
}: CompanyPickerProps) {
  const dialog = useRef<HTMLDialogElement>(null);
  const connections = useRef<HTMLDivElement>(null);
  const [query, setQuery] = useState('');
  const [draft, setDraft] = useState(selectedIds);
  const [announcement, setAnnouncement] = useState('');

  function focusSearch() {
    dialog.current?.querySelector('input')?.focus({ preventScroll: true });
  }

  useLayoutEffect(() => {
    const element = dialog.current!;
    element.showModal();
    focusSearch();
    return () => element.close();
  }, []);

  // The saved first ID pre-fills sales forms. Keep the visible list in selection order.
  const [preferredId, setPreferredId] = useState(selectedIds[0]);
  const salesDefault = draft.includes(preferredId) ? preferredId : draft[0];
  const byId = new Map(companies.map((company) => [company.id, company]));
  const linked = draft.flatMap((id) => byId.get(id) ?? []);
  const search = normalize(query);
  const results = companies.filter((c) =>
    !draft.includes(c.id) && normalize(c.name + (c.industry ?? '')).includes(search)
  );
  const changed = salesDefault !== selectedIds[0] || draft.length !== selectedIds.length ||
    draft.some((id) => !selectedIds.includes(id));

  function add(company: CompanyOption) {
    setDraft([...draft, company.id]);
    requestAnimationFrame(() => {
      const panel = connections.current;
      if (panel) panel.scrollTop = panel.scrollHeight;
    });
    setAnnouncement(`${company.name} به انتخاب‌ها اضافه شد`);
    setQuery('');
    focusSearch();
  }

  function remove(company: CompanyOption) {
    const remaining = draft.filter((id) => id !== company.id);
    setDraft(remaining);
    if (company.id === salesDefault) setPreferredId(remaining[0]);
    setAnnouncement(`${company.name} از انتخاب‌ها حذف شد`);
    focusSearch();
  }

  function save() {
    onSave(draft.length ? [salesDefault, ...draft.filter((id) => id !== salesDefault)] : []);
  }

  return (
    <dialog
      ref={dialog}
      aria-labelledby="company-picker-title"
      onCancel={onClose}
      onClick={(event) => { if (event.target === event.currentTarget) onClose(); }}
      className="company-picker m-auto w-[calc(100%-2rem)] max-w-[856px] max-h-none overflow-hidden rounded-2xl border border-[#E5E5E5] bg-white text-[#142033] shadow-xl backdrop:bg-[#142033]/30"
    >
      <div className="flex max-h-[calc(100dvh-3rem)] flex-col">
        <header className="flex shrink-0 items-center justify-between gap-3 px-5 py-4 sm:px-6">
          <div className="flex items-center gap-2.5">
            <Link2 className="size-5 -rotate-45 text-[#2447D8]" />
            <h2 id="company-picker-title" className="text-[17px] font-semibold">شرکت‌های مرتبط</h2>
          </div>
          <ElitButton size="sm" variant="ghost" aria-label="بستن" onClick={onClose} className="size-8! p-0! text-[#6E7480]!">
            <X className="size-[18px]" />
          </ElitButton>
        </header>

        <div className="flex min-h-0 flex-col overflow-y-auto border-y border-[#ECEEF4] md:grid md:h-[442px] md:grid-cols-[1.08fr_1fr] md:grid-rows-[minmax(0,1fr)]">
          <section aria-label="افزودن شرکت" className="flex min-h-[174px] min-w-0 flex-1 flex-col p-4 sm:px-6 sm:py-5">
            <div className="relative">
              <Search className="pointer-events-none absolute start-3 top-3 size-4 text-[#6E7480]" />
              <ElitInput
                type="search"
                aria-label="جست‌وجوی شرکت"
                placeholder="جست‌وجوی شرکت یا حوزهٔ فعالیت"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                onKeyDown={(event) => {
                  if (event.key === 'Enter' && !event.nativeEvent.isComposing && results.length === 1) {
                    event.preventDefault();
                    add(results[0]);
                  }
                }}
                className="ps-9! focus-visible:ring-2 focus-visible:ring-[#F0F3FF]"
              />
            </div>
            <div className="mt-3 h-[348px] min-h-0 overflow-y-auto overscroll-contain">
              {results.map((company) => (
                <button
                  key={company.id}
                  type="button"
                  aria-label={`افزودن ${company.name}`}
                  onClick={() => add(company)}
                  className="group flex h-[58px] w-full items-center gap-3 rounded-[10px] px-2 text-start transition-colors hover:bg-[#F5F6F9] focus-visible:bg-[#F0F3FF] focus-visible:outline-[#2447D8] focus-visible:-outline-offset-2"
                >
                  <CompanyMark id={company.id} />
                  <span className="flex min-w-0 flex-1 flex-col gap-0.5">
                    <span className="truncate text-[14px] font-medium">{company.name}</span>
                    <span className="truncate text-[13px] text-[#6E7480]">{company.industry}</span>
                  </span>
                  <span className="grid size-7 place-items-center rounded-[8px] bg-[#F0F3FF] text-[#2447D8] transition-colors group-hover:bg-[#2447D8] group-hover:text-white">
                    <Plus className="size-4" />
                  </span>
                </button>
              ))}
              {!results.length && (
                <div className="flex h-full min-h-20 flex-col items-center justify-center gap-2 text-[13.5px] text-[#4B5563]">
                  {search ? <SearchX className="size-6 text-[#6E7480]" /> : <Check className="size-6 text-[#2447D8]" />}
                  <p role="status">{search ? 'شرکت دیگری با این مشخصات پیدا نشد' : 'همهٔ شرکت‌ها انتخاب شده‌اند'}</p>
                  {query && (
                    <ElitButton size="sm" variant="ghost" className="text-[#2447D8]!" onClick={() => { setQuery(''); focusSearch(); }}>
                      پاک کردن جست‌وجو
                    </ElitButton>
                  )}
                </div>
              )}
            </div>
          </section>

          <section aria-label="ارتباط‌های مخاطب" className="company-links order-first flex min-w-0 shrink-0 flex-col border-b border-[#ECEEF4] md:order-last md:min-h-0 md:border-b-0 md:border-s">
            <div ref={connections} className="max-h-[32dvh] min-h-0 overflow-y-auto overscroll-contain px-4 pb-3 sm:px-6 md:max-h-none md:flex-1 md:pb-6">
              <div className="flex min-h-full flex-col justify-center">
                <div className="company-contact sticky top-0 z-10 flex items-center gap-3 pt-3 md:pt-6">
                  <span className="grid size-8 shrink-0 place-items-center rounded-[10px] border border-[#D5DFFF] bg-[#E4E8FF] text-[14px] font-semibold text-[#2447D8] ring-4 ring-white md:size-11 md:rounded-xl md:text-[16px]">
                    {getInitials(customer.name)}
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-[14px] font-semibold md:text-[16px]">{customer.name}</p>
                    <p className="hidden truncate text-[13px] text-[#6E7480] md:block">{customer.subtitle}</p>
                  </div>
                  <span className="flex items-center gap-1.5 text-[13px] tabular-nums text-[#4B5563]">
                    <Link2 className="size-4 text-[#2447D8]" aria-hidden="true" />
                    {toPersianDigits(linked.length)} شرکت مرتبط
                  </span>
                </div>
                <ul className="grid gap-2 pt-3 md:gap-3 md:pt-5" aria-label="شرکت‌های مرتبط">
                  {linked.map((company) => {
                    const isDefault = company.id === salesDefault;
                    return (
                      <li key={company.id}>
                        <div className="company-row flex min-w-0 items-center gap-2 rounded-[10px] border border-[#E4E8FF] bg-white py-2 ps-2 pe-1.5 shadow-[0_2px_5px_rgba(20,32,51,0.04)]">
                          <CompanyMark id={company.id} />
                          <div className="min-w-0 flex-1">
                            {company.hasProfile && !changed ? (
                              <button className="flex min-w-0 max-w-full items-center gap-1 text-[13.5px] font-semibold hover:text-[#2447D8]" onClick={() => onOpenRecord(company.id)} aria-label={`مشاهده پرونده ${company.name}`}>
                                <span className="truncate">{company.name}</span>
                                <ArrowUpLeft className="size-3.5 shrink-0 text-[#6E7480]" />
                              </button>
                            ) : <p className="truncate text-[13.5px] font-semibold">{company.name}</p>}
                            <p className="hidden truncate text-[13px] text-[#6E7480] md:block">{company.industry}</p>
                          </div>
                          {linked.length > 1 && (
                            <ElitButton
                              size="sm"
                              variant="ghost"
                              className={`size-8! shrink-0 p-0! ${isDefault ? 'text-[#2447D8]!' : 'text-[#6E7480]! hover:text-[#2447D8]!'}`}
                              aria-pressed={isDefault}
                              aria-label={`پیش‌فرض فاکتور و فرصت فروش، ${company.name}`}
                              title={isDefault ? 'پیش‌فرض فاکتور و فرصت فروش' : 'انتخاب برای فاکتور و فرصت فروش'}
                              onClick={() => {
                                setPreferredId(company.id);
                                setAnnouncement(`${company.name} برای فاکتور و فرصت فروش انتخاب شد`);
                              }}
                            >
                              <Star className="size-4" fill={isDefault ? 'currentColor' : 'none'} />
                            </ElitButton>
                          )}
                          <ElitButton variant="ghost" size="sm" aria-label={`حذف ارتباط با ${company.name}`} title="حذف ارتباط" className="size-8! shrink-0 p-0! text-[#6E7480]! hover:text-rose-600!" onClick={() => remove(company)}>
                            <X className="size-4" />
                          </ElitButton>
                        </div>
                      </li>
                    );
                  })}
                  {!draft.length && (
                    <li>
                      <button type="button" className="flex w-full items-center justify-center gap-2 rounded-[10px] border border-dashed border-[#2447D8]/35 bg-white/80 py-3 text-[13px] text-[#2447D8]" onClick={focusSearch}>
                        <Plus className="size-4" /> انتخاب اولین شرکت
                      </button>
                    </li>
                  )}
                </ul>
              </div>
            </div>
            {draft.length !== 1 && (
              <p className="px-4 pb-2 text-[13px] leading-5 text-[#4B5563] sm:px-6 md:pb-5">
                {draft.length ? 'شرکت ستاره‌دار، پیش‌فرض فاکتور و فرصت فروش است.' :
                  'برای افزودن شرکت، روی علامت + کنار نامش بزنید.'}
              </p>
            )}
          </section>
        </div>

        <footer className="flex shrink-0 flex-wrap items-center gap-1 px-3 py-3 sm:gap-2 sm:px-6 sm:py-4">
          <ElitButton variant="primary" disabled={!changed} onClick={save}>
            {draft.length ? 'ذخیره تغییرات' : 'حذف ارتباط‌ها'}
          </ElitButton>
          <ElitButton variant="ghost" className="max-sm:px-2!" onClick={onClose}>انصراف</ElitButton>
          {changed && <ElitButton variant="ghost" size="sm" className="ms-auto px-1! text-[#4B5563]!" onClick={() => { setDraft(selectedIds); setPreferredId(selectedIds[0]); }}>بازنشانی</ElitButton>}
        </footer>
        <span className="sr-only" role="status">{announcement}</span>
      </div>
    </dialog>
  );
}
